"""Works out the distances shown on the page and writes src/meaning/meaning.json.

    pip install onnxruntime "tokenizers<1" scikit-learn numpy
    node scripts/export-text.ts | python scripts/embed.py <folder with model.onnx and tokenizer.json>

Model: sentence-transformers/all-MiniLM-L6-v2, exported to ONNX.
"""
import json
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort
from sklearn.manifold import TSNE
from tokenizers import Tokenizer

root = Path(__file__).resolve().parent.parent
model = Path(sys.argv[1])
tokenizer = Tokenizer.from_file(str(model / "tokenizer.json"))
tokenizer.enable_truncation(256)
tokenizer.enable_padding()
session = ort.InferenceSession(str(model / "model.onnx"))


def embed(texts):
    enc = tokenizer.encode_batch(texts)
    ids = np.array([e.ids for e in enc], dtype=np.int64)
    mask = np.array([e.attention_mask for e in enc], dtype=np.int64)
    feeds = {"input_ids": ids, "attention_mask": mask, "token_type_ids": np.zeros_like(ids)}
    names = {i.name for i in session.get_inputs()}
    hidden = session.run(None, {k: v for k, v in feeds.items() if k in names})[0]
    m = mask[..., None]
    mean = (hidden * m).sum(1) / m.sum(1)
    return mean / np.linalg.norm(mean, axis=1, keepdims=True)


page = json.load(sys.stdin)
words = [line.split("|") for line in (root / "scripts/vocabulary.txt").read_text("utf-8").splitlines() if line]
skills = embed([s["text"] for s in page["skills"]])
vocab = embed([en for _, en in words])
every = np.vstack([skills, vocab])

# A work is as close as its closest sentence, tempered by the text as a whole
to_works = []
for w in page["works"]:
    parts = skills @ embed(w["parts"]).T
    whole = skills @ embed([" ".join(w["parts"])]).T
    to_works.append(0.5 * parts.max(1) + 0.5 * whole[:, 0])
to_works = np.array(to_works).T

# Three dimensions in which neighbours stay neighbours
xyz = TSNE(3, metric="cosine", init="random", perplexity=14, random_state=7).fit_transform(every)
xyz -= xyz.mean(0)
xyz /= np.percentile(np.abs(xyz), 96, axis=0)
xyz = np.clip(xyz, -1.25, 1.25)
room = np.full((len(xyz), len(xyz)), 0.3)
room[: len(skills), : len(skills)] = 0.62  # skills are larger, and never hidden
for _ in range(500):  # room to breathe: words are wide and low
    d = (xyz[:, None] - xyz[None]) * np.array([1.0, 2.2, 1.0])
    dist = np.linalg.norm(d, axis=2) + np.eye(len(xyz))
    push = np.clip(room - dist, 0, None)[..., None] * d / dist[..., None]
    xyz += push.sum(1) * 0.08

n = len(skills)
out = {
    "words": [[pt, en] for pt, en in words],
    "xyz": np.round(xyz, 3).tolist(),
    "near": np.round(skills @ every.T, 3).tolist(),
    "works": {w["id"]: np.round(to_works[:, i], 3).tolist() for i, w in enumerate(page["works"])},
}
(root / "src/meaning/meaning.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n", "utf-8")

for i, s in enumerate(page["skills"]):
    a = [page["works"][j]["id"] for j in np.argsort(-to_works[i])[:4]]
    b = [words[j][1] for j in np.argsort(-(vocab @ skills[i]))[:5]]
    print(f'{s["id"]:13}', a, b, file=sys.stderr)

"""Outlines of the name, with the points and handles they are made of -> src/figures/name.json
Run from the project folder: python scripts/name.py (needs fonttools, brotli and uharfbuzz)"""
import io, json
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

WEIGHT, TRACKING = 640, -38
font = TTFont('node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2')
font = instantiateVariableFont(font, {'wght': WEIGHT})
font.flavor = None
buffer = io.BytesIO(); font.save(buffer)
shaper = hb.Font(hb.Face(buffer.getvalue()))
glyf, upm = font['glyf'], font['head'].unitsPerEm
k = 1000 / upm

def word(text):
    b = hb.Buffer(); b.add_str(text); b.guess_segment_properties(); hb.shape(shaper, b)
    x, d, on, off, arms, stems = 0, [], [], [], [], [0]
    for info, pos in zip(b.glyph_infos, b.glyph_positions):
        coords, ends, flags = glyf[font.getGlyphName(info.codepoint)].getCoordinates(glyf)
        start = 0
        for end in ends:
            pts = [(round((px + x) * k), round(-py * k), f & 1) for (px, py), f in zip(coords[start:end + 1], flags[start:end + 1])]
            start = end + 1
            full = []  # with the points between two handles that the format leaves out
            for i, p in enumerate(pts):
                q = pts[(i + 1) % len(pts)]
                full.append(p)
                if not p[2] and not q[2]: full.append((round((p[0] + q[0]) / 2), round((p[1] + q[1]) / 2), 2))
            while not full[0][2]: full = full[1:] + full[:1]
            path, i = f'M{full[0][0]} {full[0][1]}', 1
            while i <= len(full):
                p = full[i % len(full)]
                if p[2]: path += f'L{p[0]} {p[1]}'; i += 1
                else:
                    q = full[(i + 1) % len(full)]; path += f'Q{p[0]} {p[1]} {q[0]} {q[1]}'; i += 2
            d.append(path + 'Z')
            for i, p in enumerate(full):
                if p[2] == 1: on.append(p[:2])
                if not p[2]:
                    off.append(p[:2])
                    a, c = full[i - 1], full[(i + 1) % len(full)]
                    arms.append([*a[:2], *p[:2], *c[:2]])
        x += pos.x_advance + TRACKING / k
        stems.append(round(x * k))
    return {'d': ''.join(d), 'on': on, 'off': off, 'arms': arms, 'stems': stems, 'letters': text}

os2, hhea = font['OS/2'], font['hhea']
out = {'cap': round(os2.sCapHeight * k), 'x': round(os2.sxHeight * k), 'words': [word('Daniel'), word('Silva')]}
json.dump(out, open('src/figures/name.json', 'w'), separators=(',', ':'))
for w in out['words']: print(w['letters'], w['stems'], len(w['on']), len(w['off']), len(w['d']))
print(out['cap'], out['x'])

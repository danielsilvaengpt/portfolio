// Prints the page's own text, in English, for scripts/embed.py
import { SKILLS } from '../src/data/skills.ts'
import { WORKS } from '../src/data/works.ts'

console.log(
  JSON.stringify({
    skills: SKILLS.map((s) => ({ id: s.id, text: s.text })),
    works: WORKS.map((w) => ({ id: w.id, parts: [w.en.title, w.en.text, w.en.tech, ...(w.en.points ?? [])].filter(Boolean) })),
  }),
)

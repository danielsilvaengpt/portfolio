# Portfólio — Daniel Silva

Portfólio pessoal bilingue (PT/EN): IA, RAG e agentes, projetos, percurso e contactos.

**Site:** https://danielsilvaengpt.github.io/portfolio/

## Tecnologias

React, TypeScript, Vite, Tailwind CSS, Framer Motion e Three.js, com shaders próprios.

O metal animado vive em `src/filings/`: `shapes.ts` define a forma de cada secção, `shaders.ts` o movimento e a luz, `engine.ts` liga tudo ao scroll.

## Correr localmente

```bash
npm ci
npm run dev
```

Outros comandos: `npm run build`, `npm run preview`, `npm run lint`.

## Publicação

Cada push para `main` publica o site no GitHub Pages (`.github/workflows/deploy.yml`).

## Onde está o conteúdo

- Projetos: `src/data/projects.ts`
- Tarefas dos estágios: `src/data/experience.ts`
- Cronologia: `src/components/sections/Experience.tsx`
- Competências: `src/components/sections/Skills.tsx`
- CVs: `public/assets/cv/`

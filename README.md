# Portfólio — Daniel Silva

Portfólio pessoal bilingue (PT/EN): IA, RAG e agentes, projetos, percurso e contactos.

**Site:** https://danielsilvaengpt.github.io/portfolio/

## Tecnologias

React, TypeScript, Vite, Tailwind CSS e Framer Motion.

## Como funciona

A página organiza-se por significado. As palavras da abertura estão dispostas por proximidade semântica, e escolher uma competência reordena o percurso.

As distâncias são calculadas antes, com o `all-MiniLM-L6-v2`, e guardadas em `src/meaning/meaning.json`. Depois de mudar textos, competências ou o vocabulário, é preciso correr `scripts/embed.py` de novo (as instruções estão no ficheiro).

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
- Percurso completo: `src/data/works.ts`
- Competências, e onde foram usadas: `src/data/skills.ts`
- Palavras da abertura: `scripts/vocabulary.txt`
- CVs: `public/assets/cv/`

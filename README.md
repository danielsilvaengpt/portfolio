# Portfólio — Daniel Silva

Portfólio pessoal bilingue (PT/EN): IA, RAG e agentes, projetos, percurso e contactos.

**Site:** https://danielsilvaengpt.github.io/portfolio/

## Tecnologias

React, TypeScript, Vite, Tailwind CSS e WebGL 2, sem bibliotecas 3D.

## Como funciona

A sombra é verdadeira. Cada silhueta foi partida em fragmentos, e cada fragmento está suspenso algures na linha que vai da luz até ao seu lugar na parede. Vistos da luz, tapam exatamente o desenho. De qualquer outro ponto, são só pedaços soltos.

- `src/shadow/scenes.ts`: onde estão a luz, os fragmentos e a sombra em cada cena.
- `src/shadow/geometry.ts`: suspende os fragmentos.
- `src/shadow/stage.ts` e `shaders.ts`: desenham a sala.
- `src/shadow/director.ts`: escolhe a cena a partir do scroll e do ponteiro, e baixa a resolução em máquinas lentas.
- `scripts/shapes.py`: cria as silhuetas (`src/shadow/pieces.json`).

A página `#tudo` tem o mesmo conteúdo em texto simples. Também aparece quando o browser não tem WebGL 2.

## Correr localmente

```bash
npm ci
npm run dev
```

Outros comandos: `npm run build`, `npm run preview`, `npm run lint`.

## Publicação

Cada push para `main` publica o site no GitHub Pages (`.github/workflows/deploy.yml`).

## Onde está o conteúdo

- Projetos: `src/data/projects.ts` (a ordem tem de ser a das cenas)
- Percurso: `src/data/path.ts`; tarefas dos estágios: `src/data/experience.ts`
- Competências: `src/data/skills.ts`
- Próximos passos: `src/data/direction.ts`
- Contactos: `src/data/contact.ts`
- CVs: `public/assets/cv/`

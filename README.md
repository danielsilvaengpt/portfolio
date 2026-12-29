# Portfólio — Daniel Silva

Portfólio pessoal bilingue (PT/EN): IA, RAG e agentes, projetos, percurso e contactos.

**Site:** https://danielsilvaengpt.github.io/portfolio/

## Tecnologias

React, TypeScript, Vite e Tailwind CSS. A animação e os desenhos são feitos sem bibliotecas.

## Como funciona

O site é uma só página com dois lados, separados por uma linha: à esquerda o resultado, à direita o que está por trás. A linha acompanha o scroll e pode ser arrastada, ou movida com as setas do teclado.

- `src/split/`: a linha (`line.ts`) e os dois lados da página (`side.tsx`). A página é desenhada duas vezes; a de trás é só visual e está escondida dos leitores de ecrã.
- `src/figures/`: o desenho que está por trás de cada projeto, com as mesmas medidas da imagem da frente (1200 × 684).
- `public/assets/work/`: capturas dos projetos. A imagem usada no DermoScan foi gerada por computador; o resultado e as ativações da rede vêm do modelo treinado.
- `src/figures/pins.ts`: a cama de pinos, calculada e desenhada em tempo real nos dois lados.
- `src/figures/bend.ts`: os pontos do nome afastam-se do rato, nos dois lados ao mesmo tempo.
- `scripts/name.py`: tira da letra os contornos e os pontos do nome.

## Correr localmente

```bash
npm ci
npm run dev
```

Outros comandos: `npm run build`, `npm run preview`, `npm run lint`.

## Publicação

Cada push para `main` publica o site no GitHub Pages (`.github/workflows/deploy.yml`).

## Onde está o conteúdo

- Projetos: `src/data/projects.ts`; a imagem e o desenho de cada um ligam-se em `FIGURES`, em `src/components/Page.tsx`
- Percurso: `src/data/path.ts`; tarefas dos estágios: `src/data/experience.ts`
- Competências: `src/data/skills.ts`
- Próximos passos: `src/data/direction.ts`
- Contactos: `src/data/contact.ts`
- CVs: `public/assets/cv/`

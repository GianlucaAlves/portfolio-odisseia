# Gianluca Alves — Portfólio “Odisseia”

Portfólio em uma página inspirado em *2001: uma odisseia no espaço* (1968). A trajetória real de programador é contada em quatro atos, com cenas WebGL que reagem ao scroll e ao cursor. Versões em português (`/`) e inglês (`/en/`).

| Ato | Seção | Conteúdo |
| --- | --- | --- |
| I · Aurora | `#aurora` | Hero e sobre: deserto ao amanhecer e um monólito que acompanha o mouse |
| II · Salto | `#salto` | Stack: o osso vira partículas e depois uma estação orbital, com um módulo por área |
| III · Missão Júpiter | `#missao` | Projetos: rolo de compartimentos da Discovery One; o olho do HAL 9000 filtra por tecnologia |
| IV · Infinito | `#infinito`, `#contato` | Stargate, depois o quarto branco com os contatos |

## Comandos

```bash
npm install
npm run dev          # servidor de desenvolvimento (Vite)
npm run build        # typecheck + build estático com prerender PT/EN em dist/
npm run preview      # serve dist/ em http://127.0.0.1:4173
npm test             # testes unitários (Vitest)
npx playwright install chromium   # uma vez só
npm run test:e2e     # E2E + axe em desktop e Pixel 7 (rode o build antes)
npm run shots        # screenshots ao longo do scroll em shots/ (rode o build antes)
npm run perf         # tempos de frame rolando a página, desktop e celular (com o preview rodando)
npm run deploy       # testes + build e publica dist/ na branch gh-pages (GitHub Pages)
python scripts/resume.py   # gera public/resume.pdf (1 página, sem telefone; precisa de reportlab)
```

`npm run lint:slop` roda o sloplint do Hallmark e precisa do repositório clonado em `.research/hallmark` (ignorado pelo git).

## Estrutura

```
src/
  content/   dados reais (projetos, stack, contatos) e textos PT/EN
  render.ts  HTML puro, usado no prerender; o site é legível sem JavaScript
  engine/    timeline do scroll (Lenis), estágios e matemática
  scene/     cenas Three.js: dawn, orbit, discovery, stargate, room e o director
  ui/        HAL 9000 (filtro) e diálogos dos projetos
  styles/    tokens, base e main
e2e/, tests/ Playwright e Vitest
scripts/     scrollshot (captura de tela ao longo do scroll)
public/      screenshots dos projetos, currículo e favicon
```

## Narrativa

O scroll percorre a cronologia real, de antes de 2025 até dezembro de 2026. As datas dos projetos são as de criação dos repositórios no GitHub.

- Diário de bordo (HUD): um relógio de missão com mês, lugar e uma trilha de 2025 a 2026, avançando com o scroll (`src/engine/clock.ts`, dados em `src/content/journey.ts`).
- Ato I: a face do monólito vira tela e digita o código de cada fase: HTML/CSS/JS, Express na Fatec e AgriRS com JWT.
- Ato II: os módulos do stack acoplam na estação um por um. Na órbita da Ericsson uma nave acopla e as métricas são contadas ao entrar na tela.
- Ato III: os projetos aparecem em ordem cronológica, com marcadores de era. No início, o diário volta no tempo até o primeiro projeto.
- Som: trilha sintetizada em WebAudio, desligada por padrão (botão "Som" no menu).

## Notas

- Não há nenhuma imagem ou trecho do filme. Todas as cenas são geradas em WebGL.
- Com `prefers-reduced-motion`, as animações de câmera e de partículas ficam estáticas.
- A imagem Open Graph é provisória.
- Referências: Scrolltide para coreografia de scroll e o script de scrollshot; Hallmark para o sloplint e as regras de design; UI/UX Pro Max e Taste Skill para tipografia e paleta.

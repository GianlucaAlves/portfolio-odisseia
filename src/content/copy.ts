import type { Locale } from "./types";

/** Every sentence of narrative and interface copy, in both languages. */
const pt = {
  meta: {
    title: "Gianluca Alves: uma odisseia no código",
    description:
      "Portfólio de Gianluca Alves, desenvolvedor full stack e de agentes de IA. Conto como aprendi a programar em quatro atos, inspirados em 2001: uma odisseia no espaço.",
  },
  skip: "Pular para o conteúdo",
  nav: {
    home: "Início",
    acts: [
      { href: "#aurora", n: "I", label: "Aurora" },
      { href: "#salto", n: "II", label: "Salto" },
      { href: "#missao", n: "III", label: "Missão" },
      { href: "#infinito", n: "IV", label: "Infinito" },
    ],
    contact: "Contato",
    langLabel: "Read in English",
    langShort: "EN",
    langHref: "./en/",
    menu: "Atos",
  },
  hud: {
    eras: [
      { id: "inicio", era: "há 4 milhões de anos", place: "África" },
      { id: "aurora", era: "2025", place: "Jacareí, SP" },
      { id: "salto", era: "2025 a 2026", place: "órbita baixa" },
      { id: "orbita", era: "maio de 2026", place: "Ericsson" },
      { id: "missao", era: "hoje", place: "a caminho de Júpiter" },
      { id: "infinito", era: "amanhã", place: "além do infinito" },
      { id: "contato", era: "agora", place: "aqui" },
    ],
  },
  hero: {
    title: ["Uma odisseia", "no código"],
    lede: "Sou o Gianluca. Programo desde 2025 e hoje faço sistemas full stack e agentes de IA.",
    primary: "Começar pela aurora",
    secondary: "Pular para os projetos",
    monolith: "Passe o cursor perto do monólito.",
  },
  act1: {
    n: "Ato I",
    title: "A aurora do homem",
    beats: [
      { h: "Antes da ferramenta", p: "Até 2025 eu nunca tinha escrito uma linha de código. A paisagem estava toda ali, só faltava com o que mexer nela." },
      { h: "O primeiro osso", p: "Meu osso foi HTML, CSS e JavaScript. Coisa simples, mas já dava para colocar algo de pé no navegador." },
      { h: "Fundamentos", p: "Em agosto de 2025 entrei em Desenvolvimento de Software Multiplataforma na Fatec Jacareí. Foi lá que conheci Node.js, Express, PostgreSQL, Git e Scrum." },
      { h: "Mirando o céu", p: "Meu primeiro projeto em equipe foi o site do laboratório de sensoriamento remoto agrícola do INPE. Fiz o painel administrativo, com login por JWT." },
    ],
  },
  act2: {
    n: "Ato II",
    title: "O salto",
    lede: "No filme, quatro milhões de anos passam num único corte. Comigo foram alguns meses entre o primeiro HTML e as ferramentas que uso hoje.",
    modulesTitle: "Módulos da estação",
    inProjects: (n: number) => (n === 1 ? "em 1 projeto público" : `em ${n} projetos públicos`),
    atWork: "no estágio",
  },
  orbit: {
    title: "Em órbita",
    role: "Desde maio de 2026 sou estagiário de desenvolvimento de software na Ericsson.",
    more: "Como eu fiz",
    challenge: "O problema",
    action: "O que eu fiz",
    result: "Resultado",
    stackLabel: "O que uso no estágio",
  },
  act3: {
    n: "Ato III",
    title: "Missão Júpiter",
    lede: "O diário de bordo volta para o primeiro registro. São nove projetos, na ordem em que comecei cada um: do HTML puro a um produto com CI e SonarQube. Se quiser filtrar, peça ao HAL.",
    eras: [
      { before: "agrirslab", when: "2025, 2º semestre", title: "Primeiro projeto em equipe", note: "Na Fatec Jacareí, com HTML, CSS e JavaScript puros e Node.js no servidor." },
      { before: "terminal-portfolio", when: "Fevereiro de 2026", title: "React e TypeScript", note: "Comecei três projetos pessoais no mesmo mês: um só de frontend e dois full stack, com API e banco." },
      { before: "fatecbot", when: "Maio de 2026", title: "Ericsson e FatecBot", note: "O estágio começou no mesmo mês do meu segundo projeto da faculdade." },
      { before: "jornada-estagio", when: "2026, 2º semestre", title: "Produto e comunicação", note: "Transformei uma apresentação em jogo. No GreenER, fui Product Owner de uma equipe de cinco." },
    ],
    reelLabel: "Compartimentos da nave",
    open: "Abrir compartimento",
    code: "Código",
    live: "Ao vivo",
    docs: "Documentação",
    noShots: "Este não tem telas públicas. A stack dá uma ideia:",
    kind: { personal: "Pessoal", academic: "Acadêmico" },
    team: "em equipe",
    solo: "solo",
    dialog: { problem: "Problema", role: "Papel", highlights: "Destaques", gallery: "Telas", close: "Fechar" },
    progress: (i: number, n: number) => `compartimento ${i} de ${n}`,
  },
  hal: {
    open: "Falar com HAL 9000",
    title: "HAL 9000",
    kindLegend: "Tipo de projeto",
    techLegend: "Tecnologia",
    all: "Todos",
    anyTech: "Qualquer uma",
    greet: "Bom dia. Eu sou o HAL 9000. Posso filtrar os compartimentos para você.",
    found: (n: number, total: number) =>
      n === total ? `Todos os ${total} compartimentos estão operacionais.` : n === 1 ? `Encontrei 1 compartimento. Tenho total confiança nele.` : `Encontrei ${n} compartimentos. Estou totalmente operacional.`,
    none: "Desculpe, Dave. Receio não poder fazer isso.",
    reset: "Restaurar todos",
    close: "Fechar HAL",
  },
  act4: {
    n: "Ato IV",
    title: "Júpiter e além do infinito",
    beats: [
      "Esta história ainda está no começo.",
      "Não sei qual vai ser o próximo salto.",
      "Talvez ele comece com você.",
    ],
  },
  contact: {
    title: "Tem um projeto em mente? Vamos conversar.",
    lede: "Gosto de problemas difíceis e de mostrar, com testes e dados, que a solução funciona. Respondo por e-mail e pelo LinkedIn.",
    primary: "Mandar um e-mail",
    channels: "Canais",
    location: "Jacareí, SP, Brasil",
  },
  footer: {
    tribute: "Uma homenagem a 2001: uma odisseia no espaço (1968), de Stanley Kubrick. Não usei nenhuma imagem do filme: todas as cenas são geradas em WebGL.",
    built: "Feito com Three.js, Lenis e TypeScript.",
    top: "Voltar ao início",
  },
  noWebgl: "Seu navegador está sem WebGL, então troquei as cenas 3D por fundos estáticos. O conteúdo é o mesmo.",
};

type Copy = typeof pt;

const en: Copy = {
  meta: {
    title: "Gianluca Alves: a code odyssey",
    description:
      "Portfolio of Gianluca Alves, full stack and AI agent developer. How I learned to program, in four acts inspired by 2001: A Space Odyssey.",
  },
  skip: "Skip to content",
  nav: {
    home: "Home",
    acts: [
      { href: "#aurora", n: "I", label: "Dawn" },
      { href: "#salto", n: "II", label: "Leap" },
      { href: "#missao", n: "III", label: "Mission" },
      { href: "#infinito", n: "IV", label: "Infinite" },
    ],
    contact: "Contact",
    langLabel: "Ler em português",
    langShort: "PT",
    langHref: "../",
    menu: "Acts",
  },
  hud: {
    eras: [
      { id: "inicio", era: "4 million years ago", place: "Africa" },
      { id: "aurora", era: "2025", place: "Jacareí, Brazil" },
      { id: "salto", era: "2025 to 2026", place: "low orbit" },
      { id: "orbita", era: "May 2026", place: "Ericsson" },
      { id: "missao", era: "today", place: "bound for Jupiter" },
      { id: "infinito", era: "tomorrow", place: "beyond the infinite" },
      { id: "contato", era: "now", place: "here" },
    ],
  },
  hero: {
    title: ["A code", "odyssey"],
    lede: "I’m Gianluca. I’ve been programming since 2025, and today I build full stack systems and AI agents.",
    primary: "Start at the dawn",
    secondary: "Skip to the projects",
    monolith: "Bring your cursor close to the monolith.",
  },
  act1: {
    n: "Act I",
    title: "The dawn of man",
    beats: [
      { h: "Before the tool", p: "Until 2025 I had never written a line of code. The whole landscape was there; I just had nothing to shape it with." },
      { h: "The first bone", p: "My bone was HTML, CSS and JavaScript. Simple stuff, but enough to get something standing in the browser." },
      { h: "Foundations", p: "In August 2025 I started Multiplatform Software Development at Fatec Jacareí. That’s where I met Node.js, Express, PostgreSQL, Git and Scrum." },
      { h: "Aiming at the sky", p: "My first team project was the website for INPE’s agricultural remote sensing lab. I built the admin panel, with JWT login." },
    ],
  },
  act2: {
    n: "Act II",
    title: "The leap",
    lede: "In the film, four million years pass in a single cut. For me it was a few months between my first HTML and the tools I use today.",
    modulesTitle: "Station modules",
    inProjects: (n: number) => (n === 1 ? "in 1 public project" : `in ${n} public projects`),
    atWork: "at the internship",
  },
  orbit: {
    title: "In orbit",
    role: "Since May 2026 I’ve been a software development intern at Ericsson.",
    more: "How I did it",
    challenge: "The problem",
    action: "What I did",
    result: "Result",
    stackLabel: "What I use at the internship",
  },
  act3: {
    n: "Act III",
    title: "Jupiter mission",
    lede: "The ship’s log rewinds to its first entry. Nine projects, in the order I started them: from plain HTML to a product with CI and SonarQube. If you want to filter them, ask HAL.",
    eras: [
      { before: "agrirslab", when: "2025, second half", title: "First team project", note: "At Fatec Jacareí, with plain HTML, CSS and JavaScript and Node.js on the server." },
      { before: "terminal-portfolio", when: "February 2026", title: "React and TypeScript", note: "I started three personal projects that month: one frontend only and two full stack, with an API and a database." },
      { before: "fatecbot", when: "May 2026", title: "Ericsson and FatecBot", note: "The internship started the same month as my second university project." },
      { before: "jornada-estagio", when: "2026, second half", title: "Product and communication", note: "I turned a presentation into a game. On GreenER, I was Product Owner of a team of five." },
    ],
    reelLabel: "Ship compartments",
    open: "Open compartment",
    code: "Code",
    live: "Live",
    docs: "Docs",
    noShots: "This one has no public screens. The stack gives you an idea:",
    kind: { personal: "Personal", academic: "Academic" },
    team: "team",
    solo: "solo",
    dialog: { problem: "Problem", role: "Role", highlights: "Highlights", gallery: "Screens", close: "Close" },
    progress: (i: number, n: number) => `compartment ${i} of ${n}`,
  },
  hal: {
    open: "Talk to HAL 9000",
    title: "HAL 9000",
    kindLegend: "Project kind",
    techLegend: "Technology",
    all: "All",
    anyTech: "Any",
    greet: "Good afternoon. I am HAL 9000. I can filter the compartments for you.",
    found: (n: number, total: number) =>
      n === total ? `All ${total} compartments are operational.` : n === 1 ? `I found 1 compartment. I have complete confidence in it.` : `I found ${n} compartments. I am fully operational.`,
    none: "I’m sorry, Dave. I’m afraid I can’t do that.",
    reset: "Restore all",
    close: "Close HAL",
  },
  act4: {
    n: "Act IV",
    title: "Jupiter and beyond the infinite",
    beats: ["This story is only getting started.", "I don’t know what the next leap is yet.", "Maybe it starts with you."],
  },
  contact: {
    title: "Got a project in mind? Let’s talk.",
    lede: "I like hard problems, and I like showing with tests and data that the fix works. I answer by email and on LinkedIn.",
    primary: "Write an email",
    channels: "Channels",
    location: "Jacareí, SP, Brazil",
  },
  footer: {
    tribute: "A tribute to 2001: A Space Odyssey (1968) by Stanley Kubrick. I didn’t use any footage from the film: every scene is generated in WebGL.",
    built: "Built with Three.js, Lenis and TypeScript.",
    top: "Back to the top",
  },
  noWebgl: "Your browser has WebGL turned off, so I swapped the 3D scenes for still backgrounds. The content is all here.",
};

export const copy: Record<Locale, Copy> = { pt, en };
export type { Copy };

/** Technologies HAL offers as filters, in the order he lists them. */
export const halTech = ["React", "TypeScript", "Node.js", "PostgreSQL", "Docker", "Next.js", "Python"];

import type { Locale } from "./types";

/** Every sentence of narrative and interface copy, in both languages. */
const pt = {
  meta: {
    title: "Gianluca Alves: uma odisseia no código",
    description:
      "Portfólio de Gianluca Alves, desenvolvedor full stack e de agentes de IA. A história de como aprendi a programar, contada em quatro atos inspirados em 2001: uma odisseia no espaço.",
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
    lede: "Sou Gianluca Alves, desenvolvedor full stack e de agentes de IA. Comecei a programar em 2025.",
    primary: "Começar pela aurora",
    secondary: "Ir direto aos projetos",
    monolith: "Mova o cursor perto do monólito.",
  },
  act1: {
    n: "Ato I",
    title: "A aurora do homem",
    beats: [
      { h: "Antes da ferramenta", p: "Antes de 2025 eu não programava. Havia a paisagem inteira e nenhum instrumento para mexer nela." },
      { h: "O primeiro osso", p: "HTML, CSS e JavaScript foram o osso nas mãos: ferramentas simples, mas já bastavam para construir algo de verdade." },
      { h: "Fundamentos", p: "Em agosto de 2025 comecei Desenvolvimento de Software Multiplataforma na Fatec Jacareí. Vieram Node.js, Express, PostgreSQL, Git e Scrum." },
      { h: "Mirando o céu", p: "Meu primeiro projeto em equipe foi o site do laboratório de sensoriamento remoto agrícola do INPE, com painel administrativo e autenticação JWT." },
    ],
  },
  act2: {
    n: "Ato II",
    title: "O salto",
    lede: "No filme, quatro milhões de anos cabem num único corte. Na minha história, foram meses: do primeiro HTML a uma estação inteira de tecnologias.",
    modulesTitle: "Módulos da estação",
    inProjects: (n: number) => (n === 1 ? "em 1 projeto público" : `em ${n} projetos públicos`),
    atWork: "no estágio",
  },
  orbit: {
    title: "Em órbita",
    role: "Estagiário de Desenvolvimento de Software na Ericsson desde maio de 2026.",
    more: "Como foi feito",
    challenge: "Desafio",
    action: "Ação",
    result: "Resultado",
    stackLabel: "Stack do estágio",
  },
  act3: {
    n: "Ato III",
    title: "Missão Júpiter",
    lede: "O diário de bordo volta ao primeiro registro. Nove projetos, na ordem em que nasceram: do HTML puro ao produto com CI e SonarQube. HAL pode filtrar a tripulação.",
    eras: [
      { before: "agrirslab", when: "2025, 2º semestre", title: "Primeiro projeto em equipe", note: "Fatec Jacareí. HTML, CSS e JavaScript puros, com Node.js no servidor." },
      { before: "terminal-portfolio", when: "Fevereiro de 2026", title: "React e TypeScript", note: "Três projetos pessoais no mesmo mês: do front puro a APIs com banco e Docker." },
      { before: "fatecbot", when: "Maio de 2026", title: "Ericsson e FatecBot", note: "O estágio começa no mesmo mês do segundo projeto acadêmico." },
      { before: "jornada-estagio", when: "2026, 2º semestre", title: "Produto e comunicação", note: "Uma apresentação vira jogo. No GreenER, Product Owner de uma equipe de cinco." },
    ],
    reelLabel: "Compartimentos da nave",
    open: "Abrir compartimento",
    code: "Código",
    live: "Ao vivo",
    noShots: "Sem telas públicas. A stack fala por ele:",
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
    greet: "Bom dia. Eu sou HAL 9000. Posso filtrar os compartimentos para você.",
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
      "Toda odisseia termina num começo.",
      "O próximo salto ainda não tem forma.",
      "Talvez ele comece com você.",
    ],
  },
  contact: {
    title: "Vamos construir o próximo grande projeto juntos.",
    lede: "Gosto de assumir um problema complexo, construir os meios para resolvê-lo e sustentar a entrega com evidências. Respondo por e-mail e LinkedIn.",
    primary: "Escrever um e-mail",
    channels: "Canais",
    location: "Jacareí, SP, Brasil",
  },
  footer: {
    tribute: "Uma homenagem a 2001: uma odisseia no espaço (1968), de Stanley Kubrick. Nenhuma imagem do filme é usada; toda a cena é gerada em WebGL.",
    built: "Feito com Three.js, Lenis e TypeScript.",
    top: "Voltar ao início",
  },
  noWebgl: "Seu navegador não ativou WebGL, então as cenas 3D foram trocadas por fundos estáticos. O conteúdo está completo.",
};

type Copy = typeof pt;

const en: Copy = {
  meta: {
    title: "Gianluca Alves: a code odyssey",
    description:
      "Portfolio of Gianluca Alves, full stack and AI agent developer. How I learned to program, told in four acts inspired by 2001: A Space Odyssey.",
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
    lede: "I’m Gianluca Alves, a full stack and AI agent developer. I started programming in 2025.",
    primary: "Start at the dawn",
    secondary: "Skip to the projects",
    monolith: "Move your cursor near the monolith.",
  },
  act1: {
    n: "Act I",
    title: "The dawn of man",
    beats: [
      { h: "Before the tool", p: "Before 2025 I did not program. There was the whole landscape and no instrument to shape it." },
      { h: "The first bone", p: "HTML, CSS and JavaScript were the bone in my hand: simple tools, but enough to build something real." },
      { h: "Foundations", p: "In August 2025 I started Multiplatform Software Development at Fatec Jacareí. Node.js, Express, PostgreSQL, Git and Scrum followed." },
      { h: "Aiming at the sky", p: "My first team project was the website of INPE’s agricultural remote sensing lab, with an admin panel and JWT authentication." },
    ],
  },
  act2: {
    n: "Act II",
    title: "The leap",
    lede: "In the film, four million years fit in a single cut. In my story it took months: from the first HTML to a whole station of technologies.",
    modulesTitle: "Station modules",
    inProjects: (n: number) => (n === 1 ? "in 1 public project" : `in ${n} public projects`),
    atWork: "at the internship",
  },
  orbit: {
    title: "In orbit",
    role: "Software Development Intern at Ericsson since May 2026.",
    more: "How it was done",
    challenge: "Challenge",
    action: "Action",
    result: "Result",
    stackLabel: "Internship stack",
  },
  act3: {
    n: "Act III",
    title: "Jupiter mission",
    lede: "The ship’s log rewinds to its first entry. Nine projects in the order they were born: from plain HTML to a product with CI and SonarQube. HAL can filter the crew.",
    eras: [
      { before: "agrirslab", when: "2025, second half", title: "First team project", note: "Fatec Jacareí. Plain HTML, CSS and JavaScript, with Node.js on the server." },
      { before: "terminal-portfolio", when: "February 2026", title: "React and TypeScript", note: "Three personal projects in one month: from plain frontend to APIs with a database and Docker." },
      { before: "fatecbot", when: "May 2026", title: "Ericsson and FatecBot", note: "The internship starts the same month as the second academic project." },
      { before: "jornada-estagio", when: "2026, second half", title: "Product and communication", note: "A presentation becomes a game. On GreenER, Product Owner of a team of five." },
    ],
    reelLabel: "Ship compartments",
    open: "Open compartment",
    code: "Code",
    live: "Live",
    noShots: "No public screens. The stack speaks for it:",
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
    beats: ["Every odyssey ends in a beginning.", "The next leap has no shape yet.", "Maybe it starts with you."],
  },
  contact: {
    title: "Let’s build the next big project together.",
    lede: "I like to take on a complex problem, build the means to solve it and back the delivery with evidence. I answer by email and LinkedIn.",
    primary: "Write an email",
    channels: "Channels",
    location: "Jacareí, SP, Brazil",
  },
  footer: {
    tribute: "A tribute to 2001: A Space Odyssey (1968) by Stanley Kubrick. No footage from the film is used; every scene is generated in WebGL.",
    built: "Built with Three.js, Lenis and TypeScript.",
    top: "Back to the top",
  },
  noWebgl: "Your browser did not enable WebGL, so the 3D scenes were replaced by still backgrounds. The content is complete.",
};

export const copy: Record<Locale, Copy> = { pt, en };
export type { Copy };

/** Technologies HAL offers as filters, in the order he lists them. */
export const halTech = ["React", "TypeScript", "Node.js", "PostgreSQL", "Docker", "Next.js", "Python"];

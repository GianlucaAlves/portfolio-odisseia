import type { Achievement, Contact, Highlight, Project, StackModule } from "./types";

/*
 * Professional content, reused from portfolio_genesis/src/content/professional.ts
 * (owner-approved sources). Nothing here is invented. The only changes are
 * editorial: "Title — description" highlights are split into two fields, a
 * few encoding errors in captions were fixed, and middle-dot meta strings
 * were rewritten as sentences.
 */

/** Split a "Title — description" highlight from the source into its parts. */
export function splitHighlight(raw: string): Highlight {
  const i = raw.indexOf(" — ");
  if (i < 0) return { title: raw, body: "" };
  const body = raw.slice(i + 3).trim();
  return { title: raw.slice(0, i).trim(), body: body.charAt(0).toUpperCase() + body.slice(1) };
}
const hl = (list: string[]) => list.map(splitHighlight);

export const profile = {
  name: "Gianluca Lourenço Alves",
  shortName: "Gianluca Alves",
  location: { pt: "Jacareí, SP, Brasil", en: "Jacareí, SP, Brazil" },
  started: 2025,
  github: "https://github.com/GianlucaAlves",
  linkedin: "https://linkedin.com/in/gianluca-alves",
};

export const education = {
  institution: "Fatec Jacareí",
  title: {
    pt: "Tecnólogo em Desenvolvimento de Software Multiplataforma",
    en: "Associate Degree in Multiplatform Software Development",
  },
  start: "2025-08",
  end: "2028-07",
};

const projectList: Omit<Project, "date">[] = [
  {
    id: "greener",
    kind: "academic",
    team: true,
    stack: ["React", "TypeScript", "NestJS", "TypeORM", "PostgreSQL", "Docker", "Azure", "SonarQube"],
    repo: "https://github.com/Seliganessecodigo/ABP-3DSM",
    live: "https://seliganessecodigo.github.io/ABP-3DSM/",
    screenshots: [
      { file: "greener-1.jpg", caption: { pt: "Dashboard ambiental: energia, CO₂e, sucesso da coleta, série temporal e composição por aplicação.", en: "Environmental dashboard: energy, CO₂e, collection success, time series and composition by application." } },
      { file: "greener-2.jpg", caption: { pt: "Catálogo de aplicações monitoradas, com região, estado e ações.", en: "Catalog of monitored applications with region, state and actions." } },
      { file: "greener-3.jpg", caption: { pt: "Detalhe de uma aplicação: energia, CO₂e, cobertura e evidências da coleta.", en: "Application detail: energy, CO₂e, coverage and collection evidence." } },
      { file: "greener-4.jpg", caption: { pt: "Ranking por impacto das aplicações em CO₂e, com período e critérios.", en: "Impact ranking of applications by CO₂e, with period and criteria." } },
      { file: "greener-5.jpg", caption: { pt: "Comparação de três aplicações: energia, emissões, CPU, memória, disco e rede.", en: "Comparison of three applications: energy, emissions, CPU, memory, disk and network." } },
      { file: "greener-6.jpg", caption: { pt: "Simulação regional: o mesmo consumo em outra região reduz as emissões em 77,5%.", en: "Regional simulation: the same consumption in another region cuts emissions by 77.5%." } },
    ],
    text: {
      pt: {
        title: "GreenER",
        summary: "Plataforma de monitoramento e análise ambiental de aplicações: métricas operacionais, estimativas de energia e emissões de CO₂e.",
        problem: "Dar visibilidade ao impacto ambiental de aplicações, com indicadores rastreáveis até os dados e a metodologia de origem.",
        role: "Projeto universitário em equipe (ABP-3DSM, cinco integrantes). Gianluca é o maior contribuidor do repositório; a autoria dos módulos é compartilhada.",
        highlights: hl([
          "CI da base documentada — 542 testes de frontend, 705 de backend e 3 fluxos integrados aprovados, com gate SonarQube Cloud.",
          "Monitoramento e cálculo — catálogo dinâmico, monitoramento contínuo e estimativas de energia e CO₂e com snapshots de cálculo.",
          "Análise — dashboard, histórico, ranking, comparação e simulação regional, separando ausência, erro e dado desatualizado.",
          "Arquitetura — React 19 e TypeScript no frontend; NestJS em módulos e camadas; TypeORM e PostgreSQL com migrations versionadas.",
          "Qualidade — integrações validadas, auditoria transacional, CI com lint, tipagem, builds, migrations e SonarQube Cloud.",
          "Documentação — site estático em 12 idiomas com verificação automática de equivalência de conteúdo, contratos e links.",
        ]),
      },
      en: {
        title: "GreenER",
        summary: "Environmental monitoring and analysis platform for applications: operational metrics, energy estimates and CO₂e emissions.",
        problem: "Make the environmental impact of applications visible, with indicators traceable to their source data and methodology.",
        role: "University team project (ABP-3DSM, five members). Gianluca is the top contributor to the repository; module authorship is shared.",
        highlights: hl([
          "Documented baseline CI — 542 frontend tests, 705 backend tests and 3 integrated flows passing, with a SonarQube Cloud gate.",
          "Monitoring and calculation — dynamic catalog, continuous monitoring and energy and CO₂e estimates with calculation snapshots.",
          "Analysis — dashboard, history, ranking, comparison and regional simulation, separating missing, failed and stale data.",
          "Architecture — React 19 and TypeScript frontend; NestJS in modules and layers; TypeORM and PostgreSQL with versioned migrations.",
          "Quality — validated integrations, transactional auditing, CI with lint, typing, builds, migrations and SonarQube Cloud.",
          "Documentation — static site in 12 languages with automated checks of content, contract and link parity.",
        ]),
      },
    },
  },
  {
    id: "jornada-estagio",
    kind: "personal",
    team: false,
    stack: ["React", "TypeScript", "Vite", "Zustand", "Vitest", "Python"],
    repo: "https://github.com/GianlucaAlves/a-jornada-de-estagio-",
    live: "https://a-jornada-de-estagio.vercel.app",
    screenshots: [
      { file: "jornada-estagio-1.jpg", caption: { pt: "Abertura: “A história da Ana” em cenário de escritório pixel art.", en: "Opening: “Ana’s story” title screen in a pixel art office." } },
      { file: "jornada-estagio-2.jpg", caption: { pt: "Escritório: monólogo interno da Ana no primeiro dia, com HUD de nível e XP.", en: "Office scene: Ana’s inner monologue on day one, with level and XP HUD." } },
      { file: "jornada-estagio-3.jpg", caption: { pt: "Diálogo com Tiago (apoio operacional) sobre a senha inicial.", en: "Dialogue with Tiago (IT support) about the initial password." } },
      { file: "jornada-estagio-4.jpg", caption: { pt: "Minigame: montar a senha temporária com pistas dos colegas.", en: "Minigame: assembling the temporary password from coworkers' clues." } },
      { file: "jornada-estagio-5.jpg", caption: { pt: "Mapa da jornada com 50 XP, itens e habilidades conquistadas.", en: "Journey map at 50 XP with collected items and skills." } },
      { file: "jornada-estagio-6.jpg", caption: { pt: "Nível 2 desbloqueado: Estagiária em adaptação.", en: "Level 2 unlocked: Intern in adaptation." } },
    ],
    text: {
      pt: {
        title: "A Jornada do Estágio",
        summary: "Apresentação corporativa em forma de jogo point-and-click: a história da Ana, estagiária, em seis fases até a efetivação.",
        problem: "Conduzir uma apresentação ao vivo para estagiários de várias áreas, por vídeo comprimido, com cinco apresentadores revezando as fases.",
        role: "Repositório de Gianluca. A apresentação é feita por cinco pessoas; Gianluca apresenta a fase 4, “Saber se vender”.",
        highlights: hl([
          "Design para vídeo — texto nunca abaixo de 22px, bordas de 3px, sem gradientes e pixel art em escala única (4×).",
          "Feito para o ao vivo — alvos largos, saída sempre visível, todo puzzle com voltar e aviso de erro.",
          "Estado e conteúdo — máquina de estado única com Zustand; teste que valida o grafo inteiro de fases, itens, skills e NPCs.",
          "Geometria testada — testes reprovam personagens fora do piso e hotspots sobrepostos ou inacessíveis.",
          "Arte gerada por script — pixel art criada por um gerador em Python sem dependências.",
        ]),
      },
      en: {
        title: "The Internship Journey",
        summary: "Corporate presentation shaped as a point-and-click game: the story of Ana, an intern, across six phases until she is hired.",
        problem: "Run a live presentation for interns from any field, over compressed video, with five presenters taking turns.",
        role: "Gianluca’s repository. The talk is given by five people; Gianluca presents phase 4, “Selling yourself”.",
        highlights: hl([
          "Designed for video — text never below 22px, 3px borders, no gradients and pixel art at a single 4× scale.",
          "Built for live use — wide targets, an always-visible exit, every puzzle with back and error feedback.",
          "State and content — single Zustand state machine; a test validates the whole graph of phases, items, skills and NPCs.",
          "Tested geometry — tests reject characters off the floor and overlapping or unreachable hotspots.",
          "Script-generated art — pixel art produced by a dependency-free Python generator.",
        ]),
      },
    },
  },
  {
    id: "plandica",
    kind: "personal",
    team: false,
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Node.js", "Express", "Prisma", "PostgreSQL"],
    repo: "https://github.com/GianlucaAlves/GrowOps",
    live: "",
    screenshots: [
      { file: "plandica-1.jpg", caption: { pt: "Painel inicial com tarefas do dia e ações rápidas.", en: "Home dashboard with today’s tasks and quick actions." } },
      { file: "plandica-2.jpg", caption: { pt: "Jardins e ambientes de cultivo com suas plantas.", en: "Gardens and growing spaces with their plants." } },
      { file: "plandica-3.jpg", caption: { pt: "Plantas cadastradas com espécie e jardim.", en: "Registered plants with species and garden." } },
      { file: "plandica-4.jpg", caption: { pt: "Diário: linha do tempo de regas, adubações, podas e observações.", en: "Journal: timeline of watering, feeding, pruning and observations." } },
      { file: "plandica-5.jpg", caption: { pt: "Mais registros do diário de cultivo.", en: "More grow-journal entries." } },
      { file: "plandica-6.jpg", caption: { pt: "Registro de rega com planta, volume e histórico.", en: "Watering log with plant, volume and history." } },
    ],
    text: {
      pt: {
        title: "Plandica",
        summary: "Sistema full stack para registrar, acompanhar e analisar o ciclo de vida de plantas em cultivo doméstico.",
        problem: "Organizar plantas, eventos, tarefas e histórico de cultivo em um fluxo único, do plantio à colheita.",
        role: "Projeto pessoal, com autoria e desenvolvimento de Gianluca.",
        highlights: hl([
          "Monorepo com npm workspaces — apps Next.js e Express, pacotes compartilhados e scripts unificados.",
          "Diário de cultivo — eventos padronizados com medições (pH, EC, temperatura), fotos e linha do tempo por planta.",
          "Upload de fotos — conversão HEIC→JPEG no navegador, miniaturas automáticas e object storage.",
          "Requisitos formalizados — histórias, critérios de aceite e requisitos de segurança (cookies HttpOnly, CSRF, autorização por usuário).",
          "Planner recorrente — tarefas com recorrência, lembretes e conclusão com observação.",
        ]),
      },
      en: {
        title: "Plandica",
        summary: "Full stack system to record, track, and analyze the life cycle of home-grown plants.",
        problem: "Keep plants, events, tasks, and cultivation history in one workflow, from seedling to harvest.",
        role: "Personal project, designed and built by Gianluca.",
        highlights: hl([
          "npm workspaces monorepo — Next.js and Express apps, shared packages, and unified scripts.",
          "Grow journal — standardized events with measurements (pH, EC, temperature), photos, and a timeline per plant.",
          "Photo uploads — HEIC→JPEG conversion in the browser, automatic thumbnails, and object storage.",
          "Formal requirements — user stories, acceptance criteria, and security requirements (HttpOnly cookies, CSRF, per-user authorization).",
          "Recurring planner — tasks with recurrence, reminders, and completion notes.",
        ]),
      },
    },
  },
  {
    id: "medsystem",
    kind: "personal",
    team: false,
    stack: ["React", "TypeScript", "Tailwind CSS", "shadcn/ui", "Node.js", "Express", "PostgreSQL", "JWT", "Docker"],
    repo: "https://github.com/GianlucaAlves/MedSystem",
    live: "",
    screenshots: [
      { file: "medsystem-1.jpg", caption: { pt: "Dashboard com o total de pacientes e agendamentos por status (dados fictícios).", en: "Dashboard with patient totals and appointments by status (fictitious data)." } },
      { file: "medsystem-2.jpg", caption: { pt: "Lista de pacientes com telefone e e-mail.", en: "Patients list with phone and e-mail." } },
      { file: "medsystem-3.jpg", caption: { pt: "Cadastro de novo paciente.", en: "New-patient form." } },
      { file: "medsystem-4.jpg", caption: { pt: "Agenda com horários, paciente e status coloridos.", en: "Schedule with times, patient and colour-coded status." } },
      { file: "medsystem-5.jpg", caption: { pt: "Novo agendamento: paciente, início, fim e status.", en: "New appointment: patient, start, end and status." } },
      { file: "medsystem-6.jpg", caption: { pt: "Tela de login do sistema.", en: "System login screen." } },
    ],
    text: {
      pt: {
        title: "MedSystem",
        summary: "Sistema full stack de agendamentos médicos com autenticação, perfis de acesso e dashboard.",
        problem: "Gerenciar pacientes e agendamentos com controle de acesso e sem conflitos de horário.",
        role: "Projeto pessoal, com autoria e desenvolvimento de Gianluca.",
        highlights: hl([
          "Autenticação e perfis — senhas com bcrypt, JWT com expiração de 24h e perfis ADMIN/USER protegendo rotas sensíveis.",
          "Conflito de horários — operador OVERLAPS do PostgreSQL detecta sobreposições, ignorando agendamentos cancelados ou finalizados.",
          "Dashboard — contagem de pacientes e distribuição de agendamentos por status calculadas com COUNT e GROUP BY.",
          "SQL direto — driver pg sem ORM, com visibilidade total das consultas executadas.",
          "Monorepo — um único npm run dev inicia API e frontend em paralelo.",
        ]),
      },
      en: {
        title: "MedSystem",
        summary: "Full stack medical scheduling system with authentication, access roles, and a dashboard.",
        problem: "Manage patients and appointments with access control and without time conflicts.",
        role: "Personal project, designed and built by Gianluca.",
        highlights: hl([
          "Authentication and roles — bcrypt passwords, 24h JWT tokens, and ADMIN/USER roles protecting sensitive routes.",
          "Time conflicts — PostgreSQL’s OVERLAPS operator detects overlaps, ignoring canceled or completed appointments.",
          "Dashboard — patient counts and appointment status distribution computed with COUNT and GROUP BY.",
          "Direct SQL — pg driver without an ORM, keeping every executed query visible.",
          "Monorepo — a single npm run dev starts the API and frontend in parallel.",
        ]),
      },
    },
  },
  {
    id: "fatecbot",
    kind: "academic",
    team: true,
    stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "shadcn/ui", "Node.js", "Express", "Prisma", "PostgreSQL", "Docker", "JWT"],
    repo: "https://github.com/GianlucaAlves/ABP---2DSM-2026",
    live: "",
    screenshots: [],
    text: {
      pt: {
        title: "FatecBot",
        summary: "Autoatendimento da Secretaria Acadêmica da Fatec Jacareí baseado em chatbot conversacional.",
        problem: "Responder dúvidas acadêmicas com respostas rastreáveis, encaminhar perguntas à secretaria e administrar o conteúdo.",
        role: "Projeto acadêmico. A fonte não registra a divisão de autoria entre integrantes; os destaques descrevem o produto, não a contribuição individual de Gianluca.",
        highlights: hl([
          "Árvore de navegação com evidências — nós com resumo, trecho e fonte oficial para rastreabilidade.",
          "Painéis Admin e Secretaria — CRUD de nós, gestão de perguntas e logs de atendimento por perfil.",
          "RBAC com JWT — controle de acesso por papel (ADMIN/SECRETARIA) e proteção de rotas no backend.",
          "Encaminhamento com anexos — envio de perguntas com validação e arquivos PDF/JPG/PNG.",
          "Docker Compose — frontend, backend e PostgreSQL executados com um único comando.",
        ]),
      },
      en: {
        title: "FatecBot",
        summary: "Chatbot-based self-service for the Academic Secretariat of Fatec Jacareí.",
        problem: "Answer academic questions with traceable responses, route questions to the secretariat, and manage the content.",
        role: "Academic project. The source does not record how authorship was split among members; the highlights describe the product, not Gianluca’s individual contribution.",
        highlights: hl([
          "Navigation tree with evidence — nodes with summary, excerpt, and official source for traceability.",
          "Admin and Secretariat panels — node CRUD, question management, and service logs per role.",
          "RBAC with JWT — role-based access (ADMIN/SECRETARIA) and protected backend routes.",
          "Routing with attachments — question submission with validation and PDF/JPG/PNG files.",
          "Docker Compose — frontend, backend, and PostgreSQL started with a single command.",
        ]),
      },
    },
  },
  {
    id: "megasena-checker",
    kind: "personal",
    team: false,
    stack: ["React", "TypeScript", "Styled Components", "Node.js", "Express", "PostgreSQL", "Docker"],
    repo: "https://github.com/GianlucaAlves/MegaSena-Conferidor-WebApp",
    live: "",
    screenshots: [
      { file: "megasena-checker-1.jpg", caption: { pt: "Resultado mais recente carregado da API local (concurso 2983).", en: "Latest result loaded from the local API (draw 2983)." } },
      { file: "megasena-checker-2.jpg", caption: { pt: "Estatísticas dos 2.983 concursos e distribuição de pares e ímpares.", en: "Statistics for all 2,983 draws and the even/odd distribution." } },
      { file: "megasena-checker-3.jpg", caption: { pt: "Pares de dezenas que mais saíram juntos e top 10 dezenas mais sorteadas.", en: "Number pairs drawn together most often and the top 10 most drawn numbers." } },
      { file: "megasena-checker-4.jpg", caption: { pt: "Busca pelo concurso nº 1, de 1996.", en: "Search for draw no. 1, from 1996." } },
      { file: "megasena-checker-5.jpg", caption: { pt: "Layout responsivo no celular.", en: "Responsive layout on mobile." } },
    ],
    text: {
      pt: {
        title: "Mega-Sena Conferidor",
        summary: "Aplicação full stack para consultar o sorteio mais recente ou qualquer concurso da Mega-Sena pelo número.",
        problem: "Consultar resultados de forma simples e executar o ambiente completo em qualquer máquina sem configuração manual.",
        role: "Projeto pessoal, com autoria e desenvolvimento de Gianluca.",
        highlights: hl([
          "Docker Compose — três containers isolados (frontend, backend e PostgreSQL) orquestrados para execução sem configuração manual.",
          "API REST tipada — backend Express em TypeScript com rotas para o concurso mais recente e busca por número.",
          "Frontend tipado — React com Styled Components e Context API própria (useMegaSena) para busca, resultados, carregamento e erros.",
          "PostgreSQL persistente — volume Docker preserva os dados entre reinicializações.",
          "Painel de estatísticas — componente dedicado a dados agregados dos sorteios.",
        ]),
      },
      en: {
        title: "Mega-Sena Checker",
        summary: "Full stack application to look up the latest Mega-Sena draw or any contest by number.",
        problem: "Make lottery results easy to query and run the whole environment on any machine without manual setup.",
        role: "Personal project, designed and built by Gianluca.",
        highlights: hl([
          "Docker Compose — three isolated containers (frontend, backend, and PostgreSQL) orchestrated for zero-configuration runs.",
          "Typed REST API — TypeScript Express backend with routes for the latest contest and search by number.",
          "Typed frontend — React with Styled Components and a custom Context API (useMegaSena) for search, results, loading, and errors.",
          "Persistent PostgreSQL — a Docker volume keeps data across restarts.",
          "Statistics panel — dedicated component for aggregated draw data.",
        ]),
      },
    },
  },
  {
    id: "terminal-portfolio",
    kind: "personal",
    team: false,
    stack: ["React", "TypeScript", "Tailwind CSS", "Vite"],
    repo: "https://github.com/GianlucaAlves/portfolio",
    live: "https://portfolio-gamma-peach-gelajuwt1r.vercel.app",
    screenshots: [
      { file: "terminal-portfolio-1.jpg", caption: { pt: "Comando about: foto, bio, localização e objetivos.", en: "about command: photo, bio, location and goals." } },
      { file: "terminal-portfolio-2.jpg", caption: { pt: "Comando projects: cartão de projeto com prévia do site.", en: "projects command: project card with live site preview." } },
      { file: "terminal-portfolio-3.jpg", caption: { pt: "Comando skills: tecnologias principais.", en: "skills command: main technologies." } },
      { file: "terminal-portfolio-4.jpg", caption: { pt: "Comando resume: currículo formatado no terminal.", en: "resume command: formatted resume in the terminal." } },
      { file: "terminal-portfolio-5.jpg", caption: { pt: "Comando games: snake, pacman e pokemon disponíveis.", en: "games command: snake, pacman and pokemon available." } },
      { file: "terminal-portfolio-6.jpg", caption: { pt: "Jogo Snake rodando dentro do terminal.", en: "Snake game running inside the terminal." } },
    ],
    text: {
      pt: {
        title: "Portfólio interativo em terminal",
        summary: "Portfólio pessoal em estilo terminal, com comandos, histórico e conteúdo em português e inglês.",
        problem: "Apresentar projetos, habilidades e experiências de forma memorável e facilitar o contato com empregadores e colaboradores.",
        role: "Projeto pessoal, com autoria e desenvolvimento de Gianluca.",
        highlights: hl([
          "Interface de terminal — simulador criado do zero com parser de comandos, histórico de navegação, autocomplete e feedback em tempo real.",
          "Tipagem forte — aplicação 100% tipada em TypeScript, com tipos para comandos, conteúdo multilíngue e props.",
          "Internacionalização — conteúdo em arquivos separados (pt.ts, en.ts) e troca de idioma pelo comando lang, sem recarregar a página.",
          "Design inspirado em Matrix — animações CSS, efeito de digitação e paleta dark/green com Tailwind CSS.",
          "Arquitetura modular — comandos, conteúdo, componentes e tipos separados, facilitando novas funcionalidades.",
        ]),
      },
      en: {
        title: "Interactive terminal portfolio",
        summary: "Terminal-style personal portfolio with commands, history, and content in Portuguese and English.",
        problem: "Showcase projects, skills, and experience in a memorable way and make it easy for employers and collaborators to get in touch.",
        role: "Personal project, designed and built by Gianluca.",
        highlights: hl([
          "Terminal interface — simulator built from scratch with a command parser, navigation history, autocomplete, and real-time feedback.",
          "Strong typing — fully typed TypeScript application with types for commands, multilingual content, and props.",
          "Internationalization — content in separate files (pt.ts, en.ts) and language switching through the lang command, without reloading.",
          "Matrix-inspired design — CSS animations, typing effect, and a dark/green palette with Tailwind CSS.",
          "Modular architecture — commands, content, components, and types kept apart to ease new features.",
        ]),
      },
    },
  },
  {
    id: "mega-palpites",
    kind: "personal",
    team: false,
    stack: ["React", "TypeScript", "Vite", "Tailwind CSS"],
    repo: "https://github.com/GianlucaAlves/mega-sena-suggester",
    live: "https://mega-sena-suggester.vercel.app",
    screenshots: [
      { file: "mega-palpites-1.jpg", caption: { pt: "Página inicial: cartela manual, sugestão automática e painel de histórico.", en: "Home: manual ticket, automatic suggestions and history panel." } },
      { file: "mega-palpites-2.jpg", caption: { pt: "Sugestão automática: dezenas geradas com um clique.", en: "Automatic suggestion: numbers generated in one click." } },
      { file: "mega-palpites-3.jpg", caption: { pt: "Cartela manual com 6 dezenas selecionadas.", en: "Manual ticket with 6 numbers selected." } },
      { file: "mega-palpites-4.jpg", caption: { pt: "Histórico com jogos automáticos e manuais salvos.", en: "History listing saved automatic and manual games." } },
      { file: "mega-palpites-5.jpg", caption: { pt: "Sorteio visual: globo de bolas e dezenas sorteadas.", en: "Visual draw: ball drum and drawn numbers." } },
      { file: "mega-palpites-6.jpg", caption: { pt: "Segundo sorteio com resultado comparado aos jogos salvos.", en: "Second draw with result compared against saved games." } },
    ],
    text: {
      pt: {
        title: "Mega Palpites",
        summary: "Plataforma frontend para gerar, montar, guardar e simular palpites da Mega-Sena.",
        problem: "Evoluir um exercício acadêmico para uma aplicação de portfólio completa, com geração automática, seleção manual, histórico e simulação.",
        role: "Projeto pessoal, com autoria e desenvolvimento de Gianluca, evoluído a partir de um exercício acadêmico.",
        highlights: hl([
          "Gerador automático — seis dezenas aleatórias sem repetição, com múltiplos palpites únicos em um clique.",
          "Cartela manual — interface inspirada na cartela física, com feedback visual em tempo real.",
          "Histórico — registro dos palpites da sessão para consulta e comparação.",
          "Simulador de sorteio — confere os palpites contra um resultado gerado.",
          "Evolução contínua — refatoração de código existente até uma aplicação completa.",
        ]),
      },
      en: {
        title: "Mega Palpites",
        summary: "Frontend platform to generate, build, keep, and simulate Mega-Sena bets.",
        problem: "Grow an academic exercise into a complete portfolio application with automatic generation, manual selection, history, and simulation.",
        role: "Personal project, designed and built by Gianluca, evolved from an academic exercise.",
        highlights: hl([
          "Automatic generator — six random numbers without repetition, several unique bets in one click.",
          "Manual card — interface inspired by the physical bet card, with real-time visual feedback.",
          "History — session record of generated bets for review and comparison.",
          "Draw simulator — checks bets against a generated result.",
          "Continuous evolution — refactoring existing code into a complete application.",
        ]),
      },
    },
  },
  {
    id: "agrirslab",
    kind: "academic",
    team: true,
    stack: ["HTML", "CSS", "JavaScript", "Node.js", "Express", "PostgreSQL", "Git", "Scrum"],
    repo: "https://github.com/GianlucaAlves/Website-Institucional-AgrirsLab-INPE",
    live: "https://website-institucional-agrirs-lab-in.vercel.app/home.html",
    screenshots: [
      { file: "agrirslab-1.jpg", caption: { pt: "Página inicial com carrossel de imagens aéreas de lavouras.", en: "Home page with aerial farmland image carousel." } },
      { file: "agrirslab-2.jpg", caption: { pt: "Home: pilares do laboratório e portal de seções.", en: "Home: lab pillars and portal sections." } },
      { file: "agrirslab-3.jpg", caption: { pt: "Sobre: missão, valores, visão e metodologia.", en: "About: mission, values, vision and methodology." } },
      { file: "agrirslab-4.jpg", caption: { pt: "Áreas de atuação: monitoramento agrícola, desmatamento e produtividade.", en: "Research areas: crop monitoring, deforestation and yield estimation." } },
      { file: "agrirslab-5.jpg", caption: { pt: "Parceiros institucionais: INPE, Brazil Data Cube, Conab, CNPq, FAPESP, CAPES.", en: "Institutional partners: INPE, Brazil Data Cube, Conab, CNPq, FAPESP, CAPES." } },
      { file: "agrirslab-6.jpg", caption: { pt: "Contato: mapa de localização e formulário preenchido.", en: "Contact: location map and filled-in form." } },
    ],
    text: {
      pt: {
        title: "Agrirslab (INPE)",
        summary: "Website institucional desenvolvido em grupo para o Laboratório de Sensoriamento Remoto Agrícola do INPE.",
        problem: "Centralizar informações sobre pesquisas, projetos, equipe e publicações científicas do laboratório, facilitando o acesso da comunidade acadêmica e do público interessado.",
        role: "Trabalho em equipe. Gianluca declara participação no frontend, no backend e na modelagem do banco de dados, além da implementação do painel administrativo com autenticação. A metodologia Scrum foi aplicada pela equipe.",
        highlights: hl([
          "Arquitetura full stack — frontend responsivo em HTML/CSS/JS, backend Node.js com Express e banco relacional com modelagem entidade-relacionamento, com atuação em todas as camadas.",
          "Painel administrativo com autenticação — CRUD com autenticação JWT para gestão de notícias, membros da equipe e conteúdo institucional.",
          "Scrum — três sprints documentadas com burndown, backlog priorizado, DoR/DoD e entregas incrementais apresentadas ao cliente.",
        ]),
      },
      en: {
        title: "Agrirslab (INPE)",
        summary: "Institutional website built as a team for INPE’s Agricultural Remote Sensing Laboratory.",
        problem: "Bring the laboratory’s research, projects, team, and scientific publications into one place for the academic community and the interested public.",
        role: "Team project. Gianluca reports contributions to the frontend, backend, and database modeling, and implemented the authenticated admin panel. Scrum was applied by the whole team.",
        highlights: hl([
          "Full stack architecture — responsive HTML/CSS/JS frontend, Node.js and Express backend, and a relational database with entity-relationship modeling, with work across every layer.",
          "Authenticated admin panel — CRUD with JWT authentication to manage news, team members, and institutional content.",
          "Scrum — three documented sprints with burndown charts, a prioritized backlog, DoR/DoD, and incremental client demos.",
        ]),
      },
    },
  },
];

/**
 * Month each repository was created on GitHub (GitHub API `created_at`,
 * checked 2026-12-11). This is the only date we can prove for every project,
 * so it is what orders the mission log: a real chronology, not a guess.
 */
export const projectStarted: Record<string, string> = {
  agrirslab: "2025-09",
  "terminal-portfolio": "2026-02",
  medsystem: "2026-02",
  plandica: "2026-02",
  "mega-palpites": "2026-03",
  "megasena-checker": "2026-03",
  fatecbot: "2026-05",
  "jornada-estagio": "2026-09",
  greener: "2026-10",
};
const order = Object.keys(projectStarted);
export const projects: Project[] = projectList
  .map((p) => ({ ...p, date: projectStarted[p.id] }))
  .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

/** The five station modules of Act II. Skill names come from the source skill groups and the Ericsson stack. */
export const stackModules: StackModule[] = [
  {
    id: "frontend",
    label: { pt: "Frontend", en: "Frontend" },
    note: { pt: "Interfaces tipadas, do terminal interativo ao Angular de fábrica.", en: "Typed interfaces, from an interactive terminal to shop-floor Angular." },
    skills: ["React", "Next.js", "Angular", "TypeScript", "Tailwind CSS", "RxJS"],
  },
  {
    id: "backend",
    label: { pt: "Backend", en: "Backend" },
    note: { pt: "APIs REST, autenticação e regras de negócio em dois ecossistemas.", en: "REST APIs, authentication and business rules in two ecosystems." },
    skills: ["Node.js", "Express", "NestJS", "C# / .NET", "ASP.NET Core", "JWT"],
  },
  {
    id: "data",
    label: { pt: "Dados", en: "Data" },
    note: { pt: "Modelagem relacional, migrations versionadas e SQL escrito à mão.", en: "Relational modeling, versioned migrations and hand-written SQL." },
    skills: ["PostgreSQL", "SQL Server", "Prisma", "TypeORM", "Entity Framework Core"],
  },
  {
    id: "tools",
    label: { pt: "Ferramentas", en: "Tooling" },
    note: { pt: "Ambientes reproduzíveis e entregas que passam por CI.", en: "Reproducible environments and deliveries that go through CI." },
    skills: ["Docker", "Git", "Azure DevOps", "SonarQube", "Vitest", "Python", "Scrum"],
  },
  {
    id: "agents",
    label: { pt: "Agentes de IA", en: "AI agents" },
    note: { pt: "Servidores MCP e agentes especializados que implementam, revisam e testam.", en: "MCP servers and specialized agents that implement, review and test." },
    skills: ["MCP", "Agentes especializados", "Revisão automatizada", "Testes contra APIs reais"],
  },
];

/** English names for the few skill entries that are prose, not product names. */
export const skillNameEn: Record<string, string> = {
  "Agentes especializados": "Specialized agents",
  "Revisão automatizada": "Automated review",
  "Testes contra APIs reais": "Tests against real APIs",
};

/** How many public projects use a technology (Ericsson work is private, so it is counted apart). */
export const ericssonStack = new Set(["Angular", "RxJS", "C# / .NET", "ASP.NET Core", "SQL Server", "Entity Framework Core", "Azure DevOps", "Python", "MCP", "Agentes especializados", "Revisão automatizada", "Testes contra APIs reais"]);

export function projectsUsing(skill: string): number {
  return projects.filter((p) => p.stack.includes(skill)).length;
}

export const experience = {
  employer: "Ericsson",
  role: { pt: "Estagiário de Desenvolvimento de Software", en: "Software Development Intern" },
  start: "2026-05",
  systems: {
    pt: "Software no chão de fábrica: acompanha montagem, inspeção, reparo e ordens de produção, conectando o sistema local a um produto global de rastreabilidade de manufatura.",
    en: "Shop-floor software: tracks assembly, inspection, repair and production orders, connecting a local system to a global manufacturing traceability product.",
  },
  responsibility: {
    pt: "Uma falha nesses sistemas pode parar a produção.",
    en: "A failure in these systems can halt production.",
  },
  technologies: ["C# / .NET", "ASP.NET Core", "Entity Framework Core", "SQL Server", "Angular", "TypeScript", "RxJS", "i18n", "Python", "Azure DevOps", "MCP"],
};

export const achievements: Achievement[] = [
  {
    id: "legacy-migration",
    text: {
      pt: { metric: "08", unit: "microsserviços", title: "Modernização de legado", summary: "Liderei a migração de integrações do sistema de manufatura usado no chão de fábrica.", challenge: "O sistema dependia do banco de um produto legado que seria desativado. Uma integração quebrada poderia interromper fluxos de produção.", action: "Mapeei dependências, defini a sequência da migração e substituí acessos ao banco por APIs, serviço por serviço. Evoluí e publiquei versões da biblioteca compartilhada que conecta os sistemas.", result: "As integrações migradas passaram a se comunicar por APIs, com testes de comportamento e de integração sustentando cada etapa." },
      en: { metric: "08", unit: "microservices", title: "Legacy modernization", summary: "Led the integration migration for the manufacturing system used on the shop floor.", challenge: "The system depended on the database of a legacy product scheduled for retirement. A broken integration could interrupt production workflows.", action: "Mapped dependencies, defined the migration sequence and replaced database access with APIs, service by service. Evolved and published versions of the shared integration library.", result: "Migrated integrations communicate through APIs, with behavior and integration tests supporting each step." },
    },
  },
  {
    id: "global-product",
    text: {
      pt: { metric: "12", unit: "repositórios em 2 produtos", title: "Contribuição internacional", summary: "Contribuí para o produto global que rastreia montagem, inspeção, reparo e ordens de produção.", challenge: "Os produtos local e global atendem regras de manufatura que precisam permanecer coerentes entre sistemas e equipes.", action: "Entreguei funcionalidades e correções no produto global. Investiguei contratos no código e transformei bloqueios em pedidos precisos, com evidências para o outro time.", result: "Mudanças revisadas e incorporadas pela equipe internacional." },
      en: { metric: "12", unit: "repositories across 2 products", title: "International contribution", summary: "Contributed to the global product tracking assembly, inspection, repair and production orders.", challenge: "Local and global products serve manufacturing rules that must stay consistent across systems and teams.", action: "Delivered features and fixes to the global product. Investigated contracts in source code and turned blockers into precise, evidence-backed requests for the other team.", result: "Changes reviewed and incorporated by the international team." },
    },
  },
  {
    id: "integration-tests",
    text: {
      pt: { metric: "≈720", unit: "verificações automatizadas", title: "Confiança por execução", summary: "Estruturei projetos de testes com verificações que chegam às APIs reais.", challenge: "Uma resposta simulada pode parecer correta enquanto a API real mudou de formato. No chão de fábrica, essa divergência pode bloquear a produção.", action: "Criei projetos de testes com cerca de 720 verificações, incluindo testes unitários e integrações contra APIs reais.", result: "A abordagem revelou divergências que os mocks não identificavam. O total se refere aos projetos de testes, não à autoria individual de cada verificação." },
      en: { metric: "≈720", unit: "automated checks", title: "Confidence through execution", summary: "Established test projects with checks that reach the real APIs.", challenge: "A simulated response can look correct while the real API has changed shape. On the shop floor, that mismatch can block production.", action: "Created test projects with approximately 720 checks, including unit tests and integrations against real APIs.", result: "This exposed mismatches that mocks missed. The total describes the test projects, not individual authorship of every check." },
    },
  },
  {
    id: "agent-infrastructure",
    text: {
      pt: { metric: "MCP", unit: "infraestrutura própria", title: "Engenharia de agentes", summary: "Construí as ferramentas que ampliam minha capacidade de trabalhar em sistemas complexos.", challenge: "Agentes precisam de contexto, ferramentas adequadas e limites claros para produzir mudanças verificáveis.", action: "Desenvolvi servidores MCP para investigação de manufatura, rastreabilidade e dados, com agentes especializados e etapas de implementação, revisão, build e testes.", result: "Um ambiente próprio para investigar, implementar e verificar software. A decisão e a prova do resultado continuam comigo." },
      en: { metric: "MCP", unit: "custom infrastructure", title: "Agent engineering", summary: "Built the tools that expand my ability to work on complex systems.", challenge: "Agents need context, appropriate tools and clear boundaries to produce verifiable changes.", action: "Developed MCP servers for manufacturing, traceability and data investigation, with specialized agents and implementation, review, build and test stages.", result: "A custom environment to investigate, implement and verify software. Decisions and proof of the result remain mine." },
    },
  },
  {
    id: "error-contract",
    text: {
      pt: { metric: "08", unit: "serviços e o frontend", title: "Erros que orientam", summary: "Transformei falhas técnicas em mensagens localizadas e acionáveis no chão de fábrica.", challenge: "Mensagens técnicas sem tradução dificultavam entender o que aconteceu num ambiente multilíngue.", action: "Desenhei um contrato estruturado de códigos de erro e o implantei em oito serviços de backend e na camada de tradução do frontend.", result: "Falhas passaram a ter códigos estruturados e mensagens localizadas para quem opera o sistema." },
      en: { metric: "08", unit: "services and the frontend", title: "Errors that guide", summary: "Turned technical failures into localized, actionable shop-floor messages.", challenge: "Untranslated technical messages made it hard to understand what happened in a multilingual environment.", action: "Designed a structured error-code contract and rolled it out across eight backend services and the frontend translation layer.", result: "Failures have structured codes and localized messages for the people operating the system." },
    },
  },
  {
    id: "end-to-end",
    text: {
      pt: { metric: "E2E", unit: "do banco à interface", title: "Entrega de ponta a ponta", summary: "Conectei banco, APIs e Angular para resolver necessidades operacionais completas.", challenge: "Regras de operação precisam chegar à interface com validações, permissões e rastreabilidade coerentes.", action: "Entreguei regras configuráveis em tempo de execução, fluxos de aprovação auditáveis, interfaces traduzidas e paginação no servidor.", result: "Regras podem ser ajustadas sem nova implementação a cada mudança." },
      en: { metric: "E2E", unit: "database to interface", title: "End-to-end delivery", summary: "Connected databases, APIs and Angular to solve complete operational needs.", challenge: "Operational rules need to reach the interface with consistent validation, permissions and traceability.", action: "Delivered runtime-configurable rules, auditable approval workflows, translated interfaces and server-side pagination.", result: "Rules can be adjusted without a new implementation for every change." },
    },
  },
];

export const resume = {
  url: "https://raw.githubusercontent.com/GianlucaAlves/portfolio/ca05bef400eea260aeb5b2bd8b808e74f07d544d/portfolio-codebase/public/resume.pdf",
};

/** Only channels the owner already published. The phone number is never published. */
export const contacts: Contact[] = [
  { id: "email", label: { pt: "E-mail", en: "Email" }, href: "mailto:alves.gian@ymail.com", display: "alves.gian@ymail.com" },
  { id: "linkedin", label: { pt: "LinkedIn", en: "LinkedIn" }, href: profile.linkedin, display: "linkedin.com/in/gianluca-alves" },
  { id: "github", label: { pt: "GitHub", en: "GitHub" }, href: profile.github, display: "github.com/GianlucaAlves" },
  { id: "resume", label: { pt: "Currículo (PDF, em inglês)", en: "Résumé (PDF)" }, href: resume.url, display: "gianluca-alves-resume.pdf" },
];

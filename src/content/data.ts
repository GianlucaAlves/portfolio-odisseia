import type { Achievement, Contact, Highlight, Project, StackModule } from "./types";

/*
 * Professional content, reused from portfolio_genesis/src/content/professional.ts
 * (owner-approved sources). Nothing here is invented: every fact, number and
 * date comes from the source. The wording was rewritten in Gianluca's own
 * voice (first person, plainer), "Title — description" highlights are split
 * into two fields, and a few encoding errors in captions were fixed.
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
        summary: "Plataforma que mede o impacto ambiental de aplicações: métricas de operação, estimativa de energia e emissões de CO₂e.",
        problem: "Mostrar quanto uma aplicação pesa para o ambiente, com números que dá para rastrear até os dados e a metodologia de origem.",
        role: "Projeto da faculdade (ABP-3DSM) feito por cinco pessoas, em que fui Product Owner. Sou quem mais contribuiu no repositório, mas os módulos foram construídos a várias mãos.",
        highlights: hl([
          "CI documentado — 542 testes no frontend, 705 no backend e 3 fluxos integrados passando, com gate do SonarQube Cloud.",
          "Monitoramento e cálculo — catálogo dinâmico de aplicações, coleta contínua e estimativas de energia e CO₂e guardadas em snapshots.",
          "Análise — dashboard, histórico, ranking, comparação e simulação por região. A interface separa dado ausente, erro e dado desatualizado.",
          "Arquitetura — React 19 e TypeScript no front; NestJS organizado em módulos e camadas; TypeORM e PostgreSQL com migrations versionadas.",
          "Qualidade — integrações validadas, auditoria transacional e um CI que roda lint, tipagem, builds, migrations e SonarQube Cloud.",
          "Documentação — site estático em 12 idiomas, com checagem automática de que conteúdo, contratos e links batem entre eles.",
        ]),
      },
      en: {
        title: "GreenER",
        summary: "A platform that measures the environmental impact of applications: operational metrics, energy estimates and CO₂e emissions.",
        problem: "Show how much an application costs the environment, with numbers you can trace back to the source data and the method behind them.",
        role: "University project (ABP-3DSM) built by five people, where I was Product Owner. I’m the top contributor to the repository, but the modules were built by many hands.",
        highlights: hl([
          "Documented CI — 542 frontend tests, 705 backend tests and 3 integrated flows passing, behind a SonarQube Cloud gate.",
          "Monitoring and calculation — a dynamic catalog of applications, continuous collection, and energy and CO₂e estimates saved as snapshots.",
          "Analysis — dashboard, history, ranking, comparison and regional simulation. The interface tells missing data, errors and stale data apart.",
          "Architecture — React 19 and TypeScript on the front; NestJS split into modules and layers; TypeORM and PostgreSQL with versioned migrations.",
          "Quality — validated integrations, transactional auditing and a CI that runs lint, type checks, builds, migrations and SonarQube Cloud.",
          "Documentation — a static site in 12 languages, with automated checks that content, contracts and links match across all of them.",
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
        summary: "Uma apresentação corporativa que virou jogo point-and-click: a história da Ana, estagiária, em seis fases até ser efetivada.",
        problem: "Fazer uma apresentação ao vivo para estagiários de várias áreas, transmitida por vídeo comprimido, com cinco pessoas se revezando nas fases.",
        role: "O repositório é meu. Somos cinco apresentando, e eu fico com a fase 4, “Saber se vender”.",
        highlights: hl([
          "Pensado para vídeo — nenhum texto abaixo de 22px, bordas de 3px, nada de gradiente e pixel art sempre na mesma escala (4×).",
          "Feito para o ao vivo — alvos grandes, saída sempre à vista e todo puzzle com botão de voltar e aviso de erro.",
          "Estado e conteúdo — uma única máquina de estado em Zustand e um teste que valida o grafo inteiro de fases, itens, skills e NPCs.",
          "Geometria testada — os testes falham se um personagem sai do piso ou se um hotspot fica sobreposto ou inalcançável.",
          "Arte gerada por script — a pixel art sai de um gerador em Python, sem nenhuma dependência.",
        ]),
      },
      en: {
        title: "The Internship Journey",
        summary: "A corporate presentation turned into a point-and-click game: the story of Ana, an intern, across six phases until she gets hired.",
        problem: "Give a live talk to interns from every field, streamed over compressed video, with five presenters taking turns through the phases.",
        role: "The repository is mine. Five of us present it, and I take phase 4, “Selling yourself”.",
        highlights: hl([
          "Made for video — no text under 22px, 3px borders, no gradients and pixel art at one fixed scale (4×).",
          "Made for live use — big targets, an exit always in sight, and every puzzle with a back button and error feedback.",
          "State and content — one Zustand state machine and a test that validates the whole graph of phases, items, skills and NPCs.",
          "Tested geometry — tests fail if a character leaves the floor or a hotspot overlaps another or can’t be reached.",
          "Art from a script — the pixel art comes out of a Python generator with zero dependencies.",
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
        summary: "Sistema full stack para registrar e acompanhar o ciclo de vida de plantas cultivadas em casa.",
        problem: "Juntar plantas, eventos, tarefas e o histórico de cultivo num fluxo só, do plantio à colheita.",
        role: "Projeto pessoal. Pensei e construí sozinho.",
        highlights: hl([
          "Monorepo com npm workspaces — apps em Next.js e Express, pacotes compartilhados e os mesmos scripts para tudo.",
          "Diário de cultivo — eventos padronizados com medições (pH, EC, temperatura), fotos e uma linha do tempo para cada planta.",
          "Upload de fotos — conversão de HEIC para JPEG no próprio navegador, miniaturas automáticas e object storage.",
          "Requisitos no papel — histórias, critérios de aceite e requisitos de segurança, como cookies HttpOnly, CSRF e autorização por usuário.",
          "Planner recorrente — tarefas que se repetem, lembretes e conclusão com observação.",
        ]),
      },
      en: {
        title: "Plandica",
        summary: "Full stack system to log and follow the life cycle of plants grown at home.",
        problem: "Keep plants, events, tasks and growing history in a single flow, from seedling to harvest.",
        role: "Personal project. I designed and built it on my own.",
        highlights: hl([
          "npm workspaces monorepo — Next.js and Express apps, shared packages and the same scripts for everything.",
          "Grow journal — standard events with measurements (pH, EC, temperature), photos and a timeline for each plant.",
          "Photo uploads — HEIC to JPEG conversion right in the browser, automatic thumbnails and object storage.",
          "Requirements on paper — user stories, acceptance criteria and security requirements such as HttpOnly cookies, CSRF and per-user authorization.",
          "Recurring planner — repeating tasks, reminders and completion notes.",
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
        summary: "Sistema full stack de agendamento médico, com login, perfis de acesso e dashboard.",
        problem: "Cuidar de pacientes e agendamentos com controle de acesso e sem dois horários batendo.",
        role: "Projeto pessoal. Pensei e construí sozinho.",
        highlights: hl([
          "Login e perfis — senhas com bcrypt, JWT que expira em 24h e perfis ADMIN/USER protegendo as rotas sensíveis.",
          "Conflito de horários — o operador OVERLAPS do PostgreSQL acha sobreposições e ignora agendamentos cancelados ou finalizados.",
          "Dashboard — total de pacientes e agendamentos por status, calculados com COUNT e GROUP BY.",
          "SQL direto — driver pg, sem ORM, para ver exatamente cada consulta que roda.",
          "Monorepo — um único npm run dev sobe a API e o frontend juntos.",
        ]),
      },
      en: {
        title: "MedSystem",
        summary: "Full stack medical scheduling system with login, access roles and a dashboard.",
        problem: "Handle patients and appointments with access control and without two bookings clashing.",
        role: "Personal project. I designed and built it on my own.",
        highlights: hl([
          "Login and roles — bcrypt passwords, JWTs that expire in 24h and ADMIN/USER roles guarding the sensitive routes.",
          "Booking clashes — PostgreSQL’s OVERLAPS operator finds overlaps and skips canceled or completed appointments.",
          "Dashboard — patient totals and appointments by status, computed with COUNT and GROUP BY.",
          "Plain SQL — the pg driver with no ORM, so I can see every query that runs.",
          "Monorepo — a single npm run dev starts the API and the frontend together.",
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
        summary: "Chatbot de autoatendimento para a Secretaria Acadêmica da Fatec Jacareí.",
        problem: "Responder dúvidas acadêmicas mostrando de onde vem cada resposta, encaminhar perguntas à secretaria e deixar a equipe cuidar do conteúdo.",
        role: "Projeto da faculdade, em equipe. Não há registro de quem fez cada parte, então aqui eu descrevo o produto, e não a minha contribuição individual.",
        highlights: hl([
          "Respostas com fonte — cada nó da árvore de navegação traz resumo, trecho e a fonte oficial.",
          "Painéis de Admin e Secretaria — CRUD dos nós, gestão das perguntas e registro dos atendimentos, para cada perfil.",
          "RBAC com JWT — acesso por papel (ADMIN/SECRETARIA) e rotas protegidas no backend.",
          "Encaminhamento com anexos — perguntas enviadas com validação e arquivos PDF, JPG ou PNG.",
          "Docker Compose — frontend, backend e PostgreSQL sobem com um comando só.",
        ]),
      },
      en: {
        title: "FatecBot",
        summary: "Self-service chatbot for the Academic Secretariat at Fatec Jacareí.",
        problem: "Answer academic questions while showing where each answer comes from, route questions to the secretariat and let the staff manage the content.",
        role: "Team project at university. There’s no record of who built which part, so here I describe the product, not my individual contribution.",
        highlights: hl([
          "Answers with sources — every node in the navigation tree carries a summary, an excerpt and the official source.",
          "Admin and Secretariat panels — node CRUD, question management and a service log for each role.",
          "RBAC with JWT — role-based access (ADMIN/SECRETARIA) and protected backend routes.",
          "Routing with attachments — questions sent with validation and PDF, JPG or PNG files.",
          "Docker Compose — frontend, backend and PostgreSQL come up with one command.",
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
        summary: "App full stack para ver o último sorteio da Mega-Sena ou buscar qualquer concurso pelo número.",
        problem: "Consultar resultados sem complicação e rodar o ambiente inteiro em qualquer máquina, sem configurar nada na mão.",
        role: "Projeto pessoal. Pensei e construí sozinho.",
        highlights: hl([
          "Docker Compose — três containers (frontend, backend e PostgreSQL) que sobem juntos, sem configuração manual.",
          "API REST tipada — backend em Express e TypeScript, com rota para o último concurso e busca por número.",
          "Frontend tipado — React com Styled Components e um Context próprio (useMegaSena) para busca, resultado, carregamento e erro.",
          "Dados que ficam — um volume Docker mantém o PostgreSQL entre uma reinicialização e outra.",
          "Estatísticas — um painel só para os números agregados dos sorteios.",
        ]),
      },
      en: {
        title: "Mega-Sena Checker",
        summary: "Full stack app to see the latest Mega-Sena draw or look up any draw by its number.",
        problem: "Check results without fuss and run the whole environment on any machine, with nothing to set up by hand.",
        role: "Personal project. I designed and built it on my own.",
        highlights: hl([
          "Docker Compose — three containers (frontend, backend and PostgreSQL) that start together, with no manual setup.",
          "Typed REST API — an Express and TypeScript backend with a route for the latest draw and search by number.",
          "Typed frontend — React with Styled Components and a custom Context (useMegaSena) for search, results, loading and errors.",
          "Data that sticks — a Docker volume keeps PostgreSQL data across restarts.",
          "Statistics — a panel just for the aggregated draw numbers.",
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
        summary: "Meu portfólio anterior, em forma de terminal: comandos, histórico e conteúdo em português e inglês.",
        problem: "Mostrar projetos e experiência de um jeito que ficasse na memória, e facilitar o contato de quem quisesse me contratar ou trabalhar comigo.",
        role: "Projeto pessoal. Pensei e construí sozinho.",
        highlights: hl([
          "Terminal feito do zero — parser de comandos, histórico, autocomplete e resposta em tempo real.",
          "Tudo tipado — TypeScript em 100% do código, com tipos para comandos, conteúdo nos dois idiomas e props.",
          "Dois idiomas — conteúdo em arquivos separados (pt.ts, en.ts) e troca pelo comando lang, sem recarregar a página.",
          "Visual de Matrix — animações em CSS, efeito de digitação e paleta escura e verde com Tailwind CSS.",
          "Organização — comandos, conteúdo, componentes e tipos separados, para ser fácil adicionar coisa nova.",
        ]),
      },
      en: {
        title: "Interactive terminal portfolio",
        summary: "My previous portfolio, shaped like a terminal: commands, history and content in Portuguese and English.",
        problem: "Show my projects and experience in a way people would remember, and make it easy for anyone who wanted to hire me or work with me to get in touch.",
        role: "Personal project. I designed and built it on my own.",
        highlights: hl([
          "A terminal built from scratch — command parser, history, autocomplete and real-time feedback.",
          "Fully typed — TypeScript across 100% of the code, with types for commands, content in both languages and props.",
          "Two languages — content in separate files (pt.ts, en.ts), switched with the lang command and no page reload.",
          "Matrix look — CSS animations, a typing effect and a dark green palette with Tailwind CSS.",
          "Structure — commands, content, components and types kept apart, so adding something new is easy.",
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
        summary: "Site para gerar, montar, guardar e simular palpites da Mega-Sena.",
        problem: "Pegar um exercício da faculdade e transformar num app completo, com geração automática, escolha manual, histórico e simulação.",
        role: "Projeto pessoal, que começou como um exercício da faculdade. Pensei e construí sozinho.",
        highlights: hl([
          "Gerador automático — seis dezenas aleatórias sem repetir, e vários palpites diferentes num clique.",
          "Cartela manual — parecida com a cartela de papel, com retorno visual na hora.",
          "Histórico — os palpites da sessão ficam guardados para consultar e comparar.",
          "Simulador de sorteio — confere os palpites contra um resultado sorteado.",
          "Evolução — refatorei o código do exercício até ele virar um app completo.",
        ]),
      },
      en: {
        title: "Mega Palpites",
        summary: "A site to generate, build, save and simulate Mega-Sena bets.",
        problem: "Take a university exercise and turn it into a complete app, with automatic generation, manual picks, history and simulation.",
        role: "Personal project that started as a university exercise. I designed and built it on my own.",
        highlights: hl([
          "Automatic generator — six random numbers with no repeats, and several different bets in one click.",
          "Manual card — looks like the paper bet card, with instant visual feedback.",
          "History — the bets from your session are kept so you can look back and compare.",
          "Draw simulator — checks your bets against a generated result.",
          "Evolution — I refactored the exercise code until it became a complete app.",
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
        summary: "Site institucional do Laboratório de Sensoriamento Remoto Agrícola do INPE, feito em grupo.",
        problem: "Reunir num só lugar as pesquisas, os projetos, a equipe e as publicações do laboratório, para a comunidade acadêmica e para quem mais se interessar.",
        role: "Trabalho em equipe. Atuei no frontend, no backend e na modelagem do banco, e implementei o painel administrativo com login. A equipe toda trabalhou com Scrum.",
        highlights: hl([
          "Full stack — front responsivo em HTML, CSS e JS, backend em Node.js com Express e banco relacional com modelo entidade-relacionamento. Mexi em todas as camadas.",
          "Painel administrativo com login — CRUD protegido por JWT para cuidar das notícias, dos membros da equipe e do conteúdo do site.",
          "Scrum — três sprints documentadas com burndown, backlog priorizado, DoR/DoD e entregas apresentadas ao cliente a cada etapa.",
        ]),
      },
      en: {
        title: "Agrirslab (INPE)",
        summary: "Institutional website for INPE’s Agricultural Remote Sensing Laboratory, built as a team.",
        problem: "Bring the lab’s research, projects, team and publications into one place, for the academic community and anyone else who’s curious.",
        role: "Team project. I worked on the frontend, the backend and the database model, and I built the admin panel with login. The whole team worked in Scrum.",
        highlights: hl([
          "Full stack — a responsive HTML, CSS and JS front, a Node.js and Express backend and a relational database with an entity-relationship model. I worked on every layer.",
          "Admin panel with login — JWT-protected CRUD for the news, the team members and the site content.",
          "Scrum — three documented sprints with burndown charts, a prioritized backlog, DoR/DoD and a client demo at every step.",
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
    note: { pt: "Interfaces tipadas, do portfólio em terminal ao Angular do chão de fábrica.", en: "Typed interfaces, from a terminal-style portfolio to Angular on the shop floor." },
    skills: ["React", "Next.js", "Angular", "TypeScript", "Tailwind CSS", "RxJS"],
  },
  {
    id: "backend",
    label: { pt: "Backend", en: "Backend" },
    note: { pt: "APIs REST, autenticação e regra de negócio, tanto em Node quanto em .NET.", en: "REST APIs, authentication and business rules, in Node and in .NET alike." },
    skills: ["Node.js", "Express", "NestJS", "C# / .NET", "ASP.NET Core", "JWT"],
  },
  {
    id: "data",
    label: { pt: "Dados", en: "Data" },
    note: { pt: "Modelagem relacional, migrations versionadas e SQL escrito à mão quando vale a pena.", en: "Relational modeling, versioned migrations and hand-written SQL when it pays off." },
    skills: ["PostgreSQL", "SQL Server", "Prisma", "TypeORM", "Entity Framework Core"],
  },
  {
    id: "tools",
    label: { pt: "Ferramentas", en: "Tooling" },
    note: { pt: "Ambientes que sobem igual em qualquer máquina e entregas que passam pelo CI.", en: "Environments that run the same on any machine, and changes that go through CI." },
    skills: ["Docker", "Git", "Azure DevOps", "SonarQube", "Vitest", "Python", "Scrum"],
  },
  {
    id: "agents",
    label: { pt: "Agentes de IA", en: "AI agents" },
    note: { pt: "Servidores MCP e agentes especializados que implementam, revisam e testam junto comigo.", en: "MCP servers and specialized agents that implement, review and test alongside me." },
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
    pt: "Trabalho no software do chão de fábrica. Ele acompanha montagem, inspeção, reparo e ordens de produção, e liga o sistema local a um produto global de rastreabilidade de manufatura.",
    en: "I work on shop-floor software. It tracks assembly, inspection, repair and production orders, and links the local system to a global manufacturing traceability product.",
  },
  responsibility: {
    pt: "Se esses sistemas falham, a produção pode parar junto.",
    en: "If these systems fail, production can stop with them.",
  },
  technologies: ["C# / .NET", "ASP.NET Core", "Entity Framework Core", "SQL Server", "Angular", "TypeScript", "RxJS", "i18n", "Python", "Azure DevOps", "MCP"],
};

export const achievements: Achievement[] = [
  {
    id: "legacy-migration",
    text: {
      pt: { metric: "08", unit: "microsserviços", title: "Modernização de legado", summary: "Liderei a migração das integrações do sistema de manufatura usado no chão de fábrica.", challenge: "O sistema dependia do banco de um produto legado que ia ser desativado. Se uma integração quebrasse, fluxos de produção podiam parar.", action: "Mapeei as dependências, defini a ordem da migração e troquei o acesso direto ao banco por APIs, um serviço de cada vez. No caminho, evoluí e publiquei novas versões da biblioteca compartilhada que conecta os sistemas.", result: "As integrações migradas agora conversam por API, e cada etapa ficou coberta por testes de comportamento e de integração." },
      en: { metric: "08", unit: "microservices", title: "Legacy modernization", summary: "I led the migration of the integrations for the manufacturing system used on the shop floor.", challenge: "The system depended on the database of a legacy product that was about to be retired. One broken integration could stop production workflows.", action: "I mapped the dependencies, set the migration order and swapped direct database access for APIs, one service at a time. Along the way I evolved and published new versions of the shared library that connects the systems.", result: "The migrated integrations now talk through APIs, and every step is covered by behavior and integration tests." },
    },
  },
  {
    id: "global-product",
    text: {
      pt: { metric: "12", unit: "repositórios em 2 produtos", title: "Contribuição internacional", summary: "Contribuí com o produto global que rastreia montagem, inspeção, reparo e ordens de produção.", challenge: "O produto local e o global seguem regras de manufatura que precisam continuar coerentes entre sistemas e equipes diferentes.", action: "Entreguei funcionalidades e correções no produto global. Quando algo travava do lado do outro time, eu ia ao código entender o contrato e voltava com um pedido preciso, com as evidências na mão.", result: "As mudanças foram revisadas e incorporadas pela equipe internacional." },
      en: { metric: "12", unit: "repositories across 2 products", title: "International contribution", summary: "I contributed to the global product that tracks assembly, inspection, repair and production orders.", challenge: "The local and global products follow manufacturing rules that have to stay consistent across different systems and teams.", action: "I shipped features and fixes to the global product. When something was blocked on the other team’s side, I read the code to understand the contract and came back with a precise request, evidence attached.", result: "The international team reviewed and merged the changes." },
    },
  },
  {
    id: "integration-tests",
    text: {
      pt: { metric: "≈720", unit: "verificações automatizadas", title: "Confiança por execução", summary: "Montei projetos de teste com verificações que chegam até as APIs reais, e não param nos mocks.", challenge: "Uma resposta simulada pode parecer certa enquanto a API de verdade já mudou de formato. No chão de fábrica, essa diferença pode travar a produção.", action: "Criei projetos de teste com cerca de 720 verificações, entre testes unitários e integrações rodando contra as APIs reais.", result: "Esses testes pegaram divergências que os mocks deixavam passar. O número é o total dos projetos de teste; não escrevi sozinho cada uma das verificações." },
      en: { metric: "≈720", unit: "automated checks", title: "Confidence through execution", summary: "I set up test projects whose checks reach the real APIs instead of stopping at mocks.", challenge: "A mocked response can look right while the real API has already changed shape. On the shop floor, that gap can block production.", action: "I created test projects with about 720 checks, from unit tests to integrations running against the real APIs.", result: "These tests caught mismatches the mocks let through. The number is the total for the test projects; I didn’t write every single check myself." },
    },
  },
  {
    id: "agent-infrastructure",
    text: {
      pt: { metric: "MCP", unit: "infraestrutura própria", title: "Engenharia de agentes", summary: "Construí as ferramentas que me ajudam a trabalhar em sistemas grandes e complexos.", challenge: "Um agente só produz mudanças que dá para conferir se tiver contexto, as ferramentas certas e limites claros.", action: "Desenvolvi servidores MCP para investigar manufatura, rastreabilidade e dados, com agentes especializados e etapas de implementação, revisão, build e testes.", result: "Tenho um ambiente meu para investigar, implementar e verificar software. Quem decide e confere o resultado continua sendo eu." },
      en: { metric: "MCP", unit: "custom infrastructure", title: "Agent engineering", summary: "I built the tools that help me work on large, complex systems.", challenge: "An agent only produces changes you can verify when it has context, the right tools and clear limits.", action: "I developed MCP servers for manufacturing, traceability and data investigation, with specialized agents and implementation, review, build and test stages.", result: "I have my own environment to investigate, implement and verify software. I still make the calls and check the results." },
    },
  },
  {
    id: "error-contract",
    text: {
      pt: { metric: "08", unit: "serviços e o frontend", title: "Erros que dá para entender", summary: "Fiz as falhas técnicas virarem mensagens traduzidas e úteis para quem está no chão de fábrica.", challenge: "As mensagens eram técnicas e sem tradução. Num ambiente com vários idiomas, ficava difícil entender o que tinha acontecido.", action: "Desenhei um contrato estruturado de códigos de erro e o implantei em oito serviços de backend e na camada de tradução do frontend.", result: "Hoje cada falha tem um código estruturado e uma mensagem no idioma de quem opera o sistema." },
      en: { metric: "08", unit: "services and the frontend", title: "Errors people can read", summary: "I turned technical failures into translated messages that are useful to people on the shop floor.", challenge: "The messages were technical and untranslated. In a multilingual workplace, it was hard to tell what had gone wrong.", action: "I designed a structured error-code contract and rolled it out across eight backend services and the frontend translation layer.", result: "Every failure now has a structured code and a message in the language of whoever is running the system." },
    },
  },
  {
    id: "end-to-end",
    text: {
      pt: { metric: "E2E", unit: "do banco à interface", title: "Entrega de ponta a ponta", summary: "Liguei banco, APIs e Angular para resolver necessidades da operação do começo ao fim.", challenge: "Uma regra de operação só funciona se chegar à tela com validação, permissão e rastreabilidade coerentes.", action: "Entreguei regras configuráveis em tempo de execução, fluxos de aprovação auditáveis, telas traduzidas e paginação no servidor.", result: "As regras podem ser ajustadas sem uma nova implementação a cada mudança." },
      en: { metric: "E2E", unit: "database to interface", title: "End-to-end delivery", summary: "I connected the database, APIs and Angular to solve operational needs from start to finish.", challenge: "An operational rule only works if it reaches the screen with consistent validation, permissions and traceability.", action: "I delivered rules configurable at runtime, auditable approval flows, translated screens and server-side pagination.", result: "Rules can be adjusted without a new implementation for every change." },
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

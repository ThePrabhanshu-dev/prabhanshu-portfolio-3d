/**
 * SINGLE SOURCE OF TRUTH
 * ---------------------------------------------------------------------------
 * Change the copy, links and projects here. Every section reads from this file.
 *
 * Real data below comes from https://github.com/ThePrabhanshu-dev and its
 * public READMEs (checked December 2026). Anything marked PLACEHOLDER is a
 * clearly named, editable slot for Prabhanshu to confirm or replace.
 */

export type ProjectLinks = {
  github: string;
  live?: string;
  /** Shown under the live link when the host can be slow or asleep. */
  liveNote?: string;
};

export type Project = {
  id: string;
  title: string;
  subtitle: string;
  discipline: string[];
  year: string;
  role: string;
  stack: string[];
  problem: string;
  approach: string[];
  challenges: string[];
  links: ProjectLinks;
  /** Picks the shader plate for the hover preview and the grid card. 0–7. */
  variant: number;
  /** Grid poster geometry: 0 contours, 1 grid, 2 horizon, 3 rails, 4 dunes, 5 rings, 6 steps, 7 columns */
  plate: number;
};

export type Capability = {
  id: string;
  code: string;
  title: string;
  summary: string;
  tools: string[];
  practice: string;
  shipped: string;
};

export type ProcessStage = {
  index: string;
  title: string;
  lead: string;
  deliverables: string[];
  duration: string;
};

export type LabNote = {
  id: string;
  title: string;
  note: string;
  kind: string;
  year: string;
  href: string;
};

export const siteConfig = {
  name: 'Prabhanshu Shukla',
  shortName: 'Prabhanshu',
  wordmark: 'PRABHANSHU',
  role: 'Full-stack engineer',
  /** PLACEHOLDER: edit to match your current availability. */
  availability: 'Open to select work — 2026',
  location: {
    country: 'India',
    timezone: 'Asia/Kolkata',
    timezoneLabel: 'IST',
    coordinates: '26.22°N / 81.24°E',
    coordinatesNote: 'Raebareli, Uttar Pradesh',
  },
  email: 'prabhupandit82@gmail.com',
  github: 'https://github.com/ThePrabhanshu-dev',
  githubHandle: 'ThePrabhanshu-dev',
  /** Taken from the badge in the TRENDVERSE README. Verify before launch. */
  linkedin: 'https://www.linkedin.com/in/prabhanshu-shukla/',
  buildTag: 'PORTFOLIO / 2026 / INSTRUMENT 01',

  nav: [
    { label: 'Manifesto', href: '#manifesto', index: '01' },
    { label: 'Works', href: '#works', index: '02' },
    { label: 'Stack', href: '#capabilities', index: '03' },
    { label: 'Process', href: '#process', index: '04' },
    { label: 'Lab', href: '#lab', index: '05' },
    { label: 'Contact', href: '#contact', index: '06' },
  ],

  hero: {
    eyebrow: 'Prabhanshu Shukla — Full-stack engineer',
    /** Each string is one masked line of the headline. */
    headline: ['Software', 'built to', 'hold.'],
    /** The last line gets the italic serif treatment. */
    headlineItalicLine: 2,
    standfirst:
      'I design and build web products end to end: TypeScript on the surface, .NET, queues and SQL underneath, WebGL where it earns its place. Based in India. Working everywhere.',
    primaryCta: { label: 'See selected works', href: '#works' },
    secondaryCta: { label: 'Email me', href: 'mailto:prabhupandit82@gmail.com' },
    scrollCue: 'Scroll',
    artifactCaption: 'Instrument 01 — Index Dial',
  },

  preloader: {
    lines: ['Calibrating dial', 'Compiling shaders', 'Ready'],
  },

  manifesto: {
    index: '01',
    label: 'Manifesto',
    heading: ['Most software fails', 'quietly. In the'],
    headingItalic: 'seams.',
    paragraphs: [
      'I am Prabhanshu Shukla, a full-stack engineer in India. I started with HTML and a CSS analogue clock on GitHub. A folder of small repos later — C#, TypeScript, WebGL, background queues — I still judge software by the same question: does it hold when nobody is watching?',
      'On the surface that means interfaces treated like instruments. The first screen paints fast. A button responds in the same frame it is pressed. Motion shows state, then gets out of the way. Underneath it means queues that survive a restart, retries that back off, and schemas that say what they mean.',
      'I build a lot of three-dimensional work for the browser: city maps from OpenStreetMap, arcade games, procedural sky shaders. The 3D is there when it explains something better than a flat screen can. It is never there to fill space.',
    ],
    notesLabel: 'Operating notes',
    notes: [
      'Boring tools where it counts. SQL Server, PostgreSQL, .NET. No drama.',
      'Motion is a hint, not a performance. If it does not show state, it goes.',
      'Ship the smallest honest version. Then tune it in public.',
    ],
    recordLabel: 'Record',
    record: [
      { key: 'Based', value: 'India' },
      { key: 'Education', value: 'B.Tech, Computer Science — LDC Group of Institute' },
      { key: 'Has worked with', value: 'VVDN Technologies · Techpile Technology · Aviner Innovative Solution' },
      { key: 'Languages here', value: 'TypeScript, C#, JavaScript, HTML, CSS' },
    ],
    signature: '— Prabhanshu',
  },

  works: {
    index: '02',
    label: 'Selected works',
    heading: 'Things I shipped.',
    headingItalic: 'and how',
    headingTail: 'they are built.',
    intro:
      'Eight public repositories, newest first. Open any row for the problem, the approach and the parts that were hard. Sources and live builds are linked from each case study.',
    viewLabels: { index: 'Index', grid: 'Plates' },
    drawer: {
      problem: 'Problem',
      approach: 'Approach',
      challenges: 'What was hard',
      stack: 'Stack',
      github: 'Source on GitHub',
      live: 'Live build',
      close: 'Close case study',
      next: 'Next case',
    },
  },

  projects: <Project[]>[
    {
      id: 'raebareli-3d-map',
      title: 'Raebareli 1:1',
      subtitle: 'An open-world browser game built street by street from the real OpenStreetMap map of Raebareli.',
      discipline: ['WebGL', 'Open world', 'Game'],
      year: '2026',
      role: 'Design, engine, game logic',
      stack: ['Three.js', 'WebGL2', 'TypeScript', 'Vite', 'OpenStreetMap data', 'A* routing'],
      problem:
        'Real maps are huge. A full city does not fit in a browser tab, and a toy map does not feel like the place you grew up in.',
      approach: [
        'Baked 3,782 OSM road ways, 2,608 building footprints, 935 river and canal segments, 399 rail segments and 73 named places into 2,443 chunks of 250 m × 250 m — about 1.9 MB in total.',
        'Stream a 5×5, 3×3 or 2×2 window of chunks around the player, with an LRU cache, budgeted builds and explicit GPU disposal.',
        'Built a 35,779-node, 74,592-edge directed road graph for traffic, police and A* GPS routing.',
        'Used a 20 m spatial hash for constant-time building collision instead of testing meshes one by one.',
      ],
      challenges: [
        'Disposing textures and buffers while chunks stream in and out, without frame spikes.',
        'Night driving: ACES filmic tone mapping, headlights, streetlamps and lit windows inside a small draw budget.',
      ],
      links: {
        github: 'https://github.com/ThePrabhanshu-dev/raebareli-3d-map',
        live: 'https://theprabhanshu-dev.github.io/raebareli-3d-map/',
      },
      variant: 0,
      plate: 0,
    },
    {
      id: 'trendverse',
      title: 'TRENDVERSE',
      subtitle: 'A live trending-topics discovery site on ASP.NET Core MVC and Web API, .NET 10.',
      discipline: ['Systems', 'Web app', 'API'],
      year: '2026',
      role: 'Architecture, backend, frontend',
      stack: ['ASP.NET Core MVC', '.NET 10', 'Web API', 'Bootstrap 5', 'Docker', 'Render'],
      problem:
        'Trend lists are usually a black box, or they are invented. I wanted a feed where every rank comes from a source you can check.',
      approach: [
        'Aggregates Google Trends RSS and 29+ publisher RSS and Atom feeds on the server, refreshed in the background every four minutes.',
        'Sorts topics into 18 categories and keeps the ranking signal the source itself publishes — no made-up scores.',
        'Exposes topics, categories and search through a REST API and a server-rendered MVC front end.',
        'Packaged as a Docker image and deployed to Render with a one-click blueprint.',
      ],
      challenges: [
        'Parsing 30+ feeds with different shapes without letting one bad feed stall a refresh cycle.',
        'Server-rendered pages that search engines can read while the data underneath stays fresh.',
      ],
      links: {
        github: 'https://github.com/ThePrabhanshu-dev/TRENDVERSE',
        live: 'https://trendverse-prabhanshu.onrender.com/',
        liveNote: 'Render free tier sleeps after about 15 minutes idle. The first open can take up to a minute.',
      },
      variant: 1,
      plate: 1,
    },
    {
      id: 'coastline',
      title: 'COASTLINE',
      subtitle: 'Drive. Shoot. Heist. An original open-world action sandbox that runs in the browser.',
      discipline: ['WebGL', 'Game', 'React Three Fiber'],
      year: '2026',
      role: 'Game design, 3D, state',
      stack: ['React 19', 'TypeScript', 'Vite', 'React Three Fiber', 'drei', 'postprocessing', 'Zustand'],
      problem:
        'Can an open-world action sandbox load in a browser tab in seconds and still feel like a place with rules?',
      approach: [
        'One clear mission loop: reach the docks, take the briefcase, lose the police, reach the marker.',
        'React Three Fiber draws the world, Zustand holds game state, and a post-processing stack sets the grade.',
        'WASD to move and drive, E to enter or leave a car, click to shoot, Esc to pause. Touch controls on phones.',
      ],
      challenges: [
        'Keeping frame time stable while police pursuit, traffic and post effects run at the same time.',
        'Keeping per-frame simulation out of React state so game logic never triggers a re-render of the scene.',
      ],
      links: {
        github: 'https://github.com/ThePrabhanshu-dev/coastline',
        live: 'https://theprabhanshu-dev.github.io/coastline/',
      },
      variant: 2,
      plate: 2,
    },
    {
      id: 'emberline',
      title: 'EMBERLINE',
      subtitle: 'A sky-rail courier arcade game. Outrun the dark, relight the sky.',
      discipline: ['Game', 'Canvas 2D', 'Procedural art'],
      year: '2026',
      role: 'Design, engine, audio',
      stack: ['React 19', 'TypeScript', 'Vite', 'Canvas 2D', 'Web Audio API', 'Vitest'],
      problem:
        'A lane runner lives or dies on fairness. Random rows feel cheap. Fixed rows get boring on the second run.',
      approach: [
        'A fast, readable lane-runner with one-minute routes, a skill-based Flow multiplier and handcrafted route rhythms.',
        'Every visual is drawn procedurally on one persistent, DPR-aware Canvas 2D surface — no image assets at all.',
        'Music and sound effects are synthesised at runtime with the Web Audio API.',
        'A seeded spawner makes each route replayable, and 39 unit tests include an autopilot that finishes all five routes with zero hits.',
      ],
      challenges: [
        'Procedural audio that stays in time and in key while the run speeds up.',
        'Proving fairness with a test autopilot instead of trusting a playtest.',
      ],
      links: {
        github: 'https://github.com/ThePrabhanshu-dev/emberline',
        live: 'https://theprabhanshu-dev.github.io/emberline/',
      },
      variant: 3,
      plate: 3,
    },
    {
      id: 'duneskimmer',
      title: 'DUNESKIMMER',
      subtitle: 'A 3D wind-skimmer arcade game. Ride the wind, wake the sleeping dunes.',
      discipline: ['WebGL', 'Game', 'Shaders'],
      year: '2026',
      role: 'Design, 3D, game logic',
      stack: ['Three.js', 'React', 'TypeScript', 'Vite', 'GLSL', 'Web Audio API', 'Vitest'],
      problem:
        'Arcade speed games usually lean on downloaded art. I wanted a full 3D world with no external game assets.',
      approach: [
        'A solar-sail skimmer with a rider, trailing scarf, sail glow and an adaptive chase camera with FOV kick and shake.',
        'A custom sky shader with gradient, sun disc, stars, an aurora and lightning, over a procedural dune ribbon with rails, spires and glowing shards.',
        'Six ways to play: five handcrafted trails plus Endless Dunes with a saved best score.',
        '51 unit tests cover physics, scoring, hazards, hoops, save format and course generation, with an autopilot that finishes every trail.',
      ],
      challenges: [
        'Depth fog that hides the streaming edge of the dune ribbon without flattening the horizon.',
        'Pooled actor meshes and additive shader particles to hold frame rate on phones with touch steering.',
      ],
      links: {
        github: 'https://github.com/ThePrabhanshu-dev/duneskimmer',
        live: 'https://theprabhanshu-dev.github.io/duneskimmer/',
      },
      variant: 4,
      plate: 4,
    },
    {
      id: 'doomsday',
      title: 'DOOMSDAY',
      subtitle: 'An original 3D hero-arena game. Twelve heroes, three waves, one falling sky.',
      discipline: ['WebGL', 'Game', 'Shaders'],
      year: '2026',
      role: 'Design, 3D, game logic',
      stack: ['Three.js', 'React 19', 'TypeScript', 'Vite', 'GLSL', 'Web Audio API', 'Vitest'],
      problem:
        'A hero-arena needs a cast, a stage and a sense of danger — all on a page that should open in a few seconds.',
      approach: [
        'A floating arena with a falling-sky shader, cracked moon, lava sea, pillars, chains, meteors, debris and embers.',
        'Twelve heroes with different attacks, played across three waves and a boss.',
        'Menu, battle and boss music plus every sound effect are synthesised with the Web Audio API at runtime.',
        '40 unit tests cover combat, waves, heroes and scoring.',
      ],
      challenges: [
        'Layering many transparent particle systems, embers and meteors without breaking the depth sort.',
        'Keeping combat readable when the whole sky is falling on the player.',
      ],
      links: {
        github: 'https://github.com/ThePrabhanshu-dev/doomsday',
        live: 'https://theprabhanshu-dev.github.io/doomsday/',
      },
      variant: 5,
      plate: 5,
    },
    {
      id: 'stickman-vector',
      title: 'Stickman Vector',
      subtitle: 'A minimalist 60 FPS precision parkour platformer built on Canvas.',
      discipline: ['Game', 'Canvas 2D', 'Physics'],
      year: '2026',
      role: 'Design, engine, level design',
      stack: ['TypeScript', 'Vite', 'HTML5 Canvas', 'Fixed-step physics'],
      problem:
        'Precision platformers feel wrong when the physics run on frame time. A 144 Hz monitor should not make the jumps harder.',
      approach: [
        'Fixed-step physics with interpolated rendering, so jumps land the same at 30, 60 or 144 FPS.',
        'Vector-only art drawn every frame on a single canvas. No sprites, no texture loads.',
        'Levels built as short, readable parkour runs where every death teaches one correction.',
      ],
      challenges: [
        'Coyote time and input buffering that feel generous without making the jumps loose.',
        'Holding 60 FPS on low-end phones while redrawing vector geometry each frame.',
      ],
      links: {
        github: 'https://github.com/ThePrabhanshu-dev/stickman-vector',
        live: 'https://theprabhanshu-dev.github.io/stickman-vector/',
      },
      variant: 6,
      plate: 6,
    },
    {
      id: 'prabhanshu-portfolio',
      title: 'Paper Portfolio',
      subtitle: 'The previous portfolio: an editorial, paper-stock site exported as static HTML.',
      discipline: ['Frontend', 'Editorial', 'Static export'],
      year: '2026',
      role: 'Design, frontend, build',
      stack: ['Next.js 16', 'TypeScript', 'Tailwind CSS v4', 'Framer Motion', 'Static export', 'GitHub Pages'],
      problem:
        'Developer portfolios tend to look the same: dark glass, neon gradient, three identical cards. I wanted mine to look like printed matter instead.',
      approach: [
        'Warm off-white paper stock, hard-edged cards, corner brackets and a handwritten script accent over large display type.',
        'A light editorial theme by default, with a dark variant behind a toggle.',
        'Next.js static export deployed to GitHub Pages with no server and no secrets.',
        'All content lives in one typed data file, and the resume, icons and social image are generated by scripts.',
      ],
      challenges: [
        'Keeping Next.js static export output portable under a GitHub Pages sub-path.',
        'Balancing a playful script face against a strict grid without losing either.',
      ],
      links: {
        github: 'https://github.com/ThePrabhanshu-dev/prabhanshu-portfolio',
        live: 'https://theprabhanshu-dev.github.io/prabhanshu-portfolio/',
      },
      variant: 7,
      plate: 7,
    },
  ],

  capabilities: {
    index: '03',
    label: 'Capabilities & stack',
    heading: 'What I work with,',
    headingItalic: 'and how.',
    intro:
      'Four disciplines. Open a row to see the tools and what using them actually looks like on a project.',
    items: <Capability[]>[
      {
        id: 'frontend',
        code: 'FE',
        title: 'Frontend architecture',
        summary: 'Interfaces that stay fast when the app grows.',
        tools: ['React 19', 'Next.js', 'TypeScript', 'Vite', 'Zustand', 'Tailwind CSS v4', 'Canvas 2D'],
        practice:
          'Component boundaries that match the data. State that lives in one place. A render budget I check on a mid-range phone, not on my laptop. Static export when the site does not need a server.',
        shipped: 'Paper Portfolio · COASTLINE · EMBERLINE',
      },
      {
        id: 'creative',
        code: 'GL',
        title: '3D & creative coding',
        summary: 'WebGL that carries meaning, not confetti.',
        tools: ['Three.js', 'React Three Fiber', 'GLSL', 'WebGL2', 'drei', 'postprocessing', 'Web Audio API'],
        practice:
          'Custom vertex and fragment shaders, procedural geometry and textures, chunk streaming, pooled meshes and explicit GPU disposal. Every effect gets a reason and a reduced-motion fallback.',
        shipped: 'Raebareli 1:1 · DUNESKIMMER · DOOMSDAY',
      },
      {
        id: 'backend',
        code: 'BE',
        title: 'Backend & systems',
        summary: 'Services that survive restarts and bad inputs.',
        tools: ['C#', 'ASP.NET Core', '.NET 10', 'Web API', 'Entity Framework Core', 'SQL Server', 'Quartz.NET', 'Docker', 'Azure Pipelines'],
        practice:
          'Queue-backed jobs with retries and backoff. Scheduled work with Quartz.NET. REST APIs with server-rendered pages where search matters. Logs you can read at 2 a.m.',
        shipped: 'TRENDVERSE · Tally ERP automation · Azure pipelines',
      },
      {
        id: 'ai',
        code: 'AI',
        title: 'AI engineering',
        summary: 'Models in the loop, with a way out when they are wrong.',
        tools: ['LLM APIs', 'Structured outputs', 'Retrieval', 'Prompt design', 'Evaluation scripts', 'Python'],
        practice:
          'Language models where they remove real work: search, summarising, extraction and internal tools. Typed outputs, a timeout and a plain fallback path for every call.',
        shipped: 'Applied on current work — ask me what I am building',
      },
    ],
  },

  process: {
    index: '04',
    label: 'Process',
    heading: 'Four stages.',
    headingItalic: 'No surprises.',
    intro: 'How a project moves from first call to a live build your team can own.',
    stages: <ProcessStage[]>[
      {
        index: '01',
        title: 'Discovery',
        lead: 'Two calls and one page of notes. We agree on the problem before anyone opens an editor.',
        deliverables: ['A written scope with the three things that must work', 'Rough budget and a date', 'List of what we will not build'],
        duration: 'Week 1',
      },
      {
        index: '02',
        title: 'Architecture & prototype',
        lead: 'The riskiest part gets built first, small. If the hard screen works, the rest is craft.',
        deliverables: ['Data model and system diagram', 'Clickable or playable prototype of the hardest screen', 'Stack choice with reasons written down'],
        duration: 'Week 1–2',
      },
      {
        index: '03',
        title: 'Build & motion',
        lead: 'Short loops and visible progress. You get a link every few days, not a status email.',
        deliverables: ['A working build every few days', 'Shaders, motion and interaction tuned in the real browser', 'A changelog you can read'],
        duration: 'Week 2 onward',
      },
      {
        index: '04',
        title: 'Ship & tune',
        lead: 'Live, measured, handed over. Then the small fixes that only show up with real traffic.',
        deliverables: ['Deploy pipeline and a custom domain if you have one', 'Performance, accessibility and SEO pass', 'README and a walkthrough so your team can take over'],
        duration: 'Launch + 2 weeks',
      },
    ],
  },

  lab: {
    index: '05',
    label: 'Lab notes',
    heading: 'Experiments',
    headingItalic: '& sandbox.',
    intro: 'Small repos from the workshop. Not everything needs to be a product.',
    notes: <LabNote[]>[
      {
        id: 'analog-clock',
        title: 'Analog Clock',
        note: 'HTML and CSS only. The first thing I ever put on GitHub. Still ticks.',
        kind: 'CSS',
        year: '2024',
        href: 'https://github.com/ThePrabhanshu-dev/Analog_Clock',
      },
      {
        id: 'snake-and-ladder',
        title: 'Snake & Ladder',
        note: 'Board game in plain JavaScript for 2–4 players, with a bonus-roll rule and no dependencies.',
        kind: 'Vanilla JS',
        year: '2026',
        href: 'https://github.com/ThePrabhanshu-dev/snake-and-ladder-game',
      },
      {
        id: 'love-for-friend',
        title: 'Love, For a Friend',
        note: 'A surprise scrollytelling page built for a friend. Proof that timing is a design material.',
        kind: 'Scrollytelling',
        year: '2026',
        href: 'https://github.com/ThePrabhanshu-dev/Love-For-Friend',
      },
      {
        id: '2024-year',
        title: '2024_Year',
        note: 'A New Year page from the archive. Kept because the first commit always teaches something.',
        kind: 'CSS',
        year: '2023',
        href: 'https://github.com/ThePrabhanshu-dev/2024_Year',
      },
    ],
  },

  contact: {
    index: '06',
    label: 'Contact',
    heading: 'Have something that',
    headingItalic: 'needs building?',
    body:
      'Tell me what is broken, what it should do, and when it should be live. I answer within two working days.',
    copyLabel: 'Copy email',
    copiedLabel: 'Copied — talk soon',
    emailLabel: 'Email',
    form: {
      /**
       * PLACEHOLDER: paste a Formspree endpoint (https://formspree.io/f/xxxxxxx)
       * or a Web3Forms access key below to send without opening a mail app.
       * Leave both empty and the form falls back to a pre-filled mailto draft.
       */
      formspreeEndpoint: '',
      web3formsKey: '',
      name: { label: 'Your name', placeholder: 'Asha Verma' },
      email: { label: 'Your email', placeholder: 'asha@studio.in' },
      message: { label: 'What are we building?', placeholder: 'A short description, the deadline, and a link if one exists.' },
      submit: 'Send message',
      sending: 'Sending…',
      sent: 'Message sent. I will reply within two working days.',
      fallback: 'Your mail app should open with the message ready. If nothing opened, copy the address above.',
      error: 'That did not send. Try again, or email me directly.',
      validation: {
        name: 'Tell me your name.',
        email: 'Enter a valid email address.',
        message: 'Give me at least 12 characters about the project.',
      },
    },
  },

  footer: {
    colophon: 'Designed and built by Prabhanshu Shukla. Set in Syne, Instrument Serif, DM Sans and JetBrains Mono. Drawn with Three.js and GLSL. No trackers, no template.',
    rights: '© 2026 Prabhanshu Shukla',
    backToTop: 'Back to top',
    sectionsLabel: 'Sections',
    elsewhereLabel: 'Elsewhere',
  },

  notFound: {
    code: '404',
    heading: 'This page is not on the dial.',
    body: 'The address you opened does not exist. The work, the stack and the contact form are all on the home page.',
    cta: 'Back to the home page',
  },
} as const;

export type SiteConfig = typeof siteConfig;

export const projects = siteConfig.projects;

// All visible content lives here. Every fact comes from Ishan's résumé (public/ishan-sharma-resume.pdf).
// The project figures are labelled illustrations of how each system works; real screenshots go in `shots`.
import type { ImageMetadata } from 'astro';
import apCompare from '../assets/agentprobe/compare.png';
import apOverview from '../assets/agentprobe/overview.png';
import spAnswer from '../assets/stockpilot/ai-answer.png';
import spWhy from '../assets/stockpilot/why-matched.png';
import ilJourney from '../assets/investorlens/journey-map.png';
import ilFindings from '../assets/investorlens/findings.png';
import ilDashboard from '../assets/investorlens/dashboard.png';
import clFindings from '../assets/canvaslint/findings.png';
import clLive from '../assets/canvaslint/live.png';
import scDark from '../assets/snapcode/card-dark.png';
import scWeb from '../assets/snapcode/web-ui.png';
import scLight from '../assets/snapcode/card-light.png';
import snapcodeLogo from '../assets/logos/snapcode.svg';
import agentprobeLogo from '../assets/logos/agentprobe.svg';
import stockpilotLogo from '../assets/logos/stockpilot.svg';
import investorlensLogo from '../assets/logos/investorlens.svg';
import canvaslintLogo from '../assets/logos/canvaslint.png';
import chitkaraLogo from '../assets/logos/chitkara.svg';
import awsLogo from '../assets/logos/aws.svg';
import playwrightLogo from '../assets/logos/playwright.svg';
import litellmLogo from '../assets/logos/litellm.png';
import zustandLogo from '../assets/logos/zustand.png';
import springboardLogo from '../assets/logos/springboard.png';

export type Step = { label: string; note: string };
export type Detail = { stat: string; label: string; text: string };
export type Shot = { src: ImageMetadata; alt: string; caption: string };
// A card cover: a screenshot cropped to the part that proves something. `view` is the crop in the source image's pixels,
// [left, top, width]; the height follows from the card's 16:10 frame.
export type Cover = Shot & { view: [number, number, number] };

export type Project = {
  slug: string;
  title: string;
  logo: ImageMetadata; // AgentProbe and InvestorLens have no logo of their own: theirs are placeholder marks

  summary: string; // one sentence: what it is, for whom
  tagline: string; // a few words, for the hero strip
  kind: string;
  role: string;
  stack: string[];
  status: string; // "State · detail": the hero strip shows the state alone
  tests: number; // automated tests counted in the repository (collected, not estimated); 0 = not counted
  ci?: string; // the GitHub Actions workflow page that runs them, where one does
  now?: string; // in development: what works today
  next?: string; // in development: what comes next
  pipeline: Step[]; // the "how it works" figure, read left to right
  context: string;
  idea: string;
  details: Detail[]; // the first is the headline figure, also shown on the project's card
  outcome: string;
  repo: string;
  live?: string;
  cover: Cover; // the screenshot on the project's card; every screenshot comes from the project's own repository
  shots?: Shot[]; // screenshots of the shipped product, shown under "Where it ended up"
};

// How a logo is drawn: a simple-icons slug (`icon`), an image file (`logo`, on a light tile when `tile` is set because
// the logo is dark), or an interface glyph (`glyph`). With none of them, a two-letter monogram.
export type Mark = { icon?: string; logo?: ImageMetadata; tile?: boolean; glyph?: string };
export type Tech = { name: string } & Mark;

// Every internal URL goes through here: the site is served from /portfolio-v3/ on GitHub Pages.
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const href = (path = '') => `${BASE}/${path.replace(/^\//, '')}`;

export const site = {
  name: 'Ishan Sharma',
  short: 'Ishan',
  role: 'Software engineer, backend and full-stack',
  location: 'Chandigarh, India',
  timeZone: 'Asia/Kolkata',
  timeZoneLabel: 'IST',
  avatarAlt: 'Ishan’s GitHub avatar',
  standing: 'Final-year CS at Chitkara University, graduating August 2027',
  availability: 'Open to internships, remote or on-site in India',
  url: 'https://alfredbateman.github.io/portfolio-v3',
  get description() {
    const n = (k: number) => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][k] ?? String(k);
    return `Ishan Sharma is a final-year computer science student who builds and tests backend and full-stack software: ${n(projects.length)} projects, ${n(projects.filter((p) => p.live).length)} of them live, ${testsLabel} automated tests.`;
  },
  email: 'ishan.sh.1148@gmail.com',
  resume: 'ishan-sharma-resume.pdf',
  github: 'https://github.com/AlfredBateman',
  socials: [
    { label: 'GitHub', href: 'https://github.com/AlfredBateman', handle: 'AlfredBateman' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/ishansharma1247', handle: '/in/ishansharma1247' },
  ],
};

export const projects: Project[] = [
  {
    slug: 'agentprobe',
    logo: agentprobeLogo,
    title: 'AgentProbe',
    tagline: 'LLM agent testing',
    summary: 'Regression testing for LLM agents: run each case again and again, judge the whole trace, and fail the build only when the change is real.',
    kind: 'Full-stack platform',
    role: 'Backend, statistics, dashboard and CI',
    stack: ['Python', 'FastAPI', 'Next.js', 'PostgreSQL', 'Docker', 'GitHub Actions'],
    status: 'Live on Vercel',
    tests: 1576, // 1,174 pytest + 353 Vitest + 49 Playwright, as collected by ci.yml on main (e38db98, 10 Nov 2026)
    ci: 'https://github.com/AlfredBateman/AgentProbe/actions/workflows/ci.yml',
    pipeline: [
      { label: 'Test case', note: 'A task for the agent, with the tools it may call' },
      { label: 'Repeated runs', note: 'Ten runs per case in the shipped suites' },
      { label: 'Three judges', note: 'Rule-based, LLM rubric and consistency, on the full trace and tool calls' },
      { label: 'Statistics', note: 'Fisher exact per case, Tarone-Holm correction, paired sign-flip permutation test' },
      { label: 'Verdict on the PR', note: 'A comment on the pull request, and a failed build on a regression' },
    ],
    context:
      'LLM agents are flaky. The same case can pass on one run and fail on the next, so a suite that fails on any single bad run cries wolf, and people learn to ignore it.',
    idea:
      'Treat every case as an experiment. Run it repeatedly, judge the full trace and every tool call, then ask a statistical question: is the new version actually worse, or is this the agent’s usual noise?',
    details: [
      {
        stat: '70.6% → 0.9%',
        label: 'false regression alarms',
        text: 'Measured in simulation on unchanged flaky agents. The verdict statistics are computed in exact arithmetic.',
      },
      {
        stat: '1,174',
        label: 'pytest tests',
        text: 'Plus 353 web unit tests and 49 Playwright end-to-end specs, with 97% coverage on the core and the API.',
      },
      {
        stat: '3',
        label: 'judges per run',
        text: 'Rule-based, LLM-rubric and consistency judges read the whole trace and the tool calls, not only the final answer.',
      },
    ],
    outcome:
      'A FastAPI and PostgreSQL backend with JWT authentication, a Next.js dashboard, a CLI, an SSRF guard, and a GitHub Actions integration that comments on pull requests. CI/CD deploys it to Vercel, Render and Neon.',
    repo: 'https://github.com/AlfredBateman/AgentProbe',
    live: 'https://agent-probe-umber.vercel.app',
    cover: {
      src: apCompare,
      view: [24, 285, 980],
      alt: 'AgentProbe comparing two runs of the smoke suite. The verdict reads Regression: one case, refund-outside-window, went from 10 of 10 passes to 0 of 10, p = 5.4e-6.',
      caption: 'The verdict: one case dropped from 10/10 to 0/10, and it is the only one flagged.',
    },
    shots: [
      {
        src: apCompare,
        alt: 'AgentProbe comparing two runs of the smoke suite. The verdict reads Regression: one case, refund-outside-window, went from 10 of 10 passes to 0 of 10, p = 5.4e-6.',
        caption: 'The dashboard comparing two runs of the demo suite. One case dropped from 10/10 to 0/10, and it is the only one flagged.',
      },
      {
        src: apOverview,
        alt: 'AgentProbe overview for the smoke suite: latest pass rate 44.4% with a 95% confidence interval of 11.1% to 77.8%, charted against the main baseline of 98.9%.',
        caption: 'The overview: pass rate per run with its 95% confidence interval, against the main baseline.',
      },
    ],
  },
  {
    slug: 'stockpilot',
    logo: stockpilotLogo,
    title: 'StockPilot',
    tagline: 'Plain-English screener',
    summary: 'A screener for about 100 NIFTY stocks that understands plain English, and keeps working when the network does not.',
    kind: 'Team project, full-stack',
    role: 'Team lead, team of three',
    stack: ['React', 'Node.js', 'Express', 'TypeScript', 'MongoDB Atlas', 'Render', 'GitHub Actions'],
    status: 'Live on Render · v1.2.0',
    tests: 483, // Vitest: 170 web + 313 server, from `vitest list` (66ac528, 20 Oct 2026). No workflow runs them yet
    pipeline: [
      { label: 'Plain English', note: 'Type what you mean, typos included' },
      { label: 'Typo fixing', note: 'Words are corrected before anything parses them' },
      { label: 'Rule parser', note: 'Offline and deterministic: the floor search never drops below' },
      { label: 'Name search and LLM', note: 'Company names first, then a hosted model, schema-validated and cached' },
      { label: 'Results', note: 'With “why this matched”, and suggestions when nothing does' },
    ],
    context:
      'Screeners make you speak their language: dropdowns, field names, operators. Most people just want to type what they are looking for.',
    idea:
      'Put a deterministic rule parser at the bottom of the query pipeline, so search never depends on a network call. The hosted model only helps when the rules cannot, and its output is validated against a schema before it becomes a filter.',
    details: [
      {
        stat: '80 / 81',
        label: 'parser expectations met',
        text: 'An 81-query evaluation harness checks the rule parser against self-authored expectations.',
      },
      {
        stat: '~100',
        label: 'NIFTY stocks',
        text: 'Filter, sort, search, watchlist, three-way compare and price-history metrics. A weekday GitHub Actions job refreshes end-of-day data into MongoDB Atlas, with a committed snapshot as the fallback.',
      },
      {
        stat: '483',
        label: 'Vitest unit tests',
        text: 'Plus “why this matched” explanations, and suggestions when a query matches nothing.',
      },
    ],
    outcome:
      'Released as v1.2.0 and deployed on Render. Answers are cached, and because the rule parser runs offline, search keeps working even when the hosted model does not answer.',
    repo: 'https://github.com/AlfredBateman/StockPilot',
    live: 'https://stockpilot-hw7d.onrender.com',
    cover: {
      src: spWhy,
      view: [104, 150, 830],
      alt: 'StockPilot results: 19 stocks in a table with ticker, sector, price and market cap. Each row has a “Why?” note, such as “Profit margin 12.8%, above 0%” and “Debt/Equity 0.18×, below 0.5”.',
      caption: '“Why this matched”: every result says which of your conditions it met, and by how much.',
    },
    shots: [
      {
        src: spAnswer,
        alt: 'The StockPilot screener. The question “what is P/E” in the plain-English box gets an answer card explaining the price-to-earnings ratio, above preset searches such as Low Debt, Steady Profit.',
        caption: 'A question instead of a query: “what is P/E” is answered in place, and the presets below start a real search.',
      },
      {
        src: spWhy,
        alt: 'StockPilot results: 19 stocks in a table with ticker, sector, price, market cap, P/E, debt to equity and profit margin. Each row has a “Why?” note, such as “Profit margin 12.8%, above 0%” and “Debt/Equity 0.18×, below 0.5”.',
        caption: '“Why this matched”: every result says which of your conditions it met, and by how much.',
      },
    ],
  },
  {
    slug: 'investorlens',
    logo: investorlensLogo,
    title: 'InvestorLens',
    tagline: 'UX research workspace',
    summary: 'A UX research workspace that links interviews to findings, personas and journey maps, with AI transcript analysis that has to show its quotes.',
    kind: 'Full-stack app',
    role: 'Design and build',
    stack: ['Next.js 16', 'TypeScript', 'Prisma', 'SQLite', 'Zod', 'Gemini API'],
    status: 'Released · v1.0.0',
    tests: 0, // no test cases; CI runs lint, typecheck, one assertion script and the build
    pipeline: [
      { label: 'Transcript', note: 'An interview, linked to its study' },
      { label: 'Gemini extraction', note: 'Opt-in: up to 15 candidate pain points per transcript' },
      { label: 'Guards', note: 'Schema validation, verbatim quote checks, invalid finding IDs downgraded' },
      { label: 'Human approval', note: 'Nothing is saved until a person accepts it' },
      { label: 'One transaction', note: 'Approved findings land together, or not at all' },
    ],
    context:
      'Research notes sprawl. The link between what a participant actually said and the finding it supports gets lost, and once AI writes the summary, nobody can tell which quotes were real.',
    idea:
      'Model the whole study as linked records: interviews, findings, personas, journey maps and a recommendations board. Then make the AI propose, not write. Every quote is checked word for word against the transcript.',
    details: [
      {
        stat: '15',
        label: 'candidate pain points per transcript, at most',
        text: 'Each one is schema-validated, its quote must appear verbatim in the transcript, and invalid finding IDs are downgraded instead of trusted.',
      },
      {
        stat: '1',
        label: 'transaction per save',
        text: 'Approved findings are written in a single transaction, so a study is never left half updated.',
      },
      {
        stat: 'Every',
        label: 'Server Action validated',
        text: 'Zod checks every Server Action. URL-based filters, cross-entity search, a live dashboard and a printable report sit on top.',
      },
    ],
    outcome:
      'Released as v1.0.0 with a seeded sample study and a GitHub Actions pipeline that lints, type-checks, runs an AI self-check and builds.',
    repo: 'https://github.com/AlfredBateman/investorlens',
    cover: {
      src: ilJourney,
      view: [0, 0, 1440],
      alt: 'An InvestorLens journey map, “First investment journey”: seven stages starting at Discover Platform, three of them (KYC, Fund Account, Place Investment) marked high friction and linked to findings and personas.',
      caption: 'A journey map built from 14 interviews.',
    },
    shots: [
      {
        src: ilJourney,
        alt: 'An InvestorLens journey map, “First investment journey”: seven stages starting at Discover Platform, three of them (KYC, Fund Account, Place Investment) marked high friction and linked to findings and personas.',
        caption: 'The journey map of the sample study: three of seven stages are high friction, and each links to the findings behind it.',
      },
      {
        src: ilFindings,
        alt: 'The InvestorLens findings board with category, severity and persona filters, and cards such as “KYC rejections and retries give no…” marked Critical.',
        caption: 'Findings, filterable by category, severity and persona, each counting the recommendations it led to.',
      },
      {
        src: ilDashboard,
        alt: 'The InvestorLens dashboard: 1 project, 14 interviews, 3 personas, 5 findings and 8 recommendations, with charts of findings by severity, category and platform, recommendations by status, and findings over time.',
        caption: 'The dashboard for the sample study, with every chart driven by the same filters.',
      },
    ],
  },
  {
    slug: 'canvaslint',
    logo: canvaslintLogo,
    title: 'CanvasLint',
    tagline: 'Canvas 2D debugger',
    summary: 'A Chrome DevTools extension that records every Canvas 2D call, replays it on a timeline, and lints it.',
    kind: 'Browser extension',
    role: 'Design and build',
    stack: ['TypeScript', 'React', 'Zustand', 'Vite', 'Chrome Manifest V3'],
    status: 'In development · v1.1.0 on GitHub',
    tests: 0, // 96 local cases (48 Vitest + 48 Playwright), not counted here: no workflow runs them yet
    now: 'Records every Canvas 2D call per frame, replays any frame on a scrubbable timeline, shows canvas state after each call, and lints frames against seven rules.',
    next: 'Nested canvases, gradients, patterns and newer APIs like roundRect, plus state across frames and linting the full history.',
    pipeline: [
      { label: 'Page canvas', note: 'Any page drawing with Canvas 2D' },
      { label: 'Recorder', note: 'Every Canvas 2D call, captured as it happens' },
      { label: 'Per-frame batches', note: 'Grouped by frame, with a capped history per tab' },
      { label: 'DevTools timeline', note: 'Scrub to any frame and replay the command log, with a state inspector' },
      { label: 'Lint engine', note: 'Seven rules, plus export and import of recordings' },
    ],
    context:
      'Canvas is a black box. Once something is drawn there is no DOM to inspect, so when a frame looks wrong you are left guessing which of thousands of calls caused it.',
    idea:
      'Record the calls instead of the pixels. Batch them per frame, keep a capped history per tab, and give DevTools a timeline you can scrub, replaying the command log up to any point.',
    details: [
      {
        stat: '11.8 → <2 ms',
        label: 'worker CPU per page frame',
        text: 'With about 9% frame-time overhead on a 7,034-command benchmark page.',
      },
      {
        stat: '7',
        label: 'lint rules',
        text: 'A lint engine and a state inspector sit beside the timeline, and recordings can be exported and imported.',
      },
    ],
    outcome: 'Still in development. Version 1.1.0 is on GitHub, built on Manifest V3, with an end-to-end privacy test.',
    repo: 'https://github.com/AlfredBateman/CanvasLint',
    cover: {
      src: clFindings,
      view: [0, 0, 1280],
      alt: 'The CanvasLint DevTools panel replaying frame 10: the command log on the left, the replayed canvas in the middle, and lint findings on the right, including the error L003 unbalanced-save-restore.',
      caption: 'Replaying a frame, with its lint findings.',
    },
    shots: [
      {
        src: clFindings,
        alt: 'The CanvasLint DevTools panel replaying frame 10: the command log on the left, the replayed canvas in the middle, and lint findings on the right, including the error L003 unbalanced-save-restore.',
        caption: 'Scrubbed back to frame 10: the command log, the canvas as it was, and an unbalanced save() flagged as an error.',
      },
      {
        src: clLive,
        alt: 'CanvasLint following a page live at frame 24, with 19 recorded commands and the replayed canvas showing a blue rectangle labelled “frame 23” and a pink circle.',
        caption: 'Following the page live: every Canvas 2D call of the current frame, replayed beside it.',
      },
    ],
  },
  {
    slug: 'snapcode',
    logo: snapcodeLogo,
    title: 'SnapCode CLI',
    tagline: 'Code screenshots from the terminal',
    summary: 'A command-line tool that turns a source file into a syntax-highlighted PNG or JPG code card, with a local web UI whose preview is the exact image the CLI writes.',
    kind: 'Command-line tool',
    role: 'Design and build',
    stack: ['Node.js', 'JavaScript', 'Shiki', 'sharp', 'Commander', 'GitHub Actions'],
    status: 'Released · v0.2.0 on GitHub',
    tests: 36, // node --test, as reported by ci.yml on main (7b5ac56, 31 Oct 2026), on Windows, macOS and Linux
    ci: 'https://github.com/AlfredBateman/SnapCodeCLI/actions/workflows/ci.yml',
    pipeline: [
      { label: 'Source file', note: 'Any language Shiki knows, detected from the file name' },
      { label: 'Shiki tokens', note: 'Only the one grammar and theme the file needs are loaded' },
      { label: 'Fixed grid', note: 'Every character on a 14.4 px grid; CJK and emoji take two cells' },
      { label: 'SVG card', note: 'Title bar, gradient, shadow, optional line numbers, highlights and git footer' },
      { label: 'sharp', note: 'Rasterised to PNG or JPG, optionally copied to the clipboard' },
    ],
    context:
      'Making a code screenshot usually means pasting into a website, picking a theme and downloading by hand. From a terminal there is no quick way to turn a file into a clean image for a README, a slide or a post.',
    idea:
      'Render the code as an SVG, then rasterise it with sharp: a small dependency set and no headless browser. Every character is placed on a fixed grid, so columns line up on every OS whatever monospace font is installed, and the web UI previews the server’s own PNG, so the preview always matches the download.',
    details: [
      {
        stat: '~0.5 s',
        label: 'to render a one-line file',
        text: 'Only the grammar and theme a file needs are loaded. Removing an SVG shadow filter that cost about 66 s on tall images made long files fast too.',
      },
      {
        stat: '36',
        label: 'tests',
        text: 'Run in CI on Windows, macOS and Linux, each with Node 22 and 24.',
      },
      {
        stat: '16 kB',
        label: 'package',
        text: 'Seven files. The CLI never touches a shell: git and the clipboard run through argument arrays.',
      },
    ],
    outcome:
      'Released as v0.2.0 on GitHub under the MIT licence: dark and light themes, PNG or JPG, line numbers, line highlights, a git “last edited” footer, clipboard copy, and snapcode serve, a web UI on 127.0.0.1. It is not on the npm registry yet, so it installs from source.',
    repo: 'https://github.com/AlfredBateman/SnapCodeCLI',
    cover: {
      src: scDark,
      view: [0, 0, 940],
      alt: 'A TypeScript retry helper rendered by SnapCode in the dark theme: a macOS-style title bar reading sample.ts and syntax-highlighted code on a purple-to-blue gradient.',
      caption: 'What the CLI writes.',
    },
    shots: [
      {
        src: scDark,
        alt: 'A TypeScript retry helper rendered by SnapCode in the dark theme: a macOS-style title bar reading sample.ts, syntax-highlighted code on a purple-to-blue gradient, and a footer reading “Last edited by AlfredBateman on 2026-10-10”.',
        caption: 'What the CLI writes: the dark theme with the git footer, from snapcode docs/examples/sample.ts.',
      },
      {
        src: scWeb,
        alt: 'The SnapCode web UI: a code editor with TypeScript and the Dark theme selected on the left, and on the right a Ready badge, a Download PNG button and the live preview of the rendered snapshot.',
        caption: 'snapcode serve: paste code on the left; the preview on the right is the PNG the CLI would write.',
      },
      {
        src: scLight,
        alt: 'The same TypeScript sample rendered in the light theme, on a pale blue gradient.',
        caption: 'The light theme, -t light.',
      },
    ],
  },
];

// The counted tests, summed and rounded down to the hundred: "2,000+". Not every one of them runs in CI (see `tests`
// above), so the label is never worded as a CI count.
export const testsLabel = `${(Math.floor(projects.reduce((n, p) => n + p.tests, 0) / 100) * 100).toLocaleString('en-US')}+`;

export const about = {
  education: {
    school: 'Chitkara University',
    logo: chitkaraLogo,
    degree: 'Bachelor of Engineering, Computer Science Engineering',
    place: 'Himachal Pradesh, India',
    when: 'Expected August 2027',
    core: ['Data structures and algorithms', 'Object-oriented programming', 'Database management systems', 'Operating systems', 'Computer networks'],
  },
  // The toolbox, grouped. Every entry comes from a project's `stack` (above) or the résumé's skills. `icon` is a
  // simple-icons slug; entries without one get a monogram.
  stack: [
    { group: 'Languages', items: [
      { name: 'Python', icon: 'python' }, { name: 'TypeScript', icon: 'typescript' }, { name: 'JavaScript', icon: 'javascript' },
      { name: 'Java', icon: 'openjdk' }, { name: 'C++', icon: 'cplusplus' }, { name: 'C', icon: 'c' }, { name: 'SQL', glyph: 'db' },
    ] },
    { group: 'Backend', items: [
      { name: 'FastAPI', icon: 'fastapi' }, { name: 'Node.js', icon: 'nodedotjs' }, { name: 'Express', icon: 'express' },
      { name: 'Prisma', icon: 'prisma' }, { name: 'Zod', icon: 'zod' },
    ] },
    { group: 'Frontend', items: [
      { name: 'React', icon: 'react' }, { name: 'Next.js', icon: 'nextdotjs' }, { name: 'Tailwind CSS', icon: 'tailwindcss' },
      { name: 'Zustand', logo: zustandLogo }, { name: 'Vite', icon: 'vite' }, { name: 'Chrome MV3', icon: 'googlechrome' },
    ] },
    { group: 'Data', items: [
      { name: 'PostgreSQL', icon: 'postgresql' }, { name: 'MongoDB Atlas', icon: 'mongodb' }, { name: 'SQLite', icon: 'sqlite' },
    ] },
    { group: 'Testing', items: [
      { name: 'pytest', icon: 'pytest' }, { name: 'Vitest', icon: 'vitest' }, { name: 'Playwright', logo: playwrightLogo },
    ] },
    { group: 'AI', items: [
      { name: 'Gemini API', icon: 'googlegemini' }, { name: 'LiteLLM', logo: litellmLogo }, { name: 'MCP', icon: 'modelcontextprotocol' },
    ] },
    { group: 'Infra', items: [
      { name: 'Docker', icon: 'docker' }, { name: 'GitHub Actions', icon: 'githubactions' }, { name: 'AWS (EC2, S3, RDS)', logo: awsLogo, tile: true },
      { name: 'Linux', icon: 'linux' }, { name: 'Git', icon: 'git' }, { name: 'Vercel', icon: 'vercel' }, { name: 'Render', icon: 'render' },
    ] },
  ] as { group: string; items: Tech[] }[],
  // As on the résumé (Dec 2026), newest platform first; Infosys Springboard courses newest year first.
  certifications: [
    { name: 'AWS Cloud Practitioner Essentials (course)', issuer: 'AWS', logo: awsLogo, tile: true },
    { name: 'AWS Cloud Quest: Cloud Practitioner', issuer: 'AWS', logo: awsLogo, tile: true },
    { name: 'Nutanix Hybrid Cloud Fundamentals (NHCF)', issuer: 'Nutanix', icon: 'nutanix' },
    { name: 'Introduction to Cybersecurity', issuer: 'Cisco Networking Academy', year: '2024', icon: 'cisco' },
    { name: 'Software Engineering Fundamentals: Software Development and Testing', issuer: 'Infosys Springboard', year: '2025', logo: springboardLogo },
    { name: 'Software Testing Management', issuer: 'Infosys Springboard', year: '2025', logo: springboardLogo },
    { name: 'Python Foundation Certification', issuer: 'Infosys Springboard', year: '2024', logo: springboardLogo },
    { name: 'Programming Fundamentals using Python, Parts 1 and 2', issuer: 'Infosys Springboard', year: '2024', logo: springboardLogo },
    { name: 'Programming in C', issuer: 'Infosys Springboard', year: '2024', logo: springboardLogo },
    { name: 'Red Hat Linux', issuer: 'Infosys Springboard', year: '2024', logo: springboardLogo },
    { name: 'Network Fundamentals', issuer: 'Infosys Springboard', year: '2024', logo: springboardLogo },
  ] as ({ name: string; issuer: string; year?: string } & Mark)[],
  // Drafted from the résumé, to edit.
  bio: [
    'I’m a final-year computer science student at Chitkara University, and I build backend and full-stack software.',
    'I like typed APIs, real databases, CI on every push, and tests that catch a regression before anyone else does. On AgentProbe I wrote the statistics that decide whether a change is a real regression; on StockPilot I led a team of three.',
    'Next I want to do that work on a team that ships.',
  ],
};

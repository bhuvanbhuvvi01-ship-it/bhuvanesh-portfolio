export const GITHUB = 'https://github.com/bhuvanbhuvvi01-ship-it'
export const EMAIL = 'bhuvaneshobugani@gmail.com'
export const LINKEDIN = 'https://www.linkedin.com/in/bhuvanesh-obugani-55189638b'
export const INSTAGRAM = 'https://www.instagram.com/bhuvvi.01/'

// To add a project: drop a 1440x900 screenshot in public/assets and add a line here.
export type Project = { name: string; url: string; image: string; tags: string; text: string; repo?: string }
export const projects: Project[] = [
  { name: 'Buddy Agent', url: 'https://buddy-agent-cyan.vercel.app', image: '/assets/p-buddy.jpg', tags: 'JavaScript · Node.js · Ollama', text: 'Personal AI agent you talk to from an iPhone while it works on your Mac. Try the sample-data demo.' },
  { name: 'Bhuvvi’s Pro 11', url: 'https://bhuvvis-pro-11.vercel.app', image: '/assets/p-pro11.jpg', tags: 'TypeScript · Next.js', text: 'Gym finder, workout tracker and AI meal scanner in one fitness app.' },
  { name: 'Equilibrium', url: 'https://bhuvvis-pro-13.vercel.app', image: '/assets/p-equilibrium.jpg', tags: 'TypeScript · React · Tailwind CSS', text: 'Wellness landing page with liquid glass controls over a looping video.' },
  { name: 'OVRA', url: 'https://bhuvvis-pro-14.vercel.app', image: '/assets/p-ovra.jpg', tags: 'HTML · CSS · JavaScript', text: 'Animated landing page for a fictional athletic knitwear label, in one file with no libraries.' },
  { name: 'Lumen Roof', url: 'https://bhuvvi-pro-15.vercel.app', image: '/assets/p-lumen.jpg', tags: 'JavaScript · WebGL2', text: 'Solar hero page where a house sinks into live fog and returns in morning or night light.' },
  { name: 'Mostar City', url: 'https://bhuvvis-pro-17.vercel.app', image: '/assets/p-mostar.jpg', tags: 'HTML · CSS · JavaScript', text: 'Scroll story that carries you under Mostar’s Old Bridge and into the bazaar, with layered parallax.' },
  { name: 'Deepfrost', url: 'https://bhuvvis-pro-18.vercel.app', image: '/assets/p-deepfrost.jpg', tags: 'TypeScript · Vite · Canvas', text: 'Scroll through the glass of an Arctic house, then walk from the lounge to the kitchen.' },
  { name: 'Paisa Vasool', url: 'https://movieauction.vercel.app', image: '/assets/p-paisa.jpg', tags: 'TypeScript · React · WebRTC', text: 'Indian cinema auction game. Claim your film industries, back your heroes, then bid for 620 actors or 1,404 movies in live rooms.' },
  { name: 'CHITTI', url: 'https://bhuvvis-pro-21.vercel.app', image: '/assets/p-chitti.jpg', tags: 'TypeScript · React · Electron · Android', text: 'Personal AI for Android and desktop that finds documents by reading them, remembers your notes and asks before it acts. Try the browser version.' },
  { name: 'Relay', url: 'https://web-production-f8878b55.up.railway.app', image: '/assets/p-relay.jpg', tags: 'TypeScript · Next.js · Redis', text: 'Webhook relay with signed delivery, retries, a dead-letter queue and one-click replay.', repo: 'webhook-relay-replay-engine' },
  { name: 'Prism', url: 'https://automated-competitive-intelligence.vercel.app', image: '/assets/p-prism.jpg', tags: 'Competitive intelligence', text: 'Competitor price tracking with markdown rules that protect profit margins.', repo: 'prism-competitive-intelligence' },
  { name: 'VoteSphere', url: 'https://vercel-site-cyan-pi.vercel.app', image: '/assets/p-vote.jpg', tags: 'Web platform', text: 'Online voting for student unions and organisations, with anonymous secret ballots.' },
  { name: 'Foxico', url: 'https://foxico-lovat.vercel.app', image: '/assets/p-foxico.jpg', tags: 'Travel · AI', text: 'Luxury travel site for exploring destinations and planning trips with AI.' },
  { name: 'Shinchan Janta Party', url: 'https://sjp-gamma.vercel.app', image: '/assets/p-sjp.jpg', tags: 'Web experience', text: 'Campaign-style site with a manifesto and member sign-up.' },
  { name: '3D Portfolio', url: 'https://bhuvanesh-portfolio-henna.vercel.app', image: '/assets/p-portfolio.jpg', tags: 'TypeScript · React · Three.js', text: 'This site. A scroll-driven 3D portfolio where one swarm of cubes takes a new shape in each section.', repo: 'bhuvanesh-portfolio' },
]

export const repos: [name: string, text: string, language: string, repo: string][] = [
  ['Vox', 'Voice-first SQL and BI analyst', 'TypeScript', 'voice-sql-bi-analyst'],
  ['Signal', 'Semantic API and log anomaly detector', 'Python', 'log-anomaly-detector'],
  ['Provenance', 'Multi-document RAG with sentence-level citations', 'Python', 'rag-citation-engine'],
  ['PromptSuite', 'Regression tests for LLM prompts', 'Python', 'llm-prompt-regression-suite'],
  ['QueryLens', 'PostgreSQL query profiler and index advisor', 'Python', 'sql-query-profiler-index-advisor'],
  ['Gatekeeper', 'Distributed rate limiter and API gateway', 'TypeScript', 'distributed-rate-limiter-api-gateway'],
  ['Beacon', 'Multi-region uptime monitor and status page', 'TypeScript', 'uptime-monitor-status-page'],
  ['Ensign', 'Feature flags and A/B experiments', 'TypeScript', 'feature-flag-ab-experimentation-service'],
  ['Preview Environments', 'An isolated copy of your app for every pull request', 'Python', 'ephemeral-preview-environments'],
  ['Jutsu Simulator', 'Hand-tracked chakra effects in the browser', 'JavaScript', 'naruto-rasengan'],
  ['Smart Utility Dashboard', 'Six everyday tools on one page', 'JavaScript', 'SmartUtilityDashboard'],
  ['TrustLock', 'Escrow app built with Django', 'Python', 'trustlock'],
]

export const tools: [short: string, name: string][] = [
  ['Py', 'Python'], ['TS', 'TypeScript'], ['JS', 'JavaScript'], ['Jv', 'Java'], ['Re', 'React'], ['Nx', 'Next.js'],
  ['Fa', 'FastAPI'], ['Ff', 'Fastify'], ['Pg', 'PostgreSQL'], ['My', 'MySQL'], ['Rd', 'Redis'], ['Dk', 'Docker'],
]

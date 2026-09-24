/**
 * Selected work.
 *
 * Corrections from the canonical profile:
 *  - Project 1 was titled "Prompt Wars Warmup" (the repo name) and tagged with
 *    the wrong stack. The product is WanderlustAI.
 *  - ReviewMind was described as a customer-feedback sentiment platform. It is
 *    a feedback-driven GitHub PR reviewer.
 *  - AEM Orchestrator was tagged Java 8. The constraint is Java 11.
 *  - PulseBLR was missing entirely and is marked honestly as in progress.
 *
 * `demo: null` means no reachable live URL. The WanderlustAI Cloud Run
 * deployment currently returns HTTP 500, so linking it would ship a dead link.
 */

export type ProjectStatus = 'shipped' | 'in-progress' | 'internal' | 'research';

export interface Project {
  slug: string;
  index: string;
  title: string;
  kind: string;
  year: string;
  status: ProjectStatus;
  /** One-line positioning, used as the card's display sentence. */
  summary: string;
  /** What it actually does, for readers who care. */
  detail: string;
  /** Headline outcome, rendered as the card's metric. Null when there isn't an honest one. */
  outcome: { value: string; label: string } | null;
  stack: string[];
  repo: string | null;
  demo: string | null;
  /** Captured screenshot in public/work/, or null to render a generated cover. */
  image: string | null;
}

export const projects: Project[] = [
  {
    slug: 'wanderlust-ai',
    index: '01',
    title: 'WanderlustAI',
    kind: 'AI travel planner',
    year: '2026',
    status: 'shipped',
    summary:
      'An itinerary planner that turns a loose prompt into a mapped, day-by-day trip with real places and live travel times.',
    detail:
      'Built for Google PromptWars. Gemini handles intent extraction and itinerary synthesis; Google Places and Maps ground every suggestion in a real location; Firestore persists trips. Containerised and deployed on Cloud Run.',
    outcome: { value: '6th', label: 'Google PromptWars' },
    stack: ['React 19', 'TypeScript', 'Vite', 'Tailwind v4', 'Gemini API', 'Google Places', 'Firebase', 'Cloud Run'],
    repo: 'https://github.com/Rahul21sai/Prompt-Wars-Warmup',
    demo: null,
    image: null,
  },
  {
    slug: 'reviewmind',
    index: '02',
    title: 'ReviewMind',
    kind: 'Code review agent',
    year: '2026',
    status: 'shipped',
    summary:
      'A pull-request reviewer that learns your team’s taste from the feedback you give it, then opens fix PRs itself.',
    detail:
      'Reviews diffs via GPT-4o-mini using in-context learning over accumulated maintainer corrections, distilling them into a generated TEAM_STYLE.md that grounds later reviews. Codex-powered follow-ups raise the fix as its own pull request.',
    outcome: { value: 'Top 1,000', label: 'OpenAI × Outskill' },
    stack: ['Python', 'Flask', 'GPT-4o-mini', 'PyGithub', 'SQLite'],
    repo: 'https://github.com/Rahul21sai/reviewmind',
    demo: 'https://reviewmind-cul5.onrender.com/',
    // External capture is review-only until a product-specific heading is confirmed.
    image: null,
  },
  {
    slug: 'aem-orchestrator',
    index: '03',
    title: 'AEM Orchestrator',
    kind: 'Internal developer platform',
    year: '2026',
    status: 'internal',
    summary:
      'Generates production AEM components — HTL templates and Java Sling Models — from a specification, then builds them without being asked.',
    detail:
      'An LLM pipeline (Groq, Claude and Gemini) emits component code against IBM.com’s AEM conventions. A standalone watcher service observes the XML definitions and triggers Maven builds on change, so a generated component compiles without a manual step.',
    outcome: { value: '60%', label: 'less time per component' },
    stack: ['Java 11', 'OSGi', 'Apache Sling', 'HTL', 'Maven', 'Groq', 'Claude', 'Gemini'],
    repo: null,
    demo: null,
    image: null,
  },
  {
    slug: 'pulseblr',
    index: '04',
    title: 'PulseBLR',
    kind: 'Events aggregator',
    year: '2026',
    status: 'shipped',
    summary:
      'Every tech event in Bangalore, scraped, de-duplicated, auto-tagged by an LLM and pushed to you before it sells out.',
    detail:
      'Solo build: a scraping pipeline across community sources, deterministic de-duplication, LLM topic and seniority tagging, digest email, PWA install, and Google Calendar sync. The shipped dataset has tracked 800+ events.',
    outcome: { value: '800+', label: 'events tracked' },
    stack: ['Next.js', 'MongoDB', 'TypeScript', 'LLM tagging', 'PWA'],
    repo: 'https://github.com/Rahul21sai/PULSEBLR',
    demo: 'https://pulseblr-u9f1.vercel.app/',
    image: null,
  },
  {
    slug: 'proofclock',
    index: '05',
    title: 'ProofClock',
    kind: 'legal deadline engine',
    year: '2026',
    status: 'shipped',
    summary:
      'A human-bound statutory-clock engine that separates deterministic deadlines from optional AI extraction.',
    detail:
      'Deterministic safety states, explicit coverage limits, 110 Vitest tests, and 14 Playwright runs.',
    outcome: { value: '110 tests', label: 'verified' },
    stack: ['TypeScript', 'deterministic rules', 'Vitest', 'Playwright', 'Gemini'],
    repo: 'https://github.com/Rahul21sai/AI-Legal',
    demo: 'https://proofclock-legal.vercel.app/',
    image: null,
  },
  {
    slug: 'gitguard',
    index: '06',
    title: 'GitGuard',
    kind: 'Developer security tool',
    year: '2024',
    status: 'shipped',
    summary:
      'Blocks hardcoded secrets at the last possible moment — the pre-push hook — using entropy analysis rather than regex alone.',
    detail:
      'Combines pattern matching with Shannon entropy scoring to catch keys that regex misses, then refuses the push. Ships as a Git hook, a VS Code extension and a CLI with a remediation wizard.',
    outcome: null,
    stack: ['Node.js', 'Shell', 'VS Code Extension API'],
    repo: null,
    demo: null,
    image: null,
  },
  {
    slug: 'offline-rag',
    index: '07',
    title: 'Offline RAG Assistant',
    kind: 'Local document Q&A',
    year: '2024',
    status: 'shipped',
    summary:
      'Ask questions of your own documents with nothing leaving the machine — no API key, no cloud, no telemetry.',
    detail:
      'A local inference pipeline over LangChain and LlamaIndex, benchmarked across Llama-2, Mistral, Zephyr and Gemma to compare retrieval quality and latency on consumer hardware.',
    outcome: { value: '4', label: 'models benchmarked' },
    stack: ['Python', 'LangChain', 'LlamaIndex', 'Llama-2', 'Mistral', 'Gemma'],
    repo: 'https://github.com/Rahul21sai/RAG',
    demo: null,
    image: null,
  },
];

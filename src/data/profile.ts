/**
 * Identity, current work, capabilities, contact.
 *
 * Source of truth for every factual claim on the site. Corrections applied
 * from the canonical profile: name ordering matches LinkedIn/GitHub so name
 * search resolves; `location` is its own field rather than being derived from
 * the employer string; the "2+ years experience" counter is gone in favour of
 * verifiable outcomes.
 */

export const identity = {
  name: 'Naga Sai Rahul Vudumula',
  shortName: 'Rahul',
  initials: 'RV',
  role: 'Application Developer',
  company: 'IBM',
  location: 'Bengaluru, India',

  /** Hero statement. Specific and true — he ships tooling for the IBM.com platform. */
  statement: 'I build the tooling that builds IBM.com',

  lead:
    'Application Developer on the IBM.com Adobe Experience Manager platform. I build LLM-powered developer tooling — code generation, automated builds and MCP integrations — that cut component development time by roughly 60%. Published AI researcher, and a frequent hackathon competitor.',
} as const;

/**
 * Concrete outcomes replacing the old stat bar. Every figure here is checkable —
 * the previous "Years Experience: 2+" overstated real tenure by about 2x and
 * "Hackathon Wins: 2" counted placements that were not wins.
 */
export const metrics = [
  { value: '60%', label: 'Less time per AEM component', detail: 'AI-powered AEM Orchestrator, IBM' },
  { value: '#62', label: 'of 1,983 · HackerRank Orchestrate', detail: 'August 2026 edition' },
  { value: '90.2%', label: 'FER2013 accuracy', detail: 'Best Paper Award, ICOECA 2024' },
  { value: '8.98', label: 'CGPA · B.Tech CSE (AI/ML)', detail: 'VIT-AP, class of 2025' },
] as const;

/**
 * Current role, framed around what gets built.
 *
 * The role formally spans component development, release verification and an
 * internal AI tooling initiative. This section foregrounds the engineering —
 * LLM pipelines, code generation, MCP integrations — because the target roles are
 * SDE and AI engineering. Nothing here claims authorship of components that were
 * verified rather than written.
 */
export const now = {
  role: 'Application Developer',
  company: 'IBM',
  team: 'Squad_Sitewide',
  platform: 'IBM.com AEM CMS platform',
  since: 'November 2025',
  location: 'Bengaluru, India',
  summary:
    'I work on the platform behind IBM.com — full-stack AEM components in Java and HTL, and the internal AI tooling that generates and ships them faster.',
  threads: [
    {
      title: 'AI-powered AEM Orchestrator',
      body: 'Generates production AEM component code — HTL templates plus Java Sling Models — through an LLM pipeline over Groq, Claude and Gemini. A standalone Java watcher service observes the component definitions and triggers Maven builds on change, so generated code compiles without a manual step. Cut component development time by roughly 60%.',
    },
    {
      title: 'MCP tooling for internal AI',
      body: 'Wired IBM’s internal AI assistant to Jira, GitHub, Figma, Slack and AEM over the Model Context Protocol, including a remote bridge for the AEM integration. Shipped two workflow-automation skills on top of it and run internal demo sessions on the integrations.',
    },
    {
      title: 'Full-stack AEM engineering',
      body: 'Component development in Java, HTL and Apache Sling against IBM.com’s design system and component conventions, delivered through the platform’s release train. Also migrated an internal tool’s LLM integration off a deprecated API onto the current gateway standard.',
    },
  ],
} as const;

/** Prior roles. Deliberately not counted as "companies worked with" — one was a student chapter. */
export const history = [
  {
    role: 'AI / LLM Evaluator',
    company: 'Outlier',
    period: 'Nov 2024 – Jun 2025',
    note: 'Evaluated model output for code quality, factual accuracy and reasoning across 500+ RLHF tasks.',
  },
  {
    role: 'Technical Lead',
    company: 'Computer Society of India, VIT-AP',
    period: '2023 – 2025',
    note: 'Led the student chapter — developer workshops, hackathons and tech talks.',
  },
] as const;

export interface CapabilityGroup {
  title: string;
  items: string[];
}

/**
 * AI/ML leads, then backend, because the target roles are AI engineering and SDE.
 * GSAP sits in Frontend, where it belongs — it was previously miscategorised
 * under AI/ML.
 */
export const capabilities: CapabilityGroup[] = [
  {
    title: 'AI engineering',
    items: [
      'Python',
      'LLM integration',
      'LangChain',
      'LlamaIndex',
      'RAG systems',
      'Model Context Protocol',
      'TensorFlow',
      'PyTorch',
      'Hugging Face',
    ],
  },
  {
    title: 'Backend',
    items: ['Java', 'Node.js', 'REST APIs', 'OSGi', 'Apache Sling', 'Maven', 'MongoDB', 'SQLite'],
  },
  {
    title: 'Frontend',
    items: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Three.js', 'GSAP'],
  },
  {
    title: 'Platform & cloud',
    items: ['AWS', 'Docker', 'Cloud Run', 'Git', 'CI/CD', 'AEM', 'HTL / Sightly', 'Firebase'],
  },
];

export const contact = {
  email: 'nagasairahulvudumula@gmail.com',
  github: 'https://github.com/Rahul21sai',
  linkedin: 'https://www.linkedin.com/in/naga-sai-rahul-vudumula-93419524b/',
  /**
   * Set to '/resume.pdf' once the file exists in public/. While null the
   * download control does not render, so no broken link ships.
   */
  resume: null as string | null,
  formspree: 'https://formspree.io/f/xzdyynza',
} as const;


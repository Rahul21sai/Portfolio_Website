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
    'Application Developer on the IBM.com Adobe Experience Manager platform, where I ship LLM tooling that cut component build time by roughly 60%. Published AI researcher. Frequent hackathon competitor.',
} as const;

/**
 * Concrete outcomes replacing the old stat bar. Every figure here is checkable —
 * the previous "Years Experience: 2+" overstated real tenure by about 2x and
 * "Hackathon Wins: 2" counted placements that were not wins.
 */
export const metrics = [
  { value: '60%', label: 'Faster AEM component builds', detail: 'AI-powered AEM Orchestrator, IBM' },
  { value: '#62', label: 'of 1,983 · HackerRank Orchestrate', detail: 'August 2026 edition' },
  { value: '90.2%', label: 'FER2013 accuracy', detail: 'Best Paper Award, ICOECA 2024' },
  { value: '8.98', label: 'CGPA · B.Tech CSE (AI/ML)', detail: 'VIT-AP, class of 2025' },
] as const;

/** Current role. Previously "2025 – Present" with bullets that omitted the actual work. */
export const now = {
  role: 'Application Developer',
  company: 'IBM',
  team: 'Squad_Sitewide',
  platform: 'IBM.com AEM CMS platform',
  since: 'November 2025',
  location: 'Bengaluru, India',
  summary:
    'I work across the IBM.com content platform: building full-stack AEM components, verifying them through release QA, and building the internal AI tooling that speeds both up.',
  threads: [
    {
      title: 'AEM development & release QA',
      body: 'Component work and QA verification in the ADCMS project across Sprints 75–79 — Leadspace, Card Group, Feature Section, Simple Narrative, Block Card Container, Marketo Form and AJO Journey Card, shipped through the Quinotaur, Nymph, Minotaur, Loki, Kraken and Orc releases.',
    },
    {
      title: 'AI-powered AEM Orchestrator',
      body: 'Generates AEM component code — HTL plus Java Sling Models — through LLM integration, with a standalone watcher service that triggers Maven builds on change. Cut component development time by roughly 60%.',
    },
    {
      title: 'Bob MCP QA automation',
      body: 'An AI-assisted QA pipeline on IBM’s internal Bob tool, wired through MCP to Jira, GitHub, Figma, Slack and AEM. Shipped the QA Step Analyzer and Test Case Generator skills, and run internal demo sessions on the integrations.',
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

/** GSAP moved out of AI/ML, where it was miscategorised, into Frontend. */
export const capabilities: CapabilityGroup[] = [
  {
    title: 'Enterprise',
    items: ['Java', 'AEM', 'OSGi', 'Apache Sling', 'JCR', 'HTL / Sightly', 'Maven', 'REST APIs'],
  },
  {
    title: 'AI / ML',
    items: [
      'Python',
      'LangChain',
      'LlamaIndex',
      'TensorFlow',
      'PyTorch',
      'RAG systems',
      'LLM integration',
      'Hugging Face',
    ],
  },
  {
    title: 'Frontend',
    items: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Three.js', 'GSAP'],
  },
  {
    title: 'Cloud & tooling',
    items: ['AWS', 'Adobe Cloud Manager', 'Docker', 'Git', 'CI/CD', 'MongoDB', 'Postman'],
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

export const seo = {
  title: 'Naga Sai Rahul Vudumula — Application Developer & AI Engineer',
  description:
    'Application Developer at IBM building enterprise AI on the IBM.com AEM platform. LLM tooling, Java, and published AI research.',
  url: 'https://portfolio-website-rosy-nu.vercel.app',
  ogImage: '/og.png',
} as const;

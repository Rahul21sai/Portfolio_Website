import { projects, type Project } from './work';

export type CaseStudySlug = 'aem-orchestrator' | 'reviewmind' | 'wanderlust-ai';
export type CaseStudyVisual = 'pipeline' | 'review-loop' | 'itinerary';

export interface ArchitectureStep {
  id: string;
  label: string;
  detail: string;
}

export interface CaseStudyDecision {
  title: string;
  choice: string;
  tradeoff: string;
}

export interface CaseStudy {
  slug: CaseStudySlug;
  project: Project;
  problem: string;
  role: string;
  context: string;
  constraints: readonly string[];
  architecture: readonly ArchitectureStep[];
  decisions: readonly CaseStudyDecision[];
  outcome: string;
  interviewPrompt: string;
  visual: CaseStudyVisual;
}

function project(slug: Project['slug']): Project {
  const match = projects.find((item) => item.slug === slug);
  if (!match) throw new Error('Missing project data for ' + slug);
  return match;
}

export const caseStudies: readonly CaseStudy[] = [
  {
    slug: 'aem-orchestrator',
    project: project('aem-orchestrator'),
    problem:
      'AEM component work repeated the same translation from specification to HTL, Java Sling Models and a verified Maven build.',
    role:
      'Built the LLM generation pipeline and the standalone Java watcher that turns changed component definitions into automatic builds.',
    context: 'Internal developer tooling for a Java 11 and Maven-based AEM component workflow.',
    constraints: [
      'Generated output had to follow established AEM component conventions.',
      'The build loop had to remain compatible with Java 11 and Maven.',
      'Different LLM providers produce materially different code from the same prompt.',
    ],
    architecture: [
      {
        id: 'spec',
        label: 'Structured specification',
        detail: 'A constrained component definition provides fields, behavior and output expectations.',
      },
      {
        id: 'generate',
        label: 'Provider-backed generation',
        detail: 'Groq, Claude or Gemini produces HTL and Java artifacts through one pipeline.',
      },
      {
        id: 'watch',
        label: 'Change watcher',
        detail: 'A Java service observes definition changes and selects the affected build.',
      },
      {
        id: 'build',
        label: 'Maven verification',
        detail: 'Generated artifacts compile through the normal project build instead of a parallel path.',
      },
    ],
    decisions: [
      {
        title: 'Constrain the input before generating code',
        choice: 'Use structured component definitions rather than an unrestricted prose prompt.',
        tradeoff: 'Less prompt freedom in exchange for repeatable files and easier validation.',
      },
      {
        title: 'Keep providers behind one generation boundary',
        choice: 'Treat Groq, Claude and Gemini as interchangeable generation backends.',
        tradeoff: 'More adapter work, but the workflow is not coupled to one model vendor.',
      },
      {
        title: 'Compile automatically after change',
        choice: 'Use a standalone Java watcher to trigger Maven builds.',
        tradeoff: 'A long-running process to manage, but no manual build step after generation.',
      },
    ],
    outcome: 'Reduced component development time by roughly 60%.',
    interviewPrompt:
      'How do you validate generated enterprise code when multiple models can produce different implementations?',
    visual: 'pipeline',
  },
  {
    slug: 'reviewmind',
    project: project('reviewmind'),
    problem:
      'Generic pull-request review comments repeat style preferences without learning from maintainer corrections.',
    role:
      'Built the Flask review workflow, feedback memory, generated TEAM_STYLE.md and Codex-powered fix-PR follow-up.',
    context: 'A public hackathon project for feedback-driven GitHub pull-request review.',
    constraints: [
      'Reviews must stay grounded in the submitted diff.',
      'Maintainer corrections must improve later reviews without model fine-tuning.',
      'Automated fixes must be inspectable as a separate pull request.',
    ],
    architecture: [
      {
        id: 'diff',
        label: 'Pull-request diff',
        detail: 'PyGithub collects the changed files and review context.',
      },
      {
        id: 'review',
        label: 'Grounded review',
        detail: 'GPT-4o-mini evaluates the diff with stored team preferences.',
      },
      {
        id: 'learn',
        label: 'Feedback memory',
        detail: 'Maintainer corrections are distilled into an evolving TEAM_STYLE.md.',
      },
      {
        id: 'fix',
        label: 'Fix pull request',
        detail: 'A Codex follow-up applies accepted feedback on an inspectable branch.',
      },
    ],
    decisions: [
      {
        title: 'Learn from corrections in context',
        choice: 'Distill feedback into a small, explicit team-style document.',
        tradeoff: 'Transparent and editable memory, but bounded by context quality.',
      },
      {
        title: 'Keep review and repair separate',
        choice: 'Open fixes as their own pull request rather than mutating the source branch.',
        tradeoff: 'One extra review step in exchange for auditability and control.',
      },
      {
        title: 'Use a lightweight application boundary',
        choice: 'Serve the workflow through Flask with SQLite persistence.',
        tradeoff: 'Fast hackathon delivery while retaining a clear migration path for scale.',
      },
    ],
    outcome: 'Placed in the Top 1,000 at the OpenAI × Outskill AI Builders Hackathon.',
    interviewPrompt:
      'How do you prevent accumulated reviewer feedback from becoming contradictory or overly broad?',
    visual: 'review-loop',
  },
  {
    slug: 'wanderlust-ai',
    project: project('wanderlust-ai'),
    problem:
      'Travel prompts produce attractive prose but often invent places or ignore real geography and travel time.',
    role:
      'Built the React experience, Gemini itinerary pipeline, Google Places/Maps grounding, Firestore persistence and Cloud Run packaging.',
    context: 'A city-hackathon product built for Google PromptWars.',
    constraints: [
      'Every suggested destination needed to resolve to a real place.',
      'The plan had to remain readable as a day-by-day itinerary.',
      'The product had to be demo-ready within a hackathon timeline.',
    ],
    architecture: [
      {
        id: 'intent',
        label: 'Travel intent',
        detail: 'A loose request is normalized into dates, interests, pace and constraints.',
      },
      {
        id: 'synth',
        label: 'Itinerary synthesis',
        detail: 'Gemini proposes a structured day plan rather than free-form travel prose.',
      },
      {
        id: 'ground',
        label: 'Places grounding',
        detail: 'Google Places and Maps resolve locations and travel relationships.',
      },
      {
        id: 'persist',
        label: 'Saved trip',
        detail: 'Firestore keeps the grounded itinerary available across sessions.',
      },
    ],
    decisions: [
      {
        title: 'Separate synthesis from grounding',
        choice: 'Generate a structured plan first, then resolve every place through Google APIs.',
        tradeoff: 'Additional API orchestration in exchange for trustworthy locations.',
      },
      {
        title: 'Make days the primary unit',
        choice: 'Render the trip as a mapped day-by-day sequence.',
        tradeoff: 'Less free-form storytelling, but faster scanning and editing.',
      },
      {
        title: 'Package the same app for the demo environment',
        choice: 'Containerize the Vite application and deploy it to Cloud Run.',
        tradeoff: 'More deployment setup during the event, but a reproducible runtime.',
      },
    ],
    outcome: 'Placed 6th at the Google PromptWars offline city event.',
    interviewPrompt:
      'Where should an AI itinerary stop making decisions and defer to deterministic travel data?',
    visual: 'itinerary',
  },
];

export const caseStudyBySlug = new Map(
  caseStudies.map((item) => [item.slug, item] as const)
);

export function isCaseStudySlug(value: string): value is CaseStudySlug {
  return caseStudyBySlug.has(value as CaseStudySlug);
}

const flagshipSlugs = new Set<string>(caseStudies.map((item) => item.project.slug));
export const labProjects = projects.filter((item) => !flagshipSlugs.has(item.slug));

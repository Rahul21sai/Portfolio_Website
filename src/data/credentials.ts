/**
 * Research, competition results, certifications, education.
 *
 * Corrections from the canonical profile:
 *  - The paper's `link` shipped as "#" with target="_blank", which opened a
 *    blank duplicate tab. `url: null` now means no link renders at all.
 *  - The paper's actual subject (ResNet50 + VGG16 facial emotion recognition,
 *    90.2% on FER2013) was missing; the card described generic "GAN research".
 *  - The book chapter, the #62/1,983 HackerRank result, the EcoTrack score and
 *    two IBM certifications were absent entirely.
 */

export interface Publication {
  kind: 'paper' | 'chapter';
  title: string;
  venue: string;
  year: string;
  accolade: string | null;
  detail: string;
  /** Null until a DOI or publisher URL exists — no placeholder links. */
  url: string | null;
}

export const publications: Publication[] = [
  {
    kind: 'paper',
    title: 'Facial emotion recognition with a hybrid ResNet50–VGG16 architecture',
    venue: 'ICOECA 2024 — International Conference on Expert Clouds and Applications',
    year: '2024',
    accolade: 'Best Paper Award',
    detail:
      'A hybrid convolutional architecture combining ResNet50 and VGG16 feature extractors, reaching 90.2% accuracy on the FER2013 benchmark.',
    url: null,
  },
  {
    kind: 'chapter',
    title: 'Unleashing Machine Wisdom: AI-Powered Tsunami Early Warning Systems',
    venue: 'Book chapter',
    year: '2024',
    accolade: null,
    detail:
      'On applying machine learning to seismic and oceanographic signals for earlier, higher-confidence tsunami warnings.',
    url: null,
  },
];

export interface Placement {
  result: string;
  event: string;
  detail: string;
  project: string | null;
  year: string;
}

/**
 * Framed as placements, not "wins" — none was a first-place finish, and the
 * previous "Hackathon Wins: 2" counter was both wrong and weaker than the
 * actual record.
 */
export const placements: Placement[] = [
  {
    result: '#62 / 1,983',
    event: 'HackerRank Orchestrate',
    detail: 'A hybrid notification router splitting work across Claude Sonnet and Gemini.',
    project: null,
    year: '2026',
  },
  {
    result: '6th place',
    event: 'Google PromptWars · Hack2Skill × Google for Developers',
    detail: 'Grounded AI itinerary planning on Gemini with Google Places and Maps.',
    project: 'WanderlustAI',
    year: '2026',
  },
  {
    result: 'Top 1,000',
    event: 'OpenAI × Outskill AI Builders Hackathon',
    detail: 'A pull-request reviewer that learns team style from maintainer feedback.',
    project: 'ReviewMind',
    year: '2026',
  },
  {
    result: '96.69 / 100',
    event: 'PromptWars challenge round · Hack2Skill',
    detail: 'Sustainability tracking built against a scored prompt-engineering brief.',
    project: 'EcoTrack',
    year: '2026',
  },
];

export interface Certification {
  name: string;
  issuer: string;
  score: string | null;
  status: 'held' | 'pursuing';
}

export const certifications: Certification[] = [
  { name: 'AEM Sites Developer (ADO-E128)', issuer: 'Adobe', score: '90%', status: 'held' },
  { name: 'Cloud Practitioner', issuer: 'AWS', score: null, status: 'held' },
  { name: 'Generative & Agentic AI Foundation', issuer: 'IBM', score: null, status: 'held' },
  { name: 'Garage Essentials', issuer: 'IBM', score: null, status: 'held' },
  { name: 'Enterprise Design Thinking Practitioner', issuer: 'IBM', score: null, status: 'held' },
  { name: 'Developer — Foundations', issuer: 'Anthropic', score: null, status: 'pursuing' },
];

export const education = {
  degree: 'B.Tech, Computer Science & Engineering',
  specialisation: 'Artificial Intelligence & Machine Learning',
  institution: 'VIT-AP University',
  year: '2025',
  grade: 'CGPA 8.98 / 10',
} as const;

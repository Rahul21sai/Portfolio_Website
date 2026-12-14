import React, { useState } from 'react'
import './Skills.css'

const languages = [
  ['Java', 'java'], ['Python', 'python'], ['TypeScript', 'typescript'],
  ['JavaScript', 'javascript'], ['SQL', 'db']
]

const groups = [
  ['Full-stack web', [
    ['React', 'react'], ['Next.js', 'nextjs'], ['Node.js', 'nodejs'],
    ['FastAPI', 'fastapi'], ['Flask', 'flask'], ['Vite', 'vitejs'],
    ['Tailwind CSS', 'tailwindcss'], ['REST APIs', 'rest']
  ]],
  ['Enterprise CMS', [
    ['Adobe Experience Manager', 'adobe'], ['OSGi', 'cube'],
    ['HTL', 'markup'], ['Apache Sling', 'apache'], ['Maven', 'maven']
  ]],
  ['AI agents', [
    ['Claude API', 'claude'], ['Gemini', 'gemini'], ['OpenAI', 'knot'],
    ['MCP', 'mcp'], ['RAG', 'retrieve'], ['LangChain', 'chain'],
    ['LangGraph', 'graph'], ['LlamaIndex', 'index'],
    ['Claude Code', 'claude'], ['Codex CLI', 'terminal']
  ]],
  ['Machine learning', [
    ['PyTorch', 'pytorch'], ['TensorFlow', 'tensorflow'], ['Hugging Face', 'hug'],
    ['NLP', 'wave'], ['GANs', 'network'], ['CNNs', 'layers'],
    ['Llama', 'meta'], ['Mistral', 'mistral'], ['Gemma', 'gem']
  ]],
  ['Data & cloud', [
    ['MongoDB', 'mongodb'], ['PostgreSQL', 'postgresql'], ['Firebase', 'firebase'],
    ['Vector databases', 'vector'], ['AWS', 'amazonwebservices'],
    ['Google Cloud Run', 'googlecloud'], ['Vercel', 'vercel']
  ]],
  ['Testing & delivery', [
    ['Git', 'git'], ['GitHub Actions', 'githubactions'], ['CI/CD', 'cycle'],
    ['Playwright', 'playwright'], ['Cypress', 'cypressio'],
    ['pytest', 'pytest'], ['Vitest', 'vitest']
  ]]
]

const spoken = [['English', 'Fluent'], ['Telugu', 'Fluent'], ['Hindi', 'Good']]

// Local symbols for concepts and tools outside the Devicon set.
const symbols = {
  db: ['#5098eb', <><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14a8 3 0 0 0 16 0V5M4 12a8 3 0 0 0 16 0"/></>],
  rest: ['#39b991', <path d="M3 8h18l-5-5M21 16H3l5 5"/>],
  adobe: ['#ff4436', <path fill="currentColor" stroke="none" d="M1 2h8L1 22zm22 0h-8l8 20zm-11 8 5 12h-3l-1.6-4H9z"/>],
  cube: ['#479dce', <path d="m12 2 9 5v10l-9 5-9-5V7zm0 20V12L3 7m9 5 9-5M8 5l9 5v4"/>],
  markup: ['#ff7543', <path d="m7 7-5 5 5 5M17 7l5 5-5 5M14 3l-4 18"/>],
  claude: ['#df7754', Array.from({length: 7}, (_, i) => <path key={i} d="M12 2v20" transform={'rotate(' + i * 25.71 + ' 12 12)'}/>)],
  gemini: ['#689eff', <path fill="currentColor" d="M12 2Q13 11 22 12 13 13 12 22 11 13 2 12 11 11 12 2Z"/>],
  knot: ['currentColor', Array.from({length: 6}, (_, i) => <path key={i} d="M9 10V6a5 5 0 0 1 9-2M9 10l6 4" transform={'rotate(' + i * 60 + ' 12 12)'}/>)],
  mcp: ['currentColor', <path d="m2 12 8-8a4 4 0 0 1 6 6l-6 6m-5-1 7-7m2 0a4 4 0 0 1 6 6l-6 6 2 2"/>],
  retrieve: ['#4db5da', <><path d="M11 21H4V3h14v5m-10 0h5m5 10 4 4"/><circle cx="15" cy="15" r="4"/></>],
  chain: ['#39b394', <path d="M10 14l4-4m-3-3 2-2a4.3 4.3 0 1 1 6 6l-2 2M7 11l-2 2a4.3 4.3 0 1 0 6 6l2-2"/>],
  graph: ['#3fbba0', <><circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="m10 8-4 7m8-7 4 7M8 18h8"/></>],
  index: ['#c082ee', <path d="M3 8V4h4m10 0h4v4m0 8v4h-4M7 20H3v-4m4-3v-2m3 5V8m4 7V9m3 5v-4"/>],
  terminal: ['currentColor', <><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m6 9 3 3-3 3m6 0h5"/></>],
  hug: ['#ffc838', <><circle cx="12" cy="11" r="9" fill="currentColor"/><path stroke="#342820" d="M8 9v.5m8-.5v.5M9 13q3 4 6 0"/><path stroke="#ea932e" d="m2 17 4 4m12 0 4-4"/></>],
  wave: ['#48bacc', <path d="M2 10v4m4-8v12m4-15v18m4-12v6m4-10v14m4-9v4"/>],
  network: ['#bc8bea', <path d="M4 5v14L20 5v14L4 5h16M4 19h16"/>],
  layers: ['#ed9461', <path d="M2 7l10-5 10 5-10 5zm0 5 10 5 10-5m-20 5 10 5 10-5"/>],
  meta: ['#418cf7', <path strokeWidth="2.7" d="M12 11C8 3 4 4 2 13S8 20 12 11 21 5 22 14 16 19 12 11Z"/>],
  mistral: ['#ff8534', <path fill="currentColor" stroke="none" d="M2 4h4v4h4v4h4V8h4V4h4v16h-4v-8h-4v4h-4v-4H6v8H2z"/>],
  gem: ['#489cff', <path d="m2 9 5-6h10l5 6-10 12zm0 0h20M9 4 7 9l5 12 5-12-2-5"/>],
  vector: ['#33af94', <path d="M4 3v17h17M4 20 19 5m-6 0h6v6M4 20 8 9m-4 11 11-4"/>],
  cycle: ['#4da5de', <path d="M3 11a9 9 0 0 1 15-6l3 3m0-6v6h-6M21 13A9 9 0 0 1 6 19l-3-3m0 6v-6h6"/>]
}

function SymbolIcon({ name, icon }) {
  const [failed, setFailed] = useState(false)
  const symbol = symbols[icon]
  if (symbol) {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ color: symbol[0] }}>
        {symbol[1]}
      </svg>
    )
  }
  if (failed) return <b aria-hidden="true">{name.slice(0, 2)}</b>
  const variant = icon === 'amazonwebservices' ? 'original-wordmark' : 'original'
  const url = 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/' + icon + '/' + icon + '-' + variant + '.svg'
  return (
    <img alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer"
      src={url} data-icon={icon} onError={() => setFailed(true)}/>
  )
}

function Tools({ items }) {
  return (
    <ul className="skill-tools">
      {items.map(([name, icon]) => (
        <li key={name}><SymbolIcon name={name} icon={icon}/>{name}</li>
      ))}
    </ul>
  )
}

export default function Skills() {
  return (
    <section className="wrap segment" id="skills">
      <div className="sechead" data-build="">
        <h2>Skills &amp; languages<span>.</span></h2>
        <span className="mono">02 / 04</span>
      </div>
      <div className="skill-code" data-build="">
        <h3 className="mono">Programming languages</h3>
        <Tools items={languages}/>
      </div>
      <div className="skill-grid">
        {groups.map(([title, items]) => (
          <div className="skill-group" data-build="" key={title}>
            <h3>{title}</h3>
            <Tools items={items}/>
          </div>
        ))}
      </div>
      <div className="skill-more">
        <div data-build="">
          <h3 className="mono">Spoken languages</h3>
          <ul>
            {spoken.map(([name, level]) => <li key={name}>{name} <span>{level}</span></li>)}
          </ul>
        </div>
        <div data-build="">
          <h3 className="mono">Currently learning</h3>
          <p>System design and data structures &amp; algorithms</p>
        </div>
      </div>
    </section>
  )
}

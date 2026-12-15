// Run after vite build. Public resume only, independent of any private uploads.
import { writeFileSync } from 'node:fs'
import { claudeBadges } from '../src/data/claudeBadges.js'

const name = 'Naga Sai Rahul Vudumula'
const email = 'nagasairahulvudumula@gmail.com'
const site = 'https://portfolio-website-rosy-nu.vercel.app/'
const github = 'https://github.com/Rahul21sai'
const linkedin = 'https://www.linkedin.com/in/naga-sai-rahul-vudumula-93419524b/'

const width = 595
const height = 842
const left = 44
const right = width - left
const ink = '0.075 0.094 0.12'
const body = '0.16 0.19 0.23'
const sub = '0.30 0.33 0.38'
const accent = '0.72 0.22 0.05'
const hair = '0.82 0.83 0.85'
const operations = []
const links = []

// Adobe Helvetica and Helvetica-Bold widths from ASCII 32 to 126, in thousandths of an em.
const widths = [
  [
    278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,
    556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,
    667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,
    278,278,278,469,556,333,
    556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,
    334,260,334,584
  ],
  [
    278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,
    556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,
    722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,
    333,278,333,584,556,333,
    556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,
    389,280,389,584
  ]
]
const escaped = value => '(' + value.replace(/[()\\]/g, '\\$&') + ')'
const measure = (value, size, bold = false) =>
  [...value].reduce((sum, c) => sum + widths[Number(bold)][c.charCodeAt(0) - 32], 0) * size / 1000

function text(x, top, value, size, bold = false, color = body, url) {
  const end = x + measure(value, size, bold)
  if (!Number.isFinite(end) || x < left || end > right + 0.01 || top - size < 28 || top > height - 42) {
    throw new Error('Check resume layout or ASCII text near ' + value)
  }
  const y = height - top
  operations.push('BT /' + (bold ? 'B' : 'R') + ' ' + size + ' Tf ' + color + ' rg ' +
    x.toFixed(2) + ' ' + y + ' Td ' + escaped(value) + ' Tj ET')
  if (url) {
    const box = [x, y - 3, end, y + size].map(n => n.toFixed(2)).join(' ')
    links.push('<< /Type /Annot /Subtype /Link /Rect [' + box +
      '] /Border [0 0 0] /A << /S /URI /URI ' + escaped(url) + ' >> >>')
  }
  return end
}

function rule(from, to, top, color, weight) {
  const y = height - top
  operations.push(color + ' RG ' + weight + ' w ' + from.toFixed(2) + ' ' + y +
    ' m ' + to + ' ' + y + ' l S')
}

let cursor = 0
function section(label) {
  cursor += 13
  const end = text(left, cursor, label.toUpperCase(), 10.2, true, accent)
  rule(end + 12, right, cursor - 3.5, hair, 0.65)
  cursor += 17
}

function heading(title, meta, url) {
  const end = text(left, cursor, title, 11.6, true, ink, url)
  const start = right - measure(meta, 9.5)
  if (start < end + 12) throw new Error('Resume heading overlap near ' + title)
  text(start, cursor, meta, 9.5, false, sub)
  cursor += 16
}

function paragraph(value, bullet = false) {
  const x = left + (bullet ? 11 : 0)
  if (bullet) operations.push(accent + ' rg ' + left + ' ' + (height - cursor + 2) + ' 3 3 re f')
  let line = ''
  for (const word of value.split(' ')) {
    const next = line ? line + ' ' + word : word
    if (measure(next, 10.3) > right - x) {
      text(x, cursor, line, 10.3)
      cursor += 13
      line = word
    } else line = next
  }
  text(x, cursor, line, 10.3)
  cursor += 16
}

function skill(label, value) {
  const end = text(left, cursor, label, 10.1, true, ink)
  if (end > left + 99) throw new Error('Resume skill label too wide')
  text(left + 106, cursor, value, 10.1)
  cursor += 15
}

rule(left, left + 34, 36, accent, 3)
text(left, 66, name, 26, true, ink)
text(left, 87, 'Application Developer at IBM   /   AI and software engineering', 11.6, true, body)
const location = 'Bengaluru, India'
text(right - measure(location, 10), 87, location, 10, false, sub)
const contacts = [[email, 'mailto:' + email], ['github.com/Rahul21sai', github], ['LinkedIn', linkedin], ['Portfolio', site]]
const gap = (right - left - contacts.reduce((sum, [label]) => sum + measure(label, 10), 0)) / (contacts.length - 1)
let x = left
for (const [label, link] of contacts) x = text(x, 106, label, 10, false, accent, link) + gap
cursor = 123

section('Experience')
heading('IBM  /  Application Developer', 'Nov 2025 - Present')
paragraph('Build and verify Adobe Experience Manager (AEM) components for IBM.com. Implement features in Java, HTL and Apache Sling following the IBM.com design system.', true)
paragraph('Built an AI tool to generate HTL templates and Java Sling Models from briefs, cutting component setup from 2-3 hours to 30-45 minutes. Added a Java service that triggers Maven builds when definitions change.', true)
paragraph('Connected IBM\'s AI assistant to Jira, GitHub, Figma, Slack and AEM through the Model Context Protocol (MCP). Built two tools that reduced test planning per Jira ticket from 1-2 hours to five minutes.', true)
cursor += 5
heading('Outlier  /  AI and LLM Evaluator', 'Nov 2024 - Jun 2025')
paragraph('Evaluated model responses for code quality, accuracy and reasoning across 500+ RLHF tasks.', true)

section('Selected projects')
heading('Buy or Wait?', 'Python / LLM evaluation')
paragraph('Built a purchase advisor that keeps financial calculations in Python and uses a language model to select evidence and explain each decision. Wrote 987 tests across 250 expense scenarios.')
cursor += 3
heading('PulseBLR', 'Next.js / TypeScript / MongoDB', 'https://pulseblr-u9f1.vercel.app/')
paragraph('Aggregated and deduplicated 800+ Bengaluru tech events. Used a language model to tag topics and experience levels, then added email digests and Google Calendar sync.')
cursor += 3
heading('WanderlustAI', 'React / Gemini / Firestore', github + '/Prompt-Wars-Warmup')
paragraph('Built a travel planner that checks each stop and travel time against Google Places and Maps. Travelers can save their day-by-day itineraries in Firestore.')

section('Technical skills')
skill('Languages', 'Java, Python, TypeScript, JavaScript, SQL')
skill('AI and ML', 'LangChain, LlamaIndex, retrieval-augmented generation, MCP, PyTorch, TensorFlow')
skill('Web and CMS', 'React, Next.js, Node.js, FastAPI, REST APIs, AEM, Apache Sling, OSGi, HTL')
skill('Data and delivery', 'MongoDB, PostgreSQL, Firebase, AWS, Cloud Run, Docker, GitHub Actions, Maven')

section('Education')
heading('VIT-AP University', 'Class of 2025  /  CGPA 8.98 out of 10')
paragraph('B.Tech in Computer Science and Engineering, specializing in Artificial Intelligence and Machine Learning.')

section('Awards and placements')
paragraph('HackerRank Orchestrate 2026  /  17th of 3,062 in September and 62nd of 1,983 in August (in person).', true)
paragraph('Placed 6th at Google PromptWars for WanderlustAI.', true)
paragraph('Best Paper Award, International Conference on Expert Clouds and Applications (ICOECA 2024).', true)

section('Certifications and training')
for (const badge of claudeBadges) {
  const end = text(left, cursor, badge.title, 10.3, false, accent, badge.url)
  const note = badge.issuer + '    /    Expires ' + badge.expiryLabel
  const start = right - measure(note, 9.5)
  if (start < end + 10) throw new Error('Credential overlaps date')
  text(start, cursor, note, 9.5, false, sub)
  cursor += 15
}
paragraph('Adobe Certified Professional - AEM Sites Developer (90%)    /    AWS Certified Cloud Practitioner')
paragraph('IBM Generative & Agentic AI Foundation    /    IBM Enterprise Design Thinking Practitioner')

// PDF object offsets and stream lengths must count bytes, including line endings.
const stream = operations.join('\n') + '\n'
const refs = links.map((_, i) => (i + 8) + ' 0 R').join(' ')
const objects = [
  '<< /Type /Catalog /Pages 2 0 R /Lang (en) >>',
  '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + width + ' ' + height + '] ' +
    '/Resources << /Font << /R 4 0 R /B 5 0 R >> >> /Contents 6 0 R /Annots [' + refs + '] >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
  '<< /Length ' + Buffer.byteLength(stream) + ' >>\nstream\n' + stream + 'endstream',
  '<< /Title ' + escaped(name + ' - Resume') + ' /Author ' + escaped(name) + ' >>',
  ...links
]
let pdf = '%PDF-1.4\n'
const entries = ['0000000000 65535 f \n']
objects.forEach((object, i) => {
  entries.push(String(Buffer.byteLength(pdf)).padStart(10, '0') + ' 00000 n \n')
  pdf += (i + 1) + ' 0 obj\n' + object + '\nendobj\n'
})
const start = Buffer.byteLength(pdf)
pdf += 'xref\n0 ' + entries.length + '\n' + entries.join('') +
  'trailer\n<< /Size ' + entries.length + ' /Root 1 0 R /Info 7 0 R >>\nstartxref\n' + start + '\n%%EOF\n'
if (/[^\x00-\x7F]/.test(pdf)) throw new Error('Resume contains non-ASCII data')
writeFileSync('dist/resume.pdf', Buffer.from(pdf, 'ascii'))

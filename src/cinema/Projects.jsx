import React, { useEffect, useRef, useState } from 'react'
import './Projects.css'
import { cover } from './objects'
import { projects } from './projectsData'

const path = '#case-study/'
const filters = {
  Featured: projects.slice(0, 6),
  All: projects,
  ...Object.fromEntries(['IBM', 'Apps', 'AI & ML', 'Research'].map(category => [
    category, projects.filter(project => project.category === category),
  ])),
}

function currentProject() {
  return projects.find(item => path + item.slug === window.location.hash)
}

function Arrow() {
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
    <path d="M5 19 19 5M5 5h14v14" />
  </svg>
}

function Details({ item, dismiss }) {
  const dialog = useRef(null)
  useEffect(() => {
    const el = dialog.current
    el.showModal()
    return () => el.close()
  }, [])
  return <dialog id="panel" ref={dialog} aria-labelledby="panel-title"
    onCancel={event => { event.preventDefault(); dismiss() }}
    onClick={event => { if (event.target === event.currentTarget) dismiss() }}>
    <article>
      <header>
        <span className="mono">{item.label}</span>
        <button id="close" type="button" aria-label="Close project" onClick={dismiss}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
            <path d="M5 5l14 14M5 19 19 5" />
          </svg>
        </button>
      </header>
      <div className="detail-copy">
        <h2 id="panel-title">{item.title}</h2>
        <p className="detail-lead">{item.summary}</p>
        <img src={cover(item.id)} alt="" />
        <p>{item.detail}</p>
        <ul aria-label="Technologies">{item.stack.map(tool => <li key={tool}>{tool}</li>)}</ul>
        {item.links && <div className="detail-actions">
          {item.links.map(([label, url]) =>
            <a key={url} className="pill" href={url} target="_blank" rel="noreferrer">{label} <Arrow /></a>
          )}
        </div>}
      </div>
    </article>
  </dialog>
}

export default function Projects() {
  const [filter, setFilter] = useState('Featured')
  const [active, setActive] = useState(currentProject)
  const opener = useRef(null)
  const work = useRef(null)

  useEffect(() => {
    function sync() {
      const next = currentProject()
      setActive(next)
      if (!next && opener.current) {
        const button = opener.current
        opener.current = null
        requestAnimationFrame(() => button.focus({ preventScroll: true }))
      }
    }
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [])

  function inspect(item, button) {
    opener.current = button
    history.pushState({ project: item.slug }, '', path + item.slug)
    setActive(item)
  }

  function dismiss() {
    if (opener.current && history.state?.project === active.slug) {
      history.back()
      return
    }
    history.replaceState(null, '', '#work')
    setActive(undefined)
    requestAnimationFrame(() => {
      work.current?.scrollIntoView()
      work.current?.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true })
    })
  }

  function showMore() {
    const expand = filter === 'Featured'
    setFilter(expand ? 'All' : 'Featured')
    requestAnimationFrame(() => {
      const section = work.current
      if (!section) return
      const firstExtra = expand && section.querySelectorAll('.project')[6]
      const target = firstExtra || section.querySelector('[aria-pressed="true"]')
      target?.focus({ preventScroll: true })
      ;(firstExtra || section).scrollIntoView({ block: 'start' })
    })
  }

  return <section id="work" ref={work} className="wrap segment">
    <div className="sechead" data-build=""><h2>Projects<span>.</span></h2><span className="mono">01 / 04</span></div>
    <div className="project-filters" role="group" aria-label="Filter projects">
      {Object.entries(filters).map(([name, items]) =>
        <button key={name} type="button" data-filter={name} aria-pressed={filter === name}
          onClick={() => setFilter(name)} aria-controls="project-grid">
          {name} <span className="mono">{String(items.length).padStart(2, '0')}</span>
        </button>
      )}
    </div>
    <div id="project-grid">
      {filters[filter].map(item => (
        <button key={item.id} type="button" className="project" data-build="" data-project={item.id}
          aria-haspopup="dialog" onClick={event => inspect(item, event.currentTarget)}>
          <span className="project-art">
            <img src={cover(item.id)} decoding="async" loading="lazy" alt="" />
            <span className="cap mono">{item.label}</span>
            <span className="go"><Arrow /></span>
          </span>
          <span className="ptitle">{item.title}</span>
          <span className="brief">{item.summary}</span>
        </button>
      ))}
    </div>
    {(filter === 'Featured' || filter === 'All') && (
      <div className="project-more">
        <button type="button" className="pill" id="show-all" onClick={showMore}
          aria-controls="project-grid" aria-expanded={filter === 'All'}>
          {filter === 'Featured' ? 'View all ' + projects.length + ' projects' : 'Show featured projects'}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M12 3v18M4 13l8 8 8-8" />
          </svg>
        </button>
      </div>
    )}
    {active && <Details key={active.id} item={active} dismiss={dismiss} />}
  </section>
}

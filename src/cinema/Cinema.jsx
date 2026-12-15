import React, {useState, useRef, useEffect, useLayoutEffect} from 'react'
import {useTheme} from '../theme/themeContext'
import {contact, policies} from '../data/profile'
import './Cinema.css'
import Pass from './Pass'
import filmDay from './film-light.webp'
import filmNight from './film-dark.webp'
import startSwarm from './swarm'
import Projects from './Projects'
import Skills from './Skills'
import Profile from './Profile'

export function Arrow({dir='out'}) {
  return <svg aria-hidden="true" className={'ic '+dir} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M4 20 20 4M4 4h16v16"/>
  </svg>
}
function Logo() {
  return <a className="rv" href="#hero" aria-label="Naga Sai Rahul Vudumula, back to top">rv<span>.</span></a>
}
const links=[['Work','#work'],['Skills','#skills'],['About','#about'],['Highlights','#recognition']]
function Header(){
  const {resolvedTheme,toggleTheme}=useTheme()
  const [open,setOpen]=useState(false)
  const head=useRef(null)
  const light=resolvedTheme==='light'
  useEffect(()=>{
    const close=e=>{
      if(e.key==='Escape'){setOpen(false);document.getElementById('menu')?.focus()}
      if(!head.current?.contains(e.target))setOpen(false)
    }
    if(!open)return
    for(const t of ['keydown','pointerdown','focusin'])document.addEventListener(t,close)
    return ()=>{for(const t of ['keydown','pointerdown','focusin']) document.removeEventListener(t,close)}
  },[open])
  return <header className="mast" ref={head} onClick={e=>{if(e.target.closest('a'))setOpen(false)}}>
    <div className="bar wrap">
      <Logo/>
      <nav aria-label="Main" id="nav" className={open?'open':''}>
        {links.map(([title,href])=><a key={href} href={href}>{title}</a>)}
        <a href={contact.resume} target="_blank" rel="noreferrer">Résumé <Arrow/></a>
      </nav>
      <div className="controls">
        <button type="button" id="theme" aria-label={'Switch to '+(light?'dark':'light')+' theme'} onClick={toggleTheme}>
          <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" fill="none" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            {light?<path d="M21 13.1A9.2 9.2 0 0 1 10.8 3 9.2 9.2 0 1 0 21 13.1Z"/>:<><circle cx="12" cy="12" r="4.6"/>{Array.from({length:8},(_,i)=><path key={i} d="M12 1.4v2.2" transform={'rotate('+i*45+' 12 12)'}/>)}</>}
          </svg>
        </button>
        <a className="pill" href="#contact">Let’s talk <Arrow/></a>
        <button id="menu" aria-controls="nav" aria-label={open?'Close menu':'Open menu'} aria-expanded={open} onClick={()=>setOpen(!open)}><i/><i/></button>
      </div>
    </div>
  </header>
}

function Clock(){
  const [time,tick]=useState(new Date())
  useEffect(()=>{const id=setInterval(()=>tick(new Date()),10000);return ()=>clearInterval(id)},[])
  return <div className="city mono">
    <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="5" ry="10"/><path d="M2 12h20"/></svg>
    Bengaluru, IN <span>{time.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'})} IST</span>
  </div>
}
export function Social(){
  return <div className="social">
    <a href={contact.github} target="_blank" rel="noreferrer">GitHub <Arrow/></a>
    <a href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn <Arrow/></a>
  </div>
}
function Hero(){
  const {resolvedTheme}=useTheme()
  return <section id="hero" className="hero">
    <img className="film" alt="" fetchpriority="high" decoding="async" src={resolvedTheme==='light'?filmDay:filmNight}/>
    <div className="wrap stage">
      <div className="intro">
        <div className="greeting mono" data-swarm="box"><i/>Open to AI &amp; SDE roles</div>
        <h1 aria-label="Naga Sai Rahul Vudumula">
          <span data-swarm="text">Naga Sai Rahul<svg className="aster" aria-hidden="true" viewBox="0 0 48 48">
            {Array.from({length:7},(_,i)=><path key={i} d="M24 1v46" stroke="currentColor" strokeWidth="5.8" transform={'rotate('+i*180/7+' 24 24)'}/>)}
          </svg></span>
          <span data-swarm="text">Vudumula</span>
        </h1>
        <p className="job" data-swarm="text">Application Developer at <strong>IBM</strong></p>
        <p className="pitch" data-swarm="text">I’m interested in building AI solutions that help developers write and test code.</p>
        <div className="actions">
          <a className="pill solid" data-swarm="box" href="#work">View work <Arrow dir="down"/></a>
          <button className="pill swarm" type="button" data-play-swarm="" data-swarm="box">
            <svg aria-hidden="true" viewBox="0 0 44 27" width="38" height="25">
              {['#57aeff','#bf9eff','#ff692f'].map((fill,i)=><path key={i} d="M2 2L7 23L11 15L20 13Z" transform={'translate('+(10*i)+' '+Math.abs(i-1)*2+')'} fill={fill} stroke="var(--bg)" strokeWidth="1.3" strokeLinejoin="round"/>)}
            </svg>
            <span data-swarm-label="">Replay swarm</span>
          </button>
        </div>
      </div>
      <Pass/>
      <div className="footline"><Clock/><Social/></div>
    </div>
  </section>
}
const results=[
  ['30–45 min','AEM component setup','Down from 2–3 hours'],
  ['800+','Bengaluru tech events','Tracked by PulseBLR'],
  ['#17','HackerRank Orchestrate','Out of 3,062 participants']
]
function Proof(){
  return <section className="wrap proof" id="proof" aria-label="Results">
    {results.map(([val,label,note])=><div key={val} data-build=""><strong>{val}</strong><p>{label}</p><span>{note}</span></div>)}
  </section>
}
function Contact(){
  const [status,setStatus]=useState('')
  const guard=useRef(false)
  async function submit(event){
    event.preventDefault()
    if(guard.current)return
    const form=event.currentTarget
    const values=Object.fromEntries(new FormData(form))
    if(values._gotcha)return
    for(const key of ['name','email','subject','message']){
      values[key]=values[key].trim()
      if(!values[key]){
        const field=form.elements.namedItem(key)
        field.setCustomValidity('Please fill out this field.')
        field.reportValidity()
        return
      }
    }
    guard.current=true
    setStatus('pending')
    const ctrl=new AbortController()
    const timer=setTimeout(()=>ctrl.abort(),18000)
    try{
      const r=await fetch(contact.formspree,{method:'POST',body:JSON.stringify({...values,_replyto:values.email}),
        headers:{'Content-Type':'application/json',Accept:'application/json'},signal:ctrl.signal})
      if(!r.ok || (await r.json()).ok!==true)throw Error('Unconfirmed')
      form.reset()
      setStatus('success')
    }catch{setStatus('error')}
    finally{clearTimeout(timer);guard.current=false}
  }
  return <section id="contact" className="segment wrap">
    <div className="connect" data-build="">
      <div className="greeting mono"><i/>Available for AI &amp; SDE roles</div>
      <h2>Let’s talk<span>.</span></h2>
      <a className="mail" href={'mailto:'+contact.email}>{contact.email} <Arrow/></a>
      <Social/>
    </div>
    <form action={contact.formspree} method="post" id="contact-form" data-build="" onSubmit={submit}
      onInput={e=>{e.target.setCustomValidity('');if(status==='success')setStatus('')}}>
      <input type="text" hidden name="_gotcha" autoComplete="off" tabIndex={-1}/>
      <label>Name<input name="name" autoComplete="name" placeholder="Your name" required maxLength={100}/></label>
      <label>Email<input name="email" type="email" autoComplete="email" placeholder="you@company.com" required maxLength={254}/></label>
      <label className="wide">Subject<input name="subject" placeholder="What’s on your mind?" required maxLength={160}/></label>
      <label className="wide">Message<textarea name="message" rows="4" placeholder="Tell me about the role or project…" required maxLength={5000}/></label>
      <div className="wide send"><button className="pill solid" disabled={status==='pending'} type="submit">{status==='pending'?'Sending…':'Send message'} <Arrow/></button>
        <p id="feedback" data-status={status} role="status">{status==='success'?'Message sent. Thanks for reaching out!':status==='error'?<>I couldn’t confirm your message. Please retry or <a href={'mailto:'+contact.email}>email me</a>.</>:''}</p>
      </div>
    </form>
  </section>
}

export default function Cinema(){
  useLayoutEffect(startSwarm,[])
  useEffect(()=>{
    const anchors={story:'about',capabilities:'skills',lab:'work',projects:'work',credentials:'recognition',top:'hero'}
    const jump=()=>{
      const id=location.hash.slice(1)
      if(id && !id.startsWith('case-study/')){
        if(id==='lab')document.querySelector('[data-filter=All]')?.click()
        document.getElementById(anchors[id]||id)?.scrollIntoView({behavior:'instant'})
      }
    }
    jump()
    const legacy=()=>{if(anchors[location.hash.slice(1)])jump()}
    window.addEventListener('hashchange',legacy)
    return ()=>window.removeEventListener('hashchange',legacy)
  },[])
  return <>
    <a className="skip" href="#work">Skip to projects</a>
    <Header/>
    <main><Hero/><Proof/><Projects/><Skills/><Profile/><Contact/></main>
    <footer className="wrap">
      <Logo/><small>© {new Date().getFullYear()} Naga Sai Rahul Vudumula</small>
      <div><a href={policies.standards}>Standards</a><a href={policies.license}>License</a><a href="/third-party-licenses.txt">Credits</a></div>
      <a href="#hero">Back to top <Arrow dir="up"/></a>
    </footer>
  </>
}

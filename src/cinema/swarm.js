import {add, clamp, colors, ease, mix, move, tau, prepare, release, position} from './assembly'

const css = `
[data-swarm-layer] {
  position:fixed;inset:0;z-index:95;overflow:hidden;isolation:isolate;
  contain:strict;pointer-events:none;user-select:none;
}
[data-swarm-layer] * { pointer-events:none; }
[data-swarm-layer] span {
  box-sizing:border-box;position:absolute;display:block;left:0;top:0;
  transform-origin:0 0;
}
[data-swarm-layer] .rv-pointer {
  width:34px;height:34px;opacity:0;will-change:transform,opacity;
}
[data-swarm-layer] svg {
  display:block;overflow:visible;width:100%;height:100%;margin:-3px;
  filter:drop-shadow(0 1px 1px #100b0950);
}
[data-swarm-layer] .rv-selection {
  opacity:0;border:1.5px solid currentColor;will-change:transform,opacity;
  background:color-mix(in srgb,currentColor 4%,transparent);
}
[data-swarm-layer] .rv-knob {
  width:6px;height:6px;background:#fff;transform:translate(-50%,-50%);
  border:1.5px solid currentColor;
}
[data-swarm-layer] .rv-dim {
  border-radius:4px;white-space:nowrap;transform:translateX(-50%);
  font:600 11px/1.2 "Geist Mono",ui-monospace,monospace;
  padding:4px 8px;color:#171717;inset:auto auto calc(100% + 6px) 50%;
}
[data-swarm-layer] .rv-dim.below { top:calc(100% + 7px);bottom:auto; }
[data-swarm-layer] .rv-line {
  height:1.5px;opacity:0;will-change:transform,opacity;
  background:linear-gradient(90deg,transparent,currentColor 60%);
}
[data-swarm-label] {text-align:center;min-width:6.1em}
@media(max-width:710px) {
  [data-swarm-layer] .rv-knob {width:5px;height:5px}
  [data-swarm-layer] .rv-dim {font-size:9px}
  [data-swarm-layer] .rv-selection {border-width:1px}
}
[data-swarm-layer] .rv-caret {width:2px; opacity:0; border-radius:1px}
[data-swarm-layer] .rv-grid {
  inset:0;will-change:opacity;
  background-image:radial-gradient(circle, color-mix(in srgb,var(--ink) 23%,transparent) .85px,transparent 1px);
  background-size:24px 24px;
  mask-image:radial-gradient(ellipse,#000 33%,transparent 90%);
}
[data-swarm-layer] .rv-ruler {
  height:100vh; width:1px; top:0;
  background:repeating-linear-gradient(to bottom,#a589ffad 0 4px,transparent 4px 9px)
}
[data-swarm-layer] .rv-ruler.across {
  width:100vw; height:1px; left:0;
  background:repeating-linear-gradient(to right,#a589ffad 0 4px,transparent 4px 9px)
}
[data-swarm-layer] .rv-pointer {z-index:3}
html[data-assembling] .mast {
  -webkit-backdrop-filter:none;backdrop-filter:none;
  background:color-mix(in srgb,var(--bg) 88%,transparent);
}
html[data-assembling] :is(.film,.badgeframe,.hero h1>span,.photo){will-change:clip-path}

[data-swarm-pending] {opacity:0!important}
[data-swarm-pending]:focus-within {opacity:1!important}
html[data-assembling] :is(#proof,#skills,.story ol,#contact,footer) {border-color:transparent}
.swarm-skip {
  z-index:96;position:fixed;right:max(env(safe-area-inset-right),18px);
  bottom:max(env(safe-area-inset-bottom),18px);min-height:44px;padding:0 17px;
  background:var(--bg);color:var(--ink);border-radius:30px;border:1px solid var(--hair);
  font:500 13px/1 Geist,sans-serif;
}
.swarm-skip:hover {border-color:var(--accent)}
@media print { [data-swarm-pending] {opacity:1!important} .swarm-skip{display:none} }
@media print { [data-swarm-layer] { display:none } }
`;

function overlay(kind) {
  const root=document.createElement('div');
  root.setAttribute('aria-hidden','true');
  root.setAttribute('inert','');
  root.dataset.swarmLayer=kind;
  document.body.append(root);
  return root;
}
function pointer(layer,color) {
  const node=add(layer,'rv-pointer');
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  const path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','-3 -3 32 32');
  path.setAttribute('d','M0 0L7 23Q8 26 9.5 23L13.4 13.4 23 9.5Q26 8 23 7Z');
  path.setAttribute('fill',color);
  path.setAttribute('stroke','white');
  path.setAttribute('stroke-width','2');
  path.setAttribute('stroke-linejoin','round');
  svg.append(path);
  node.append(svg);
  return node;
}
function place(node,x,y,angle,scale,opacity) {
  node.style.opacity=opacity;
  node.style.transform=move(x,y)+' rotate('+angle+'rad) scale('+scale+')';
}

// A pointer builds each section as it enters the viewport. No job is dropped
// when a large screen shows multiple rows in the same intersection callback.
const targets='[data-build], .project-filters, .project-more, .certs>h3, footer.wrap'
const atTop=()=>Math.abs(scrollY)<2 && Math.abs(scrollX)<2
const deepLink=()=>location.hash&&!['#top','#hero'].includes(location.hash)
const blocked=()=>document.querySelector('dialog[open],[aria-modal=true],.modal-open,nav.open,[data-dragging]:not([data-dragging=false])')

function geometry(run,star){
  run.width=innerWidth
  run.height=innerHeight
  if(run.mini){
    const rect=star.getBoundingClientRect()
    run.x=rect.left+rect.width/2
    run.y=rect.top+rect.height/2
    run.small=innerWidth<710
    run.root.replaceChildren()
    run.tracks=colors.slice(0,3).map((color,index)=>({index,color,angle:index*tau/3}))
  }else{
    prepare(run)
    run.grid=add(run.root,'rv-grid')
    run.root.prepend(run.grid)
    const title=document.querySelector('.hero h1').getBoundingClientRect()
    run.anchor=title
    run.left=add(run.root,'rv-ruler')
    run.top=add(run.root,'rv-ruler across')
  }
  for(const actor of run.tracks)actor.pointer=pointer(run.root,actor.color)
  run.dirty=false
}
function render(run,now,mouse){
  // Keep a delayed paint from skipping a large part of a stroke.
  const dt=run.last===undefined?0:Math.min(34,Math.max(0,now-run.last))
  run.last=now
  run.elapsed+=dt
  const ms=run.elapsed
  if(!run.mini){
    const f=1-Math.exp(-dt/110)
    run.mx=mix(run.mx,mouse?.x??run.x,f)
    run.my=mix(run.my,mouse?.y??run.y,f)
    run.grid.style.opacity=.72*(1-ease(ms,370,1800))
    run.left.style.opacity=run.top.style.opacity=ease(ms,300,730)*(1-ease(ms,1740,2360))
    if(ms>4180&&!run.skip.matches(':focus'))run.skip.hidden=true
  }
  for(const actor of run.tracks){
    const {angle,index,pointer:node}=actor
    if(run.mini){
      const p=clamp((ms-index*33)/1490)
      const a=angle+ease(p,0,1)*4.2
      const r=(run.small?21:39)*Math.sin(p*Math.PI)
      place(node,run.x+r*Math.cos(a),run.y+r*Math.sin(a),Math.sin(a)*.33,run.small ? .5 : .69,ease(p,0,.16)*(1-ease(p,.68,1)))
    }else{
      const [x,y]=position(run,actor,ms)
      const active=actor.jobs.some(job=>ms>=job.begin&&ms<=job.end)
      const target=active?-.07:Math.sin(angle+ms/360)*.26
      actor.tilt=mix(actor.tilt??target,target,1-Math.exp(-dt/82))
      const enter=ease(ms+65,index*16,index*16+175)
      const exit=ease(ms,4780+index*16,5140+index*10)
      const scale=(run.small ? .76 : 1.02)*(.73+.27*enter)*(1-exit*.45)
      place(node,x,y,actor.tilt,scale,enter*(1-exit))
    }
  }
  return ms>=(run.mini?1640:5230)
}

export default function startSwarm(){
  const hero=document.querySelector('.hero')
  const button=document.querySelector('[data-play-swarm]')
  const label=button?.querySelector('[data-swarm-label]')
  const star=hero?.querySelector('.aster')
  if(!hero||!star||!label)return
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const sheet=document.createElement('style')
  sheet.textContent=css
  document.head.append(sheet)
  const oldLabel=label.textContent
  const oldWidth=label.style.width
  const oldPressed=button.getAttribute('aria-pressed')
  const off=[]
  const jobs=new Map()
  const seen=new WeakSet()
  const waiting=new Set()
  let disposed=false,quiet=false,mouse,show,idle,raf,sectionLayer,failsafe
  let io,changes
  function on(host,name,fn){
    const opts={capture:true,passive:true}
    host.addEventListener(name,fn,opts)
    off.push(()=>host.removeEventListener(name,fn,opts))
  }
  function state(playing){
    hero.classList.toggle('swarming',playing)
    document.documentElement.toggleAttribute('data-assembling',playing)
    label.style.width=playing?label.getBoundingClientRect().width+'px':oldWidth
    button.setAttribute('aria-pressed',String(playing))
    label.textContent=playing?'Skip intro':reduced.matches?'Play swarm':'Replay swarm'
  }
  function scheduleIdle(){
    clearTimeout(idle)
    if(disposed||show||quiet||reduced.matches||!atTop()||document.hidden)return
    idle=setTimeout(()=>{
      if(atTop()&&!blocked()&&!document.hidden&&!reduced.matches)play(true)
    },12500)
  }
  function stop(){
    clearTimeout(failsafe)
    if(show){
      release(show)
      show.root.remove()
      show.skip?.remove()
      if(!show.mini)state(false)
      show=null
    }
    scheduleIdle()
  }
  function queue(){
    if(!disposed&&!raf&&!document.hidden&&(show||jobs.size))raf=requestAnimationFrame(frame)
  }
  function watchdog(){
    clearTimeout(failsafe)
    if(show&&!document.hidden)failsafe=setTimeout(()=>{stop();finishAll()},7800)
  }
  function play(mini=false){
    if(disposed||blocked())return
    stop()
    clearTimeout(idle)
    if(!mini)state(true)
    const run=show={mini,root:overlay(mini?'idle':'full'),elapsed:0}
    if(!mini){
      const skip=run.skip=document.createElement('button')
      skip.type='button'
      skip.className='swarm-skip'
      skip.textContent='Skip intro ↗'
      skip.onclick=()=>{quiet=true;stop()}
      document.body.append(skip)
    }
    try{
      geometry(run,star)
      run.mx=run.x;run.my=run.y
      render(run,performance.now(),mouse)
      // Keep the first frame at time zero even after a slow image decode.
      run.last=undefined
      watchdog()
      queue()
    }catch(error){
      stop()
      console.warn('Unable to start cursor animation',error)
    }
  }
  function ready(el){
    waiting.delete(el)
    el.removeAttribute('data-swarm-pending')
    io?.unobserve(el)
    seen.add(el)
  }
  function finish(el){
    ready(el)
    const job=jobs.get(el)
    if(!job)return
    job.pointer.remove()
    job.line.remove()
    el.style.clipPath=job.original
    jobs.delete(el)
    if(!jobs.size){sectionLayer?.remove();sectionLayer=null}
  }
  function finishAll(){for(const el of jobs.keys())finish(el)}
  function revealAll(){
    finishAll()
    for(const el of waiting)ready(el)
  }
  function build(el){
    if(reduced.matches||!el.isConnected||el.matches(':focus-within')){ready(el);return}
    if(!sectionLayer)sectionLayer=overlay('build')
    const color=colors[(jobs.size+2*Number(el.matches('.project')))%colors.length]
    const line=add(sectionLayer,'rv-line')
    line.style.color=color
    line.style.width='1px'
    jobs.set(el,{el,original:el.style.clipPath,pointer:pointer(sectionLayer,color),line,
      delay:Math.min(240,jobs.size*68),start:null})
    io.unobserve(el)
    queue()
  }
  function scrollDraw(t,rect,now){
    if(!rect.height||rect.bottom<1||rect.top>innerHeight||!t.el.isConnected){
      finish(t.el);return
    }
    if(show&&!show.mini&&show.elapsed<3420)return
    if(t.start===null)t.start=now+t.delay
    const elapsed=now-t.start
    if(elapsed<0)return
    if(elapsed>=870){finish(t.el);return}
    const p=ease(elapsed,48,720)
    const alpha=ease(elapsed,0,95)*(1-ease(elapsed,650,855))
    const w=rect.width*p,h=rect.height*(1-(1-p)**2)
    const x=rect.left+w
    const y=rect.top+Math.min(h,rect.height*.78,145)
    const tail=Math.min(85,w)
    t.line.style.transform=move(x-tail,y)+' scaleX('+tail+')'
    t.line.style.opacity=alpha
    place(t.pointer,x,y,-.14+.24*p,innerWidth<710 ? .63 : .82,alpha)
    t.el.style.clipPath='inset(-8px '+(100-p*102)+'% -8px -8px)'
    if(waiting.has(t.el))ready(t.el)
    if(p===1)t.el.style.clipPath=t.original
  }
  function frame(now){
    raf=0
    if(disposed||document.hidden)return
    if(blocked()){stop();finishAll();return}
    try{
      const view=Array.from(jobs.values(),job=>[job,job.el.getBoundingClientRect()])
      if(show){
        if(show.dirty)geometry(show,star)
        if(render(show,now,mouse))stop()
      }
      for(const [job,rect] of view)scrollDraw(job,rect,now)
      queue()
    }catch(error){
      stop();revealAll()
      console.warn('Cursor animation interrupted',error)
    }
  }
  function observe(node){
    if(!io||node.nodeType!==1||node.closest('[data-swarm-layer]')||reduced.matches)return
    const all=[...node.querySelectorAll(targets)]
    if(node.matches(targets))all.push(node)
    for(const el of all){
      if(seen.has(el)||waiting.has(el))continue
      waiting.add(el)
      el.setAttribute('data-swarm-pending','')
      io.observe(el)
    }
  }
  if('IntersectionObserver' in window){
    io=new IntersectionObserver(entries=>{
      if(disposed)return
      for(const {target,isIntersecting} of entries){
        if(isIntersecting&&waiting.has(target)&&!jobs.has(target))build(target)
      }
    },{threshold:0})
    changes=new MutationObserver(list=>{
      for(const el of waiting)if(!el.isConnected){io.unobserve(el);waiting.delete(el)}
      for(const mutation of list)mutation.addedNodes.forEach(observe)
    })
    changes.observe(document.querySelector('main')||document.body,{childList:true,subtree:true})
  }

  function interrupt(event){
    if(event.type==='scroll'&&atTop()&&!deepLink())return
    if(event.key==='Escape')quiet=true
    if(event.type!=='scroll'&&event.type!=='wheel')finishAll()
    stop()
  }
  function resize(){
    if(show&&(show.width!==innerWidth||show.height!==innerHeight))show.dirty=true
    else scheduleIdle()
  }
  function visibility(){
    if(raf)cancelAnimationFrame(raf)
    raf=0
    clearTimeout(idle)
    if(show)show.last=undefined
    watchdog()
    if(document.hidden)return
    resize();queue()
  }
  on(document,'visibilitychange',visibility)
  on(window,'pageshow',event=>{if(event.persisted)visibility()})
  on(window,'resize',resize)
  on(window,'pointermove',event=>{
    if(event.pointerType!=='touch')mouse={x:event.clientX,y:event.clientY}
  })
  for(const name of ['scroll','wheel','hashchange','pagehide'])on(window,name,interrupt)
  for(const name of ['pointerdown','click','keydown'])on(window,name,event=>{
    if(show?.skip?.contains(event.target))return
    if(button.contains(event.target)&&(name!=='keydown'||[' ','Enter'].includes(event.key)))return
    interrupt(event)
  })
  on(document,'focusin',event=>{
    const el=event.target.closest?.(targets)
    if(el)finish(el)
  })
  on(button,'click',()=>{
    if(show&&!show.mini){quiet=true;stop()}
    else{
      quiet=false
      if(!atTop())window.scrollTo({top:0,behavior:'instant'})
      play()
    }
  })
  if(reduced.addEventListener)on(reduced,'change',()=>{
    stop();revealAll();state(false)
  })
  on(window,'beforeprint',()=>{stop();revealAll()})

  // Called in React's layout phase. Hide and measure synchronously, before
  // the browser paints the page. Font completion only corrects the geometry.
  state(false)
  if(!reduced.matches){
    observe(document.body)
    if(atTop()&&!deepLink())play()
    // Only remeasure when a web font changes the layout. Never rebuild
    // a visible swarm just because an unrelated image finished loading.
    Promise.resolve(document.fonts?.ready).then(()=>{
      if(disposed||!show||show.mini)return
      const changed=show.tasks.some(t=>
        t.rows && Math.abs(t.el.getBoundingClientRect().width-t.w)>1
      )
      if(changed)show.dirty=true
    })
  }

  return ()=>{
    disposed=true
    cancelAnimationFrame(raf)
    clearTimeout(idle)
    for(const remove of off)remove()
    changes?.disconnect()
    io?.disconnect()
    stop();revealAll()
    label.textContent=oldLabel
    label.style.width=oldWidth
    if(oldPressed===null)button.removeAttribute('aria-pressed')
    else button.setAttribute('aria-pressed',oldPressed)
    sheet.remove()
  }
}

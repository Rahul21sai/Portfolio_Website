// Original vector choreography inspired by Dhvanil Patel's swarm-cursors.
const colors = ['#ff6a2c','#b691ff','#57a6ff','#41d5b4','#6699ff','#ff8d57','#a282ff','#ff6231'];
const clamp = n => Math.max(0,Math.min(1,n));
const mix = (a,b,t) => a + (b-a)*t;
const ease = (time,start,end) => {
  const p=clamp((time-start)/(end-start));
  return p*p*(3-2*p);
};
const move = (x,y) => 'translate3d('+x+'px,'+y+'px,0)';
const tau = Math.PI*2;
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
  filter:drop-shadow(0 2px 3px #100b0970);
}
[data-swarm-layer] .rv-selection {
  opacity:0;border:1.5px solid currentColor;
  background:color-mix(in srgb,currentColor 6%,transparent);
}
[data-swarm-layer] .rv-knob {
  width:6px;height:6px;background:#fff;transform:translate(-50%,-50%);
  border:1.5px solid currentColor;
}
[data-swarm-layer] .rv-dim {
  border-radius:4px;white-space:nowrap;transform:translateX(-50%);
  font:600 11px/1.2 geist-mono,ui-monospace,monospace;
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
@media print { [data-swarm-layer] { display:none } }
`;

function add(container,name) {
  const node=document.createElement('span');
  node.className=name;
  container.append(node);
  return node;
}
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

// Live masks keep links, screen-reader content and keyboard focus intact.
// The faint trailing edge previews the layout even on a slow first frame.
const maskKey = typeof document!=='undefined' && 'maskImage' in document.documentElement.style
  ? 'maskImage' : 'webkitMaskImage';
function wipe(task,p) {
  if (task.original===undefined) task.original=task.el.style[maskKey]||'';
  if (p>=1) {
    if (!task.done) task.el.style[maskKey]=task.original;
    task.done=true;
    return;
  }
  const edge=(p*116-8).toFixed(2);
  task.el.style[maskKey]='linear-gradient(90deg,#000 '+edge+'%,rgba(0,0,0,'+
    task.ghost+') '+(+edge+8)+'%)';
}
function bounds(el) {
  const r=el.getBoundingClientRect();
  if (!r.width || !r.height || r.bottom<=0 || r.top>=innerHeight || r.right<=0 || r.left>=innerWidth) return;
  const card=el.dataset.swarm==='image';
  const title=!!el.closest('h1');
  let rotation=0;
  if(card) {
    for(let n=el; n && !n.matches('.hero'); n=n.parentElement){
      const transform=getComputedStyle(n).transform;
      if(transform==='none')continue;
      const xy=transform.slice(transform.indexOf('(')+1,-1).split(',').map(Number);
      rotation+=Math.atan2(xy[1],xy[0])||0;
    }
  }
  const w=(card?el.offsetWidth:r.width)+(card?10:title?4:8);
  const h=(card?el.offsetHeight:r.height)+(card?10:title?-3:6);
  const c=Math.cos(rotation),s=Math.sin(rotation);
  return {el,card,title,rotation,w,h,c,s,x:r.x+(r.width-w*c+h*s)/2,y:r.y+(r.height-h*c-w*s)/2};
}
function guide(t,layer) {
  const border=t.box=add(layer,'rv-selection');
  border.style.color=t.color;
  border.style.transform=move(t.x,t.y)+' rotate('+t.rotation+'rad)';
  if(t.card || t.title || t.el.dataset.swarm==='text'){
    for (const x of [0,100]) for (const y of [0,100]){
      const k=add(border,'rv-knob');
      k.style.left=x+'%';k.style.top=y+'%';
    }
  }
  if ((t.role===0 && t.h>=92) || (t.card && t.y+t.h+34<innerHeight)){
    t.label=add(border,t.card?'rv-dim below':'rv-dim');
    t.label.style.background=t.color;
  }
}
const timeline = [
  [650,780],[940,1020],[770,1150],[1450,930],
  [490,580],[1790,590],[1270,640],[380,850],
];

export default function startSwarm() {
  const hero=document.querySelector('.hero');
  const button=document.querySelector('[data-play-swarm]');
  const label=button?.querySelector('[data-swarm-label]');
  const star=hero?.querySelector('.aster');
  if(!hero||!star||!label)return ()=>{};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const sheet=document.createElement('style');
  sheet.textContent=css;
  document.head.append(sheet);
  const oldLabel=label.textContent;
  const oldWidth=label.style.width;
  const oldPressed=button.getAttribute('aria-pressed');
  const off=[];
  const jobs=new Map();
  const seen=new WeakSet();
  let disposed=false, pending=true, quiet=false, mouse, show, idle, raf, readyFrame, fontTimer, sectionLayer;
  const atTop=()=>Math.abs(scrollY)<2 && Math.abs(scrollX)<2;
  const blocked=()=>document.querySelector('dialog[open],[aria-modal=true],.modal-open,nav.open,[data-dragging]:not([data-dragging=false])');
  function on(host,name,fn){
    const opts={capture:true,passive:true};
    host.addEventListener(name,fn,opts);
    off.push(()=>host.removeEventListener(name,fn,opts));
  }
  function state(playing){
    hero.classList.toggle('swarming',playing);
    label.style.width=playing?label.getBoundingClientRect().width+'px':oldWidth;
    button.setAttribute('aria-pressed',String(playing));
    label.textContent=playing?'Skip intro':reduced.matches?'Play swarm':'Replay swarm';
  }
  function scheduleIdle(){
    clearTimeout(idle);
    if(disposed || pending || show || quiet || reduced.matches || !atTop() || document.hidden)return;
    idle=setTimeout(()=>{
      if(atTop()&&!blocked()&&!document.hidden&&!reduced.matches)play(true);
    },12500);
  }
  function stop(){
    if(show){
      for(const t of show.tasks) if(t.el)wipe(t,1);
      show.root.remove();
      if(!show.mini)state(false);
      show=null;
    }
    scheduleIdle();
  }
  function geometry(run){
    for(const t of run.tasks)if(t.el)wipe(t,1);
    run.root.replaceChildren();
    const rect=star.getBoundingClientRect();
    run.small=innerWidth<710;
    run.x=rect.left+rect.width/2;
    run.y=rect.top+rect.height/2;
    let boxes=0,names=0;
    const bar=document.querySelector('header .bar, header.bar');
    const nodes=[...hero.querySelectorAll('[data-swarm]'),bar].filter(Boolean);
    const tasks=run.tasks=run.mini?[{},{},{}]:nodes.map(bounds).filter(Boolean);
    tasks.forEach((t,i)=>{
      const role=run.mini?i:t.el===bar?7:t.title?(names++%2):t.card?2:t.el.dataset.swarm==='text'?3:4+(boxes++%3);
      t.role=role;
      t.color=colors[role];
      t.angle=i*tau/tasks.length;
      t.delay=(i%5)*32;
      if(run.mini)return;
      const [begin,duration]=timeline[role]||timeline[5];
      t.begin=begin;t.end=begin+duration;
      t.ghost=t.title ? .2:t.card ? .31:t.el===bar ? .6:.39;
      guide(t,run.root);
    });
    for(const t of tasks)t.pointer=pointer(run.root,t.color);
    run.dirty=false;
  }
  function draw(run,t,ms){
    const time=ms-t.delay;
    const out=ease(time,0,280);
    const small=run.small;
    if(run.mini){
      const p=clamp(time/1490);
      const a=t.angle+ease(p,0,1)*4.2;
      const r=(small?21:39)*Math.sin(p*Math.PI);
      place(t.pointer,run.x+r*Math.cos(a),run.y+r*Math.sin(a),Math.sin(a)*.33,small ? .5:.69,out*(1-ease(p,.68,1)));
      return;
    }
    const fly=ease(ms,t.delay+160,t.begin);
    const drag=ease(ms,t.begin,t.end);
    const gather=ease(ms,2770+t.delay,3770+t.delay);
    const scatter=ease(ms,4050+t.delay,4600+t.delay);
    const w=t.w*drag,h=t.h*drag*(2-drag);
    const alpha=ease(drag,0,.06)*(1-ease(ms,t.end+180,t.end+650));
    wipe(t,drag);
    t.box.style.opacity=alpha;
    if(alpha>0){
      t.box.style.width=w+'px';t.box.style.height=h+'px';
      if(t.label){
        t.label.style.opacity=ease(w,66,115);
        t.label.textContent=Math.max(0,Math.round(w-(t.card?10:4)))+' × '+Math.round(h+(t.card?-10:3));
      }
    }
    const a=t.angle+.74*out;
    const r=out*(small?31:56);
    const arc=Math.sin(fly*Math.PI)*(small?32:78);
    const rest=7*Math.sin((ms-t.end)/290)*ease(ms,t.end,t.end+480);
    const x=mix(run.x+Math.cos(a)*r,t.x+w*t.c-h*t.s,fly)+arc*Math.sin(a)+rest;
    const y=mix(run.y+Math.sin(a)*r,t.y+h*t.c+w*t.s,fly)+arc*Math.cos(a)+rest*.62;
    const spin=t.angle+3.8*ease(ms,2750,4870);
    const radius=(small?25:41)+Math.sin(gather*Math.PI)*(small?36:66)+scatter*(small?158:330);
    place(t.pointer,mix(x,run.mx+Math.cos(spin)*radius,gather),mix(y,run.my+Math.sin(spin)*radius,gather),
      Math.sin(t.angle+ms/490)*.25*(1-fly+gather),
      (small ? .72:1)*(.6+.4*out)*(1-.45*scatter),out*(1-scatter));
  }
  function queue(){
    if(!disposed && !raf && !document.hidden && (show||jobs.size))raf=requestAnimationFrame(frame);
  }
  function play(mini=false){
    if(disposed || blocked())return;
    stop();
    clearTimeout(idle);
    if(!mini)state(true);
    show={mini,root:overlay(mini?'idle':'full'),tasks:[],elapsed:0};
    geometry(show);
    show.mx=show.x;show.my=show.y;
    queue();
  }

  // Use a single viewport overlay, including while scrolling. Only measure
  // active items, and limit simultaneous construction to three pointers.
  function finish(el){
    const job=jobs.get(el);
    if(!job)return;
    wipe(job,1);
    job.pointer.remove();
    job.line.remove();
    jobs.delete(el);
    if(!jobs.size){sectionLayer.remove();sectionLayer=null;}
  }
  function finishAll(){for(const el of jobs.keys())finish(el);}
  function build(el){
    if(reduced.matches||document.hidden||jobs.size>=3||blocked()||!el.isConnected||el.matches(':focus-within'))return;
    if(!sectionLayer)sectionLayer=overlay('build');
    const color=colors[(jobs.size+2*Number(el.matches('.project')))%colors.length];
    const line=add(sectionLayer,'rv-line');
    line.style.color=color;
    jobs.set(el,{el,ghost:.48,pointer:pointer(sectionLayer,color),line,start:performance.now()+jobs.size*76});
    queue();
  }
  function scrollDraw(t,rect,now){
    const elapsed=now-t.start;
    if(!rect.height||rect.bottom<1||rect.top>innerHeight||elapsed>=820||!t.el.isConnected){
      finish(t.el);return;
    }
    const p=ease(elapsed,40,620);
    const alpha=ease(elapsed,0,100)*(1-ease(elapsed,540,820));
    const x=rect.left+rect.width*p;
    const y=rect.top+Math.min(rect.height*.57,88)-14*Math.sin(Math.PI*p);
    const tail=Math.min(85,rect.width*p);
    t.line.style.transform=move(x-tail,y)+' scaleX('+tail+')';
    t.line.style.width='1px';
    t.line.style.opacity=alpha;
    place(t.pointer,x,y,-.17+.32*p,(innerWidth<710 ? .58:.74),alpha);
    wipe(t,p);
  }
  function frame(now){
    raf=0;
    if(disposed||document.hidden)return;
    if(blocked()){stop();finishAll();return;}
    try {
      const view=Array.from(jobs.values(),job=>[job,job.el.getBoundingClientRect()]);
      if(show){
        if(show.dirty)geometry(show);
        const delta=show.last==null?0:Math.max(0,now-show.last);
        show.last=now;show.elapsed+=delta;
        const f=1-Math.exp(-delta/81);
        show.mx=mix(show.mx,mouse?.x??show.x,f);
        show.my=mix(show.my,mouse?.y??show.y,f);
        if(show.elapsed>(show.mini?1640:4800))stop();
        else for(const t of show.tasks)draw(show,t,show.elapsed);
      }
      for(const [job,rect] of view)scrollDraw(job,rect,now);
      queue();
    } catch {
      // Decorative animation must never block the underlying portfolio.
      stop();finishAll();
    }
  }
  const io='IntersectionObserver' in window?new IntersectionObserver(entries=>{
    if(disposed)return;
    for(const entry of entries)if(entry.isIntersecting){
      io.unobserve(entry.target);
      if(!seen.has(entry.target)){seen.add(entry.target);build(entry.target);}
    }
  },{rootMargin:'0px 0px -18px 0px',threshold:.015}):null;
  function observe(node){
    if(!io||node.nodeType!==1||node.closest('[data-swarm-layer]'))return;
    if(node.matches('[data-build]')&&!seen.has(node))io.observe(node);
    node.querySelectorAll('[data-build]').forEach(el=>{if(!seen.has(el))io.observe(el);});
  }
  observe(document.body);
  const changes=new MutationObserver(list=>{
    for(const mutation of list)mutation.addedNodes.forEach(observe);
  });
  changes.observe(document.querySelector('main')||document.body,{childList:true,subtree:true});

  function auto(){
    if(disposed || !pending || document.hidden || innerWidth<2 || innerHeight<2)return;
    pending=false;
    if(!reduced.matches && atTop() && (!location.hash||location.hash==='#top'||location.hash==='#hero'))play();
  }
  function interrupt(event){
    if(event.type==='scroll' && pending && atTop())return;
    pending=false;
    if(event.key==='Escape')quiet=true;
    if(event.type!=='scroll'&&event.type!=='wheel')finishAll();
    stop();
  }
  function resize(){
    if(show)show.dirty=true;
    else if(pending)auto();
    else scheduleIdle();
  }
  function visibility(){
    if(raf)cancelAnimationFrame(raf);
    raf=0;
    clearTimeout(idle);
    if(show)show.last=null;
    if(document.hidden){finishAll();return;}
    resize();queue();
  }
  on(document,'visibilitychange',visibility);
  on(window,'pageshow',visibility);
  on(window,'resize',resize);
  on(window,'pointermove',event=>{
    if(event.pointerType!=='touch')mouse={x:event.clientX,y:event.clientY};
  });
  for(const name of ['scroll','wheel','hashchange','pagehide'])on(window,name,interrupt);
  for(const name of ['pointerdown','click','keydown'])on(window,name,event=>{
    if(button.contains(event.target) && (name!=='keydown'||[' ','Enter'].includes(event.key)))return;
    interrupt(event);
  });
  on(document,'focusin',finishAll);
  on(button,'click',()=>{
    pending=false;
    if(show&&!show.mini){quiet=true;stop();}
    else {quiet=false;play();}
  });
  if(reduced.addEventListener)on(reduced,'change',()=>{
    pending=false;stop();finishAll();state(false);
  });
  state(false);
  fontTimer=setTimeout(auto,620);
  Promise.resolve(document.fonts?.ready).then(()=>{
    if(disposed)return;
    if(show)show.dirty=true;
    readyFrame=requestAnimationFrame(auto);
  });

  return ()=>{
    disposed=true;
    cancelAnimationFrame(readyFrame);
    cancelAnimationFrame(raf);
    clearTimeout(fontTimer);
    clearTimeout(idle);
    for(const remove of off)remove();
    changes.disconnect();
    io?.disconnect();
    stop();finishAll();
    label.textContent=oldLabel;
    label.style.width=oldWidth;
    if(oldPressed===null)button.removeAttribute('aria-pressed');
    else button.setAttribute('aria-pressed',oldPressed);
    sheet.remove();
  };
}

// Every track is one physical cursor. Adjacent jobs share the pointer.
// Times are in milliseconds from the first painted frame.
const tracks = [
  [
    ['.mast','rule',350,1000],
    ['.controls','box',1120,1570],
    ['.footline','line',2640,3370]
  ],[
    ['.mast .rv','box',510,910],
    ['.hero .greeting','type',1240,1770],
    ['.hero .job','type',2220,2930],
    ['.city','type',3420,3900]
  ],[
    ['.film','art',480,1850],
    ['.hero .pitch','type',2350,3560]
  ],[
    ['.mast nav','row',720,1410],
    ['.hero .strap','strap',1640,2040],
    ['.hero .clasp','box',2080,2420],
    ['.hero .cue','pen',3110,3660]
  ],[
    ['.hero h1>span:first-child','type',860,1610],
    ['.hero .badgeframe','card',1960,2670],
    ['.hero .badge-name','row',2780,3150],
    ['.hero .badge-job','row',3200,3470]
  ],[
    ['.hero h1>span:last-child','type',1190,2160],
    ['.hero .actions .solid','box',2810,3320]
  ],[
    ['.hero .photo','card',2510,3160],
    ['.hero .sticker','stamp',3190,3470],
    ['.footline .social','row',3560,3970]
  ],[
    ['.hero .barcode','row',2740,3150],
    ['.hero .year','box',3200,3440],
    ['.hero .actions .swarm','box',3600,4010]
  ]
]

export const clamp=n=>Math.max(0,Math.min(1,n))
export const mix=(a,b,t)=>a+(b-a)*t
export const ease=(time,start,end)=>{
  const p=clamp((time-start)/(end-start))
  return p*p*(3-2*p)
}
export const move=(x,y)=>'translate3d('+x+'px,'+y+'px,0)'
export const tau=2*Math.PI
export const colors=['#ff6728','#ad85ff','#54b2ff','#38d6ac','#ff9b46','#8791ff','#ff6594','#ffd358']

export function add(root,name){
  const el=document.createElement('span')
  el.className=name
  root.append(el)
  return el
}

// Use actual glyph bounds. No string replacements or layout shifts while typing.
function characters(el,rect){
  const positions=[]
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
  const range=document.createRange()
  let node
  while((node=walker.nextNode())){
    if(node.parentElement.closest('svg'))continue
    for(let i=0;i<node.length;i++){
      range.setStart(node,i)
      range.setEnd(node,i+1)
      const a=range.getBoundingClientRect()
      if(!a.width)continue
      positions.push({x:a.right-rect.left,y:a.top-rect.top,h:a.height})
    }
  }
  if(!positions.length)return []
  const star=el.querySelector('.aster')
  if(star)positions.push({...positions.at(-1),x:rect.width})
  return positions
}

function measure(el,kind,begin,end){
  const rect=el.getBoundingClientRect()
  if(!rect.width||!rect.height)return null
  // SVG decals use their screen-space center and have no offsetWidth.
  const angle=kind!=='stamp'&&el.closest('.hang')?new DOMMatrix(getComputedStyle(el.closest('.hang')).transform):null
  const rotation=angle?Math.atan2(angle.b,angle.a):0
  const c=Math.cos(rotation), s=Math.sin(rotation)
  const w=rotation?el.offsetWidth:rect.width,h=rotation?el.offsetHeight:rect.height
  const x=rect.x+(rect.width-w*c+h*s)/2,y=rect.y+(rect.height-h*c-w*s)/2
  const chars=kind==='type'?characters(el,rect):[]
  const strapTop=kind==='strap'?Math.max(0,(-y-w*s/2)/c):0
  const at=(u,v)=>[x+c*u-s*v,y+s*u+c*v]
  const task={el,kind,begin,end,at,rotation,w,h,chars,strapTop,old:el.style.clipPath}
  task.from=kind==='art'?at(w,0):kind==='strap'?at(w/2,strapTop):
    kind==='rule'?at(0,h):kind==='stamp'?at(w/2,h/2):
    kind==='type'||kind==='row'?at(0,h/2):at(0,0)
  task.to=kind==='art'?at(0,h):kind==='strap'?at(w/2,h):
    kind==='line'?at(w,0):kind==='stamp'?at(w/2,h/2):
    kind==='type'||kind==='row'||kind==='pen'?at(w,h/2):at(w,h)
  return task
}

function guide(t,layer,color){
  const {kind}=t
  if(kind==='type'){
    t.caret=add(layer,'rv-caret')
    t.caret.style.background=color
  }
  if(!['art','box','card','type','row'].includes(kind))return
  if(kind==='type'&&!t.el.closest('h1'))return
  const border=t.box=add(layer,'rv-selection')
  border.style.color=color
  border.style.transform=move(...t.at(0,0))+' rotate('+t.rotation+'rad)'
  for(const x of [0,100])for(const y of [0,100]){
    const k=add(border,'rv-knob')
    k.style.left=x+'%'; k.style.top=y+'%'
  }
  if(t.el.matches('.badgeframe,h1>span:last-child')){
    t.label=add(border,'rv-dim below')
    t.label.style.background=color
  }
}
const hidden='inset(0 100% 100% 0)'
function clip(t,value){
  if(t.lastClip===value)return
  t.lastClip=value
  t.el.style.clipPath=value
}

export function prepare(run){
  release(run)
  const small=innerWidth<710
  run.x=innerWidth/2
  run.y=innerHeight*.46
  run.small=small
  run.tasks=[]
  run.tracks=tracks.map((list,index)=>{
    const jobs=[]
    for(const [selector,kind,begin,end] of list){
      const el=document.querySelector(selector)
      if(!el)continue
      const task=measure(el,kind,begin,end)
      if(!task)continue
      jobs.push(task)
      run.tasks.push(task)
    }
    return {jobs,index,color:colors[index],angle:tau*index/tracks.length}
  })
  for(const actor of run.tracks)for(const t of actor.jobs){
    guide(t,run.root,actor.color)
    clip(t,hidden)
  }
  run.dirty=false
}
export function release(run){
  for(const t of run.tasks||[])t.el.style.clipPath=t.old
  run.root.replaceChildren()
}

function type(t,progress){
  const {chars,w,h}=t
  const idx=Math.floor(progress*chars.length)
  const a=chars[Math.max(idx-1,0)]
  const x=idx?Math.min(w,a.x+1):0
  const y=Math.max(0,a.y)
  const bottom=Math.min(h,y+a.h)
  // Lines above the caret stay visible, including on a narrow phone.
  const top=Math.max(0,y-1)
  clip(t,'polygon(0 0,100% 0,100% '+top+'px,'+x+'px '+top+'px,'+x+'px '+bottom+'px,0 '+bottom+'px)')
  t.caret.style.height=Math.min(a.h,h)*.88+'px'
  t.caret.style.transform=move(...t.at(x,y+Math.min(a.h,h)*.06))
  t.caret.style.opacity='1'
  return [x,Math.min(h,y+a.h*.84)]
}
function draw(t,ms){
  const {w,h,kind}=t
  const p=ease(ms,t.begin,t.end)
  const linear=clamp((ms-t.begin)/(t.end-t.begin))
  let x=w*p,y=h*p
  if(kind==='type'&&t.chars.length){
    ;[x,y]=type(t,linear)
  }else if(kind==='art'){
    x=w*(1-p);y=h*ease(linear,0,.86)
    clip(t,'inset(0 0 '+(h-y)+'px '+x+'px)')
  }else if(kind==='strap'){
    x=w/2;y=mix(t.strapTop,h,p)
    clip(t,'inset(0 -20% '+(h-y)+'px -20%)')
  }else if(kind==='stamp'){
    x=w/2;y=h/2
    clip(t,'circle('+(p*84)+'% at 50% 50%)')
  }else if(['line','rule','row','pen','type'].includes(kind)){
    y=kind==='line'?0:kind==='rule'?h:h/2
    clip(t,'inset('+(kind==='pen'?'-300%':'-12%')+' '+(100-p*(kind==='pen'?146:100))+'% -15% -5%)')
  }else{
    y=h*(1-(1-p)**1.65)
    clip(t,'inset(0 '+(w-x)+'px '+(h-y)+'px 0)')
  }
  if(t.box){
    const bw=kind==='art'?w-x:x
    const bh=kind==='type'||kind==='row'?h:y
    if(kind==='art')t.box.style.transform=move(...t.at(x,0))
    t.box.style.width=Math.max(0,bw)+'px'
    t.box.style.height=bh+'px'
    t.box.style.opacity=ease(p,0,.06)
    if(t.label){
      t.label.style.opacity=ease(bw,60,118)
      t.label.textContent=Math.round(bw)+' × '+Math.round(bh)
    }
  }
  return t.at(x,y)
}
function finish(t,ms){
  if(!t.done){
    clip(t,t.old)
    if(t.caret)t.caret.style.opacity='0'
    if(t.box){
      t.box.style.width=t.w+'px'
      t.box.style.height=t.h+'px'
      if(t.label)t.label.textContent=Math.round(t.w)+' × '+Math.round(t.h)
    }
    t.done=true
  }
  if(t.box&&!t.faded){
    t.box.style.opacity=1-ease(ms,t.end+70,t.end+330)
    t.faded=ms>t.end+330
  }
}
export function position(run,actor,ms){
  const {angle,index,jobs}=actor
  const start=ms-22*index
  const spin=angle+ease(start,0,560)*1.8
  const radius=(run.small?36:62)*(.45+.55*ease(start,0,285))
  let from=[run.x+Math.cos(spin)*radius,run.y+Math.sin(spin)*radius]
  let freeAt=125+index*18
  // Two pointers pull registration guides into place before taking on
  // the portrait and barcode. The guides follow their tips.
  if(index>=6){
    const vertical=index===6
    const progress=ease(ms,260,vertical?840:1010)
    const endX=vertical?run.anchor.left:run.anchor.right
    const endY=vertical?run.anchor.bottom:run.anchor.top
    const x=mix(from[0],endX,progress)
    const y=mix(from[1],endY,progress)
    if(vertical)run.left.style.left=x+'px'
    else run.top.style.top=y+'px'
    if(progress<1)return [x,y]
    from=[x,y]
    freeAt=1020
  }
  for(const job of jobs){
    if(ms>=job.end){
      finish(job,ms)
      from=job.to
      freeAt=job.end
      continue
    }
    if(ms>=job.begin)return draw(job,ms)
    // Long gaps leave this cursor parked briefly, then arc to the next job.
    const length=job.begin-freeAt
    const travel=ease(ms,Math.max(freeAt,job.begin-720),job.begin)
    const arc=(index%2?1:-1)*Math.sin(travel*Math.PI)*Math.min(length*.09,run.small?31:76)
    return [mix(from[0],job.from[0],travel)+arc,mix(from[1],job.from[1],travel)-Math.abs(arc)*.7]
  }
  const gather=ease(ms,Math.max(3570,freeAt),4270+index*27)
  const theta=angle+ease(ms,3700,4740)*2.72
  const r=(run.small?28:45)*(1-ease(ms,4410,4770))
  return [mix(from[0],run.mx+Math.cos(theta)*r,gather),mix(from[1],run.my+Math.sin(theta)*r,gather)]
}

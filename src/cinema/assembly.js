// Every track is one physical cursor. Adjacent jobs share the pointer.
// Times are in milliseconds from the first painted frame.
const tracks = [
  [
    ['.mast','rule',520,1290],
    ['.controls','box',1480,1950],
    ['.footline','line',2830,3580],
    ['.footline .social','row',3810,4240]
  ],[
    ['.mast .rv','box',620,1030],
    ['.hero .greeting','type',1330,1900],
    ['.hero .job','type',2350,3120],
    ['.city','type',3570,4050]
  ],[
    ['.film','art',630,1890],
    ['.hero .pitch','type',2410,3960]
  ],[
    ['.mast nav','row',780,1400],
    ['.hero .strap','strap',1710,2130],
    ['.hero .clasp','box',2220,2530],
    ['.hero .cue','pen',3100,3670]
  ],[
    ['.hero h1>span:first-child','type',920,1820],
    ['.hero .badgeframe','card',2280,2930],
    ['.hero .badge-name','row',3200,3590],
    ['.hero .badge-job','row',3810,4150]
  ],[
    ['.hero h1>span:last-child','type',1280,2250],
    ['.hero .actions .solid','box',3020,3580]
  ],[
    ['.hero .photo','card',2700,3370],
    ['.hero .sticker','stamp',3510,3830]
  ],[
    ['.hero .barcode','row',2920,3290],
    ['.hero .year','box',3400,3610],
    ['.hero .actions .swarm','box',4130,4510]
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

// Read each text run once. The pointer follows a continuous line and returns
// along a short arc between rows, even when the copy wraps on a phone.
function textLines(el,rect){
  const lines=[]
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
  const range=document.createRange()
  let node
  while((node=walker.nextNode())){
    if(!node.length||node.parentElement.closest('svg'))continue
    range.selectNodeContents(node)
    for(const box of range.getClientRects()){
      if(!box.width||!box.height)continue
      const cy=(box.top+box.bottom)/2-rect.top
      const last=lines.at(-1)
      if(last&&Math.abs(last.cy-cy)<box.height*.5){
        last.w=Math.max(last.w,box.right-rect.left)
      }else lines.push({cy,w:box.right-rect.left})
    }
  }
  if(lines.length<2)return [{top:0,h:rect.height,w:rect.width}]
  const h=rect.height/lines.length
  return lines.map(({w},i)=>({top:i*h,h,w:Math.min(rect.width,w+2)}))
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
  const rows=kind==='type'?textLines(el,rect):null
  const strapTop=kind==='strap'?Math.max(0,(-y-w*s/2)/c):0
  const at=(u,v)=>[x+c*u-s*v,y+s*u+c*v]
  const task={el,kind,begin,end,at,rotation,w,h,rows,strapTop,old:el.style.clipPath}
  task.from=kind==='art'?at(w,0):kind==='strap'?at(w/2,strapTop):
    kind==='rule'?at(0,h):kind==='stamp'?at(w/2,h/2):
    rows?at(0,rows[0].h*.8):kind==='row'||kind==='pen'?at(0,h/2):at(0,0)
  task.to=kind==='art'?at(0,h):kind==='strap'?at(w/2,h):
    kind==='line'?at(w,0):kind==='stamp'?at(w/2,h/2):
    rows?at(rows.at(-1).w,h-rows.at(-1).h*.2):kind==='row'||kind==='pen'?at(w,h/2):at(w,h)
  return task
}

function guide(t,layer,color){
  const {kind}=t
  if(kind==='type'){
    t.caret=add(layer,'rv-caret')
    t.caret.style.background=color
    t.caret.style.height=t.rows[0].h*.82+'px'
  }
  if(!['art','box','card','type','row'].includes(kind))return
  if(kind==='type'&&!t.el.closest('h1'))return
  const border=t.box=add(layer,'rv-selection')
  border.style.color=color
  border.style.width=t.w+'px'
  border.style.height=t.h+'px'
  border.style.transform=move(...t.at(0,0))+' rotate('+t.rotation+'rad)'
  for(const x of [0,100])for(const y of [0,100]){
    const k=add(border,'rv-knob')
    k.style.left=x+'%'; k.style.top=y+'%'
  }
  if(t.el.matches('.badgeframe,h1>span:last-child')){
    t.label=add(border,'rv-dim below')
    t.label.style.background=color
    t.label.textContent=Math.round(t.w)+' × '+Math.round(t.h)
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
  const n=t.rows.length
  const i=Math.min(Math.floor(n*progress),n-1)
  const row=t.rows[i], phase=n*progress-i
  const turn=i<n-1 ? .76 : 1
  const returning=phase>turn
  const forward=ease(phase,0,turn)
  const back=returning?ease(phase,turn,1):0
  const x=row.w*forward*(1-back)
  const y=row.top+row.h*back
  if(n===1){
    clip(t,'inset(-4% '+(100*(1-forward))+'% -4% -2%)')
  }else{
    const top=row.top+'px', bottom=(row.top+row.h)+'px'
    const width=(returning?t.w:x)+'px'
    clip(t,'polygon(0 0,100% 0,100% '+top+','+width+' '+top+','+width+' '+bottom+',0 '+bottom+')')
  }
  t.caret.style.transform=move(...t.at(x,y+row.h*.09))
  t.caret.style.opacity=1-Math.sin(back*Math.PI)
  return [x,y+row.h*(.8-.42*Math.sin(back*Math.PI))]
}

// Fixed-size overlays: scale the selection on its own layer. Keep handles
// and dimension text hidden until the final few percent of each drag.
function selection(t,x,y,p){
  if(!t.box)return
  const sx=t.kind==='art'?1-x/t.w:x/t.w
  const sy=t.rows||t.kind==='row'?1:y/t.h
  const origin=t.at(t.kind==='art'?x:0,0)
  t.box.style.transform=move(...origin)+' rotate('+t.rotation+'rad) scale('+sx+','+sy+')'
  t.box.style.opacity=ease(p,0,.13)
  if(t.label)t.label.style.opacity=ease(p,.82,.99)
}

function draw(t,ms){
  const {w,h,kind}=t
  const p=ease(ms,t.begin,t.end)
  const linear=clamp((ms-t.begin)/(t.end-t.begin))
  let x=w*p,y=h*p
  if(t.rows){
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
  selection(t,x,y,p)
  return t.at(x,y)
}
function finish(t,ms){
  if(!t.done){
    clip(t,t.old)
    if(t.caret)t.caret.style.opacity='0'
    selection(t,t.kind==='art'?0:t.w,t.h,1)
    t.done=true
  }
  if(t.box&&!t.faded){
    t.box.style.opacity=1-ease(ms,t.end+40,t.end+320)
    t.faded=ms>t.end+320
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
    const endY=vertical?run.anchor.bottom+16:run.anchor.top
    const x=mix(from[0],endX,progress)
    const y=mix(from[1],endY,progress)
    if(vertical)run.left.style.transform=move(x,0)
    else run.top.style.transform=move(0,y)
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
    const arc=(index%2?1:-1)*Math.sin(travel*Math.PI)*Math.min(length*.06,run.small?25:56)
    return [mix(from[0],job.from[0],travel)+arc,mix(from[1],job.from[1],travel)-Math.abs(arc)*.7]
  }
  const gather=ease(ms,Math.max(3730,freeAt),4830+index*26)
  const theta=angle+ease(ms,3800,5170)*2.17
  const r=(run.small?28:45)*(1-ease(ms,4650,5200))
  return [mix(from[0],run.mx+Math.cos(theta)*r,gather),mix(from[1],run.my+Math.sin(theta)*r,gather)]
}

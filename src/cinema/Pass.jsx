import React, {useRef, useState, useEffect} from 'react'
import githubQR from './github-qr.svg'
import './Pass.css'

function Sticker() {
  const points = Array.from({length: 168}, (_,i) => {
    const a = 2*Math.PI*i/168, r = 45.3 + 2.3*Math.cos(12*a)
    return [50 + r*Math.sin(a),50 + r*Math.cos(a)].join(',')
  })
  return <svg viewBox="0 0 100 100" className="sticker" aria-hidden="true">
    <polygon points={points.join(' ')} fill="#ff6824" stroke="#fff9ed" strokeWidth="3" strokeLinejoin="round"/>
    <path d="M27 30l9 9m0-9-9 9m36-9 9 9m0-9-9 9M26 55q23 34 48 0" stroke="#201e1c" fill="none" strokeWidth="5" strokeLinecap="round"/>
  </svg>
}

export default function Pass(){
  const [flipped,flip]=useState(false)
  const swing=useRef(null), point=useRef(null), moved=useRef(false), frame=useRef(0)
  const physics=useRef({x:0,v:0,y:0})
  const paint=()=>{
    const {x,y}=physics.current
    const s=swing.current.style
    s.setProperty('--angle',x+'deg')
    s.setProperty('--pull',y+'px')
  }
  function settle(){
    const p=physics.current
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) {
      p.x=p.v=p.y=0
      return paint()
    }
    let last=performance.now()
    function tick(now){
      let d=Math.min((now-last)/1000,.04)
      last=now
      while(d>0) {
        const t=Math.min(d,.008)
        p.v+=(-89*p.x-7.5*p.v)*t
        p.x+=p.v*t
        p.y*=Math.exp(-14*t)
        d-=t
      }
      if(Math.abs(p.v)+Math.abs(p.x)+Math.abs(p.y)<.025){
        p.x=p.v=p.y=0
        return paint()
      }
      paint()
      frame.current=requestAnimationFrame(tick)
    }
    frame.current=requestAnimationFrame(tick)
  }
  useEffect(()=>()=>cancelAnimationFrame(frame.current),[])
  function down(e) {
    if(!e.isPrimary||e.button!==0) return
    cancelAnimationFrame(frame.current)
    moved.current=false
    point.current={id:e.pointerId,x:e.clientX,y:e.clientY,a:physics.current.x,time:e.timeStamp,
      radius:Math.max(130,e.currentTarget.offsetWidth*1.26)}
    physics.current.v=0
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e){
    const start=point.current
    if(!start||e.pointerId!==start.id) return
    const dx=e.clientX-start.x, dy=e.clientY-start.y
    if(!moved.current&&Math.hypot(dx,dy)<5) return
    moved.current=true
    swing.current.dataset.dragging='true'
    const p=physics.current
    const a=Math.max(-27,Math.min(36,start.a-Math.atan2(dx,start.radius)*57.3))
    p.v=Math.max(-85,Math.min(85,(a-p.x)*1000/Math.max(12,e.timeStamp-start.time)))
    p.x=a
    p.y=Math.max(-24,Math.min(38,dy*.45))
    start.time=e.timeStamp
    paint()
  }
  function up(e) {
    if(point.current?.id!==e.pointerId)return
    point.current=null
    delete swing.current.dataset.dragging
    settle()
  }
  return <div className="studio">
    <div className="scene">
      <div className="hang" ref={swing}>
        <div className="strap" aria-hidden="true"><span>RV ✳ AI + SDE ✳ RV</span></div>
        <div className="badgeframe" data-swarm="image">
          <button type="button" className="pass" aria-label="Flip Naga Sai Rahul Vudumula’s developer pass" aria-pressed={flipped}
            aria-description={flipped?'Scan the QR code to visit github.com/Rahul21sai.':'The reverse has a QR code for my GitHub profile.'}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}
            onKeyDown={e=>{if(e.key==='Escape')flip(false)}}
            onClick={e=>{if(!e.detail || !moved.current) flip(v=>!v)}}>
            <span className="face front">
              <span className="badge-top"><span>Dev pass</span>BLR / IN</span>
              <span className="photo"><span>rv.</span>
                <img src="https://avatars.githubusercontent.com/u/110412514?v=4&s=460" alt="" referrerPolicy="no-referrer" fetchpriority="high" draggable="false" onError={e=>{e.currentTarget.hidden=true}}/>
              </span>
              <Sticker/>
              <span className="badge-name">Naga Sai Rahul Vudumula</span>
              <span className="badge-job">AI &amp; software engineering</span>
              <span className="barcode"/><span className="year">’26</span>
            </span>
            <span className="face reverse">
              <span className="badge-top"><span>Scan to explore</span>RV / 26</span>
              <img className="profile-qr" src={githubQR} draggable="false" alt="QR code for github.com/Rahul21sai"/>
              <span className="profile-strip">
                <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.7" aria-hidden="true">
                  <path d="M10 9 3 16l7 7m12-14 7 7-7 7M19 4l-6 24"/>
                </svg>
                <span><strong>GitHub</strong><span>@Rahul21sai</span></span>
              </span>
            </span>
          </button>
        </div>
        <div className="clasp" aria-hidden="true"><i/><b/></div>
      </div>
      <div className="cue" aria-hidden="true">
        <svg viewBox="0 0 102 56" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M4 27C43 55 71 17 52 19C35 21 69 65 97 7M80 12L97 6L99 23"/>
        </svg>
        Drag or flip
      </div>
    </div>
  </div>
}

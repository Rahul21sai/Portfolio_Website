import {preview} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome'})
const url='http://127.0.0.1:4173/'
const errors=[]
try{
 for(const [width,height] of [[1440,900],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:width<700,hasTouch:width<700,reducedMotion:'no-preference',deviceScaleFactor:width<700?1:.65})
  page.setDefaultTimeout(9000)
  page.on('pageerror',err=>errors.push(err.message))
  page.on('console',msg=>{if(msg.type()==='warning')console.log(msg.text().slice(0,100))})
  await page.addInitScript(()=>{
    const state=window.framesQA={seen:[],first:null,total:0}
    function frame(){
      const active=document.querySelector('[data-swarm-layer=full]')
      if(active){
        if(!state.first){
          const selectors=['.mast','.mast .rv','.film','.hero .strap','.hero .clasp','.badgeframe','.photo','.hero .cue','.hero h1>span:first-child','.hero h1>span:last-child','.job','.pitch','.actions .solid','.swarm','.footline']
          state.first=selectors.filter(s=>getComputedStyle(document.querySelector(s)).clipPath==='none')
          state.start=performance.now()
        }
        state.total++
        const n=document.querySelectorAll('[data-swarm-layer=full] .rv-pointer').length
        const t=Math.round(performance.now()-state.start)
        if(state.total%15===1)state.seen.push([t,n,document.querySelector('.film').style.clipPath,document.querySelector('h1>span').style.clipPath,document.querySelector('.photo').style.clipPath])
      }
      if(!state.total||active)requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  })
  await page.goto(url,{waitUntil:'domcontentloaded'})
  await page.addStyleTag({content:'.photo img {visibility:hidden!important}'})
  const layer=page.locator('[data-swarm-layer=full]')
  await layer.waitFor({state:'attached'})
  for(const at of [180,1130,2280,3060,3780]){
    if(width<700&&[180,2280].includes(at))continue
    await page.waitForFunction(t=>window.framesQA.first&&performance.now()-window.framesQA.start>=t,at)
    const b=(await page.screenshot({type:'jpeg',quality:64})).toString('base64')
    for(let i=0;i<b.length;i+=1500)console.log('SHOT:w'+width+'t'+at+' '+b.slice(i,i+1500))
  }
  await layer.waitFor({state:'detached'})
  const result=await page.evaluate(()=>window.framesQA)
  console.log('Opening',width,JSON.stringify(result.first),result.total,result.seen.map(a=>a[1]))
  assert.deepEqual(result.first,[])
  assert(result.seen.every(a=>a[1]===8))
  for(const index of [2,3,4])assert(new Set(result.seen.map(a=>a[index])).size>=3,'No staged reveal at '+index)
  assert.equal(await page.locator('.mast [style*="clip-path"],.hero [style*="clip-path"]').count(),0)
  await page.locator('#theme').click()
  await page.locator('.swarm').click()
  await layer.waitFor({state:'attached'})
  await page.locator('.swarm-skip').click()
  await layer.waitFor({state:'detached'})
  assert.equal(await page.locator('[data-assembling]').count(),0)
  for(const id of ['proof','work','skills','about','recognition','contact']){
    await page.evaluate(id=>document.getElementById(id).scrollIntoView({behavior:'instant'}),id)
    await page.waitForTimeout(1450)
    const missed=await page.evaluate(()=>[...document.querySelectorAll('[data-swarm-pending]')].filter(el=>el.getBoundingClientRect().top<innerHeight-1&&el.getBoundingClientRect().bottom>0).map(el=>el.className))
    assert.deepEqual(missed,[])
  }
  await page.close()
 }
 assert.deepEqual(errors,[])
 console.log('PASS blank first frame, eight cursors, staged background, typography and portrait, skip and scroll queue')
} finally {await browser.close();server.httpServer.close()}

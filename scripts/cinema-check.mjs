import {preview} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {existsSync, readFileSync} from 'node:fs'
import {claudeBadges} from '../src/data/claudeBadges.js'
const port=4173
const server=await preview({preview:{host:'127.0.0.1',port,strictPort:true}})
const base='http://127.0.0.1:'+port+'/'
const endpoint='https://formspree.io/f/xzdyynza'
const executablePath=process.env.BROWSER_PATH||['/usr/bin/google-chrome','/usr/bin/chromium'].find(existsSync)
let browser
const errors=[]
const checkWidth=async page=>{
  const [width,scroll]=await page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth])
  assert(scroll<=width,'Overflow '+scroll+' at '+width)
}
async function check(width,height){
  const touch=width<=768
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:'no-preference',serviceWorkers:'block'})
  page.on('pageerror',e=>{console.log('Page error',e.message);errors.push(e.message)})
  page.setDefaultTimeout(11000)
  await page.route(endpoint,r=>r.abort())
  await page.addInitScript(()=>{
    const samples=window.swarmSamples=[]
    const strokes=window.headingStrokes=new Set()
    const hidden=['.mast','.mast .rv','.controls','.film','.hero .strap','.hero .clasp','.badgeframe','.photo','.hero .cue','.hero h1>span:first-child','.hero h1>span:last-child','.job','.pitch','.actions .solid','.swarm','.footline']
    const sample=()=>{
      const pointer=document.querySelector('[data-swarm-layer=full] .rv-pointer')
      if(document.querySelector('.hero') && window.opening===undefined){
        window.opening={
          visible:hidden.filter(s=>getComputedStyle(document.querySelector(s)).clipPath==='none'),
          arrows:document.querySelectorAll('[data-swarm-layer=full] .rv-pointer').length
        }
      }
      if(pointer&&Number(pointer.style.opacity)>.45){
        strokes.add(document.querySelector('h1>span').style.clipPath)
        const rect=pointer.getBoundingClientRect()
        samples.push([rect.x,rect.y])
      }
      if(performance.now()<10000)requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  await page.goto(base,{waitUntil:'domcontentloaded'})
  const layer=page.locator('[data-swarm-layer=full]')
  await layer.waitFor({state:'attached'})
  await layer.waitFor({state:'detached'})
  const opening=await page.evaluate(()=>window.opening)
  assert.deepEqual(opening,{visible:[],arrows:8},'Finished content flashed before the swarm')
  assert.equal(await page.locator('.mast [style*="clip-path"],.hero [style*="clip-path"]').count(),0)
  const samples=await page.evaluate(()=>window.swarmSamples)
  console.log('Visible swarm frames',width,samples.length)
  assert(samples.some(([x,y])=>Math.hypot(x-samples[0][0],y-samples[0][1])>12),'Cursor did not move')
  // Motion should advance between letters, even with slow paints in CI.
  const steps=await page.evaluate(()=>window.headingStrokes.size)
  assert(steps>16,'The first name reveal moved in discrete steps')
  console.log('Distinct first name reveal frames',width,steps)
  assert.deepEqual(await page.locator('h1 > span').allTextContents(),['Naga Sai Rahul','Vudumula'])
  assert.equal(await page.locator('.badge-name').textContent(),'Naga Sai Rahul Vudumula')
  assert.match(await page.locator('.pitch').textContent(),/building AI solutions/)
  assert.equal(await page.locator('#certifications .credential').count(),3)
  for(const {title,url,expires} of claudeBadges){
    const badge=page.locator('#certifications .credential[href="'+url+'"]')
    assert.equal(await badge.locator('strong').textContent(),title)
    assert.equal(await badge.locator('time').getAttribute('datetime'),expires)
    await badge.locator('img').evaluate(img=>{img.loading='eager';return img.decode()})
  }
  await page.locator('.profile-qr').evaluate(img=>img.decode())
  const pass=page.locator('.pass')
  for(const theme of ['dark','light']){
    if(await page.locator('html').getAttribute('data-theme')!==theme) await page.locator('#theme').click()
    await page.locator('html[data-theme='+theme+']').waitFor()
    await checkWidth(page)
    await page.locator('.film').evaluate(img=>img.decode())
    await page.waitForTimeout(240)
    console.log('Layout',width,theme,await page.evaluate(()=>['h1','.pass','.actions','.photo img'].map(s=>{
      const el=document.querySelector(s), {x,y,width,height}=el.getBoundingClientRect()
      return [s,...[x,y,width,height].map(Math.round),el.naturalWidth].join(' ')
    })))
    const box=await pass.boundingBox()
    assert(box.x>=0&&box.x+box.width<=width,'Pass outside the viewport')
    const x=box.x+box.width*.5, y=box.y+box.height*.45
    if(touch){
      const cdp=await page.context().newCDPSession(page)
      const dispatch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points})
      await dispatch('touchStart',[{x,y}])
      await dispatch('touchMove',[{x:x-53,y:y+3}])
      await page.waitForTimeout(120)
      assert.equal(await page.locator('.hang').getAttribute('data-dragging'),'true')
      await dispatch('touchEnd',[])
      await cdp.detach()
    }else{
      await page.mouse.move(x,y)
      await page.mouse.down()
      await page.mouse.move(x-82,y+16,{steps:9})
      assert.equal(await page.locator('.hang').getAttribute('data-dragging'),'true')
      await page.mouse.up()
    }
    await page.waitForTimeout(1200)
    assert.equal(await pass.getAttribute('aria-pressed'),'false')
    const after=await pass.boundingBox()
    assert(Math.abs(box.x-after.x)<8,'Spring did not return')
    await page.locator('.swarm').click()
    await layer.waitFor({state:'attached'})
    if(touch)await pass.tap()
    else await pass.click()
    await layer.waitFor({state:'detached'})
    assert.equal(await pass.getAttribute('aria-pressed'),'true')
    await page.waitForTimeout(850)
    assert.equal(await pass.evaluate(el=>getComputedStyle(el).transform.startsWith('matrix3d(-1')),true)
    await pass.click()
    await page.waitForTimeout(820)
  }
  await page.locator('.actions .solid').click()
  await page.locator('[data-swarm-layer=build]').waitFor({state:'attached'})
  await page.waitForTimeout(970)
  assert.equal(await page.locator('#work .project').count(),6)
  await page.locator('[data-filter=All]').click()
  assert.equal(await page.locator('.project:visible').count(),24)
  await page.locator('.project img').evaluateAll(els=>Promise.all(els.map(el=>{el.loading='eager';return el.decode()})))
  await page.locator('.project').first().click()
  await page.locator('#panel[open]').waitFor()
  await page.locator('#close').click()
  await page.locator('#panel').waitFor({state:'detached'})
  await page.emulateMedia({reducedMotion:'reduce'})
  for(const id of ['skills','about','recognition','contact']){
    await page.locator('#'+id).scrollIntoViewIfNeeded()
    await checkWidth(page)
  }
  await page.reload({waitUntil:'domcontentloaded'})
  await page.waitForTimeout(810)
  assert.equal(await layer.count(),0,'Unexpected autoplay in reduced motion')
  assert.equal(await page.locator('html').getAttribute('data-theme'),'light')
  if(touch){
    await page.locator('#menu').tap()
    await page.locator('#nav.open a[href="#skills"]').tap()
    await page.locator('#nav.open').waitFor({state:'detached'})
    await page.locator('.controls a[href="#contact"]').tap()
    await page.waitForURL('**/#contact')
  }
  const form=page.locator('#contact-form')
  assert.equal(await form.getAttribute('action'),endpoint)
  const send=form.locator('button[type=submit]')
  await send.click()
  assert.equal(await form.evaluate(f=>f.checkValidity()),false)
  let requests=0
  await page.unroute(endpoint)
  await page.route(endpoint,async route=>{
    requests++
    const req=route.request()
    assert.equal(req.method(),'POST')
    assert.equal(req.postDataJSON().message,'Testing contact submission')
    await new Promise(resolve=>setTimeout(resolve,180))
    await route.fulfill({status:requests===1?422:200,json:{ok:requests>1}})
  })
  for(const [name,value] of Object.entries({name:'QA test',email:'browser@example.org',subject:'Contact check',message:'Testing contact submission'})){
    await form.locator('[name='+name+']').fill(value)
  }
  await form.evaluate(f=>{f.requestSubmit(); f.requestSubmit()})
  await form.locator('#feedback[data-status=error]').waitFor()
  assert.equal(requests,1)
  assert.equal(await form.locator('textarea').inputValue(),'Testing contact submission')
  await send.click()
  await form.locator('#feedback[data-status=success]').waitFor()
  assert.equal(requests,2)
  assert.equal(await form.locator('textarea').inputValue(),'')
  await page.close()
  console.log('PASS motion, navigation, portfolio and form',width,height)
}
try{
  browser=await chromium.launch({executablePath})
  for(const pair of [[390,844],[320,667],[768,1024],[1440,900]])await check(...pair)
  assert.deepEqual(errors,[])
  const pdf=readFileSync('dist/resume.pdf','latin1')
  assert(pdf.startsWith('%PDF-')&&pdf.includes('Vudumula'))
  for(const {title,url} of claudeBadges)assert(pdf.includes(title)&&pdf.includes(url),title)
}finally{
  await browser?.close()
  await new Promise(resolve=>server.httpServer.close(resolve))
}

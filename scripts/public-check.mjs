import {claudeBadges} from '../src/data/claudeBadges.js'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const url='https://portfolio-website-rosy-nu.vercel.app/'
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome'})
try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  await page.route('https://formspree.io/**',route=>route.abort())
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
    const inspect=()=>{
      if(!document.querySelector('.hero'))return requestAnimationFrame(inspect)
      window.firstPaint={
        cursors:document.querySelectorAll('[data-swarm-layer=full] .rv-pointer').length,
        visible:['.film','.mast','.hero .strap','.badgeframe','.hero .photo','.hero h1>span','.pitch','.hero .actions .solid','.footline'].filter(selector=>getComputedStyle(document.querySelector(selector)).clipPath==='none')
      }
    }
    requestAnimationFrame(inspect)
  })
  const response=await page.goto(url,{waitUntil:'domcontentloaded'})
  assert.equal(response.status(),200)
  const layer=page.locator('[data-swarm-layer=full]')
  await layer.waitFor({state:'attached'})
  await layer.waitFor({state:'detached'})
  const first=await page.evaluate(()=>window.firstPaint)
  console.log('Public site on first frame', first)
  assert.deepEqual(first,{cursors:8,visible:[]})
  assert.equal(await page.locator('#contact-form').getAttribute('action'),'https://formspree.io/f/xzdyynza')
  assert.deepEqual(await page.locator('h1 > span').allTextContents(),['Naga Sai Rahul','Vudumula'])
  const person=await page.locator('script[type="application/ld+json"]').evaluate(s=>JSON.parse(s.textContent))
  assert.equal(person.givenName,'Naga Sai Rahul')
  assert.equal(person.familyName,'Vudumula')
  assert.equal(await page.locator('.badge-name').textContent(),'Naga Sai Rahul Vudumula')
  assert.match(await page.locator('.pitch').textContent(),/building AI solutions/)
  assert.match(await page.locator('.certs').textContent(),/Claude/i)
  await page.locator('.profile-qr').evaluate(el=>el.decode())
  await page.locator('.film').evaluate(el=>el.decode())
  console.log('PASS full name, structured name fields, AI introduction, Claude entry, and QR image')
  await page.locator('.photo img').evaluate(el=>el.decode())
  await page.locator('.pass').tap()
  await page.waitForTimeout(950)
  assert.equal(await page.locator('.pass').getAttribute('aria-pressed'),'true')
  await page.locator('.actions .solid').tap()
  await page.waitForTimeout(1000)
  await page.locator('[data-filter=All]').tap()
  assert.equal(await page.locator('.project').count(),24)
  const icons=await page.locator('#skills img').evaluateAll(async nodes=>{
    nodes.forEach(img=>{img.loading='eager'})
    return (await Promise.allSettled(nodes.map(img=>img.decode()))).filter(d=>d.status==='fulfilled').length
  })
  console.log('Loaded skill graphics',icons)
  assert.equal(await page.locator('#skills .skill-tools b').count(),0)
  const pdf=await page.request.get(url+'resume.pdf')
  assert.equal(pdf.status(),200)
  const resume=(await pdf.body()).toString('latin1')
  assert(resume.includes('Naga Sai Rahul Vudumula'))
  await page.goto(url+'#certifications',{waitUntil:'load'})
  await page.reload({waitUntil:'load'})
  await page.locator('#certifications').waitFor()
  await page.evaluate(()=>document.fonts.ready)
  await page.waitForTimeout(1300)
  const gap=await page.evaluate(()=>document.getElementById('certifications').getBoundingClientRect().top-document.querySelector('.mast').getBoundingClientRect().bottom)
  assert(gap>10 && gap<60,'Certifications anchor clearance '+gap)
  assert.equal(await page.locator('#certifications .credential').count(),3)
  for(const {title,url:href,expires} of claudeBadges){
    assert(resume.includes(title)&&resume.includes(href),title)
    const link=page.locator('#certifications .credential[href="'+href+'"]')
    assert.equal(await link.locator('strong').textContent(),title)
    assert.equal(await link.locator('time').getAttribute('datetime'),expires)
    await link.locator('img').evaluate(i=>i.decode())
  }
  console.log('PASS certifications link, all three Claude badges, dates, graphics and public resume URLs')
  for(const path of ['license.txt','third-party-licenses.txt','coding-standards.html']){
    const file=await page.request.get(url+path)
    assert.equal(file.status(),200,path)
  }
  const desktop=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'})
  await desktop.goto(url,{waitUntil:'domcontentloaded'})
  await desktop.locator('.swarm-skip').waitFor()
  assert.equal(await desktop.locator('[data-swarm-layer=full] .rv-pointer').count(),8)
  await desktop.locator('.swarm-skip').click()
  await desktop.locator('[data-swarm-layer=full]').waitFor({state:'detached'})
  await desktop.locator('[data-play-swarm]').click()
  await desktop.locator('[data-swarm-layer=full]').waitFor({state:'attached'})
  await desktop.locator('[data-swarm-layer=full]').waitFor({state:'detached'})
  assert.equal(await desktop.locator('.hero [style*="clip-path"]').count(),0)
  console.log('Public desktop skip and replay passed')
  assert.deepEqual(errors,[])
  console.log('PASS public domain, hero, portrait, animation, 24 projects, skills, contact URL, public PDF and footer links')
}finally{await browser.close()}

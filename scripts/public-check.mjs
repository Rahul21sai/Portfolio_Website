import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const url='https://portfolio-website-rosy-nu.vercel.app/'
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome'})
try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  await page.route('https://formspree.io/**',route=>route.abort())
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const response=await page.goto(url,{waitUntil:'domcontentloaded'})
  assert.equal(response.status(),200)
  const layer=page.locator('[data-swarm-layer=full]')
  await layer.waitFor({state:'attached'})
  await layer.waitFor({state:'detached'})
  assert.equal(await page.locator('#contact-form').getAttribute('action'),'https://formspree.io/f/xzdyynza')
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
  assert((await pdf.body()).toString('latin1').includes('Vudumula'))
  for(const path of ['license.txt','third-party-licenses.txt','coding-standards.html']){
    const file=await page.request.get(url+path)
    assert.equal(file.status(),200,path)
  }
  assert.deepEqual(errors,[])
  console.log('PASS public domain, hero, portrait, animation, 24 projects, skills, contact URL, public PDF and footer links')
}finally{await browser.close()}

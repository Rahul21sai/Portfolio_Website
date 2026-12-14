import {preview} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

assert.equal(process.env.GITHUB_RUN_ATTEMPT,'1')
assert.equal(process.env.GITHUB_REF_NAME,'cinema-release-checks')
const endpoint='https://formspree.io/f/xzdyynza'
const server=await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome'})
try{
  const page=await browser.newPage({reducedMotion:'reduce',serviceWorkers:'block'})
  await page.goto('http://127.0.0.1:4173/#contact',{waitUntil:'domcontentloaded'})
  const form=page.locator('#contact-form')
  assert.equal(await form.getAttribute('action'),endpoint)
  const subject='Rahul portfolio delivery check RV'+process.env.GITHUB_RUN_ID
  for(const [key,value] of Object.entries({name:'Rahul portfolio test',email:'nagasairahulvudumula@gmail.com',subject,message:'This is the requested contact form test for Rahul’s portfolio. No reply is needed. Reference RV'+process.env.GITHUB_RUN_ID})) await form.locator('[name="'+key+'"]').fill(value)
  let sent=false
  await page.route(endpoint,route=>{
    if(route.request().method()!=='POST')return route.continue()
    if(sent)return route.abort()
    sent=true
    console.log('Testing',subject)
    return route.continue()
  })
  page.on('requestfailed',r=>{if(r.url()===endpoint)console.log('Endpoint request failed',r.failure())})
  const [response]=await Promise.all([page.waitForResponse(r=>r.request().method()==='POST'&&r.url()===endpoint,{timeout:22000}),form.locator('button[type=submit]').click()])
  console.log('Formspree HTTP',response.status())
  assert(response.ok(),'Formspree status '+response.status())
  assert.equal((await response.json()).ok,true)
  await form.locator('#feedback[data-status=success]').waitFor()
  console.log('Formspree acknowledged',subject)
}finally{
  await browser.close()
  server.httpServer.close()
}

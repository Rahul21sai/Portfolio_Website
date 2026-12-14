import {preview} from 'vite'
import {webkit} from 'playwright-core'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const browser=await webkit.launch()
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const errors=[]
 page.setDefaultTimeout(11000)
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('https://formspree.io/**',r=>r.abort())
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'})
 const intro=page.locator('[data-swarm-layer=full] svg').first()
 await intro.waitFor({state:'attached'})
 await intro.waitFor({state:'detached'})
 await page.locator('.photo img').evaluate(img=>img.decode())
 await page.locator('.pass').tap()
 await page.waitForTimeout(890)
 assert.equal(await page.locator('.pass').getAttribute('aria-pressed'),'true')
 await page.locator('.pass').tap()
 await page.waitForTimeout(800)
 await page.locator('#theme').tap()
 await page.locator('.actions .solid').tap()
 await page.locator('[data-swarm-layer=build]').waitFor({state:'attached'})
 await page.waitForTimeout(1200)
 await page.locator('.project').first().tap()
 await page.locator('#panel[open]').waitFor()
 await page.locator('#close').tap()
 await page.locator('#panel').waitFor({state:'detached'})
 await page.locator('#nav').evaluate(el=>document.querySelector('#skills').scrollIntoView({behavior:'instant'}))
 await page.waitForTimeout(1100)
 assert.deepEqual(errors,[])
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390)
 console.log('PASS WebKit touch, pass, theme, intro, scroll animation and project dialogs')
} finally {
 await browser.close()
 server.httpServer.close()
}

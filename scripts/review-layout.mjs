import {preview} from 'vite'
import {chromium} from 'playwright-core'
const server=await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome'})
try{
for(const [width,height] of [[1440,900],[390,844]]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',deviceScaleFactor:width>800?.66:1})
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'})
 await page.evaluate(()=>document.fonts.ready)
 async function shot(name){
   const b=(await page.screenshot({type:'jpeg',quality:62,mask:[page.locator('.photo')],maskColor:'#888'})).toString('base64')
   for(let i=0;i<b.length;i+=1500)console.log('SHOT:'+name+width+' '+b.slice(i,i+1500))
 }
 await shot('hero')
 if(width>800){
    await page.locator('.actions .solid').click()
    await page.waitForTimeout(700)
    await shot('projects')
    await page.locator('#theme').click()
    await page.locator('a.rv').first().click()
    await page.waitForTimeout(700)
    await shot('light')
 }
 await page.close()
}
}finally{await browser.close();server.httpServer.close()}

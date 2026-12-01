const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
try{
for(const width of [320,390,1280]){
 const context=await browser.newContext({viewport:{width,height:860},permissions:['clipboard-read','clipboard-write']});
 const page=await context.newPage();
 const remote=[];const errors=[];
 page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:8766/'))remote.push(r.url())});
 page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8766/tex-preview/');
 const source=page.locator('#source'), status=page.locator('#preview-status');
 const waitMath=()=>page.locator('#preview math').waitFor();
 await waitMath();
 for(const sample of ['matrix','align','laplace']){await page.selectOption('#examples',sample);await page.waitForTimeout(220);await waitMath();assert.equal(await status.textContent(),'');}
 await source.fill('\\frac{1}');
 await status.getByText('数式を表示できません。',{exact:false}).waitFor();
 assert.equal(await page.locator('#preview math').count(),0);
 await source.fill('\\[x^2+1\\]');await waitMath();
 await page.uncheck('#display');
 await page.waitForFunction(()=>document.querySelectorAll('#preview .katex-display').length===0);
 await page.check('#display');
 await source.fill(String.raw`\begin{matrix}`+[...Array(70)].map(()=>1234).join('&')+String.raw`\end{matrix}`);
 await page.waitForFunction(()=>document.querySelector('#preview').scrollWidth > document.querySelector('#preview').clientWidth);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
 await source.fill('\\includegraphics{https://example.invalid/no.png}');
 await page.waitForTimeout(230);
 assert.equal(await page.locator('#preview img').count(),0);
 await source.fill('a+b');await waitMath();
 await page.locator('#copy').click();
 await page.locator('#copy-status').getByText('コピーしました。').waitFor();
 assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'a+b');
 assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
 await context.close();
}
console.log('Chromium 320/390/1280: presets, parse failure and recovery, math/MathML, full-line switch, local scrolling, copy and no external requests verified.');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

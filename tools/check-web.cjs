// Exercise the project under a subdirectory using only local files, including
// ES module imports. Abort unexpected requests before they reach the network.
const playwright=require(process.env.PLAYWRIGHT||'playwright')
const path=require('node:path'),fs=require('node:fs/promises'),assert=require('node:assert/strict')
async function check(){
 const browser=await playwright.chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl']})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[],requests=new Set(),root='https://portfolio.test/manizales-downhill/'
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  page.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,360))})
  await page.route('**/*',async route=>{
   const url=route.request().url()
   const name=url.slice(root.length)||'index.html'
   if(!url.startsWith(root)||!(/^(index\.html|(?:data|textures|vendor)\/[A-Za-z_0-9.-]+)$/.test(name))){
    errors.push('Unexpected request '+url);return route.abort()
   }
   try{
    requests.add(name)
    const body=await fs.readFile(path.resolve(__dirname,'..',name))
    const type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.ttf':'font/ttf','.json':'application/json','.jpg':'image/jpeg'}[path.extname(name)]
    await route.fulfill({body,contentType:type||'application/octet-stream'})
   }catch(e){errors.push(e.message);await route.abort()}
  })
  await page.goto(root)
  await page.waitForSelector('body[data-mode=menu]',{timeout:22000})
  await page.keyboard.press('c')
  assert.equal(await page.textContent('#camera-name'),'1인칭')
  await page.keyboard.down('w')
  await page.waitForFunction(()=>Number(document.getElementById('kmh').textContent)>27)
  await page.keyboard.press('h')
  assert.equal(await page.isVisible('#time'),false)
  await page.keyboard.press('c')
  await page.keyboard.press('h')
  assert.equal(await page.textContent('#camera-name'),'3인칭')
  await page.keyboard.up('w')
  await page.keyboard.press('Escape')
  await page.waitForSelector('body[data-mode=paused]')
  console.log('Web release passed',requests.size,'local requests,',errors.length,'errors')
  assert.deepEqual(errors,[])
  assert.equal([...requests].filter(n=>n.startsWith('textures/')).length,25)
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})

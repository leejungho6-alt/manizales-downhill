const playwright=require(process.env.PLAYWRIGHT||'playwright')
const path=require('path'),url=require('url')
;(async()=>{
 const browser=await playwright.chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--no-first-run','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']})
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
 page.on('pageerror',e=>console.log('ERROR',e))
 page.on('console',e=>console.log('browser:',e.text().slice(0,800)))
 await page.goto(url.pathToFileURL(path.resolve('offline.html')).href)
 await page.waitForSelector('body[data-mode=menu]',{timeout:18000})
 const {spawn}=require('child_process')
 const {once}=require('events')
 const out=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-','-an','-pix_fmt','yuv420p','-vcodec','libx264','-crf','19','-preset','veryfast','-movflags','+faststart','preview.mp4'],{stdio:['pipe','ignore','inherit']})
 await page.setViewportSize({width:1280,height:720})
 await page.evaluate(()=>{window.requestAnimationFrame=()=>0; muted=true; $('volume-ico').setAttribute('href','#i-mute')})
 await page.waitForTimeout(130)
 await page.evaluate(()=>{start();realTime=0})
 let frame=0
 for(const [startMark,endMark,fp] of [[2,52,true],[74,115,false],[145,184,true],[235,283,false],[580,637,true],[731,803,true],[1171,1249.6,false]]){
  let s=0
  while(s<endMark){
   s=await page.evaluate(([startMark,fp])=>{
    if(first!==fp)toggleCamera()
    document.body.classList.toggle('clear',fp)
    let steps=0
    while(!game.finished&&(steps<4||game.s<startMark)){
     const move=clamp(1.47*wrap(yaw(game.s+6)-yaw(game.s-2))-game.l*.43-game.vl*.1,-1,1)
     drive(1/120,{gas:true,brake:0,move});steps++;realTime+=1/120
    }
    hud(steps/120);render()
    return game.s
   },[startMark,fp])
   const jpg=await page.screenshot({type:'jpeg',quality:93})
   if(!out.stdin.write(jpg))await once(out.stdin,'drain')
   if(frame%60===0)console.log('Frame',frame,'s',s.toFixed(1))
   frame++
  }
 }
 out.stdin.end()
 const [status]=await once(out,'exit')
 if(status!==0)throw Error('ffmpeg returned '+status)
 console.log('Encoded',frame,'frames')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})

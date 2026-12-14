const stored=(key,def='')=>{try{return localStorage.getItem('dh27-'+key)||def}catch{return def}}
const save=(key,val)=>{try{localStorage.setItem('dh27-'+key,val)}catch{}}
let bestTime=Number(stored('record')),msgUntil=0
const fmt=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t)%60).padStart(2,'0')+'.'+String(Math.floor(t*100)%100).padStart(2,'0')
function state(which){mode=which;document.body.dataset.mode=which;
 $('wash').style.background='';$('start').inert=which!=='menu';document.querySelector('header').inert=which==='map';keys={};document.querySelectorAll('.held').forEach(o=>o.classList.remove('held'));sound.update()}
function flash(text,time,type=''){
 $('message').textContent=text;$('message').className=type;msgUntil=realTime+time
}
function menu(){
 state('menu');practice=0;resetState(7)
 $('best').textContent=bestTime?'최고 기록　'+fmt(bestTime):''
 $('pfrom').textContent='CERVANTES';$('pto').textContent='ARRAYANES'
 $('elev').textContent='2,106 m';$('remaining').textContent='1,985 m'
 $('finished').setAttribute('d','')
}
function start(s=0){
 practice=typeof s==='number'?s:0
 resetState(practice);game.v=2.25;state('riding');sound.start()
 msgUntil=0
}
function pause(){
 if(mode!=='riding')return
 state('paused');$('modalTitle').textContent='일시정지'
 $('results').textContent=fmt(game.elapsed)+'　·　'+Math.floor(game.s)+' / 1,250 m'
 $('resume').textContent='계속 달리기'
}
function resume(){if(mode==='finish')start(practice);else if(mode==='paused'){state('riding');sound.start()}}
function finish(){
 state('finish')
 const record=!practice&&(!bestTime||game.elapsed<bestTime)
 if(record){bestTime=game.elapsed;save('record',bestTime)}
 $('modalTitle').textContent=practice?'구간 연습 완료':record?'개인 최고 기록':'완주'
 $('results').innerHTML='<strong>'+fmt(game.elapsed)+'</strong><br>'+(practice?'연습 기록은 저장되지 않습니다':'최고 기록　'+fmt(bestTime))+'<br>최장 점프　'+game.bestAir.toFixed(1)+' m　·　펜스 접촉　'+game.hits+'회'
 $('resume').textContent='다시 달리기'
}
function toggleCamera(){
 first=!first
 $('camera-name').textContent=first?'1인칭':'3인칭'
 $('perspective').setAttribute('aria-pressed',first)
}
function mute(){
 muted=!muted
 $('volume-ico').setAttribute('href',muted?'#i-mute':'#i-speaker')
 $('volume').setAttribute('aria-label',muted?'소리 켜기':'소리 끄기')
 if(!muted&&mode==='riding')sound.start()
 sound.update()
}
function fullscreen(){
 if(document.fullscreenElement)document.exitFullscreen()
 else document.documentElement.requestFullscreen?.().catch(()=>{})
}
$('go').onclick=start;$('pause').onclick=pause;$('resume').onclick=resume;$('restart').onclick=start
$('home').onclick=menu;$('perspective').onclick=toggleCamera;$('volume').onclick=mute;$('screen').onclick=fullscreen
if(!document.fullscreenEnabled)$('screen').hidden=true
function keyDown(code){
 if(mode==='boot')return
 if(mode==='map'){
  if(code==='Escape')menu()
  else if(code==='Enter')start(sectors[selected][0])
  else if(code==='ArrowDown'||code==='ArrowUp')selectSection(clamp(selected+(code==='ArrowDown'?1:-1),0,7))
  return
 }
 if(code==='KeyC')toggleCamera()
 else if(code==='KeyH')document.body.classList.toggle('clear')
 else if(code==='KeyM')mute()
 else if(code==='KeyF')fullscreen()
 else if(code==='KeyR')start(practice)
 else if(code==='KeyP'||code==='Escape'){if(mode==='riding')pause();else if(mode==='paused')resume()}
 else if(code==='Enter'||code==='Space'&&mode!=='riding'){
  if(mode==='menu')start()
  else if(mode==='paused'||mode==='finish')resume()
 }else if(mode==='menu'&&(code==='KeyW'||code==='ArrowUp'))start()
 else if(code==='Space'&&mode==='riding')game.tryHop=.14
 keys[code]=true
}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(['Space','Enter'].includes(e.code)&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(e.code))e.preventDefault()
 if(!e.repeat)keyDown(e.code)
})
addEventListener('keyup',e=>keys[e.code]=false)
addEventListener('blur',()=>{keys={};if(mode==='riding')pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
document.querySelectorAll('button').forEach(el=>el.addEventListener('click',()=>el.blur()))
document.querySelectorAll('[data-key]').forEach(btn=>{
 const code=btn.dataset.key
 btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);btn.classList.add('held');keyDown(code)})
 const up=()=>{btn.classList.remove('held');keys[code]=false}
 for(const event of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(event,up)
})
const graph=s=>[(s*.256).toFixed(2),(2-H(s)/121*69).toFixed(2)]
const graphAt=s=>'M'+route.profile.filter(([d])=>d>=0&&d<s).map(([d])=>graph(d)).concat([graph(s)]).join(' L')
$('line').setAttribute('d',graphAt(1250));$('area').setAttribute('d',graphAt(1250)+' L320 80 L0 80Z')
function hud(dt){
 const g=game,s=g.s
 $('time').textContent=fmt(g.elapsed)
 $('kmh').textContent=Math.round(g.v*3.6)
 $('meter').firstElementChild.style.width=(100*g.v/21.6)+'%'
 shownSlope=approach(shownSlope,slope(s,2.1)*100,12,dt)
 const deg=Math.round(shownSlope)
 $('grade').textContent=(deg>0?'+':'')+deg+'%'
 $('surface').textContent=g.air?'공중':stepAt(s)?'계단':Math.abs(g.bank)>.12?'뱅크':ground(s,g.l)>H(s)+.05?'점프대':s>1147?'잔디':'도로'
 $('pfrom').textContent='현재 고도';$('pto').textContent='남은 거리'
 $('elev').textContent=Math.round(2106+H(s)).toLocaleString('en-US')+' m'
 $('remaining').textContent=Math.ceil(1250-s).toLocaleString('en-US')+' m'
 const [x,y]=graph(s);$('point').setAttribute('cx',x);$('point').setAttribute('cy',y);$('finished').setAttribute('d',graphAt(s))
 const sector=sectors.findLastIndex(q=>s>=q[0])
 if(g.sector!==sector){
  g.sector=sector
  $('district').textContent=sectors[sector][1].toUpperCase()
  $('split').textContent=(practice?'연습  ·  ':'')+sectors[sector][2]
 }
 const next=obstacles.find(([d])=>d>s+.1)
 if(next&&next[0]-s<Math.max(20,2.6*g.v)){
  $('warning').style.display='flex'
  $('warn-icon').setAttribute('href','#i-'+next[1])
  $('warn-name').textContent=next[2];$('warn-distance').textContent=Math.ceil(next[0]-s)+' m'
 }else $('warning').style.display='none'
 if(realTime>=msgUntil)$('message').textContent=''
 $('wash').style.background=g.shake>.04?'radial-gradient(ellipse,transparent 50%,rgba(235,51,17,'+(.46*g.shake)+'))':''
}
let tick=0,prior=0,slowTime=0,fastTime=0
// Use a lower internal pixel count under sustained GPU load. CSS text and
// controls stay at native resolution, and brief frame spikes have no effect.
function balanceFrameTime(dt){
 if(game.elapsed<.9)return
 slowTime=Math.max(0,slowTime+(dt>.029?dt:-dt*.48))
 fastTime=Math.max(0,fastTime+(dt<.019?dt:-dt*3))
 if(slowTime>1.18||fastTime>7.1){
  const next=clamp(resScale*(slowTime>1.18?.84:1.1),.68,1)
  if(next!==resScale){resScale=next;resize()}
  slowTime=fastTime=0
 }
}
function render(){
 pose();camera();updateCrowd();expose()
}
function loop(now){
 const dt=prior?clamp((now-prior)*.001,0,.12):.016
 prior=now;realTime+=dt
 if(mode==='riding'){
  const controls={gas:!!(keys.KeyW||keys.ArrowUp),brake:+!!(keys.KeyS||keys.ArrowDown),move:!!(keys.ArrowRight||keys.KeyD)-!!(keys.ArrowLeft||keys.KeyA)}
  let t=dt
  while(t>.00001){const step=Math.min(1/120,t);drive(step,controls);t-=step}
  hud(dt);sound.update();balanceFrameTime(dt)
 }
 if(mode==='riding'||mode==='menu'&&tick%2===0||tick%12===0)render()
 tick++;requestAnimationFrame(loop)
}
async function boot(){
 await readMeshes()
 backdrop();festival();menu();render()
 requestAnimationFrame(loop)
}
boot().catch(err=>{$('loading-msg').textContent='브라우저에서 3D 장면을 열지 못했습니다. '+err.message;console.error(err)})

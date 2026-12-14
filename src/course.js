// A schematic map in local survey metres. The practice selector never writes a race record.
let selected=0
const mapBox=$('mapbox'),fieldMap=$('districtMap')
function mapOpen(){
 selected=0;state('map')
 selectSection(0)
 $('close-map').focus({preventScroll:true})
}
function selectSection(i){
 selected=i
 Array.from($('sectors').children).forEach((el,k)=>el.setAttribute('aria-pressed',k===i))
 $('section-go').textContent=i?'여기서 연습 시작':'전체 코스 시작'
 $('selection').textContent='해발 약 '+Math.round(2106+H(sectors[i][0])).toLocaleString('en-US')+' m　·　결승까지 '+(1250-sectors[i][0]).toLocaleString('en-US')+' m'
 drawMap()
}
function drawMap(){
 const g=fieldMap.getContext('2d')
 fieldMap.width=680;fieldMap.height=1000
 const scale=1.16,x0=191,y0=64
 const xy=s=>[x0-sample(s,0)/route.scale*scale,y0+sample(s,1)/route.scale*scale]
 g.fillStyle='#13282e';g.fillRect(0,0,680,1000)
 // Underlying contours at a 10-m interval.
 const px=(x,y)=>fieldAt(-(x-x0)*route.scale/scale,-(y-y0)*route.scale/scale)
 for(let x=0;x<680;x+=6)for(let y=0;y<1000;y+=6){
  const q=px(x,y)
  g.fillStyle='rgba(91,146,119,'+(.05+.16*sat(-q/128))+')'
  g.fillRect(x,y,6,6)
  if(Math.floor(q/10)!==Math.floor(px(x,y+6)/10)||Math.floor(q/10)!==Math.floor(px(x+6,y)/10)){
   g.fillStyle='#4973697a';g.fillRect(x,y,5.8,1.65)
  }
 }
 for(const [x,y,w,h,a] of survey.buildings){
  if(x< -180||x>440||y< -70||y>830)continue
  g.save();g.translate(x*scale+x0,y*scale+y0);g.rotate(a)
  g.fillStyle='#496065';g.fillRect(-w*.5,-h*.5,w,h);g.restore()
 }
 g.save();g.translate(x0+139*scale,y0+717*scale);g.rotate(.055)
 g.fillStyle='#37664f';g.fillRect(-31,-58,62,116)
 g.strokeStyle='#78a796';g.lineWidth=1.25;g.strokeRect(-29,-56,58,112)
 g.beginPath();g.arc(0,0,11,0,TAU);g.stroke()
 g.restore()
 g.lineJoin='round';g.lineCap='round'
 function path(start,end,c,width){
  g.beginPath();g.moveTo(...xy(start));for(let s=start+1;s<=end;s++)g.lineTo(...xy(s))
  g.strokeStyle=c;g.lineWidth=width;g.stroke()
 }
 path(0,1250,'#122024',17);path(0,1250,'#efeee5',6.5)
 path(sectors[selected][0],sectors[selected+1]?.[0]??1250,'#ffcc25',9)
 for(let j=0;j<sectors.length;j++){
  const [x,y]=xy(sectors[j][0]),chosen=j===selected
  g.beginPath();g.arc(x,y,chosen?23:19,0,TAU);g.fillStyle=chosen?'#ffcf23':'#f5f1db';g.fill()
  g.strokeStyle='#15252b';g.lineWidth=4;g.stroke()
  g.font='bold 23px Arial';g.fillStyle='#102127';g.textAlign='center';g.textBaseline='middle';g.fillText(j+1,x,y)
 }
 g.fillStyle='#fff9da';g.textAlign='left';g.font='bold 20px Arial'
 g.fillText('CERVANTES',x0+34,y0);g.fillText('ARRAYANES',xy(1250)[0]+21,xy(1250)[1])
 g.textAlign='center';g.fillText('N',613,60)
 g.beginPath();g.moveTo(613,81);g.lineTo(599,120);g.lineTo(613,111);g.lineTo(627,120);g.fill()
 g.fillStyle='#ffce29';g.beginPath();g.arc(...xy(1250),9,0,TAU);g.fill()
}
for(const [i,[s,street,label]] of sectors.entries()){
 const btn=document.createElement('button')
 btn.type='button'
 btn.innerHTML='<i>'+(i+1)+'</i><span>'+label+'</span><small>'+s.toLocaleString('en-US')+' m</small>'
 btn.onclick=()=>selectSection(i)
 $('sectors').append(btn)
}
fieldMap.onclick=e=>{
 const b=fieldMap.getBoundingClientRect(),x=(e.clientX-b.left)*680/b.width,y=(e.clientY-b.top)*1000/b.height
 let near=Infinity,id=0
 sectors.forEach(([s],i)=>{
  const d=Math.hypot(x-191+sample(s,0)*1.16/route.scale,y-64-sample(s,1)*1.16/route.scale)
  if(d<near){id=i;near=d}
 })
 selectSection(id)
}
$('open-map').onclick=mapOpen
$('close-map').onclick=menu
$('section-go').onclick=()=>start(sectors[selected][0])

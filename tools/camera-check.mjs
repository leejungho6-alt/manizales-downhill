import fs from 'node:fs'
import vm from 'node:vm'
import * as T from '../vendor/three.module.js'
const ctx=vm.createContext({T,console,route:JSON.parse(fs.readFileSync('data/route.json')),flash:()=>{},finish:()=>{},
 cam:new T.PerspectiveCamera(64,16/9,.035,16000),lightAt:()=>{},blocks:[]})
vm.runInContext(fs.readFileSync('src/world.js','utf8').split('const scene=')[0]+fs.readFileSync('src/ride.js','utf8')+`
resetState();game.v=2.25;mode='riding'
let t=0,visible=0,third=0,close=[],errors=[],peak=0,offAxis=0,maxAxis=0,margin=10,gloves=0
while(!game.finished&&game.elapsed<125){
 const g=game
 const steer=clamp(wrap(yaw(g.s+6)-yaw(g.s-2))*1.47-g.l*.43-g.vl*.1,-1,1)
 drive(1/120,{gas:true,brake:0,move:steer})
 if(++t%2)continue
 const s=g.s
 function project(x,y,z){
  const vc=new V(x,y,z).applyEuler(new T.Euler(g.angle,-yaw(s,1.68)-g.yaw,-g.roll,'YXZ'))
  const p=at(s,g.l,g.z-H(s)+(stepAt(s)?.092:.009)+g.bob)
  return p.add(vc).project(cam)
 }
 first=true;camera();cam.updateMatrixWorld()
 const bar=project(0,1.076,-.421)
 const next=at(s+8,0,.22).project(cam)
 if(bar.y>=-.96&&bar.y<-.11)visible++
 const axis=Math.abs(bar.x)
 if(axis>.47)offAxis++
 maxAxis=Math.max(maxAxis,axis)
 const cameraOffset=cam.position.clone().sub(at(s)).dot(sideAt(s))
 margin=Math.min(margin,W(s)-Math.abs(cameraOffset))
 for(const side of [-1,1]){
  const hand=project(.34*side,1.08,-.42)
  if(Math.abs(hand.x)>.92||Math.abs(hand.y)>.98){if(gloves<6)console.log('hand at',s,hand.x,hand.y);gloves++}
 }
 if(!Number.isFinite(bar.x+bar.y+next.x+next.y))throw Error('Bad first person view')
 if(Math.abs(next.y)>.94)errors.push([s,next.y])
 first=false;camera();cam.updateMatrixWorld()
 const rider=project(0,1.63,-.094)
 const tire=project(0,0,.644)
 if(!Number.isFinite(tire.y+rider.y))throw Error('Bad chase view')
 if(rider.y<.88&&tire.y>-.98)third++
 else close.push([s,rider.y,tire.y])
 peak=Math.max(peak,g.v)
 if(s%25<.34&&s<400)console.log(s.toFixed(1),'m, bar Y',bar.y.toFixed(2),'road Y',next.y.toFixed(2),'helmet Y',rider.y.toFixed(2),'tire Y',tire.y.toFixed(2))
}
console.log('60 Hz samples',t>>1,'peak km/h',peak*3.6,'bars in view',visible,'chase framing',third,'outside',errors.length,close.length)
console.log('Chase clips',close.slice(0,3),close.slice(-3),'handlebar outside middle',offAxis,'max axis',maxAxis,'helmet edge margin',margin,'hands off',gloves)
if(!game.finished||game.hits)throw Error('Race failed')
if(offAxis||margin<=0||gloves||close.length||errors.length||visible!==(t>>1))throw Error('Camera bounds')
`,ctx)

import fs from 'node:fs'
import vm from 'node:vm'
import * as T from '../vendor/three.module.js'
const ctx=vm.createContext({T,console,route:JSON.parse(fs.readFileSync('data/route.json')),flash:()=>{},finish:()=>{}})
vm.runInContext(fs.readFileSync('src/world.js','utf8').split('const scene=')[0]+fs.readFileSync('src/ride.js','utf8')+`
for(const method of ['straight','steer','brake','free','hop','edge']){
 resetState();game.v=2.25
 let last=false,launch=[],hits=[],miss=0,frames=0
 while(game.elapsed<150&&!game.finished){
  const g=game,s=g.s
  const aim=wrap(yaw(s+6)-yaw(s-2))
  const turn=clamp(aim*1.47-g.l*.43-g.vl*.1,-1,1)
  const move=method==='edge'?Math.sign(Math.cos(s/5)):method==='straight'?0:turn
  const brake=method==='brake'&&Math.abs(wrap(yaw(s+11)-yaw(s)))>.82&&g.v>10
  if(method==='hop'&&frames%235===0)g.tryHop=.075
  const n=g.hits
  drive(1/120,{move,gas:!brake&&method!=='free',brake:+brake})
  if(!Number.isFinite(g.s+g.v+g.l+g.angle+g.z+g.vz))throw Error('invalid position')
  if(g.air&&!last)launch.push(Math.round(s))
  if(g.hits>n)hits.push(Math.round(s))
  last=g.air;frames++
 }
 const g=game
 console.log(method,Math.round(g.s),'m',g.elapsed.toFixed(2),'seconds',g.hits,'hits',hits.slice(0,20),'jump',launch.slice(0,15),g.bestAir.toFixed(1),'m')
 if(method!=='free'&&!g.finished)throw Error('No finish')
}
`,ctx)

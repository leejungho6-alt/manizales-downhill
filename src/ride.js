const turns=[[167,-1],[187,1],[212,-1],[230,1],[300,-1],[359,-1],[404,1],[474,-1],[577,1],[596,-1],[699,1],[998,-1],[1020,1]]
const sectors=[[0,'Calle 30','세르반테스 계단'],[115,'Carrera 29','벽 타기와 급커브'],[232,'Calle 30A','연속 계단'],[359,'Carrera 32','주택가 점프'],[583,'Carrera 32A','공원 옆 좁은 길'],[699,'Calle 37','고속 내리막'],[872,'Arrayanes','아라야네스 골목'],[1128,'La Cancha','축구장 피니시']]
const obstacles=[...turns.map(([s,k])=>[s,k===1?'right':'left','급커브']),...route.ramps.map(([s])=>[s,'jump','점프대']),...[4,34,240,306,593].map(s=>[s,'stairs','계단']),[125,'bank','우측 뱅크'],[1250,'flag','결승선']].sort((a,b)=>a[0]-b[0])
let mode='menu',first=false,game,keys={},muted=false,realTime=0,practice=0,shownSlope=0
function resetState(s=0){
 game={s,l:0,vl:0,v:0,steer:0,z:H(s),vz:0,air:false,airTime:0,airTotal:0,land:0,rate:0,angle:Math.atan(slope(s)),roll:0,yaw:0,wheel:0,phase:0,elapsed:0,hits:0,cool:0,tryHop:0,hopCD:0,shake:0,sector:-1,bestAir:0,bank:0,finished:false}
 game.look=yaw(s);game.camTilt=Math.atan(slope(s));game.bob=0;game.fork=0;game.compression=0;game.pitchRate=0;game.kick=0;game.heave=0;game.chaseGrade=game.camTilt;game.vibration=0
 shownSlope=slope(s)*100
}
resetState()
function bankAt(s,l){
 for(const [a,b,k] of route.banks)if(s>a&&s<b){
  const t=sat((l*k-W(s)+1.12)/1.12),w=Math.min(1,(s-a)/5,(b-s)/5)
  return [1.38*t*t*w,t*k*w]
 }
 return [0,0]
}
function ground(s,l){
 for(const r of route.ramps)if(s>r[0]-r[1]&&s<=r[0]&&Math.abs(l-r[4])<r[3]){
  const t=1-(r[0]-s)/r[1]
  return H(s)+r[2]*(.62*t+.38*t*t)
 }
 return H(s)+bankAt(s,l)[0]
}
// Continue the launch tangent under the front axle as the rear wheel clears a ramp.
function contactPitch(s,l){
 const lip=route.ramps.find(([end,len,h,w,x])=>s>end-.7&&s<end+.66&&Math.abs(l-x)<w)
 if(lip)return Math.atan(slope(lip[0]-.86,.74)+1.33*lip[2]/lip[1])
 return Math.atan2(ground(s+.64,l)-ground(s-.64,l),1.28)
}
function drive(dt,control){
 const g=game,{s,v,l}=g
 const {gas,brake,move}=control
 if(g.finished)return
 g.elapsed+=dt;g.hopCD-=dt;g.cool-=dt;g.tryHop-=dt
 const d=slope(s,1.5),stairs=stepAt(s)
 const curvature=wrap(yaw(s+3.5,3)-yaw(s-3.5,3))/7
 const bank=bankAt(s,l)[1]
 g.bank=bank
 const gravity=-9.81*d/Math.sqrt(1+d*d)
 const drag=.0129*v*v
 const pedal=gas?6.25/(1+.059*v):0
 const accel=g.air?-.018*v:pedal-brake*11.05+gravity-drag-.28-(stairs?.41:0)-.136*Math.min(12,Math.abs(curvature*v*v))
 g.v=clamp(v+accel*dt,0,21.6)
 const speed=(g.v+v)*.5
 g.steer=approach(g.steer,move,11.4,dt)
 // Rider balances toward the tangent. Turning late carries the mass to the outside.
 const skid=clamp(curvature*speed*speed,-35,35)
 const narrow=sat((1.72-W(s))/.99)
 const drift=(3.17-1.93*narrow)*g.steer*Math.min(1,speed/5)-(.57+1.81*narrow)*l-(.109-.083*narrow)*skid-.86*bank
 g.vl=approach(g.vl,drift,g.air?1.74:8.34,dt)
 g.l+=g.vl*dt
 g.s+=speed*dt/Math.sqrt(1+d*d)*clamp(1+curvature*l*.69,.82,1.17)
 const edge=W(g.s)-.365
 if(Math.abs(g.l)>edge){
  g.l=Math.sign(g.l)*edge
  if(g.cool<=0&&speed>3.5){
   g.v*=.695;g.shake=.8;g.hits++;g.cool=1.04;g.vl=-Math.sign(g.l)*1.36
   flash('펜스 접촉',.73,'bad');sound.impact(.42)
  }else g.vl*=.65
 }
 const gz=ground(g.s,g.l)
 // Separate free-flight vertical velocity, so an early hop can clear a lip or land short.
 if(!g.air){
  const r=route.ramps.find(q=>s<=q[0]&&g.s>q[0]&&Math.abs(g.l-q[4])<q[3])
  const hop=g.tryHop>0&&g.hopCD<=0&&speed>2.4
  if(r||hop){
   g.air=true;g.airTime=0;g.tryHop=-1;g.hopCD=.52
   if(r)g.z=H(r[0])+r[2]
   g.vz=(r?Math.min(.37,1.09*r[2]/r[1])*speed:0)+(hop?3.54:0)+Math.max(-2,d*speed*.65)
   g.take=g.s;sound.impact(.09)
  }else if(g.z-gz>.23&&speed>4){g.air=true;g.vz=0;g.airTime=0;g.take=g.s}
  else g.z=gz
 }
 if(g.air){
  g.vz-=9.81*dt;g.z+=g.vz*dt;g.airTime+=dt
  if(g.z<=gz&&g.airTime>.024){
   const hard=sat(Math.abs(g.vz-d*speed)/10)
   g.z=gz;g.air=false;g.vz=0;g.land=hard;g.airTotal+=g.airTime
   const dist=g.s-g.take;g.bestAir=Math.max(dist,g.bestAir)
   if(dist>4.5)flash('점프  '+dist.toFixed(1)+' m',.82,'good')
   sound.impact(Math.max(.11,hard*.73))
  }
 }
 g.land=approach(g.land,0,6,dt);g.shake=approach(g.shake,0,7,dt)
 const pitch=g.air?clamp(Math.atan2(g.vz,Math.max(g.v,5))*.59,-.44,.39):contactPitch(g.s,g.l)
 g.angle=approach(g.angle,pitch,g.air?5.5:16,dt)
 g.wheel+=speed*dt
 g.rate=approach(g.rate,gas&&!brake&&!g.air?.7+speed*.27:0,8,dt)
 g.phase+=g.rate*dt
 if(!gas)g.phase=approach(g.phase,Math.round(g.phase/PI)*PI,3,dt)
 // Lean around the tire contact points. Leave space for the outside elbow
 // between the rider and the handrail when crossing a narrow stair landing.
 const leftRoll=clamp((W(g.s)+g.l-.395)/1.17,.048,.62)
 const rightRoll=clamp((W(g.s)-g.l-.395)/1.17,.048,.62)
 g.roll=clamp(approach(g.roll,clamp(.017*skid+.23*g.steer-.59*bank,-leftRoll,rightRoll),7.8,dt),-leftRoll,rightRoll)
 g.yaw=approach(g.yaw,.078*g.steer+.05*g.vl,11,dt)
 // Front and rear contact impulses drive a damped head/fork rather than
 // making the whole image rotate with the local road plane.
 const step=stairs?(s-stairs[0])*stairs[2]/(stairs[1]-stairs[0]):0
 const phase=step%1
 const rear=stairs?((step+1.28*stairs[2]/(stairs[1]-stairs[0]))%1):0
 const tread=stairs&&!g.air?1:0
 const moving=sat(speed/5)
 const kick=tread*moving*(Math.exp(-phase*7)+.54*Math.exp(-rear*6)-.25)
 const rough=.0031*Math.sin(s*7.15)+.0027*Math.sin(s*10.99)+.0041*Math.sin(s*3.23)
 const target=(kick*.057+(1-tread)*rough*moving)*(g.air?0:1)-g.land*.112
 g.compression+=(target-g.fork)*dt*1254-g.compression*dt*51
 g.fork+=g.compression*dt
 g.bob=g.fork*.68+kick*.011
 g.vibration=approach(g.vibration,tread*moving,18,dt)
 const head=(tread*.011*Math.sin(2.61*s)+rough*.94)*moving+kick*.012
 g.heave=approach(g.heave,head-g.land*.06,25,dt)
 g.look+=wrap(yaw(g.s,2.7)-g.look)*(1-Math.exp(-19*dt))
 const nearGrade=Math.atan(slope(g.s+1.72,3.28))
 g.pitchRate+=((nearGrade-g.camTilt)*103-g.pitchRate*16.1)*dt
 g.camTilt+=g.pitchRate*dt
 g.chaseGrade=approach(g.chaseGrade,Math.atan(slope(g.s+3.45,8.25)),8,dt)
 if(g.s>=1250){
  g.elapsed-=(g.s-1250)/Math.max(.01,speed)
  g.finished=true;g.s=1250;g.v=0;g.z=H(1250);finish()
 }
}
function bone(name,from,to,targetA,targetB){
 const o=parts[name],a=from.clone().sub(base[name]),u=to.clone().sub(from),v=targetB.clone().sub(targetA)
 o.quaternion.setFromUnitVectors(u.normalize(),v.normalize())
 o.position.copy(targetA).sub(a.applyQuaternion(o.quaternion))
}
// A soft contact patch stays on the concrete when the wheels leave the lip.
function bikeShadow(){
 const geom=new T.PlaneGeometry(.93,2.31)
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,
 uniforms:{strength:{value:.4}},
 vertexShader:"varying vec2 coord;void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
 fragmentShader:"varying vec2 coord;uniform float strength;void main(){vec2 v=coord*2.-1.;float base=max(0.,1.-dot(v,v));float wheel=max(0.,1.-length(vec2(v.x*3.2,(abs(v.y)-.53)*5.)));gl_FragColor=vec4(.022,.016,.027,(base*base+.57*wheel)*strength);}"})
 const patch=new T.Mesh(geom,mat);scene.add(patch);return patch
}
const contact=typeof scene==='undefined'?null:bikeShadow()
function pose(){
 const g=game,s=g.s,bob=g.bob
 const stair=stepAt(s),baseZ=ground(s,g.l)
 const rampSlope=contactPitch(s,g.l)
 const crest=Math.max(0,(ground(s+.64,g.l)+ground(s-.64,g.l))*.5-g.z)
 pilot.position.copy(at(s,g.l,g.z-H(s)+(stair?.092:.009)+bob+Math.min(.14,crest)))
 contact.position.copy(at(s,g.l,baseZ-H(s)+(stair?.175:.027)))
 contact.rotation.set(rampSlope-PI/2,-yaw(s,1.68),0,'YXZ')
 contact.material.uniforms.strength.value=.69*(1-sat((g.z-baseZ)*.445))
 // Yaw, then pitch with the grade, then lean about the contact patch.
 pilot.rotation.set(g.angle,-yaw(s,1.68)-g.yaw,-g.roll,'YXZ')
 const steerAngle=-g.steer*.125-wrap(yaw(s+2)-yaw(s-1))*.19
 parts.FrontWheel.rotation.set(-g.wheel/.375,steerAngle,0,'YXZ')
 parts.RearWheel.rotation.x=-g.wheel/.359
 parts.Crank.rotation.x=g.phase
 parts.Cockpit.rotation.y=steerAngle
 parts.Cockpit.position.y=base.Cockpit.y+.33*g.fork
 const sink=.012*Math.sin(realTime*2.95)-g.land*.13-bob*.67-.018*Math.abs(g.roll)-.035*Math.abs(g.angle)
 const shift=new V(g.roll*-.091,sink,-g.angle*.116+g.land*.041)
 const crouch=-.105-g.land*.15-.04*Math.min(1,g.v/18)
 parts.Jersey.position.copy(base.Jersey).add(shift)
 parts.Jersey.rotation.x=crouch
 parts.Helmet.position.copy(base.Helmet).sub(base.Jersey).applyAxisAngle(RIGHT,crouch).add(base.Jersey).add(shift)
 parts.Helmet.rotation.set(-g.angle*.59+sink*.56,steerAngle*1.6,g.roll*.27,'YXZ')
 for(const k of ['L','R']){
  const foot='Boot'+k,thigh='Thigh'+k,shin='Shin'+k,arm='Sleeve'+k,sleeve='Forearm'+k,glove='Glove'+k
  const ped=base[foot].clone().sub(base.Crank).applyAxisAngle(RIGHT,g.phase).add(base.Crank)
  parts[foot].position.copy(ped)
  const ankle=ped.clone().add(new V(0,.088,.062)),hip=base[thigh].clone().add(shift)
  const delta=ankle.clone().sub(hip)
  const knee=hip.clone().lerp(ankle,.5).addScaledVector(new V(0,-delta.z,delta.y).normalize(),Math.sqrt(Math.max(.018,.47*.47-.25*delta.lengthSq())))
  knee.x+=k==='L'?-.061:.061
  bone(thigh,base[thigh],base[shin],hip,knee)
  bone(shin,base[shin],base[foot].clone().add(new V(0,.088,.062)),knee,ankle)
  const hand=base[glove].clone().sub(base.Cockpit).applyAxisAngle(UP,steerAngle).add(base.Cockpit)
  parts[glove].position.copy(hand);parts[glove].rotation.y=steerAngle
  const elbow=base[sleeve].clone().addScaledVector(shift,.62).addScaledVector(hand.clone().sub(base[glove]),.46)
  bone(arm,base[arm],base[sleeve],base[arm].clone().sub(base.Jersey).applyAxisAngle(RIGHT,crouch).add(base.Jersey).add(shift),elbow)
  bone(sleeve,base[sleeve],base[glove],elbow,hand)
 }
 for(const [n,obj] of Object.entries(parts))obj.visible=!first||!/^(Helmet|Jersey|Sleeve|Thigh)/.test(n)
}
function camera(){
 const g=game,s=g.s,menu=mode==='menu',mobile=cam.aspect<.9
 const velocity=sat((g.v-2)/17.5)
 const bump=ground(s,g.l)-H(s)
 const rise=g.z-H(s)
 const shake=g.shake*Math.sin(realTime*58)
 const turn=wrap(yaw(s+2.8,3)-yaw(s-2.8,3))
 const bend=sat(Math.abs(turn)*.97)
 const lean=g.roll
 const roadTilt=g.camTilt
 const nearYaw=yaw(s,1.9)
 if(first){
  // Mount just above and slightly behind the stem, with partial horizon lock.
  const bearing=nearYaw+g.yaw*.57
  const eye=new V(1.051*Math.sin(lean),1.694-1.137*(1-Math.cos(lean))-g.land*.069+g.heave,-.164)
  eye.applyAxisAngle(RIGHT,g.angle*.736).applyAxisAngle(UP,-bearing)
  cam.position.copy(at(s,g.l,rise+.053+shake*.024)).add(eye)
  const look=wrap(yaw(s+3.9,3.8)-bearing)
  const aim=clamp(.263*roadTilt+.216*g.chaseGrade+.172*g.angle-.454,g.angle-.665,g.angle-.178)
  cam.rotation.set(aim-.214*lean*lean-Math.min(.089,look*look*.193)+g.fork*.084+shake*.012+g.heave*.163,-bearing-clamp(look*.35,-.283,.283),-lean*.49-shake*.006,'YXZ')
  cam.fov=(mobile?99:94)+7.3*velocity
 }else{
  const retreat=menu?(mobile?4.24:3.22):(mobile?3.24:3.08)+velocity*.245
  const behind=s-retreat
  const lateral=menu?-.487+.033*Math.sin(realTime*.29):clamp(g.l*.51-.15*lean,-W(behind)+.515,W(behind)-.515)
  const following=Math.max(0,rise)*.71
  const drop=sat(-g.chaseGrade*2.33)
  const headroom=(menu?2.31:2.033)+.218*drop+g.heave*.44
  const smoothed=(H(behind-1)+H(behind)+H(behind+1))/3
  const y=Math.max(H(behind)+1.715,smoothed+headroom+following+shake*.03)
  cam.position.copy(at(behind,lateral));cam.position.y=y
  const ahead=menu?.98:lerp(3.65+velocity*.63,1.12,bend)
  const point=at(s+ahead,g.l*.76)
  point.y=H(s)+(menu?1.152:.936+.22*drop)+following*.885+Math.tan(g.chaseGrade)*ahead*.43
  cam.lookAt(point)
  if(menu&&!mobile)cam.rotateY(.142)
  if(menu&&mobile)cam.rotateX(-.114)
  if(!menu&&mobile)cam.rotateX(-.034)
  cam.rotateZ(-lean*.153+shake*.006)
  cam.fov=menu?(mobile?69:61):(mobile?78:65.25)+velocity*8.9
 }
 cam.updateProjectionMatrix()
 lightAt(s)
 for(const b of blocks)b.obj.visible=cam.position.distanceToSquared(b.p)<b.r*b.r
}
const sound={
 start(){
  if(muted)return
  if(!this.ctx){
   const ctx=this.ctx=new AudioContext()
   const buf=this.buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
   const a=buf.getChannelData(0)
   for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
   const noise=(freq,q)=>{
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
    src.buffer=buf;src.loop=true;filter.type='lowpass';filter.frequency.value=freq;filter.Q.value=q;gain.gain.value=0
    src.connect(filter).connect(gain).connect(ctx.destination);src.start()
    return {gain:gain.gain,f:filter.frequency}
   }
   this.wind=noise(360,.18);this.grit=noise(1100,.42);this.rattle=noise(142,.8)
  }
  this.ctx.resume().catch(()=>{})
 },
 impact(volume){
  if(!this.ctx||muted)return
  const c=this.ctx,src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain()
  src.buffer=this.buf;f.frequency.value=164;f.Q.value=1.4
  g.gain.setValueAtTime(volume,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.198)
  src.connect(f).connect(g).connect(c.destination);src.start();src.stop(c.currentTime+.22)
 },
 update(){
  if(!this.ctx)return
  const v=muted||mode!=='riding'?0:game.v/22,t=this.ctx.currentTime
  const passage=sat(2.3-W(game.s)),gust=.905+.083*Math.sin(game.s*.82)+.052*Math.sin(game.s*6.2)
  this.wind.gain.setTargetAtTime(v*v*(.55+passage*.17)*gust,t,.065)
  this.wind.f.setTargetAtTime(167+652*v*gust,t,.086)
  this.rattle.gain.setTargetAtTime(game.air?0:v*game.vibration*(.25+Math.abs(game.bob)*15),t,.009)
  this.rattle.f.setTargetAtTime(105+82*v+Math.abs(game.bob)*2100,t,.007)
  this.grit.gain.setTargetAtTime(game.air?0:v*(stepAt(game.s)?.217:.068),t,.033)
  this.grit.f.setTargetAtTime(Math.max(135,520+293*v+game.bob*13600),t,.013)
 }
}

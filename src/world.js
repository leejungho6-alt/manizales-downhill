const $=id=>document.getElementById(id), V=T.Vector3, Q=T.Quaternion
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), lerp=(a,b,t)=>a+(b-a)*t, sat=x=>clamp(x,0,1)
const ease=t=>(t=sat(t),t*t*(3-2*t)), approach=(a,b,rate,dt)=>lerp(a,b,1-Math.exp(-rate*dt))
const PI=Math.PI, TAU=2*PI, UP=new V(0,1,0),RIGHT=new V(1,0,0),FORWARD=new V(0,0,-1)
let seed=92731
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const choose=arr=>arr[Math.floor(rand()*arr.length)]
function sample(s,k){
 const u=clamp(s*2+40,0,route.path.length-1.001),i=u|0
 return lerp(route.path[i][k],route.path[i+1][k],u-i)
}
const H=s=>sample(s,2),W=s=>sample(s,3)
function yaw(s,gap=1.3){return Math.atan2(sample(s+gap,0)-sample(s-gap,0),sample(s+gap,1)-sample(s-gap,1))}
function at(s,l=0,h=0){
 const a=yaw(s,.65)
 return new V(sample(s,0)+l*Math.cos(a),H(s)+h,-sample(s,1)+l*Math.sin(a))
}
const slope=(s,d=2.1)=>(H(s+d)-H(s-d))/(2*d)
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const sideAt=s=>new V(Math.cos(yaw(s)),0,Math.sin(yaw(s)))
const stepAt=s=>route.flights.find(([a,b])=>s>=a&&s<b)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(64,1,.035,16000)
const renderer=new T.WebGLRenderer({canvas:$('view'),antialias:false,powerPreference:'high-performance',alpha:false})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.setClearColor(0xc0d9e6)
scene.fog=new T.FogExp2(0xbbbfc2,.00172)
const pilot=new T.Group(),parts={},base={},blocks=[],details=[]
scene.add(pilot)
const sun=new T.DirectionalLight(0xfff2de,1.12),hemi=new T.HemisphereLight(0xe9eef5,0xcac2b9,1.98)
sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-24,right:24,top:23,bottom:-23,near:.7,far:145})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias=-.00019;sun.shadow.normalBias=.019
sun.shadow.radius=3.25
scene.add(sun,sun.target,hemi)
const lightOffset=new V(-20,51,18)
function lightAt(s){
 const p=at(s+10)
 sun.target.position.copy(p);sun.position.copy(p).add(lightOffset)
}
let resScale=1
function resize(){
 const w=window.innerWidth,h=window.innerHeight
 cam.aspect=w/h;cam.updateProjectionMatrix()
 renderer.setPixelRatio(resScale*Math.min(window.devicePixelRatio||1,1.45,Math.sqrt(1980000/(w*h))))
 renderer.setSize(w,h,false)
}
addEventListener('resize',resize);resize()
const material=(cfg={})=>new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,shadowSide:T.DoubleSide,...cfg})
const paint=material(),skyMat=material(),riderMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.46,metalness:.19,shadowSide:T.DoubleSide,envMapIntensity:.47})
// Keep a repeatable layout when the material set changes.
seed=3281611323
function sceneMesh(g,mat,cast=true,receive=true){
 const obj=new T.Mesh(g,mat)
 obj.castShadow=cast;obj.receiveShadow=receive;scene.add(obj);return obj
}
function trackBlock(obj,rad=125){
 obj.geometry.computeBoundingSphere()
 blocks.push({obj,p:obj.geometry.boundingSphere.center,r:obj.geometry.boundingSphere.radius+rad})
}
async function readMeshes(){
 const decompress=data=>new Response(new Blob([binary(data)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const [decoded,tagArray]=await Promise.all([standalone?decompress(packed):readAsset('data/geometry.bin'),standalone?decompress(tagData):readAsset('data/surfaces.bin'),loadScans()])
 const ids=new Uint8Array(tagArray)
 let tagIndex=0
 const lut=Array.from({length:256},(_,i)=>new T.Color(i*65793).r)
 let offset=0
 for(const {name,count,origin,center,unit} of meshes){
  const p=new Float32Array(count*3),c=new Float32Array(count*3)
  const xyz=offset%2?new Int16Array(decoded.slice(offset,offset+count*6)):new Int16Array(decoded,offset,count*3);offset+=6*count
  const col=new Uint8Array(decoded,offset,count);offset+=count
  const bike=!name.includes('.')&&name!=='Field'
  for(let i=0;i<count;i++){
   const k=i*3,j=i/3|0
   p[k]=xyz[i]*unit+center[0];p[k+1]=xyz[i+2*count]*unit+center[2];p[k+2]=-xyz[i+count]*unit-center[1]
   c[k]=lut[col[j]];c[k+1]=lut[col[j+count/3]];c[k+2]=lut[col[j+2*count/3]]
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.BufferAttribute(p,3))
  geom.setAttribute('color',new T.BufferAttribute(c,3))
  geom.computeVertexNormals()
  const mat=fitSurfaces(geom,ids.subarray(tagIndex,tagIndex+count/3),name,bike)
  tagIndex+=count/3
  const obj=sceneMesh(geom,mat,!name.startsWith('Surface')&&name!=='Field')
  obj.name=name;obj.position.set(origin[0],origin[2],-origin[1])
  if(bike){
   pilot.add(obj);parts[name]=obj;base[name]=obj.position.clone()
  }else trackBlock(obj,/^(Left|Right)/.test(name)?145:167)
 }
}
class Batch{
 constructor(){this.xyz=[];this.colors=[];this.indices=[]}
 quad(a,b,c,d,color,shade=1){
  const i=this.xyz.length/3,k=palette(color)
  this.xyz.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z,d.x,d.y,d.z)
  for(let j=0;j<4;j++)this.colors.push(k.r*shade,k.g*shade,k.b*shade)
  this.indices.push(i,i+1,i+2,i,i+2,i+3)
 }
 box(p,sx,sy,sz,col,a=0,noEnd=false){
  const u=new V(Math.cos(a),0,Math.sin(a)).multiplyScalar(sx*.5)
  const v=new V(-Math.sin(a),0,Math.cos(a)).multiplyScalar(sz*.5)
  const b=p.clone().addScaledVector(UP,-sy/2),h=UP.clone().multiplyScalar(sy)
  const corners=[b.clone().sub(u).sub(v),b.clone().sub(u).add(v),b.clone().add(u).add(v),b.clone().add(u).sub(v)]
  const tops=corners.map(p=>p.clone().add(h))
  for(let j=0;j<4;j++){let i=(j+1)%4;this.quad(corners[j],corners[i],tops[i],tops[j],col)}
  this.quad(...tops,col)
  if(!noEnd)this.quad(...corners.reverse(),col)
 }
 pole(a,b,r,col,n=5,rt=r){
  const d=b.clone().sub(a).normalize(),u=new V().crossVectors(d,Math.abs(d.y)>.91?RIGHT:UP).normalize(),v=new V().crossVectors(d,u)
  let last,high
  for(let i=0;i<=n;i++){
   const t=TAU*i/n,dir=u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v,Math.sin(t))
   const low=a.clone().addScaledVector(dir,r),top=b.clone().addScaledVector(dir,rt)
   if(i)this.quad(last,low,top,high,col)
   last=low;high=top
  }
 }
 mesh(mat=paint,cast=true,receive=true){
  if(!this.xyz.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));g.setIndex(this.indices);g.computeVertexNormals()
  return sceneMesh(g,mat,cast,receive)
 }
}
const colors=new Map()
function palette(k){if(!colors.has(k))colors.set(k,new T.Color(k));return colors.get(k)}
function fieldAt(x,z){
 const e=-x/route.scale,s=-z/route.scale-360
 const g=survey.land[Math.max(Math.abs(e),Math.abs(s))<1180?0:1],n=g.r*2/g.step+1
 const u=clamp((e+g.r)/g.step,0,n-1.01),v=clamp((s+g.r)/g.step,0,n-1.01)
 const k=(u|0)+n*(v|0)
 return lerp(lerp(g.z[k],g.z[k+1],u%1),lerp(g.z[k+n],g.z[k+n+1],u%1),v%1)-route.datum
}
function backdrop(){
 const g=new T.BufferGeometry(),p=[],idx=[],c=[]
 const M=192
 const coord=i=>Math.sign(i)*(Math.abs(i)<64?i*i*.32:1310+(Math.abs(i)-64)*71)
 for(let v=-M;v<=M;v++)for(let u=-M;u<=M;u++){
  const x=coord(u),z=coord(v)-430
  const d=Math.hypot(x,z+430)
  let y=fieldAt(x,z)-11
  y+=(rand()-.5)*Math.min(20,d*.01)
  if(d>1300)y=lerp(y,y*1.23+84,ease((d-1300)/2300))
  const color=palette(choose([0x43745a,0x427257,0x507753,0x608254,0x426953,0x6c874e]))
  p.push(x,y,z);c.push(color.r,color.g,color.b)
  const a=p.length/3-1,b=a-2*M-1
  if(u!==-M&&v!==-M)idx.push(b-1,a-1,b,b,a-1,a)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals()
 const distant=material()
 distant.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <fog_fragment>',`gl_FragColor.rgb=mix(gl_FragColor.rgb, vec3(.56,.615,.648),1.-exp(-vFogDepth*.00077));`)}
 sceneMesh(g,distant,false,false)
 const town=new Batch(),roofs=[0x99604b,0xbd725a,0x8c8177,0xbfb5a0,0x9a6755,0xae5431],walls=[0xc39373,0xded0af,0xf1e7dd,0xe5b786,0xb87c5a]
 const street=route.path.filter((_,i)=>i%10===0)
 function close(x,z,r){return street.some(pt=>(pt[0]-x)**2+(pt[1]+z)**2<r*r)}
 for(const [east,south,w,d,a,f] of survey.buildings){
  const x=-east*route.scale,z=-south*route.scale
  if(close(x,z,14+.55*Math.hypot(w,d))||Math.abs(x+170)<50&&z< -780||w>48||d>45)continue
  let h=fieldAt(x,z)+((f||choose([1,1,2,2,3]))*2.93)
  if(close(x,z,63))h-=3.5
  const a0=-a
  town.box(new V(x,h-42,z),w*1.1,84,d*1.1,choose(walls),a0,true)
  if(Math.abs(x)<655&&z> -1420&&Math.max(w,d)>5){
   // The surrounding blocks have recessed window strips and a roof fascia.
   const xc=Math.cos(a0),zc=Math.sin(a0)
   for(const q of [-1,1]){
    const off=d*.55+.014
    for(let f=0;f<2;f++){
     const wallpt=(u,v)=>new V(x+xc*u-zc*off*q,h-.9-3*f+v,z+zc*u+xc*off*q)
     const span=.397*w
     town.quad(wallpt(-span,0),wallpt(span,0),wallpt(span,-1.02),wallpt(-span,-1.02),0x44555a)
    }
   }
  }
  town.quad(...[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>new V(x+i*w*.56*Math.cos(a0)-j*d*.56*Math.sin(a0),h+.22,z+j*d*.56*Math.cos(a0)+i*w*.56*Math.sin(a0))),choose(roofs))
 }
 for(let i=0;i<3900;i++){
  const x=rand()*3800-1900,z=-rand()*2000-930,y=fieldAt(x,z)
  if((Math.abs(x)<900&&z> -1570)||y< -230||Math.sin(x*.011+z*.002)+Math.cos(z*.007)<-.07)continue
  const h=3+rand()*8;town.box(new V(x,y+h-42,z),9+rand()*12,84,13,choose(walls),.1,true)
 }
 town.mesh(skyMat,false,false)
}

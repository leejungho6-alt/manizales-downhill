// Material slot numbers are shared with blender/surfaces.py and pack.py.
const names=[null,'concrete_floor_worn_02','asphalt_02','asphalt_04','painted_plaster_wall','terracotta_floor_tiles','brick_wall_11','painted_metal_shutter','denim_fabric_03','grass_ground',null,'asphalt_04','concrete_moss','dirty_concrete']
const repeats=[1,2.15,3.1,4.04,2.22,2.08,3.68,2.96,.31,3.7,1,1.86,3,3]
const surfaces=[],maps={}
function binary(str){
 const b=atob(str),arr=new Uint8Array(b.length)
 for(let i=0;i<b.length;i++)arr[i]=b.charCodeAt(i)
 return arr
}
// Radiance scanline RLE -> linear RGB. Keep values above white for the skylight.
function environment(bytes){
 let at=0
 function readLine(){const start=at;while(at<bytes.length&&bytes[at]!==10)at++
  return new TextDecoder().decode(bytes.subarray(start,at++))}
 while(readLine()!==''){}
 const [,h,,w]=readLine().split(' ').map(Number)
 const pixels=new Uint16Array(w*h*4),scan=new Uint8Array(w*4)
 for(let row=0;row<h;row++){
  if(bytes[at]!==2||bytes[at+1]!==2||bytes[at+2]*256+bytes[at+3]!==w)throw Error('Invalid RGBE scanline')
  at+=4
  for(let i=0;i<w*4;){
   const c=bytes[at++]
   if(!c)throw Error('Missing sky data')
   if(c>128){const count=c-128;scan.fill(bytes[at++],i,i+count);i+=count}
   else{scan.set(bytes.subarray(at,at+c),i);i+=c;at+=c}
  }
  for(let i=0;i<w;i++){
   const j=((h-1-row)*w+i)*4,sc=2**(scan[i+3*w]-136)
   for(let ch=0;ch<3;ch++)pixels[j+ch]=T.DataUtils.toHalfFloat(Math.min(100,scan[i+w*ch]*sc))
   pixels[j+3]=15360
  }
 }
 const sky=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.HalfFloatType)
 sky.colorSpace=T.LinearSRGBColorSpace;sky.mapping=T.EquirectangularReflectionMapping
 sky.needsUpdate=true;sky.minFilter=sky.magFilter=T.LinearFilter
 scene.background=scene.environment=sky
 scene.backgroundRotation.y=2.05;scene.environmentRotation.y=2.05
 scene.backgroundIntensity=.98;scene.environmentIntensity=.29
}
async function readAsset(path){
 const res=await fetch(path)
 if(!res.ok)throw Error(path+' '+res.status)
 return res.arrayBuffer()
}
async function loadScans(){
 let done=0
 const progress=()=>{$('loading-msg').textContent='코스 재질을 불러오는 중  '+(++done)+' / '+Object.keys(scans).length}
 const texLoader=new T.TextureLoader()
 await Promise.all(Object.keys(scans).map(async name=>{
  if(name==='clouds'){environment(standalone?binary(scans.clouds):new Uint8Array(await readAsset(scans.clouds)));progress();return}
  const tex=await texLoader.loadAsync(standalone?'data:image/jpeg;base64,'+scans[name]:scans[name])
  if(name.endsWith('_diff'))tex.colorSpace=T.SRGBColorSpace
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=name.endsWith('_diff')?6:3
  maps[name]=tex;progress()
 }))
 $('loading-msg').textContent='코스와 자전거를 준비하고 있습니다'
 for(let i=0;i<names.length;i++)surfaces.push(scanMaterial(i))
}
function scanMaterial(i){
 const name=names[i]
 if(i===0)return paint
 const arm=maps[name+'_arm']||null,nor=maps[name+'_nor']||null
 const mat=new T.MeshStandardMaterial({map:maps[name+'_diff']||null,side:T.DoubleSide,shadowSide:T.DoubleSide,
   roughnessMap:arm,aoMap:arm,aoMapIntensity:.84,normalMap:nor,vertexColors:true,
   roughness:i===10?.24:i===7?.56:i===8?.89:.92,metalness:i===10?.43:i===7?.19:.015,
   envMapIntensity:i===10?.48:.26})
 mat.normalScale.setScalar(i===1?.82:i===2?.73:i===4?1.19:.79)
 mat.customProgramCacheKey=()=>'manizales-'+i
 mat.onBeforeCompile=sh=>{
  sh.uniforms.dirty={value:maps.dirty_concrete_diff}
  sh.uniforms.moss={value:maps.concrete_moss_diff}
  sh.uniforms.gravel={value:maps.asphalt_04_diff}
  sh.vertexShader='attribute float halfWidth;varying float vergeWidth;attribute float ledge;varying float treadUv;attribute vec2 exposureAt; varying vec2 exposure; varying vec3 pos;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvergeWidth=halfWidth;treadUv=ledge;exposure=exposureAt;pos=position;')
  const street=i<=3||i===12||i===13
  let frag=''
  if(street)frag=`
   vec2 f=pos.xz*.274+pos.y*.11;
   float grime=texture2D(dirty,f).g*4.3;
   vec3 grit=texture2D(gravel,f*.47).rgb*4.27;
   float edge=max(0.,vergeWidth-abs(exposure.x));
   float verge=1.-smoothstep(.03,.385,edge);
   float streak=1.-smoothstep(.06,.57,edge+.147*sin(exposure.y*1.27));
   float dapple=texture2D(dirty,f*.173).r*3.9;
   diffuseColor.rgb*=clamp(.62+grime*.31+dapple*.093,.45,1.32)*(.77+grit*.23);
   diffuseColor.rgb*=1.-.219*verge-.133*streak;
   if(treadUv>=0.){
     float occluded=exp(-treadUv*8.);
     float scuff=smoothstep(.79,.96,treadUv);
     diffuseColor.rgb*=1.-.52*occluded+scuff*.16;
   }
   ${i===1||i===12?`vec3 green=texture2D(moss,f*.97).rgb;
   float mossy=clamp(verge+.85-grime*.86,0.,1.);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.46,.535,.33)+green*.21,.74*mossy);`:''}
   ${i===2||i===3?`float crack=abs(fract((exposure.y+.062*sin(pos.x*.92)+.056*grime)/4.11)-.5);
   float strip=1.-smoothstep(.0006,.0019+fwidth(crack)*.85,crack);
   diffuseColor.rgb*=1.-strip*.52;`:''}
   ${i===13?'diffuseColor.rgb*=clamp(.17+grime*.93,.12,1.);':''}
   `
  if(i===4||i===6||i===7)frag=`
    vec2 uv=vMapUv;
    float streaks=texture2D(dirty,uv*vec2(2.6,.34)).g*4.3;
    float wear=texture2D(dirty,uv*.856).r*3.77;
    float dust=1.-smoothstep(.29,2.36,exposure.x);
    diffuseColor.rgb*=clamp(.325+.23*streaks+.516*wear,.54,1.35);
    diffuseColor.rgb*=1.-dust*clamp(.69-streaks*.284,.04,.77);
    diffuseColor.rgb+=vec3(.019,.018,.016)*min(wear,1.);`
  if(i===8)frag=`diffuseColor.rgb*=.68+.37*clamp(texture2D(dirty,vMapUv*.079).g*4.3,.41,1.6);`
  if(i===9)frag=`diffuseColor.rgb*=.61+texture2D(moss,vMapUv*.49).g*4.;`
  sh.fragmentShader='varying float treadUv;varying float vergeWidth;uniform sampler2D dirty,moss,gravel; varying vec2 exposure; varying vec3 pos;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+frag)
 }
 return mat
}
const gains=[[1,1,1],[2.29,2.94,4.22],[6.17,6.3,6.54],[3.27,3.42,3.68],[1.89,2.06,2.13],[6.04,5.2,5.8],[2.3,2.4,2.8],[3.42,3.25,3.13],[19.4,8.25,4.44],[4.6,5.2,7.7],[.89,.92,1.0],[3.38,3.48,3.83],[5.41,5.93,9],[2.49,2.68,3.03]]
function fitSurfaces(g,tags,name,bike){
 const {position,color,normal}=g.attributes,xyz=position.array,n=normal.array,c=color.array
 const groups=Array.from(names,()=>[]),uv=new Float32Array(position.count*2),aux=new Float32Array(uv.length)
 const wall=/^(Left|Right)/.test(name),road=name.startsWith('Surface')
 let station=0
 function nearest(x,z){
  let best=Infinity,id=0
  for(let i=0;i<route.path.length;i+=10){
   const q=route.path[i],sq=(q[0]-x)**2+(q[1]+z)**2
   if(sq<best){best=sq;id=i}
  }
  for(let i=Math.max(0,id-10);i<=Math.min(route.path.length-1,id+10);i++){
   const q=route.path[i],sq=(q[0]-x)**2+(q[1]+z)**2
   if(sq<best){best=sq;id=i}
  }
  return (id-40)*.5
 }
 // Use the local station for road drainage and layered dirt. Inspect only nearby samples.
 const start=road?nearest(xyz[0],xyz[2])-4:0
 const datum=[],ledge=new Float32Array(position.count).fill(-1)
 for(let i=0;i<position.count;i+=3){
  const id=tags[i/3]
  groups[id].push(i,i+1,i+2)
  const k=i*3,dx=n[k],dy=n[k+1],dz=n[k+2],vert=Math.abs(dy)<.67
  const norm=Math.max(.00001,Math.hypot(dx,dz)),size=repeats[id]
  if(wall&&id!==0)station=nearest(xyz[k],xyz[k+2])
  for(let j=i;j<i+3;j++){
   const off=j*3,x=xyz[off],y=xyz[off+1],z=xyz[off+2]
   uv[2*j]=(vert?(-dz*x+dx*z)/norm:x)/size
   uv[2*j+1]=(vert?y:-z)/size
   if(road){
    let best=Infinity
    for(let m=0;m<125;m++){
     const st=start+.5*m,q=route.path[clamp(Math.round(2*st+40),0,route.path.length-1)]
     const sq=(q[0]-x)**2+(q[1]+z)**2
     if(sq<best){best=sq;station=st}
    }
    const t=yaw(station,.75),a=sample(station,0),b=sample(station,1)
    const offset=(x-a)*Math.cos(t)+(z+b)*Math.sin(t)
    aux[2*j]=offset;aux[2*j+1]=station+(x-a)*Math.sin(t)-(z+b)*Math.cos(t)
    datum.push(W(station))
   }else if(wall)aux[2*j]=y-H(station)
   for(let ch=0;ch<3;ch++){
    let col=c[off+ch]
    if(id===6)col=.62+col*.17
    if(id===5)col=[.46,.69,.69][ch]
    c[off+ch]=col*gains[id][ch]
   }
  }
  if(road&&id===1&&Math.abs(dy)>.997){
   const centre=(aux[i*2+1]+aux[i*2+3]+aux[i*2+5])/3
   const f=stepAt(centre)
   if(f){
    const period=(f[1]-f[0])/f[2],start=f[0]+period*Math.floor((centre-f[0])/period)
    for(let j=i;j<i+3;j++)ledge[j]=sat((aux[j*2+1]-start)/period)
   }
  }
 }
 const idx=[]
 for(let i=0;i<groups.length;i++)if(groups[i].length){
  g.addGroup(idx.length,groups[i].length,i)
  for(let j of groups[i])idx.push(j)
 }
 g.setIndex(idx);g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('exposureAt',new T.BufferAttribute(aux,2))
 if(road)g.setAttribute('halfWidth',new T.Float32BufferAttribute(datum,1))
 g.setAttribute('ledge',new T.BufferAttribute(ledge,1))
 if(bike){
  // Preserve hard edges between parts while smoothing the helmet, tires and limbs.
  const buckets=new Map(),raw=n.slice()
  for(let j=0;j<n.length;j+=3){
   const id=[xyz[j],xyz[j+1],xyz[j+2]].map(v=>Math.round(2e4*v)).join('/')
   if(!buckets.has(id))buckets.set(id,[])
   buckets.get(id).push(j)
  }
  for(const arr of buckets.values())for(const i of arr){
   let x=0,y=0,z=0
   for(const j of arr)if(raw[i]*raw[j]+raw[i+1]*raw[j+1]+raw[i+2]*raw[j+2]>.54){
    x+=raw[j];y+=raw[j+1];z+=raw[j+2]
   }
   const len=Math.hypot(x,y,z)||1
   n[i]=x/len;n[i+1]=y/len;n[i+2]=z/len
  }
  if(groups[0].length===position.count)return riderMat
 }
 return surfaces
}

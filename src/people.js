// Spectators are built in local metres, +X facing the fences. Reuse the same
// indexed meshes along the route and switch to simpler silhouettes at distance.
const people=[],audience=[],skinTones=[0xca845d,0xaf704c,0x9b5f41,0xeaad82,0xd89770,0x8c543c,0x744636,0xe7b898]
const fabric=[0xe3b949,0xe9e6dc,0xbe4239,0x252835,0x222731,0x4c7a9c,0x974a62,0xe6e5e0,0x227960,0x434955,0x554a65,0x76a0a7,0x813a38,0x314c69,0x161b23,0xcac1aa]
function watcher(b,s,sign,offset){
 if(sign===-1&&s>=579&&s<642)return
 const stand=s>1146?0:.145
 const pos=at(s,sign*(W(s)+offset),stand)
 const scale=.898+rand()*.157,body=.88+rand()*.218
 const angle=-yaw(s)+(sign===1?PI:0)+sign*(.12+rand()*.71)
 const matrix=new T.Matrix4().makeRotationY(angle).scale(new V(body,scale,body)).setPosition(pos)
 let variant=Math.floor(rand()*16)
 if(people.slice(-4).some(q=>q.variant===variant))variant=(variant+5)%16
 people.push({s,matrix,pos,variant,swatch:choose(fabric)})
 rand()
}
function spectator(v,near){
 const xyz=[],colors=[],indices=[],cloth=[]
 const face=skinTones[(v*5+(v>>3))%8],hair=[0x191717,0x302725,0x473028,0x302122,0x312721,0x15171a,0x503427][v%7]
 const trouser=[0x363f4c,0x464447,0x394966,0x232936,0x514b48,0x23262b][v%6]
 const top=0xffffff
 const cap=v%4===1||v%7===0,longHair=v%5===0||v%7===3
 const phone=v%4===2||v===12,cheer=(v%5===3||v===9)&&!phone
 // A ring describes centre, front radius, lateral radius and occlusion.
 function loft(col,rings,n=near?12:6,wrinkle=0){
  const color=palette(col)
  let index=xyz.length/3
  for(let j=0;j<rings.length;j++){
   const [x,y,z,rx,rz=rx,shade=1]=rings[j]
   for(let i=0;i<n;i++){
    const theta=i*TAU/n,a=Math.cos(theta),b=Math.sin(theta),fold=wrinkle*Math.cos(theta*5+j*.57)
    xyz.push(x+rx*a*(1+fold),y+fold*.066,z+rz*b*(1+fold))
    const f=shade*(1+fold*1.37)
    colors.push(color.r*f,color.g*f,color.b*f);cloth.push(col===top?1:0)
    if(j){const u=index+i,t=index+(i+1)%n;indices.push(u-n,u,t,t,t-n,u-n)}
   }
   index+=n
  }
 }
 function ball(col,x,y,z,rx,ry,rz,n=near?9:5,r=near?6:3,shadow=1){
  const rings=[]
  for(let k=0;k<=r;k++){
   const theta=(k/r-.5)*PI,radius=Math.max(.006,Math.cos(theta))
   rings.push([x,y+ry*Math.sin(theta),z,rx*radius,rz*radius,shadow*(.89+.13*Math.sin(theta))])
  }
  loft(col,rings,n)
 }
 function limb(col,start,end,r,rt){
  const a=new V(...start),b=new V(...end),dir=b.clone().sub(a).normalize()
  const u=new V().crossVectors(dir,Math.abs(dir.y)>.86?RIGHT:UP).normalize(),w=new V().crossVectors(dir,u)
  const n=near?9:5,m=xyz.length/3,c=palette(col)
  for(let j=0;j<2;j++)for(let i=0;i<n;i++){
   const theta=i*TAU/n,rad=j?rt:r
   const q=(j?b:a).clone().addScaledVector(u,rad*Math.cos(theta)).addScaledVector(w,rad*Math.sin(theta))
   xyz.push(q.x,q.y,q.z);colors.push(c.r,c.g,c.b);cloth.push(col===top?1:0)
   if(j){const d=m+i,e=m+(i+1)%n;indices.push(d,e,e+n,e+n,d+n,d)}
  }
 }
 for(const k of [-1,1]){
  const l=k*(.128+.042*Math.cos(v*.75+k)),x=k*.052*Math.cos(v)
  loft(trouser,[[x,.085,l,.053,.054,.59],[x,.146,l,.072,.065],[x,.43,l,.078,.071,.86],[x+.017,.493,l,.081,.074],[0,.626,k*.099,.09,.084],[0,.873,k*.088,.116,.093,.72],[0,.925,k*.088,.086,.071,.46]],near?9:5,.049)
  ball(v%2?0x26232a:0xc7c7be,x+.049,.067,l,.148,.071,.064)
  if(near)ball(0xaca79b,x+.047,.026,l,.154,.022,.067)
 }
 const chest=.084+(v%3)*.011
 loft(top,[[0,.788,0,.1,.145,.39],[0,.802,0,.139,.192,.83],[.011,.868,0,.148,.194],[.023,.89,0,.138,.182,.71],[.028,.931,0,.146,.185],[.032,1.03,0,.126,.168,.92],[.052,1.131,0,.139,.186],[chest*.83,1.255,0,.147,.198],[chest,1.345,0,.128,.219,.944],[chest,1.393,0,.092,.218],[chest,1.441,0,.084,.12,.77],[chest,1.451,0,.073,.079,.55]],near?17:7,.041)
 loft(face,[[chest,1.413,0,.066,.064,.29],[chest+.021,1.498,0,.065,.061,.43],[chest+.028,1.559,0,.064,.06,.7]])
 const h=chest+.036
 if(near){
  // Collar seam, embroidered chest insignia, folds across the lower shirt.
  loft(v%3===1?0x25323a:top,[[chest,1.431,0,.093,.14,.64],[chest+.006,1.451,0,.09,.11,.52],[chest+.014,1.458,0,.078,.078,.64]])
  if(v%3!==2){
   ball(0xc6b8a0,chest+.115,1.299,-.087,.009,.028,.026)
   ball(0x33363d,chest+.117,1.302,-.087,.009,.021,.019)
  }
 }
 if(longHair)ball(hair,h-.061,1.523,0,.103,.213,.129)
 loft(face,[[h+.057,1.491,0,.035,.034,.44],[h+.031,1.505,0,.074,.061,.83],[h+.007,1.548,0,.106,.075],[h+.008,1.591,0,.108,.088],[h+.003,1.62,0,.105,.088,.79],[h,1.652,0,.111,.088,.94],[h,1.701,0,.099,.087,.73],[h-.009,1.746,0,.044,.049,.58]])
 ball(hair,h-.028,1.676,0,.122,.093,.106)
 ball(hair,h-.067,1.623,0,.07,.091,.093)
 if(near){
  if(!cap)for(let i=0;i<7;i++){
   const t=i*.84+v*.7
   ball(hair,h-.018+.078*Math.cos(t),1.702+Math.cos(i*4.1)*.017,.065*Math.sin(t),.061,.058,.052,8,5)
  }
  const glasses=v%3===0||v===7
  for(const k of [-1,1]){
   ball(face,h-.004,1.59,k*.089,.019,.035,.016)
   if(glasses){
    ball(0x10171e,h+.108,1.615,k*.046,.018,.031,.047,10,6)
    limb(0x1a1c1e,[h-.008,1.616,k*.093],[h+.108,1.625,k*.084],.005,.006)
   }else{
    ball(0x643d33,h+.098,1.614,k*.041,.012,.01,.022,7,4)
    ball(0xc6aaa0,h+.101,1.613,k*.04,.0115,.0064,.016,7,4)
    ball(0x211a19,h+.11,1.613,k*.04,.005,.006,.006,6,4)
    limb(hair,[h+.108,1.636,k*.021],[h+.088,1.634,k*.068],.0074,.0058)
   }
  }
  ball(face,h+.115,1.586,0,.022,.027,.017,9,6)
  if(glasses)limb(0x171822,[h+.126,1.616,-.027],[h+.126,1.616,.027],.005,.005)
  if(v%4===3)ball(hair,h+.033,1.512,0,.082,.029,.061)
  ball(0x643733,h+.109,1.544,0,.008,cheer?.017:.006,.03)
  if(cheer)ball(0xc0af95,h+.114,1.549,0,.005,.006,.024)
 }
 if(cap){
  const color=[0xb12e27,0x283241,0xe1d9c8,0x343738,0x455875,0xd3c7ac][v%6]
  loft(color,[[h,1.658,0,.123,.105,.62],[h,1.68,0,.129,.109],[h,1.742,0,.108,.097],[h,1.781,0,.04,.037],[h,1.784,0,.001,.001]])
  ball(color,h+.126,1.663,0,.096,.011,.099)
 }
 for(const k of [-1,1]){
  const high=cheer&&(k>0||v%2===0)
  const hand=phone?[.462,1.525,k*.058]:high?[.242,1.922,k*.363]:[.419,.968+.051*Math.sin(k+v),k*.137]
  const elbow=phone?[.234,1.222,k*.281]:high?[.166,1.626,k*.363]:[.144,1.076,k*.258]
  const shoulder=[chest,1.34,k*.18]
  const cuff=shoulder.map((q,i)=>lerp(q,elbow[i],.614))
  ball(top,...shoulder,.092,.09,.084)
  limb(top,shoulder,cuff,.091,.079)
  ball(top,...cuff,.075,.063,.071)
  limb(face,cuff,elbow,.067,.049)
  ball(face,...elbow,.051,.054,.052)
  limb(face,elbow,hand,.057,.035)
  ball(face,...hand,.05,.06,.041)
  if(near){
   ball(face,hand[0]+.016,hand[1]+.031,hand[2]-.033*k,.041,.022,.02)
   for(let i=0;i<4;i++)ball(face,hand[0]+.032,hand[1]+(i-2)*.018,hand[2],.027,.013,.038,5,3)
   if(v%3===1&&k===1)limb(0x202323,hand.map((q,i)=>lerp(q,elbow[i],.16)),hand.map((q,i)=>lerp(q,elbow[i],.25)),.043,.047)
  }
 }
 if(phone){
  loft(0x191e21,[[.475,1.496,0,.012,.044],[.475,1.657,0,.012,.044],[.475,1.659,0,.001,.041]],8)
  if(near)ball(0x647683,.489,1.635,.02,.004,.008,.008)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('fabric',new T.Float32BufferAttribute(cloth,1))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
function seatCrowd(){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 mat.onBeforeCompile=sh=>{
  sh.vertexShader='attribute float fabric;varying vec3 bodyCoord;varying float shirt;uniform float swayTime;\n'+sh.vertexShader
   .replace('#include <color_vertex>',`vColor=color*mix(vec3(1.),instanceColor,fabric);shirt=fabric;bodyCoord=position;`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
     float phase=dot(instanceMatrix[3].xz,vec2(7.48,13.01));
     transformed.x+=.014*smoothstep(.63,1.65,position.y)*sin(phase+swayTime*2.7);
     transformed.z+=.073*smoothstep(1.51,1.99,position.y)*sin(phase+swayTime*6.17);`)
  sh.uniforms.swayTime=crowdClock;sh.uniforms.weave={value:maps.denim_fabric_03_diff}
  sh.fragmentShader='uniform sampler2D weave;varying vec3 bodyCoord;varying float shirt;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 uv=vec2(bodyCoord.z+bodyCoord.x,bodyCoord.y);
   float thread=texture2D(weave,uv*2.09).b;
   diffuseColor.rgb*=mix(1.,clamp(.56+thread*1.65,.66,1.35),shirt);`)
 }
 for(let i=0;i<32;i++){
  const near=i<16,mesh=new T.InstancedMesh(spectator(i%16,near),mat,192)
  mesh.frustumCulled=false;mesh.castShadow=near;mesh.receiveShadow=near
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.count=0;mesh.setColorAt(0,palette(fabric[0]))
  scene.add(mesh);audience.push(mesh)
 }
}
const crowdClock={value:0}
function updateCrowd(){
 crowdClock.value=realTime
 for(const mesh of audience)mesh.count=0
 for(const q of people){
  const d=cam.position.distanceToSquared(q.pos)
  if(d>104*104||q.s<game.s-8)continue
  const mesh=audience[q.variant+(d<12*12?0:16)]
  const i=mesh.count++
  mesh.setColorAt(i,palette(q.swatch));mesh.setMatrixAt(i,q.matrix)
 }
 for(const mesh of audience){
  mesh.visible=mesh.count>0
  if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
 }
}

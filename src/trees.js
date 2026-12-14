// Use the lower frond of the Jacaranda atlas. Cards have individual branch
// directions and inclinations, and are culled in small groups along the park.
const canopies=new Map(),limbs=new Batch(),masonry=new Batch()
let treeSeed=34917
function twigRandom(){return (treeSeed=Math.imul(treeSeed,1664525)+1013904223>>>0)/4294967296}
function branch(root,tip,width,shade){
 const id=Math.floor(root.z/32)
 if(!canopies.has(id))canopies.set(id,new Batch())
 const b=canopies.get(id)
 const tangent=tip.clone().sub(root).normalize()
 const widthDir=new V().crossVectors(tangent,Math.abs(tangent.y)>.95?RIGHT:UP).normalize()
 widthDir.applyAxisAngle(tangent,(twigRandom()-.43)*2.83).multiplyScalar(width)
 b.quad(root.clone().sub(widthDir),tip.clone().sub(widthDir),tip.clone().add(widthDir),root.clone().add(widthDir),0xbce4c6,shade)
}
function cluster(b,p,x,y,z,color){
 const f=twigRandom
 const n=x>.9?28:19
 for(let i=0;i<n;i++){
  const theta=i*2.4,alt=-.72+f()*1.71,d=Math.sqrt(1-alt*alt)
  const dir=new V(d*x*Math.cos(theta),alt*y,d*z*Math.sin(theta))
  const tip=p.clone().addScaledVector(dir,.76+f()*.65)
  const anchor=p.clone().addScaledVector(dir,-.13)
  branch(anchor,tip,(.23+.11*f())*x,.65+.61*f()+.54*alt)
  if(i%3===0&&x>.88)limbs.pole(anchor,p.clone().lerp(tip,.63),.013*x,0x988671,4,.005*x)
 }
}
function tree(b,p,r,palm=false){
 const top=p.clone().add(new V((rand()-.5)*r,2.96*r,(rand()-.5)*r))
 const knot=p.clone().lerp(top,.603).add(new V(-.06*r,0,.08*r))
 limbs.pole(p,knot,.161*r,0xc9b398,10,.103*r)
 limbs.pole(knot,top,.105*r,0xd2c8b7,9,.046*r)
 if(palm){
  for(let j=0;j<28;j++){
   const a=j*2.4,h=(rand()-.54)*2.29*r,dir=new V(Math.cos(a),0,Math.sin(a))
   const point=top.clone().addScaledVector(dir,r*1.06).addScaledVector(UP,.476*r+h*.46)
   const end=top.clone().addScaledVector(dir,r*(1.56+rand()*.63)).addScaledVector(UP,h)
   limbs.pole(top,point,.021*r,0xb6b185,5,.012*r)
   branch(top,point,.225*r,1.22);branch(point,end,.325*r,1.06)
  }
 }else for(let j=0;j<14;j++){
  const a=j*2.4,rad=(.41+rand()*1.18)*r
  const q=top.clone().add(new V(Math.cos(a)*rad,r*(.59+rand()*1.64)-rad*.73,Math.sin(a)*rad))
  const base=knot.clone().lerp(top,rand())
  const fork=base.clone().lerp(q,.63).addScaledVector(UP,.166*r)
  limbs.pole(base,fork,.047*r,0x998570,6,.026*r)
  limbs.pole(fork,q,.026*r,0xab9480,5,.011*r)
  cluster(b,q,r*(.788+rand()*.515),.92*r,r*.951,0)
 }
}
function texturedProps(b,tex,scale,gain=1){
 if(!b.xyz.length)return
 const mesh=b.mesh(material({map:tex})),g=mesh.geometry
 const {normal,position,color}=g.attributes,uv=[]
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),z=position.getZ(i),y=position.getY(i)
  uv.push((Math.abs(normal.getX(i))>.63?z:x)/scale,y/scale)
  color.setXYZ(i,color.getX(i)*gain,color.getY(i)*gain,color.getZ(i)*gain)
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
}
function greenery(){
 texturedProps(limbs,maps.jacaranda_branches_diff,2.22,1.46)
 texturedProps(masonry,maps.concrete_moss_diff,2.57,4.41)
 const mat=material({map:maps.jacaranda_diff,alphaMap:maps.jacaranda_leaves_alpha,alphaTest:.31,alphaToCoverage:true})
 for(const batch of canopies.values()){
  const g=batch.mesh(mat,false,true),uv=[]
  for(let i=0;i<batch.xyz.length;i+=12)uv.push(.991,.008,.22,.008,.22,.399,.991,.399)
  g.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  trackBlock(g,132)
 }
 canopies.clear()
}

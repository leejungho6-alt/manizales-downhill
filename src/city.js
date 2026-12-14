// Screen-printed race banners, shop signs and course markings.
function poster(draw,w=768,h=160){
 const sheet=document.createElement('canvas');sheet.width=w;sheet.height=h
 const ctx=sheet.getContext('2d');draw(ctx,w,h)
 const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,transparent:false,alphaTest:.3})
}
function lettering(title,bg,fg,accent=true){
 return poster((g,w,h)=>{
  g.fillStyle=bg;g.fillRect(0,0,w,h)
  g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font=accent?'700 74px Georgia, serif':'700 94px Arial, sans-serif' 
  g.fillText(title,w/2,87,accent?572:688)
  if(accent){
   g.globalAlpha=.65;g.lineWidth=2;g.strokeStyle=fg
   for(let y of [17,h-17]){g.beginPath();g.moveTo(13,y);g.lineTo(w-13,y);g.stroke()}
   for(let x of [52,w-52]){
    g.beginPath();g.moveTo(x-30,97);g.lineTo(x-5,58);g.lineTo(x+4,76);g.lineTo(x+15,68);g.lineTo(x+30,97);g.closePath();g.stroke()
   }
   for(let i=0;i<w;i++){
    g.globalAlpha=.019+.038*(1+Math.sin(i*.106+Math.sin(.07*i)*2.57))+.014*Math.sin(i*1.52)
    g.fillStyle='#000';g.fillRect(i,0,1,h)
   }
   for(let j=0;j<8;j++)for(let y of [9,h-9]){
    const x=8+(w-16)*j/7
    g.globalAlpha=.84;g.fillStyle='#a59982';g.beginPath();g.arc(x,y,4.65,0,TAU);g.fill()
    g.fillStyle='#251e17';g.beginPath();g.arc(x,y,2.91,0,TAU);g.fill()
   }
   g.globalAlpha=1
  }
 })
}
const prints=[
 lettering('MANIZALES','#ad172a','#ece4cf'),lettering('Caldas','#036342','#f1eadb'),
 lettering('Manizales','#212423','#efe8d2'),lettering('CALDAS','#09583f','#e6e3d3'),
 lettering('CERVANTES','#155a75','#fcebd3'),lettering('ARRAYANES','#04734f','#fcebd3'),
 lettering('META','#112133','#ffcb2d'),lettering('PARE','#777471','#f7f4e5',false),
 ...['‹‹‹','›››'].map(txt=>lettering(txt,'#ffd02c','#111b24',false)),
 lettering('PANADERÍA','#bc4129','#fff6dd',false),lettering('FERRETERÍA','#104473','#ffdf73',false),
 lettering('LA ESQUINA','#208077','#fff4d4',false),lettering('CAFÉ  CALDAS','#76301d','#f7dfb6',false)]
class Boards{
 constructor(){this.list={}}
 put(id,a,b,c,d){
  const v=this.list[id]??=[]
  const pts=[a,b,c,a,c,d];for(const p of pts)v.push(p.x,p.y,p.z)
 }
 draw(){
  for(const [id,pts] of Object.entries(this.list)){
   const g=new T.BufferGeometry(),uv=[]
   for(let i=0;i<pts.length;i+=18)uv.push(0,0,1,0,1,1,0,0,1,1,0,1)
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
   if(+id<4)prints[id].onBeforeCompile=sh=>{
    sh.uniforms.wear={value:maps.dirty_concrete_diff}
    sh.fragmentShader='uniform sampler2D wear;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
     vec2 fabricUV=vMapUv;
     vec2 creaseUV=vec2(fabricUV.x*3.7,fabricUV.y);
     float folds=sin(creaseUV.x*17.34+creaseUV.y*4.66+2.55*sin(creaseUV.x*5.01+creaseUV.y*3.66));
     fabricUV.y+=.025*(1.-fabricUV.y)*sin(fabricUV.x*11.4)+.007*folds;
     float marks=texture2D(wear,creaseUV*.75).g;
     diffuseColor*=texture2D(map,clamp(fabricUV,vec2(.002),vec2(.998)));
     diffuseColor.rgb*=clamp(.79+marks*.72+folds*.113,.61,1.2)*(.72+.29*creaseUV.y);
     diffuseColor.rgb+=vec3(.017,.015,.013)*smoothstep(.23,.46,marks);`)
   }
   trackBlock(sceneMesh(g,prints[id],false),117)
  }
 }
}
const leaf=[0x395e32,0x487437,0x63843e,0x334e30,0x71973c,0x859741]
function festival(){
 const boards=new Boards()
 const onRoad=(s,sign,l,h)=>at(s,sign*(W(s)+l),h)
 function fence(b,s,end,sign,color){
  const pt=(t,h,l=.069)=>onRoad(t,sign,l,h)
  const rail=0xddae37
  b.pole(pt(s,.06),pt(s,1.073),.029,rail)
  b.pole(pt(s,1.057),pt(end,1.057),.032,rail)
  b.pole(pt(s,.226),pt(end,.226),.028,rail)
  b.pole(pt(s,.17,-.159),pt(s,.17,.29),.035,0x363d41)
  if(color!=null){
   const a=pt(s+.024,.239,.027),d=pt(s+.024,1.046,.027),c=pt(end-.024,1.046,.027),e=pt(end-.024,.239,.027)
   boards.put(color,...(sign===-1?[a,e,c,d]:[e,a,d,c]))
  }else for(let t=s+.284;t<end;t+=.324)b.pole(pt(t,.213),pt(t,1.065),.019,0x45484a)
 }
 const zone=[[0,24],[32,53],[76,106],[113,127],[148,170],[202,211],[218,250],[258,276],[283,321],[331,370],[395,406],[457,487],[498,545],[559,590],[597,640],[679,715],[739,800],[824,886],[978,1002],[1092,1261]]
 for(let s0=0;s0<1260;s0+=42){
  const b=new Batch()
  for(const k of [-1,1]){
   const nearBank=s=>route.banks.some(([a,d,j])=>k===j&&s>a-3&&s<d+2)
   for(let s=s0;s<s0+41.5;s+=3){
    const event=zone.some(([a,d])=>s>=a&&s<d)
    if(event&&!nearBank(s)&&s<1257){
     const id=s<63?(s<12?1:s<27?0:s<42?1:3):Math.floor(s/16+(k===1?1:0))%4
     fence(b,s,s+3,k,rand()<.56||s<42?id:null)
     for(let j=0;j<(s<22?5:4);j++){
      const u=s+.275+j*(s<22?.58:.708)
      if(s>28&&rand()<.31)continue
      if(Math.abs(wrap(yaw(u+1)-yaw(u-1)))>.31)continue
      watcher(b,u,k,.513+rand()*.224)
     }
    }else if(s<1128&&rand()<.133&&!nearBank(s))watcher(b,s+.2,k,.62)
    if(!event&&s<1100&&!nearBank(s)&&rand()<.106){
     const l=.697,p=onRoad(s,k,l,.16)
     b.box(p,.58,.38,1.21,0x9e5139,yaw(s))
     for(let j=0;j<5;j++)cluster(b,onRoad(s-.4+j*.2,k,l,.451+rand()*.24),.32,.36,.29,choose(leaf))
    }
   }
  }
  if(s0<1110){
   const s=s0+7,sign=s0%84===0?1:-1
   const pole=onRoad(s,sign,.849,0)
   b.pole(pole,pole.clone().addScaledVector(UP,9.4),.113,0x867d70,7,.085)
   b.box(onRoad(s,sign,1.1,8.66),1.8,.082,.091,0x4c4941,yaw(s))
   b.pole(onRoad(s,sign,1.1,6.15),onRoad(s,sign,-.676,6.748),.038,0x555f69)
   b.box(onRoad(s,sign,-.72,6.743),.64,.12,.264,0x363e43,yaw(s))
   for(let j=0;j<5;j++){
    let prev=onRoad(s,sign,.39+j*.325,8.79-.207*j)
    const end=onRoad(s+42,-sign,.39+j*.325,8.79-.207*j)
    for(let i=1;i<=12;i++){
     const q=prev.clone().lerp(end,1/(13-i))
     const tip=q.clone().addScaledVector(UP,-(1.41+j*.104)*Math.sin(PI*i/12))
     b.pole(i===1?prev:prev.clone().addScaledVector(UP,-(1.41+j*.104)*Math.sin(PI*(i-1)/12)),tip,.019,0x252b31,3)
     prev=q
    }
   }
   if(s0%84===0&&s0>0){
    const k=-sign,pt=(u,h)=>onRoad(u,k,.814,h)
    boards.put(10+(s0/84%4),...(k===-1?[pt(s,2.26),pt(s+2.7,2.26),pt(s+2.7,2.93),pt(s,2.93)]:[pt(s+2.7,2.26),pt(s,2.26),pt(s,2.93),pt(s+2.7,2.93)]))
   }
  }
  if(b.xyz.length)trackBlock(b.mesh(),102)

 }
 const park=new Batch()
 // Painted bird and mountain mural above the wall-ride.
 prints.push(poster((ctx,w,h)=>{
  const poly=(c,...p)=>{ctx.fillStyle=c;ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x*w,y*h):ctx.moveTo(x*w,y*h));ctx.fill()}
  ctx.fillStyle='#1b7784';ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#ffd044';ctx.beginPath();ctx.arc(w*.48,h*.51,h*.45,0,TAU);ctx.fill()
  poly('#073a54',[0,.76],[.2,.21],[.32,.71],[.41,.43],[.62,.85],[.81,.32],[1,.54],[1,1],[0,1])
  poly('#24b795',[0,.74],[.05,.49],[.38,.98],[.69,.56],[.81,.81],[1,.2],[1,1],[0,1])
  poly('#112d45',[.12,.13],[.43,.3],[.54,.54],[.59,.39],[.66,.44],[.72,.51],[.62,.52],[.51,.84],[.24,.88],[.39,.69])
  poly('#fe5a37',[.12,.13],[.41,.24],[.54,.54],[.28,.41])
  poly('#fc9230',[.29,.04],[.44,.19],[.54,.54])
  poly('#a0e5d9',[.55,.62],[.59,.39],[.69,.49],[.615,.51])
  poly('#112d45',[.77,.16],[.83,.25],[.93,.19],[.84,.34])
  poly('#112d45',[.67,.08],[.73,.13],[.78,.08],[.73,.21])
 },1024,384))
 const mid=prints.length-1
 for(const t of [130,142]){
  const pt=(s,h)=>onRoad(s,1,.878,h)
  boards.put(mid,pt(t,1.75),pt(t+10.4,1.75),pt(t+10.4,4.44),pt(t,4.44))
 }
 // Festival structures alongside the artificial turf.
 for(const k of [-1,1])for(const s of [1166,1180,1206,1222,1238,1253]){
  const w=7.95+rand()*1.01,c=choose([0x145bbb,0xf0eeea,0xe94129,0x114f8c])
  const pt=(d,x,h)=>at(s+d,x*k,h)
  const p=[[-2,w-2.1],[-2,w+2.1],[2,w+2.1],[2,w-2.1]]
  p.forEach(([d,x],j)=>{
   const [e,y]=p[(j+1)%4],top=pt(0,w,4.14)
   park.pole(pt(d,x,0),pt(d,x,2.86),.045,0xf5f3ed)
   park.quad(pt(d,x,2.6),pt(d,x,2.89),pt(e,y,2.89),pt(e,y,2.6),c)
   park.quad(pt(d,x,2.89),top,top,pt(e,y,2.89),c)
  })
 }
 for(let s=1162;s<1252;s+=1.39)for(const k of [-1,1])watcher(park,s,k,1.47+rand()*1.08)
 for(let s=1139;s<1250;s+=5)for(const k of [-1,1]){
  for(const j of [25,30]){
   park.pole(at(s,k*j),at(s,k*j,4.3),.061,0x355052)
   park.pole(at(s,k*j,4.13),at(s+5,k*j,4.13),.054,0x355052)
  }
 }
 for(let s=581;s<639;s+=2){
  const l=-W(s)-.635
  masonry.box(at(s,l,1.26),.42,3.04,2.24,0xb6b29b,yaw(s))
  for(const h of [.19,.61,1.03,1.45,1.87,2.29,2.71])park.box(at(s,l+.213,h),.019,.021,2.13,0x474538,yaw(s))
  for(let j=0;j<5;j++){
   const q=at(s+rand()-.5,l+.278,2.791)
   const w=.084+rand()*.126
   branch(q,q.clone().add(new V(.063,-.51-rand()*.82,.143)),w*1.3,1.34)
  }
  if(s%4===1)cluster(park,at(s,l,2.91),1.18,.6,1.42,choose(leaf))
 }
 for(const [a,b,k] of [[206,237,1],[578,680,1],[696,872,1],[1129,1254,1],[1150,1248,-1]]){
  for(let s=a;s<b;s+=3+rand()*4){
   const w=W(s)+3+rand()*5+(s>1146?22:0)
   if(s<206||s>237)tree(park,at(s,k*w,-.26),1.04+rand()*1.11,rand()<.27)
   if(s<206||s>237)for(let j=0;j<6;j++)cluster(park,at(s+j*.6,k*(w-1.71),.38),1.42,.92,1.21,choose(leaf))
  }
 }
 for(let s=712;s<862;s+=4){
  for(let j=0;j<4;j++)park.pole(onRoad(s+j,1,1.78,.08),onRoad(s+j,1,1.78,1.82),.039,0x465e55)
  for(const h of [.32,1.74])park.pole(onRoad(s,1,1.78,h),onRoad(s+4,1,1.78,h),.041,0x516354)
 }
 // View from park path toward the high rise, and stands beside the pitch.
 for(const [s,l,f] of [[681,-34,17],[1202,-47,7],[1240,-49,6]]){
  const o=at(s,l,-4)
  for(let i=0;i<f;i++){
   const p=o.clone().addScaledVector(UP,i*3)
   park.box(p,16,3.01,22,0xdcd8c7,0)
   park.box(p,16.44,.265,22.3,0xc49a58)
   for(let j=-4;j<=4;j++){
    for(let k of [1,-1])park.box(p.clone().add(new V(k*8,.76,2.16*j)),.22,1.19,1.39,0x334961)
    park.box(p.clone().add(new V(j*1.59,.71,11)),1.056,1.21,.18,0x315275)
   }
  }
 }
 for(const k of [-1,1]){
  for(const s of [1153,1247]){
   park.pole(at(s,k*25),at(s,k*25,16),.154,0x56626a)
   park.box(at(s,k*25,16),3.3,1.74,.26,0x1c2d35)
   for(let i=-2;i<=2;i++)for(let h=0;h<2;h++)park.box(at(s-.19,k*25+i*.57,15.67+h*.65),.52,.51,.14,0xfff3ce)
  }
 }
 for(const [s,id] of [[1128,5],[1250,6]]){
  let w=W(s)+.56
  for(const k of [-1,1])park.box(at(s,k*w,2.43),.735,4.86,.83,0x152535,yaw(s))
  park.box(at(s,0,4.707),w*2+.734,1.19,.862,0x152535,yaw(s))
  boards.put(id,at(s-.452,-3.13,4.15),at(s-.452,3.13,4.15),at(s-.452,3.13,5.253),at(s-.452,-3.13,5.253))
 }
 for(let i=0;i<20;i++)for(let j=0;j<3;j++){
  const a=1249+j*.442,l=(i-10)*.443
  park.quad(at(a,l,.032),at(a,l+.443,.032),at(a+.442,l+.443,.032),at(a+.442,l,.032),(i+j)%2?0x17212b:0xf7efdb)
 }
 for(const s of [97,708])boards.put(7,at(s,-1.26,.043),at(s,1.26,.043),at(s+1.14,1.26,.043),at(s+1.14,-1.26,.043))
 for(const [s,k] of turns){
  const pt=(x,h)=>onRoad(x,-k,.16,h)
  const a=pt(s-3,1.12),b=pt(s-1,1.12),c=pt(s-1,1.74),d=pt(s-3,1.74)
  park.pole(pt(s-2,0),pt(s-2,1.65),.037,0x626261)
  boards.put(k===1?9:8,...(k<0?[b,a,d,c]:[a,b,c,d]))
 }
 park.mesh();boards.draw();seatCrowd();greenery()
}

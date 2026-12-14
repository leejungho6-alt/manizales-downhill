// Render in linear light, then expose for an overcast day. Shutter travel is in
// metres, and its projected length depends on each fragment's camera distance.
const photo=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
const frame=new T.WebGLRenderTarget(2,2,{
 type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,
 depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType),samples:2,
 minFilter:T.LinearFilter,magFilter:T.LinearFilter
})
const lens={
 beauty:{value:frame.texture},zbuf:{value:frame.depthTexture},
 clip:{value:new T.Vector2(cam.near,cam.far)},px:{value:new T.Vector2()},
 projection:{value:new T.Vector2()},travel:{value:new V()},
 helmet:{value:0},clockNow:{value:0},speed:{value:0}
}
const glass=new T.ShaderMaterial({uniforms:lens,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 coord;uniform highp sampler2D beauty;uniform highp sampler2D zbuf;
 uniform vec2 clip,px,projection;uniform vec3 travel;
 uniform float helmet,clockNow,speed;
 float eyeZ(vec2 v){float z=texture2D(zbuf,v).r;return clip.x*clip.y/(clip.y-z*(clip.y-clip.x));}
 float rand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 float cavity(vec2 at,float d,float span){
   float occ=0.;
   for(int i=0;i<4;i++){
    float a=(float(i)+.16)*.7853982;
    vec2 dir=vec2(cos(a),sin(a));
    vec2 ds=dir*px*span*(.6+float(i)*.35);
    float l=d-eyeZ(at-ds),r=d-eyeZ(at+ds);
    float u=max(.019,d*length(ds)*2.2/projection.y);
    float ll=clamp(l/u,-1.,1.)*(1.-smoothstep(.19,.67,abs(l)));
    float rr=clamp(r/u,-1.,1.)*(1.-smoothstep(.19,.67,abs(r)));
    occ+=clamp((ll+rr)*.7-.13,0.,1.);
   }
   return occ*.25;
 }
 void main(){
  vec2 q=coord*2.-1.;
  float radius2=dot(q,q);
  float lensPower=mix(.022,.055,helmet);
  vec2 ray=q*(1.+lensPower*(radius2-2.));
  vec2 uv=ray*.5+.5;
  float d=eyeZ(uv);
  vec3 rgb=texture2D(beauty,uv).rgb;
  float shade=0.;
  if(d<43.) shade=cavity(uv,d,clamp(.071*projection.y/(d*px.y),2.,15.))*(1.-smoothstep(18.,43.,d));
  vec2 delta=(travel.xy*projection+ray*travel.z)*.5/max(.2,d-travel.z);
  float dist=length(delta/px);
  float subject=mix(1.-smoothstep(.12,.49,length((ray-vec2(0.,-.28))*vec2(1.72,.77))),1.-smoothstep(.7,1.33,d),helmet);
  float mask=(1.-subject)*smoothstep(.045,.78,radius2)*smoothstep(.01,.65,speed);
  delta*=min(1.,28./max(.01,dist))*mask;
  float noise=rand(gl_FragCoord.xy+fract(clockNow*.87)*43.);
  if(dist*mask>.58){
   vec3 sum=rgb*1.4;
   float weight=1.4;
   for(int i=0;i<8;i++){
    float a=(float(i)+noise)*.125-.5;
    vec2 sampleUV=uv+delta*a;
    float w=1.-abs(a)*.98;
    sum+=texture2D(beauty,sampleUV).rgb*w;weight+=w;
   }
   rgb=sum/weight;
  }
  rgb*=1.-.48*shade;
  // Soft highlight shoulder, neutral midtones and light edge falloff.
  vec3 light=max(rgb*vec3(1.024,1.008,.992),vec3(.0));
  vec3 excess=max(light-.435,vec3(0.));
  light=min(light,.435)+.59*(1.-exp(-excess/.59));
  float grey=dot(light,vec3(.2126,.7152,.0722));
  light=mix(vec3(grey),light,.775);
  light*=1.-.105*radius2;
  light+=vec3(.0023,.0027,.0033);
  gl_FragColor=vec4(light,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(noise-.5)*.012;
 }`})
photo.add(new T.Mesh(new T.PlaneGeometry(2,2),glass))
const pixels=new T.Vector2(),inverseEye=new Q()
function expose(){
 renderer.getDrawingBufferSize(pixels)
 if(frame.width!==pixels.x||frame.height!==pixels.y)frame.setSize(pixels.x,pixels.y)
 const g=game,running=mode==='riding',s=g.s,t=yaw(s,1.6)
 lens.helmet.value=first?1:0;lens.speed.value=running?g.v/19:0
 lens.clockNow.value=running?g.elapsed:0
 lens.px.value.set(1/pixels.x,1/pixels.y)
 lens.projection.value.set(cam.projectionMatrix.elements[0],cam.projectionMatrix.elements[5])
 const dx=Math.sin(t),dz=-Math.cos(t)
 lens.travel.value.set(dx,slope(s,1),dz).normalize().multiplyScalar(g.v).addScaledVector(sideAt(s),g.vl)
 lens.travel.value.applyQuaternion(inverseEye.copy(cam.quaternion).invert()).multiplyScalar(running?1/125:0)
 renderer.setRenderTarget(frame);renderer.render(scene,cam)
 renderer.setRenderTarget(null);renderer.render(photo,ortho)
}

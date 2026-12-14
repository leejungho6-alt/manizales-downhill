"""Build the editable race scene and pack the resulting Blender meshes for WebGL."""
import bpy,sys,os,math,random,struct,json
from pathlib import Path
from math import pi,cos,sin,sqrt
from mathutils import Vector, Matrix
sys.path.insert(0,str(Path(__file__).resolve().parent))
from route import *
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
bpy.context.preferences.filepaths.save_version=0
def collection(name):
 c=bpy.data.collections.new(name);scene.collection.children.link(c);return c
bikecol=collection("01   /   DH 27     •     Bike")
ridercol=collection("02   /   Pilot     •     Armor & kit")
trackcol=collection("03   /   Cervantes     •     Road & stairs")
racecol=collection("04   /   Race works     •     Jumps & berms")
towncol=collection("05   /   Manizales     •     Street fronts")
def rgb(c):
 if type(c)==str:c=int(c,16)
 return ((c>>16)&255,(c>>8)&255,c&255)
def tint(c,t):
 a,b,d=rgb(c)
 return (min(255,int(a*t))<<16)|(min(255,int(b*t))<<8)|min(255,int(d*t))
def shade(c):
 return [((n/255+.055)/1.055)**2.4 if n>=11 else n/(255*12.92) for n in rgb(c)]+[1.]
from surfaces import assign,overcast
V=Vector
X,Y,Z=V((1,0,0)),V((0,1,0)),V((0,0,1))
parts=[]
class Mesh:
 def __init__(self):self.p=[];self.f=[];self.c=[];self.tags=[];self.tag=0
 def face(self,c,*points):
  n=len(self.p);self.p.extend(points);self.f.append(tuple(range(n,n+len(points))));self.c.append(c);self.tags.append(self.tag)
 def box(self,c,ctr,size,axes=(X,Y,Z)):
  o=V(ctr);a,b,d=[v*(s*.5) for v,s in zip(axes,size)]
  for w,u,v in ((a,b,d),(b,d,a),(d,a,b)):
   for t in (1,-1):
    p=o+w*t;f=u*t
    self.face(c,p-f-v,p+f-v,p+f+v,p-f+v)
 def tube(self,c,a,b,r,rr=None,n=10,cap=True):
  a,b=V(a),V(b)
  vec=(b-a).normalized()
  u=vec.cross(X if abs(vec.x)<.8 else Y).normalized();v=vec.cross(u)
  rr=r if rr is None else rr
  ds=[u*cos(2*pi*i/n)+v*sin(2*pi*i/n) for i in range(n)]
  low=[a+d*r for d in ds];high=[b+d*rr for d in ds]
  for i in range(n):self.face(c,low[i-1],low[i],high[i],high[i-1])
  if cap:self.face(c,*low[::-1]);self.face(c,*high)
 def line(self,c,pts,r,n=8):
  for a,b in zip(pts,pts[1:]):self.tube(c,a,b,r,n=n)
 def oval(self,c,ctr,size,n=14,m=9,tilt=0):
  o=V(ctr);a,b,d=size;rot=Matrix.Rotation(tilt,3,'X')
  def pt(i,j):
   p=(j/m-.5)*pi;t=2*pi*i/n
   return o+rot@V((a*cos(p)*cos(t),b*cos(p)*sin(t),d*sin(p)))
  for i in range(n):
   for j in range(m):
    p,q,s,t=pt(i-1,j),pt(i,j),pt(i,j+1),pt(i-1,j+1)
    if j==0:self.face(c,p,s,t)
    elif j==m-1:self.face(c,p,q,s)
    else:self.face(c,p,q,s,t)
 def loft(self,rings,n=16):
  last=None
  for z,x,y,rx,ry,c in rings:
   new=[V((x+rx*cos(i*2*pi/n),y+ry*sin(i*2*pi/n),z)) for i in range(n)]
   if last:
    for i in range(n):self.face(c,last[i-1],last[i],new[i],new[i-1])
   else:self.face(c,*new[::-1])
   last=new
  self.face(c,*last)
 def ring(self,c,ctr,r,w,d,n=48,m=8):
  o=V(ctr)
  def pt(i,j):
   a=i*2*pi/n;b=j*2*pi/m
   return o+V((w*sin(b),(r+d*cos(b))*cos(a),(r+d*cos(b))*sin(a)))
  for i in range(n):
   for j in range(m):self.face(c,pt(i-1,j-1),pt(i,j-1),pt(i,j),pt(i-1,j))
 def finish(self,name,col,origin=(0,0,0),parent=None):
  if not self.f:return
  orig=V(origin)
  mesh=bpy.data.meshes.new(name)
  mesh.from_pydata([V(q)-orig for q in self.p],[],self.f)
  mesh.update()
  paint=mesh.color_attributes.new(name='Pigment',type='BYTE_COLOR',domain='CORNER')
  import numpy as np
  colors=np.array([(*rgb(c),255) for c in self.c],dtype=np.float32)/255
  paint.data.foreach_set("color_srgb",np.repeat(colors,[len(f) for f in self.f],axis=0).ravel())
  if name.startswith(('Jersey','Sleeve','Glove','Forearm','Shin','Thigh','Boot')):self.tags=[8]*len(self.f)
  assign(mesh,self.tags)
  obj=bpy.data.objects.new(name,mesh);col.objects.link(obj);obj.location=orig
  if parent:obj.parent=parent
  parts.append(obj)
  return obj
rig=bpy.data.objects.new('Rider • move this control',None);bikecol.objects.link(rig)
def build(script):
 exec(compile((root/'blender'/script).read_text(),script,'exec'),globals())
build('bike.py')
build('streets.py')
save_route()
from pack import export
export(parts,root)
rig.location=where(2.7,0,.06)
rig.rotation_euler=(math.atan2(height(3.5)-height(2),1.5),0,.053)
cam=bpy.data.cameras.new('Chase  •  22mm');cam.lens=22
camera=bpy.data.objects.new('Chase preview',cam);scene.collection.objects.link(camera)
camera.location=(.68,-1.2,2.38);camera.rotation_euler=(V((-.49,4.38,.72))-camera.location).to_track_quat('-Z','Y').to_euler()
scene.camera=camera
sun=bpy.data.lights.new('Afternoon','SUN');sun.energy=.95;sun.angle=.63
light=bpy.data.objects.new('Sun • Caldas',sun);scene.collection.objects.link(light);light.rotation_euler=(.38,-.48,-.2)
scene.world=bpy.data.worlds.new('Sky');overcast(scene.world)
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   space=area.spaces.active;space.clip_end=5000;space.clip_start=.015
   space.shading.color_type='VERTEX';space.shading.light='STUDIO';space.shading.show_cavity=True
   space.overlay.show_overlays=False
   space.region_3d.view_perspective='CAMERA'
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Manizales.blend'),compress=True)

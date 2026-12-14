"""Shared scan manifest. Tags below are stored per triangle by pack.py."""
import bpy,numpy as np
from pathlib import Path
td=Path(__file__).resolve().parents[1]/'textures'
families=[
 ('Paint',None,1),('Step','concrete_floor_worn_02',2.15),('Road','asphalt_02',3.1),
 ('Paving','asphalt_04',4.04),('Stucco','painted_plaster_wall',2.22),('Tile','terracotta_floor_tiles',2.08),
 ('Brick','brick_wall_11',3.68),('Roller shutter','painted_metal_shutter',2.96),('Cloth','denim_fabric_03',.31),
 ('Turf','grass_ground',3.7),('Window',None,1),('Ramp','asphalt_04',1.86),('Channel','concrete_moss',3),
 ('Road paint','dirty_concrete',3)]
textures={}
def load_tex(name):
 if name not in textures:
  tex=bpy.data.images.load(str(td/name))
  if name.endswith(('_arm.jpg','_nor.jpg')):tex.colorspace_settings.name='Non-Color'
  tex.pack()
  tex.filepath='//textures/'+name
  for entry in tex.packed_files:entry.filepath=tex.filepath
  textures[name]=tex
 return textures[name]
def shader(i):
 name,scan,scale=families[i]
 m=bpy.data.materials.new('%02d • '%i+name);m.use_nodes=True
 nt=m.node_tree;wire=nt.links.new
 def node(kind,x,y):
  n=nt.nodes.new('ShaderNode'+kind);n.location=(x,y);return n
 attr=node('VertexColor',-700,400);attr.layer_name='Pigment'
 bsdf=nt.nodes['Principled BSDF'];bsdf.inputs['Roughness'].default_value=.24 if i==10 else .71
 if not scan:
  wire(attr.outputs[0],bsdf.inputs['Base Color']);return m
 def sample(tex,y):
  n=node('TexImage',-1100,y);n.image=load_tex(tex);return n
 albedo=sample(scan+'_diff.jpg',120)
 mix=node('MixRGB',-290,330);mix.blend_type='MULTIPLY';mix.inputs[0].default_value=.85 if i not in (10,13) else .48
 rgb=node('VectorMath',-650,50);rgb.operation='MULTIPLY'
 rgb.inputs[1].default_value={1:(3.2,4.1,5.3),2:(6.8,6.7,6.2),3:(3.4,3.45,3.35),4:(2.1,2.3,2.32),5:(9,12,14),6:(3,3,3),7:(3,3,3),8:(17,7,4),9:(3,7,4),12:(5,5,9),13:(2,2,2)}.get(i,(4,4,4))
 wire(albedo.outputs[0],rgb.inputs[0]);wire(attr.outputs[0],mix.inputs[1]);wire(rgb.outputs[0],mix.inputs[2])
 wire(mix.outputs[0],bsdf.inputs['Base Color'])
 if (td/(scan+'_nor.jpg')).exists():
  nor=sample(scan+'_nor.jpg',-485);normal=node('NormalMap',-345,-343);normal.inputs[0].default_value=.68
  wire(nor.outputs[0],normal.inputs['Color']);wire(normal.outputs[0],bsdf.inputs['Normal'])
 if (td/(scan+'_arm.jpg')).exists():
  arm=sample(scan+'_arm.jpg',-184);ch=node('SeparateColor',-680,-185)
  wire(arm.outputs[0],ch.inputs[0]);wire(ch.outputs[1],bsdf.inputs['Roughness'])
 return m
materials=[shader(i) for i in range(len(families))]
def assign(mesh,tags):
 slots=sorted(set(tags))
 for i in slots:mesh.materials.append(materials[i])
 if len(slots)>1:mesh.polygons.foreach_set('material_index',np.array([slots.index(t) for t in tags],dtype='i4'))
 if slots==[0]:return
 uv=mesh.uv_layers.new(name='SurfaceUV')
 coords=np.empty(len(mesh.vertices)*3,dtype='f');mesh.vertices.foreach_get('co',coords)
 normals=np.empty(len(mesh.polygons)*3,dtype='f');mesh.polygons.foreach_get('normal',normals)
 counts=np.empty(len(mesh.polygons),dtype='i4');mesh.polygons.foreach_get('loop_total',counts)
 nx,ny,nz=np.repeat(normals.reshape((-1,3)),counts,axis=0).T
 scale=np.repeat(np.asarray([families[t][2] for t in tags]),counts)
 x,y,z=coords.reshape((-1,3)).T
 wall=abs(nz)<.67
 d=np.maximum(.00001,np.hypot(nx,ny))
 u=np.where(wall,(ny*x-nx*y)/d,x)/scale
 v=np.where(wall,z,y)/scale
 uv.data.foreach_set('uv',np.stack([u,v],axis=1).astype('f').ravel())
def overcast(world):
 world.use_nodes=True;nt=world.node_tree
 env=nt.nodes.new('ShaderNodeTexEnvironment');env.image=load_tex('clouds.hdr');env.location=(-590,100)
 bg=nt.nodes['Background'];bg.inputs[1].default_value=.66
 nt.links.new(env.outputs[0],bg.inputs[0])

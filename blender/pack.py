from io import BytesIO
from pathlib import Path
import json,bpy,sys

# Export actual mesh coordinates, triangles and the color layer from Blender.
def export(parts,root,check=False):
 import numpy as np
 info=[];tags=[]
 with BytesIO() as file:
  for obj in parts:
   mesh=obj.data
   mesh.calc_loop_triangles()
   ids=np.empty(len(mesh.loop_triangles),dtype='i4')
   mesh.loop_triangles.foreach_get('material_index',ids)
   tags.append(np.array([int(m.name[:2]) for m in mesh.materials],dtype='u1')[ids].tobytes())
   verts=np.empty(len(mesh.vertices)*3,dtype=np.float32);mesh.vertices.foreach_get("co",verts)
   indices=np.empty(len(mesh.loop_triangles)*3,dtype=np.int32);mesh.loop_triangles.foreach_get('vertices',indices)
   loops=np.empty(len(indices),dtype=np.int32);mesh.loop_triangles.foreach_get('loops',loops)
   cols=np.empty(len(mesh.loops)*4,dtype=np.float32);mesh.color_attributes['Pigment'].data.foreach_get("color_srgb",cols)
   verts=verts.reshape((-1,3));cols=np.rint(cols.reshape((-1,4))[:,:3]*255).astype('u1')
   vals=verts[indices]
   center=(vals.max(axis=0)+vals.min(axis=0))/2
   unit=max(.00001,float(abs(vals-center).max()/32760))
   b=np.rint((vals-center)/unit).astype('<i2')
   # Planar arrays keep the compressed offline download small.
   file.write(b.T.tobytes());file.write(cols[loops[::3]].T.tobytes())
   info.append(dict(name=obj.name,count=len(indices),origin=list(obj.location),center=list(map(float,center)),unit=unit))
  payload=file.getvalue()
 geom=root/'data/geometry.bin';meta=root/'data/meshes.json'
 surfaces=root/'data/surfaces.bin'
 if check:
  assert surfaces.read_bytes()==b''.join(tags)
  assert json.loads(meta.read_text())==info and geom.read_bytes()==payload, 'Mesh data changed'
  print('Saved Blender scene matches packed game geometry')
 else:
  geom.write_bytes(payload)
  surfaces.write_bytes(b''.join(tags))
  meta.write_text(json.dumps(info,separators=(',',':')))
 print(len(parts),'meshes,',sum(o['count'] for o in info)//3,'triangles')


if __name__=='__main__':
 root=Path(__file__).resolve().parents[1]
 info=json.loads((root/'data/meshes.json').read_text())
 parts=[bpy.data.objects[entry['name']] for entry in info]
 export(parts,root,'--check' in sys.argv)

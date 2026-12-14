"""Read local OSM XML and Terrarium elevation tiles. Saves metric reference data only.
See SOURCES.md for dataset URLs. Run with python3 tools/survey.py /path/to/tiles."""
import math, json, sys, xml.etree.ElementTree as ET
from pathlib import Path
from PIL import Image
folder=Path(sys.argv[1]) if len(sys.argv)>1 else Path.cwd()
out=Path(__file__).resolve().parents[1]/'data'
origin=(-75.5122909,5.0647965)
def local(lon,lat):return (round((float(lon)-origin[0])*110890,1),round((origin[1]-float(lat))*110585,1))
tiles={(14,4755,7961):'ManDem14.png',(12,1188,1990):'ManDem12.png',(12,1189,1990):'ManDem12e.png'}
for x in [296,297]:
 for y in [497,498]:tiles[10,x,y]=f'Andes-{x}-{y}.png'
tiles={key:Image.open(folder/filename).convert('RGB') for key,filename in tiles.items()}
def elevation(x,y):
 lon,lat=origin[0]+x/110890,origin[1]-y/110585
 for z in [14,12,10]:
  u=((lon+180)/360*2**z)*256-.5
  v=(1-math.asinh(math.tan(math.radians(lat)))/math.pi)*2**(z-1)*256-.5
  a,b=int(u),int(v);du=u-a;dv=v-b
  value=0
  try:
   for i,j,w in [(a,b,(1-du)*(1-dv)),(a+1,b,du*(1-dv)),(a,b+1,(1-du)*dv),(a+1,b+1,du*dv)]:
    r,g,c=tiles[z,i//256,j//256].getpixel((i%256,j%256))
    value+=(r*256+g+c/256-32768)*w
   return round(value,1)
  except KeyError:continue
 raise ValueError((x,y))
def grid(radius,stride,cy=360):
 return dict(r=radius,step=stride,z=[round(elevation(x,y+cy)) for y in range(-radius,radius+1,stride) for x in range(-radius,radius+1,stride)])
doc=ET.parse(folder/'manizales.osm').getroot()
pts={int(n.get('id')):local(n.get('lon'),n.get('lat')) for n in doc.findall('node')}
houses=[]
for w in doc.findall('way'):
 tags={t.get('k'):t.get('v') for t in w.findall('tag')}
 if 'building' not in tags:continue
 p=[pts[int(n.get('ref'))] for n in w.findall('nd')][:-1]
 if len(p)<3:continue
 x=sum(a for a,b in p)/len(p);y=sum(b for a,b in p)/len(p)
 if not (-800<x<800 and -540<y<1480):continue
 def edge(i):return math.dist(p[i-1],p[i])
 i=max(range(len(p)),key=edge)
 ca=math.atan2(p[i][1]-p[i-1][1],p[i][0]-p[i-1][0])
 c,s=math.cos(ca),math.sin(ca)
 def span(c,s):
  proj=[a*c+b*s for a,b in p]
  return round(max(proj)-min(proj),1)
 houses.append([round(x,1),round(y,1),span(c,s),span(-s,c),round(ca,2),int(tags.get('building:levels','0').split('.')[0]) if tags.get('building:levels','').isdigit() else 0])
json.dump(dict(origin=origin,land=[grid(1200,20),grid(9600,120)],buildings=houses),open(out/'survey.json','w'),separators=(',',':'))
print(len(houses),'footprints')

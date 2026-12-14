import numpy as np,json
intersections=[]
mesh=json.load(open('data/meshes.json'))
path=np.array(json.load(open('data/route.json'))['path'])
step=np.arange(40,2541)
x,y,z,w=path[step].T
d=(path[step+1]-path[step-1]);u,v=d[:,0],d[:,1];r=(u*u+v*v)**.5
with open('data/geometry.bin','rb') as f:
 for info in mesh:
  n=info['count']
  data=np.frombuffer(f.read(n*6),dtype='<i2').reshape(3,-1).T*info['unit']+info['center']
  f.read(n)
  if not info['name'].startswith(('Surface','Left','Right')):continue
  a,b,c=data.reshape(-1,3,3).transpose(1,0,2)
  bad=[]
  for l in [0,.8,-.8]:
   X=x+l*(w-.3)*v/r;Y=y-l*(w-.3)*u/r
   for j in np.nonzero((X>data[:,0].min())&(X<data[:,0].max())&(Y>data[:,1].min())&(Y<data[:,1].max()))[0]:
    ab=b-a;ac=c-a
    den=ab[:,0]*ac[:,1]-ab[:,1]*ac[:,0];den[abs(den)<1e-8]=1e-8
    A=((X[j]-a[:,0])*ac[:,1]-(Y[j]-a[:,1])*ac[:,0])/den
    B=(ab[:,0]*(Y[j]-a[:,1])-ab[:,1]*(X[j]-a[:,0]))/den
    h=a[:,2]+ab[:,2]*A+ac[:,2]*B
    high=h[(A>=0)&(B>=0)&(A+B<=1)]-z[j]
    if len(high) and high.max()>.235:bad.append((j/2,round(float(high.max()),2)))
  if bad:intersections.append((info['name'],len(bad),min(bad),max(bad)))
if intersections:raise SystemExit(str(intersections))
print('No overhead frontage or road overlap at',len(step)*3,'samples')

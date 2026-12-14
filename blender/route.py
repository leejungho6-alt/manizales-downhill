"""Survey coordinates (east, south, rounding in m). The game uses X west, Y south, Z up."""
import math,json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
survey=json.loads((root/'data/survey.json').read_text())
# The start intersects Carrera 27, the end is inside Cancha Arrayanes.
keys=[(0,0,0),(4,75,8),(8,142,10),(28,141,8),(29,165,9),(49,161,11),(45,171,5),(29,209,5),(24,216,5),(54,257,8),(94,250,12),(108,311,12),(162,299,9),(198,291,11),(195,308,6),(200,315,5),(226,321,8),(249,319,8),(279,330,13),(225,464,14),(210,481,7),(166,558,8),(184,568,8),(158,639,8),(148,652,7),(144,667,6),(140,754,0)]
def lerp(a,b,k):return tuple(x+(y-x)*k for x,y in zip(a,b))
def toward(a,b,dist):return lerp(a,b,min(.46,dist/math.dist(a,b)))
path=[];dist=0; stations=[]
def add(point):
 global dist
 if path:dist+=math.dist(point,path[-1][1])
 path.append((dist,point))
for i,(x,y,r) in enumerate(keys):
 p=(x,y)
 if not r:add(p);stations.append(dist);continue
 a=toward(p,keys[i-1][:2],r);b=toward(p,keys[i+1][:2],r)
 for j in range(41):
  t=j/40
  add(lerp(lerp(a,p,t),lerp(p,b,t),t))
  if j==20:stations.append(dist)
scale=1250/dist
stations=[q*scale for q in stations]
def dem(x,y):
 g=survey['land'][0];n=g['r']*2//g['step']+1;u=(x+g['r'])/g['step'];v=(y-360+g['r'])/g['step']
 k=int(v)*n+int(u);a=u%1;b=v%1;z=g['z']
 return (z[k]*(1-a)+z[k+1]*a)*(1-b)+(z[k+n]*(1-a)+z[k+n+1]*a)*b
if __name__=='__main__':
 print('scale',scale)
 for i,(x,y,r) in enumerate(keys):print(i,x,y,round(stations[i],1),round(dem(x,y),1))
import bisect
distances=[v[0] for v in path]
def center(s):
 t=s/scale
 i=min(len(path)-2,max(0,bisect.bisect_right(distances,t)-1))
 u,p=path[i];v,q=path[i+1]
 x,y=lerp(p,q,(t-u)/(v-u))
 return (-x*scale,y*scale)
# Smoothed grade over the stair nosings. DEM cannot resolve the individual steps.
# A flight is steeper than the block average. Each landing stays almost level.
FLIGHTS=[(4,12.5,26),(17,27,29),(34,46,35),(53,62,25),
 (240,249,27),(253,262,27),(267,276.5,27),(306,314,25),(320,329,28),(335,345.5,31),
 (593,598.5,15),(612,618,18)]
profile=[(-20,0),(0,0),(4,-.35),(12.5,-4.82),(17,-5.02),(27,-10.03),(34,-10.36),(46,-16.28),(53,-16.74),(62,-20.85),(70,-21.25),(82,-21.60),(89,-21.75),
 (112,-23.45),(143,-24.59),(166,-25.1),(187,-26.05),(196,-26.31),(207,-28.09),(230,-28.75),(240,-29.25),
 (249,-33.74),(253,-33.89),(262,-38.43),(267,-38.63),(276.5,-43.12),(290,-43.78),(306,-44.1),
 (314,-48.25),(320,-48.53),(329,-53.24),(335,-53.51),(345.5,-58.56),(360,-59.08),
 (395,-60.05),(410,-60.83),(422,-61.18),(444,-64.86),(460,-65.3),(480,-66.12),(513,-67.2),(544,-71.16),(577,-72.2),
 (593,-72.88),(598.5,-75.31),(605,-75.55),(612,-76.51),(618,-79.45),(639,-81.48),(660,-81.85),(699,-82.25),
 (724,-83.7),(748,-87.75),(760,-88.05),(794,-95.35),(802,-95.76),(843,-100.06),(866,-100.45),
 (907,-104.66),(950,-105.22),(976,-108.26),(998,-108.61),(1020,-108.91),
 (1056,-114.88),(1080,-115.28),(1108,-117.84),(1134,-118.4),(1141,-118.8),(1143,-120.55),(1152,-121),(1280,-121)]
# Effective race width, measured to the inside of the handrail. Half-widths in metres.
widths=[(-16,1.45),(0,.96),(4,.85),(16,.815),(32,.89),(40,.78),(57,.815),(63,.91),(69,1.18),
 (80,2.14),(100,2.27),(118,2.12),(147,2.08),(162,1.95),(176,1.65),(190,1.54),(205,1.65),
 (214,2.16),(221,1.97),(229,1.42),(238,.91),(243,.775),(262,.73),(276,.85),(281,.98),(290,1.56),
 (299,1.32),(305,.85),(313,.755),(330,.715),(346,.765),(352,1.07),(359,1.51),(368,1.59),(390,1.99),(410,1.96),(417,1.93),(440,1.74),(465,1.82),(479,2.09),(508,2.33),(538,2.17),(567,2.1),
 (578,1.56),(585,.89),(591,.775),(607,.73),(628,.76),(641,1.04),(650,2.98),(704,2.84),(738,2.87),(845,2.63),(872,2.45),
 (891,1.38),(920,1.26),(957,1.325),(982,1.18),(1018,1.46),(1038,1.31),(1084,1.35),(1100,1.47),(1117,2.2),
 (1128,1.64),(1137,1.31),(1147,2.04),(1160,3.42),(1245,3.75),(1270,4.62)]
def linear(s,table):
 i=min(len(table)-2,max(0,bisect.bisect_right(table,(s,1000))-1))
 u,p=table[i];v,q=table[i+1]
 return p+(q-p)*(s-u)/(v-u)
def height(s):return linear(s,profile)
def half(s):return linear(s,widths)
def where(s,l=0,h=0):
 x,y=center(s);u,v=center(s-.45);xx,yy=center(s+.45)
 n=math.hypot(xx-u,yy-v)
 return (x+(yy-v)*l/n,y-(xx-u)*l/n,height(s)+h)
# [takeoff, length, lip height, half deck width, signed lateral offset]
RAMPS=[[94,6.8,1.34,1.02,-.09],[424,5.2,.94,1.05,.06],[516,6.45,1.39,1.11,-.08],
 [765,6.6,1.46,1.36,0],[1141,4.6,.52,1.14,0],[1192,7.1,2.05,1.58,0]]
BANKS=[[125,157,1],[388,414,-1]]
def rampheight(r,t):return r[2]*(t*.62+.38*t*t)
def bankshape(a,b,s):return max(0,min(1,(s-a)/5,(b-s)/5))
def issteps(s):return any(a<s<b for a,b,n in FLIGHTS)
def save_route():
 obj=dict(path=[[round(v,3) for v in where(i/2)] + [round(half(i/2),2)] for i in range(-40,2561)],
   ramps=RAMPS,banks=BANKS,flights=FLIGHTS,scale=scale,datum=2106,profile=profile)
 (root/'data/route.json').write_text(json.dumps(obj,separators=(',',':')))

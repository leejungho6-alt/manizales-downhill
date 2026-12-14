# Full suspension downhill frame, 27.5-inch rear, 29-inch front, in metres.
ink=0x111826;black=0x11141a;rubber=0x191b20;steel=0x596370;carbon=0x293143
silver=0xc5ced2;warm=0xff4325;red=0xd72522;ice=0xfff8df;gold=0xf5ae36;turq=0x49e1d5
fur=0x252b34
for front in [False,True]:
 m=Mesh();o=V((0,.642 if front else -.642,.375 if front else .359));r=o.z
 m.ring(rubber,o,r-.041,.035,.04,60,12)
 m.ring(black,o,r-.091,.025,.022,64,6)
 for side in [-1,1]:
  m.ring(0x454747,o+X*side*.028,r-.066,.0025,.004,60,4)
  m.ring(0x6c452a,o+X*side*.031,r-.057,.002,.008,60,4)
  for k in range(46):
   a=k*2*pi/46+side*.017;v=V((0,cos(a),sin(a)));w=X.cross(v)
   m.box(0x24262a,o+v*(r-.006)+X*(side*.017),(.026,.024,.013),(X,w,-v))
   if k%12<4:m.box(warm if k%12 in (1,2) else ice,o+v*(r-.093)+X*(side*.022),(.004,.037,.011),(X,w,-v))
  for j in range(16):
   a=j*pi/8+side*.056
   v=V((0,cos(a),sin(a)))
   w=V((0,cos(a+.71*(-1)**j),sin(a+.71*(-1)**j)))
   m.tube(0x898d8b,o+X*(side*.042)+w*.033,o+v*(r-.1),.00165,n=4)
  m.tube(red,o+X*side*.044,o+X*side*.055,.038,n=16)
 m.tube(ink,o-X*.083,o+X*.083,.022,n=16)
 rotor=o-X*.061
 m.ring(silver,rotor,.095,.0025,.01,36,4)
 for i in range(8):
  a=pi*i/4;v=V((0,cos(a),sin(a)));w=X.cross(v)
  m.tube(steel,rotor+v*.023,rotor+v*.091+w*.016,.007,n=5)
 if not front:
  for i in range(7):m.tube(steel,o+X*(.045+i*.005),o+X*(.048+i*.005),.101-.01*i,n=24)
 m.finish('FrontWheel' if front else 'RearWheel',bikecol,o,rig)
m=Mesh()
bb=V((0,-.139,.345));ht=V((0,.392,.972));foot=V((0,.642,.375));seat=V((0,-.29,.896));pivot=V((0,-.167,.472))
m.tube(warm,bb,ht-Y*.01,.057,.052,12);m.tube(ink,bb,lerp(bb,ht,.30),.061,.059)
m.tube(warm,seat-Z*.119,ht,.032,.046,12);m.tube(warm,seat,bb,.03,.044)
m.tube(carbon,seat,seat+Z*.077,.021)
m.oval(black,(-.0,-.315,.981),(.08,.14,.031));m.oval(steel,(0,-.235,.98),(.046,.083,.019))
m.tube(ink,pivot-X*.072,pivot+X*.072,.041)
for i in range(8):
 a=V(lerp(bb,ht,.38+i*.048));m.tube(ice,a,a+V((0,.017,.02)),.059,.057)
for k in [-1,1]:
 h=X*k;hub=V((.081*k,-.642,.359))
 m.tube(carbon,hub,pivot+h*.049,.018,.029)
 m.tube(carbon,hub,seat+h*.042-Z*.10,.019,.025)
 m.tube(warm,hub,hub+V((-.01*k,.171,.026)),.021)
 m.tube(red,seat+h*.042-Z*.1,pivot+h*.048,.028)
 m.tube(silver,pivot+h*.073,pivot+h*.083,.021)
 ax=foot+h*.092;top=V((k*.092,.357,1.036))
 m.tube(ink,ax,lerp(ax,top,.54),.032,.035)
 m.tube(gold,lerp(ax,top,.54),top,.023)
 m.tube(warm,lerp(ax,top,.19),lerp(ax,top,.37),.035)
 m.tube(ice,lerp(ax,top,.38),lerp(ax,top,.41),.036)
 m.tube(steel,ax-h*.024,ax+h*.02,.023)
 m.tube(0x2588ce,top,top+Z*.012,.022,n=16)
 m.tube(ink,top+Z*.012,top+Z*.017,.012,n=12)
for a in [(.405,.93),(.357,1.032)]:
 m.box(carbon,(0,*a),(.236,.061,.032))
m.tube(steel,(0,-.218,.692),(0,.044,.59),.024)
for i in range(11):
 a=V((0,-.19+i*.019,.68-i*.007))
 m.tube(gold,a,a+V((0,.01,-.004)),.044,n=12)
# drivetrain
m.tube(ink,bb-X*.087,bb+X*.088,.045)
m.ring(silver,bb+X*.071,.069,.0035,.009,28,4)
m.line(steel,[(.075,-.139,.414),(.075,-.635,.428),(.079,-.68,.331),(.074,-.585,.228),(.074,-.139,.275)],.006)
m.oval(ink,(.078,-.595,.246),(.022,.044,.073))
m.finish('Frame',bikecol,parent=rig)
m=Mesh()
for k in [-1,1]:
 a=bb+V((k*.083,0,0));b=a+Y*(.17*k)
 m.tube(steel,a,b,.019)
 m.tube(black,b,b+X*(k*.055),.015)
m.finish('Crank',bikecol,bb,rig)
m=Mesh();bar=V((0,.421,1.076))
m.box(steel,(0,.385,1.052),(.066,.117,.04))
m.tube(black,bar-X*.395,bar+X*.395,.015,.015,20)
m.tube(0x202633,bar-X*.142,bar+X*.142,.019,n=16)
for k in [-1,1]:
 h=X*k
 for a,b,r,c in [(.270,.396,.02,rubber),(.265,.277,.023,warm),(.384,.397,.022,red),(.222,.247,.022,steel),(.055,.069,.021,turq),(.145,.18,.016,0x585e66)]:
  m.tube(c,bar+h*a,bar+h*b,r,n=14)
 m.box(ink,bar+h*.025,(.021,.052,.056))
 for j in [-1,1]:
  p=bar+h*.025+Z*j*.018
  m.tube(silver,p-Y*.028,p-Y*.022,.005,n=6)
  bolt=bar+h*.025+Y*j*.015
  m.tube(steel,bolt+Z*.028,bolt+Z*.032,.007,n=12)
  m.tube(ink,bolt+Z*.032,bolt+Z*.033,.003,n=6)
 for j in range(7):
  m.tube(0x494f53,bar+h*(.074+j*.008),bar+h*(.077+j*.008),.0196,n=10)
 m.box(black,bar+h*.207+Y*.022,(.065,.075,.038))
 m.box(steel,bar+h*.21+Y*.023+Z*.02,(.042,.045,.004))
 for i in [-1,1]:
  pad=bar+h*.21+Y*(.023+i*.018)
  m.tube(silver,pad+Z*.022,pad+Z*.025,.004,n=10)
 for j in range(5):
  m.tube(0x8d99a2,bar+h*(.212+j*.0035)+Y*.023+Z*.024,bar+h*(.212+j*.0035)+Y*.03+Z*.024,.00055,n=4)
 m.line(black,[bar+h*.23,bar+h*.245+Y*.066,bar+h*.337+Y*.055,bar+h*.353+Y*.046],.008)
 for i in range(2):
  p0=bar+h*(.199+i*.05);p1=p0+Y*(.252-i*.052)+h*.05;p2=bar+Y*.196-h*.064+Z*(.083-.12*i);p3=bar-h*.095-Z*(.205+i*.152)
  def cubic(t):return p0*(1-t)**3+p1*(3*t*(1-t)**2)+p2*(3*t*t*(1-t))+p3*t**3
  m.line(black,[cubic(i/16) for i in range(17)],.0045,7)
m.box(0x121b2a,(0,.463,.993),(.162,.012,.081))
m.box(0xff542f,(0,.47,.992),(.157,.003,.074))
m.finish('Cockpit',bikecol,bar,rig)
# Race jersey and back protector, angled riding posture.
m=Mesh()
m.loft([(1.005,0,-.30,.143,.095,ink),(1.088,0,-.31,.189,.147,ink),(1.17,0,-.275,.175,.139,carbon),
 (1.204,0,-.243,.171,.156,black),(1.23,0,-.224,.183,.165,red),(1.269,0,-.19,.177,.163,warm),
 (1.348,0,-.12,.196,.168,ink),(1.455,0,-.025,.231,.165,ink),
 (1.504,0,.034,.237,.158,carbon),(1.536,0,.066,.235,.137,ice),(1.571,0,.104,.195,.105,warm),(1.604,0,.113,.108,.09,black)],20)
m.tube(black,(0,.11,1.53),(0,.189,1.691),.089,.073)
for k in [-1,1]:
 m.oval(red,(k*.205,.067,1.504),(.078,.102,.082))
 m.line(warm,[(k*.15,-.338,1.199),(k*.188,-.144,1.355),(k*.194,.001,1.472)],.012)
# Woven number panel on the back. Axes follow the slope of the spine.
up=V((0,.71,.704)).normalized();back=V((0,-up.z,up.y))
o=V((0,-.228,1.416))
def badge(c,x,y,w,h,z=0):
 m.box(c,o+X*x+up*y+back*z,(w,.006,h),(X,-back,up))
badge(black,0,0,.278,.243)
badge(ice,0,-.012,.259,.191,.005)
badge(warm,0,.101,.261,.032,.005)
for x in [-.056,.056]:
 badge(ink,x,.05,.088,.023,.01)
badge(ink,-.024,.019,.024,.069,.01);badge(ink,-.056,-.013,.088,.022,.01)
badge(ink,-.088,-.041,.024,.075,.01);badge(ink,-.056,-.078,.088,.023,.01)
for i in range(12):badge(ink,.093-i*.005,.038-i*.0106,.029,.015,.011)
for i in range(6):badge(ice,-.066+i*.026,.101,.015,.011,.012)
m.finish('Jersey',ridercol,(0,-.29,1.096),rig)
m=Mesh()
# Full-face helmet shell, rim, goggles, vent ports and visor.
m.loft([(1.578,0,.198,.109,.124,ink),(1.598,0,.19,.132,.155,ink),(1.632,0,.188,.145,.168,warm),
 (1.678,0,.194,.152,.173,red),(1.699,0,.193,.155,.175,ice),(1.738,0,.194,.158,.176,ink),
 (1.787,0,.198,.152,.166,warm),(1.838,0,.207,.128,.14,warm),(1.874,0,.211,.076,.091,red),
 (1.887,0,.218,.022,.052,ink)],24)
m.oval(0x15252f,(0,.326,1.713),(.138,.084,.069),18)
m.oval(0x39a6ae,(0,.354,1.718),(.129,.064,.054),18)
m.oval(ink,(0,.319,1.606),(.112,.117,.042))
m.oval(warm,(0,.322,1.601),(.114,.113,.032))
m.oval(black,(0,.373,1.776),(.16,.116,.014),20,6,-.089)
m.oval(warm,(0,.367,1.783),(.163,.119,.012),20,6,-.089)
for k in [-1,1]:
 m.tube(carbon,(k*.105,.407,1.6),(k*.126,.211,1.669),.036,.041)
 m.tube(ice,(k*.148,.213,1.716),(k*.162,.213,1.716),.028)
 m.line(ice,[(k*.11,.088,1.662),(k*.116,.109,1.718),(k*.099,.112,1.834),(k*.071,.208,1.874),(k*.108,.31,1.812)],.011)
 m.oval(ink,(k*.049,.069,1.823),(.023,.017,.04),8,5,-.75)
 m.oval(ink,(k*.043,.039,1.65),(.027,.012,.012),8,5)
m.box(ice,(0,.016,1.716),(.072,.008,.019))
m.finish('Helmet',ridercol,(0,.13,1.586),rig)
for k,side in [(-1,'L'),(1,'R')]:
 sh=V((k*.217,.068,1.495));el=V((k*.448,.109,1.262));wrist=V((k*.361,.361,1.097));grip=V((k*.336,.421,1.076))
 m=Mesh()
 def sleeve(a,b,col,r1,r2):
  m.tube(col,sh.lerp(el,a),sh.lerp(el,b),r1,r2,14)
 sleeve(0,.35,warm,.093,.08);sleeve(.35,.46,ice,.08,.076);sleeve(.46,.76,ink,.076,.067);sleeve(.76,1,carbon,.067,.061)
 m.oval(ink,el,(.066,.079,.07))
 m.finish('Sleeve'+side,ridercol,sh,rig)
 m=Mesh()
 for a,b,c,r1,r2 in [(0,.35,ink,.063,.067),(.35,.71,carbon,.067,.047),(.71,.77,ice,.048,.047),(.77,1,black,.047,.041)]:
  m.tube(c,el.lerp(wrist,a),el.lerp(wrist,b),r1,r2,14)
 for j in range(3):
  p=el.lerp(wrist,.34+j*.082)+Z*(.06-j*.004);m.box(0x525765,p,(.056,.011,.005))
 m.finish('Forearm'+side,ridercol,el,rig)
 m=Mesh()
 m.tube(red,wrist,grip,.046,.051,14)
 m.oval(warm,grip+Z*.018,(.057,.065,.042),16,9)
 m.oval(black,grip-Z*.013,(.052,.049,.029))
 for j in range(4):
  p=grip+X*k*(.033-j*.023)+Z*.026
  m.line(red if j==0 else warm,[p,p+Y*.038,p+Y*(.069 if j==3 else .048)-Z*.035],.012,10)
  m.oval(0x6d1c25,p+Y*.014+Z*.022,(.008,.015,.005),8,4)
 m.oval(red,grip-X*k*.042-Y*.008,(.022,.046,.021))
 m.box(ink,grip-Y*.03+Z*.049,(.057,.017,.005))
 m.box(ice,grip-Y*.029+Z*.052,(.028,.006,.004))
 m.finish('Glove'+side,ridercol,grip,rig)
 hip=V((k*.122,-.299,1.09));ped=bb+V((k*.137,k*.17,0));ank=ped+V((0,-.062,.088))
 mid=(hip+ank)*.5;D=ank-hip
 knee=mid+V((0,-D.z,D.y)).normalized()*sqrt(max(.032,.47**2-.25*D.length_squared))+X*(k*.061)
 m=Mesh()
 m.tube(ink,hip,hip.lerp(knee,.68),.105,.09,16);m.tube(carbon,hip.lerp(knee,.68),knee,.09,.073,16)
 m.line(0x4b5761,[hip+X*k*.099,hip.lerp(knee,.6)+X*k*.086],.01)
 m.oval(black,knee,(.079,.094,.106));m.oval(steel,knee+Y*.042,(.067,.063,.093))
 m.finish('Thigh'+side,ridercol,hip,rig)
 m=Mesh()
 m.tube(ink,knee,knee.lerp(ank,.42),.071,.068,14);m.tube(ink,knee.lerp(ank,.42),ank,.068,.046,14)
 m.tube(ice,knee.lerp(ank,.642),knee.lerp(ank,.685),.061,.06)
 m.tube(red,knee.lerp(ank,.69),knee.lerp(ank,.775),.061,.056)
 m.finish('Shin'+side,ridercol,knee,rig)
 m=Mesh()
 m.box(warm,ped,(.103,.112,.017));m.oval(black,ped+Z*.026-Y*.022,(.067,.149,.023))
 m.oval(0x343b46,ped+Z*.057-Y*.022,(.063,.143,.044));m.oval(ink,ank,(.057,.094,.061))
 m.box(warm,ped-Y*.142+Z*.069,(.065,.016,.031))
 for j in range(3):m.box(steel,ped+Y*(j*.022-.008)+Z*(.111-j*.008),(.078,.009,.005))
 m.finish('Boot'+side,ridercol,ped,rig)

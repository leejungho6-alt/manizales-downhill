# Track segments grouped into streamable blocks. Sidewalks follow the terrace levels.
random.seed(73)
intervals=[-16,0,39,74,118,157,198,228,260,288,320,355,386,418,454,490,533,573,607,647,700,744,793,843,885,930,970,1009,1060,1104,1147,1198,1266]
def roadquad(m,c,a,b,l1,r1,l2,r2,h1=0,h2=0):
 m.face(c,where(a,l1,h1),where(a,r1,h1),where(b,r2,h2),where(b,l2,h2))
def strip(m,c,a,b,w1,w2,d1,d2,z1,z2):
 m.face(c,where(a,w1,z1),where(b,w2,z1),where(b,d2,z2),where(a,d1,z2))
def flight(s):return next(((a,b,n) for a,b,n in FLIGHTS if a<=s<b),None)
def curve(s):
 def direction(t):
  a,b=center(t-1),center(t+1)
  return math.atan2(b[0]-a[0],b[1]-a[1])
 return math.sin(direction(s+3)-direction(s-3))
for idx,(lo,hi) in enumerate(zip(intervals,intervals[1:])):
 m=Mesh()
 if lo<1147:
  edges=set([lo,hi]+list(range(lo,hi))+[a+(b-a)*i/n for a,b,n in FLIGHTS for i in range(n+1) if lo<=a+(b-a)*i/n<=hi])
  edges=sorted(edges)
  for a,b in zip(edges,edges[1:]):
   s=(a+b)*.5;fa=half(a);fb=half(b);f=flight(s)
   if f:
    start,end,count=f;u=(end-start)/count;j=int((s-start)/u)
    top=start+u*j;delta=height(top)-height(a)
    m.tag=1
    roadquad(m,tint(0xd2cdc2,.97+.044*math.sin(j*11.32)),a,b,-fa,fa,-fb,fb,delta,delta+height(a)-height(b))
    m.tag=13
    lip=top+u
    end=min(b,lip)
    if end>lip-.034:
     startlip=max(a,lip-.034)
     color=0x9f988a if j%9!=3 else [0xae5142,0xc8a447,0x498466,0x577d81][(start//10)%4]
     roadquad(m,color,startlip,end,-fa,fa,-fb,fb,height(top)-height(startlip)+.008,height(top)-height(end)+.008)
    m.tag=1
    if abs(a-top)<1e-4:
     z=height(max(start,top-u))-height(a)
     m.face(0x847865,where(a,-fa),where(a,fa),where(a,fa,z),where(a,-fa,z))
   else:
    m.tag=1 if s<80 or 574<s<646 or s>1100 else (3 if 154<s<382 or 874<s<1100 else 2)
    c=0xbab8af if m.tag==1 else (0x99958c if m.tag==3 else 0x928f89)
    roadquad(m,tint(c,1+.021*math.sin(int(s//4)*35)),a,b,-fa,fa,-fb,fb)
   for sign in [-1,1]:
    # Concrete drainage channels and tile curbs.
    i,j=sign*fa,sign*fb
    m.tag=1
    sidewalk=1.21 if 648<s<883 else .994
    h=.191 if f else .137
    strip(m,0x938570,a,b,i,j,i,j,h,-3.4)
    strip(m,0xcbbba5,a,b,i,j,i+sign*.16,j+sign*.16,h,h)
    m.tag=5 if 205<s<558 or 870<s<1117 or 24<s<80 else 1
    strip(m,0x9d8978,a,b,i+sign*.16,j+sign*.16,i+sign*sidewalk,j+sign*sidewalk,h,h)
    if not f:
     m.tag=12
     strip(m,0x666462,a,b,i,j,i-sign*.14,j-sign*.14,.009,.009)
    m.tag=1
    strip(m,0x736b60,a,b,i+sign*sidewalk,j+sign*sidewalk,i+sign*sidewalk,j+sign*sidewalk,-7,h)
    extend=2.04 if sign>0 and 198<s<262 else 13
    strip(m,0xa29b87,a,b,i+sign*sidewalk,j+sign*sidewalk,i+sign*extend,j+sign*extend,h-.044,h-.044)
   m.tag=13
   if 646<s<865:
    for j in [-.095,.095]:roadquad(m,0xf6bd41,a,b,j-.04,j+.04,j-.04,j+.04,.022,.022)
   if any(v<s<v+3.4 for v in [650,699,796]):
    for j in range(-3,4):
     l=j*.63;roadquad(m,0xebe8d7,a,b,l-.206,l+.206,l-.206,l+.206,.028,.028)
  # Cast-iron storm drains at the curb and inset round inspection covers.
  for s in range(7,1145,13):
   if not (lo<=s<hi) or any(a-1<s<b+1 for a,b,n in FLIGHTS):continue
   side=-1 if s%2 else 1
   l=side*(half(s)-.15)
   m.tag=0
   roadquad(m,0x292726,s-.27,s+.27,l-.145,l+.145,l-.145,l+.145,.018,.018)
   for i in range(11):
    u=s-.255+i*.048
    roadquad(m,0x665e54,u,u+.023,l-.133,l+.133,l-.133,l+.133,.022,.022)
   for j in [-.126,0,.126]:
    roadquad(m,0x5e564f,s-.268,s+.268,l+j-.014,l+j+.014,l+j-.014,l+j+.014,.024,.024)
  for s in [30,67,81,116,143,179,207,233,296,365,406,452,502,556,630,690,737,816,849,892,919,972,1049,1102]:
   if not lo<=s<hi:continue
   l=sin(s)*half(s)*.38
   def disk(r,h):
    return [where(s+sin(i*pi/16)*r,l+cos(i*pi/16)*r,h) for i in range(32)]
   m.tag=1;m.face(0x79766b,*disk(.416,.008))
   m.tag=0;m.face(0x3b3730,*disk(.334,.012))
   m.tag=13;m.face(0x77756b,*disk(.301,.016))
   m.tag=0
   for j in range(-5,6):
    e=.05*j;d=(.273**2-e**2)**.5
    roadquad(m,0x4e4b42,s-d,s+d,l+e-.006,l+e+.006,l+e-.006,l+e+.006,.019,.019)
  m.finish('Surface.%02d'%idx,trackcol)
for i,r in enumerate(RAMPS):
 m=Mesh()
 end,length,rise,w,l=r
 for j in range(18):
  u=j/18;v=(j+1)/18;a=end-length*(1-u);b=end-length*(1-v)
  za=rampheight(r,u);zb=rampheight(r,v)
  m.tag=11
  roadquad(m,0x292c32 if j%2 else 0x34383e,a,b,l-w,l+w,l-w,l+w,za+.02,zb+.02)
  m.tag=0
  for k in [-1,1]:
   t=l+k*w
   roadquad(m,0x706d64 if j%4<2 else 0x595e63,a,b,t-.047,t+.047,t-.047,t+.047,za+.027,zb+.027)
   m.face(ink,where(a,t,za),where(b,t,zb),where(b,t,zb-.126),where(a,t,za-.126))
   if j%4==1:
    m.tube(steel,where(b,t,zb),where(b,t,-.12),.039,n=6)
    m.tube(steel,where(b,t,zb),where(min(b+length/4,end),t),.033,n=5)
 for u in [.77]:
  for k in [-1,1]:
   def tip(t,x):return where(end-length*(1-t),l+k*x*w,rampheight(r,t)+.036)
   m.face(0x8d8d82,tip(u,0),tip(u-.066,.47),tip(u-.03,.47),tip(u+.036,0))
 m.finish('Kicker.%02d'%i,racecol)
for i,(a,b,k) in enumerate(BANKS):
 m=Mesh();m.tag=11
 for j in range(int((b-a)*4)):
  u=a+j*.25;v=u+.25
  for l in range(4):
   def pt(s,t):return where(s,(half(s)-1.12*(1-t))*k,.02+bankshape(a,b,s)*t*t*1.38)
   m.face(0x383431 if j%2 else 0x48423d,pt(u,l/4),pt(u,(l+1)/4),pt(v,(l+1)/4),pt(v,l/4))
  if j%5==0:m.tube(steel,pt(u,1),where(u,half(u)*k),.033,n=6)
 m.finish('Wallride.%02d'%i,racecol)
# Full-size artificial turf, two-tone mowing bands and pitch markings.
m=Mesh();m.tag=9
for j in range(23):
 s=1147+j*5
 roadquad(m,0x4d904e if j%2 else 0x569855,s,s+5,-31,31,-31,31,0,0)
m.tag=13
for t in [-29,29]:
 roadquad(m,ice,1152,1256,t-.073,t+.073,t-.073,t+.073,.027,.027)
for s in [1152,1204,1256]:roadquad(m,ice,s,s+.15,-29,29,-29,29,.028,.028)
for j in range(64):
 def cp(i,r):
  a=2*pi*i/64;return where(1204+r*sin(a),r*cos(a),.029)
 m.face(ice,cp(j,9),cp(j,9.15),cp(j+1,9.15),cp(j+1,9))
m.finish('Field',trackcol)
# Hand-coloured frontage kit. The game fills the second row from the local OSM survey.
paints=[0xf4c06b,0xf7e5ce,0xd66446,0x64b9b0,0xe0aa86,0xefe7dc,0x8aafc3,0xf4de9c,0xd1947e,0x83ceb3,0xf9e3b3,0xc9d1d2,0xeee1d4,0xe99040,0x52a6c3,0xd76b58,0xcca380,0x959fc1]
tiles=[0x9e4b37,0x763e2c,0x50736b,0xd2955f,0x246171,0x77423a,0x4f5457]
accents=[0xf9ead2,0x2b4145,0x6d372a,0x254552,0x276c6e,0x352e2d,0xe6d0b4]
def facade(m,s0,s1,side,seed):
 rng=random.Random(seed);choice=rng.choice;rf=rng.uniform
 s=(s0+s1)*.5
 if (side==1 and (206<s<256 or 576<s<679 or 692<s<882)) or (side==-1 and 582<s<640) or s>1119:return
 if any(abs(s-v)<3.8 for v in [84,168,290,360,474,536,704,799,871,1000,1106]):return
 bend=curve(s)*side
 if bend>.35:return
 if any(curve(u)*side>.56 for u in (s0,s1)):return
 def position(u):
  return V(where(u,(half(u)+(1.15 if 80<u<878 else 1.04)+max(0,bend)*4)*side,0))
 p=position(s0);q=position(s1);height_at_start=max(p.z,q.z);base=.5*(p+q);p.z=q.z=0
 t=(q-p).normalized();n=V((-t.y*side,t.x*side,0))
 base-=n*rf(-.068,.155)
 w=(q-p).length+.09
 if w<2.35 or w>12:return
 # Leave clearance at switchbacks.
 for j in range(-48,49,1):
  x,y=center(s+j)
  dv=V((x,y,base.z))-base
  if abs(dv.dot(t))<w*.5+.22 and -10<dv.dot(n)<half(s+j)+.87:return
 floors=choice([1,2,2,2,3,3,4] if s<200 or 370<s<560 else [1,2,2,2,3])
 if s<50:floors=2 if seed%4 else 3
 depth=rf(7,13);fh=rf(2.52,2.94);height=fh*floors
 wall=choice(paints);paint=choice(tiles);trim=choice(accents);bar=choice([0x283138,0x592e22,0xe8dfc5,0x35364a])
 if side==-1 and s<12:wall,paint=0xffbd36,0xad5128
 if side==1 and s<11:wall,paint=0xe6eee4,0x368c87
 if side==-1 and 13<s<26:wall,paint=0x30c59b,0x105864
 if side==-1 and 239<s<256:wall,paint=0xffbe25,0x323136
 if side==-1 and 307<s<320:wall,paint=0xb33432,0x713a38
 if side==1 and 1007<s<1030:wall=0x1864b2
 if side==1 and 105<s<160:wall,paint,floors,height=0xf8efdc,0x66bdb0,1,4.6
 # A horizontal balcony needs clearance above the uphill end of a house.
 terrace=max(0,height_at_start-base.z)
 height+=terrace
 def pt(x,y,z):return base+t*x+n*y+Z*z
 def box(c,x,y,z,a,b,d):m.box(c,pt(x,y,z),(a,b,d),(t,n,Z))
 def rect(c,x,y,z,dx,dz):
  x0=x-dx/2;x1=x+dx/2;z0=z-dz/2;z1=z+dz/2
  m.face(c,pt(x0,y,z0),pt(x1,y,z0),pt(x1,y,z1),pt(x0,y,z1))
 def shadebar(c,x,y,z,dx,dz):
  rect(c,x,y,z,dx,dz)
  rect(tint(c,.71),x,y+.003,z+dz*.42,dx,dz*.16)
 m.tag=6 if seed%8==2 or (side==-1 and 197<s<226) else 4
 box(wall,0,-depth/2,height/2-3.5,w,depth,height+7)
 m.tag=4 if seed%3 else 6
 box(tint(paint,.88),0,-depth/2,.12-3,w+.045,depth+.06,6.62)
 rect(paint,0,.041,.52,w,.24)
 m.tag=0
 rect(trim,0,.047,.683,w,.05)
 # Recessed garage or paired grilles. Window sills, lintels, curtains, mullions.
 def window(x,z,d,h,garage=False):
  glass=choice([0x24313a,0x263844,0x354957,0x47555b,0x363b3c])
  rect(tint(wall,.64),x,.025,z-.055,d+.24,h+.28)
  shadebar(trim,x,.052,z,d+.17,h+.17)
  rect(glass,x,.079,z,d,h)
  if garage:
   color=choice([trim,paint,0x563423,0x6d6760])
   m.tag=7
   rect(color,x,.085,z,d-.08,h-.06)
   m.tag=0
   if rng.random()<.49:
    for j in range(1,13):rect(tint(color,.67),x,.095,z-h/2+j*h/13,d-.04,.017)
   else:
    for j in range(1,9):rect(tint(color,.6),x-d/2+j*d/9,.095,z,.015,h)
   rect(0xb99957,x+d*.29,.11,z-.12,.084,.042)
  else:
   m.tag=10
   for k in [-1,1]:
    rect(tint(glass,rf(1.1,1.52)),x+k*d*.243,.084,z+.044,d*.448,h*.83)
   m.tag=0
   if rng.random()<.68:
    rect(choice([0xa7a499,0xc3a689,0x818a88,0xb2a593]),x+d*.302,.086,z-.022,d*.27,h*.82)
   rect(trim,x,.097,z,.048,h)
   rect(trim,x,.099,z+h*.234,d,.045)
   if rng.random()<.76:
    for j in range(1,8):rect(bar,x-d*.5+j*d/8,.114,z,.022,h)
    rect(bar,x,.116,z-h*.23,d,.023)
   box(trim,x,.097,z-h*.5-.086,d+.25,.259,.096)
  box(tint(wall,.9),x,.084,z+h*.5+.114,d+.31,.33,.126)
 garage=w>5 and rng.random()<.42
 door=2.55 if garage else 1.06
 sign=choice([1,-1]);x=sign*(w*.5-door*.5-.47)
 window(x,1.35,door,2.33,True)
 gap=w-door-.89
 if gap>1.4:window(-sign*(door+.5)*.5,1.61,min(2.53,gap-.5),1.21)
 for j in range(1,floors):
  floor=j*fh+terrace
  balcony=rng.random()<.61 and bend<.17
  box(tint(wall,.76),0,.04,floor-.086,w+.02,.161,.235)
  box(choice([wall,trim]),0,.108,floor+.033,w+.036,.339,.19)
  count=max(1,round(w/2.69))
  for k in range(count):
   window(-w/2+(k+.5)*w/count,floor+1.476,min(1.61,w/count*.62),1.39)
  if balcony:
   span=w*rf(.58,.96);d=rf(.48,.81)
   box(0x746651,0,d*.46,floor-.035,span,d,.147)
   box(trim,0,d*.45,floor+.044,span,d+.09,.117)
   box(bar,0,d,floor+.975,span,.063,.074)
   box(bar,0,d,floor+.348,span,.047,.036)
   count=int(span/.243)
   for i in range(count+1):rect(bar,-span*.5+span*i/count,d,floor+.548,.036,.871)
   for k in [-1,1]:
    box(bar,k*span*.5,d*.5,floor+.975,.056,d,.056)
    if rng.random()<.6:
     x=k*span*.33
     box(0xac5337,x,d+.06,floor+.741,.61,.201,.241)
     for j in [-1,0,1]:
      color=choice([0x477446,0x617f3e,0x879947]);h=rf(.91,1.055);size=rf(.106,.24)
      origin=pt(x+j*.175,d+.07,floor+.842)
      for f in range(24):
       a=f*2.4;v=t*cos(a)+n*sin(a);side=(t*sin(a)-n*cos(a))*.035
       tip=origin+v*(.064+f*.005)+Z*(size*(.79+.55*sin(a*2.46))-.055)
       mid=(origin+tip)*.5+Z*.045
       m.face(tint(color,.7+.28*cos(a)),origin,mid-side,tip,mid+side)
 # Eaves, weathered metal roofing, occasional awnings and tanks.
 roof=choice([0x975040,0x913b27,0x726c63,0x686460,0xab5d43,0x8b8880])
 box(tint(wall,.78),0,-depth*.486,height+.016,w+.159,depth+.64,.195)
 m.tag=7
 box(roof,0,-depth*.483,height+.143,w+.238,depth+.81,.118)
 m.tag=0
 box(trim,-w/2+.16,.113,height*.5,.094,.18,height)
 if rng.random()<.26 and floors>1:
  m.tube(0x364452,pt(0,-2,height+.17),pt(0,-2,height+1.32),.59,n=10)
  m.tube(ink,pt(0,-2,height+1.3),pt(0,-2,height+1.45),.61,.47,n=10)
 if rng.random()<.092:
  m.tag=8
  aw=choice([0xba3434,0x267067,0xe79a36,0x2e6a8a])
  count=int(w/.331)
  for j in range(count):
   u=w*j/count-w*.5;v=u+w/count
   c=aw if j%2==0 else ice;z=fh+.048+terrace
   m.face(c,pt(u,.12,z),pt(v,.12,z),pt(v,.82,z-.314),pt(u,.82,z-.314))
   rect(c,(u+v)/2,.82,z-.389,v-u,.151)
 # Service lines, conduits, painted drainage pipes and air vents.
 m.tag=0
 px=(w/2-.14)*(-1 if seed%2 else 1)
 if seed%4:
  col=choice([0x77746d,0x484845,0xb7bcba,0x62534d])
  m.tube(col,pt(px,.174,-1),pt(px,.174,height),.046,n=8)
  for j in range(floors*2):
   m.tube(0x5e605c,pt(px,.174,j*1.36),pt(px,.174,j*1.36+.058),.058,n=8)
 if seed%3==1:
  x=px*.81
  box(0x878980,x,.126,1.69,.29,.16,.396)
  rect(0x3b4040,x,.215,1.746,.184,.131)
  m.tube(0x414040,pt(x,.115,1.81),pt(x,.115,fh+.3),.014,n=6)
for side in [-1,1]:
 s=-9;num=0
 while s<1122:
  m=Mesh()
  for i in range(6):
   length=random.uniform(4.74,7.62)
   facade(m,s,s+length,side,(side+1)*1000+num*6+i)
   s+=length
  m.finish(('Left.' if side<0 else 'Right.')+str(num).zfill(2),towncol)
  num+=1

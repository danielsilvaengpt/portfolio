import json, math
import numpy as np
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from shapely.geometry import Polygon, Point, LineString, box, MultiPoint
from shapely.ops import unary_union, voronoi_diagram
from shapely import affinity
import mapbox_earcut as earcut

FD='/home/user/portfolio/node_modules/@fontsource-variable/archivo/files/'
def font(w,wd):
    f=TTFont(FD+'archivo-latin-wdth-normal.woff2'); f.flavor=None
    return instantiateVariableFont(f,{'wght':w,'wdth':wd})
def glyph(f,ch):
    gs=f.getGlyphSet(); n=f.getBestCmap()[ord(ch)]; pen=DecomposingRecordingPen(gs); gs[n].draw(pen)
    cs=[];c=[]
    for op,a in pen.value:
        if op=='moveTo': c=[a[0]]
        elif op=='lineTo': c.append(a[0])
        elif op=='qCurveTo':
            pts=list(a); p0=c[-1]
            for i in range(len(pts)-1):
                q=pts[i]; e=pts[i+1] if i==len(pts)-2 else ((q[0]+pts[i+1][0])/2,(q[1]+pts[i+1][1])/2)
                for k in range(1,9):
                    t=k/8; c.append(((1-t)**2*p0[0]+2*t*(1-t)*q[0]+t*t*e[0],(1-t)**2*p0[1]+2*t*(1-t)*q[1]+t*t*e[1]))
                p0=e
        elif op=='curveTo':
            p0=c[-1];b1,b2,e=a
            for k in range(1,11):
                t=k/10; c.append(tuple((1-t)**3*p0[j]+3*t*(1-t)**2*b1[j]+3*t*t*(1-t)*b2[j]+t**3*e[j] for j in(0,1)))
        elif op in('closePath','endPath'):
            if len(c)>2: cs.append(c)
    # non-zero by orientation
    def area(c): return sum(x0*y1-x1*y0 for (x0,y0),(x1,y1) in zip(c,c[1:]+c[:1]))/2
    polys=[(area(c),Polygon(c).buffer(0)) for c in cs]
    if not polys: return Polygon(),gs[n].width
    big=max(polys,key=lambda p:abs(p[0]))[0]
    g=unary_union([p for a,p in polys if a*big>0])
    for a,p in polys:
        if a*big<0: g=g.difference(p)
    return g,gs[n].width
def text(f,s,track=0):
    x=0;out=[]
    for ch in s:
        g,w=glyph(f,ch); out.append(affinity.translate(g,x)); x+=w+track
    return unary_union(out)
def norm(g,w=None,h=None):
    a,b,c,d=g.bounds; k=w/(c-a) if w else h/(d-b)
    return affinity.scale(affinity.translate(g,-(a+c)/2,-(b+d)/2),k,k,origin=(0,0))
line=lambda pts,w,cap=1: LineString(pts).buffer(w/2,cap_style=cap,join_style=1)
def curve(fn,n=50): return [fn(i/(n-1)) for i in range(n)]

f=font(700,106)
d=text(f,'Daniel',-12); s=text(f,'Silva',-12)
name=unary_union([affinity.translate(d,0,860),s])
def mise():
    bowl=Polygon([(-1.5,.12)]+curve(lambda t:(-1.5*math.cos(t*math.pi),-1.25*math.sin(t*math.pi)**.8+.0))+[(1.5,.12)])
    foot=box(-.55,-1.42,.55,-1.12)
    rim=box(-1.62,.06,1.62,.24).buffer(.03)
    steam=[line(curve(lambda t:(x+.2*math.sin(t*5.2+x*2)*(1-.2*t),.5+t*h)),.15) for x,h in((-.62,1.25),(0,1.65),(.62,1.2))]
    spoon=unary_union([line([(1.0,.1),(2.05,1.45)],.13),affinity.rotate(affinity.scale(Point(0,0).buffer(1),.2,.33),-38).buffer(0)]) 
    spoon=unary_union([line([(.95,.1),(1.95,1.4)],.12),affinity.translate(affinity.rotate(affinity.scale(Point(0,0).buffer(1),.19,.34),-37),2.1,1.6)])
    return unary_union([bowl,foot,rim,spoon]+steam)
def ship():
    hull=Polygon([(-3,-.05),(-2.62,-.95),(2.35,-.95),(2.75,-.6),(3.15,.18),(2.35,.1),(2.2,-.05)])
    parts=[hull]
    hs=[2,3,3,4,5,6]
    for i,h in enumerate(hs):
        for k in range(h): parts.append(box(-1.62+i*.62,.0+k*.29,-1.62+i*.62+.53,.0+k*.29+.21))
        parts.append(box(-1.62+i*.62,-.1,-1.62+i*.62+.56,-.03))
    parts+= [box(-2.75,-.1,-1.85,1.15),box(-2.9,1.1,-1.72,1.42),box(-2.42,1.4,-2.2,1.95),box(-2.12,1.4,-2.06,2.2)]
    win=[box(-2.78+i*.2,1.2,-2.66+i*.2,1.33) for i in range(5)]
    sea=[line(curve(lambda t:(-3.3+6.7*t,-1.22+.05*math.sin(t*32)),160),.09)]
    return unary_union(parts).difference(unary_union(win)).union(unary_union(sea))
def lens():
    ring=Point(0,0).buffer(1.5,64).difference(Point(0,0).buffer(1.27,64))
    a=-math.pi/4
    handle=line([(1.45*math.cos(a),1.45*math.sin(a)),(1.8*math.cos(a),1.8*math.sin(a))],.2,2).union(line([(1.85*math.cos(a),1.85*math.sin(a)),(3.0*math.cos(a),3.0*math.sin(a))],.42))
    R=lambda p:.72+.13*math.sin(3*p+1)+.08*math.sin(5*p)+.05*math.sin(8*p+2)
    blob=Polygon([(R(p)*math.cos(p),R(p)*math.sin(p)) for p in np.linspace(0,2*math.pi,120)[:-1]])
    r2=lambda p:.34+.07*math.sin(3*p+2)+.05*math.sin(4*p)
    hole=Polygon([(r2(p)*math.cos(p)+.08,r2(p)*math.sin(p)+.05) for p in np.linspace(0,2*math.pi,80)[:-1]])
    core=Polygon([(.45*r2(p)*math.cos(p)+.08,.45*r2(p)*math.sin(p)+.05) for p in np.linspace(0,2*math.pi,80)[:-1]])
    return unary_union([ring,handle,blob.difference(hole),core])
def pins():
    out=[]
    for i in range(23):
        x=-2.75+i*.25; h=.55+1.9*math.exp(-((x+.75)/.85)**2)+1.05*math.exp(-((x-1.55)/.55)**2)
        out+=[box(x-.085,-1.15,x+.085,-1.15+h),Point(x,-1.15+h).buffer(.085)]
    return unary_union(out+[box(-3,-1.45,3,-1.12)])
def flow():
    fr=lambda x,y,w,h:box(x-w/2,y-h/2,x+w/2,y+h/2).buffer(.08)
    L=.09
    di=Polygon([(-.55,0),(-.05,.5),(.45,0),(-.05,-.5)])
    ps=[Point(-3,0).buffer(.3),line([(-2.7,0),(-2.3,0)],L),fr(-1.75,0,.95,.62),line([(-1.2,0),(-.5,0)],L),di,
     line([(-.05,.4),(-.05,1),(.6,1)],L),line([(-.05,-.4),(-.05,-1),(.6,-1)],L),fr(1.2,1,1.05,.62),fr(1.2,-1,1.05,.62),
     line([(1.75,1),(2.6,1),(2.6,.3)],L),line([(1.75,-1),(2.6,-1),(2.6,-.3)],L),Point(2.6,0).buffer(.36).difference(Point(2.6,0).buffer(.22))]
    return unary_union(ps)
f2=font(700,110)
images={'name':(norm(name,h=3.0),190),'mise':(norm(mise(),h=3.1),120),'ship':(norm(ship(),w=5.4),170),'lens':(norm(lens(),h=3.3),130),
 'pins':(norm(pins(),w=5.2),150),'flow':(norm(flow(),w=5.6),110),'ola':(norm(text(f2,'Olá.',-10),h=2.7),130)}
rng=np.random.default_rng(5); out={}
for k,(g,n) in images.items():
    a,b,c,d=g.bounds; pts=[]
    while len(pts)<n:
        p=Point(rng.uniform(a,c),rng.uniform(b,d))
        if g.buffer(.05).contains(p): pts.append(p)
    for _ in range(3): # relax a little, keep it irregular
        cells=voronoi_diagram(MultiPoint(pts),envelope=box(a-1,b-1,c+1,d+1)).geoms
        pts=[Point(*(0.5*np.array(cc.intersection(g).centroid.coords[0])+0.5*np.array(min(pts,key=lambda p:cc.distance(p)).coords[0]))) if cc.intersects(g) and cc.intersection(g).area>1e-5 else None for cc in cells]; pts=[p for p in pts if p]
    ps=[]
    for cc in voronoi_diagram(MultiPoint(pts),envelope=box(a-1,b-1,c+1,d+1)).geoms:
        i=cc.intersection(g)
        for q in getattr(i,'geoms',[i]):
            if q.geom_type!='Polygon' or q.area<2e-4: continue
            q=q.buffer(.006,join_style=2).simplify(.004)
            rings=[list(q.exterior.coords)[:-1]]+[list(r.coords)[:-1] for r in q.interiors]
            v=np.array([p for r in rings for p in r]); e=np.cumsum([len(r) for r in rings]).astype(np.uint32)
            t=earcut.triangulate_float64(v,e)
            ps.append({'v':np.round(v,4).tolist(),'r':e.tolist(),'t':t.tolist()})
    out[k]=ps; print(k,len(ps),[round(x,2) for x in g.bounds])
json.dump(out,open('pieces.json','w'))
from PIL import Image,ImageDraw
im=Image.new('RGB',(1500,800),'#ddd');dr=ImageDraw.Draw(im)
for j,(k,ps) in enumerate(out.items()):
    ox,oy=190+(j%4)*370,200+(j//4)*380
    for p in ps:
        s=rng.integers(20,130)
        for i in range(0,len(p['t']),3): dr.polygon([(ox+p['v'][q][0]*62,oy-p['v'][q][1]*62) for q in p['t'][i:i+3]],fill=(int(s),)*3)
im.save('pieces.png')

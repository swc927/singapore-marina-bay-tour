"""Run Blender in background from the directory containing this script. Units in metres."""
from math import sin,cos,atan2,hypot,pi,tau,sqrt,radians,ceil
from pathlib import Path
import bpy, bmesh, json, sys, os
import numpy as np
from mathutils import Vector
from collections import defaultdict
if not bpy.app.background:raise RuntimeError('Use background Blender only.')
os.chdir(Path(__file__).resolve().parent)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
S.unit_settings.system='METRIC'
S.unit_settings.scale_length=1
def col(name):
    c=bpy.data.collections.new(name); S.collection.children.link(c); return c
geo=col('01 • The Helix | architecture')
ref=col('02 • Measured layout & photo | hidden');ref.hide_render=True
studio=col('03 • Illustration | cameras and lights')
w=json.load(open('centreline.json'))['ways']
lon,lat=103.860443,1.287477
def en(q):return ((q[0]-lon)*111291.6,(q[1]-lat)*110574.84)
pts=[]
for k in ['687965211','687965212','687965213','164881537','395120469']:
    for q in reversed(w[k]):
        if not pts or en(q)!=pts[-1]:pts.append(en(q))
# The last sample follows the approach beyond the northern bearing.
xy=np.asarray(pts[:-1])
a,b,c=np.linalg.lstsq(np.c_[2*xy,np.ones(len(xy))],(xy*xy).sum(axis=1),rcond=None)[0]
R=sqrt(c+a*a+b*b)
podAnchor=[en(w[k][0]) for k in ['164881553','164881554','164881555']]
podAnchor.insert(1,en(w['162525603'][1]))
def arc(p):return R*atan2(p[1]-b,p[0]-a)
stations=[43+65*j for j in range(4)]
d0=sum(arc(p)-d for p,d in zip(podAnchor,stations))/4
L=281.
def rise(s):return 5.4+6.20*(1.-((s-L/2)/(L/2))**2)
def P(s,x=0,z=0):
    t=(s+d0)/R
    return Vector((a+(R+x)*cos(t),b+(R+x)*sin(t),rise(s)+z))
print('Radius, basis, control residuals', R, a,b,d0, [(P(d).xy-Vector(p)).length for d,p in zip(stations,podAnchor)],flush=True)
# Native geometry in collections, one mesh per repeating material/function.
mats={}
def mat(name,rgb,metal=0,rough=.45,alpha=1,emission=0):
    m=bpy.data.materials.new(name);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    m.diffuse_color=(*rgb,alpha)
    for k,v in [('Base Color',m.diffuse_color),('Roughness',rough),('Metallic',metal),('Alpha',alpha)]:
        p.inputs[k].default_value=v
    if emission:
        p.inputs['Emission Color'].default_value=(*rgb,1);p.inputs['Emission Strength'].default_value=emission
    if alpha<1:
        m.surface_render_method='DITHERED'
        m.use_transparency_overlap=False
    mats[name]=m
mat('Spiral',(.43,.46,.5),.90,.22)
mat('Brushed',(.32,.34,.38),.82,.27)
mat('Cable',(.19,.22,.26),.76,.23)
mat('Deck',(.22,.23,.24),.01,.77)
mat('Underdeck',(.12,.155,.19),.62,.36)
mat('Pilecap',(.43,.43,.415),.03,.84)
mat('Glass',(.36,.66,.69),.04,.15,.12)
mat('Canopy',(.105,.38,.46),.18,.24,.39)
mat('Mesh',(.075,.102,.120),.27,.43,.42)
mat('LED',(.015,.15,1.),.04,.2,1,3.)
mat('Downlight',(1.,.88,.7),.01,.33,1,1.65)
buf=defaultdict(lambda: [[],[],[]])
def add(k,verts,faces,smooth=False):
    v,f,sh=buf[k];i=len(v)
    v.extend(verts)
    f.extend(tuple(i+t for t in face) for face in faces)
    sh.extend([smooth]*len(faces))
def sweep(k,rings,smooth=False):
    n=len(rings[0]);q=len(rings)
    f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(q-1) for i in range(n)]
    f.extend([tuple(range(n-1,-1,-1)),tuple(range((q-1)*n,q*n))])
    add(k,[p for row in rings for p in row],f,smooth)
def tube(k,path,r,n=8):
    path=list(path)
    if isinstance(r,(float,int)):r=[r]*len(path)
    loops=[]
    x=None
    for i,p in enumerate(path):
        t=(path[min(i+1,len(path)-1)]-path[max(i-1,0)]).normalized()
        if x is None:x=t.orthogonal().normalized()
        x=(x-t*x.dot(t)).normalized()
        y=t.cross(x)
        loops.append([p+r[i]*(cos(tau*j/n)*x+sin(tau*j/n)*y) for j in range(n)])
    sweep(k,loops,True)
def samples(start,end,step=.75):
    n=max(1,ceil((end-start)/step));return [start+(end-start)*i/n for i in range(n+1)]
def sheet(k,path,half,z0,z1):
    # path pairs in station and radial offset
    loops=[]
    for i,(s,x) in enumerate(path):
        s2,x2=path[min(i+1,len(path)-1)];s1,x1=path[max(i-1,0)]
        length=hypot(s2-s1,x2-x1)
        ds,dx=(x2-x1)*half/length,(s1-s2)*half/length
        loops.append([P(s+sign*ds,x+sign*dx,z) for sign,z in [(1,z0),(-1,z0),(-1,z1),(1,z1)]])
    sweep(k,loops)
def slot(s,side):
    return any(abs(s-d)<1.24 for d in (stations if side<0 else [stations[1]+65/12]))
def walk(k,path):
    for z,r in [(1.13,.045),(.805,.024)]:
        tube('Handrails.Brushed',[P(s,x,z) for s,x in path],r)
    sheet('Foot rail.Underdeck',path,.063,.003,.112)
    sheet(k,path,.009,.096,1.113)
    for s,x in path:
        tube('Rail posts.Brushed',[P(s,x,0),P(s,x,1.14)],.034,7)
def oval_tier(k,s,rx,ry,h0,h1):
    n=32
    sweep(k,[[P(s+ry*sin(tau*j/n)*scale,rx*cos(tau*j/n)*scale,h-rise(s)-(rise(s+ry*sin(tau*j/n)*scale)-rise(s))) for j in range(n)] for h,scale in [(h0,.99),(h1-.16,1),(h1,.96)]])
# Horizontal walk, external longitudinal tubes and segmented handrail runs.
sheet('Promenade.Deck',[(s,0) for s in samples(0,L)],3.06,-.21,0)
for side in (-1,1):
    tube('Longitudinal.Spiral',[P(s,side*4.57,-.33) for s in samples(0,L)],.1365,10)
    start=0
    for d in ((stations if side<0 else [stations[1]+65/12])+[L+1.24]):
        end=d-1.24
        walk('Rail infill.Glass',[(s,side*3.) for s in samples(start,end,1.52)])
        start=d+1.24
# Principal outer and inner coils. The inner profile follows the flattened upper arch shown in section.
def hel(s,j,inner=False):
    num=5 if inner else 6
    phase=216 if inner else 225
    angle=(s-43)*tau/(( -5 if inner else 6)*(65/6))+tau*j/num+radians(phase)
    dx,dz=cos(angle),sin(angle)
    if inner:return P(s,4.7*dx,.56+3.46*dz)
    return P(s,5.4*dx,2.34+5.4*dz)
for inn,n in [(False,6),(True,5)]:
    for j in range(n):
        tube(('Inner' if inn else 'Outer')+f' {j+1:02}.Spiral',[hel(s,j,inn) for s in samples(0,L,.41)],.1365,12)
        if not inn:
            for s in samples(.5,L-.5,1.26):
                p=hel(s,j,inn);u=(p-P(s,0,2.34)).normalized()
                tube('Lamp rims.Cable',[p+.112*u,p+.174*u],.073,7)
                tube('Point lights.LED',[p+.17*u,p+.185*u],.055,7)
# Crossbeams, bracing and tension ties at 65/24 metres. Leave openings into the pods.
for s in [0]+[43+i*65/24 for i in range(-15,88)]+[L]:
    if not 0<s<L:continue
    outer=[hel(s,j) for j in range(6)]
    inner=[hel(s,j,True) for j in range(5)]
    for half,z0,z1 in [(.04,-.5,-.21),(.14,-.525,-.49),(.14,-.24,-.21)]:
        sheet('I beams.Underdeck',[(s,-4.57),(s,4.57)],half,z0,z1)
    for group,pair in [(outer,inner),(inner,outer)]:
        for p in group:
            q=group[(group.index(p)+1)%len(group)]
            dx=(p-P(s)).xy.dot((P(s,1)-P(s)).xy)
            if slot(s,dx) and max(p.z,q.z)>rise(s)-.3 and min(p.z,q.z)<rise(s)+2.24:continue
            # Raking struts join surrounding rings, avoiding the central walking clearance.
            if group is outer:
                tube('Stiffening bars.Brushed',[p,q],.049,6)
                near=sorted(pair,key=lambda pt:(pt-p).length)
                for k,r in [(0,.061),(1,.019)]:
                    end=near[k]
                    if slot(s,dx) and max(p.z,end.z)>rise(s)-.24 and min(p.z,end.z)<rise(s)+2.28:continue
                    if (end-p).length>.23:tube(('Radial strut.Brushed' if k==0 else 'Spoke.Cable'),[p,end],r,7)
                if p.z<rise(s)-.62:tube('Soffit ribs.Brushed',[p,P(s,0,-.38)],.066)
            else:
                if min(p.z,q.z)>rise(s)+1.87 or s in [0,L]:tube('Upper tie.Cable',[p,q],.021,6)
# Segmented glass and mesh patches follow the ascending inner ribs, trimmed at the arch.
for i in range(-1,15):
    mid=10.8333+21.666667*i
    if mid<3 or mid>L-3:continue
    def shade(s,h):
        ang=pi/2+h*.88-(s-mid)*.064
        return P(s,4.37*cos(ang),.55+3.24*sin(ang))
    typ='Mesh' if i%2 else 'Canopy'
    for j in range(8):
        ss=samples(max(0,mid-4.15),min(L,mid+4.15),1.05)
        h0=-1+j*.25;h1=h0+.25
        sweep('Shade.'+typ,[[shade(s,h)+Vector((0,0,z)) for h,z in [(h0,0),(h1,0),(h1,.022),(h0,.022)]] for s in ss])
        if not i%2 or j in [0,4]:
            tube('Shade edges.Brushed',[shade(s,h0) for s in ss],.029,6)
    tube('Shade edges.Brushed',[shade(s,1.) for s in ss],.039,6)
    for s in (ss[0],ss[-1]):
        tube('Shade ribs.Brushed',[shade(s,j/8) for j in range(-8,9)],.062,8)
        for h in (-.61,.61):
            top=shade(s,h)
            target=min([hel(s,j,True) for j in range(5)],key=lambda v:(v-top).length)
            tube('Shade hangers.Brushed',[top,target],.053)
            tube('Downlight case.Brushed',[top,top-Vector((0,0,.17))],.091)
            tube('Shade light.Downlight',[top-Vector((0,0,.17)),top-Vector((0,0,.18))],.075)
# Elliptical bay-side pods. Their throats are open across the handrail line.
for d in stations:
    from math import asin
    th=asin(1.24/6.85)
    rim=[(d+1.24,-3.06),(d+1.24,-4.54)]+[(d+6.85*sin(t),-9.78+4.02*cos(t)) for t in samples(th,tau-th,.16)]+[(d-1.24,-4.54),(d-1.24,-3.06)]
    def slab(k,rim,h1,h2):
        n=len(rim)
        # A gently sloping pod has the local tangent slope of the walkway.
        sweep(k,[[P(s,x,z) for s,x in rim] for z in (h1,h2)])
    slab('Viewing pods.Deck',rim,-.24,0)
    sheet('Pod edge.Brushed',rim,.054,-.36,.034)
    walk('Pod rail.Glass',rim)
    foot=P(d,-7.48,-2.22)
    tube('Pod truss.Brushed',[P(d,-4.57,-.34),foot,P(d,-13.69,-.28)],.122,9)
    tube('Pod truss.Brushed',[foot,P(d,-7.48,-.18)],.133,9)
    for off in [-4.15,-2.075,0,2.075,4.15]:
        end=-9.78-3.94*sqrt(1-(off/6.85)**2)
        tube('Pod fans.Brushed',[foot,P(d+off,end,-.28)],.086)
        sheet('Underpod.Underdeck',[(d+off,end),(d+off,-5.99 if abs(off)>1.24 else -3.06)],.072,-.405,-.195)
        tube('Pod fans.Brushed',[foot,P(d+off*.64,-2.41,-2.30)],.122)
    # Four rounded concrete pile caps. A pair of tripods rises from each.
    oval_tier('Pile caps.Pilecap',d,7.64,3.63,-.38,1.12)
    for side in (-1,1):
        base=P(d,side*4.26,1.12-rise(d))
        tube('Base collars.Brushed',[base,base+Vector((0,0,.22))],.71,16)
        for sign in (-1,1,0):
            tip=P(d+sign*2.70,side*(2.56 if sign else .045),-2.32 if sign else -2.99)
            tube('Tapered pier.Brushed',[base.lerp(tip,f) for f in (0,.18,.5,.82,1)],[.17,.235,.3,.235,.17],12)
            close=min([hel(d+sign*2.70,j) for j in range(6)],key=lambda v:(v-tip).length)
            tube('Pier saddle.Brushed',[tip,close],.135)
d=stations[1]+65/12
slab('Bayfront junction.Deck',[(d-1.24,3.06),(d+1.24,3.06),(d+1.24,11.1),(d-1.24,11.1)],-.29,0)
for sign in (-1,1):
    walk('Connector glass.Glass',[(d+sign*1.24,x) for x in samples(3.06,11.1,1.6)])
# Finished geometry. Recalculate closed-island normals in edit-safe order.
checks={}
for k,(v,f,sh) in buf.items():
    name,finish=k.split('.')
    m=bpy.data.meshes.new('SM_'+name+'_'+finish)
    m.from_pydata(v,[],f)
    m.materials.append(mats[finish])
    m.polygons.foreach_set('use_smooth',sh)
    m.update()
    bm=bmesh.new();bm.from_mesh(m)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    checks[k]=dict(triangles=sum(len(face.verts)-2 for face in bm.faces),nonmanifold=sum(not e.is_manifold for e in bm.edges),degenerate=sum(face.calc_area()<1.e-8 for face in bm.faces),loose=sum(len(p.link_faces)==0 for p in bm.verts))
    bm.to_mesh(m);bm.free()
    m.update()
    o=bpy.data.objects.new(m.name,m);geo.objects.link(o)
    o['material']=finish
    o['source']='Photo-referenced interpretation. See Helix sources and dimensions.'
    o.select_set(True)
# Reference-only elements. No creator photographs are rendered or projected.
im=bpy.data.images.load(str(Path('reference-17.jpg').resolve()));im.pack();im.filepath='//reference-17.jpg'
e=bpy.data.objects.new('REF_17 | Deck, Kung Bernard • CC BY 2.0',None);e.empty_display_type='IMAGE';e.data=im;e.empty_display_size=14;e.rotation_euler.x=pi/2;e.location=(-33,-5,10);ref.objects.link(e);e.hide_render=True
line=bpy.data.meshes.new('SM_Control points | OSM')
line.from_pydata([(x,y,0) for x,y in pts],[(i,i+1) for i in range(len(pts)-1)],[])
e=bpy.data.objects.new('SM_Centreline | © OpenStreetMap contributors',line);ref.objects.link(e)
ref.hide_viewport=True
credits=bpy.data.texts.new('Helix sources and dimensions')
credits.write(Path('SOURCES.md').read_text(encoding='utf8'))
S['WGS84_origin_lon_lat']=[lon,lat]
S['Z_zero']='Approximate waterline'
S['Geographic axes']='East +X, North +Y, up +Z, metres'
S['Attribution']='© OpenStreetMap contributors. ODbL 1.0. See Helix sources and dimensions.'
bpy.ops.export_scene.gltf(filepath=str(Path('Helix.glb').resolve()),export_format='GLB',use_selection=True,export_extras=True,export_yup=True,export_cameras=False,export_lights=False,export_texcoords=False)
bpy.ops.object.select_all(action='DESELECT')
# Lighting is a neutral photographic studio for examining form, external to the GLB.
S.render.engine='CYCLES';S.cycles.samples=4;S.cycles.use_denoising=True
S.cycles.max_bounces=3
S.cycles.transparent_max_bounces=6
S.render.resolution_x=1500;S.render.resolution_y=920;S.render.resolution_percentage=100
S.render.image_settings.file_format='PNG'
S.view_settings.view_transform='AgX'
S.view_settings.look='AgX - Medium High Contrast'
world=bpy.data.worlds.new('Pale blue studio');S.world=world;world.use_nodes=True
tree=world.node_tree;bg=tree.nodes['Background']
tc=tree.nodes.new('ShaderNodeTexCoord')
sep=tree.nodes.new('ShaderNodeSeparateXYZ')
tree.links.new(tc.outputs['Normal'],sep.inputs[0])
ramp=tree.nodes.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].color=(.50,.68,.88,1)
ramp.color_ramp.elements[1].color=(.05,.093,.145,1)
ramp.color_ramp.elements.new(.12).color=(.13,.21,.27,1)
ramp.color_ramp.elements.new(.65).color=(.43,.63,.68,1)
tree.links.new(sep.outputs['Z'],ramp.inputs[0]);tree.links.new(ramp.outputs[0],bg.inputs['Color'])
bg.inputs['Strength'].default_value=.78
sun=bpy.data.lights.new('Studio sun','SUN');sun.energy=6.4;sun.angle=.045;sun.color=(1,.875,.704)
l=bpy.data.objects.new('Studio sun',sun);studio.objects.link(l);l.rotation_euler=(radians(28),radians(-42),radians(-25))
def cam(name,p,target,lens):
    c=bpy.data.cameras.new(name);o=bpy.data.objects.new(name,c);studio.objects.link(o)
    o.location=p;o.rotation_euler=(target-p).to_track_quat('-Z','Y').to_euler();c.lens=lens;c.clip_end=1600;c.clip_start=.055
    return o
detail=cam('Bay-side overview',P(2,-46,18),P(51,-4,.7),43)
walk_cam=cam('On the deck',P(70,-.58,1.61),P(96,0,2.74),18)
aerial=cam('Full alignment',Vector((-240,-180,125)),P(140,-18,0),31)
aerial.data.type='ORTHO';aerial.data.ortho_scale=280
S.camera=detail
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_location=P(51,-4,.8)
            area.spaces.active.region_3d.view_distance=62
            area.spaces.active.region_3d.view_rotation=detail.rotation_euler.to_quaternion()
            area.spaces.active.overlay.show_overlays=False
            area.spaces.active.shading.color_type='MATERIAL'
            area.spaces.active.clip_end=1500
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(Path('Helix.blend').resolve()),compress=True,relative_remap=False)
result=dict(origin=[lon,lat],axes='Blender X east Y north Z up. glTF X east Y up Z south.',metres=1,arcRadius=R,deckLength=L,podResiduals=[round((P(d).xy-Vector(p)).length,3) for d,p in zip(stations,podAnchor)],triangles=sum(o['triangles'] for o in checks.values()),components=checks,stations=[list(P(s)) for s in samples(0,L,1)])
Path('geometry.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print('Triangles',result['triangles'],'Check list',[i for i in checks if any(checks[i][k] for k in ('nonmanifold','degenerate','loose'))],flush=True)
if '--' in sys.argv:
    for key,camera in [('view',detail),('deck',walk_cam),('all',aerial)]:
        if key in sys.argv:
            S.camera=camera
            S.render.filepath=str(Path(key+'.png').resolve());bpy.ops.render.render(write_still=True)

"""Singapore National Stadium exterior roof study. Run only in a new Blender background process.
blender --background --factory-startup -P stadium.py -- --photo ../jpg/A7.jpg
Omit --photo for geometry alone. See STADIUM.md for sources, attribution and limits.
"""
from math import *
from pathlib import Path
import sys, json, argparse
import bpy
from mathutils import Vector, Matrix
if not bpy.app.background:
    raise RuntimeError('Use a fresh Blender background process.')
parser=argparse.ArgumentParser()
parser.add_argument('--photo',type=Path)
parser.add_argument('--out',type=Path,default=Path(__file__).resolve().parent)
args=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
args.out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
sc.unit_settings.scale_length=1
def group(name):
    c=bpy.data.collections.new(name); sc.collection.children.link(c);return c
roof=group('01 | Fixed roof and concrete tension ring')
move=group('02 | Retractable ETFE halves | closed')
frame=group('03 | Main arches and giant louvres')
ref=group('04 | SkyPark reference camera | not exported')
def mat(name,col,met=.15,rough=.6):
    m=bpy.data.materials.new(name)
    if bpy.app.version<(5,0,0):m.use_nodes=True
    m.diffuse_color=(*col,1)
    p=m.node_tree.nodes.get('Principled BSDF')
    for k,v in [('Base Color',(*col,1)),('Metallic',met),('Roughness',rough)]: p.inputs[k].default_value=v
    return m
skin=mat('Fixed cladding',(.49,.5,.53),.31,.55)
foil=mat('ETFE cushions',(.72,.74,.79),.04,.51)
steel=mat('Steel ribs',(.39,.43,.48),.55,.36)
trim=mat('Edge flashing',(.62,.65,.71),.41,.45)
shade=mat('PTFE louvres',(.62,.66,.70),.06,.53)
shadow=mat('Expansion joints',(.07,.09,.12),.38,.44)
ring=mat('Concrete ring',(.25,.27,.28),.02,.88)
credit='Photo by CEphoto, Uwe Aranas | CC BY-SA 3.0 | https://creativecommons.org/licenses/by-sa/3.0/ | Mapped to an approximate roof, restricted to visible surfaces.'
source='https://commons.wikimedia.org/wiki/File:Singapore_Singapore-Sports-Hub-with-National-Stadium-01.jpg'
photo=None
if args.photo:
    photo=mat('CEphoto, Uwe Aranas | CC BY-SA 3.0 | SW photo projection',(.55,.55,.55),.09,.64)
    im=bpy.data.images.load(str(args.photo.resolve()))
    if abs(im.size[0]/im.size[1]-1280/738)>.004:raise RuntimeError('Use uncropped photo A7')
    im.pack()
    im.filepath='//A7.jpg'
    im.name='A7 | Photo by CEphoto, Uwe Aranas'
    tx=photo.node_tree.nodes.new('ShaderNodeTexImage'); tx.image=im;tx.location=(-390,280)
    photo.node_tree.links.new(tx.outputs[0],photo.node_tree.nodes['Principled BSDF'].inputs[0])
    photo['attribution']=credit;photo['source']=source
# Local x across the field, y points NE. Rotate to Blender east / north / up.
H=radians(50.2)
enu=Matrix.Rotation(-H,3,'Z')
a=156.;b=70.;z0=9.;R=(a*a+b*b)/(2*b);cz=z0+b-R
def Z(x,y,delta=0): return cz+sqrt(max(0,(R+delta)**2-x*x-y*y))
# Perspective fit in A7's 1280 x 738 raster. Anchors and residuals in STADIUM.md.
t=.279199485;e=.0684140975;D=2610.;S=2.53321056
def uv(v):
    x,y,z=v; z-=z0
    u=x*cos(t)+y*sin(t); d=x*sin(t)-y*cos(t)
    k=S/(1-(d*cos(e)+z*sin(e))/D)
    return ((628.513265+u*k)/1280,1-(421.163086-(z*cos(e)-d*sin(e))*k)/738)
def mask(v,m):
    x,y,z=v;u,w=uv(v);u*=1280;w=(1-w)*738
    incidence=(x*sin(t)*cos(e)-y*cos(t)*cos(e)+(z-cz)*sin(e))/R
    if incidence<.175 or w<238 or w>440:return False
    if m==foil:
        return 440<u<790 and w<348 and y<0
    if m==skin:
        # Leave a margin at foil occlusions, louvres and the open portal.
        if abs(x)<54 or y>22 or w>404:return False
        if 424<u<665 and w<359:return False
        if 658<u<772 and w<355-(u-658)*.82:return False
        if 422<u<473 and w<340:return False
        if 430<u<647 and w>=350:return False
        return True
    return False
def obj(name,verts,faces,m,col,project=False,smooth=False):
    mesh=bpy.data.meshes.new('SM_'+name)
    mesh.from_pydata([enu @ Vector(p) for p in verts],[],faces);mesh.update()
    if mesh.validate(): raise ValueError(name+' invalid mesh')
    o=bpy.data.objects.new(mesh.name,mesh);col.objects.link(o);mesh.materials.append(m)
    o['origin']='National Stadium, Kallang | 1.3044408 N, 103.8743463 E | OSM way 182827369 | approximate'
    o['scope']='Approximate roof study, metres. +X east, +Y north, +Z up. Local ground datum.'
    if project:
        layer=mesh.uv_layers.new(name='A7 | calibrated perspective')
        if photo: mesh.materials.append(photo);o['photo']=credit;o['source']=source
        for poly in mesh.polygons:
            if photo and all(mask(verts[i],m) for i in poly.vertices):
                poly.material_index=1
            for j in poly.loop_indices: layer.data[j].uv=uv(verts[mesh.loops[j].vertex_index])
    if smooth:
        for p in mesh.polygons:p.use_smooth=True
    return o
def grid(name,f,n,k,m,col,proj=False,rev=False,thick=0):
    v=[f(i/n,j/k) for i in range(n+1) for j in range(k+1)]
    faces=[]
    for i in range(n):
        for j in range(k):
            q=i*(k+1)+j
            face=(q,q+k+1,q+k+2,q+1)
            faces.append(face[::-1] if rev else face)
    o=obj(name,v,faces,m,col,proj,True)
    if thick:
        mod=o.modifiers.new('Thin outer skin | approximate','SOLIDIFY');mod.thickness=thick
        mod.offset=-1
        if proj and photo:
            o.data.materials.append(m);mod.material_offset=2;mod.material_offset_rim=2
    return o
# A sweep of circular sections with capped ends. Group same-material pieces together.
sweeps={}
def pipe(label,P,r,m=steel,col=frame,N=6):
    v,faces=sweeps.setdefault((label,m,col),([],[]));L=len(v)
    P=[Vector(p) for p in P]
    normal=None
    for i,p in enumerate(P):
        T=(P[min(i+1,len(P)-1)]-P[max(0,i-1)]).normalized()
        if normal is None:
            normal=T.cross(Vector((0,0,1)) if abs(T.z)<.9 else Vector((1,0,0))).normalized()
        normal=(normal-T*normal.dot(T)).normalized()
        B=T.cross(normal)
        for j in range(N):
            w=2*pi*j/N;v.append(tuple(p+r*(cos(w)*normal+sin(w)*B)))
            if i:
                u=L+i*N+j;h=L+i*N+(j+1)%N
                faces.append((u-N,h-N,h,u))
    faces.extend([tuple(range(L+N-1,L-1,-1)),tuple(range(len(v)-N,len(v)))])
def sample(f,n=96):return [f(i/n) for i in range(n+1)]
def lerp(a,b,u):return a+u*(b-a)
def fr(x,y):return (x,y,Z(x,y))
P=asin(30.955/a)
kv=(41**2-30.955**2)/(a*a-30.955**2)
def rim(q):return min(41/sqrt(sin(q)**2+kv*cos(q)**2), 79/max(-cos(q),.0001))
def top(q):
    # Louvres taper toward the two ends, fitted to the visible south-west silhouette.
    c=max(0,min(1,(sin(q)-sin(P))/(1-sin(P))))
    return 2.4+28*c**.89 if q<pi-P else 0
def inner(q):return sqrt(R*R-(R-b+top(q))**2)
def shell(q,r,side,dz=0):
    x=side*r*sin(q);y=-r*cos(q);return (x,y,Z(x,y)+dz)
# Split at the roof aperture. A small nonzero interval prevents zero-area faces at the tips.
for s in [-1,1]:
    side='east' if s==1 else 'west'
    start=P+.004
    while rim(start)>inner(start)-.08:start+=.0005
    def cover(u,v):
        q=lerp(start,pi,u)
        return shell(q,lerp(rim(q),inner(q),v),s)
    grid('Fixed skin '+side,cover,190,55,skin,roof,True,s==1)
    pipe('Giant louvre header',sample(lambda u: shell(lerp(start,pi-P,u),inner(lerp(start,pi-P,u)),s,.12),150),.55,steel)
    for j in range(5):
        def slat(u,v):
            q=lerp(start,pi-P-.0005,u); ri=inner(q)
            r=lerp(ri,a,(j+.43)/5)
            x,y,z=shell(q,r,s);reach=(v-.5)*min(3.25,(a-ri)/4.5)
            return (x+reach*sin(q)*s,y-reach*cos(q),z-.35*reach)
        grid('Louvre '+side+' '+str(j+1),slat,152,1,shade,frame,False,s==1,.16)
    def panel(u,v):
        y=lerp(-121.93+7.23*u*u,84.8-5*u*u,v)
        x=s*u*50*sqrt(1-.24*(y/122)**2)
        return x,y,Z(x,y,3)
    grid('Moving cushion '+side,panel,44,128,foil,move,True,s<0,.2)
    for u in [0,1]:
        if u==0 and s<0:continue
        pipe('Cushion longitudinal perimeter',sample(lambda v:panel(u,v)),.48,shadow,move)
    for v in [0,1]:
        pipe('Cushion ends',sample(lambda u:panel(u,v),30),.45,trim,move)
    # Narrow seams reproduce the row rhythm visible in A7. Count is approximate.
    for i in range(1,64):
        pipe('Cushion transverse seams',sample(lambda u:tuple(Vector(panel(u,i/64))+Vector((0,0,.09))),32),.084,trim,move,5)
    def opening(v):
        y=lerp(-sqrt(a*a-30.955**2),79,v)
        return fr(s*sqrt(41**2-kv*y*y),y)
    pipe('Transverse aperture edges',sample(opening,120),1.06,trim)
    for index,(y,q) in enumerate(zip([-117,-69,-21,27,75,123],[24,44,64,83,103,125])):
        lim=sqrt(a*a-y*y)
        x0=sqrt(41**2-kv*y*y) if y<79 else 0
        pipe('Arch flashing',sample(lambda u:fr(s*lerp(x0,lim,u),y),60),.59,trim)
        if index<5:
            x1=a*sin(radians(q));y1=-a*cos(radians(q))
            pipe('Diagonal flashing',sample(lambda u:fr(s*lerp(x0,x1,u),lerp(y,y1,u)),55),.6,trim)
for i,y in enumerate([-117,-69,-21,27,75,123]):
    lim=sqrt(a*a-y*y)
    def beam(x):
        drop=5.-2.5*(x*x+y*y)/a**2
        return x,y,Z(x,y)-drop
    pipe('Runway lower chords',sample(lambda u:beam(lerp(-lim,lim,u)),100),.245,steel)
    for dy in [-1.05,1.05]:
        def rail(x):return (x,y+dy,Z(x,y)-.23)
        pipe('Runway upper chords',sample(lambda u:rail(lerp(-lim,lim,u)),100),.245,steel)
        n=round(2*lim/6)
        for j in range(n):
            pipe('Runway web', [beam(lerp(-lim,lim,j/n)),rail(lerp(-lim,lim,(j+.5)/n)),beam(lerp(-lim,lim,(j+1)/n))],.13,steel,frame,5)
def annulus():
    v=[];faces=[];n=256
    for i in range(n):
        q=2*pi*i/n
        for r,z in [(154,7),(158,7),(158,9),(154,9)]:
            v.append((r*cos(q),r*sin(q),z))
        for j in range(4):
            A=4*i+j;B=4*i+(j+1)%4
            faces.append((A,(A+4)%(n*4),(B+4)%(n*4),B))
    obj('Level 3 tension ring',v,faces,ring,roof)
annulus()
for (name,m,col),(v,f) in sweeps.items():obj(name,v,f,m,col,False,True)
# Calibrated Blender camera. Render from it to compare against the visible photographic edges.
cam=bpy.data.cameras.new('SkyPark | fitted lens');c=bpy.data.objects.new('Camera from MBS | A7',cam);ref.objects.link(c)
center=Vector((0,0,9)); direction=enu @ Vector((sin(t)*cos(e),-cos(t)*cos(e),sin(e)))
c.location=center+D*direction;c.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
cam.lens=D*S*36/1280;cam.sensor_width=36;cam.sensor_fit='HORIZONTAL'
cam.shift_x=(640-628.513265)/1280;cam.shift_y=(421.163086-369)/1280
cam.clip_start=1;cam.clip_end=8000;sc.camera=c
sc.render.resolution_percentage=100;sc.render.resolution_x=1280;sc.render.resolution_y=738
if photo:
    cam.show_background_images=True;bkg=cam.background_images.new();bkg.image=im;bkg.alpha=.45
    sc['credit']=credit;sc['source']=source
for screen in bpy.data.screens:
    for ar in screen.areas:
        if ar.type=='VIEW_3D':
            view=ar.spaces.active;view.clip_end=10000;view.region_3d.view_distance=425
            view.region_3d.view_location=(0,0,35);view.overlay.show_overlays=False
            view.shading.color_type='TEXTURE'
            view.region_3d.view_rotation=Vector((-.55,.75,-.40)).to_track_quat('-Z','Y')
meshes=[o for o in sc.objects if o.type=='MESH']
checks={'objects':len(meshes),'faces':sum(len(o.data.polygons) for o in meshes),'photo_faces':sum(p.material_index==1 for o in meshes for p in o.data.polygons),'minimum_area':min(p.area for o in meshes for p in o.data.polygons)}
assert checks['minimum_area']>0
print('STADIUM',checks)
bpy.context.preferences.filepaths.save_version=0
name='National-Stadium' if photo else 'National-Stadium-geometry'
bpy.ops.wm.save_as_mainfile(filepath=str((args.out/(name+'.blend')).resolve()),compress=True,relative_remap=False)
bpy.ops.export_scene.gltf(filepath=str((args.out/(name+'.glb')).resolve()),export_format='GLB',export_apply=True,export_extras=True,export_cameras=False,export_yup=True,export_copyright=credit if photo else 'National Stadium exterior shell study')

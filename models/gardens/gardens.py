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
geo=col('01 • Bay South | architecture')
ref=col('02 • Measured layout & photo | hidden');ref.hide_render=True
studio=col('03 • Illustration | cameras and lights')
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
from math import radians
lon,lat=103.8646877,1.2845255
source=json.load(open('footprints.json'))
fit=json.load(open('fit.json'))
mat('White arch',(.79,.823,.84),.35,.32)
mat('Frame',(.071,.113,.135),.62,.29)
mat('Hangers',(.58,.63,.68),.66,.29)
mat('Foundation',(.099,.124,.12),.07,.69)
for i,c in enumerate([(.031,.13,.127),(.044,.173,.163),(.060,.189,.181),(.038,.148,.148),(.070,.21,.214)]):
    mat('Glazing '+str(i),c,.57,.13,.67)
    m=mats['Glazing '+str(i)];pr=m.node_tree.nodes.get('Principled BSDF')
    pr.inputs['Coat Weight'].default_value=.5
    pr.inputs['Coat Roughness'].default_value=.093
def mix(points,u):
    u=float(u)
    a,b,c,d=points
    return (1-u)**3*a+3*u*(1-u)**2*b+3*u*u*(1-u)*c+u**3*d
def beam(k,path,width,depth,axis):
    loops=[]
    for i,p in enumerate(path):
        t=(path[min(len(path)-1,i+1)]-path[max(0,i-1)]).normalized()
        q=t.cross(axis).normalized()*depth/2
        pdir=q.cross(t).normalized()*width/2
        loops.append([p+pdir+q,p-pdir+q,p-pdir-q,p+pdir-q])
    sweep(k,loops)
def glass(k,corners,j,tag):
    A,B,C,D=corners
    n=(B-A).cross(D-A).normalized()*.015
    idx=([3,0,1,3,2,3,1,3,4,0,3,2,1,3,1,3,1,3,0])[(j*11+tag*31+(j//7)*9)%19]
    sweep(k+'.Glazing '+str(idx),[[p-n for p in corners],[p+n for p in corners]])
def point(v,z=0):return Vector((v[0],v[1],z))
stats={}
for i,name in enumerate(['Flower Dome','Cloud Forest']):
    cfg=fit[name]
    p=(np.array(source[name]['points'])[:-1]-[lon,lat])*[111291.6,110574.84]
    a=radians([-21,-33][i]);M=np.array([[cos(a),sin(a)],[-sin(a),cos(a)]])
    mid=((p@M.T).max(axis=0)+(p@M.T).min(axis=0))*.5
    origin=mid@M
    W,D,H,N=[(170,86,38,16),(118,77,58,12)][i]
    uaxis=Vector((cos(a),sin(a),0));vaxis=Vector((-sin(a),cos(a),0))
    def loc(x,y,z):return point(origin,z)+float(x)*uaxis+float(y)*vaxis
    # The arch apex line is the fitted ridge from the source photo; the geometry in between is interpolated.
    fan,ridge,tilt,drop,skew=cfg['params']
    def control(s,outer):
        tip=H*(1-(s-skew)**2*drop/(1+abs(skew))**2-.07*s**4)
        if not outer:tip*=([35/38,54/58][i])
        else:tip-=.56
        # Viewed in aerial reference 33 the toes fan out towards the reservoir. The steel
        # continues out past the near-vertical glazed wall to cover the waterfront walk.
        dy=D/2+([13,10][i] if outer else 0)
        baseX=s*W*(.482 if outer else .480)
        heel=loc(baseX,dy-s*s*([21,25][i]),0)
        apex=loc(s*(W/2)*fan,ridge+tilt*s*s,tip)
        end=loc(s*W*.153,-D/2+([12,9][i])*s*s,0)
        return heel,apex,end
    def Q(s,t,outer=False):
        start,apex,end=control(s,outer)
        span=(end-apex);span.z=0
        if t<=.38:
            # A steep northern wall and soft, asymmetric shoulders, joined with a horizontal tangent.
            top=start.lerp(apex,.24)
            top.z=apex.z*.47
            # Slight transverse slope near the high ridge, diminishing near end fans.
            tangent=span-uaxis*span.dot(uaxis)*.61
            return mix((start,top,apex-tangent*.173,apex),t/.38)
        tangent=span-uaxis*span.dot(uaxis)*.61
        return mix((apex,apex+tangent*.275,apex+span*.76-Vector((0,0,apex.z*.54)),end),(t-.38)/.62)
    # Mapped floor plate and north/front glazing. End-wall control follows the mapped perimeter.
    controlmesh=bpy.data.meshes.new('SM_Plan | '+name)
    controlmesh.from_pydata([point(v) for v in p],[(j,(j+1)%len(p)) for j in range(len(p))],[])
    ref.objects.link(bpy.data.objects.new(controlmesh.name,controlmesh))
    sweep(name+' plinth.Foundation',[[point(v,h) for v in p] for h in (-.62,.004)])
    ns,nt=[(68,44),(41,49)][i]
    us=[.985*(j*2/ns-1) for j in range(ns+1)]
    vs=np.r_[np.linspace(0,.38,20),np.linspace(.38,1,nt-18)[1:]].tolist()
    assert len(vs)==nt+1
    surf=[[Q(s,t) for t in vs] for s in us]
    count=0
    for j,row in enumerate(surf):
        beam(name+' ribs.Frame',row,.092,.16,uaxis)
        if j==ns:break
        for k in range(nt):
            glass(name,[row[k],row[k+1],surf[j+1][k+1],surf[j+1][k]],j,k)
            count+=1
    for k,t in enumerate(vs):
        beam(name+' purlins.Frame',[row[k] for row in surf],.082,.104,Vector((0,0,1)) if t<.2 else vaxis)
    # Close end walls from terminal arch down to the edge of the footprint.
    for sign,row in [(-1,surf[0]),(1,surf[-1])]:
        xy=p@M.T-mid
        xy*=np.array([sign,1])
        axis=np.array([.75,.65])
        front=np.argmax(xy[:,0]-.03*np.abs(xy[:,1]))
        # End-wall sill runs from each corner to the inland heel of its last rib.
        lower=[]
        for k,(top,t) in enumerate(zip(row,vs)):
            foot=top.copy();foot.z=0
            v=(foot-point(origin)).dot(vaxis)
            intersections=[]
            for (x1,y1),(x2,y2) in zip(xy,np.roll(xy,-1,axis=0)):
                if min(y1,y2)<=v<=max(y1,y2) and abs(y2-y1)>.0001:intersections.append(x1+(x2-x1)*(v-y1)/(y2-y1))
            if intersections:
                edge=loc(sign*max(intersections),v,0)
                foot=foot.lerp(edge,min(1,5*t,5*(1-t)))
            lower.append(foot)
            if 0<k<nt:
                tube(name+' end supports.Frame',[foot,top],.068,6)
        # Divide the end skins at roughly equal heights across the two flanks.
        nrows=4 if i==0 else 6
        for j in range(nrows):
            for k in range(1,nt-1):
                a0=lower[k].lerp(row[k],j/nrows)
                b0=lower[k+1].lerp(row[k+1],j/nrows)
                a1=lower[k].lerp(row[k],(j+1)/nrows)
                b1=lower[k+1].lerp(row[k+1],(j+1)/nrows)
                glass(name,[a0,b0,b1,a1],k,j);count+=1
            if j:
                tube(name+' end trim.Frame',[v.lerp(w,j/nrows) for v,w in zip(lower,row)],.052,6)
        for a0,b0,c0 in [(row[0],row[1],lower[1]),(row[-1],row[-2],lower[-2])]:
            normal=(b0-a0).cross(c0-a0).normalized()*.014
            sweep(name+'.Glazing 2',[[v+normal for v in [a0,b0,c0]],[v-normal for v in [a0,b0,c0]]]);count+=1
    for j,s in enumerate(np.linspace(-.985,.985,N)):
        pts=[Q(s,t,True) for t in np.linspace(0,1,121)]
        axis=Vector((pts[-1].y-pts[0].y,pts[0].x-pts[-1].x,0)).normalized()
        beam(name+f' arch {j+1:02}.White arch',pts,1.12 if i==0 else 1.22,1.16,axis)
        for ix,t in enumerate(np.linspace(.35,.92,15)):
            foot=Q(s,t)
            top=Q(s,t,True)
            if (top-foot).length>.62:
                tube(name+' hangers.Hangers',[foot,top],.071,6)
                if ix%2==0:
                    tube(name+' hangers.Hangers',[foot,Q(s,t+.037,True)],.053,6)
    assert count==[3332,2577][i]
    stats[name]=dict(arches=N,panels=count,heelSpan=W,depth=D,nominalHeight=H)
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
    o['source']='Photo-referenced interpretation. See Conservatories sources and dimensions.'
    o.select_set(True)

for i,num in enumerate([33,38]):
    pic='reference-'+str(num)+'.jpg'
    im=bpy.data.images.load(str(Path(pic).resolve()));im.pack();im.filepath='//'+pic
    e=bpy.data.objects.new(['REF_33 | Mustang Joe • CC0','REF_38 | Zairon • CC BY-SA 4.0'][i],None);e.empty_display_type='IMAGE';e.data=im;e.empty_display_size=90;e.rotation_euler.x=pi/2;e.location=(i*110,68,36);ref.objects.link(e);e.hide_render=True
ref.hide_viewport=True
credits=bpy.data.texts.new('Conservatories sources and dimensions')
credits.write(Path('SOURCES.md').read_text(encoding='utf8'))
S['WGS84_origin_lon_lat']=[lon,lat]
S['Z_zero']='Nominal conservatory floor'
S['Geographic axes']='East +X, North +Y, up +Z, metres'
S['Attribution']='© OpenStreetMap contributors. ODbL 1.0. See Conservatories sources and dimensions.'
bpy.ops.export_scene.gltf(filepath=str(Path('Conservatories.glb').resolve()),export_format='GLB',use_selection=True,export_extras=True,export_yup=True,export_cameras=False,export_lights=False,export_texcoords=False)
bpy.ops.object.select_all(action='DESELECT')
# Lighting is a neutral photographic studio for examining form, external to the GLB.
S.render.engine='CYCLES';S.cycles.samples=6;S.cycles.use_denoising=True
S.cycles.max_bounces=3
S.cycles.transparent_max_bounces=4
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
ramp.color_ramp.elements[0].color=(.84,.90,.91,1)
ramp.color_ramp.elements[1].color=(.05,.093,.145,1)
ramp.color_ramp.elements.new(.12).color=(.39,.52,.535,1)
ramp.color_ramp.elements.new(.65).color=(.43,.63,.68,1)
tree.links.new(sep.outputs['Z'],ramp.inputs[0]);tree.links.new(ramp.outputs[0],bg.inputs['Color'])
bg.inputs['Strength'].default_value=.78
sun=bpy.data.lights.new('Studio sun','SUN');sun.energy=6.4;sun.angle=.045;sun.color=(1,.875,.704)
l=bpy.data.objects.new('Studio sun',sun);studio.objects.link(l);l.rotation_euler=(radians(28),radians(-42),radians(-25))
def cam(name,p,target,lens):
    c=bpy.data.cameras.new(name);o=bpy.data.objects.new(name,c);studio.objects.link(o)
    o.location=p;o.rotation_euler=(target-p).to_track_quat('-Z','Y').to_euler();c.lens=lens;c.clip_end=1600;c.clip_start=.055
    return o

pos=Vector(fit['camera'][:3]);az,el=(radians(q) for q in fit['camera'][3:5])
fd=Vector((cos(el)*cos(az),cos(el)*sin(az),sin(el)))
detail=cam('Reservoir | Photo 38 fit',pos,pos+fd,fit['camera'][5]*36/1280)
S.render.resolution_x=1280;S.render.resolution_y=749
walk_cam=cam('Northern ribs',Vector((8,100,6)),Vector((38,3,21)),30)
aerial=cam('Pair | aerial',Vector((-75,249,202)),Vector((51,-29,18)),44)
aerial.data.type='ORTHO';aerial.data.ortho_scale=340
S.camera=detail
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_location=Vector((51,-29,18))
            area.spaces.active.region_3d.view_distance=253
            area.spaces.active.region_3d.view_rotation=aerial.rotation_euler.to_quaternion()
            area.spaces.active.overlay.show_overlays=False
            area.spaces.active.shading.color_type='MATERIAL'
            area.spaces.active.clip_end=1500
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(Path('Conservatories.blend').resolve()),compress=True,relative_remap=False)

result=dict(origin=[lon,lat],axes='Blender X east Y north Z up. glTF X east Y up Z south.',metres=1,profiles=stats,triangles=sum(o['triangles'] for o in checks.values()),components=checks)
Path('geometry.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print('Triangles',result['triangles'],'Check list',[i for i in checks if any(checks[i][k] for k in ('nonmanifold','degenerate','loose'))],flush=True)
if '--' in sys.argv:
    for key,camera in [('view',detail),('close',walk_cam),('all',aerial)]:
        if key in sys.argv:
            S.camera=camera
            S.render.filepath=str(Path(key+'.png').resolve());bpy.ops.render.render(write_still=True)

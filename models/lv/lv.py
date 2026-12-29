"""Four photographed elevations of Singapore's North Crystal Pavilion, June 2018.
Use a fresh Blender process. See LV.md for measurements, credits and known limits.
"""
import bpy, sys, argparse
from math import *
from pathlib import Path
from mathutils import Vector, Matrix
if not bpy.app.background:raise RuntimeError("Run only in a new background process")
pa=argparse.ArgumentParser()
pa.add_argument('--s2',type=Path)
pa.add_argument('--a3',type=Path)
pa.add_argument('--out',type=Path,default=Path(__file__).resolve().parent)
args=pa.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
if bool(args.s2)!=bool(args.a3):pa.error('Supply both images or omit both for geometry only.')
args.out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
sc.unit_settings.scale_length=1
def group(name):
 c=bpy.data.collections.new(name);sc.collection.children.link(c);return c
geo=group('01 | North Crystal Pavilion | visible facades')
ref=group('02 | Fitted cameras | compare with source')
# ENU metres. The point on each seam at Z=0 is approximate waterline.
# Main edges in order as seen from the promenade, base, glass sill, eave.
P=[[[2.5662562, -26.0173286, 0.0], [6.0699265, -21.7892149, 6.2152805], [13.5553772, -12.7560198, 19.4939774]], [[13.3711835, 13.5003379, 0.0], [14.5560949, 9.2669559, 6.2152805], [16.9742134, 0.6276442, 18.899169]], [[9.9045436, 16.6977913, 0.0], [6.6926952, 16.5165338, 6.2152805], [-0.8371898, 16.0915921, 20.7864374]], [[10.7532942, 17.6133584, 0.0], [10.5924037, 20.7393994, 6.2152805], [10.0703405, 30.8828887, 26.3828441]], [[1.4667074, 25.5753904, 0.0], [1.9163236, 28.17856, 6.2152805], [3.2842026, 36.0982511, 25.1241912]]]
cams=[[56.50612053, 35.224275032, 5.318143669, 1.515322245, 0.018025659, 0.002788122, 499.672500122, 310.032615039], [59.113984691, 38.204355086, 5.171389602, 0.635522098, -0.040553025, -0.039328205, 463.604289329, 500.912055879]]
pixels=[[[[132, 364], [134, 307], [142, 165]], [[422, 379], [368, 307], [251, 156]], [[473, 376], [486, 307], [505, 187]], [[477, 376], [511, 308], [621, 97]], [[582, 368], [604, 309], [678, 135]]], [[[680, 511], [681, 473], [681, 381]], [[859, 528], [814, 464], [736, 360]], [[909, 526], [920, 460], [941, 333]], [[913, 526], [948, 458], [1105, 174]], [[1045, 522], [1080, 451], [1223, 186]]]]
credits='Photographs by Basile Morin | 5 June 2018 | CC BY-SA 4.0 | https://creativecommons.org/licenses/by-sa/4.0/ | Selected faces mapped to approximate 3D geometry'
sources=['https://commons.wikimedia.org/wiki/File:Lighted_polyhedral_building_Louis_Vuitton_in_Singapore.jpg','https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_and_illuminated_polyhedral_building_Louis_Vuitton_over_the_water_at_blue_hour_with_pink_clouds_in_Singapore.jpg']
dims=[(1280,512),(1280,735)]
def mat(name,col,metallic,rough):
 m=bpy.data.materials.new(name)
 if bpy.app.version<(5,0,0):m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 m.diffuse_color=(*col,1)
 for k,v in [('Base Color',(*col,1)),('Roughness',rough),('Metallic',metallic)]:p.inputs[k].default_value=v
 return m
plain=[mat('Waterline cladding',(.11,.12,.13),.17,.49),mat('Glazing | geometry reference',(.18,.25,.31),.35,.34)]
edge=mat('Dark perimeter trim',(.025,.033,.04),.29,.36)
pics=[]
for i,path in enumerate((args.s2,args.a3)):
 x,y,z,rho,pitch,roll,f,cy=cams[i];w,h=dims[i]
 cd=bpy.data.cameras.new('Camera '+('S2','A3')[i]);co=bpy.data.objects.new(cd.name,cd);ref.objects.link(co)
 cd.sensor_width=36;cd.sensor_fit='HORIZONTAL';cd.lens=f*36/w;cd.shift_y=(cy-h/2)/w;cd.clip_end=500
 X=Vector((-cos(rho),sin(rho),0));D=Vector((-sin(rho),-cos(rho),0));Z=Vector((0,0,1))
 Y=cos(pitch)*Z-sin(pitch)*D;N=-cos(pitch)*D-sin(pitch)*Z
 co.location=(x,y,z);co.rotation_euler=Matrix([X*cos(roll)+Y*sin(roll),Y*cos(roll)-X*sin(roll),N]).transposed().to_euler()
 co['resolution']=str(w)+' x '+str(h)
 if i==0:
  sc.camera=co;sc.render.resolution_x=w;sc.render.resolution_y=h;sc.render.resolution_percentage=100
 if not path:continue
 im=bpy.data.images.load(str(path.resolve()))
 if abs(im.size[0]/im.size[1]-w/h)>.005:raise ValueError('The full source framing is required')
 im.name=('S2','A3')[i]+' | Basile Morin';im.pack();im.filepath='//'+('S2','A3')[i]+'.jpg'
 cd.show_background_images=True;bg=cd.background_images.new();bg.image=im;bg.alpha=.38
 m=mat('Basile Morin | CC BY-SA 4.0 | '+('S2','A3')[i],(.5,.5,.5),.03,.68)
 tx=m.node_tree.nodes.new('ShaderNodeTexImage');tx.image=im;tx.location=(-400,280)
 m.node_tree.links.new(tx.outputs['Color'],m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
 m['source']=sources[i];m['credit']=credits;pics.append(m)
if pics:sc['credit']=credits;sc['references']=' | '.join(sources)
def obj(name,v,f,material,tex=None):
 me=bpy.data.meshes.new('SM_'+name)
 me.from_pydata(v,[],f);me.update()
 if me.validate():raise ValueError(name)
 ob=bpy.data.objects.new(me.name,me);geo.objects.link(ob)
 ob['scope']='Open facade study | approximate metres | local water = Z 0 | +X east +Y north'
 ob['anchor']='1.285139 N, 103.85857605 E | OSM way 172013197 bounds centre | © OpenStreetMap contributors'
 me.materials.append(material)
 if tex:
  uv=me.uv_layers.new(name='Photo coordinates')
  for j,l in enumerate(me.loops):uv.data[j].uv=tex[l.vertex_index]
 return ob
def depth(p,k):
 x,y,z,rho,pitch,roll,f,cy=cams[k]
 return (p[2]-z)*sin(pitch)-((p[0]-x)*sin(rho)+(p[1]-y)*cos(rho))*cos(pitch)
def patch(name,k,coords,impts,upper=True):
 # Interpolate homogeneous image coordinates using the fitted camera depths.
 # This keeps perspective at steep angles and permits small measured corner corrections.
 n=32;m=24
 v=[];tex=[];faces=[];w,h=dims[k]
 dep=[depth(p,k) for p in coords]
 tri=len(coords)==3
 for j in range(m+1):
  b=j/m
  for i in range(1 if tri and j==m else n+1):
   a=i/n
   wt=[(1-a)*(1-b),a*(1-b),b] if tri else [(1-a)*(1-b),a*(1-b),a*b,(1-a)*b]
   v.append(tuple(sum(c[u]*s for c,s in zip(coords,wt)) for u in range(3)))
   W=[s*d for s,d in zip(wt,dep)]
   U,V=[sum(t[u]*s for t,s in zip(impts,W))/sum(W) for u in range(2)]
   tex.append((U/w,1-V/h))
 for j in range(m):
  for i in range(n):
   t=j*(n+1)+i
   faces.append((t,t+1,len(v)-1) if tri and j==m-1 else (t,t+1,t+n+2,t+n+1))
 ob=obj(name,v,faces,pics[k] if pics else plain[int(upper)],tex)
 if pics:ob['source']=sources[k];ob['credit']=credits
# The corner positions are measured even where another view better shows adjacent edges.
for i in range(4):
 k=0 if i<2 else 1
 for j in [0,1]:
  keys=[(i,j),(i+1,j),(i+1,j+1),(i,j+1)]
  panel=[P[a][b] for a,b in keys];uv=[pixels[k][a][b] for a,b in keys]
  patch(('Waterline','Glass')[j]+' '+str(i+1),k,panel,uv,j==1)
# Visible wedge of the high wing. The lower roof occludes the rest.
Q=(-9.726,8.0696,23.7518)
patch('High wing above valley',1,[P[2][2],P[3][2],Q],[(941,333),(1105,174),(904,338)])
def trim(name,a,b,r):
 # Only the visible rim at the glazing break, ridge and frame intersections.
 a,b=Vector(a),Vector(b);n=(b-a).normalized();X=n.orthogonal().normalized();Y=n.cross(X)
 v=[p+X*(r*cos(k*pi/4))+Y*(r*sin(k*pi/4)) for p in (a,b) for k in range(8)]
 f=[(i,(i+1)%8,(i+1)%8+8,i+8) for i in range(8)]
 f.extend([tuple(range(7,-1,-1)),tuple(range(8,16))]);obj(name,v,f,edge)
for i in range(5):
 trim('Glass corner '+str(i+1),P[i][1],P[i][2],.036)
 if i<4:
  trim('Plinth edge '+str(i+1),P[i][1],P[i+1][1],.092)
  if i!=2:trim('Roof edge '+str(i+1),P[i][2],P[i+1][2],.065)
trim('High wing rim',Q,P[3][2],.065)
for scr in bpy.data.screens:
 for area in scr.areas:
  if area.type=='VIEW_3D':
   view=area.spaces.active;view.region_3d.view_distance=65
   view.region_3d.view_location=(7,5,12);view.overlay.show_overlays=False
   view.shading.color_type='TEXTURE';view.region_3d.view_rotation=Vector((-.8,-.5,-.16)).to_track_quat('-Z','Y')
meshes=[o for o in sc.objects if o.type=='MESH']
area=min(p.area for o in meshes for p in o.data.polygons)
assert area>0
print('PAVILION',len(meshes),'meshes',sum(len(o.data.polygons) for o in meshes),'faces, minimum area',area)
bpy.context.preferences.filepaths.save_version=0
name='North-Crystal-Pavilion' if pics else 'North-Crystal-Pavilion-geometry'
bpy.ops.wm.save_as_mainfile(filepath=str((args.out/(name+'.blend')).resolve()),compress=True,relative_remap=False)
bpy.ops.export_scene.gltf(filepath=str((args.out/(name+'.glb')).resolve()),export_format='GLB',export_apply=True,export_extras=True,export_cameras=False,export_yup=True,export_copyright=credits if pics else 'North Crystal Pavilion | partial elevation study')

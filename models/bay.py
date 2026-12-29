"""Build map-outline and photograph-informed study meshes, in metres.
Run Blender in background with --factory-startup --python models/bay.py.
See BAY.md for the approximations, image credits and coordinate conversion.
"""
import bpy, json
if not bpy.app.background: raise RuntimeError("Use a fresh background Blender process.")
from pathlib import Path
from math import cos,sin,pi,radians
from mathutils import Vector as V
base=Path(__file__).resolve().parent
dest=base/'built'
dest.mkdir(exist_ok=True)
paths=json.loads((base/'outlines.json').read_text())
def init():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system='METRIC'
    bpy.context.scene.unit_settings.scale_length=1.0
    bpy.context.scene.render.engine='CYCLES'
def mat(name,c,rough=.48,metal=0,im=None):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    m.diffuse_color=(*c,1)
    nodes=m.node_tree.nodes
    b=nodes.get('Principled BSDF')
    for k,v in [('Base Color',(*c,1)),('Roughness',rough),('Metallic',metal)]:
        b.inputs[k].default_value=v
    if im:
        n=nodes.new('ShaderNodeTexImage')
        n.location=(-490,250)
        n.image=im
        m.node_tree.links.new(n.outputs['Color'],b.inputs['Base Color'])
    return m
def ref(i):
    file=base.parent/'.cache'/(i+'.jpg')
    img=bpy.data.images.load(str(file),check_existing=True)
    img.pack()
    img.filepath='//'+i+'.jpg'
    return img
def mesh(name,vs,fs,m,uv=None,smooth=False):
    data=bpy.data.meshes.new(name)
    data.from_pydata(vs,[],fs)
    data.update()
    if data.validate(): raise Exception('Invalid topology '+name)
    obj=bpy.data.objects.new(name,data)
    bpy.context.scene.collection.objects.link(obj)
    data.materials.append(m)
    if uv:
        lay=data.uv_layers.new(name='Observed surface')
        for l in data.loops:lay.data[l.index].uv=uv[l.vertex_index]
    if smooth:
        for f in data.polygons:f.use_smooth=True
    return obj
def emit(name,credit):
    bpy.context.scene['Documentation']=credit
    bpy.context.scene['Orientation']='Metres, X east, Y north, Z up'
    bpy.context.scene['Model type']='Interpretive architectural study, approximate geometry'
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(dest/(name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(dest/(name+'.glb')),export_format='GLB',export_yup=True,export_extras=True,export_image_format='AUTO')
def sheet(name,fn,m,cols,rows,tex=None,flip=False,smooth=True):
    vs=[];fs=[];uv=[]
    for j in range(rows+1):
        for i in range(cols+1):
            u,v=i/cols,j/rows
            vs.append(fn(u,v))
            if tex:uv.append(tex(u,v))
            k=len(vs)-1
            if i and j:
                f=[k-cols-2,k-cols-1,k,k-1]
                fs.append(f[::-1] if flip else f)
    return mesh(name,vs,fs,m,uv,smooth)
def loft(name,rings,material,caps=True):
    n=len(rings[0]);vs=sum(rings,[])
    fs=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(rings)-1) for i in range(n)]
    if caps:fs.extend([list(reversed(range(n))),list(range(len(vs)-n,len(vs)))])
    return mesh(name,vs,fs,material)
def rod(name,a,b,r,m):
    v=V(b)-V(a)
    bpy.ops.mesh.primitive_cylinder_add(vertices=10,radius=r,depth=v.length,location=(V(a)+V(b))/2)
    o=bpy.context.object;o.name=name
    o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
    o.data.materials.append(m)
    return o
def hotel():
    init()
    stone=mat('SkyPark | soffit',(.53,.565,.56),.37,.2)
    steel=mat('Glass | shading fins',(.26,.42,.48),.18,.37)
    dark=mat('SkyPark | edge shade',(.065,.105,.125),.32,.4)
    glass=mat('Hotel | unsampled glazing',(.106,.188,.235),.195,.38)
    im=ref('02')
    west=mat('Photo 02 | western elevation',(.15,.2,.3),.48,.05,im)
    # Coordinates refer to the 1280-wide source. Stop the texture above the podium.
    towers=[('116801004',4,2,40,20,(764,132,854,129,772,301,854,300)),
            ('172307472',1,0,20,13,(617,136,707,134,627,312,707,310)),
            ('172307471',6,5,10,6,(476,143,562,141,482,310,564,310))]
    for n,(way,a,b,gap,levels,px) in enumerate(towers,1):
        pts=paths[way];lo=V(pts[a]);hi=V(pts[b])
        along=(hi-lo).normalized()
        east=V((along.y,-along.x));cent=(lo+hi)/2
        def xyz(u,d,z):
            q=cent+east*d+along*((u-.5)*(50+10*max(0,(z-17)/176)))
            return (q.x,q.y,z)
        tag='Tower %s | '%n
        # The atrium narrows from the southern to the northern tower.
        def depth(z):return gap*(max(0,1-z/(levels*3.51))**2)
        zs=[i*193/55 for i in range(56)]
        for half in range(2):
            def offset(z):return 0 if half==0 else 13+depth(z)
            rings=[[xyz(0,offset(z),z),xyz(0,13+offset(z),z),xyz(1,13+offset(z),z),xyz(1,offset(z),z)]for z in zs]
            loft(tag+('west leg' if not half else 'curved east leg'),rings,glass)
        x0,y0,x1,y1,x2,y2,x3,y3=px
        def uv(u,t):
            x=(x0*u+x1*(1-u))*t+(x2*u+x3*(1-u))*(1-t)
            y=(y0*u+y1*(1-u))*t+(y2*u+y3*(1-u))*(1-t)
            return (x/1280,1-y/469)
        sheet(tag+'photo-matched west face',lambda u,t:xyz(u,-.16,69+123*t),west,10,36,uv,True)
        for i in range(11):
            sheet(tag+'fins',lambda u,t:xyz(i/10,-u*(.6+2.4*(t-.5)**2)-.07,17+t*176),steel,1,25)
        for i in range(1,20):
            z=193*i/55
            sheet(tag+'floor edge',lambda u,t:xyz(u,-.24,z+t*.115),dark,1,1,flip=True)
    p=paths['116800998']
    def band(d,z):
        out=[]
        for x,y in reversed(p):
            # Round the underside in the narrow dimension, keeping the plan fixed.
            cx=75.5+.46*y-.0012*y*y
            cx=max(x-19,min(x+19,cx))
            out.append((cx+(x-cx)*d,y,z))
        return out
    loft('SkyPark | curved underside',[band(.58,191),band(.84,192.5),band(.96,195),band(1,198)],stone)
    loft('SkyPark | roof edge',[band(1,198),band(1,200.6)],dark)
    loft('SkyPark | deck',[band(1,200.6),band(1,201.4)],stone)
    emit('Marina-Bay-Sands','CC0 photo 02, Mustang Joe. Footprints © OpenStreetMap contributors. See BAY.md.')
def museum():
    init()
    shell=mat('Museum | white shell',(.86,.86,.835),.34,.04)
    joint=mat('Museum | titanium edge',(.50,.52,.52),.34,.28)
    window=mat('Museum | tip skylights',(.033,.049,.065),.15,.32)
    metal=mat('Museum | supports',(.38,.4,.41),.36,.5)
    top=mat('Photo 15 | roof panels',(.91,.91,.91),.48,0,ref('15'))
    # Tip positions on the 1280 × 854 aerial photo are used to register inner roof patches.
    tips=[(991,85),(1085,296),(956,536),(614,697),(267,679),(265,487),(275,387),(369,307),(539,274),(708,294)]
    # Upper silhouette normalised against the documented 80 m envelope and 62 m height.
    lengths=[43,43,38,32,30,29,29,29.5,30,34]
    heights=[62,53,41,32,29,28,28,28,28,34]
    for j,(r,h) in enumerate(zip(lengths,heights)):
        axis=radians(105-j*36)
        width=2*pi/10
        def part(t,s,lower=False):
            # Elliptical section, turning upwards toward each skylight.
            phi=t*1.435
            q=sin(phi)/sin(1.435)
            d=(1-cos(phi))/(1-cos(1.435))
            a=axis+(s-.5)*width*(1-.57*q**4)
            rr=8.7+(r-8.7)*q
            z=26+(h-26)*d
            if lower:
                rr=8.7+(r-8.7)*sin(t*1.90)/sin(1.90)
                z=10.5+(h-10.5)*(1-cos(t*1.90))/(1-cos(1.90))
            return (rr*cos(a),rr*sin(a),z)
        # Use only the narrow verified strip along each petal to avoid adjacent scenery.
        label=f'Gallery {j+1:02} | '
        sheet(label+'underside',lambda s,t:part(t,s,True),shell,20,36)
        # Small bounded patch in the lower central area of each ray.
        def sample(s,t):
            a=radians(30-j*36)
            tx,ty=tips[j]
            k=.35+.22*t
            return ((566+(tx-566)*k+sin(a)*(s-.5)*32)/1280,
                    1-(484+(ty-484)*k+cos(a)*(s-.5)*22)/854)
        sheet(label+'curved roof',lambda s,t:part(t,s),top,20,36,sample,True)
        for side in [0,1]:
            def cap(t,s):return V(part(t,side)).lerp(V(part(t,side,True)),s)
            sheet(label+'side',cap,joint,36,4,flip=side==0)
        def slot(s,t):
            a=axis+(s-.5)*width*.40
            rr=r-1.6+t*1.6
            return (rr*cos(a),rr*sin(a),h+.09)
        sheet(label+'roof light',slot,window,18,1,flip=True)
        for t in [0,1]:
            sheet(label+'rim',lambda s,u:V(slot(s,t))+V((0,0,u*.15)),joint,18,1)
        def p(radius,z,turn):
            a=axis+turn*width
            return radius*cos(a),radius*sin(a),z
        rod(label+'inclined support',p(7.1,0,0),p(11.7,12,0),.39,metal)
        for k in [-.5,.5]:
            rod(label+'diagrid',p(5.0,0,0),p(8.7,10.5,k),.115,metal)
    def oculus(u,t):
        r=2.6+6.1*t
        return (r*cos(2*pi*u),r*sin(2*pi*u),26-3*(1-t)**3)
    sheet('Open oculus',oculus,shell,100,16,flip=True)
    emit('ArtScience-Museum','Roof colours sampled from photo 15 by Mustang Joe, CC0. Form interpreted from Arup section and photos 14 to 16.')
hotel()
museum()
def grove():
    init()
    d=json.loads((base/'grove.json').read_text())
    iron=mat('Crown | steel lattice',(.29,.088,.146),.32,.36)
    trunk=mat('Grove | planted core',(.072,.168,.049),.75)
    concrete=mat('Grove | upper funnel',(.40,.36,.305),.64)
    trim=mat('OCBC Skyway | frame',(.81,.46,.049),.42,.14)
    # A batched tube mesh avoids separate draw calls per member.
    def tubes(name,segs,m):
        vs=[];fs=[]
        for a,b,r in segs:
            a=V(a);b=V(b);dr=(b-a).normalized()
            x=dr.orthogonal().normalized()*r;y=dr.cross(x)
            k=len(vs)
            for point in (a,b):
                for i in range(5):
                    an=i*2*pi/5;vs.append(point+x*cos(an)+y*sin(an))
            for i in range(5):
                j=(i+1)%5
                fs.append((k+i,k+j,k+5+j,k+5+i))
        mesh(name,vs,fs,m,smooth=True)
    for ident,x,y,h in d['trees']:
        x-=445.4;y+=213.75
        def point(angle,r,z):return(x+h*r*cos(angle),y+h*r*sin(angle),h*z)
        def ring(r,z):return[point(i*2*pi/48,r,z)for i in range(48)]
        loft('Planted column '+str(ident),[ring(.07,0),ring(.059,.37),ring(.073,.55)],trunk)
        loft('Upper bowl '+str(ident),[ring(.072,.54),ring(.084,.63),ring(.118,.73),ring(.178,.81),ring(.21,.84)],concrete)
        # Preserve the two offset eight-panel crowns. Representative divisions
        # follow photo 35. The individual member schedule is unavailable.
        segs=[]
        for j in range(16):
            angle=j*pi/8
            def fork(a,b,step,z=0):
                segs.append((a,b,(.115,.09,.072,.05,.035)[z]))
                if z==4:return
                for s in (-1,1):
                    t=angle+step+s*(.117,.066,.035,.017)[z]
                    r=(.152,.24,.335,.414)[z]
                    k=(.704,.802,.886,.978)[z]+(.022 if j%2 else -.015)
                    fork(b,point(t,r,k),t-angle,z+1)
            a=point(angle,.07,.015);b=point(angle,.066,.37);c=point(angle,.093,.585)
            segs.append((a,b,.115));fork(b,c,0)
        tubes('Lattice '+str(ident),segs,iron)
    route=[V((x-445.4,y+213.75,22))for x,y in d['skyway']]
    runs=[];sides=[]
    for i,p in enumerate(route):
        dxy=route[min(len(route)-1,i+1)]-route[max(i-1,0)]
        left=V((-dxy.y,dxy.x,0)).normalized()
        sides.append([p-left,p+left])
    for a,b in zip(sides,sides[1:]):
        for x,y in zip(a,b):
            u=V((0,0,1.1))
            runs.extend([(x,y,.087),(x+u,y+u,.05),(x,x+u,.035)])
    tubes('Skyway handrails',runs,trim)
    mesh('OCBC Skyway deck',sum(sides,[]),[(2*i,2*i+2,2*i+3,2*i+1)for i in range(len(sides)-1)],trim)
    emit('Supertree-Grove','Plan and height tags © OpenStreetMap contributors. Estimated crown profiles from photos 35–37. See BAY.md.')
grove()

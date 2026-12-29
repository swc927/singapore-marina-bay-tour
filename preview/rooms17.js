// View-dependent hotel interiors. The external divisions come from the actual
// tapered glazing quads built in sandsfinish.js. The depth treatment is an
// illustrative model. See ROOMS17.md for the evidence and its limits.
import * as T from 'three';
import {levels} from './sandsprofile.js';

// Frame in metres, following each bay's local width, slope and glass line.
// The back of the room is towards (along.z,0,-along.x). The rear façade uses
// the opposite vertex order and its existing set-back balcony doors.
export function measureBays(mesh,balcony=false){
  const g=mesh.geometry;
  const {position:pos,uv1:night}=g.attributes;
  if(!night||pos.count%4!==0)throw Error('Expected quads with a night map for '+mesh.name);
  const metric=new T.BufferAttribute(new Float32Array(4*pos.count),4);
  const frame=new T.BufferAttribute(new Float32Array(3*pos.count),3);
  const centre=new T.BufferAttribute(new Float32Array(2*pos.count),2);
  for(let i=0;i<pos.count;i+=4){
    const x=pos.getX(i+1)-pos.getX(i),z=pos.getZ(i+1)-pos.getZ(i);
    const width=Math.hypot(x,z);
    const top=Math.hypot(pos.getX(i+2)-pos.getX(i+3),pos.getZ(i+2)-pos.getZ(i+3));
    const y=pos.getY(i),bottom=balcony?0:.35;
    const h=pos.getY(i+2)-y-bottom-.08;
    const eligible=y>=levels[5]&&(y<levels[22]||y>=levels[24]);
    const id=eligible?1+i/4+(balcony?3300:0)+(mesh.name==='MBS | silver balcony glazing'?2100:0):0;
    const u=(night.getX(i)+night.getX(i+1)+night.getX(i+2)+night.getX(i+3))*.25;
    const v=(night.getY(i)+night.getY(i+1)+night.getY(i+2)+night.getY(i+3))*.25;
    for(let j=0;j<4;j++){
      const w=j<2?width:top;
      metric.setXYZW(i+j,j===1||j===2?w:0,pos.getY(i+j)-y-bottom,w,h);
      frame.setXYZ(i+j,x/width,z/width,id);
      centre.setXY(i+j,u,v);
    }
  }
  g.setAttribute('bayMetric',metric);
  g.setAttribute('bayFrame',frame);
  g.setAttribute('bayCentre',centre);
}

// A single 1K atlas shared by both elevations. These are original material
// studies, not copies of the resort's artwork. No requests at render time.
let cachedFinishes;
export function roomFinishes(){
  if(cachedFinishes)return cachedFinishes;
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d');
  if(!c)return null;
  let seed=93817;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function rect(x,y,w,h,fill){
    c.fillStyle=fill;c.fillRect(x,y,w,h);
  }
  function stroke(pts,colour,width=1,fill=false){
    c.beginPath();
    pts.forEach(([x,y])=>c.lineTo(x,y));
    if(fill){c.fillStyle=colour;c.fill()}
    else {c.strokeStyle=colour;c.lineWidth=width;c.stroke()}
  }
  function leaf(x,y,r,theta,colour){
    c.beginPath();c.ellipse(x,y,r,r*.31,theta,0,Math.PI*2);
    c.fillStyle=colour;c.fill();
  }
  // A black lacquered double-door minibar, decorated in dull gold.
  c.save();c.beginPath();c.rect(0,0,512,768);c.clip();
  rect(0,0,512,768,'#171d21');
  const brass='#d9b872',oldGold='#a3864e';
  for(let i=0;i<7;i++){
    const ridge=[];
    for(let x=0;x<=520;x+=5)ridge.push([x,472+34*i+
      54*Math.sin(x*.012+i*.71)+17*Math.sin(x*.034+i)+3*random()]);
    stroke(ridge.concat([[520,770],[0,770]]),i%2?'#34322d':'#222928',1,true);
    stroke(ridge,oldGold,2.7);
  }
  for(let i=0;i<4;i++){
    const y=336+i*46,r=41+i*8,x=332;
    stroke([[x-r,y],[x-r*.53,y-7],[x,y-31],[x+r*.5,y-7],[x+r,y]],brass,3,true);
    rect(x-r*.49,y,r*.98,18,oldGold);
    for(let j=-1;j<2;j++)rect(x+j*13-3,y+3,6,15,'#25262b');
  }
  stroke([[332,279],[332,322]],brass,3);
  const branch=(x,y,angle,length,n)=>{
    const ex=x+length*Math.cos(angle),ey=y+length*Math.sin(angle);
    stroke([[x,y],[ex-5,ey+12],[ex,ey]],brass,n*1.24+.75);
    if(n>0)for(const side of [-1,1])
      branch(ex,ey,angle+side*(.42+.58*random()),length*.77,n-1);
    else for(let i=0;i<13;i++)leaf(ex+36*(random()-.5),ey+26*(random()-.5),
      3+8*random(),random()*3,i%2?brass:oldGold);
  };
  branch(18,641,-1.24,131,4);
  branch(505,211,-2.72,112,3);
  branch(533,663,-2.43,89,3);
  for(let i=0;i<2;i++){
    c.strokeStyle=brass;c.lineWidth=4;c.strokeRect(11+256*i,13,233,741);
    c.lineWidth=1.3;c.strokeRect(18+256*i,20,219,727);
  }
  rect(253,0,6,768,'#090b0c');
  for(const x of [235,271])rect(x,327,6,111,'#f6d89d');
  c.restore();

  // Panelled headboard with translucent warm sections and fine lattice.
  rect(512,0,512,768,'#483632');
  for(let i=0;i<6;i++){
    const x=515+i*85;
    rect(x,22,80,723,'#998269');
    rect(x+4,26,72,716,i%2?'#b7a48b':'#c7b69f');
    for(let j=0;j<12;j++){
      const y=39+j*22;
      for(let k=0;k<3;k++){
        const u=x+9+k*21;
        stroke([[u,y+10],[u+10,y],[u+21,y+10],[u+10,y+21],[u,y+10]],'#7c6853',1.7);
      }
    }
    rect(x+3,313,74,7,'#725845');
    rect(x+4,332,72,390,'#9f8c76');
    rect(x+8,338,65,379,'#b6a28a');
  }

  // Woven floor covering and a separate fine-grained wood panel.
  rect(0,768,512,256,'#8c8073');
  for(let i=-1;i<11;i++)for(let j=-1;j<6;j++){
    const x=i*51.2+25.6,y=768+j*51.2+25.6;
    if(y<768||x<0||x>512)continue;
    for(let k=0;k<8;k++){
      const a=k*Math.PI/4;
      leaf(x+13*Math.cos(a),y+13*Math.sin(a),11,a,k%2?'#ad9f90':'#635954');
    }
  }
  rect(512,768,512,256,'#83624a');
  for(let i=0;i<1280;i++){
    const x=513+random()*510;
    stroke([[x,768],[x-1.4+random()*2.8,878],[x+1.4*random(),1024]],
      random()>.5?'#58261543':'#ffc58735',.22+random()*1.22);
  }
  for(let i=0;i<28000;i++)rect(random()*1024,random()*1024,
    .7+2.1*random(),.84,random()>.5?'#fff5d52b':'#16121531');
  cachedFinishes=new T.CanvasTexture(canvas);
  cachedFinishes.name='Sands | room finishes';
  cachedFinishes.colorSpace=T.SRGBColorSpace;
  cachedFinishes.minFilter=T.LinearMipmapLinearFilter;
  return cachedFinishes;
}

// Analytic intersections preserve the changing overlap of walls, furnishings
// and curtains during lateral flight. The window surface itself stays fixed.
const varying=`
varying vec4 mbsOpening;
varying vec3 mbsFrame;
varying vec2 mbsNight;
`;
const interior=`
vec4 variation17(float id){
  vec4 v=fract(vec4(id)*vec4(.1031,.1030,.0973,.1099));
  v+=dot(v,v.wzxy+33.33);
  return fract((v.xxyz+v.yzzw)*v.zywx);
}

// Give each surface its own depth. The design units here are metres.
void piece17(vec3 lo,vec3 hi,vec3 eye,vec3 inv,vec3 pigment,
             inout float depth,inout vec3 paint){
  vec3 a=(lo-eye)*inv,b=(hi-eye)*inv;
  vec3 t=min(a,b),u=max(a,b);
  float nearT=max(max(t.x,t.y),t.z);
  float farT=min(min(u.x,u.y),u.z);
  if(nearT>0.&&nearT<depth&&nearT<farT){
    vec3 local=(eye+nearT/inv-lo)/(hi-lo);
    float side=t.y==nearT?1.13:(t.x==nearT?.68:.84);
    float bevel=t.y==nearT?min(local.x,1.-local.x):min(local.y,1.-local.y);
    paint=pigment*side*(.73+.27*smoothstep(0.,.052,bevel));
    depth=nearT;
  }
}

// Intersect a scaled sphere for the soft edges of pillows and cushions.
void cushion17(vec3 centre,vec3 radius,vec3 eye,vec3 ray,vec3 pigment,
               inout float depth,inout vec3 paint){
  vec3 o=(eye-centre)/radius, d=ray/radius;
  float a=dot(d,d),b=dot(o,d),disc=b*b-a*(dot(o,o)-1.);
  if(disc>0.){
    float t=(-b-sqrt(disc))/a;
    if(t>0.&&t<depth){
      depth=t;
      vec3 n=normalize((o+d*t)/radius);
      paint=pigment*(.71+.32*n.y+.10*abs(n.z));
    }
  }
}

// Map an interior surface to one region of the original material atlas.
// A small gutter keeps a neighbouring pattern out of the coarse mip levels.
uniform sampler2D finishes18;
vec3 surface18(vec2 local,vec2 corner,vec2 span,float lod){
  vec2 uv=mix(corner+.009,corner+span-.009,clamp(local,0.,1.));
  return textureLod(finishes18,vec2(uv.x,1.-uv.y),lod).rgb;
}
vec3 grain18(vec2 p,float lod){
  return surface18(fract(p),vec2(.5,.75),vec2(.5,.25),lod);
}

// Finite vertical cylinder including both end caps. A changing curved
// highlight distinguishes metal from the linen shades and marble tables.
bool drum18(vec3 centre,float radius,float halfHeight,vec3 eye,vec3 ray,
            vec3 pigment,float gloss,inout float depth,inout vec3 paint){
  vec3 o=eye-centre;
  float a=max(dot(ray.xz,ray.xz),.00001),b=dot(ray.xz,o.xz);
  float disc=b*b-a*(dot(o.xz,o.xz)-radius*radius);
  if(disc<0.)return false;
  float root=sqrt(disc);
  float iy=(ray.y<0.?-1.:1.)/max(abs(ray.y),.00001);
  float h0=(-halfHeight-o.y)*iy,h1=(halfHeight-o.y)*iy;
  float front=(-b-root)/a;
  float t=max(front,min(h0,h1));
  if(t<=0.||t>=depth||t>min((-b+root)/a,max(h0,h1)))return false;
  vec3 local=o+ray*t;
  vec2 n=local.xz/radius;
  vec2 halfway=normalize(vec2(.71,-.68)-normalize(ray.xz));
  float streak=pow(clamp(dot(n,halfway),0.,1.),12.);
  vec3 side=pigment*(.63-.22*n.y+.17*n.x)+gloss*vec3(.52,.4,.24)*streak;
  paint=front==t?side:pigment*(local.y>0.?1.12:.52);
  depth=t;
  return true;
}

// A screen-backed bed, raised base, tucked coverlet and two pillow layers.
void bed18(float x,float z,float span,vec3 eye,vec3 r,vec3 inv,
           vec3 ivory,vec3 oak,vec3 colour,inout float depth,inout vec3 paint){
  if(z-.05>=depth)return;
  float before=depth;
  piece17(vec3(x-2.06,.09,z),vec3(x,.42,z+span),eye,inv,oak,depth,paint);
  piece17(vec3(x-2.15,.39,z-.04),vec3(x,.655,z+span+.04),eye,inv,ivory,depth,paint);
  if(depth<before){
    vec3 hit=eye+r*depth;
    float f=hit.x-x;
    float blanket=smoothstep(-1.96,-1.95,f)*(1.-smoothstep(-1.55,-1.54,f));
    paint*=mix(vec3(1.),colour*1.92,blanket);
    float seam=sin(hit.y*6.+hit.x*13.+hit.z*10.);
    paint*=1.-.085*seam*seam;
  }
  for(int j=0;j<2;j++){
    float centre=z+span*(.25+.5*float(j));
    cushion17(vec3(x-.225,.833,centre),vec3(.22,.272,span*.246),eye,r,ivory,depth,paint);
    cushion17(vec3(x-.453,.739,centre),vec3(.278,.171,span*.231),eye,r,ivory,depth,paint);
  }
}

void seat18(vec3 p,vec3 inv,vec3 r,vec3 fabric,vec3 pillow,vec3 anchor,
            float extent,float direction,inout float depth,inout vec3 paint){
  vec3 o=anchor;
  vec3 edge=vec3(.84,0.,extent);
  vec3 side=vec3(direction<0.?.683:0.,0.,0.);
  piece17(o+vec3(.047,.065,.037),o+edge+vec3(-.042,.29,-.037),p,inv,fabric*.77,depth,paint);
  piece17(o+vec3(.0,.29,.067),o+edge+vec3(.0,.465,-.067),p,inv,fabric,depth,paint);
  piece17(o+side+vec3(0.,.263,.021),o+side+vec3(.157,.842,extent-.021),p,inv,fabric,depth,paint);
  for(int j=0;j<2;j++){
    vec3 end=o+vec3(0.,0.,float(j)*(extent-.129));
    piece17(end+vec3(0.,.285,0.),end+vec3(.826,.655,.129),p,inv,fabric*.87,depth,paint);
    cushion17(o+vec3(.42-.15*direction,.604,.357+float(j)*(extent-.714)),
      vec3(.145,.205,.194),p,r,j==0?pillow:vec3(.19,.24,.277),depth,paint);
  }
}

vec3 suite17(vec2 xy,vec2 size,vec3 d,vec4 kind,float day,float lamps,float pixel){
  float w=size.x,h=size.y;
  if(xy.y<=0.||xy.y>=h)return vec3(.014,.021,.027)*(.15+.58*day+.27*lamps);
  bool mirrorPlan=kind.x>.5;
  if(mirrorPlan){xy.x=w-xy.x;d.x=-d.x;}
  vec3 p=vec3(xy,0.);
  vec3 r=d/max(.012,d.z);
  vec3 inv=mix(vec3(-1.),vec3(1.),step(vec3(0.),r))/max(abs(r),vec3(.0001));
  vec2 sideT=(step(vec2(0.),r.xy)*size-xy)*inv.xy;
  float rear=6.7+kind.y*.9;
  float depth=min(min(sideT.x,sideT.y),rear);
  vec3 hit=p+r*depth;
  float x=hit.x,y=hit.y,z=hit.z;

  float lod=clamp(log2(max(1.,pixel*255.)),0.,4.);
  bool lounge=kind.y<.21;
  bool twins=!lounge&&kind.w<.3;
  vec3 ivory=vec3(.89,.86,.798),oak=vec3(.23,.128,.073);
  vec3 fabric=mix(vec3(.38,.255,.17),vec3(.63,.557,.48),kind.z);
  vec3 accentFabric=mix(vec3(.108,.204,.244),vec3(.67,.172,.033),kind.x);
  vec3 gold=vec3(.61,.377,.154);
  vec3 wall=ivory;
  float cove=0.;
  if(depth==rear){
    float door=step(.18,x)*step(x,1.25)*step(y,2.15);
    wall=grain18(vec2(x*.91,y*.36),lod)*mix(1.38,.19,door);
    wall*=.6+.4*smoothstep(.004,.021,abs(fract(x*.91)-.5));
    cove=exp(-8.*abs(h-.18-y));
  }else if(depth==sideT.x){
    float panel=step(1.8,z)*step(z,5.99);
    if(x>w*.5){
      vec3 screen=surface18(vec2((z-1.8)/4.19,1.-y/h),vec2(.5,0.),vec2(.5,.75),lod);
      wall=mix(ivory*.78,screen,panel);
      cove=panel*exp(-7.*abs(y-h*.59));
    }else{
      wall=mix(ivory*.82,grain18(vec2(z*.72,y*.38),lod),panel);
      cove=panel*.42*exp(-5.*abs(y-.76));
    }
  }else if(y<h*.5){
    vec3 rug=surface18(fract(hit.xz/vec2(2.5,1.25)),vec2(0.,.75),vec2(.5,.25),lod);
    float carpet=smoothstep(.16,.20,min(x,w-x))*step(z,5.94);
    wall=mix(grain18(hit.xz*.36,lod),rug,carpet);
  }else{
    float rim=min(min(x,w-x),min(z,rear-z));
    cove=1.17*exp(-14.*abs(rim-.31));
    wall=ivory*(.54+.25*smoothstep(.3,.4,rim));
    vec2 light=vec2(min(x,w-x)-.75,mod(z+.27,2.45)-1.225);
    cove+=2.5*(1.-smoothstep(.048,.083+pixel,length(light)));
  }
  wall*=.55+.45*smoothstep(.0,.47,min(min(x,w-x)+float(depth==sideT.x),
                 min(y,h-y)+float(depth==sideT.y)));
  float maxDepth=depth;
  // Gold on a dark lacquer armoire. The glint travels with the eye.
  float middle=w*.56;
  piece17(vec3(middle-.708,.053,rear-.64),vec3(middle+.708,2.23,rear),p,inv,oak*.135,depth,wall);
  if(depth<maxDepth&&depth<rear-.639){
    vec3 at=p+r*depth;
    vec2 local=vec2((at.x-middle)/1.416+.5,(2.23-at.y)/2.177);
    wall=surface18(local,vec2(0.),vec2(.5,.75),lod)*1.45;
    wall+=vec3(.054,.046,.035)*exp(-12.*abs(local.x-.28+d.x*.83));
  }
  // Floating TV, trim and console on the facing wall.
  piece17(vec3(.01,.26,2.64),vec3(.425,.59,5.24),p,inv,oak,depth,wall);
  piece17(vec3(.01,.59,2.64),vec3(.441,.631,5.24),p,inv,fabric,depth,wall);
  piece17(vec3(.01,.94,2.97),vec3(.115,1.89,4.65),p,inv,vec3(.012),depth,wall);
  piece17(vec3(.115,.956,2.988),vec3(.119,1.874,4.632),p,inv,
          vec3(.04,.06,.072)*(.49+abs(d.x)),depth,wall);
  float bed=w-.135;
  float start=twins?2.21:2.82+.39*kind.z;
  if(lounge){
    seat18(p,inv,r,fabric,accentFabric,vec3(w-1.,0.,2.51),2.65,-1.,depth,wall);
    drum18(vec3(w-1.75,.212,3.72),.33,.21,p,r,oak,.28,depth,wall);
    drum18(vec3(w-1.75,.44,3.72),.546,.026,p,r,ivory,.12,depth,wall);
  }else{
    bed18(bed,start,twins?1.5:1.94,p,r,inv,ivory,oak,accentFabric,depth,wall);
    if(twins)bed18(bed,4.49,1.5,p,r,inv,ivory,oak,accentFabric,depth,wall);
  }
  // Nightstand with a metal lamp base and luminous cylindrical shade.
  vec3 lamp=vec3(w-.45,1.157,twins?4.1:(lounge?2.05:start-.41));
  piece17(lamp-vec3(.292,1.08,.328),lamp+vec3(.292,-.55,.328),p,inv,oak,depth,wall);
  piece17(lamp-vec3(.3,.58,.341),lamp+vec3(.3,-.52,.341),p,inv,ivory,depth,wall);
  drum18(lamp-vec3(0.,.499,0.),.117,.019,p,r,gold,.5,depth,wall);
  drum18(lamp-vec3(0.,.197,0.),.023,.285,p,r,gold,.48,depth,wall);
  bool shade=drum18(lamp,.183,.164,p,r,ivory,.02,depth,wall);
  float shadeDepth=depth;
  float seat=.236+kind.y*.25;
  seat18(p,inv,r,fabric,accentFabric,vec3(seat,0.,.656),1.75,1.,depth,wall);
  // Round lacquer drinks trolley with brass hoops and a small vase.
  vec3 table=vec3(seat+1.405,0.,1.19+.42*kind.z);
  vec3 black=vec3(.038,.029,.025);
  drum18(table+vec3(0.,.233,0.),.277,.206,p,r,black,.24,depth,wall);
  drum18(table+vec3(0.,.073,0.),.283,.014,p,r,gold,.65,depth,wall);
  drum18(table+vec3(0.,.45,0.),.362,.018,p,r,gold,.65,depth,wall);
  drum18(table+vec3(0.,.474,0.),.353,.01,p,r,black,.23,depth,wall);
  if(pixel<.072&&(kind.w>.24||lounge)){
    cushion17(table+vec3(.04,.57,0.),vec3(.083,.101,.083),p,r,ivory,depth,wall);
    drum18(table+vec3(.04,.714,0.),.011,.127,p,r,vec3(.112,.18,.06),.03,depth,wall);
    vec3 petal=mix(vec3(.847,.151,.085),ivory,smoothstep(.49,.8,kind.y));
    for(int j=0;j<3;j++){
      float a=float(j)-1.;
      cushion17(table+vec3(.04+a*.064,.838-.052*abs(a),a*.027),
          vec3(.065,.06,.054),p,r,petal,depth,wall);
    }
  }
  if(depth<maxDepth)cove=0.;
  vec3 accent=shade&&shadeDepth==depth?vec3(3.3,1.83,.83):vec3(0.);
  hit=p+r*depth;
  float grounding=1.-.46*exp(-max(hit.y,0.)*7.);
  if(hit.y<.002){
    vec2 seatDist=max(abs(hit.xz-vec2(seat+.42,1.531))-vec2(.42,.875),vec2(0.));
    float side=twins?.75:.97;
    vec2 bedDist=max(abs(hit.xz-vec2(bed-1.06,start+side))-vec2(1.06,side),vec2(0.));
    float other=length(bedDist);
    if(lounge){
      vec2 sofa=max(abs(hit.xz-vec2(w-.58,3.835))-vec2(.42,1.325),vec2(0.));
      other=min(length(sofa),max(0.,length(hit.xz-vec2(w-1.75,3.72))-.33));
    }else if(twins){
      vec2 farBed=max(abs(hit.xz-vec2(bed-1.06,5.24))-vec2(1.06,.75),vec2(0.));
      other=min(other,length(farBed));
    }
    grounding=1.-.69*exp(-5.*min(min(length(seatDist),other),max(0.,length(hit.xz-table.xz)-.267)));
  }
  wall*=grounding;
  vec3 toLamp=hit-lamp;
  float lampLight=.78/(.33+dot(toLamp,toLamp));
  float sky=.082+.30*exp(-.43*depth);
  vec3 warm=mix(vec3(1.,.49,.237),vec3(1.,.805,.568),kind.w);
  vec3 bounced=warm*(.48+.28*exp(-.33*depth)+lampLight+.59*cove);
  vec3 lit=wall*(vec3(.0012,.002,.0033)+day*vec3(.72,.9,1.)*sky+
                 lamps*bounced)+lamps*(accent+.28*warm*cove);

  // A gauze veil and a heavier folded curtain hang at different depths.
  // Curtains stop at returns and lintels, even at steep angles.
  float extent=.072+.126*kind.x+.299*smoothstep(.72,1.,kind.y);
  for(int i=0;i<2;i++){
    bool sheer=i==0;
    float layer=sheer ? .245:.113;
    vec2 at=xy+r.xy*layer;
    float edge=min(at.x,w-at.x);
    float open=sheer?extent+.048+.23*kind.z:extent;
    float wave=edge*(sheer?52.:37.)+.36*sin(at.y*1.81+kind.x*4.)+kind.w*6.;
    float fold=.49+.39*sin(wave)+.12*sin(2.*wave+.4);
    float grain=1.-smoothstep(.028,.119,pixel);
    fold=mix(.5,fold,grain);
    float full=w*open+.017*sin(at.y*3.+kind.z*4.);
    float coverage=(1.-smoothstep(full-pixel,full+pixel,edge))*step(layer,depth);
    float windowLight=day*(.061+.129*fold)+lamps*(.113+.107*fold);
    vec3 textile=vec3(.6,.68,.72)*day*windowLight+warm*(1.-day)*windowLight;
    lit=mix(lit,textile,(sheer ? .35:.98)*coverage);
  }
  // Recessed frame and shadow beneath the slab.
  float jamb=min(min(xy.x,w-xy.x),min(xy.y,h-xy.y));
  float trim=smoothstep(.029,.057+pixel,jamb);
  vec3 edgeColor=vec3(.017,.023,.028)*(.18+.52*day+.34*lamps);
  return mix(edgeColor,lit*(.82+.18*smoothstep(.05,.24,jamb)),trim);
}

vec3 room17(vec3 original,vec3 viewPos,float day,float activeView){
  vec2 xy=mbsOpening.xy,size=mbsOpening.zw;
  float pixel=max(.002,max(fwidth(xy.x),fwidth(xy.y)));
  float weight=(1.-smoothstep(65.,170.,length(viewPos)))*(1.-smoothstep(.079,.24,pixel));
  if(activeView<.5||weight<=0.||mbsFrame.z<.5)return original;
  vec3 world=-inverseTransformDirection(normalize(viewPos),viewMatrix);
  vec2 axis=normalize(mbsFrame.xy);
  vec3 d=vec3(dot(world.xz,axis),world.y,dot(world.xz,vec2(axis.y,-axis.x)));
  if(d.z<=.09)return original;
  weight*=smoothstep(.09,.57,d.z);
  vec4 kind=variation17(floor(mbsFrame.z+.5));
  float light=0.;
  #ifdef USE_EMISSIVEMAP
    // Use a single low-pass sample at the centre of the actual source quad.
    vec3 sampleLight=textureLod(emissiveMap,mbsNight,2.15).rgb;
    light=dot(sampleLight,vec3(.58,.34,.08));
  #endif
  float on=smoothstep(.025,.153,light+step(.74,kind.z)*.135);
  float lamps=(1.-day)*(.012+on*(.58+.48*kind.x));
  vec3 sampleRoom=suite17(xy,size,d,kind,day,lamps,pixel);
  return mix(original,sampleRoom,weight*.968);
}`;

export function patchBays(s){
  s.uniforms.finishes18={value:roomFinishes()};
  s.vertexShader=varying+'attribute vec4 bayMetric;attribute vec3 bayFrame;attribute vec2 bayCentre;\n'+
    s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      mbsOpening=bayMetric;mbsFrame=bayFrame;mbsNight=bayCentre;`);
  s.fragmentShader=varying+s.fragmentShader.replace('#include <emissivemap_pars_fragment>',
    '#include <emissivemap_pars_fragment>\n'+interior);
}

export function balconyRooms(hotel,day,active,primaryPass){
  for(const name of ['MBS | recessed balcony doors','MBS | silver balcony glazing']){
    const doors=hotel.getObjectByName(name);
    if(!doors)continue;
    measureBays(doors,true);
    doors.onBeforeRender=primaryPass;
    const mat=doors.material;
    mat.customProgramCacheKey=()=> 'mbs-balcony-interiors-18';
    mat.onBeforeCompile=s=>{
      s.uniforms.roomDay=day;s.uniforms.roomActive=active;
      patchBays(s);
      s.fragmentShader='uniform float roomDay,roomActive;\n'+s.fragmentShader.replace(
        '#include <opaque_fragment>',`
        vec3 transmitted=room17(outgoingLight,vViewPosition,roomDay,roomActive);
        float edgeF=pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),3.);
        outgoingLight=mix(transmitted,outgoingLight,.085+.56*edgeF);
        #include <opaque_fragment>`);
    };
  }
}

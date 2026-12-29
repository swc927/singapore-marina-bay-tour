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

  vec3 ivory=vec3(.83,.78,.70),oak=vec3(.28,.186,.123);
  vec3 fabric=mix(vec3(.38,.255,.17),vec3(.52,.493,.44),kind.z);
  vec3 wall=ivory;
  vec3 accent=vec3(0.);
  float cove=0.;
  if(depth==rear){
    // Passage to a shaded entry behind the sleeping area.
    float door=step(.21,x)*step(x,1.47)*step(y,2.15);
    wall=mix(oak*1.14,oak*.23,door);
    wall*=.7+.3*smoothstep(.004,.038,abs(fract(x*.83)-.5));
    cove=exp(-8.*abs(h-.18-y));
  }else if(depth==sideT.x){
    float panel=step(1.8,z)*step(z,5.72);
    if(x>w*.5){
      wall=mix(ivory,oak,panel);
      wall=mix(wall,fabric,panel*step(.56,y)*step(y,1.52));
      wall*=.85+.15*smoothstep(.0,.055,abs(fract(z*1.45)-.5));
      cove=panel*exp(-6.*abs(y-1.53));
    }else{
      wall=mix(ivory,oak*.79,panel);
      float screen=step(2.97,z)*step(z,4.63)*step(.94,y)*step(y,1.88);
      wall=mix(wall,vec3(.034,.054,.061),screen);
    }
  }else if(y<h*.5){
    float carpet=smoothstep(.16,.24,min(x,w-x))*step(z,5.52);
    wall=mix(oak*.48,vec3(.22,.21,.20)*(.97+.03*sin(x*21.+z*4.)),carpet);
  }else{
    float rim=min(min(x,w-x),min(z,rear-z));
    cove=.95*exp(-16.*abs(rim-.31));
    wall=ivory*(.54+.25*smoothstep(.3,.4,rim));
    vec2 light=vec2(min(x,w-x)-.75,mod(z+.27,2.45)-1.225);
    cove+=2.5*(1.-smoothstep(.048,.083+pixel,length(light)));
  }
  wall*=.55+.45*smoothstep(.0,.47,min(min(x,w-x)+float(depth==sideT.x),
                 min(y,h-y)+float(depth==sideT.y)));
  float maxDepth=depth;
  // Recessed bed and headboard, pale bedding and contrasting lower base.
  float bed=w-.135;
  float start=2.82+.39*kind.z;
  piece17(vec3(bed-2.12,.09,start),vec3(bed,.41,start+1.94),p,inv,oak,depth,wall);
  piece17(vec3(bed-2.15,.39,start-.04),vec3(bed,.69,start+1.98),p,inv,ivory,depth,wall);
  for(int j=0;j<2;j++){
    vec3 pillow=vec3(bed-.265,.758,start+.51+.933*float(j));
    cushion17(pillow,vec3(.325,.161,.46),p,r,ivory,depth,wall);
  }
  piece17(vec3(bed-1.9,.673,start-.051),vec3(bed-1.58,.706,start+1.99),
          p,inv,oak*1.65,depth,wall);
  // Bedside cabinet with a lamp and the console below the opposite wall.
  vec3 lamp=vec3(w-.45,1.17,start-.41);
  piece17(vec3(w-.7,.045,start-.78),vec3(w-.12,.61,start-.07),p,inv,oak,depth,wall);
  piece17(lamp-vec3(.023,.56,.023),lamp+vec3(.023,.04,.023),p,inv,oak,depth,wall);
  float beforeLamp=depth;
  piece17(lamp-vec3(.17,.17,.17),lamp+vec3(.17,.14,.17),p,inv,ivory,depth,wall);
  float shadeDepth=depth;
  piece17(vec3(.01,.3,2.41),vec3(.43,.59,5.24),p,inv,oak,depth,wall);
  // Pale upholstery and contrasting seat cushion just inside the window.
  float seat=.35+kind.y*.36;
  piece17(vec3(seat,.09,.78),vec3(seat+.86,.48,2.42),p,inv,fabric,depth,wall);
  piece17(vec3(seat,.39,.81),vec3(seat+.23,.89,2.39),p,inv,fabric,depth,wall);
  piece17(vec3(seat,.44,.76),vec3(seat+.82,.65,.92),p,inv,fabric,depth,wall);
  cushion17(vec3(seat+.34,.607,1.27),vec3(.13,.20,.22),p,r,
            mix(oak,vec3(.42,.129,.055),kind.y),depth,wall);
  if(depth<maxDepth)cove=0.;
  if(beforeLamp>shadeDepth&&shadeDepth==depth)accent=vec3(3.45,1.66,.55);
  hit=p+r*depth;
  // Soft contact darkening under seats, beneath beds and along the wall.
  float grounding=1.-.46*exp(-max(hit.y,0.)*7.);
  if(hit.y<.002){
    vec2 seatDist=max(abs(hit.xz-vec2(seat+.43,1.61))-vec2(.43,.81),vec2(0.));
    vec2 bedDist=max(abs(hit.xz-vec2(bed-1.06,start+.97))-vec2(1.06,.97),vec2(0.));
    grounding=1.-.69*exp(-5.*min(length(seatDist),length(bedDist)));
  }
  wall*=grounding;
  vec3 toLamp=hit-lamp;
  float lampLight=.79/(.33+dot(toLamp,toLamp));
  float sky=.023+.22*exp(-.54*depth);
  vec3 warm=mix(vec3(1.,.43,.15),vec3(1.,.76,.49),kind.w);
  vec3 bounced=warm*(.39+.32*exp(-.33*depth)+lampLight+.54*cove);
  vec3 lit=wall*(vec3(.0012,.002,.0033)+day*vec3(.66,.86,1.)*sky+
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
    mat.customProgramCacheKey=()=> 'mbs-balcony-interiors-17';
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

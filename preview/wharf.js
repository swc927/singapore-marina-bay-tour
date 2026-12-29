// Marina Bay • measured in metres east, up, south. Sources and estimates in WHARF.md.
// © OpenStreetMap contributors, ODbL 1.0.
import * as T from 'three';

const lower=1.68, upper=3.92, start=71, end=75.2, turn=73.1;
const V=(x,y,z)=>new T.Vector3(x,y,z), up=V(0,1,0);
const shore=[[-213.83,40.60],[-258.55,106.8],[-260.35,109.46],[-262.28,111.45],[-269.72,119.07],[-296.70,137.72]];
const lengths=[-10];
for(let i=1;i<shore.length;i++){
  lengths.push(lengths[i-1]+Math.hypot(shore[i][0]-shore[i-1][0],shore[i][1]-shore[i-1][1]));
}
export function wharfPoint(s,u=0,h=u<9.5?lower:upper){
  let i=1;
  while(i<shore.length-1&&s>lengths[i])i++;
  const a=shore[i-1],b=shore[i],t=(s-lengths[i-1])/(lengths[i]-lengths[i-1]);
  const n=.59414+.0806*T.MathUtils.smoothstep(s,58,turn)+.2912*T.MathUtils.smoothstep(s,77,95);
  return V(a[0]+(b[0]-a[0])*t+u*Math.cos(n),h,a[1]+(b[1]-a[1])*t+u*Math.sin(n));
}

// OSM 821764693. Fit a tangent through the last metre of the vestibule.
const door=V(-270.295,4.5,74.041), outward=V(-.837,0,.548).normalize();
const shoulder=V(-283.79,0,90.17);
const straight=new T.CatmullRomCurve3([
  wharfPoint(turn,.15,0),V(-278.98,0,96.22),V(-282.24,0,93.04),shoulder
]);
const vestibule=r=>door.clone().setY(0).addScaledVector(outward,r);
const bend=new T.CubicBezierCurve3(shoulder,
  shoulder.clone().addScaledVector(straight.getTangentAt(1),2.25),
  vestibule(19.4),vestibule(16.48));
const join=new T.LineCurve3(vestibule(16.48),vestibule(16.1));
const l1=straight.getLength(),l2=l1+bend.getLength();
export const bridgeLength=l2+join.getLength();
export function bridgePoint(s,u=0,h=0){
  const section=s<l1?straight:s<l2?bend:join;
  const offset=s<l1?0:s<l2?l1:l2;
  const t=T.MathUtils.clamp((s-offset)/section.getLength(),0,1);
  const p=section.getPointAt(t),dir=section.getTangentAt(t);
  p.y=lower+(4.5-lower)*Math.min(s/(bridgeLength-1),1)+h;
  return p.addScaledVector(V(dir.z,0,-dir.x),u);
}

// One buffer per finish. Keep hardware out of the movement index.
export function createWharf(scene,photos,resources={}){
  const group=new T.Group(),batches=[];
  group.name='Bayfront | 100 m promenade, stair and Apple bridge';
  const warmth={value:0};
  function texture(key,span,colour=true){
    const t=resources[key+'_1k.jpg']?.clone();
    if(!t)return null;
    t.colorSpace=colour?T.SRGBColorSpace:T.NoColorSpace;
    t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(1/span);
    t.anisotropy=8;t.needsUpdate=true;
    return t;
  }
  function finish(name,color,roughness,metalness=0,role='',options={}){
    const material=new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide,...options});
    material.name=name;
    const data={material,role,p:[],uv:[],idx:[]};
    batches.push(data);
    return data;
  }
  // All channels of the plank scan use the same calibrated UV. The reference
  // fixes the colour and plank scale rather than establishing a wood species.
  const timberARM=texture('japanese_cedar_planks_arm',1,false);
  const wood=finish('Weathered timber | promenade & bridge',0xd1d3df,.84,0,'',{
    map:texture('japanese_cedar_planks_diff',1),
    normalMap:texture('japanese_cedar_planks_nor_gl',1,false),
    normalScale:new T.Vector2(.79,.79),
    roughnessMap:timberARM,aoMap:timberARM,aoMapIntensity:.7,
    displacementMap:texture('japanese_cedar_planks_disp',1,false),
    displacementScale:.0034,displacementBias:-.003
  });
  const floor=finish('Promenade support | movement only',0,1,0,'deck');
  function pavers(span){
    const packed=texture('grey_tiles_arm',span,false);
    return {map:texture('grey_tiles_diff',span),normalMap:texture('grey_tiles_nor_gl',span,false),
      normalScale:new T.Vector2(.54,.54),roughnessMap:packed,aoMap:packed,aoMapIntensity:.78};
  }
  const stone=finish('Paving | upper walk',0xe6e4e0,.94,0,'deck',pavers(2.2));
  const wall=finish('Precast retaining wall',0x928779,.93,0,'solid',pavers(3.6));
  const stair=finish('Granite treads',0xaba9a2,.93,0,'',pavers(2.2));
  const grade=finish('Stair slope | movement only',0x000000,1,0,'slope');
  const dark=finish('Recesses and joints',0x252523,.76);
  const frame=finish('Quay fascia',0x5f6665,.48,.43);
  const steel=finish('Brushed steel',0xbecccf,.26,.82);
  const pier=finish('Pavilion bridge | flared piers',0xd3d4ce,.46,.28,'solid');
  const guard=finish('Handrail',0xb7bab6,.29,.68,'solid');
  const post=finish('Shelter | uprights',0xb1b7b2,.41,.44,'solid');
  const hem=finish('Shelter | fabric shadow',0x847969,.85,0,'solid');
  const cloth=finish('Shelter | pleated sunshade',0xd9d1c1,.79,0,'solid');
  const led=finish('Recessed downlight',0xffedce,.35,0,'',{emissive:0xffc981,emissiveIntensity:0});
  const soil=finish('Planting bed',0x32291f,.95);
  // Use metric UVs throughout. s along the rail, u across it.
  function quad(mat,a,b,c,d,x=0,y=0,w=a.distanceTo(d),l=a.distanceTo(b)){
    const {p,uv,idx}=mat,i=p.length/3;
    p.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z,d.x,d.y,d.z);
    uv.push(x,y,x,y+l,x+w,y+l,x+w,y);
    idx.push(i,i+1,i+2,i,i+2,i+3);
  }
  function rod(mat,a,b,r,sides=6){
    const axis=b.clone().sub(a).normalize();
    const left=axis.clone().cross(Math.abs(axis.y)>.96?V(1,0,0):up).normalize().multiplyScalar(r);
    const side=axis.clone().cross(left),k=mat.p.length/3;
    for(let j=0;j<sides;j++){
      const t=Math.PI*2*j/sides;
      const o=left.clone().multiplyScalar(Math.cos(t)).addScaledVector(side,Math.sin(t));
      mat.p.push(a.x+o.x,a.y+o.y,a.z+o.z,b.x+o.x,b.y+o.y,b.z+o.z);
      mat.uv.push(j,0,j,1);
      const m=k+2*j,n=k+2*((j+1)%sides);
      mat.idx.push(m,n,m+1,m+1,n,n+1);
      if(j>0&&j<sides-1)mat.idx.push(k,n,m,k+1,m+1,n+1);
    }
  }
  function block(mat,p,a,b,u,v,y,h){
    const A=p(a,u,y),B=p(b,u,y),C=p(b,v,y),D=p(a,v,y);
    const E=p(a,u,h),F=p(b,u,h),G=p(b,v,h),H=p(a,v,h);
    quad(mat,E,F,G,H);quad(mat,A,D,C,B);
    quad(mat,A,B,F,E,a,0,h-y,b-a);quad(mat,C,D,H,G,-b,0,h-y,b-a);
    quad(mat,D,A,E,H);quad(mat,B,C,G,F);
  }
  function divide(a,b,max,fn){
    const n=Math.ceil((b-a)/max);
    for(let i=0;i<n;i++)fn(a+(b-a)*i/n,a+(b-a)*(i+1)/n,i,n);
  }
  // Sample discrete timber planks with de-correlated origins in the CC0 map.
  // Board seams, contact at the rail and light throw need the actual walking
  // coordinates. Passing these with the texture keeps them fixed when turning.
  const woodLight=[];
  // Seam minima measured on the 1024-pixel scan, in source column order.
  const cuts=[0,76,149,222,295,366,441,514,588,661,737,811,883,953,1024];
  function timber(p,len,u,v){
    divide(0,len,.16,(a,b,i)=>{
      const shift=i*1.61803%1;
      const bays=u<0?[u,0,v]:[u,.34,2.2,5.8,8.25,v];
      const plank=i*9%14;
      const lo=cuts[plank],hi=cuts[plank+1];
      const ends=[[0,(lo+.6)/1024],[.032,(lo+5)/1024],[.968,(hi-5)/1024],[1,(hi-.6)/1024]];
      for(let j=1;j<bays.length;j++){
        const x=bays[j-1],z=bays[j];
        // The player walks on a continuous support. The visible boards have
        // actual millimetre-level relief without jittering the walking camera.
        quad(floor,p(a,x),p(b,x),p(b,z),p(a,z));
        const k=wood.p.length/3;
        for(const [row,tex] of ends){
          const s=a+(b-a)*row;
          for(const t of [x,z]){
            const q=p(s,t);
            wood.p.push(q.x,q.y,q.z);
            wood.uv.push(tex,t/2.12+shift);
            woodLight.push(s-(u<0?0:.5),t,row,u<0?-1-i:i+1);
          }
        }
        for(let m=k;m<k+6;m+=2)wood.idx.push(m,m+2,m+3,m,m+3,m+1);
      }
    });
  }
  wood.material.customProgramCacheKey=()=> 'wharf-wood-3';
  wood.material.onBeforeCompile=s=>{
    s.uniforms.wharfNight=warmth;
    s.vertexShader='attribute vec4 pools;varying vec4 board;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nboard=pools;');
    s.fragmentShader='uniform float wharfNight;varying vec4 board;\n'+s.fragmentShader
      .replace('#include <map_fragment>',`
        #include <map_fragment>
        bool pier=board.w<0.;
        float plank=fract(sin(board.w*1.84)*167.17);
        float seam=abs(fract(board.y/3.55+plank)-.5)*3.55;
        float joint=min(board.z,1.-board.z)*.16;
        float aa=min(.12,fwidth(board.z)*.08);
        float sideAA=min(.13,fwidth(board.y)*.5);
        float line=1.-smoothstep(.001,.006+aa,joint);
        line*=1.-smoothstep(.003,.032,aa);
        float endLine=(1.-smoothstep(.001,.004+sideAA,seam))*(1.-smoothstep(.003,.025,sideAA));
        float screws=length(vec2(abs(board.z-.5)*.16-.048,seam-.041));
        float pin=(1.-smoothstep(.003,.006+aa,screws))*(1.-smoothstep(.003,.012,aa));
        float edge=max(max(line,endLine),pin*.83);
        float gray=dot(diffuseColor.rgb,vec3(.27,.60,.13));
        // Preserve the grain and cool the orange cast of the raw hardwood.
        vec3 woodColor=mix(diffuseColor.rgb,vec3(gray),.69);
        woodColor*=vec3(.91,.92,.96)*(.87+.28*plank);
        float along=board.x;
        float railDist=pier?1.68-abs(board.y):board.y-.22;
        float planter=pier?20.:max(8.5-board.y,0.);
        float span=pier?1.395:(along<71.?71./49.:24.8/18.);
        float local=along-(pier||along<71.?0.:75.2);
        float bolt=abs(fract(local/span+.5)-.5)*span;
        float foot=length(vec2(railDist,bolt));
        float contact=(1.-.73*exp(-10.*foot))*(1.-.47*exp(-4.5*abs(railDist)))
          *(1.-.65*exp(-2.9*planter));
        float lampDist=abs(fract(local/(span*3.)+.5)-.5)*span*3.;
        float lamp=length(vec2(railDist*.65,lampDist*1.38));
        float lightWash=1.26*exp(-lamp*1.3)+.28*exp(-abs(railDist)*1.52)
          +.79*exp(-abs(planter-.87)*.79);
        float low=sin(board.x*.42+sin(board.y*1.85))*.38+
          cos(board.y*1.43-board.x*.31)*.34+.55;
        float damp=smoothstep(.27,1.3,low+.31*gray);
        float ao=contact*(1.-.69*edge);
        diffuseColor.rgb=woodColor*mix(1.28,.78,damp)*ao;`)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(.17+.68*roughnessFactor-.19*damp+.066*plank+.27*edge,.18,.87);`)
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        totalEmissiveRadiance+=wharfNight*lightWash*diffuseColor.rgb*vec3(1.93,1.69,1.31);`)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        reflectedLight.indirectSpecular*=ao;
        reflectedLight.directSpecular*=ao;`);
  };
  // The upper pavement's UV coordinates are metres inland and metres along
  // the quay. Use the same positions as the post and palm instances.
  stone.material.customProgramCacheKey=()=> 'wharf-pavers-1';
  stone.material.onBeforeCompile=s=>{
    s.uniforms.wharfNight=warmth;
    s.vertexShader='varying vec2 promenade;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npromenade=uv;');
    s.fragmentShader='uniform float wharfNight;varying vec2 promenade;\n'+s.fragmentShader
      .replace('#include <map_fragment>',`
        #include <map_fragment>
        float u=promenade.x;
        float s=promenade.y;
        float row=clamp(floor(.5+(s-3.)/6.45),.0,15.);
        float root=s-(3.+row*6.45);
        float hole=length(vec2(root,u-15.6));
        if(abs(row-11.)<.1)hole=30.;
        vec2 range=s<24.?vec2(1.,21.):s<49.5?vec2(27.,47.):s<74.5?vec2(52.,68.):vec2(81.,98.);
        float pitch=s>74.5?3.4:4.;
        float nearest=clamp(range.x+floor((s-range.x)/pitch+.5)*pitch,range.x,range.y);
        float boundary=min(abs(u-10.1),abs(u-14.27));
        float pier=length(vec2(s-nearest,boundary));
        float overhang=abs(s-clamp(s,range.x,range.y));
        float occlude=(1.-.78*exp(-max(.0,hole-.2)*4.2))*(1.-.71*exp(-pier*8.1));
        diffuseColor.rgb*=occlude;
        float lightFalloff=.95*exp(-pier*1.35)+.35*exp(-.71*boundary-.86*overhang)+.15*exp(-.28*abs(u-19.));
      `)
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        totalEmissiveRadiance+=wharfNight*lightFalloff*diffuseColor.rgb*vec3(1.66,1.35,.97);
      `);
  };
  const P=wharfPoint,B=bridgePoint,L=bridgeLength;
  timber((s,u)=>P(s-.5,u,lower),101,0,9.5);
  timber(B,L,-1.75,1.75);
  for(const [a,b] of [[0,start],[end,100]]){
    divide(a,b,1.75,(s,t)=>{
      block(wall,P,s,t,9.5,9.8,1.3,upper-.1);
      block(frame,P,s,t,9.38,9.83,upper-.1,upper);
      block(led,P,s,t,9.39,9.46,upper-.23,upper-.12);
      block(wall,P,s,t,8.48,9.51,lower,2.29);
      block(stair,P,s,t,8.44,8.59,2.29,2.36);
      block(soil,P,s,t,8.59,9.51,2.288,2.312);
      for(let i=0;i<6;i++)block(frame,P,s,t,9.42,9.51,3.23+i*.071,3.258+i*.071);
    });
  }
  for(const [a,b,edge] of [[0,start,9.5],[start,end,15.94],[end,100,9.5]]){
    divide(a,b,1,(s,t)=>{
      quad(stone,P(s,edge),P(t,edge),P(t,40),P(s,40),edge,s,40-edge,t-s);
      for(const q of [a,b]){
        if(q===s||q===t)quad(wall,P(q,edge,1.3),P(q,40,1.3),P(q,40),P(q,edge));
      }
    });
  }
  divide(0,100,1.6,(a,b,i)=>{
    block(frame,P,a,b,.02,9.5,1.25,lower-.012);
    block(dark,P,a,b,-.02,.15,1.49,1.535);
    if(i%2===0)rod(frame,P(a,.41,-.4),P(a,.41,1.47),.18,10);
  });
  // Tapered steel crossheads and a single centreline of ten piers.
  // The Arup Journal 1/2012, p.58 fig.11 and p.59 figs.12–14.
  divide(0,L,.38,(s,t,i)=>{
    block(frame,B,s,t,-1.75,1.75,-.115,-.011);
    block(pier,B,s,t,-.098,.098,-.42,-.105);
    for(const f of [-1,1]){
      block(steel,B,s,t,f*1.75-.018,f*1.75+.018,-.126,.027);
      block(dark,B,s,t,f*1.71-.011,f*1.71+.011,-.147,-.121);
      block(led,B,s,t,f*1.71-.019,f*1.71+.019,-.117,-.082);
      if(i%3===0){
        const tapered=(q,u,h)=>B(q,u,h-.28*(1-Math.abs(u)/1.75));
        block(pier,tapered,s,s+.105,0,1.75*f,-.133,-.026);
      }
    }
  });
  for(let i=0;i<10;i++){
    const s=(i+.55)*L/10;
    const flared=(q,u,h)=>B(q,u*(1+.42*(h+1.02)),h);
    block(pier,B,s-.218,s+.218,-.214,.214,-B(s).y-.15,-1.02);
    block(pier,flared,s-.22,s+.22,-.214,.214,-1.021,-.4);
    block(steel,B,s-.227,s+.227,-.22,.22,-1.054,-1.018);
  }
  // Sixteen visible risers and an invisible inclined walking surface.
  const p0=7.7,p1=15.94;
  const y=(i)=>lower+(upper-lower)*i/16;
  for(let i=1;i<=16;i++){
    const u=p0+(i-1)*(p1-p0)/16,v=p0+i*(p1-p0)/16;
    divide(start,end,1,(s,t)=>{
      block(stair,P,s,t,u,v,1.64,y(i));
      block(dark,P,s,t,u+.025,u+.058,y(i),y(i)+.004);
    });
    for(const q of [start+.25,end-.25])
      block(led,P,q-.09,q+.09,u-.01,u+.01,y(i)-.087,y(i)-.046);
  }
  divide(start,end,1,(s,t)=>quad(grade,P(s,p0,lower),P(t,p0,lower),P(t,p1,upper),P(s,p1,upper)));
  for(const s of [start+.1,end-.1]){
    rod(guard,P(s,p0,lower+1),P(s,p1,upper+1),.038,10);
    for(let k=0;k<=4;k++){
      const u=p0+k*(p1-p0)/4;
      rod(steel,P(s,u,y(k*4)),P(s,u,y(k*4)+1),.026);
    }
  }
  // Photo 08 resolves the outward sweep of the perforated plates and the
  // short L-shaped lights set against every few posts on the lower level.
  function railing(p,a,b,u,side,swept=false){
    const shift=h=>swept ? .19-.24*h*h : 0;
    divide(a,b,1.45,(s,t,i,n)=>{
      for(const q of i===n-1?[s,t]:[s]){
        if(swept){
          const bent=(k,o,h)=>p(k,o+shift(h),h);
          divide(.01,1.044,.15,(h,k)=>{
            const w=.071-.042*h;
            block(steel,bent,q-w,q+w,u-.023,u+.023,h,k);
          });
          block(frame,p,q-.087,q+.087,u+.117,u+.247,0,.041);
          for(let j=1;j<=6;j++){
            const h=.143*j;
            rod(dark,p(q,u+shift(h)-.03,h),p(q,u+shift(h)+.03,h),.016,6);
          }
        }else{
          rod(frame,p(q,u,0),p(q,u,.994),.036,8);
          rod(steel,p(q,u,.007),p(q,u,.04),.074,10);
        }
        rod(steel,p(q,u+shift(1),.947),p(q,u+shift(1),1.064),.043,8);
        if(swept&&i%3===0){
          block(led,p,q-.044,q+.044,u+.222,u+.249,.04,.387);
          block(led,p,q-.042,q+.042,u+.247,u+.438,.016,.041);
          block(led,p,q,t,u+.023,u+.038,.026,.045);
        }else if(!swept&&i%3===0){
          rod(led,p(q,u+.031*side,.055),p(q,u+.031*side,.31),.024,6);
        }
      }
      divide(s,t,p===B?.36:1.5,(k,l)=>{
        const h=u+shift(1.045);
        rod(guard,p(k,h,1.045),p(l,h,1.045),.036,10);
        for(let j=1;j<=6;j++){
          const r=u+shift(.143*j);
          rod(steel,p(k,r,.143*j),p(l,r,.143*j),.006,4);
        }
      });
    });
  }
  for(const [a,b] of [[0,start],[end,100]]){
    railing((s,u,h)=>P(s,u,h+lower),a,b,.035,1,true);
    railing((s,u,h)=>P(s,u,h+upper),a,b,9.77,1);
  }
  for(const f of [-1,1])railing(B,0,L-.24,f*1.68,-f);
  // Free-standing covered walks with pleated spans, exposed edge beams and light slots.
  for(const [a,b] of [[1,21],[27,47],[52,68],[81,98]]){
    divide(a,b,4,(s,t,i,n)=>{
      for(const u of [10.1,14.27]){
        block(frame,P,s,t,u-.09,u+.09,upper+3.13,upper+3.34);
        block(steel,P,s,t,u-.111,u+.111,upper+3.312,upper+3.353);
        block(led,P,s,t,u-.092,u-.09,upper+3.14,upper+3.17);
        for(const q of i===n-1?[s,t]:[s]){
          block(post,P,q-.079,q+.079,u-.079,u+.079,upper,upper+3.16);
          block(led,P,q-.035,q+.035,u-.087,u-.078,upper+.22,upper+3.09);
          for(const sign of [-1,1]){
            const edge=q+sign*.079;
            block(led,P,edge-.005,edge+.005,u-.021,u+.021,upper+.22,upper+3.09);
          }
          block(steel,P,q-.103,q+.103,u-.103,u+.103,upper,upper+.106);
        }
      }
      divide(s,t,.61,(m,o)=>{
        const mid=(m+o)/2;
        for(const [x,z,h,k] of [[m,mid,3.28,3.12],[mid,o,3.12,3.28]])
          quad(x===m?cloth:hem,P(x,10.1,upper+h),P(z,10.1,upper+k),P(z,14.27,upper+k),P(x,14.27,upper+h));
      });
    });
  }
  for(const {material,role,p,idx,uv} of batches){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    if(material===wood.material)g.setAttribute('pools',new T.Float32BufferAttribute(woodLight,4));
    g.setIndex(idx);g.computeVertexNormals();
    const mesh=new T.Mesh(g,material);
    mesh.name='Wharf | '+material.name;
    mesh.visible=role!=='slope'&&material!==floor.material;
    mesh.castShadow=material!==led.material&&mesh.visible;
    mesh.receiveShadow=true;
    mesh.userData.filled=material===stone.material||material===grade.material;
    mesh.userData.walkable=role==='deck'||role==='slope';
    mesh.userData.noCollision=!role;
    group.add(mesh);
  }
  group.userData.light=(day,night)=>{
    warmth.value=night;
    led.material.emissiveIntensity=night*7.5;
    cloth.material.emissive.setHex(0xffd597).multiplyScalar(night*.11);
    hem.material.emissive.setHex(0xffb567).multiplyScalar(night*.027);
    frame.material.emissive.setHex(0xffcf92).multiplyScalar(night*.018);
    wall.material.emissive.setHex(0xa48562).multiplyScalar(night*.058);
    stair.material.emissive.setHex(0xebc18a).multiplyScalar(night*.054);
  };
  scene.add(group);
  return group;
}

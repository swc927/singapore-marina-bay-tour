// Marina Bay Sands. Local metres east, up, south. See SANDS.md for references.
import * as T from 'three';
import paths from '../models/outlines.json' with {type:'json'};
import {skyPark} from './sandsroof.js';

const V=(...p)=>new T.Vector3(...p),up=V(0,1,0);
const {clamp,lerp}=T.MathUtils;
const H=183.5,step=H/55;
const controls=[
 // Footprint, south/north west corners, atrium spread and crossover,
 // top, split and bottom limits on the day and night reference grids.
 [116801004,4,2,40,20,[[1266,178,1573,164],[1296,652,1575,649],[1300,755,1575,751]],
   [[804,95,877,69],[813,251,882,249],[816,268,882,254]]],
 [172307472,1,0,20,13,[[780,191,1083,182],[809,661,1086,658],[815,767,1086,762]],
   [[678,125,749,106],[693,276,755,268],[693,295,755,285]]],
 [172307471,6,5,10,6,[[310,198,602,192],[339,679,604,676],[343,773,606,770]],
   [[554,143,624,129],[568,298,629,296],[568,308,629,311]]]
];
function uvAt(table,u,y,night,atlas){
  // Interpolate above and below the continuous mechanical floor. Stop the
  // source just above the podium, which hides the remaining lower floors.
  const hi=y>=step*21, i=hi?0:1;
  const t=hi?(H-y)/(34*step):clamp((step*21-y)/(7*step),0,1);
  const a=table[i],b=table[i+1];
  const f=j=>lerp(lerp(a[j],a[j+2],u),lerp(b[j],b[j+2],u),t);
  const x=f(0),r=f(1);
  if(night)return atlas?[(x-465)/473,1-(r-24)/324]:[x/1280,1-r/703];
  return atlas?[x/1692,1-r/948]:[(3200+x*2.5)/10690,1-(700+r*2.5)/3917];
}

function batches(group){
  const bins=[];
  function mat(label,color,props={},solid=false,shadow=true){
    const material=new T.MeshStandardMaterial({color,roughness:.5,metalness:.15,vertexColors:true,side:T.DoubleSide,...props});
    material.name=label;
    const bin={label,material,solid,shadow,pos:[],rgb:[],uv:[],uv1:[],ids:[]};
    bins.push(bin);return bin
  }
  function quad(bin,a,b,c,d,k=1,uv,uv1){
    const j=bin.pos.length/3;
    for(const p of [a,b,c,d]){
      bin.pos.push(p.x,p.y,p.z);
      if(typeof k==='number')bin.rgb.push(k,k,k);else bin.rgb.push(...k)
    }
    bin.ids.push(j,j+1,j+2,j,j+2,j+3);
    if(uv)bin.uv.push(...uv.flat());
    if(uv1)bin.uv1.push(...uv1.flat())
  }
  function beam(m,a,b,r,k=1,n=4){
    const axis=b.clone().sub(a).normalize();
    const x=axis.clone().cross(Math.abs(axis.y)>.97?V(0,0,1):up).normalize();
    const z=axis.clone().cross(x);
    const vertex=i=>x.clone().multiplyScalar(Math.cos(i*2*Math.PI/n)*r).addScaledVector(z,Math.sin(i*2*Math.PI/n)*r);
    let v=vertex(0);
    for(let i=1;i<=n;i++){
      const w=vertex(i);
      quad(m,a.clone().add(v),a.clone().add(w),b.clone().add(w),b.clone().add(v),k);
      v=w
    }
  }
  function cuboid(m,fn,l,r,a,b,h,t,k=1){
    const A=fn(l,a,h),B=fn(r,a,h),C=fn(r,b,h),D=fn(l,b,h);
    const E=fn(l,a,t),F=fn(r,a,t),G=fn(r,b,t),I=fn(l,b,t);
    quad(m,A,B,F,E,k);quad(m,B,C,G,F,k);quad(m,C,D,I,G,k);
    quad(m,D,A,E,I,k);quad(m,E,F,G,I,k);quad(m,A,D,C,B,k*.63);
  }
  function commit(){
    for(const {label,material,solid,shadow,pos,rgb,uv,uv1,ids} of bins){
      if(!ids.length)continue;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      if(uv1.length)g.setAttribute('uv1',new T.Float32BufferAttribute(uv1,2));
      g.setIndex(ids);g.computeVertexNormals();
      const mesh=new T.Mesh(g,material);mesh.name=label;mesh.castShadow=shadow;mesh.receiveShadow=true;
      mesh.userData.noCollision=!solid;
      if(label==='SkyPark | terrace')mesh.userData.walkable=true;
      group.add(mesh)
    }
  }
  return {mat,quad,beam,cuboid,commit}
}

export function finishSands(group,photos,resources={}){
  // Remove the old low-resolution picture planes. The map-derived outlines
  // are reused below for both visible structure and collision geometry.
  group.clear();
  const batch=batches(group),{mat,quad,beam,cuboid}=batch;
  const dusk=[];
  function light(m,tint,power){
    m.material.emissive.setHex(tint);
    dusk.push([m.material,power]);return m
  }
  const nightMap=(photos.MBSnight||photos['06']).clone();
  nightMap.channel=1;nightMap.needsUpdate=true;
  const frontMap=photos.MBS||photos['02'];
  for(const t of [nightMap,frontMap,photos['54']])if(t){t.colorSpace=T.SRGBColorSpace;t.anisotropy=8}
  const west=light(mat('MBS | west curtain wall',0xffffff,{map:frontMap,emissiveMap:nightMap,
    metalness:.17,roughness:.205,envMapIntensity:.78},true),0xfff4e6,1.62);
  // The lowest glazing is hidden behind the Shoppes in 02. Use a strip
  // of the unobstructed street elevation in 52 as a material sample.
  const baseMap=photos['52'];
  const lower=light(mat('MBS | street glazing',0xffffff,{map:baseMap,emissiveMap:nightMap,
    metalness:.27,roughness:.15,envMapIntensity:.83},true),0xffe3ba,1.18);
  const glazing=mat('MBS | lift glazing',0x456173,{roughness:.17,metalness:.51,envMapIntensity:.8},true);
  // A camera-dependent second reflection layer shares the sky's panorama.
  // Keep photographed rooms visible at normal incidence and let the glass
  // reflect a greater fraction of the sky at glancing angles.
  const skyGain={value:1};
  if(photos['01'])for(const pane of [west,lower,glazing]){
    pane.material.onBeforeCompile=shader=>{
      shader.uniforms.skyPhoto={value:photos['01']};
      shader.uniforms.skyGain=skyGain;
      shader.fragmentShader='uniform sampler2D skyPhoto; uniform float skyGain;\n'+shader.fragmentShader.replace(
        '#include <opaque_fragment>',`
        vec3 v=normalize(vViewPosition);
        vec3 reflected=inverseTransformDirection(reflect(-v,normal),viewMatrix);
        float az=fract(.314+atan(reflected.x,-reflected.z)/6.2831853);
        float elev=asin(clamp(reflected.y,0.,1.))/1.5707963;
        float cap=.592+.04*smoothstep(.52,.554,az)*(1.-smoothstep(.702,.738,az));
        float pitch=mix(.5+.30*min(reflected.y,0.),mix(cap,1.,elev),smoothstep(-.12,.02,reflected.y));
        vec3 reflectedPhoto=texture2D(skyPhoto,vec2(az,pitch)).rgb;
        float reflectance=.062+.43*pow(max(0.,1.-abs(dot(v,normal))),3.);
        outgoingLight+=reflectedPhoto*reflectance*skyGain*vec3(.69,.93,1.06);
        #include <opaque_fragment>`);
    }
  }
  const dark=mat('MBS | mullions',0x263439,{roughness:.32,metalness:.54},false,false);
  const trim=mat('MBS | satin aluminium',0xa6b3b6,{roughness:.32,metalness:.6},false,false);
  const fins=mat('MBS | frameless glass fins',0x527986,{transparent:true,opacity:.58,depthWrite:false,roughness:.12,metalness:.48},false,false);
  fins.material.forceSinglePass=true;
  const ceramic=light(mat('MBS | balcony parapets',0xece8df,{roughness:.58}),0xa0b9cf,.054);
  const planter=mat('MBS | planted balcony edges',0xffffff,{map:photos['54'],roughness:.86},false,false);
  const balcony=mat('MBS | recessed balcony doors',0xffffff,{map:photos['54'],roughness:.34},true);
  // At night keep the photographed dark and bright rooms behind the
  // physical balcony rails. The trees in 58 obscure most of the east
  // elevation, so only use clear strips, with their separate perspective.
  if(photos['58']){
    const lamps=photos['58'].clone();
    lamps.channel=1;lamps.anisotropy=8;lamps.needsUpdate=true;
    balcony.material.emissiveMap=lamps;
    light(balcony,0xffeddb,1.32)
  }
  function lampUV(j,row,s,h){
    const band=(j+Math.floor(row/12))%4;
    const [x0,x1,x2,x3,y0,y1,tilt]=[
      [538,811,536,857,504,674,6],
      [48,295,15,267,239,382,1],
      [31,253,8,195,371,542,-4],
      [538,825,537,886,549,718,1]
    ][band];
    const k=1-((row%12)+h)/12;
    const t=band===j?s:1-s;
    const x=lerp(lerp(x0,x1,t),lerp(x2,x3,t),k);
    return [x/1280,1-(lerp(y0,y1,k)+tilt*t)/721]
  }
  const atrium=light(mat('MBS | atrium glazing',0x526d76,{roughness:.23,metalness:.45},true),0xe9ce8c,.085);
  const lantern=light(mat('MBS | pavilion lights',0xfff2cb,{},false,false),0xffdb99,1.86);
  const lowerCrown=mat('MBS | clerestory',0xffffff,{map:frontMap,roughness:.26});
  const maps=[];
  let seed=349;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

  // Panel heights and fin projection follow Arup's façade sections. The
  // west faces widen from 50 m at level 5 to 60 m at the crown.
  for(const [j,[id,lo,hi,gap,levels,am,pm]] of controls.entries()){
    const point=i=>V(paths[id][i][0],0,-paths[id][i][1]);
    const c=point(lo).lerp(point(hi),.5),axis=point(hi).sub(point(lo)).normalize(),east=V(-axis.z,0,axis.x);
    const width=y=>50+10*clamp((y/step-5)/50,0,1);
    const rear=y=>28+gap*Math.max(0,1-y/(step*levels))**2;
    const p=(u,d,y)=>c.clone().addScaledVector(axis,(.5-u)*width(y)).addScaledVector(east,d).setY(y);
    maps.push({p,rear});
    const skin=light(mat('MBS | tower '+(j+1)+' end walls',0xece8df,{roughness:.62},true),
      [0xf6a36e,0x925de3,0x608aff][j],.33);
    const westBody=mat('MBS '+(j+1)+' west leg',0x384854,{},true);
    const eastBody=mat('MBS '+(j+1)+' curved east leg',0x384854,{},true);
    for(const [body,d] of [[westBody,0],[eastBody,rear(0)-13]])
      quad(body,p(0,d,0),p(1,d,0),p(1,d+13,0),p(0,d+13,0));
    const fin=y=>-.6-2.4*(clamp((y/step-5)/50,0,1)-.5)**2;
    for(let row=0;row<55;row++){
      const y=row*step,t=y+step;
      for(let col=0;col<10;col++){
        const l=col/10,r=l+.1,us=[[l,y],[r,y],[r,t],[l,t]];
        if(row>=14){
          quad(west,p(l,0,y),p(r,0,y),p(r,0,t),p(l,0,t),1.46,
             us.map(([u,h])=>uvAt(am,u,h,false,photos.MBS)),
             us.map(([u,h])=>uvAt(pm,u,h,true,photos.MBSnight)));
        }else if(baseMap){
          const lowerUV=(s,h)=>{
            const v=(14-h/step)/14;
            const x=lerp(lerp(620,1041,s),lerp(614,1109,s),v);
            const y=lerp(lerp(1070,917,s),lerp(1249,1311,s),v);
            return [x/1280,1-y/1707]
          };
          quad(lower,p(l,0,y),p(r,0,y),p(r,0,t),p(l,0,t),.44+.27*(row/14),us.map(([s,h])=>lowerUV(s,h)),
            us.map(([s,h])=>uvAt(pm,1-s,h+step*16,true,photos.MBSnight)));
        }else quad(glazing,p(l,0,y),p(r,0,y),p(r,0,t),p(l,0,t));
        if(row>=5){
          for(const u of col===9?[l,r]:[l]){
            quad(fins,p(u,-.04,y),p(u,fin(y),y),p(u,fin(t),t),p(u,-.04,t));
            beam(dark,p(u,-.02,y),p(u,fin(y),y),.074);
            beam(trim,p(u,fin(y),y),p(u,fin(t),t),.019)
          }
        }
        // The hotel room partition rhythm is independent of the shading fins.
        for(let k=0;k<4;k++){
          const u=l+.025*k;
          quad(dark,p(u,-.025,y),p(u+.00084,-.025,y),p(u+.00084,-.025,t),p(u,-.025,t),k===0?1:.84)
        }
      }
      quad(dark,p(0,-.04,y),p(1,-.04,y),p(1,-.04,y+.134),p(0,-.04,y+.134));
      const end=(u,h)=>p(u,13,h),inside=(u,h)=>p(u,rear(h)-13,h);
      quad(westBody,end(0,y),end(0,t),end(1,t),end(1,y));
      quad(eastBody,inside(0,y),inside(1,y),inside(1,t),inside(0,t));
      const y0=y+.033;
      for(const u of [0,1]){
        const shade=(.94+.055*random())*(.82+.18*Math.min(1,y/21));
        quad(skin,p(u,0,y),end(u,y),end(u,t),p(u,0,t),shade);
        quad(skin,inside(u,y),p(u,rear(y),y),p(u,rear(t),t),inside(u,t),shade);
        const delta=(u===1?.001:-.001);
        for(const d of [h=>0,h=>rear(h)-13]){
          const e=h=>p(u+delta,d(h),h),f=h=>p(u+delta,d(h)+13,h);
          quad(trim,e(y),f(y),f(y0),e(y0),.6)
        }
        // Dark vertical recess between the paired off-white concrete walls.
        quad(glazing,end(u,y),inside(u,y),inside(u,t),end(u,t),.86);
      }
      // A deep balcony with a glazed wall, a slab, dividers and planter.
      const y1=y+.55;
      const back=(s,d,h)=>p(1-s,rear(h)-d,h);
      const front=(s,h)=>back(s,0,h);
      quad(ceramic,front(0,y),front(1,y),front(1,y1),front(0,y1));
      quad(ceramic,front(0,y),back(0,1.75,y),back(1,1.75,y),front(1,y),.37);
      quad(ceramic,front(0,y1),back(0,1.75,y1),back(1,1.75,y1),front(1,y1),.67);
      const U=(x,y)=>[x/1280,1-y/853];
      const bays=14;
      for(let k=0;k<bays;k++){
        const a=k/bays,b=(k+1)/bays,w=.0038;
        const hue=.82+random()*.59,uv=random()<.5?
         [U(98,575),U(181,575),U(179,546),U(95,546)]:
         [U(188,571),U(254,569),U(250,546),U(185,546)];
        quad(balcony,back(a,1.73,y),back(b,1.73,y),back(b,1.73,t),back(a,1.73,t),hue,uv,
          [lampUV(j,row,a,0),lampUV(j,row,b,0),lampUV(j,row,b,1),lampUV(j,row,a,1)]);
        quad(ceramic,front(a,y1),front(a+w,y1),front(a+w,t),front(a,t));
        quad(ceramic,front(a,y1),back(a,1.74,y1),back(a,1.74,t),front(a,t),.55);
        const offset=Math.floor(random()*78),bush=.29+.24*random();
        quad(planter,front(a+w,y1),front(b,y1),front(b,y1+bush),front(a+w,y1+bush),hue*1.62,
          [U(96+offset,591),U(169+offset,589),U(167+offset,572),U(94+offset,573)]);
      }
    }
    // Recessed glass pavilion below the SkyPark and its paired supports.
    cuboid(ceramic,p,0,1,0,28,H,H+.24);
    cuboid(glazing,p,.053,.947,1.45,26.55,H+.24,H+3.24);
    for(let k=0;k<=33;k++)for(const d of [1.39,26.61]){
      const u=.053+.894*k/33;beam(trim,p(u,d,H+.24),p(u,d,H+3.24),.061)
    }
    for(const u of [.025,.973])for(const d of [7.5,20.5])for(const dir of [-1,1]){
      beam(ceramic,p(u,d,H+.18),p(u,d+dir*3.5,195.7),.45,1,7)
    }
    cuboid(glazing,p,.397,.603,7,21,H+3.2,195.5);
    // Narrow clerestory band visible in the gap below the SkyPark.
    const [x1,z1,x2,z2]=[[1279,157,1560,147],[798,172,1068,164],[326,181,588,174]][j];
    const uv=(x,y)=>photos.MBS?[x/1692,1-y/948]:[(3200+x*2.5)/10690,1-(700+y*2.5)/3917];
    quad(lowerCrown,p(.053,1.35,H+.24),p(.947,1.35,H+.24),p(.947,1.35,H+3.24),p(.053,1.35,H+3.24),2,
      [uv(x1,z1+13),uv(x2,z2+13),uv(x2,z2),uv(x1,z1)]);
  }
  // Between towers, the west atrium wall is planar. A folded rear wall
  // follows the diminishing height of the adjacent hotel legs.
  for(let j=0;j<2;j++){
    const a=maps[j],b=maps[j+1],lo=[43,31][j],hi=[31,20][j];
    const point=(u,back,t)=>{
      const y=lerp(lo,hi,u)*t;
      const edge=(o,k)=>o.p(k,back?o.rear(y)-13:8,y);
      const q=edge(a,0).lerp(edge(b,1),u);
      if(back)q.x+=2.1*(1-Math.abs((u*12)%2-1));
      return q;
    };
    for(let i=0;i<12;i++){
      const u=i/12,v=(i+1)/12;
      for(const side of [false,true]){
        const p=(x,y)=>point(x,side,y);
        quad(atrium,p(u,0),p(v,0),p(v,1),p(u,1),.8+.24*random());
        beam(trim,p(u,0),p(u,1),.18);
        for(let n=0;n<=12;n++)beam(dark,p(u,n/12),p(v,n/12),.089)
      }
      quad(ceramic,point(u,0,1),point(v,0,1),point(v,1,1),point(u,1,1))
    }
  }
  skyPark(batch,photos,{light,ceramic,lantern,glazing,dark,trim,random,nightMap,resources});
  batch.commit();
  const update=(day,night)=>{
    for(const [m,power] of dusk)m.emissiveIntensity=night*power;
    skyGain.value=.028+.972*day;
    west.material.color.setScalar(.082+.918*day);
    lower.material.color.setScalar(.1+.9*day)
  };
  update(1,0);return update
}

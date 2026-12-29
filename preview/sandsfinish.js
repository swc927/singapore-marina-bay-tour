// Marina Bay Sands. Local metres east, up, south. See SANDS.md for references.
import * as T from 'three';
import {skyPark,soffitHeight} from './sandsroof.js';
import {approach} from './sandsapproach.js';
import {levels,width,projection,tower,crown as H} from './sandsprofile.js';

const V=(...p)=>new T.Vector3(...p),up=V(0,1,0);
const {clamp,lerp}=T.MathUtils;
const controls=[
 // top, split and bottom limits on the day and night reference grids.
 [[[1266,178,1573,164],[1296,652,1575,649],[1300,755,1575,751]],
   [[804,95,877,69],[813,251,882,249],[816,268,882,254]]],
 [[[780,191,1083,182],[809,661,1086,658],[815,767,1086,762]],
   [[678,125,749,106],[693,276,755,268],[693,295,755,285]]],
 [[[310,198,602,192],[339,679,604,676],[343,773,606,770]],
   [[554,143,624,129],[568,298,629,296],[568,308,629,311]]]
];
function uvAt(table,u,y,night,atlas){
  // Interpolate above and below the continuous mechanical floor. Stop the
  // source just above the podium, which hides the remaining lower floors.
  const hi=y>=levels[23], i=hi?0:1;
  const t=hi?(H-y)/(H-levels[23]):clamp((levels[23]-y)/(levels[23]-levels[15]),0,1);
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
      if(label==='SkyPark | terrace'||label==='MBS | garden link walkway')mesh.userData.walkable=true;
      group.add(mesh)
    }
  }
  return {mat,quad,beam,cuboid,commit}
}

export function finishSands(group,photos,resources={},options={}){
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
  for(const t of [nightMap,frontMap,photos['49'],photos['54'],photos['55']])if(t){t.colorSpace=T.SRGBColorSpace;t.anisotropy=8}
  const west=light(mat('MBS | west curtain wall',0xffffff,{map:frontMap,emissiveMap:nightMap,
    metalness:.34,roughness:.245,envMapIntensity:.29},true),0xffe1c2,1.08);
  // The lowest glazing is hidden behind the Shoppes in 02. Use a strip
  // of the unobstructed street elevation in 52 as a material sample.
  const baseMap=photos['52'];
  const lower=light(mat('MBS | street glazing',0xffffff,{map:baseMap,emissiveMap:nightMap,
    metalness:.37,roughness:.23,envMapIntensity:.36},true),0xffe3ba,1.18);
  const glazing=mat('MBS | lift glazing',0x22323b,{roughness:.2,metalness:.4,envMapIntensity:.35},true);
  // A camera-dependent second reflection layer shares the sky's panorama.
  // Keep photographed rooms visible at normal incidence and let the glass
  // reflect a greater fraction of the sky at glancing angles.
  const recess=mat('MBS | lift shaft windows',0xffffff,{map:photos['55'],roughness:.22,metalness:.41},true);
  const folded=light(mat('MBS | pleated east glass',0xffffff,{map:photos['49'],roughness:.2,metalness:.31},true),0xe7c587,.061);
  const skyGain={value:1};
  if(photos['01'])for(const pane of [west,lower,glazing,folded,recess]){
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
        float reflectance=.038+.37*pow(max(0.,1.-abs(dot(v,normal))),3.);
        outgoingLight+=reflectedPhoto*reflectance*skyGain*vec3(.69,.93,1.06);
        #include <opaque_fragment>`);
    }
  }
  const dark=mat('MBS | mullions',0x263439,{roughness:.32,metalness:.54},false,false);
  const trim=mat('MBS | satin aluminium',0xa6b3b6,{roughness:.32,metalness:.6},false,false);
  const fins=mat('MBS | frameless glass fins',0x365462,{transparent:true,opacity:.42,depthWrite:false,roughness:.12,metalness:.48},false,false);
  fins.material.forceSinglePass=true;
  const ceramic=light(mat('MBS | balcony parapets',0xd2cec5,{roughness:.64}),0xa0b9cf,.054);
  const planter=mat('MBS | planted balcony edges',0xffffff,{map:photos['54'],roughness:.86},false,false);
  const balcony=mat('MBS | recessed balcony doors',0xffffff,{map:photos['54'],roughness:.34},true);
  const bedding=resources['fern_02_diff_1k.jpg']?.clone();
  if(bedding){bedding.colorSpace=T.SRGBColorSpace;bedding.needsUpdate=true}
  const foliage=bedding?mat('MBS | balcony foliage',0x6d8842,{map:bedding,
    alphaMap:resources['fern_02_alpha_1k.jpg'],alphaTest:.37,metalness:0,roughness:.96},false,false):null;
  const upperDoors=mat('MBS | silver balcony glazing',0xffffff,{map:photos['55'],roughness:.28,metalness:.21},true);
  // At night keep the photographed dark and bright rooms behind the
  // physical balcony rails. The trees in 58 obscure most of the east
  // elevation, so only use clear strips, with their separate perspective.
  if(photos['58']){
    const lamps=photos['58'].clone();
    lamps.channel=1;lamps.anisotropy=8;lamps.needsUpdate=true;
    balcony.material.emissiveMap=lamps;
    upperDoors.material.emissiveMap=lamps;
    light(upperDoors,0xffeddb,1.04);
    light(balcony,0xffeddb,1.04)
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
  const atrium=light(mat('MBS | atrium glazing',0x244348,{roughness:.2,metalness:.44,envMapIntensity:.28},true),0xffcb90,.12);
  const lantern=light(mat('MBS | pavilion lights',0xfff2cb,{},false,false),0xffdb99,1.86);
  const lowerCrown=mat('MBS | clerestory',0xffffff,{map:frontMap,roughness:.26});
  const maps=[];
  let seed=349;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

  const band=mat('MBS | 350 mm spandrels',0x243744,{roughness:.36,metalness:.38},false,false);
  const slots=mat('MBS | recessed plant intakes',0x10191f,{metalness:.28},false,false);
  const rails=mat('MBS | terrace guard glass',0x588593,{transparent:true,opacity:.32,roughness:.21,metalness:.3,depthWrite:false},false,false);
  rails.material.forceSinglePass=true;
  const railCap=mat('MBS | balcony caps',0xa1aaac,{metalness:.56,roughness:.25},false,false);
  const bearing=mat('MBS | inclined circular supports',0xb7b5a9,{roughness:.53});
  const slab=mat('MBS | atrium returns',0x948e81,{roughness:.68});
  const blades=mat('MBS | wind screen',0x7b8c8f,{roughness:.4,metalness:.55},false,false);
  const U=(x,y)=>[x/1280,1-y/853];
  const pane55=(x,y)=>[x/1280,1-y/850];
  const sample55=(x,y,w,h)=>[pane55(x,y+h),pane55(x+w,y+h),pane55(x+w,y),pane55(x,y)];

  for(const [j,[am,pm]] of controls.entries()){
    const {p,rear}=tower(j);
    maps.push({p,rear});
    const skin=light(mat('MBS | tower '+(j+1)+' end walls',0xffffff,{map:photos['55'],roughness:.72,metalness:.05},true),
      [0xf6a36e,0x925de3,0x608aff][j],.19);
    const westBody=mat('MBS '+(j+1)+' west leg',0x384854,{},true);
    const eastBody=mat('MBS '+(j+1)+' curved east leg',0x384854,{},true);
    for(const [body,d] of [[westBody,0],[eastBody,rear(0)-13]])
      quad(body,p(0,d,0),p(1,d,0),p(1,d+13,0),p(0,d+13,0));
    const lowerUV=(s,h)=>{
      const v=1-h/levels[15];
      const x=lerp(lerp(620,1041,s),lerp(614,1109,s),v);
      const y=lerp(lerp(1070,917,s),lerp(1249,1311,s),v);
      return [x/1280,1-y/1707]
    };
    for(let row=0;row<55;row++){
      const y=levels[row],t=levels[row+1];
      // Glass units have an independent pitch. The twelve sunshade lines
      // radiate out as the façade widens. Their edges are left unframed.
      for(let col=0;col<11;col++){
        const l=col/11,r=(col+1)/11,us=[[l,y],[r,y],[r,t],[l,t]];
        const corners=us.map(([u,h])=>p(u,0,h));
        const shade=(.82+.14*random())*(row>52?.86:1)*(1+.21*clamp((70-y)/20,0,1));
        if(row>=15){
          quad(west,...corners,shade,us.map(([u,h])=>uvAt(am,u,h,false,photos.MBS)),
             us.map(([u,h])=>uvAt(pm,u,h,true,photos.MBSnight)));
        }else if(baseMap){
          quad(lower,...corners,.22+.088*row/15,us.map(([s,h])=>lowerUV(s,h)),
            us.map(([s,h])=>uvAt(pm,1-s,h+53,true,photos.MBSnight)));
        }else quad(glazing,...corners);
      }
      if(row>=5)for(let i=0;i<=11;i++){
        const u=i/11,a=p(u,-.07,y),b=p(u,-projection(y),y);
        const c=p(u,-projection(t),t),d=p(u,-.07,t);
        quad(fins,a,b,c,d);
        beam(dark,a,b,.068);beam(dark,a,d,.056);
        if(row===54)beam(dark,d,c,.068);
        quad(trim,b,b.clone().addScaledVector(a.clone().sub(b),.029),c.clone().addScaledVector(d.clone().sub(c),.029),c,.75)
      }
      const line=(u,v)=>quad(dark,p(u,-.041,y),p(u+.00096,-.041,y),p(v+.00096,-.041,t),p(v,-.041,t));
      const n=Math.floor((width(y)*.5-.07)/1.56);
      for(let k=-n;k<=n;k++)line(.5+k*1.56/width(y),.5+k*1.56/width(t));
      for(const u of [0,.99904])line(u,u);
      if(row!==23)quad(band,p(0,-.021,y),p(1,-.021,y),p(1,-.021,y+.35),p(0,-.021,y+.35),.8);
      quad(dark,p(0,-.064,y),p(1,-.064,y),p(1,-.064,y+.083),p(0,-.064,y+.083));

      const end=(u,h)=>p(u,13,h),inside=(u,h)=>p(u,rear(h)-13,h);
      quad(westBody,end(0,y),end(0,t),end(1,t),end(1,y));
      quad(eastBody,inside(0,y),inside(1,y),inside(1,t),inside(0,t));
      for(const u of [0,1]){
        const shade=(1.31+.048*random())*(.65+.35*Math.min(1,y/33))*(1-.21*Math.max(0,(y-160)/24));
        const inset=u===0?.016:-.016;
        for(const start of [h=>0,h=>rear(h)-13]){
          const wall=(v,d,h)=>p(u+v,start(h)+d,h);
          quad(skin,wall(0,0,y),wall(0,13,y),wall(0,13,t),wall(0,0,t),shade,sample55(699,383+(row%4)*14,12,10));
          const v=-inset*.026;
          quad(slab,wall(v,0,y),wall(v,13,y),wall(v,13,y+.046),wall(v,0,y+.046),.43);
          const d=start(y)===0?13:0;
          quad(skin,wall(0,d,y),wall(inset,d,y),wall(inset,d,t),wall(0,d,t),shade*.41,sample55(699,410,12,10))
        }
        // Set back the splayed vertical glass ribbon behind both end walls.
        const slot=(s,h)=>p(u+inset,lerp(13,rear(h)-13,s),h);
        const tile=sample55(738,368+(row%8)*16,14,15);
        quad(recess,slot(0,y),slot(1,y),slot(1,t),slot(0,t),1.28,tile);
        beam(dark,slot(0,y),slot(1,y),.082);
        const count=Math.ceil((rear(y)-26)/1.64);
        for(let k=1;k<count;k++)beam(dark,slot(k/count,y),slot(k/count,t),.046)
      }
      // Horizontal balcony returns step back from the curve. Transparent
      // guards sit above planters, with a separate sill and recessed doors.
      const y1=y+.43,depth=2.06;
      const back=(s,d,h)=>p(1-s,rear(h)-d,h);
      const f=(s,h)=>back(s,0,h);
      quad(ceramic,f(0,y),f(1,y),f(1,y1),f(0,y1),.83);
      quad(ceramic,f(0,y),back(0,depth,y),back(1,depth,y),f(1,y),.23);
      quad(ceramic,f(0,y1),back(0,depth,y1),back(1,depth,y1),f(1,y1),.57);
      const bays=j===2?14:12;
      const rail=(s,h)=>back(s,.11,h);
      quad(rails,rail(0,y1),rail(1,y1),rail(1,y+1.17),rail(0,y+1.17));
      beam(railCap,rail(0,y+1.17),rail(1,y+1.17),.036);
      for(let k=0;k<bays;k++){
        const a=k/bays,b=(k+1)/bays,w=.225/width(y);
        const hue=.92+1.13*random(),uv=random()<.5?
         [U(98,575),U(181,575),U(179,546),U(95,546)]:
         [U(188,571),U(254,569),U(250,546),U(185,546)];
        const door=(s,h)=>back(s,depth,h);
        const bright=photos['55']&&row>=50;
        const sample=bright?sample55(1001,299,15,7):uv;
        quad(bright?upperDoors:balcony,door(a,y1),door(b,y1),door(b,t),door(a,t),bright?.48*hue:hue,sample,
          [lampUV(j,row,a,0),lampUV(j,row,b,0),lampUV(j,row,b,1),lampUV(j,row,a,1)]);
        for(const v of [.23,.51,.79]){
          const s=lerp(a,b,v);
          quad(trim,back(s,2,y1),back(s+.00091,2,y1),back(s+.00091,2,t),back(s,2,t),.69)
        }
        const full=row<50||j===2||k%2===0;
        if(full){
          quad(ceramic,f(a,y1),f(a+w,y1),f(a+w,t),f(a,t),.72);
          for(const s of [a,a+w])quad(ceramic,f(s,y1),door(s,y1),door(s,t),f(s,t),.39);
        }
        quad(trim,rail(a,y1),rail(a+.0008,y1),rail(a+.0008,y+1.17),rail(a,y+1.17));
        const offset=Math.floor(random()*78),bush=.18+.31*random(),height=y1+bush;
        const tint=Math.min(2.28,hue*1.3);
        const patch=[U(96+offset,591),U(169+offset,589),U(167+offset,572),U(94+offset,573)];
        quad(planter,f(a+w,y1),f(b,y1),f(b,height),f(a+w,height),tint,patch);
        quad(planter,f(a+w,height),f(b,height),back(b,.41,height),back(a+w,.41,height),tint,patch);
        // Use cutout leaf clusters to break the straight planter silhouette.
        // Keep placement repeatable even when testing without the scan cache.
        const start=lerp(a+w,b,random()*.45),stop=lerp(start,b,.45+.55*random());
        const rise=.24+.32*random();
        if(foliage&&row<50)quad(foliage,back(start,.14,height-.11),back(stop,.14,height-.11),
          back(stop,-.09,height+rise),back(start,-.09,height+rise*.86),.92,
          [[.03,.19],[.98,.19],[.98,.94],[.03,.94]]);
      }
      quad(ceramic,f(1-.003,y1),f(1,y1),f(1,t),f(1-.003,t),.7)
    }
    // Paired dark louvre strips at the plant floor. Locations read from
    // 02 on each tower independently, left to right in the west view.
    const vents=[
      [[.03,.2],[.42,.50],[.6,.86],[.91,.94]],
      [[.03,.24],[.41,.49],[.60,.91]],
      [[.055,.12],[.44,.475],[.56,.595],[.65,.685],[.75,.8],[.89,.945]]
    ][j];
    for(const [a,b] of vents)for(const h of [levels[23]-1.14,levels[23]+.17]){
      quad(slots,p(a,-.095,h),p(b,-.095,h),p(b,-.095,h+.97),p(a,-.095,h+.97));
      for(let i=0;i<6;i++){
        const y=h+.166*i;
        quad(trim,p(a,-.179,y),p(b,-.179,y),p(b,-.1,y+.055),p(a,-.1,y+.055),.23)
      }
    }

    // Roof pavilion, lift core and bearing frames. The central fork meets
    // two outer raking tubes. Seat each end inside the actual faceted skin.
    const D=rear(H);
    cuboid(ceramic,p,0,1,0,D,H,H+.24,.67);
    cuboid(glazing,p,.053,.947,1.45,D-1.45,H+.24,H+3.24);
    for(let k=0;k<=36;k++)for(const d of [1.39,D-1.39]){
      const u=.053+.894*k/36;beam(trim,p(u,d,H+.24),p(u,d,H+3.24),.051)
    }
    cuboid(trim,p,.048,.952,1.27,D-1.27,H+3.24,H+3.51,.47);
    const half=(j===2?54.6:56)/2;
    for(const s of [-half,0,half]){
      const at=(d,h)=>p(.5-s/width(H),d,h);
      for(const [foot,head] of [[8,4],[8,13.15],[20,14.85],[20,24]]){
        const top=at(head,0),h=soffitHeight(top.x,top.z);
        if(h===null)throw Error('Outside SkyPark at tower '+(j+1));
        const root=at(foot,H+.22);
        top.y=h+.38;
        beam(bearing,root,top,.54,.96,12);
        beam(trim,root,root.clone().lerp(top,.085),.67,.66,12);
        beam(trim,top.clone().lerp(root,.085),top,.64,.59,12)
      }
    }
    cuboid(glazing,p,.397,.603,7,21,H+3.2,185.1);
    for(const d of [6.94,21.06])for(let i=0;i<=7;i++){
      const u=.397+i*.206/7;
      beam(dark,p(u,d,H+3.3),p(u,d,184.9),.12)
    }
    quad(recess,p(.053,D-1.35,H+.24),p(.947,D-1.35,H+.24),p(.947,D-1.35,H+3.24),p(.053,D-1.35,H+3.24),1.49,
      [pane55(991,285),pane55(1267,253),pane55(1267,239),pane55(991,275)]);
    const [x1,z1,x2,z2]=[[1279,157,1560,147],[798,172,1068,164],[326,181,588,174]][j];
    const uv=(x,y)=>photos.MBS?[x/1692,1-y/948]:[(3200+x*2.5)/10690,1-(700+y*2.5)/3917];
    quad(lowerCrown,p(.053,1.35,H+.24),p(.947,1.35,H+.24),p(.947,1.35,H+3.24),p(.053,1.35,H+3.24),1.18,
      [uv(x1,z1+13),uv(x2,z2+13),uv(x2,z2),uv(x1,z1)]);
  }
  // Arup figs 4 and 6. Vertical west walls, five inclined folds on
  // the east and a sloped, glazed roof with projecting steel transoms.
  for(let j=0;j<2;j++){
    const a=maps[j],b=maps[j+1],[lo,hi]=j===0?[47,37.5]:[36,27];
    const point=(u,back,t)=>{
      const y=lerp(lo,hi,u)*t;
      const edge=(o,k)=>o.p(k,back?o.rear(y)-11.8:8,y);
      const q=edge(a,0).lerp(edge(b,1),u);
      if(back)q.addScaledVector(V(.921,0,.39),2.38*(1-Math.abs((u*10)%2-1)));
      return q;
    };
    for(let i=0;i<10;i++){
      const u=i/10,v=(i+1)/10;
      for(const side of [false,true]){
        const p=(x,y)=>point(x,side,y);
        const n=j===0?27:21;
        for(let k=0;k<n;k++){
          const m=k/n,t=(k+1)/n;
          const shade=(.9+.19*random())*(i%2?.79:1);
          if(side&&photos['49']){
            // Exclude the bridge, foliage and roof. Project only the clear
            // central strips onto the five separate folds in each wall.
            const tex=(s,h)=>j===0?[(390+90*s)/1280,1-(lerp(504,515,s)+(1-h)*43)/719]:
              [(653+83*s)/1280,1-(lerp(564,561,s)+(1-h)*38)/719];
            quad(folded,p(u,m),p(v,m),p(v,t),p(u,t),1.38*shade,[tex(u,m),tex(v,m),tex(v,t),tex(u,t)])
          }else quad(atrium,p(u,m),p(v,m),p(v,t),p(u,t),shade);
          beam(k%4===0?trim:dark,p(u,m),p(v,m),k%4===0?.115:.065);
          if(!side){
            const screen=(s,h)=>p(s,h).add(V(-.48,0,-.18));
            const h=m+.54/n;
            quad(blades,screen(u,m),screen(v,m),screen(v,h),screen(u,h),.6+.39*random())
          }
        }
        beam(trim,p(u,0),p(u,1),.165);
        for(const s of [.25,.5,.75])beam(dark,p(lerp(u,v,s),0),p(lerp(u,v,s),1),.048);
        beam(ceramic,p(u,1),p(v,1),.38)
      }
      const ridge=(x,t)=>point(x,false,1).lerp(point(x,true,1),t);
      quad(atrium,ridge(u,0),ridge(v,0),ridge(v,1),ridge(u,1),1);
      beam(trim,ridge(u,0),ridge(u,1),.17);
      for(let k=1;k<8;k++)beam(trim,ridge(u,k/8),ridge(v,k/8),.073);
    }
  }
  skyPark(batch,photos,{light,ceramic,lantern,glazing,dark,trim,random,nightMap,resources});
  approach(batch,{glazing,dark,trim,ceramic,lantern,foliage:options.denseBeds?null:foliage,resources,photos});
  batch.commit();
  const update=(day,night)=>{
    for(const [m,power] of dusk)m.emissiveIntensity=night*power;
    skyGain.value=.028+.972*day;
    west.material.color.setScalar(.082+.918*day);
    lower.material.color.setScalar(.1+.9*day)
  };
  update(1,0);return update
}

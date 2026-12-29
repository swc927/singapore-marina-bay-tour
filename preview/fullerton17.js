// Merlion Park, the mouth of the Singapore River and the Fullerton frontage.
// © OpenStreetMap contributors, ODbL 1.0. Measurements and inferences in FULLERTON17.md.
import * as T from 'three';
import site from '../models/site.json' with {type:'json'};
import paths from './landscape.json' with {type:'json'};

const Y=2.68,PI=Math.PI,TAU=2*PI;
const vec=(x,y,z)=>new T.Vector3(x,y,z);
const at=([x,z],y=Y)=>vec(x,y,z);
const point=(u,s)=>[-611.72+.99431*u+.10655*s,-307.75-.10655*u+.99431*s];
const q=(u,s,y=Y)=>at(point(u,s),y);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const delta=(a,x,y,z)=>a.clone().add(vec(x,y,z));
const lift=(a,y)=>delta(a,0,y,0);
const flat=(a,y)=>a.clone().setY(y);
const top=[point(-3.27,-19.78),point(-3.27,15.54),point(8.24,26.98)];
const north=[-617.28,-331.87],south=[-613.02,-256.83];
const platform=[north,[-592.86,-340.56],[-575.64,-324.95],[-583.38,-317.24],[-598.94,-330.93],[-609.12,-327.92],top[0]];
const park=[[-654.62,-318.59],[-623.41,-329.69],[-620.48,-330.73],north,...top,south,[-617.13,-257.51],[-616.08,-261.32],[-618.03,-261.69],[-627.51,-267.04],[-642.87,-281.21],[-662.71,-281.25]];

// Both original map outlines include the pier as dry land. Remove the filled
// portion in memory before meshing the landscape, leaving open water below
// the suspended deck. The corresponding pedestrian line ends at its throat.
export function prepareFullerton(){
  for(const ring of [...site.land.map(p=>p[0]),...site.parks]){
    const i=ring.findIndex(([x,n])=>x===-617.28&&n===331.87);
    if(i<0||ring[(i+1)%ring.length][0]!==-592.86)continue;
    const rotated=[...ring.slice(i),...ring.slice(0,i)];
    const end=rotated.findIndex(([x,n])=>x===south[0]&&n===-south[1]);
    if(end!==8)throw new Error('Merlion Park outline changed. Recheck pier footprint.');
    ring.splice(0,ring.length,rotated[0],...top.map(([x,z])=>[x,-z]),...rotated.slice(end));
  }
  const deck=paths.walks.find(p=>p[0]===50&&p[3][0][0]===-654.3);
  if(deck)deck[3].splice(2);
  for(let i=paths.roads.length-1;i>=0;i--)if([35037536,35037538,763010995].includes(paths.roads[i][0]))paths.roads.splice(i,1);
}

export function installFullerton(scene,resources={},photos={}){
  const walkable=new T.Group();walkable.name='Merlion Park | walkable';scene.add(walkable);
  const detail=new T.Group();detail.name='Fullerton | frontage and promenade';scene.add(detail);
  const batches=[];
  function batch(name,options={},floor=false){
    const m=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.7,...options});
    const b={name,m,floor,pos:[],uv:[],ix:[]};batches.push(b);return b
  }
  const tint=(n,c,o={})=>batch(n,{color:c,...o});
  const paving=resources['grey_tiles_diff_1k.jpg']?.clone();
  if(paving){
    paving.wrapS=paving.wrapT=T.RepeatWrapping;paving.colorSpace=T.SRGBColorSpace;
    paving.repeat.set(1,1);paving.anisotropy=4;paving.needsUpdate=true
  }
  const ground=batch('Promenade slabs',{color:paving?0xc1c1bc:0xaaa89d,map:paving||null},true);
  const post=batch('Pier guardrails and plinth',{color:0xbebfbd,metalness:.5,roughness:.3},'obstacle');
  const stone=tint('Grey granite',0x8b8986),dark=tint('Joint shadow',0x343c40);
  const concrete=tint('Bridge fascia',0xb9b8ad);
  const silver=tint('Brushed steel',0xd6dbd7,{metalness:.54,roughness:.31});
  const ornate=tint('Limestone',0xaeaaa1),trim=tint('Cornice trim',0xd5d1c4);
  const roof=tint('Clay roof',0x83372a),zinc=tint('Roof aluminium',0x9da3a3,{metalness:.35});
  const bayglass=tint('Retail glass',0x284558,{metalness:.62,roughness:.145});
  const glazing=tint('Hotel glazing',0x31404a,{metalness:.55,roughness:.22});
  bayglass.m.userData.mirrorGlass='1.0';
  glazing.m.userData.mirrorGlass='1.0';
  const golden=tint('Lamp glass',0xffe7b5,{emissive:0xffce81,emissiveIntensity:0});
  const rooms=tint('Window lamps',0x43505a,{emissive:0xffbb60,emissiveIntensity:0});
  const signMaterials=[];
  const hotelPhoto=photos['27']?batch('Cavenagh side | photograph 27',{
    color:0x989ca0,map:photos['27'],roughness:.62,emissiveMap:photos['27'],emissive:0xffeed2,emissiveIntensity:0}):null;
  const vertex=(b,p,u,v)=>{b.pos.push(p.x,p.y,p.z);b.uv.push(u,v);return b.pos.length/3-1};
  function quad(b,a,c,d,e,uv){
    const j=b.pos.length/3;
    for(const [k,p] of [a,c,d,e].entries()){
      const u=uv?uv[k][0]:p.x/2.1,v=uv?uv[k][1]:p.z/2.1;
      vertex(b,p,u,v)
    }
    b.ix.push(j,j+1,j+2,j,j+2,j+3)
  }
  function flatPoly(b,loop,y){
    const j=b.pos.length/3;
    const pts=loop.map(([x,z])=>new T.Vector2(x,-z));
    for(const [x,z] of loop)vertex(b,vec(x,y,z),x/2.1,z/2.1);
    for(const f of T.ShapeUtils.triangulateShape(pts,[]))b.ix.push(j+f[0],j+f[1],j+f[2]);
  }
  function wall(b,a,c,h0,h1){
    quad(b,flat(a,h0),flat(c,h0),flat(c,h1),flat(a,h1))
  }
  // Rectangular sections keep the cap parallel with the walking surface.
  function beam(b,a,c,width,height=width){
    const d=c.clone().sub(a).normalize();
    const n=vec(-d.z,0,d.x);
    if(n.lengthSq()<1e-6)n.set(1,0,0);else n.normalize();
    const v=n.clone().cross(d).normalize().multiplyScalar(height/2);n.multiplyScalar(width/2);
    const ends=[a,c].map(p=>[p.clone().sub(n).sub(v),p.clone().add(n).sub(v),p.clone().add(n).add(v),p.clone().sub(n).add(v)]);
    for(let k=0;k<4;k++)quad(b,ends[0][k],ends[1][k],ends[1][(k+1)%4],ends[0][(k+1)%4]);
    quad(b,...ends[0]);quad(b,...ends[1].reverse())
  }
  function shaft(b,p,r,h,segments=12,s=1){
    let a=delta(p,r,0,0);
    for(let i=1;i<=segments;i++){
      const rad=i*TAU/segments,c=delta(p,r*Math.cos(rad),0,r*Math.sin(rad));
      quad(b,a,c,mix(lift(p,h),lift(c,h),s),mix(lift(p,h),lift(a,h),s));a=c
    }
  }
  function rail(a,c,fine=true){
    const count=Math.ceil(a.distanceTo(c)/1.85);
    for(let i=0;i<=count;i++){
      const p=mix(a,c,i/count);
      beam(silver,p,lift(p,1.036),.069);
      beam(dark,p,lift(p,.062),.141)
    }
    for(const h of (fine?[.18,.39,.60,.81]:[.31,.61]))beam(silver,lift(a,h),lift(c,h),.03);
    beam(post,lift(a,1.055),lift(c,1.055),.095,.081)
  }
  function lamp(p){
    const h=4.05;
    shaft(dark,p,.068,h,9,.67);
    shaft(dark,p,.139,.34);
    shaft(golden,lift(p,h-.14),.21,.15,12,1.54);
    shaft(silver,lift(p,h+.01),.43,.092,12,.4)
  }
  const pier=platform.map(p=>at(p));
  flatPoly(ground,platform,Y);
  flatPoly(ground,park,Y);
  for(let i=0;i<pier.length-1;i++){
    const a=pier[i],c=pier[i+1];
    wall(stone,a,c,2.08,Y);wall(dark,a,c,2.03,2.13);
    beam(concrete,lift(a,-.094),lift(c,-.094),.16,.18);
    if(i<5)rail(a,c);
    const n=Math.ceil(a.distanceTo(c)/6.5);
    for(let j=0;j<n;j++)shaft(stone,flat(mix(a,c,(j+.5)/n),-.24),.36,2.37)
  }
  // Side edges and fourteen shallow steps, folding around the south landing.
  // The datum of the existing promenade remains unchanged outside the park.
  const count=14,rise=1.8/count;
  for(let i=0;i<count;i++){
    const edge=r=>[q(4.73-r,-19.78),q(4.73-r,12.22+.415*r),q(12.64-.55*r,20.07+.864*r)];
    const a=edge(i*8/count),c=edge((i+1)*8/count),h=.88+rise*i;
    for(const j of [0,1]){
      const u=flat(a[j],h),w=flat(a[j+1],h);
      quad(ground,u,w,flat(c[j+1],h),flat(c[j],h));
      wall(stone,u,w,i?h-rise:-.1,h);
      beam(dark,lift(u,-.015),lift(w,-.015),.018,.019);
      beam(concrete,lift(u,-.048),lift(w,-.048),.038,.034);
      const n=Math.round(u.distanceTo(w)/2.16);
      for(let k=1;k<n;k++)beam(stone,lift(mix(u,w,k/n),.001),flat(mix(c[j],c[j+1],k/n),h+.001),.014,.004)
    }
    wall(stone,a[2],c[2],0,h);
    wall(stone,a[0],c[0],0,h)
  }
  wall(stone,at(top[0]),at(top[1]),Y-rise,Y);wall(stone,at(top[1]),at(top[2]),Y-rise,Y);
  for(const i of [0,1,2,6,7,8,9,10,11,12,13])wall(stone,at(park[i]),at(park[(i+1)%park.length]),1.43,Y);
  rail(at(top[2]),at(south));
  rail(at(park[0]),at(park[1]));
  for(let i=0;i<8;i++){
    const a=at(park[11]),b=at(park[12]);
    const x=vec(0,0,.48*(i+1));
    quad(ground,a.clone().add(x).setY(Y-i*.1375),b.clone().add(x).setY(Y-i*.1375),
      b.clone().addScaledVector(x,i/(i+1)).setY(Y-i*.1375),a.clone().addScaledVector(x,i/(i+1)).setY(Y-i*.1375));
  }
  // Stone oval around the blue waves. An open bay side keeps the water jet clear.
  function rim(a,h,k=1){return q(Math.cos(a)*4.1*k,Math.sin(a)*2.84*k,h)}
  for(let i=0;i<64;i++){
    const a=i*TAU/64,c=(i+1)*TAU/64;
    wall(stone,rim(a,0,1.01),rim(c,0,1.01),-.15,2.81);
    wall(post,rim(a,0,1.007),rim(c,0,1.007),.04,2.80);
    for(const h of [.4,.87,1.34,1.81,2.28,2.73])beam(dark,rim(a,h,1.011),rim(c,h,1.011),.015);
    if(i%2===0)beam(dark,rim(a,.4,1.011),rim(a,2.77,1.011),.011);
    beam(trim,rim(a,2.79,1.018),rim(c,2.79,1.018),.226,.118);
    if(i>=24&&i<40){
      if(i%4===0)beam(silver,rim(a,2.82,1.02),rim(a,3.45,1.02),.04);
      for(const h of [3.15,3.45])beam(silver,rim(a,h,1.02),rim(c,h,1.02),.042)
    }
  }
  flatPoly(post,Array.from({length:64},(_,i)=>point(4.1*Math.cos(i*TAU/64),2.84*Math.sin(i*TAU/64))),2.85);
  for(const p of [[-620,-318],[-619,-298],[-630,-285],[-635,-311],[-594,-338],[-599,-331.75]])lamp(at(p));
  // Centreline from way 315739150, completed at the northern landing by
  // the two curb lines of bridge 1160850805. Two slender piers carry it.
  const path=new T.CatmullRomCurve3([[-620.48,-330.73],[-626.41,-350.16],[-629.37,-370.3],[-631.16,-396.39],
    [-630.56,-419.22],[-628.73,-437.38],[-624.96,-456.59],[-613.69,-489.19],
    [-596.1,-520.6],[-582.55,-539.2],[-579.1,-543.5]].map(p=>at(p)));
  const cross=(s,u)=>{
    const p=path.getPointAt(s),d=path.getTangentAt(s);
    return vec(p.x-u*d.z,Y+(1.59-Y)*s+4.77*Math.sin(s*PI),p.z+u*d.x)
  };
  for(let i=0;i<48;i++){
    const u=i/48,w=(i+1)/48;
    const a=cross(u,-3),b=cross(u,3),c=cross(w,-3),d=cross(w,3);
    quad(ground,a,b,d,c);
    const depth=x=>.53+1.15*Math.pow(Math.max(0,1-Math.min(Math.abs(x-.333),Math.abs(x-.667))*8),2);
    for(const [r,s] of [[a,c],[b,d]]){
      rail(r,s,false);
      quad(concrete,r,s,lift(s,-depth(w)),lift(r,-depth(u)));
      beam(golden,lift(r,-.2),lift(s,-.2),.038);
    }
    quad(concrete,lift(a,-depth(u)),lift(b,-depth(u)),lift(d,-depth(w)),lift(c,-depth(w)));
    if(i===16||i===32){
      const p=cross(u,0);
      shaft(concrete,flat(p,-.2),.89,p.y-1.45,14,1.44)
    }
  }

  // Esplanade Bridge. Keep the deck off the reservoir plane and give its
  // underside seven shallow arches. All driving surfaces are visual only.
  const asphalt=tint('Esplanade Drive',0x494e50);
  function roadPoint(t,x){
    return vec(-683.65+t*51.6+x*.983,1.605+5.48*Math.sin(PI*t),-296.61-t*268.3+x*.189)
  }
  for(let i=0;i<56;i++){
    const t=i/56,u=(i+1)/56;
    const p=x=>roadPoint(t,x),r=x=>roadPoint(u,x);
    quad(asphalt,p(-16),p(16),r(16),r(-16));
    beam(stone,p(0),r(0),.65,.66);
    for(let k=-3;k<=3;k++)if(k)beam(trim,lift(p(k*3.91),.015),lift(mix(p(k*3.91),r(k*3.91),.58),.015),.11,.04);
    for(const side of [-1,1]){
      const a=p(20*side),b=r(20*side);
      quad(concrete,lift(a,.14),lift(b,.14),lift(r(16*side),.14),lift(p(16*side),.14));
      const depth=f=>.85+1.44*Math.pow(Math.sin(7*PI*f-PI/2),4);
      quad(concrete,lift(a,.14),lift(b,.14),lift(b,-depth(u)),lift(a,-depth(t)));
      beam(roof,lift(a,.42),lift(b,.42),.18,.96);beam(silver,lift(a,.97),lift(b,.97),.098);
      if(i%5===0){
        const mast=p(15.1*side);shaft(dark,mast,.1,7.6,7,.6);
        beam(silver,lift(mast,7.5),lift(p(side*13),7.94),.12);
        beam(golden,lift(p(side*13),7.89),lift(p(side*12.1),7.89),.23,.11);
      }
    }
    if(i%8===0&&i>0)beam(concrete,flat(p(-17),(p(0).y-2.1)/2),flat(p(17),(p(0).y-2.1)/2),2.3,p(0).y-2.03)
  }

  function sign(text,a,c,h){
    if(typeof document==='undefined')return;
    const el=document.createElement('canvas');el.width=1024;el.height=112;
    const ctx=el.getContext('2d');if(!ctx)return;
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 79px Georgia,serif';
    ctx.fillStyle='#ffe5a8';ctx.fillText(text,512,58,1004);
    const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const b=batch(text,{map,alphaTest:.29,emissiveMap:map,emissive:0xffdda6,emissiveIntensity:0});
    signMaterials.push(b.m);quad(b,a,c,lift(c,h),lift(a,h),[[0,0],[1,0],[1,1],[0,1]])
  }
  function facade(way,callback){
    const outline=site.buildings.find(b=>b[0]===way)[3].map(([x,n])=>vec(x,0,-n));
    for(let i=0;i<outline.length;i++){
      const a=outline[i],b=outline[(i+1)%outline.length],length=a.distanceTo(b);
      const n=vec(b.z-a.z,0,a.x-b.x).normalize();
      const v=(u,y,d)=>mix(a,b,u).addScaledVector(n,d).setY(y);
      callback(v,length,i);
    }
  }
  // The hotel is already a closed mapped solid. Relief projects only
  // outward from that skin. Window repetitions are estimates from 27/31.
  facade(46595395,(v,L,i)=>{
    if(L<2.5)return;
    wall(ornate,v(0,0,.26),v(1,0,.26),1.5,26.5);
    for(const [y,w,h] of [[4.83,.93,.54],[5.40,.8,.14],[16.03,.93,.47],[16.49,1.08,.21],[17.6,1.58,.76],[18.04,1.76,.15],[19.97,1.09,.18],[24,.79,.28],[26.51,.85,.42]])
      beam(trim,v(0,y,w*.5),v(1,y,w*.5),w,h);
    const count=Math.max(1,Math.round(L/5.16));
    for(let j=0;j<count;j++){
      const a=j/count,c=(j+1)/count,m=(a+c)/2;
      if(L>=7){
        const base=v(a,5.45,.81);
        shaft(ornate,base,.52,10.5,12,.84);
        for(const y of [5.46,15.65])beam(trim,v(a-.646/L,y,.79),v(a+.646/L,y,.79),1.3,.5);
        shaft(trim,lift(base,9.79),.54,.25,12,1.14);
      }
      const span=.26/count;
      for(const [y,h] of [[2.02,2.48],[6.06,3.68],[11.11,3.57],[18.21,1.36],[24.25,1.47]]){
        const p=v(m-span,y,.32),r=v(m+span,y,.32);
        if(hotelPhoto&&y===11.11){
          quad(hotelPhoto,p,r,lift(r,h),lift(p,h),[[.598,.415],[.611,.415],[.611,.452],[.598,.452]]);
        }else wall((i+j)%3===0?rooms:glazing,p,r,y,y+h);
        beam(trim,lift(p,h+.05),lift(r,h+.05),.34,.19);
        beam(trim,p,r,.44,.18);
        beam(trim,v(m,y,.41),v(m,y+h,.41),.092);
        beam(trim,v(m-span,y+h*.71,.4),v(m+span,y+h*.71,.4),.08);
      }
      if(L>6){
        beam(golden,v(m-span,15.75,.55),v(m+span,15.75,.55),.12);
        quad(roof,v(a,20.11,1.18),v(c,20.11,1.18),v(c,23.64,.26),v(a,23.64,.26));
        wall(glazing,v(m-span*.7,0,1.13),v(m+span*.7,0,1.13),20.58,21.84);
        beam(trim,v(m-span*.76,21.89,1.07),v(m+span*.76,21.89,1.07),.19);
      }
    }
    if(i===14||i===15||i===16||i===17)
      wall(trim,v(0,0,.21),v(1,0,.21),26.4,28.5)
  });
  sign('THE FULLERTON HOTEL',vec(-730.3,26.95,-241.2),vec(-730.3,26.95,-255.8),1.39);

  facade(46595394,(v,L,i)=>{
    if(L<.45)return;
    const a=v(0,0,.26),c=v(1,0,.26);
    wall(bayglass,a,c,1.52,13.66);
    const count=Math.ceil(L/2.9);
    for(let j=0;j<count;j++){
      const f=j/count;
      beam(zinc,v(f,1.56,.36),v(f,13.7,.36),.091);
      if(j%2===0){
        beam(ornate,v(f,1.52,1.44),v(f,6.8,1.44),.26);
        wall(rooms,v(f+.03/count,0,.29),v(f+.97/count,0,.29),2.12,5.20)
      }
    }
    for(const y of [2.03,5.25,7.12,9.05,11.12,13.58])beam(zinc,v(0,y,.36),v(1,y,.36),.16);
    beam(zinc,v(0,6.61,.96),v(1,6.61,.96),1.96,.32);
    beam(golden,v(0,6.42,1.75),v(1,6.42,1.75),.094);
    beam(silver,v(0,13.63,.73),v(1,13.63,.73),1.48,.39)
  });
  // Shallow barrel profiles above the two wings of One Fullerton.
  const span=(u,w)=>vec(-646.6-u*.342+.9397*w,13.79+3.8*(1-(w/15.7)**2),-278.4+u*.9397+.342*w);
  for(const [l,r] of [[-1.45,59.4],[74,169]]){
    for(let k=0;k<24;k++){
      const w=-15.7+k*31.4/24,x=w+31.4/24;
      const a=span(l,w),c=span(l,x),d=span(r,x),e=span(r,w);
      quad(zinc,a,c,d,e);
      for(const [f,g] of [[a,c],[d,e]]){
        quad(bayglass,flat(f,13.52),flat(g,13.52),g,f);
        beam(silver,f,g,.43,.48)
      }
      beam(concrete,a,e,.065,.06)
    }
  }
  sign('ONE FULLERTON',vec(-642.5,5.61,-281.56),vec(-652,5.61,-281.57),.88);
  // The crowns are representative. Placement follows the plaza rows in
  // the aerial reference. Keep the central route to the sculpture clear.
  const trees=[
    [-628.5,-318.6,7.5],[-635.4,-316.4,8.2],[-644.8,-314.2,8.6],[-651.7,-311,9.1],
    [-629.5,-291.5,7.6],[-637.2,-290.6,8.9],[-644,-288.8,9.4],[-652,-287.8,7.9],
    [-639.4,-303.6,8.4],[-645.8,-301.3,9.4],[-651.7,-299.2,8.7],
    [-622.1,-283.4,8.7],[-630.6,-280.6,9.4],[-626.8,-275,8.9]
  ];
  for(let i=0;i<17;i++)trees.push([-625-i*3.05,-258+i*8.1,7.3+1.36*Math.sin(2.23*i)]);
  for(const [x,z] of trees.slice(0,14)){
    const p=vec(x,Y,z);
    for(const k of [-1,1]){
      beam(concrete,delta(p,-1.34,.16,k*1.27),delta(p,1.34,.16,k*1.27),.15,.37);
      beam(concrete,delta(p,k*1.27,.16,-1.2),delta(p,k*1.27,.16,1.2),.15,.37)
    }
    beam(dark,delta(p,-1.21,.08,0),delta(p,1.21,.08,0),2.39,.16);
    shaft(post,p,.175,1.72,6)
  }
  for(const part of ['woody structure','foliage']){
    const old=scene.getObjectByName('Leafy planting | '+part);
    if(!old)continue;
    const leafy=part==='foliage';
    const mesh=new T.InstancedMesh(old.geometry,old.material,trees.length+(leafy?28:0));
    mesh.name='Leafy planting | Merlion Park '+part;
    mesh.receiveShadow=mesh.castShadow=true;
    trees.forEach(([x,z,h],i)=>{
      const m=new T.Matrix4().makeRotationY(2.39996*i);
      m.scale(vec(1.24*h,h,1.3*h));m.setPosition(x,i<14?Y:1.5,z);
      mesh.setMatrixAt(i,m);
      if(!leafy)return;
      mesh.setColorAt(i,new T.Color().setHSL(.25+.013*(i%4),.42,.36+.02*(i%5),T.SRGBColorSpace));
      // Branch tips are most visible on the plaza. Two smaller, staggered
      // sprays give the foreground trees a broader, less uniform crown.
      if(i>=14)return;
      for(let j=0;j<2;j++){
        const a=2.39996*i+2.81*j,k=trees.length+2*i+j;
        const crown=new T.Matrix4().makeRotationY(a+1.51);
        crown.scale(vec(.79*h,.58*h,.86*h));
        crown.setPosition(x+1.21*Math.cos(a),Y+(.22+j*.114)*h,z+1.21*Math.sin(a));
        mesh.setMatrixAt(k,crown);
        mesh.setColorAt(k,new T.Color().setHSL(.233+.012*(i%4),.43,.33+.099*j,T.SRGBColorSpace))
      }
    });
    detail.add(mesh)
  }
  for(const b of batches){
    if(!b.pos.length)continue;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.ix);g.computeVertexNormals();g.computeBoundingSphere();
    const mesh=new T.Mesh(g,b.m);mesh.name='Fullerton | '+b.name;
    mesh.castShadow=b!==golden;mesh.receiveShadow=true;
    if(b.floor===true){mesh.userData.walkable=true;mesh.userData.filled=true}
    (b.floor?walkable:detail).add(mesh)
  }
  function update(day,night){
    ground.m.emissive.setHex(0x77604b).multiplyScalar(.09*night);
    stone.m.emissive.setHex(0xa69d89).multiplyScalar(.062*night);
    post.m.emissive.setHex(0xb9b7a6).multiplyScalar(.06*night);
    ornate.m.emissive.setHex(0xf4b879).multiplyScalar(.081*night);
    golden.m.emissiveIntensity=.1+4.2*night;
    rooms.m.emissiveIntensity=.035+1.15*night;
    trim.m.emissive.setHex(0xffb978).multiplyScalar(.24*night);
    if(hotelPhoto)hotelPhoto.m.emissiveIntensity=night*1.56;
    for(const m of signMaterials)m.emissiveIntensity=night*2.1+.11
  }
  update.walkable=walkable;
  return update
}

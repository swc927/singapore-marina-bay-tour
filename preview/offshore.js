// Sailing-distance scenery. Map data © OpenStreetMap contributors (ODbL),
// see MAP-LICENCE.md. The pump-house footprint below is OSM way 150819013.
// Elevations, colours, fenestration, plantings and lights are visual estimates.
import * as T from 'three';
import site from '../models/site.json' with {type:'json'};
import grove from '../models/grove.json' with {type:'json'};
import fit from '../models/gardens/fit.json' with {type:'json'};

const pump=[
  [1134.9,457.1],[1140.8,463.2],[1159.4,471.9],[1184.9,475.9],[1204.8,472.7],[1223.9,465.1],
  [1238.2,453.8],[1250.9,440.7],[1263.2,421.8],[1268.2,404.8],[1268.0,389.8],[1260.6,377.8],
  [1255.6,362.8],[1246.1,347.2],[1222.1,312.5],[1198.2,280.5],[1178.0,257.4],[1159.3,273.1],
  [1145.6,284.7],[1144.5,286.1],[1138.8,293.1],[1133.3,302.2],[1129.9,310.0],[1128.2,316.0],
  [1126.2,323.6],[1125.4,333.4],[1129.3,350.7],[1135.4,365.7],[1142.9,379.8],[1151.8,390.7],
  [1161.0,399.7],[1171.7,407.0],[1183.6,411.9],[1194.7,412.0],[1200.9,408.9],[1197.2,404.4],
  [1192.2,406.7],[1185.4,405.6],[1175.2,400.6],[1165.4,393.4],[1156.6,385.2],[1148.6,374.5],
  [1141.8,362.1],[1135.7,349.0],[1132.0,333.3],[1134.2,326.8],[1139.0,320.0],[1147.4,316.1],
  [1154.2,316.4],[1161.4,319.0],[1171.0,325.5],[1181.6,334.4],[1189.5,343.4],[1193.9,348.4],
  [1200.9,358.1],[1207.0,368.9],[1210.8,379.2],[1211.2,380.2],[1212.1,387.3],[1211.7,394.7],
  [1203.5,408.2],[1195.2,413.3],[1183.7,414.1],[1170.1,409.9],[1158.9,402.6],[1149.4,393.3],
  [1140.4,382.3],[1132.5,367.7],[1125.8,352.4],[1119.4,336.7],[1083.0,261.5],[1031.4,342.8],
  [1159.2,418.4],[1163.1,421.3],[1176.8,425.8],[1187.5,426.1],[1197.6,422.8],[1205.7,418.2],
  [1210.1,424.1],[1203.1,429.1],[1189.1,433.6],[1174.3,433.5],[1159.8,427.6],[1158.9,429.5],
  [1157.0,430.9],[1155.3,431.0],
];
const V=(x,y,z)=>new T.Vector3(x,y,z);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const lift=(p,h)=>V(p.x,p.y+h,p.z);
const up=V(0,1,0);

// Batch thin members with the rest of the opaque surfaces. No per-light or
// per-tree draw calls and no network requests for another facade texture.
function batch(){
  const positions=[],colours=[],colour=new T.Color();
  function triangle(a,b,c,tint){
    colour.setHex(tint);
    for(const p of [a,b,c]){
      positions.push(p.x,p.y,p.z);
      colours.push(colour.r,colour.g,colour.b);
    }
  }
  function quad(a,b,c,d,tint){
    triangle(a,b,c,tint);
    triangle(a,c,d,tint);
  }
  function member(a,b,r,tint){
    const d=b.clone().sub(a).normalize();
    const v=d.clone().cross(Math.abs(d.y)>.95?V(1,0,0):up).setLength(r);
    const w=d.clone().cross(v);
    // Crossed vanes retain the profile of rails and branches from above.
    for(const offset of [v,w]){
      quad(a.clone().add(offset),a.clone().sub(offset),
        b.clone().sub(offset),b.clone().add(offset),tint);
    }
  }
  function add(group,material,name){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colours,3));
    if(!material.isMeshBasicMaterial)g.computeVertexNormals();
    const mesh=new T.Mesh(g,material);
    mesh.name=name;
    group.add(mesh);
  }
  return {triangle,quad,member,add};
}

// Spiral green roof, PV fan and shaded galleries. Reference photographs:
// https://www.pub.gov.sg/Public/Places-of-Interest/Marina-Barrage/Green-Features
// https://commons.wikimedia.org/wiki/File:The_Marina_Barrage,_Singapore.jpg
// Aerial orientation: https://www.youtube.com/watch?v=PZR5pSXhCjk
function pumpHouse(stone,light){
  const roof=pump.map(([x,z],i)=>V(x,(i===70||i===71)?1.7:13.7,z));
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(pump.map(([x,z])=>new T.Vector2(x,z)),[])){
    stone.triangle(roof[a],roof[b],roof[c],0x78944d);
  }
  roof.forEach((a,i)=>{
    const b=roof[(i+1)%roof.length],n=Math.ceil(a.distanceTo(b)/5);
    const aa=V(a.x,1.4,a.z),bb=V(b.x,1.4,b.z);
    stone.quad(aa,bb,b,a,0x30444a);
    stone.member(a,b,.74,0xe6e1d7);
    stone.member(lift(a,1.05),lift(b,1.05),.12,0xb8c6c5);
    if(i>=69&&i<=71)return;
    stone.member(lift(a,-6),lift(b,-6),.61,0xbabab6);
    for(let k=0;k<n;k++){
      const p=mix(a,b,k/n),q=mix(a,b,(k+.85)/n);
      stone.member(V(p.x,1.4,p.z),lift(p,1.05),.26,0xddd7cc);
      light.member(lift(p,-1.45),lift(q,-1.45),.35,0xffc47e);
      if(k%3)light.member(lift(p,-7.6),lift(q,-7.6),.35,0xffda96);
    }
  });
  const hub=V(1184,14,386);
  // Indicate the PV field with banked strips rather than individual cells.
  for(let i=0;i<6;i++){
    const n=Math.ceil(roof[i].distanceTo(roof[i+1])/4);
    const panel=(k,t)=>mix(hub,lift(mix(roof[i],roof[i+1],k/n),.3),t);
    for(let k=0;k<n;k++)for(let row=0;row<3;row++){
      const t=.735+row*.075;
      stone.quad(panel(k,t),panel(k+.93,t),panel(k+.93,t+.068),panel(k,t+.068),0x344e68);
    }
  }
  for(let k=0;k<4;k++){
    const a=mix(roof[10],roof[13],k/4),b=mix(roof[10],roof[13],(k+1)/4);
    const peak=lift(mix(a,b,.5),6),inland=V(peak.x-18,a.y,peak.z+7);
    stone.triangle(a,peak,b,0xeeeae3);
    stone.triangle(a,inland,peak,0xdfdfdc);
    stone.triangle(peak,inland,b,0xfcfcf8);
  }
}

// Match seacoast.js's nine 30 m gates. Detail the existing piers and deck.
function gates(stone,light){
  const a=V(1271.79,0,381.31),b=V(1524.95,0,194.99);
  const length=a.distanceTo(b),gap=(length-9*30)/10;
  const sea=b.clone().sub(a).normalize().cross(up);
  const p=(s,y,k)=>lift(mix(a,b,s/length),y).addScaledVector(sea,k);
  for(let i=0;i<10;i++){
    const s=i*(30+gap),c=s+gap/2;
    stone.member(p(c,0,6.8),p(c,3.2,6.8),.74,0x273537);
    stone.member(p(c,3.5,6.5),p(c,4.4,2.3),.38,0xc7cbc9);
    stone.member(p(c,4.5,2.28),p(c,8.1,2.28),.12,0x747779);
    light.member(p(c-.38,8.1,2.28),p(c+.38,8.1,2.28),.37,0xffd588);
    if(i===9)break;
    for(let j=0;j<10;j++){
      const start=s+gap+j*3;
      stone.member(p(start,.12,1.84),p(start+3,1.29,1.84),.16,0x889799);
      stone.member(p(start,4.5,2.46),p(start,5.58,2.46),.09,0x707980);
    }
    light.member(p(s+gap,4.27,2.55),p(s+gap+30,4.27,2.55),.16,0xffc471);
  }
}

// Add ground contact over the mapped shore. Vary height, crown density,
// canopy spread and rock strata in world space so they don't swim in motion.
function foreshore(group,stone){
  let seed=150819013;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const layers=[],pose=new T.Object3D();
  function clump(p,x,y,z,hex){
    pose.position.copy(p);
    pose.scale.set(x,y,z);
    pose.rotation.set(.36*random(),6.28*random(),.36*random());
    pose.updateMatrix();
    layers.push([pose.matrix.clone(),new T.Color(hex).multiplyScalar(.72+random()*.55)]);
  }
  function tree(p){
    const h=6+random()*9,r=h*(.36+.29*random()),q=lift(p,h*.72);
    stone.member(p,q,h*.028,0x534b3a);
    clump(q,r,h*.29,r,0x31563a);
    for(let j=0;j<3;j++){
      const a=j*2.094+random();
      const top=V(q.x+Math.sin(a)*r*.53,q.y+random()*h*.25,q.z+Math.cos(a)*r*.53);
      clump(top,r*.73,h*.26,r*.7,random()<.5?0x527336:0x3e673d);
    }
  }
  function edge(index,start,end){
    const ring=site.land[index][0];
    const vertex=i=>V(ring[i][0],1.5,-ring[i][1]);
    for(let i=start;i<end;i++){
      const a=vertex(i),b=vertex(i+1),d=b.clone().sub(a),length=d.length();
      const inward=d.cross(up).normalize();
      const shore=(t,w,h)=>lift(mix(a,b,t),h).addScaledVector(inward,w);
      stone.quad(a,b,shore(1,-2,-2.2),shore(0,-2,-2.2),0x57534e);
      for(let s=0;s<length;s+=2.1+random()){
        clump(shore(s/length,-random()*.95,-.44),1.85,.65+random()*.6,1.55,0x817a71);
      }
      // Marina East's narrow curved breakwater is bare rock.
      if(index===0&&i>=17&&i<37)continue;
      if(index===2&&i<445)continue;
      for(let s=3;s<length;s+=7+random()*6){
        tree(shore(s/length,7+random()*13,0));
        if(random()>.4)tree(shore(s/length,28+random()*17,0));
        clump(shore(s/length,4+random()*4,.85),6,1.8,4,0x405d33);
      }
    }
  }
  edge(0,10,43);
  edge(2,442,454);
  const rock=new T.IcosahedronGeometry(1,0),shade=[];
  // Bake contact darkening into each unit mesh, strongest underneath.
  for(let i=0;i<rock.attributes.position.count;i++){
    const light=.73+.44*rock.attributes.position.getY(i);
    shade.push(light,light,light);
  }
  rock.setAttribute('color',new T.Float32BufferAttribute(shade,3));
  const mesh=new T.InstancedMesh(rock,new T.MeshLambertMaterial({vertexColors:true}),layers.length);
  layers.forEach(([matrix,col],i)=>{
    mesh.setMatrixAt(i,matrix);
    mesh.setColorAt(i,col);
  });
  mesh.name='Marina East and South | rock armour and canopy';
  group.add(mesh);
}

// Low-cost version of models/gardens/gardens.py. The 28 fitted rib peaks
// remain fixed. Reuse the heel and toe equations around their mapped centres.
function conservatories(stone,light){
  function dome(name,x,z,angle,width,depth,fall,tip){
    const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
    const ground=(u,v)=>V(x+u*c-v*s,1.5,z-u*s-v*c);
    const {ridge}=fit[name];
    let previous;
    ridge.forEach(([east,north,h],i)=>{
      const u=1-2*i/(ridge.length-1);
      const peak=V(521.71+east,h+1.5,-58.11-north);
      const heel=ground(u*width*.48,depth*.5-u*u*fall);
      const toe=ground(u*width*.153,-depth*.5+tip*u*u);
      const arc=[];
      for(let j=-6;j<=10;j++){
        const t=j<0?-j/6:j/10;
        const p=mix(peak,j<0?heel:toe,Math.sin(t*Math.PI/2));
        p.y=1.5+h*Math.cos(t*Math.PI/2);
        arc.push(p);
      }
      for(let j=1;j<arc.length;j++){
        const p=arc[j-1],q=arc[j];
        stone.member(p,q,.84,0xe4eceb);
        if(!previous){
          stone.triangle(p,q,heel,0x6f939d);
          continue;
        }
        if(i===ridge.length-1)stone.triangle(p,q,heel,0x6f939d);
        const tint=j<4?0x4b717b:j<10?0x93b6bf:0x658d9a;
        stone.quad(previous[j-1],previous[j],q,p,tint);
        if(j%3===0)stone.member(q,previous[j],.22,0xb0ced6);
        light.member(lift(p,.45),lift(q,.45),.29,0x99cee3);
      }
      previous=arc;
    });
  }
  dome('Flower Dome',516.20,-55.06,-21,170,86,21,12);
  dome('Cloud Forest',671.01,18.09,-33,118,77,25,9);
}

function supertrees(stone,light){
  for(const [,x,north,h] of grove.trees){
    const point=(k,r,y)=>V(x+h*r*Math.cos(k*Math.PI/8),1.5+h*y,-north+h*r*Math.sin(k*Math.PI/8));
    const profile=[[.07,0],[.059,.37],[.073,.55],[.14,.75],[.21,.84]];
    for(let k=0;k<16;k++){
      for(let j=1;j<profile.length;j++){
        const lower=profile[j-1],upper=profile[j];
        stone.quad(point(k,...lower),point(k+1,...lower),point(k+1,...upper),point(k,...upper),j<4?0x435e34:0x6c3b49);
      }
      const fork=point(k+.5,.24,.83),end=point(k,.414,k%2?.978:.963);
      stone.member(point(k,.064,.36),fork,.45,0x713846);
      stone.member(fork,end,.42,0x923758);
      stone.member(fork,point(k+1,.38,.958),.3,0xba5476);
      light.member(fork,end,.32,0xf254b9);
      light.member(point(k,.21,.85),point(k+1,.21,.85),.62,0xff97b2);
    }
  }
  let last;
  for(const [x,north] of grove.skyway){
    const p=V(x,23.5,-north);
    if(last)stone.member(last,p,.9,0xdba442);
    last=p;
  }
}

export function createOffshore(scene){
  const root=new T.Group(),gardens=new T.Group();
  root.name='Offshore | Marina Barrage and greenery';
  gardens.name='Offshore | Bay South silhouettes';
  root.add(gardens);
  root.visible=false;
  scene.add(root);
  const diffuse=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const lamps=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  function build(group,name,draw){
    const stone=batch(),light=batch();
    draw(stone,light);
    stone.add(group,diffuse,name);
    light.add(group,lamps,name+' | lights');
  }
  let built=false;
  return function update(active,day,night,cityReady){
    root.visible=!!active;
    if(!active)return;
    if(!built){
      build(root,'Marina Barrage | green roof and gate detail',(stone,light)=>{
        pumpHouse(stone,light);
        gates(stone,light);
        foreshore(root,stone);
      });
      built=true;
    }
    gardens.visible=!cityReady;
    if(gardens.visible&&!gardens.children.length){
      build(gardens,'Flower Dome, Cloud Forest and Supertree Grove',(stone,light)=>{
        conservatories(stone,light);
        supertrees(stone,light);
      });
    }
    lamps.color.setScalar(.12+.15*day+2.6*night);
  };
}

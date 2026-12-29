// Runtime detailing for the existing SkyPark profile. Geometry in hotel
// metres, using the actual roof mesh for stationing. See SKYPARK17.md.
import * as T from 'three';
const V=(...a)=>new T.Vector3(...a),Y=V(0,1,0),mix=T.MathUtils.lerp;
const scale=.397**2+.918**2;
const station=p=>(.397*(p.x+5)-.918*(p.z-177))/scale;
const point=(a,i)=>V().fromBufferAttribute(a,i);
const interpolate=(a,b,k)=>a.clone().lerp(b,k);
const raised=(a,y)=>a.clone().addScaledVector(Y,y);
const dir=V(.397,0,-.918),across=V(.918,0,.397);
const strip=(p,s,d,h)=>p.clone().addScaledVector(dir,s).addScaledVector(across,d).addScaledVector(Y,h);
function sampler(resources,key,colour=false){
  const tex=resources[key+'_1k.jpg']?.clone();
  if(!tex)return null;
  tex.colorSpace=colour?T.SRGBColorSpace:T.NoColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;tex.needsUpdate=true;return tex
}
function batch(){
  const pos=[],rgb=[],ids=[],uv=[];
  function vertex(p,t,st){
    pos.push(p.x,p.y,p.z);
    if(t.isColor)rgb.push(t.r,t.g,t.b);else rgb.push(t,t,t);
    uv.push(...st)
  }
  function face(a,b,c,d,k=1,u=1,v=1){
    const i=pos.length/3;
    vertex(a,k,[0,0]);vertex(b,k,[u,0]);vertex(c,k,[u,v]);
    ids.push(i,i+1,i+2);
    if(d){vertex(d,k,[0,v]);ids.push(i,i+2,i+3)}
  }
  function bar(a,b,r,k=1,n=4){
    const axis=b.clone().sub(a).normalize(),right=axis.clone().cross(Math.abs(axis.y)>.9?dir:Y).setLength(r);
    const other=axis.clone().cross(right),ring=i=>right.clone().multiplyScalar(Math.cos(2*Math.PI*i/n)).addScaledVector(other,Math.sin(2*Math.PI*i/n));
    let u=ring(0);
    for(let i=1;i<=n;i++){
      const w=ring(i);
      face(a.clone().add(u),a.clone().add(w),b.clone().add(w),b.clone().add(u),k);u=w
    }
  }
  function geometry(){
    const geo=new T.BufferGeometry();
    for(const [key,array,size] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(array,size));
    geo.setIndex(ids);geo.computeVertexNormals();return geo
  }
  return {vertex,bar,face,ids,geometry}
}

// Recess the gaps between triangular panels instead of floating dark lines
// above the aluminium. Inset each face by the true perpendicular distance
// from each edge. The original skin remains the collision and shadow proxy.
function panelise(hotel,root,rand){
  const shell=hotel.getObjectByName('SkyPark | aluminium shell');
  const {position:p,uv1:tex}=shell.geometry.attributes;
  const metal=shell.material;
  metal.color.setHex(0xd0cbc1);metal.metalness=.35;metal.roughness=.41;
  shell.material=new T.MeshStandardMaterial({color:0x26282a,roughness:.94,side:T.DoubleSide});
  hotel.getObjectByName('SkyPark | triangular seams').visible=false;
  const panels=batch(),flanges=batch();
  const breaks=[68,119,178,229];
  const joint=s=>breaks.some(q=>Math.abs(q-s)<.002);
  const read=i=>({p:point(p,i),uv:new T.Vector2().fromBufferAttribute(tex,i)});
  for(let i=0;i<p.count;i+=4){
    const q=[read(i),read(i+1),read(i+2),read(i+3)];
    const s=station(q[0].p),e=station(q[1].p);
    const cross=(i/4)%16;
    const formed=s>=330.99||e<=-5.99;
    const shade=T.MathUtils.smoothstep(Math.min(...[40,153,250].map(c=>Math.abs(c-s))),22,42);
    const rim=Math.abs((cross+.5)/8-1);
    const tint=(.87+.13*shade)+.22*rim**3;
    // The existing A-C diagonal is the exact crease in the carrier mesh.
    const mid={p:interpolate(q[0].p,q[2].p,.5),uv:q[0].uv.clone().lerp(q[2].uv,.5)};
    for(let j=0;j<4;j++){
      const A=q[j],B=q[(j+1)%4],C=mid;
      const normal=B.p.clone().sub(A.p).cross(C.p.clone().sub(A.p));
      const area=normal.length();
      if(area<.000001)continue;
      normal.normalize();if(normal.y>0)normal.negate();
      // Four expansion interfaces and paired long central reveals.
      const wide=(j===3&&joint(s))||(j===1&&joint(e))||(j===0&&cross===7)||(j===2&&cross===6);
      const w=formed?0:.02;
      const gaps=[B.p.distanceTo(C.p)*w/area,C.p.distanceTo(A.p)*w/area,A.p.distanceTo(B.p)*(wide?.05:w)/area];
      const left=1-gaps.reduce((a,b)=>a+b);if(left<.1)continue;
      const inset=V(),st=new T.Vector2();
      const vertices=[A,B,C];
      for(let m=0;m<3;m++){
        inset.addScaledVector(vertices[m].p,gaps[m]);
        st.addScaledVector(vertices[m].uv,gaps[m])
      }
      const reflect=tint*(formed?1:.954+.091*rand()),k=panels.ids.length;
      const tri=vertices.map(z=>{
        const pt=inset.clone().addScaledVector(z.p,left).addScaledVector(normal,.041);
        panels.vertex(pt,reflect,st.clone().addScaledVector(z.uv,left).toArray());return pt
      });
      panels.ids.push(k,k+1,k+2);
      if(!formed&&s>0&&e<330){
        for(let m=0;m<3;m++){
          const a=tri[m],b=tri[(m+1)%3];
          flanges.face(a,b,b.clone().addScaledVector(normal,-.043),a.clone().addScaledVector(normal,-.043),.68)
        }
      }
    }
  }
  const geo=panels.geometry();
  geo.setAttribute('uv1',geo.attributes.uv);
  const mesh=new T.Mesh(geo,metal);
  mesh.name='SkyPark | folded aluminium faces';mesh.receiveShadow=true;mesh.userData.noCollision=true;
  root.add(mesh);
  return flanges
}

export function installSkyPark(scene,hotel,resources={}){
  const root=new T.Group();root.name='SkyPark | outer cladding and roof details';hotel.add(root);
  let seed=4721;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const metal=(colour,properties={})=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,color:colour,roughness:.41,metalness:.31,...properties});
  function add(name,g,material,shadow=false){
    const mesh=new T.Mesh(g.geometry(),material);
    mesh.name='SkyPark | '+name;mesh.castShadow=shadow;mesh.receiveShadow=true;mesh.userData.noCollision=true;root.add(mesh);
    return mesh
  }
  const returns=panelise(hotel,root,rand);
  add('folded returns',returns,metal(0x77746d));
  const terrace=hotel.getObjectByName('SkyPark | terrace');
  const points=terrace.geometry.attributes.position;
  const stations=[];
  for(let i=0;i<points.count;i+=4){
    const west=point(points,i),east=point(points,i+3);
    stations.push({s:station(west),west,east});
  }
  const last=point(points,points.count-3);
  stations.push({s:station(last),west:last,east:point(points,points.count-2)});
  const deck=(s,f,h=0)=>{
    let i=1;
    while(i<stations.length-1&&stations[i].s<s)i++;
    const a=stations[i-1],b=stations[i],t=(s-a.s)/(b.s-a.s);
    return raised(interpolate(interpolate(a.west,b.west,t),interpolate(a.east,b.east,t),f),h)
  };
  const rim=(s,d,h=0)=>deck(s,0,h).addScaledVector(across,d);
  const caps=batch(),shade=batch(),silver=batch(),light=batch(),bronze=batch();
  const bright=metal(0xe0ded4,{metalness:.47,roughness:.34});
  const luminance=metal(0xf3ede0,{emissive:0xffd5a0,emissiveIntensity:0});
  // Continuous weathering cap, negative recess, sill and panel returns.
  // Keep the outside of the pool's lower maintenance walk clear.
  for(let i=1;i<stations.length;i++)for(const side of ['west','east']){
    const a=stations[i-1][side],b=stations[i][side],length=a.distanceTo(b);
    const outward=b.clone().sub(a).cross(Y).normalize().multiplyScalar(side==='east'?1:-1);
    const at=(p,y,w)=>raised(p,y).addScaledVector(outward,w);
    const band=(material,y0,w0,y1,w1,tint=1)=>material.face(at(a,y0,w0),at(b,y0,w0),at(b,y1,w1),at(a,y1,w1),tint);
    band(caps,-.54,.048,-.49,.138);
    band(caps,-.49,.138,-.39,.138);
    band(shade,-.39,.132,-.205,.132);
    band(caps,-.205,.15,.07,.15,.94+.06*rand());
    band(caps,.07,.15,.085,-.023);
    silver.bar(at(a,-.53,.062),at(b,-.53,.062),.024);
    if(length>.42){
      silver.bar(at(a,-.19,.16),at(a,.07,.16),.012,.53);
      const post=side==='west'&&stations[i-1].s>69&&stations[i-1].s<219?.34:1.398;
      silver.bar(at(a,.011,.01),at(a,.263,.01),.076,.76,6);
      for(const y of [.19,post-.047])caps.bar(at(a,y,.076),at(a,y,-.055),.036,.95,6)
    }
  }
  // Tower 2 pavilion. The oversailing roof shelters narrow mullions and a
  // line of bay divisions with planting between, most visible in photo 55.
  for(const v of [.57,.91]){
    const sign=v>.7?1:-1;
    const edge=(s,h,over)=>deck(s,v,h).addScaledVector(across,sign*over);
    for(let i=0;i<30;i++){
      const a=116+i*82/30,b=a+82/30;
      shade.face(edge(a,4.065,1.16),edge(b,4.065,1.16),edge(b,4.065,.0),edge(a,4.065,.0));
      silver.bar(edge(a,.03,.07),edge(a,4.03,.07),.058);
      for(const h of [.3,2.86,3.9])silver.bar(edge(a,h,.045),edge(b,h,.045),.032);
      light.bar(edge(a,3.97,.16),edge(b,3.97,.16),.036,.83);
      if(v>.7&&i%2===0){
        bronze.face(edge(a,.08,.12),edge(a+.72,.08,.12),edge(a+.72,3.69,.12),edge(a,3.69,.12));
        for(let j=0;j<6;j++)bronze.bar(edge(a+.06+.116*j,.08,.17),edge(a+.06+.116*j,3.69,.17),.038,.67+.23*rand())
      }
    }
  }
  // Resolved roof array: seams and narrow bright frames split the original
  // source image into the two panel fields and the pale maintenance lanes.
  const row=(s,v,y)=>deck(s,mix(.57,.91,v),y);
  for(const [a,b] of [[117,134],[136,177],[179,197]]){
    const count=Math.round((b-a)/1.82);
    for(let i=0;i<count;i++){
      const s=mix(a,b,i/count),t=mix(a,b,(i+1)/count);
      for(const [l,r] of [[.05,.45],[.55,.95]]){
        shade.face(row(s,l,4.67),row(t-.039,l,4.67),row(t-.039,r,4.8),row(s,r,4.8),.7+.41*rand());
        silver.bar(row(s,l,4.68),row(s,r,4.81),.026,.64);
        for(const f of [l,r])silver.bar(row(s,f,f===l?4.68:4.81),row(t,f,f===l?4.68:4.81),.024,.73)
      }
    }
  }

  // The original loungers are simple stacked blocks. Exclude only their
  // faces, keeping the adjacent pool lip and the original movement mask.
  for(const [name,lo,hi] of [['MBS | satin aluminium',191.05,191.32],['MBS | balcony parapets',191.32,191.62]]){
    const g=hotel.getObjectByName(name).geometry,p=g.attributes.position;
    const indexes=g.index.array;
    for(let i=0;i<p.count;i+=4){
      const y=p.getY(i);
      if(Math.min(Math.abs(y-lo),Math.abs(y-hi))>.001)continue;
      const s=station(point(p,i));
      if(s<69.2||s>219)continue;
      const lateral=point(p,i).sub(rim(s,0)).dot(across);
      if(lateral<10.97||lateral>13.53)continue;
      indexes.fill(i,i*1.5,i*1.5+6)
    }
    g.index.needsUpdate=true
  }
  const linen=batch(),slings=batch();
  for(let j=0;j<30;j++)for(const offset of [.3,2.7]){
    const s=69+j*5+offset,base=rim(s+.525,12.24);
    const pitch=.41+rand()*.36;
    const f=(x,d,y)=>strip(base,x,d,y);
    // Independent head tilt, rounded bolsters and a shadow gap below.
    const profile=[[-1.06,.28],[-.99,.32],[.18,.32],[.26,.36],[1.01,.36+pitch]];
    function cushion(a,b,half,h,mat){
      const shape=[[-half,.0],[-half,.62*h],[-half+.032,h],[0,h+.01],[half-.032,h],[half,.62*h],[half,0]];
      const at=(v,k)=>f(shape[k][0],v[0],v[1]+shape[k][1]);
      for(let i=0;i<6;i++){
        mat.face(at(a,i),at(b,i),at(b,i+1),at(a,i+1),i===0||i===5?.72:1);
        for(const v of [a,b])mat.face(f(0,v[0],v[1]),at(v,i),at(v,i+1),null,.87)
      }
    }
    for(const k of [0,1,2,3]){
      const a=profile[k],b=profile[k+1];
      cushion(a,b,.461,.081,linen);
      for(const x of [-.444,.444])slings.bar(f(x,...a),f(x,...b),.04)
    }
    cushion([.69,.412+pitch*.56],[.98,.458+pitch*.93],.38,.075,linen);
    for(const d of [-.76,.44]){
      bronze.bar(f(-.43,d,.27),f(.43,d,.27),.036);
      for(const x of [-.42,.42])slings.bar(f(x,d,.27),f(x,d+.074,.012),.042)
    }
  }
  add('sun beds',linen,metal(0xe3dfd1,{roughness:.93,metalness:0}),true);
  add('lounger frames',slings,metal(0x4e4340,{roughness:.55,metalness:.24}));
  // Use the exact palm origins from the original roof. Substitute pinnate
  // crowns and tapered trunks for the existing triangular leaves and poles.
  const simple=hotel.getObjectByName('SkyPark | palms and foliage');
  const positions=simple.geometry.attributes.position;
  const crowns=[];
  for(let i=0;i<positions.count;i+=14*4*4)crowns.push(interpolate(point(positions,i),point(positions,i+3),.5));
  simple.visible=false;
  const trunks=batch(),foliage=batch(),hedge=batch();
  const ring=(i,j)=>{
    const q=i/16,angle=j*Math.PI/4;
    const radius=.148+.027*Math.sin(16*q)+.073*Math.exp(-14*q)+.043*q**11;
    return V(radius*Math.sin(angle),q,radius*Math.cos(angle))
  };
  for(let i=0;i<16;i++)for(let j=0;j<8;j++){
    const k=trunks.ids.length/6*4;
    for(const [u,w] of [[i,j],[i,j+1],[i+1,j+1],[i+1,j]])trunks.vertex(ring(u,w),.78+.23*rand(),[w/8,u/4]);
    trunks.ids.push(k,k+1,k+2,k,k+2,k+3)
  }
  // Curved fronds made of separate pairs of narrow, drooping leaflets.
  for(let i=0;i<18;i++){
    const yaw=i*2.39996,age=i/18,axis=V(Math.sin(yaw),0,Math.cos(yaw));
    const lateral=V(axis.z,0,-axis.x);
    const length=(2.9+.54*rand())*(.29+.72*Math.sin(.18+2.63*age));
    const leaf=t=>axis.clone().multiplyScalar(length*t).addScaledVector(lateral,.17*Math.sin(t*4.2))
      .addScaledVector(Y,t*(3.66-1.67*age)-t*t*(1.14+2.71*age));
    const tint=new T.Color(age<.32?0x8aab45:age<.7?0x48702d:0x667832);
    for(let j=0;j<8;j++){
      const a=leaf(j/8),b=leaf((j+1)/8);
      foliage.face(a.clone().addScaledVector(lateral,-.051),a.clone().addScaledVector(lateral,.051),
        b.clone().addScaledVector(lateral,.039),b.clone().addScaledVector(lateral,-.039),tint)
    }
    for(let j=0;j<19;j++)for(const sign of [-1,1]){
      const k=.058+.891*(j+rand()*.65)/19;
      const line=leaf(k),span=(.24+.54*Math.sin(k*3.14))*(.8+.3*rand());
      const tip=line.clone().addScaledVector(lateral,sign*span*(.95-.5*k)).addScaledVector(axis,span*(.24+.56*k));
      tip.y-=span*(.27+.65*age);
      const ridge=interpolate(line,tip,.51).addScaledVector(Y,.155*span);
      const colour=tint.clone().multiplyScalar(.68+.65*rand());
      foliage.face(line,ridge.clone().addScaledVector(axis,.057),tip,ridge.clone().addScaledVector(axis,-.057),colour)
    }
  }
  const bark=metal(0xb6a38c,{map:sampler(resources,'palm_bark_diff',true),roughness:.86,metalness:0});
  const leaf=metal(0xffffff,{roughness:.86,metalness:0});
  for(const [name,geo,mat] of [['trunks',trunks,bark],['pinnate crowns',foliage,leaf]]){
    const plants=new T.InstancedMesh(geo.geometry(),mat,crowns.length);
    plants.name='SkyPark | palm '+name;
    const instance=new T.Object3D();
    for(const [i,p] of crowns.entries()){
      instance.position.copy(p);instance.rotation.y=6.28*rand();
      if(name==='trunks'){
        instance.position.y=191;
        instance.scale.set(1,p.y-191,1)
      }else instance.scale.setScalar(.79+.26*rand());
      instance.updateMatrix();
      plants.setMatrixAt(i,instance.matrix);
      plants.setColorAt(i,new T.Color().setScalar(.77+.43*rand()))
    }
    plants.receiveShadow=true;plants.castShadow=true;plants.userData.noCollision=true;plants.computeBoundingSphere();root.add(plants)
  }

  // Dense planting along the two garden stretches in the rear aerial.
  for(const [a,b] of [[59,112],[202,245]]){
    for(let i=0;i<(b-a)/2;i++){
      const s=a+2*i,t=Math.min(s+2,b);
      for(const f of [.84,.958])caps.face(deck(s,f,.03),deck(t,f,.03),deck(t,f,.73),deck(s,f,.73),.68);
      shade.face(deck(s,.84,.725),deck(t,.84,.725),deck(t,.958,.725),deck(s,.958,.725));
      for(let j=0;j<12;j++){
        const base=deck(mix(s,t,rand()),.852+.089*rand(),.652);
        const angle=rand()*Math.PI*2,width=1.07+.48*rand();
        const d=V(Math.sin(angle),0,Math.cos(angle)).multiplyScalar(width);
        const top=raised(base,1.31+1.62*rand());
        hedge.face(base.clone().sub(d),base.clone().add(d),top.clone().add(d),top.clone().sub(d),.67+.64*rand())
      }
    }
  }
  if(resources['fern_02_diff_1k.jpg']){
    add('garden beds',hedge,metal(0x8eb558,{map:sampler(resources,'fern_02_diff',true),alphaMap:sampler(resources,'fern_02_alpha'),
      alphaTest:.42,metalness:0,roughness:.93}))
  }
  // The paired plant rooms are light, jointed enclosures. Their flat lids
  // remain photographed. A low rim catches the sun around the lid edge.
  for(const [a,h] of [[34,4.5],[253,5.15]]){
    for(const v of [.29,.665]){
      const edge=(s,y,d)=>deck(s,v,h+y).addScaledVector(across,(v>.5?1:-1)*d);
      for(let j=0;j<8;j++){
        const s=a+2.25*j,t=s+2.25;
        caps.face(edge(s,9.325,.0),edge(t,9.325,.0),edge(t,9.56,.0),edge(s,9.56,.0),.8);
        caps.face(edge(s,9.56,.08),edge(t,9.56,.08),edge(t,9.56,-.22),edge(s,9.56,-.22),1.12);
        silver.bar(edge(s,.71,.085),edge(s,9.31,.085),.018,.44)
      }
    }
    for(const s of [a,a+18]){
      caps.face(deck(s,.29,h+9.325),deck(s,.665,h+9.325),deck(s,.665,h+9.56),deck(s,.29,h+9.56));
      caps.bar(deck(s,.29,h+9.56),deck(s,.665,h+9.56),.078)
    }
  }
  // Observation deck. A radial cable assembly supports a horizontal
  // lighting ring. Keep the existing mast's foot and the walking line.
  const mast=deck(318,.42);
  const removeFaces=(name,match)=>{
    const geo=hotel.getObjectByName(name).geometry;
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i+=4){
      const p=point(pos,i),s=station(p);
      if(match(p,s))geo.index.array.fill(i,1.5*i,1.5*i+6)
    }
    geo.index.needsUpdate=true
  };
  for(const key of ['SkyPark | dark soffit trim','MBS | satin aluminium']){
    removeFaces(key,(p,s)=>s>316.1&&s<319.9&&Math.abs(p.y-195.1)<.16&&p.distanceTo(raised(mast,4.1))<1.85)
  }
  const circle=(i,y,r)=>raised(mast,y).add(V(Math.cos(i*Math.PI/36)*r,0,Math.sin(i*Math.PI/36)*r));
  const top=raised(mast,7.35);
  silver.bar(mast,top,.127,1,12);
  caps.bar(mast,raised(mast,.56),.25,.85,12);
  for(let i=0;i<72;i++){
    const at=(y,r)=>circle(i,y,r),next=(y,r)=>circle(i+1,y,r);
    silver.face(at(4.13,3.39),next(4.13,3.39),next(4.42,3.39),at(4.42,3.39));
    shade.face(at(4.13,3.39),next(4.13,3.39),next(4.13,2.98),at(4.13,2.98));
    silver.face(at(4.13,2.98),next(4.13,2.98),next(4.42,2.98),at(4.42,2.98));
    caps.face(at(4.42,2.98),next(4.42,2.98),next(4.42,3.39),at(4.42,3.39));
    for(const h of [4.13,4.42])caps.bar(at(h,3.39),next(h,3.39),.038);
    if(i%3===0)light.bar(at(4.13,3.17),at(4.08,3.17),.092,1,8);
    if(i%9===0){
      silver.bar(raised(mast,7.19),at(4.42,3.17),.021,.64);
      silver.bar(at(4.42,3.17),at(4.59,3.17),.048,.92);
      if(i%18===0)silver.bar(raised(mast,4.25),at(4.25,3.03),.046)
    }
  }
  // Outward slanting upper posts rise over the transparent lower rail.
  removeFaces('MBS | mullions',(p,s)=>s>291.12&&p.y>192.36&&p.y<193.16);
  const deckBoards=batch();
  for(let j=1;j<stations.length;j++){
    const a=stations[j-1].s,b=stations[j].s;
    if(a<299)continue;
    const start=deck(a,0,.008),end=deck(b,0,.008),farEnd=deck(b,1,.008),farStart=deck(a,1,.008);
    const k=deckBoards.ids.length/6*4;
    for(const p of [start,end,farEnd,farStart])
      deckBoards.vertex(p,.94,[(station(p)-299)/3.4,p.dot(across)/2.25]);
    deckBoards.ids.push(k,k+1,k+2,k,k+2,k+3)
  }
  const boards=sampler(resources,'japanese_cedar_planks_diff',true);
  if(boards)add('observation boards',deckBoards,metal(0xb9ad9c,{map:boards,normalMap:sampler(resources,'japanese_cedar_planks_nor_gl'),
    normalScale:new T.Vector2(.42,.42),metalness:0,roughness:.78}));
  for(const side of [0,1]){
    const edge=(i,y)=>{
      const point=deck(stations[i].s,side,y);
      const tangent=deck(stations[Math.min(stations.length-1,i+1)].s,side).sub(deck(stations[i-1].s,side)).normalize();
      return point.addScaledVector(tangent.cross(Y),(side?1:-1)*(.015+.305*(y-1.41)))
    };
    for(let i=1;i<stations.length-1;i++){
      if(stations[i].s<291.09)continue;
      shade.bar(edge(i,1.41),edge(i,2.34),.052,.94,6);
      for(const y of [1.62,1.86,2.1,2.33])silver.bar(edge(i,y),edge(i+1,y),.013,.6)
    }
  }
  // The original polygonal parasols are retained. Give the raised terrace
  // a segmented white fascia, projecting drip edge and exposed sunshade ribs.
  const umbrellas=hotel.getObjectByName('SkyPark | canopy');
  umbrellas.material.color.setHex(0x941829);umbrellas.material.roughness=.94;
  const fabric=umbrellas.geometry.attributes.position;
  for(let i=0;i<fabric.count;i+=12){
    silver.bar(raised(point(fabric,i),-.028),raised(point(fabric,i+3),-.028),.021);
    silver.bar(raised(point(fabric,i+4),-.028),raised(point(fabric,i+7),-.028),.021)
  }
  const parapet=(i,r,y)=>{
    const a=(i/22-.5)*Math.PI;
    return deck(290+10.8*r*Math.cos(a),.46+.36*r*Math.sin(a),y)
  };
  for(let i=0;i<22;i++){
    const panel=(y0,y1,r,tint)=>caps.face(parapet(i,r,y0),parapet(i+1,r,y0),parapet(i+1,r,y1),parapet(i,r,y1),tint);
    panel(.13,.71,1.003,.86+.13*rand());panel(1.42,1.67,1.003,.94);
    silver.bar(parapet(i,1.005,.125),parapet(i,1.005,1.7),.024,.69);
    silver.bar(parapet(i,1.004,2.67),parapet(i+1,1.004,2.67),.029,.8);
    light.bar(parapet(i,1.005,1.42),parapet(i+1,1.005,1.42),.023,.72)
  }
  add('projecting edge caps',caps,bright);
  add('recesses',shade,metal(0x26303a,{roughness:.33,metalness:.32}));
  add('sill fixings',silver,metal(0xadaba4,{roughness:.29,metalness:.55}));
  add('screens',bronze,metal(0x845f45,{metalness:.13,roughness:.56}));
  add('pavilion lighting',light,luminance);
  return (day,night)=>{
    luminance.emissiveIntensity=night*1.4;
    bright.emissive.setHex(0xb3bdce).multiplyScalar(.045*day+.022*night);
    leaf.emissive.setHex(0x4d652c).multiplyScalar(.028*day+.06*night)
  }
}

// Local coordinates are metres east and north. North becomes -Z in Three.js.
// © OpenStreetMap contributors, ODbL 1.0. CC0 material sets and rebuild in LANDSCAPE.md.
import * as T from 'three';
import data from './landscape.json' with {type:'json'};

const PI=Math.PI, TAU=2*PI;
const makeShape=loop=>new T.Shape(loop.map(([x,y])=>new T.Vector2(x,y)));
function sheet(outline){
  const [outer,...holes]=outline, shape=makeShape(outer);
  shape.holes=holes.map(makeShape);
  return shape;
}
function texture(resources,name,span,colour=true){
  const t=resources[name];
  if(!t)return null;
  t.colorSpace=colour?T.SRGBColorSpace:T.NoColorSpace;
  t.anisotropy=4;
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.repeat.set(1/span,1/span);
  t.needsUpdate=true;
  return t;
}
function surface(resources,key,span,tint,roughness,normalStrength=0){
  const map=texture(resources,key+'_diff_1k.jpg',span);
  const mat=new T.MeshStandardMaterial({map,roughness,color:tint});
  if(normalStrength){
    mat.normalMap=texture(resources,key+'_nor_gl_1k.jpg',span,false);
    mat.normalScale.setScalar(normalStrength);
  }
  mat.name='Poly Haven | '+key;
  return mat;
}
// Ground-scale modulation preserves the source texels without repeating broad colour patches.
function varyGround(mat,amount){
  mat.customProgramCacheKey=()=> 'planted-ground-'+amount;
  mat.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 field;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nfield=position.xz;');
    s.fragmentShader='varying vec2 field;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 f=field;
      float a=sin(f.x*.095+sin(f.y*.072))*cos(f.y*.153+sin(f.x*.041));
      float b=sin(f.x*.205+f.y*.137)+cos(f.x*.062-f.y*.091);
      diffuseColor.rgb*=vec3(1.)+vec3(.86,.88,1.1)*(a+.34*b)*${amount.toFixed(3)};
    `);
  };
}
// Width in metres comes from map tags, or the documented visual fallback.
function ribbonBatch(){
  const points=[],uv=[],spec=[],idx=[];
  function line(path,w,h,lanes=0,wood=false){
    const p=path.filter(([x,y],i)=>!i||x!==path[i-1][0]||y!==path[i-1][1]);
    if(p.length<2||w<=0)return;
    let distance=0;
    for(let i=0;i<p.length;i++){
      const [x,y]=p[i],[ax,ay]=p[i-1]||p[i],[bx,by]=p[i+1]||p[i];
      const a=Math.hypot(x-ax,y-ay)||1,b=Math.hypot(bx-x,by-y)||1;
      if(i)distance+=a;
      const ux=(x-ax)/a+(bx-x)/b,uy=(y-ay)/a+(by-y)/b,n=Math.hypot(ux,uy);
      const nx=n>.001?-uy/n:-(y-ay)/a, ny=n>.001?ux/n:(x-ax)/a;
      const shrink=i&&i+1<p.length?Math.max(.67,Math.abs((nx*(ay-y)+ny*(x-ax))/a)):1;
      const q=points.length/3;
      for(const side of [-1,1]){
        const X=x+side*nx*w*.5/shrink,Y=y+side*ny*w*.5/shrink;
        points.push(X,h,-Y);
        if(wood)uv.push(distance,side*w*.5);else uv.push(X,Y);
        spec.push(.5+.5*side,distance,w,lanes);
      }
      if(i)idx.push(q-2,q,q+1,q-2,q+1,q-1);
    }
  }
  function finish(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('roadData',new T.Float32BufferAttribute(spec,4));
    g.setIndex(idx);g.computeVertexNormals();return g;
  }
  return {line,finish};
}
function paintRoad(mat){
  mat.customProgramCacheKey=()=> 'lane-contours-v1';
  mat.onBeforeCompile=s=>{
    s.vertexShader='attribute vec4 roadData; varying vec4 road;\n'+s.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nroad=roadData;');
    s.fragmentShader='varying vec4 road;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float x=road.x,w=road.z,L=max(1.,road.w);
      float d=min(x,1.-x)*w;
      float fade=smoothstep(.065,.35,fwidth(d));
      float border=1.-smoothstep(.025,.067,abs(d-.22));
      float split=abs(fract(x*L+.5)-.5)*w/L;
      float off=1.-smoothstep(.03,.08,split);
      float dash=smoothstep(.1,.2,mod(road.y,6.))*(1.-smoothstep(2.6,2.78,mod(road.y,6.)));
      float mark=(max(off*dash*step(1.5,L)*step(.45,d),border)*step(.5,road.w))*(1.-fade);
      // Curvilinear wear tracks, restrained grain and shallow dark gutters.
      float lane=fract(x*L);
      float tyre=abs(abs(lane-.5)-.24);
      float worn=(1.-smoothstep(.02,.129,tyre))*step(1.,road.w);
      float stain=sin(road.y*.57+x)*.036+cos(road.y*.173-5.*x)*.081;
      diffuseColor.rgb*=.98+stain-.25*worn-.48*(1.-smoothstep(.15,.53,d));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.57,.52),mark*.78);
      diffuseColor.rgb+=vec3(.21,.20,.185)*(1.-smoothstep(.04,.16,d));
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor*(.93-.22*worn+stain)+.18*mark,.29,.97);
    `);
  };
}
function rng(start){
  let n=start>>>0;
  return ()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296);
}
// Original procedural silhouettes for leaf sprays and arching palm fronds.
// The canvas contains only botanical detail, never a flat image of a whole tree.
function frondMap(palm){
  const c=typeof document==='undefined'?null:document.createElement('canvas');
  if(!c)return null;
  c.width=384;c.height=384;
  const a=c.getContext('2d'),r=rng(palm?211:318);
  function line(x,y,u,v,width,col){
    a.strokeStyle=col;a.lineWidth=width;a.beginPath();a.moveTo(x,y);a.lineTo(u,v);a.stroke();
  }
  function blade(x,y,tx,ty,width,bright){
    const dx=tx-x,dy=ty-y,len=Math.hypot(dx,dy)||1,mx=(tx+x)/2,my=(ty+y)/2;
    const nx=-dy/len*width,ny=dx/len*width;
    a.fillStyle='rgb('+bright+','+Math.min(255,bright+10)+','+Math.round(bright*.87)+')';
    a.beginPath();a.moveTo(x,y);a.quadraticCurveTo(mx+nx,my+ny,tx,ty);
    a.quadraticCurveTo(mx-nx*.6,my-ny*.6,x,y);a.fill();
  }
  line(192,384,192,6,palm?7:4,'#afa47b');
  if(palm){
    for(const s of [-1,1])for(let j=1;j<53;j++){
      const t=j/53,rad=(.28+.72*Math.pow(Math.sin(Math.PI*t),.61))*(.79+.21*r());
      const y=386-365*t;
      blade(192,y,192+s*186*rad,Math.max(0,y-30-47*t-25*r()),8+7*r(),135+Math.floor(110*r()));
    }
  }else{
    for(let k=0;k<16;k++){
      const t=k/16,side=k%2?1:-1;
      const x=192+side*(68+65*r())*(1-.28*t),y=354-283*t;
      line(192,y+28,x,y-35,2.7,'#948b6b');
      for(let j=0;j<30;j++){
        const q=r(),xx=192+(x-192)*q,yy=y+28-q*63;
        const rot=r()*TAU,sz=22+r()*44;
        blade(xx,yy,xx+sz*Math.cos(rot),yy+sz*Math.sin(rot)-9,13+16*r(),122+Math.floor(126*r()));
      }
    }
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
  return map;
}
function geometry(){
  const pos=[],norm=[],uv=[],colors=[],idx=[];
  function vertex(p,n,u,v,shade=1){
    pos.push(...p);norm.push(...n);uv.push(u,v);colors.push(shade,shade,shade);return pos.length/3-1;
  }
  function quad(a,b,c,d){idx.push(a,b,c,a,c,d)}
  function finish(){
    const g=new T.BufferGeometry();
    for(const [k,arr,dim] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['color',colors,3]]){
      g.setAttribute(k,new T.Float32BufferAttribute(arr,dim));
    }
    g.setIndex(idx);return g;
  }
  return {vertex,quad,finish};
}
const v=(x,y,z)=>new T.Vector3(x,y,z);
function branch(g,a,b,r0,r1,N){
  const axis=b.clone().sub(a).normalize();
  const n=axis.clone().cross(v(.1,0,1)).normalize(),m=axis.clone().cross(n).normalize();
  let prev;
  for(let i=0;i<=N;i++){
    const angle=TAU*i/N;
    const q=n.clone().multiplyScalar(Math.cos(angle)).addScaledVector(m,Math.sin(angle));
    const id=g.vertex(a.clone().addScaledVector(q,r0),q,i/N,0,.72);
    g.vertex(b.clone().addScaledVector(q,r1),q,i/N,1,1);
    if(i)g.quad(prev,id,id+1,prev+1);prev=id;
  }
}
function plant(palm){
  const stem=geometry(),crown=geometry(),r=rng(palm?85:105);
  if(palm){
    let bottom=v(0,0,0);
    for(let j=1;j<=6;j++){
      const t=j/6,top=v(.04*t*t,t*.845,0);
      branch(stem,bottom,top,.02-.006*t,.019-.006*t,7);bottom=top;
    }
    for(let i=0;i<19;i++){
      const phi=i*2.39996,tilt=.08+.94*i/18;
      const f=v(Math.cos(phi),0,Math.sin(phi)),side=v(-Math.sin(phi),0,Math.cos(phi));
      let old;
      for(let j=0;j<=8;j++){
        const q=j/8;
        const mid=bottom.clone().addScaledVector(f,(.33-.17*tilt)*q);
        mid.y+=q*(.19+.36*tilt)-q*q*(.43-.09*tilt);
        const normal=v(f.x*(q-.28),.73,f.z*(q-.28)).normalize();
        const pt=crown.vertex(mid.clone().addScaledVector(side,-.079),normal,0,q,.73+.26*tilt);
        crown.vertex(mid.clone().addScaledVector(side,.079),normal,1,q,.73+.26*tilt);
        if(j)crown.quad(old,old+1,pt+1,pt);old=pt;
      }
    }
  }else{
    const joint=v(.018,.38,0);
    branch(stem,v(0,0,0),joint,.032,.022,5);
    const tips=[];
    for(let i=0;i<4;i++){
      const a=i*TAU/4,ad=.17+.06*r(),tip=v(Math.cos(a)*ad,.55+.11*r(),Math.sin(a)*ad);
      branch(stem,joint,tip,.017,.005,3);tips.push(tip);
    }
    tips.push(v(0,.67,0));
    for(let k=0;k<tips.length;k++){
      const o=tips[k],rad=.20+.045*r();
      for(let i=0;i<5;i++){
        const ang=i*2.399963+k;
        const axis=v(Math.cos(ang),0,Math.sin(ang)),side=v(-axis.z,0,axis.x);
        const slant=.21+i*.39;
        const up=v(axis.x*Math.sin(slant),Math.cos(slant),axis.z*Math.sin(slant));
        const normal=v(axis.x,.8,axis.z).normalize();
        const p=o.clone().addScaledVector(up,-.12*rad),q=o.clone().addScaledVector(up,1.77*rad);
        const a=crown.vertex(p.clone().addScaledVector(side,-rad),normal,0,0,.64);
        crown.vertex(p.clone().addScaledVector(side,rad),normal,1,0,.7);
        crown.vertex(q.clone().addScaledVector(side,rad),normal,1,1,1);
        crown.vertex(q.clone().addScaledVector(side,-rad),normal,0,1,.94);
        crown.quad(a,a+1,a+2,a+3);
      }
    }
  }
  return [stem.finish(),crown.finish()];
}
function vegetation(group){
  const groups=[[],[]],r=rng(90210);
  function instance(x,y,type){
    const palm=type===1,bush=type===2;
    const h=bush?1.2+1.9*r():palm?8.2+4.7*r():6.4+7.2*r();
    const radius=(bush?1.6:palm?1.04:.92+.45*r())*h;
    const matrix=new T.Matrix4().makeRotationY(TAU*r());
    matrix.scale(v(radius,h,radius*(.9+.2*r())));matrix.setPosition(x,1.48,-y);
    const color=new T.Color().setHSL(.232+.061*r(),.30+.18*r(),(palm?.47:.38)+.11*r(),T.SRGBColorSpace);
    // The local planting pass replaces the western part of both mapped rows.
    if((x>-253&&x<-202&&y<-48&&y>-116&&Math.abs(.829*x-.56*y+141)<7)||
       (x<=-253&&x>-282&&y<-112&&y>-145&&Math.abs(x-y+137)<9))return;
    groups[Number(palm)].push({matrix,color});
  }
  for(const [,x,y,type] of data.points)instance(x,y,type);
  for(const [,type,points] of [...data.rows,...data.stands])for(const [x,y]of points)instance(x,y,type);
  // Camera-facing planted strips below the balcony wings in 49 and 54.
  // Keep gaps at the entrances. These are visual estimates of the beds.
  for(const [x,z,u,w] of [[41,197,73,151],[84,84,107,35],[119,-12,134,-65]]){
    for(let j=0;j<27;j++){
      const t=j/27,px=x+t*(u-x)+r()*3,pz=z+t*(w-z)+r()*3;
      instance(px,-pz,2);
      if(j%3===1)instance(px+1,-pz,0);
    }
  }
  for(let i=0;i<2;i++){
    const trees=groups[i];if(!trees.length)continue;
    const geometries=plant(i===1);
    const mats=[new T.MeshLambertMaterial({color:i?0x978d7d:0x756956,vertexColors:true}),
      new T.MeshLambertMaterial({map:frondMap(i===1),alphaTest:.39,forceSinglePass:true,side:T.DoubleSide,vertexColors:true})];
    // Split by 800 m cells so the frustum excludes most vegetation at pedestrian height.
    const tiles=new Map();
    for(const tree of trees){
      const p=tree.matrix.elements;
      const key=i?'palms':Math.floor(p[12]/800)+','+Math.floor(p[14]/800);
      if(!tiles.has(key))tiles.set(key,[]);
      tiles.get(key).push(tree);
    }
    for(const tile of tiles.values())for(let j=0;j<2;j++){
      const mesh=new T.InstancedMesh(geometries[j],mats[j],tile.length);
      mesh.name=(i?'Palms':'Leafy planting')+(j?' | foliage':' | woody structure');
      mesh.castShadow=true;mesh.receiveShadow=true;
      tile.forEach(({matrix,color},k)=>{mesh.setMatrixAt(k,matrix);if(j)mesh.setColorAt(k,color)});
      mesh.computeBoundingSphere();group.add(mesh);
    }
  }
}
// Bake soft ambient contact into a shared map in local metres. The same AO
// is sampled by paths, roads and the base ground, including at their seams.
function groundContact(group,blocks){
  if(typeof document==='undefined')return;
  const c=document.createElement('canvas'),size=2048,range=4800;
  c.width=c.height=size;
  const ctx=c.getContext('2d');
  if(!ctx)return;
  const scale=size/range;
  ctx.fillStyle='#fff';ctx.fillRect(0,0,size,size);
  ctx.setTransform(scale,0,0,-scale,1900*scale,3100*scale);
  ctx.lineJoin='round';
  const edges=new Path2D();
  for(const [,height,base,ring] of blocks){
    if(base>2||height<2)continue;
    edges.moveTo(...ring[0]);
    for(let i=1;i<ring.length;i++)edges.lineTo(...ring[i]);
    edges.closePath();
  }
  for(const [width,weight] of [[32,.075],[17,.11],[8,.18],[3,.23]]){
    ctx.strokeStyle='rgba(0,0,0,'+weight+')';ctx.lineWidth=width;ctx.stroke(edges);
  }
  for(const m of group.children){
    if(!m.isInstancedMesh||!m.name.endsWith('woody structure'))continue;
    const a=m.instanceMatrix.array;
    for(let i=0;i<a.length;i+=16){
      const x=a[i+12],north=-a[i+14],r=Math.max(2,a[i+5]*.53);
      const dark=ctx.createRadialGradient(x,north,0,x,north,r);
      dark.addColorStop(0,'rgba(0,0,0,.65)');
      dark.addColorStop(.35,'rgba(0,0,0,.31)');
      dark.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=dark;ctx.fillRect(x-r,north-r,2*r,2*r);
    }
  }
  const ao=new T.CanvasTexture(c);ao.channel=1;
  for(const mesh of group.children){
    if(mesh.isInstancedMesh)continue;
    const p=mesh.geometry.attributes.position,uv=new Float32Array(p.count*2);
    for(let i=0;i<p.count;i++){
      uv[i*2]=(1900+p.getX(i))/range;
      uv[i*2+1]=(range-3100-p.getZ(i))/range;
    }
    mesh.geometry.setAttribute('uv1',new T.BufferAttribute(uv,2));
    mesh.material.aoMap=ao;mesh.material.aoMapIntensity=.88;
  }
}
export function createLandscape(scene,site,resources={},blocks=site.buildings){
  const group=new T.Group();group.name='Singapore | mapped ground and planting';scene.add(group);
  function mesh(name,g,mat){
    const obj=new T.Mesh(g,mat);obj.name=name;obj.receiveShadow=true;group.add(obj);
    return obj;
  }
  const paving=surface(resources,'grey_tiles',2.2,0xbfcfe3,.84,.44);
  const grass=surface(resources,'leafy_grass',2,0x93dfae,.91,.51);
  const asphalt=surface(resources,'asphalt_02',3,0x888e96,.91,.46);
  const walks=surface(resources,'grey_tiles',2.2,0xf5f8ff,.78,.57);
  const deck=surface(resources,'wood_floor_deck',1.8,0x89908a,.72);
  const cycle=surface(resources,'asphalt_02',3,0xa6a9a8,.91);
  // Reduce the red cast in the distant paths relative to the neutral
  // weathered timber visible in the promenade views.
  deck.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float grain=dot(diffuseColor.rgb,vec3(.29,.58,.13));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.18,1.01,.84)*grain,.68);
    `)
  };
  const roadARM=texture(resources,'asphalt_02_arm_1k.jpg',3,false);
  asphalt.roughnessMap=roadARM;
  const tileARM=texture(resources,'grey_tiles_arm_1k.jpg',2.2,false);
  paving.roughnessMap=tileARM;walks.roughnessMap=tileARM;
  varyGround(grass,.15);varyGround(paving,.045);paintRoad(asphalt);
  const floor=(name,arr,h,mat)=>{
    const geo=new T.ExtrudeGeometry(arr.map(sheet),{depth:h,bevelEnabled:false});
    mesh(name,geo.rotateX(-PI/2),mat);
  };
  floor('Mapped land',site.land,1.5,paving);
  floor('Mapped public parks',site.parks.map(p=>[p]),1.53,grass);
  const green=new T.ShapeGeometry(data.green.map(([,poly])=>sheet(poly)));
  mesh('Garden and grass boundaries',green.rotateX(-PI/2).translate(0,1.535,0),grass);
  const streets=ribbonBatch(),streams=[ribbonBatch(),ribbonBatch(),ribbonBatch()];
  for(const [,width,lanes,bridge,pts] of data.roads)streets.line(pts,width,bridge?1.65:1.57,lanes);
  for(const [,width,kind,pts] of data.walks)streams[kind].line(pts,width,1.61,0,kind===2);
  mesh('Above-ground roads | approximate width',streets.finish(),asphalt);
  [walks,cycle,deck].forEach((mat,index)=>{
    mesh(['Footpaths','Asphalt paths','Timber boardwalks'][index],streams[index].finish(),mat);
  });
  vegetation(group);
  groundContact(group,blocks);
  return group;
}

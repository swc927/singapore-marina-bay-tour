// Raffles Place and the opposite quay. See CITY18.md for photograph
// coordinates, facade assumptions and map attribution.
import * as T from 'three';

const register=new Map([
  // ID, style, storey count or 0 for a visual pitch, bay width, detail crop
  // (left,top,right,bottom) on photo 26. Only glass without signage is used.
  [1075240988,[1,32,1.58,1052,89,1111,237]], // Maybank
  [172916312,[2,36,2.58,1197,99,1241,185]],  // Bank of China
  [106193384,[3,42,1.51]],                   // Six Battery Road
  [46595384,[4,0,1.43,744,257,794,277]],     // 21 Collyer Quay
  [406900505,[5,0,1.42,824,156,852,208]],    // MYP Centre upper volume
  [46595418,[5,48,1.5,784,121,805,196]],     // Singapore Land Tower
  [46595385,[4,0,1.44,864,262,888,300]],
  [172915353,[6,0,1.68]],                    // Collyer Quay Centre
  [172915363,[6,0,1.68]],
  [407926397,[6,0,1.68]],
  [106193388,[3,33,1.39]],
  [46595387,[7,43,1.54,572,153,610,266]],    // Ocean Financial Centre
  [1566589608,[7,40,1.54,572,153,610,266]],
  [679032154,[8,0,1.67,414,361,458,405]],    // OUE Bayfront
  [325793771,[9,70,1.26,310,249,349,400]],   // The Sail
  [325793747,[9,63,1.26,310,249,349,400]],
  [172915345,[5,50,1.61,433,211,456,249]],
  [325793773,[2,63,2.5]],
  [172931401,[10,3,1.52]],                   // Waterboat House
]);

// The 242 m overall site outline includes the plaza and podium. Extruding
// that footprint would hide the two curved wings and their lower volumes.
// The single Maybank outline already covers both of the internal divisions.
export function distinctVolumes(ids,id){
  if(id===172915346&&[46595387,1566589606,1566589607,1566589608].every(k=>ids.has(k)))return false;
  if((id===325793730||id===1075553558)&&ids.has(1075240988))return false;
  return true;
}
export const recropped=id=>[1075240988,46595384,46595385,46595387,172915353,325793771,325793747].includes(id);

export function profileHeight(id,x,z,top){
  // High end of the mapped 30 m skillion faces east-northeast.
  if(id===46595387){
    const along=.8660254*(x+924)-.5*(z-99);
    return top-30+30*T.MathUtils.clamp(along/70,0,1)
  }
  if(id===325793771)return top-34*T.MathUtils.clamp((x+822)/64,0,1);
  if(id===325793747)return top-17*T.MathUtils.clamp((z-337)/43,0,1);
  return top
}

export function describeBlock(body,id,base,top,type){
  const pos=body.attributes.position;
  const known=register.get(id);
  const random=((id%1709)*.61803398875)%1;
  const n=pos.count;
  // Styles 11 and 12 are an inferred office grid and a punched masonry
  // elevation. Keep the special landmarks and cut-through podiums unchanged.
  const fallback=type===0?11:type===2&&top-base>5.8?12:0;
  const [style,levels,width,x1=0,y1=0,x2=0,y2=0]=known||
    [fallback,0,1.26+.9*random];
  const floor=(top-base)/(levels||Math.max(2,Math.round((top-base)/(3.44+random*.86))));
  const detail=new Float32Array(n*4),samples=new Float32Array(n*4);
  const shape=[style,floor,width,random],crop=[x1/1280,1-y2/573,x2/1280,1-y1/573];
  const roof=id===46595387||id===325793771||id===325793747;
  for(let j=0;j<n;j++){
    if(roof&&pos.getY(j)>top+1.45)pos.setY(j,1.5+profileHeight(id,pos.getX(j),pos.getZ(j),top));
    detail.set(shape,j*4);samples.set(crop,j*4)
  }
  if(roof)body.computeVertexNormals();
  body.setAttribute('building',new T.BufferAttribute(detail,4));
  body.setAttribute('glassCrop',new T.BufferAttribute(samples,4));
}

// Existing wall triangles share one shader per base material. Avoid a draw
// call per window and filter thin bars as the projected pixel size grows.
export function facadeLighting(materials,photos){
  const day={value:1},night={value:0};
  const skyline=photos['32'],glass=photos['26'],clouds=photos.cloudWest||photos['01'];
  if(!skyline||!glass||!clouds)return ()=>{};
  for(const mat of materials){
    mat.userData.mirrorGlass='wallMask * mix(.38, pane, resolve)';
    mat.customProgramCacheKey=()=> 'singapore-glass-18';
    mat.onBeforeCompile=s=>{
      Object.assign(s.uniforms,{streetDay:day,streetNight:night,cityPhoto:{value:glass},
        eveningCity:{value:skyline},cityCloud:{value:clouds}});
      const shared='varying vec4 frameData; varying vec4 paneData; varying vec3 wallPosition;\n';
      s.vertexShader=shared+'attribute vec4 building; attribute vec4 glassCrop;\n'+s.vertexShader
        .replace('#include <begin_vertex>',`#include <begin_vertex>
          wallPosition=position;frameData=building;paneData=glassCrop;`);
      s.fragmentShader=shared+`
        uniform sampler2D cityPhoto,eveningCity,cityCloud;
        uniform float streetDay,streetNight;
        float paneHash(vec2 key){
          vec3 p=fract(vec3(key.xyx)*vec3(.1031,.103,.0973));
          p+=dot(p,p.yzx+33.33);
          return fract((p.x+p.y)*p.z);
        }
        float edgeCoverage(float phase,float width,float pixel){
          return 1.-smoothstep(width-.44*pixel,width+.44*pixel,abs(phase));
        }
      `+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 worldNormal=transformNormalByInverseViewMatrix(normal,viewMatrix);
        vec3 look=transformDirectionByInverseViewMatrix(reflect(-normalize(vViewPosition),normal),viewMatrix);
        float kind=floor(frameData.x+.5);
        float buildingSeed=frameData.w;
        vec2 onWall=vec2(dot(wallPosition.xz,vec2(worldNormal.z,-worldNormal.x)),wallPosition.y-1.5);
        vec2 bay=onWall/frameData.zy+vec2(buildingSeed*8.,0.);
        vec2 pixel=max(fwidth(bay),vec2(.001));
        vec2 cell=floor(bay),f=fract(bay)-.5;
        float unit=paneHash(cell+buildingSeed*100.);
        float suite=paneHash(vec2(floor(cell.x/4.),cell.y)+buildingSeed*24.);
        float resolve=1.-smoothstep(.45,1.9,max(pixel.x,pixel.y));
        float floorFade=1.-smoothstep(.24,1.2,pixel.y);
        float horizontal=(kind==1.)?.14:(kind==4.||kind==6.)?.103:(kind==7.||kind==8.)?.064:.045;
        bool masonry=kind==2.||kind==10.||kind==12.;
        float band=edgeCoverage(.5-abs(f.y),horizontal,pixel.y);
        float vertical=edgeCoverage(.5-abs(f.x),kind==3.?.083:.027,pixel.x);
        float pane=edgeCoverage(f.x,masonry?.306:.451,pixel.x)*edgeCoverage(f.y,masonry?.284:.39,pixel.y);
        float reflectionX=.5+.43*sin(atan(look.x,look.z)+.0006*wallPosition.x+.06*buildingSeed);
        vec2 region=vec2(reflectionX,clamp(.43+look.y*.59+.075*buildingSeed,.06,.94));
        vec3 cloud=texture2D(cityCloud,region).rgb;
        vec3 skylineTint=texture2D(eveningCity,vec2(reflectionX,.38+.24*look.y)).rgb;
        vec2 detailUV=abs(fract(onWall/vec2(38.,74.)+.34*buildingSeed)*2.-1.);
        vec3 fragment=texture2D(cityPhoto,mix(paneData.xy,paneData.zw,detailUV)).rgb;
        float grazing=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
        float brightness=.69+.27*buildingSeed+.22*worldNormal.x-.09*worldNormal.z;
        vec3 steel=mix(vec3(.038,.068,.084),vec3(.095,.16,.206),buildingSeed);
        if(kind==1.)steel=vec3(.045,.093,.18);
        if(kind==4.||kind==7.)steel=vec3(.05,.1,.093);
        if(kind==5.)steel=vec3(.041,.057,.089);
        if(kind==8.)steel=vec3(.018,.024,.035);
        if(kind==9.)steel=vec3(.105,.149,.179);
        float flicker=.77+.33*suite+.26*unit;
        vec3 skin=steel*(.41+.67*streetDay)*brightness;
        float hasCrop=step(.001,paneData.x);
        skin=mix(skin,fragment*brightness*(.31+.71*streetDay),hasCrop*.44);
        skin*=mix(1.,flicker,resolve);
        skin+=cloud*(.023+.097*grazing)*streetDay;
        skin+=skylineTint*(.081+.48*streetNight);
        vec3 concrete=outgoingLight*vec3(.97,.97,.915)+vec3(.045,.046,.041)*streetDay;
        vec3 aluminium=mix(vec3(.45,.48,.5),vec3(.71,.715,.67),buildingSeed);
        aluminium*=.043+streetDay*(.63+.22*worldNormal.x);
        vec3 sill=kind==1.||kind==6.||kind==4.?aluminium:kind==7.?aluminium*.59:skin*.42;
        vec3 front=mix(skin,sill,mix(2.*horizontal,band,floorFade));
        front=mix(front,kind==3.?aluminium:skin*.27,vertical*resolve);
        if(masonry)front=mix(concrete,skin,mix(.39,pane,resolve));
        float occupied=step(.735,suite*.68+unit*.32);
        vec3 room=mix(vec3(.47,.68,.82),vec3(1.,.71,.34),step(.36,unit));
        front+=room*streetNight*mix(.021,occupied*pane*(.24+.92*unit),resolve);
        front+=outgoingLight*(masonry?.08:.16);
        // At strait distances a pane falls below a pixel. Keep suites and
        // plant bands legible at a broader scale as fine frames fade away.
        float farWall=smoothstep(850.,1920.,length(vViewPosition))*(1.-resolve);
        vec2 groupBay=bay/vec2(6.,3.);
        float blockLight=paneHash(floor(groupBay)+buildingSeed*107.);
        float shade=paneHash(vec2(floor(groupBay.x*.65),buildingSeed));
        float plant=edgeCoverage(abs(fract(bay.y*.076+.38*buildingSeed)-.5),.043,.076*pixel.y);
        front*=1.+farWall*((shade-.5)*.46+(blockLight-.5)*.24-.34*plant);
        front+=room*farWall*streetNight*.17*smoothstep(.68,.92,blockLight)*(1.-plant);
        float wallMask=step(.5,kind)*(1.-smoothstep(.055,.27,abs(worldNormal.y)));
        outgoingLight=mix(outgoingLight,front,wallMask);
        #include <opaque_fragment>`);
    }
  }
  return (d,n)=>{day.value=d;night.value=n}
}

// Project the sills, fins and crown rims off the original building planes.
// Two batches cover the coloured cladding and the narrow luminous accents.
export function quayDetails(scene,rings){
  const V=(x,y,z)=>new T.Vector3(x,y,z),lerp=(a,b,t)=>a.clone().lerp(b,t);
  const metal=new T.MeshStandardMaterial({color:0xffffff,metalness:.24,roughness:.47,vertexColors:true});
  const luminous=new T.MeshStandardMaterial({color:0xded7c6,roughness:.42,emissive:0xffdcaa,emissiveIntensity:0});
  const off=[],on=[];
  const shades=new Map();
  function bar(a,b,width,depth,colour){
    const d=b.clone().sub(a),length=d.length();
    if(length<.01)return;
    d.normalize();
    const h=Math.abs(d.y)>.99?V(1,0,0):V(-d.z,0,d.x).normalize();
    const v=h.clone().cross(d);
    const matrix=new T.Matrix4().makeBasis(d,v,h).scale(V(length,depth,width)).setPosition(lerp(a,b,.5));
    if(colour&&!shades.has(colour))shades.set(colour,new T.Color(colour));
    (colour?off:on).push([matrix,shades.get(colour)])
  }
  const grey=0x9ca9ad,pale=0xdeddd5,shadow=0x282e36;
  function edges(id,top,fn){
    const ring=rings.get(id);
    if(!ring)return;
    const side=T.ShapeUtils.isClockWise(ring)?1:-1;
    ring.forEach((a,i)=>{
      const b=ring[(i+1)%ring.length],len=a.distanceTo(b);
      if(len<.12)return;
      const outward=V((a.y-b.y)*side/len,0,(a.x-b.x)*side/len);
      const p=(u,y,r=.1)=>V(T.MathUtils.lerp(a.x,b.x,u),y+1.5,-T.MathUtils.lerp(a.y,b.y,u)).addScaledVector(outward,r);
      const cap=(u,dy=0)=>{
        const q=p(u,0);
        q.y+=profileHeight(id,q.x,q.z,top)+dy;return q
      };
      const stripe=(y,w,d,c,r=.11)=>bar(p(0,y,r),p(1,y,r),w,d,c);
      fn({i,len,p,cap,stripe})
    })
  }
  edges(1075240988,175,({p,stripe,cap})=>{
    // Champagne-coloured penthouse with deep vertical corner trims.
    stripe(167.65,.54,14.5,0xa89174);
    stripe(160.1,.62,.64,shadow);stripe(158.86,.6,.22);
    stripe(175,.69,.91,0x887c6a);
    for(let k=0;k<3;k++)stripe(173.7-.48*k,.64,.17,shadow);
    bar(p(0,3),cap(0),.83,.86,pale)
  });
  edges(46595387,245,({p,len,cap,stripe})=>{
    bar(cap(0),cap(1),.95,.88,pale);
    bar(cap(0,-1.05),cap(1,-1.05),.56,.17);
    for(let k=0;k<Math.ceil(len/3.7);k++){
      const u=k/Math.ceil(len/3.7);
      bar(p(u,194),cap(u),.22,.29,pale)
    }
    for(const y of [48,92,137,179,194,208,212])stripe(y,.64,.47,grey)
  });
  for(const [id,height] of [[325793771,245],[325793747,215]]){
    edges(id,height,({cap,p,stripe})=>{
      bar(cap(0),cap(1),.43,.58,pale);
      bar(cap(0,-1.1),cap(1,-1.1),.32,.13);
      bar(p(0,14),cap(0),.19,.23,grey);
      for(let y=15;y<height-34;y+=16.7)stripe(y,.26,.27,grey)
    })
  }
  for(const [id,top,base,pitch] of [
    [46595384,95,1,7.7],[46595385,55,0,8.5],[406900505,148,92,8.5],
    [46595418,190,4,5.2],[172916312,168,2,5.8],[106193384,174,0,4.9],
    [325793773,283,1,6.5],[172915353,179,16,12.5],[679032154,100,0,9]
  ]){
    edges(id,top,({p,len,stripe})=>{
      const stone=id===172916312||id===325793773;
      const skin=stone?pale:id===679032154?shadow:grey;
      const n=Math.max(1,Math.round(len/pitch));
      for(let i=0;i<n;i++){
        const u=i/n;
        bar(p(u,base),p(u,top),stone?.56:.18,stone?.71:.24,skin)
      }
      stripe(top-.47,.53,.92,skin);
      stripe(top-2.2,.52,.31,shadow);
      if(id!==172916312)stripe(top-1.18,.4,.13);
      if(id===46595384||id===679032154){
        for(let h=10;h<top-2;h+=9.5)stripe(h,.32,.24,skin)
      }
    })
  }
  // MYP Centre has an open mechanical storey (43–51 m). Retain the
  // twelve mapped columns, too small for the original site area filter.
  if(rings.has(406900505))for(const [x,z] of [
    [-841.73,-105.66],
    [-841.13,-111.37],
    [-840.24,-118.46],
    [-839.71,-122.56],
    [-874.00,-106.78],
    [-874.45,-118.73],
    [-858.19,-133.30],
    [-851.66,-135.98],
    [-867.77,-129.27],
    [-862.57,-131.35],
    [-872.60,-127.05],
    [-877.45,-124.81]
  ])bar(V(x,1.5,z),V(x,78.5,z),.84,.77,0xc2bebc);
  edges(172931401,11,({p,len,stripe,i})=>{
    for(const h of [1.2,4.12,7.75,10.84]){
      stripe(h,.84,.38,pale);stripe(h-.37,.64,.17,0x877966)
    }
    const n=Math.max(1,Math.round(len/1.84));
    for(let k=0;k<n;k++)for(const h of [1.61,4.87,8.32]){
      bar(p((k+.13)/n,h+.74,.15),p((k+.87)/n,h+.74,.15),.22,1.59,0x31424a);
      bar(p((k+.5)/n,h,.29),p((k+.5)/n,h+1.58,.29),.068,.078,pale)
    }
    if(i>8&&i<17){
      stripe(11.47,.43,.94,pale);
      stripe(11.98,.59,.18,0xa59f92)
    }
  });
  function add(batch,material,name){
    if(!batch.length)return;
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),material,batch.length);
    mesh.name=name;mesh.receiveShadow=true;
    batch.forEach(([matrix,c],i)=>{
      mesh.setMatrixAt(i,matrix);if(c)mesh.setColorAt(i,c)
    });
    mesh.computeBoundingSphere();scene.add(mesh)
  }
  add(off,metal,'Quay | cladding and masonry');
  add(on,luminous,'Quay | roof lighting');
  return (day,night)=>{luminous.emissiveIntensity=night*1.86}
}

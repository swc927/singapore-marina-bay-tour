// Tower 1, southern porte-cochère. Coordinates in metres in the hotel group.
// s runs along the south face from the west wall, d points out to Sheares Link.
import * as T from 'three';
import {tower,levels,width} from './sandsprofile.js';

const {p,rear}=tower(0);
const pt=(s,d,y=0)=>p(.5+(27.5+d)/width(y),s,y);
const treeRows=[[19.8,28.6,24.2],[36.3,67.8,24.2],[2,13,8.8],[54,64,3.25]];
function sites(step){
  const positions=[];
  for(const [start,end,d] of treeRows){
    const a=Math.min(start,end),b=Math.max(start,end),n=Math.ceil((b-a)/step);
    for(let i=0;i<n;i++){
      const v=pt(a+(b-a)*(i+.5)/n,d);
      positions.push([v.x,v.z,1.88])
    }
  }
  return positions
}
export const arrivalBeds=sites(5.2),arrivalBorder=sites(1.07);

export function addArrival(group,photos={},resources={}){
  const batches=[],dimmers=[];
  function bin(name,color,params={},flags=''){
    const material=new T.MeshStandardMaterial({
      color,side:T.DoubleSide,roughness:.64,metalness:.06,vertexColors:true,...params
    });
    material.name='Arrival | '+name;
    if(material.transparent)material.forceSinglePass=true;
    const b={material,flags,x:[],uv:[],uv1:[],c:[],idx:[]};batches.push(b);return b
  }
  function glow(m,tint,strength){
    m.material.emissive.setHex(tint);dimmers.push([m.material,strength]);return m
  }
  function quad(m,a,b,c,d,k=1,uv,uv1){
    const j=m.x.length/3;
    for(const v of [a,b,c,d]){m.x.push(v.x,v.y,v.z);m.c.push(k,k,k)}
    m.idx.push(j,j+1,j+2,j,j+2,j+3);
    if(uv)m.uv.push(...uv.flat());
    if(uv1)m.uv1.push(...uv1.flat())
  }
  function box(m,l,r,a,b,h,t,k=1){
    const A=pt(l,a,h),B=pt(r,a,h),C=pt(r,b,h),D=pt(l,b,h);
    const E=pt(l,a,t),F=pt(r,a,t),G=pt(r,b,t),I=pt(l,b,t);
    quad(m,A,B,F,E,k);quad(m,B,C,G,F,k);quad(m,C,D,I,G,k);
    quad(m,D,A,E,I,k);quad(m,E,F,G,I,k);quad(m,A,D,C,B,k*.73)
  }
  function rod(m,A,B,r,k=1,n=6){
    const a=pt(...A),b=pt(...B),axis=b.clone().sub(a).normalize();
    const x=new T.Vector3().crossVectors(axis,Math.abs(axis.y)>.96?new T.Vector3(0,0,1):new T.Vector3(0,1,0)).normalize();
    const z=axis.clone().cross(x);
    const vertex=i=>x.clone().multiplyScalar(r*Math.cos(i*2*Math.PI/n)).addScaledVector(z,r*Math.sin(i*2*Math.PI/n));
    let v=vertex(0);
    for(let i=1;i<=n;i++){
      const w=vertex(i);
      quad(m,a.clone().add(v),a.clone().add(w),b.clone().add(w),b.clone().add(v),k);
      if(n>6&&i%2===0)quad(m,b,b.clone().add(vertex(i-2)),b.clone().add(v),b.clone().add(w),k);
      v=w
    }
  }
  function map(key,colour=false){
    const texture=resources[key+'_1k.jpg']?.clone();
    if(!texture)return null;
    texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.anisotropy=8;
    texture.colorSpace=colour?T.SRGBColorSpace:T.NoColorSpace;texture.needsUpdate=true;
    return texture
  }
  const steel=bin('polished steel',0xb6c2c9,{metalness:.73,roughness:.24},'solid');
  const white=bin('aluminium webs',0xe4e3dc,{roughness:.36,metalness:.26},'solid');
  const fascia=bin('gallery slabs',0xe2dcd3,{roughness:.51},'solid');
  const trim=bin('frame shadow',0x202b2c,{roughness:.39,metalness:.47},'thin');
  const lamps=glow(bin('paired soffit lights',0xf8e6bf,{},'thin'),0xffe3af,4.2);
  const gold=glow(bin('canopy lettering',0xe1b679,{metalness:.43,roughness:.39},'thin'),0xffebc3,2.4);
  const tiles=bin('marble apron',0xf6eede,{map:map('grey_tiles_diff',true),normalMap:map('grey_tiles_nor_gl'),
    normalScale:new T.Vector2(.32,.32),roughness:.31,metalness:.14},'walk');
  const stone=bin('drive pavers',0x959799,{map:map('grey_tiles_diff',true),normalMap:map('grey_tiles_nor_gl'),
    normalScale:new T.Vector2(.92,.92),roughness:.85},'walk');
  const edge=bin('kerb',0xb8b7af,{},'solid');
  const soil=bin('planting troughs',0x433e29,{roughness:.98});
  const lines=bin('crossings',0xece8dd,{roughness:.81},'thin');
  const canopy=bin('canopy glass',0xafc8ce,{roughness:.24,metalness:.29,opacity:.44,transparent:true,depthWrite:false},'solid');
  const amber=photos['63']?.clone();
  if(amber){amber.colorSpace=T.SRGBColorSpace;amber.channel=1;amber.needsUpdate=true}
  const glass=glow(bin('glass atrium',0xe0eeed,{map:photos['62']??null,roughness:.22,metalness:.31,
    emissiveMap:amber??null},'solid'),0xffe6b5,amber?.53:.19);
  const door=glow(bin('door glazing',0xacd3db,{map:photos['62']??null,metalness:.36,
    roughness:.17,emissiveMap:amber??null},'solid'),0xffd7a5,amber?.33:.13);
  const panes=[canopy,steel,tiles,stone];
  const gain={value:1};
  // Low-cost wash from the door lamps and the rows of canopy lights on
  // the textured surfaces, with a stronger patch at each pair of lamps.
  const floorLight=`
    float daylight=arrivalDay;
    vec2 sd=vMapUv*ARRIVAL_TILE;
    vec2 lamp=mod(sd-vec2(12.,.15),vec2(3.,5.3))-vec2(1.5,2.65);
    float falloff=exp(-.19*dot(lamp,lamp));
    float limit=(1.-smoothstep(50.,56.,sd.x))*smoothstep(12.,18.,sd.x);
    float wash=exp(-.18*max(0.,sd.y-2.));
    outgoingLight+=diffuseColor.rgb*vec3(1.,.76,.49)*limit*(1.-daylight)*(.28+.7*falloff+.46*wash);
  `;
  if(photos['01'])for(const pane of panes){
    const floor=pane===stone||pane===tiles;
    const groundLight=floor&&pane.material.map?floorLight.replace('ARRIVAL_TILE',pane===tiles?'2.3':'.81'):'';
    const power='.06';
    pane.material.customProgramCacheKey=()=>groundLight+power;
    pane.material.onBeforeCompile=shader=>{
      shader.uniforms.arrivalSky={value:photos['01']};shader.uniforms.arrivalDay=gain;
      shader.fragmentShader='uniform sampler2D arrivalSky;uniform float arrivalDay;\n'+shader.fragmentShader.replace(
        '#include <opaque_fragment>',`
        vec3 eyeDir=normalize(vViewPosition);
        vec3 bounce=inverseTransformDirection(reflect(-eyeDir,normal),viewMatrix);
        float azimuth=fract(.314+atan(bounce.x,-bounce.z)/6.2831853);
        float tilt=.495+asin(clamp(bounce.y,-1.,1.))*.31831;
        float fresnel=pow(1.-clamp(abs(dot(eyeDir,normal)),0.,1.),3.);
        vec3 colour=texture2D(arrivalSky,vec2(azimuth,clamp(tilt,.36,.96))).rgb;
        outgoingLight+=colour*arrivalDay*(${power}+.28*fresnel+.26*metalnessFactor)*(1.-roughnessFactor);
        ${groundLight}
        #include <opaque_fragment>`)
    }
  }

  // The entrance is on the short end of Tower 1. Compare 62 with the
  // reverse night view in 63. Use only the glazing between the galleries.
  const dayUV=(s,t)=>[(420+62*s+8*t-14*t*s)/1280,1-(513+7*s-41*t)/849];
  const doorUV=(s,t)=>[(425+30*s)/1280,1-(452+5*s-10*t)/849];
  const litUV=(s,t)=>[(144+104*s)/1280,1-(140-44*s-42*t)/857];
  function lightwell(m,a,b,c,d,shade=1,rev=false){
    const strip=fn=>[fn(0,0),fn(1,0),fn(1,1),fn(0,1)];
    quad(m,a,b,c,d,shade,strip((u,v)=>(m===door?doorUV:dayUV)(rev?1-u:u,v)),strip((u,v)=>litUV(rev?1-u:u,v)))
  }
  const gallery=(u,d,y)=>pt(T.MathUtils.lerp(13,rear(y)-13,u),d,y);
  for(let i=0;i<14;i++){
    const lo=levels[i],hi=levels[i+1],n=Math.max(1,Math.round((rear(lo)-26)/4.4));
    for(let j=0;j<n;j++){
      const a=j/n,b=(j+1)/n;
      lightwell(glass,gallery(a,.17,lo),gallery(b,.17,lo),gallery(b,.17,hi),gallery(a,.17,hi),
        (i<2?1.75:1.26)*(.87+.18*Math.sin(j*43+i)),j%2===0)
    }
    // The side galleries recede as the two tower slabs meet.
    for(const s of [0,1]){
      const panel=(f,d,y)=>gallery(s,d,y).add(pt((s===0?1:-1)*f,0).sub(pt(0,0)));
      const w=Math.min(3.1,(rear(hi)-26)*.25);
      const face=(u,v,d,k)=>quad(fascia,panel(0,d,u),panel(w,d,u),panel(w,d,v),panel(0,d,v),k);
      face(lo,lo+1.02,1.78,.91);
      for(const y of [lo,lo+1.02])quad(fascia,panel(0,.16,y),panel(w,.16,y),panel(w,1.78,y),panel(0,1.78,y),y===lo?.57:1);
      quad(fascia,panel(w,.16,lo),panel(w,1.78,lo),panel(w,1.78,lo+1.02),panel(w,.16,lo+1.02));
      for(let j=0;j<=3;j++){
        const u=w*j/3;
        quad(trim,panel(u,.24,lo+1.02),panel(u+.037,.24,lo+1.02),panel(u+.037,.24,lo+1.62),panel(u,.24,lo+1.62))
      }
      const a=gallery(s,1.9,lo),b=gallery(s,1.9,hi),c=gallery(s,2.65,hi);
      quad(white,a,b,c,gallery(s,2.65,lo));
      for(const y of [lo,lo+.57*(hi-lo)]){
        const x=(s===0?13:rear(y)-13);
        rod(white,[x,1.7,y],[x,2.59,y+.67],.066)
      }
    }
    rod(trim,[13,.284,lo],[rear(lo)-13,.284,lo],.051);
  }
  const cap=levels[14];
  box(fascia,13,rear(cap)-13,.17,2.72,cap-.42,cap,.82);
  for(let s=14.5;s<52;s+=1.56){
    let y=0;
    while(rear(y+.1)-13>s&&y+.1<cap)y+=.1;
    rod(trim,[s,.284,0],[s,.284,y],.036)
  }
  for(const s of [18,24,30,36,42,48]){
    lightwell(door,pt(s,.41,.26),pt(s+5.9,.41,.26),pt(s+5.9,.41,4.85),pt(s,.41,4.85),1.24,s%4===0);
    box(steel,s-.071,s+.071,.40,.6,.26,4.9,.75);
  }
  // Slender framed automatic door leaves and side lights, kept closed.
  for(const centre of [24.4,33,41.6]){
    for(let j=-2;j<2;j++){
      const x=centre+j*1.44,d=Math.abs(j+.5)<1?.87:.66;
      lightwell(door,pt(x,d,.26),pt(x+1.44,d,.26),pt(x+1.44,d,3.38),pt(x,d,3.38),1.05,j<0);
      for(const u of [x,x+1.44])box(steel,u-.026,u+.026,d,d+.065,.26,3.4);
      for(const y of [.26,3.27])box(steel,x,x+1.44,d,d+.065,y,y+.11);
      box(trim,x,x+1.44,d+.002,d+.009,1.41,1.49)
    }
    box(steel,centre-3.05,centre+3.05,.35,1.06,3.38,3.69);
    box(lamps,centre-2.84,centre+2.84,1.06,1.075,3.39,3.42);
    box(trim,centre-2.1,centre+2.1,.98,2.28,.261,.275)
  }

  // Glass visor and tapered steel cantilevers. The diagonal hanging
  // webs, paired lamps, outer purlin and upper lettering are separate.
  const eave=d=>7.72+d*.042;
  for(let i=0;i<=14;i++){
    const s=12+i*3;
    const flange=(x,d,h)=>pt(x,d,eave(d)-h);
    for(const side of [-.073,.073]){
      const x=s+side;
      quad(white,flange(x,.10,0),flange(x,18.8,0),flange(x,18.8,.12),flange(x,.10,.98),.86);
    }
    quad(white,flange(s-.103,.1,.98),flange(s+.103,.1,.98),flange(s+.103,18.8,.12),flange(s-.103,18.8,.12));
    rod(white,[s,.1,eave(.1)],[s,18.8,eave(18.8)],.121);
    if(i===14)break;
    for(let j=0;j<7;j++){
      const a=.15+j*2.65,b=a+2.65;
      quad(canopy,flange(s,a,-.035),flange(s+3,a,-.035),flange(s+3,b,-.035),flange(s,b,-.035),.83+.11*(j%2));
      rod(white,[s,a,eave(a)],[s+3,a,eave(a)],.072);
      rod(trim,[s+1.5,a,eave(a)],[s+1.5,b,eave(b)],.026);
      if(j<4){
        rod(white,[s,a,eave(a)-.85+.04*a],[s+3,b,eave(b)],.059);
        rod(white,[s+3,a,eave(a)-.85+.04*a],[s,b,eave(b)],.059);
      }
      if(j%2===1){
        const y=eave(a)-.52;
        rod(white,[s+1.5,a,y],[s+1.5,a,eave(a)],.023);
        box(trim,s+1.31,s+1.69,a-.093,a+.093,y-.076,y+.035);
        for(const u of [s+1.42,s+1.58])rod(lamps,[u,a,y-.071],[u,a,y-.102],.061,1,10)
      }
    }
  }
  box(white,11.91,54.09,18.61,18.85,8.32,8.55);
  box(trim,11.89,54.11,18.62,18.88,8.55,8.61);
  // Lettering read from 62 and 63. Narrow raised champagne-metal strokes.
  const glyphs={
    M:['0009448980'],A:['004980','1474'],R:['00096988866505','4580'],
    I:['4049'],N:['00098089'],B:['00096988866505','6584816000'],
    Y:['094589','4540'],S:['89190806157584817000'],D:['00095988815000'],
    H:['0009','8089','0484'],O:['107081887919080110'],T:['0989','4940'],E:['79090070','0464'],L:['090080']
  };
  const words='MARINA BAY SANDS HOTEL';
  let pen=33-words.length*.62;
  for(const ch of words){
    for(const path of glyphs[ch]||[]){
      const pos=(i,d)=>[pen+Number(path[i])*.102,d,8.68+Number(path[i+1])*.151];
      for(let i=0;i+3<path.length;i+=2){
        rod(trim,pos(i,18.66),pos(i+2,18.66),.087);
        rod(gold,pos(i,18.732),pos(i+2,18.732),.066)
      }
    }
    pen+=1.24
  }

  // Square pavers, continuous kerb and walkable ramp onto the apron.
  // Heights clear the road and footway layers drawn from the map.
  function patch(m,x,z,d,e,y,t,scale,k=1){
    const uv=(s,f)=>[s/scale,f/scale];
    quad(m,pt(x,d,y),pt(z,d,y),pt(z,e,t),pt(x,e,t),k,[uv(x,d),uv(z,d),uv(z,e),uv(x,e)])
  }
  patch(tiles,10,66,.08,6.48,.26,.26,2.3,1.17);
  patch(tiles,10,66,6.48,6.82,.26,.16,2.3,1.1);
  patch(stone,22,70,6.82,20.32,.16,.16,.81);
  // The driveway bends into the court. Follow way 541141636 out to
  // Sheares Link, narrowing back to the original service road.
  const ribbon=[
    [[19.38,35.95],[15.96,35.95]],[[20.6,24.4],[15.1,24.4]],
    [[22,20.32],[14.46,20.32]],[[22,13.1],[15.2,13.1]],[[22,6.82],[18.7,6.82]]
  ];
  for(let i=1;i<ribbon.length;i++){
    const [a,b]=ribbon[i-1],[c,d]=ribbon[i],points=[a,b,d,c];
    quad(stone,...points.map(([x,z])=>pt(x,z,.16)),1,points.map(([x,z])=>[x/.81,z/.81]))
  }
  const exit=[
    [[70,6.82],[70,20.32]],[[75,9.8],[73,21.5]],
    [[81.6,16.7],[75.4,23.0]],[[82.3,26.5],[76.7,26.5]],[[81.3,34.1],[77.8,34.1]]
  ];
  for(let i=1;i<exit.length;i++){
    const [a,b]=exit[i-1],[c,d]=exit[i],points=[a,b,d,c];
    quad(stone,...points.map(([x,z])=>pt(x,z,.16)),1,points.map(([x,z])=>[x/.81,z/.81]))
  }
  // Tactile ramp edges, crossing stripes and white lane guides.
  for(let i=0;i<10;i++){
    const y=7+i*1.24;
    box(lines,31.4,34.6,y,y+.54,.163,.173,.83)
  }
  for(const y of [11.1,15.4])for(let s=23;s<69;s+=5){
    if(s>30&&s<35)continue;
    box(lines,s,s+1.95,y,y+.085,.164,.174,.87)
  }
  for(const [l,r] of [[22,31.4],[34.6,66]])box(lines,l,r,6.9,7.05,.162,.174);
  for(const x of [31.4,34.6])box(trim,x-.08,x+.08,4.98,6.46,.261,.266);
  for(const s of [19,21,23,25,27,29,31,35,37,39,41,43,45,47,49,51,53]){
    rod(steel,[s,5.99,.24],[s,5.99,1.27],.126,1,16);
    rod(trim,[s,5.99,1.21],[s,5.99,1.223],.129,1,12);
    rod(steel,[s,5.99,.26],[s,5.99,.303],.164,.88,12)
  }
  // Double line of light-coloured canopy posts on the far side of the
  // drive. Leave a clear walk along the crossing all the way to the doors.
  patch(tiles,30.5,35.5,20.32,22.69,.16,.16,2.3,.85);
  for(const [a,b] of [[20,30.5],[35.5,66]]){
    patch(tiles,a,b,20.32,22.69,.16,.16,2.3,.85);
    box(edge,a,b,20.32,20.47,.15,.27);
    box(white,a,b,19.62,22.65,4.28,4.48,.84);
    for(let i=a+.32;i<b;i+=3.75){
      rod(white,[i,21.38,0],[i,21.38,4.38],.107,1,8);
      box(trim,i,i+.039,19.6,22.65,4.18,4.28);
      rod(lamps,[i,20.32,4.21],[i,20.32,4.16],.072,1,8)
    }
  }
  for(const [a,b,d] of treeRows){
    const x=Math.min(a,b),z=Math.max(a,b);
    box(edge,x-.15,z+.15,d-1.35,d+1.35,0,.36);
    box(soil,x,z,d-1.23,d+1.23,.36,.38)
  }
  for(const {material,flags,x,c,idx,uv,uv1} of batches){
    if(!idx.length)continue;
    const g=new T.BufferGeometry();
    const attr=(key,data,n)=>g.setAttribute(key,new T.Float32BufferAttribute(data,n));
    attr('position',x,3);attr('color',c,3);g.setIndex(idx);
    if(uv.length)attr('uv',uv,2);
    if(uv1.length)attr('uv1',uv1,2);
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,material);
    mesh.name=material.name;
    mesh.castShadow=flags==='solid'&&!material.transparent;
    mesh.receiveShadow=true;
    mesh.userData.noCollision=flags!=='solid'&&flags!=='walk';
    if(flags==='walk')mesh.userData.walkable=true;
    group.add(mesh)
  }
  const update=(day,night)=>{
    gain.value=.035+.965*day;
    for(const [m,power] of dimmers)m.emissiveIntensity=power*(.034+.966*night)
  };
  update(1,0);return update
}

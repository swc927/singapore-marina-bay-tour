import * as T from 'three';

// Southern arcade of The Shoppes. Coordinates are metres east and south.
// OSM way 116801003, vertices 34..39 and 44..40. See SHOPPES.md.
const bank=[[-174.31,48.54],[-201.51,85.84],[-221.77,112.24],[-231.83,125.35],[-282.9,184.69],[-316.2,210.98]];
const back=[[-136.86,58],[-170.76,108.22],[-209.41,157.88],[-248.37,201.47],[-288.29,240.69]];
const grade=3.92, bays=24;
const V=(x,y,z)=>new T.Vector3(x,y,z);
const mix=(x,y,t)=>x+(y-x)*t;

// The low-resolution filtered environment is useful on metal but loses
// the skyline on smooth glass. Sample the source panorama in reflection
// space as well. The panorama was taken above the water so lower its
// horizon towards the quay, and fade the downward view into the glass.
function reflectBay(material,photo,dusk){
  const daylight={value:1};
  if(!photo)return daylight;
  material.onBeforeCompile=shader=>{
    shader.uniforms.arcadePano={value:photo};
    shader.uniforms.arcadeDusk={value:dusk??photo};
    shader.uniforms.arcadeDay=daylight;
    shader.fragmentShader=`
      uniform sampler2D arcadePano;
      uniform sampler2D arcadeDusk;
      uniform float arcadeDay;
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 view=normalize(vViewPosition);
      vec3 r=inverseTransformDirection(reflect(-view,normal), viewMatrix);
      // North is close to u = .314 from the bearings to the Flyer,
      // ArtScience Museum, MBS towers and Apple in the original photograph.
      float azimuth=atan(r.x,-r.z)/6.2831853;
      float elevation=asin(clamp(r.y,-1.,1.));
      float u=fract(.314+azimuth), v=.449+.31831*elevation;
      vec3 reflected=texture2D(arcadePano,vec2(u,clamp(v,.36,.99))).rgb;
      float grazing=pow(1.-max(dot(normal,view),0.),3.);
      // Avoid the former Float site. Only use the photographed night
      // skyline where it has coverage. Exclude the separate Apple image.
      float oldFloat=smoothstep(.302,.322,u)*(1.-smoothstep(.409,.432,u));
      float weight=.88*smoothstep(-.28,-.015,r.y)*(1.-oldFloat);
      vec3 film=reflected*vec3(.78,.96,1.03)*(.018+arcadeDay*1.05);
      vec2 nightUV=vec2((azimuth+.430)*2.8,.206+1.42*elevation);
      float coverage=smoothstep(.244,.264,nightUV.x)*(1.-smoothstep(.964,1.,nightUV.x));
      float duskMix=(1.-arcadeDay)*coverage*smoothstep(.0,.075,nightUV.y);
      vec3 offices=texture2D(arcadeDusk,clamp(nightUV,0.,1.)).rgb;
      film=mix(film,offices*1.65,duskMix);
      outgoingLight=mix(outgoingLight,film,weight);
      diffuseColor.a=mix(diffuseColor.a,.91,grazing);
      #include <opaque_fragment>
    `);
  };
  return daylight;
}

// Preserve the bends in the bay-facing footprint, including the short
// segment at the bridge. The inland division follows the convention hall.
function sample(path,counts){
  const pts=[];
  counts.forEach((count,i)=>{
    const [x,z]=path[i],[u,w]=path[i+1];
    for(let k=0;k<count;k++)pts.push(V(mix(x,u,k/count),0,mix(z,w,k/count)));
  });
  const [x,z]=path.at(-1);
  return [...pts,V(x,0,z)];
}

function batches(group){
  // Triangle strips and extrusions are combined by finish, not by shop.
  const bins=[];
  function finish(name,params,shadow=true){
    const mat=new T.MeshStandardMaterial({side:T.DoubleSide,...params});
    const bin={name,mat,shadow,pos:[],uv:[],uv1:[],idx:[]};
    bins.push(bin);
    return bin;
  }
  function panel(bin,a,b,c,d,uv,uv1){
    const base=bin.pos.length/3;
    for(const p of [a,b,c,d])bin.pos.push(p.x,p.y,p.z);
    bin.idx.push(base,base+1,base+2,base,base+2,base+3);
    if(uv)bin.uv.push(...uv);
    if(uv1)bin.uv1.push(...uv1);
  }
  function bar(bin,a,b,r,n=6,cap=false){
    const axis=b.clone().sub(a).normalize();
    const u=axis.clone().cross(Math.abs(axis.y)>.95?V(1,0,0):V(0,1,0)).normalize();
    const v=axis.clone().cross(u), start=bin.pos.length/3;
    for(let j=0;j<n;j++){
      const angle=2*Math.PI*j/n;
      const off=u.clone().multiplyScalar(r*Math.cos(angle)).addScaledVector(v,r*Math.sin(angle));
      for(const p of [a,b])bin.pos.push(p.x+off.x,p.y+off.y,p.z+off.z);
      const i=start+2*j,k=start+2*((j+1)%n);
      bin.idx.push(i,k,k+1,k+1,i+1,i);
      if(cap&&j>0&&j<n-1)bin.idx.push(start,k,i,start+1,i+1,k+1);
    }
  }
  function build(){
    for(const {name,mat,shadow,pos,uv,uv1,idx} of bins){
      if(!pos.length)continue;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      if(uv1.length)g.setAttribute('uv1',new T.Float32BufferAttribute(uv1,2));
      g.setIndex(idx);
      g.computeVertexNormals();
      const mesh=new T.Mesh(g,mat);
      mesh.name='Shoppes_'+name;
      mesh.castShadow=shadow;
      mesh.receiveShadow=true;
      group.add(mesh);
    }
  }
  return {finish,panel,bar,build};
}

export function createShoppes(scene,photos,resources){
  const group=new T.Group();
  group.name='Shoppes';
  const {finish,panel,bar,build}=batches(group);
  const facade=sample(bank,[5,4,2,8,5]), podium=sample(back,[6,6,6,6]);
  const point=(s,d,y)=>{
    const i=Math.min(bays-1,Math.floor(s));
    const a=facade[i].clone().lerp(facade[i+1],s-i);
    const b=podium[i].clone().lerp(podium[i+1],s-i);
    // Positive offsets are measured from the waterfront, negative ones
    // from the convention hall. These curves are not parallel in plan.
    const across=b.clone().sub(a).normalize();
    return (d<0?b:a).addScaledVector(across,d).setY(y+grade);
  };
  const metal=finish('white_steel',{color:0xe1e0db,metalness:.44,roughness:.33});
  const frame=finish('mullions',{color:0x3d4546,metalness:.68,roughness:.31});
  const wire=finish('stays',{color:0xc3cbcc,metalness:.45,roughness:.31},false);
  const rim=finish('satin_aluminium',{color:0xbac0bd,roughness:.35,metalness:.8});
  const stone=finish('plinth',{color:0x827b72,roughness:.72});
  const roof=finish('canopy',{color:0xffffff,roughness:.49,metalness:.16,map:photos['01']});
  const skylight=finish('roof_glass',{color:0x405256,roughness:.19,metalness:.45});
  const soffit=finish('soffit',{color:0xb4aca1,roughness:.62});
  const lens=finish('cove_light',{color:0xe0ded7,emissive:0xffdb9b},false);
  // The same section is partially occluded by palms in both views. Use
  // unobstructed glazing only, behind the independent reflective outer skin.
  const evening=photos['06']?.clone();
  if(evening){evening.channel=1;evening.needsUpdate=true;}
  const window=finish('recessed_glazing',{color:0xacb9b9,map:photos['01'],roughness:.42,metalness:.14,
    emissiveMap:evening,emissive:0xffe8ca},false);
  const glass=finish('outer_glass',{color:0x9db5b5,roughness:.085,metalness:.68,transparent:true,
    depthWrite:false,opacity:.42,side:T.FrontSide},false);
  const daylight=reflectBay(glass.mat,photos['01'],photos['32']);
  const ends=finish('end_wall',{color:0x344849,metalness:.36,roughness:.22});
  const wall=(m,s,t,d,b,h)=>panel(m,point(s,d,b),point(t,d,b),point(t,d,h),point(s,d,h));
  const strip=(m,s,t,d,e,h)=>panel(m,point(s,d,h),point(t,d,h),point(t,e,h),point(s,e,h));
  const rail=(m,s,t,d,h,r)=>bar(m,point(s,d,h),point(t,d,h),r);
  const post=(m,s,d,b,h,r,n)=>bar(m,point(s,d,b),point(s,d,h),r,n,true);
  const curve=(s,t,offset=0)=>point(s,.35+25.5*t,11.85+3.15*(1-(1-t)**2)+offset);
  const aerial=(x,y)=>[x/8192,1-y/4096];
  const night=(x,y)=>[x/1280,1-y/703];
  function backing(s,t){
    // Coordinates on the unmodified Commons photographs. Fractional offsets
    // move the repeated glass band along real sections of the elevation.
    const u=(s%4)/4,v=u+.25;
    const day=(f,h)=>aerial(6200+168*f,2407-34*f-13*h);
    const lamps=(f,h)=>night(703+11*f,378-1.5*f-22*h);
    panel(window,point(s,1.25,.1),point(t,1.25,.1),point(t,1.25,12.1),point(s,1.25,12.1),
      [...day(u,0),...day(v,0),...day(v,1),...day(u,1)],
      [...lamps(u,0),...lamps(v,0),...lamps(v,1),...lamps(u,1)]);
  }
  for(let s=0;s<bays;s++){
    const t=s+1;
    backing(s,t);
    wall(stone,s,t,0,-2.5,.22);
    strip(stone,s,t,0,1.3,.22);
    wall(glass,s,t,.37,.22,11.94);
    // Walk-level metal shoe and ledge, a recessed dark ceiling, two levels
    // of curtain wall and the narrow lighting line beneath each reveal.
    for(const h of [.25,3.72,4.35,6.48,8.19,9.33,10.56,11.72]){
      rail(frame,s,t,.31,h,h===4.35?.12:.042);
    }
    for(const h of [4.43,11.78]){
      strip(soffit,s,t,0,1.32,h);
      wall(rim,s,t,0,h,h+.11);
      rail(lens,s,t,.12,h-.036,.032);
    }
    // Rear edges of the intermediate floor and head beam are visible
    // through the outer panels and shift behind the front rails in flight.
    for(const h of [4.14,6.33,11.47]){
      wall(frame,s,t,1.03,h,h+.24);
      strip(soffit,s,t,.49,1.04,h);
      rail(lens,s,t,.94,h-.045,.023);
    }
    for(let j=0;j<6;j++){
      const k=s+j/6;
      post(frame,k,.32,.19,11.86,.042);
      post(frame,k,1.06,.22,11.64,.058);
      post(rim,k,.28,.23,4.34,.026);
      for(const h of [.39,3.55,6.35,8.06,10.43]){
        bar(rim,point(k,.23,h),point(k,.36,h),.041,8,true);
      }
    }
    // Pale horizontal sunshades across the upper glass as seen from
    // the Apple approach. Leave clear sight lines between slats.
    for(let j=0;j<9;j++){
      const h=6.7+j*.55;
      panel(metal,point(s,.025,h),point(t,.025,h),point(t,.30,h+.09),point(s,.30,h+.09));
      rail(rim,s,t,.025,h,.024);
    }
    // Broad metal panels of the long shallow curved canopy, with actual
    // panel texture from above. Glazed strip and parapet behind the crown.
    const tex=(u,v)=>aerial(6281+34*u-46*v,2366-7*u-40*v);
    for(let j=0;j<10;j++){
      const a=j/10,b=(j+1)/10;
      panel(roof,curve(s,a),curve(t,a),curve(t,b),curve(s,b),
        [...tex(0,a),...tex(1,a),...tex(1,b),...tex(0,b)]);
      panel(soffit,curve(s,a,-.42),curve(t,a,-.42),curve(t,b,-.42),curve(s,b,-.42));
      bar(rim,curve(s,a,.034),curve(s,b,.034),.064);
      bar(metal,curve(s,a,-.52),curve(s,b,-.52),.16);
      if(j%2===0)bar(frame,curve(s,a,-.44),curve(t,a,-.44),.067);
      if(s===0||t===bays){
        const end=s===0?s:t;
        panel(ends,point(end,.35+25.5*a,-2.5),point(end,.35+25.5*b,-2.5),curve(end,b),curve(end,a));
        bar(metal,curve(end,a,.035),curve(end,b,.035),.14);
      }
    }
    wall(metal,s,t,.35,11.43,11.85);
    strip(skylight,s,t,25.85,-4,15);
    strip(stone,s,t,-4,-.01,15);
    wall(stone,s,t,-4,15,15.8);
    rail(metal,s,t,-4,15.8,.098);
    for(let j=0;j<4;j++){
      const k=s+j/4;
      bar(rim,point(k,25.85,15.03),point(k,-4,15.03),.065);
    }
    if(s===0||t===bays){
      const end=s===0?s:t;
      panel(ends,point(end,25.85,-2.5),point(end,-.01,-2.5),point(end,-.01,15),point(end,25.85,15));
    }
  }
  for(let s=0;s<=bays;s++){
    post(rim,s,.15,.1,11.82,.153,18);
    post(frame,s,.15,.12,.46,.18,18);
    post(metal,s,.15,4.23,4.53,.177,18);
    post(metal,s,.15,11.25,11.65,.22,18);
    // Pairs of rafters are suspended from tall steel masts. The number of
    // stays and the offsets at the eaves are estimates from aerial photo 01.
    if(s%2===0){
      const crown=point(s,-2.5,22.15);
      post(metal,s,-2.5,14.94,22.2,.217,12);
      for(const k of [s-1,s,s+1]){
        if(k<0||k>bays)continue;
        bar(wire,crown,curve(k,.72,.11),.045);
        bar(wire,crown,curve(k,.99,.09),.035);
      }
      for(const h of [15.18,21.74,22.04])post(rim,s,-2.5,h,h+.14,.255,12);
    }
    if(s<bays){
      for(let j=0;j<5;j++)rail(metal,s,s+1,-1.03,16+j*1.04,.089);
    }
  }
  build();
  group.userData.light=(day,night)=>{
    daylight.value=day;
    window.mat.emissiveIntensity=evening?night*.58:0;
    lens.mat.emissiveIntensity=.16+night*2.8;
    glass.mat.opacity=.47+.19*day;
    glass.mat.envMapIntensity=.6+1.12*day;
    skylight.mat.envMapIntensity=.55+.47*day;
    metal.mat.emissive.setRGB(.055*night,.041*night,.023*night);
  };
  group.userData.light(1,0);
  scene.add(group);
  return group;
}

// The 25 m podium walls follow the city rings (east, north). Face the
// glazing outwards and leave the separately modelled Apple arcade intact.
export function createPodium(scene,rings,photos){
  const group=new T.Group();
  group.name='Sands podium';
  const {finish,panel,bar,build}=batches(group);
  const steel=finish('podium_steel',{color:0xb5beba,roughness:.34,metalness:.53});
  const frame=finish('podium_frames',{color:0x384142,roughness:.39,metalness:.57});
  const shade=finish('podium_shades',{color:0xc8c8bf,roughness:.49,metalness:.39});
  const reveal=finish('podium_reveals',{color:0x5d5952,roughness:.63});
  const roofs=[0xe52c1d,0xae2aab,0x14bf66].map((t,i)=>
    finish('podium_roof_'+i,{color:0x93a0a6,emissive:t,metalness:.31,roughness:.37}));
  const gable=finish('podium_gables',{color:0x334052,roughness:.37,metalness:.24});
  for(let id=827847264;id<=827847307;id++){
    const ring=rings.get(id);
    if(!ring)continue;
    const section=id<827847281?0:id<827847295?1:2;
    const height=[30,31,32,33,34,35,36,35,34,33,32,31,30,29,28,27,26,
      30,31,32,33,34,35,34,32,31,30,29,28,27,26,30,31,32,33,34,33,32,31,30,29,28,27,26][id-827847264];
    let i=0;
    // Short leading edge of the metal roof, at the lowest shade depth.
    const depth=p=>p.x+[.76,.47,.27][section]*p.y;
    for(let j=1;j<ring.length;j++){
      const score=k=>(depth(ring[k])+depth(ring[(k+1)%ring.length]))*.5;
      if(score(j)<score(i))i=j
    }
    const a=ring[i],b=ring[(i+1)%ring.length];
    if(a.distanceTo(b)<4)continue;
    const e=(f,d,h)=>V(mix(a.x,b.x,f)-d,h+1.5,-mix(a.y,b.y,f)+d*[.76,.47,.27][section]);
    const roof=roofs[section];
    panel(gable,e(0,.085,25),e(1,.085,25),e(1,.085,height),e(0,.085,height));
    panel(roof,e(0,.09,25.05),e(1,.09,25.05),e(1,2.59,height-.13),e(0,2.59,height-.13));
    panel(steel,e(0,0,height+.04),e(1,0,height+.04),e(1,2.7,height+.04),e(0,2.7,height+.04));
    const mid=e(.5,2.7,height+.03);
    for(const f of [0,1])bar(steel,e(f,.22,25),mid,.107);
    bar(roof,e(0,2.72,height),e(1,2.72,height),.141);
  }
  const glow=finish('podium_coves',{color:0xffecd4,emissive:0xffcd83},false);
  const interior=finish('podium_glazing',{color:0x394f56,roughness:.24,metalness:.35,
    emissiveMap:photos.MBSnight||photos['06']||null,emissive:0xffe3bc},false);
  const coating=finish('podium_reflection',{color:0x758f99,roughness:.13,metalness:.65,
    transparent:true,opacity:.38,depthWrite:false,side:T.FrontSide},false);
  const daylight=reflectBay(coating.mat,photos['01'],photos['32']);
  // Sample a short unobstructed section of the upper convention glazing
  // in 06 at the higher resolution of the hotel atlas. Keep it behind the
  // transoms. The daylight image comes from the reflected surroundings.
  const uv=(f,h)=>{
    const x=755+81*f,y=338-8*f-(13+3*f)*h;
    return photos.MBSnight?[(x-465)/473,1-(y-24)/324]:[x/1280,1-y/703];
  };
  let bay=0;
  for(const [id,first,last] of [[1056849313,0,10],[1056849314,2,6],[1056849315,4,12]]){
    const ring=rings.get(id);
    if(!ring)continue;
    for(let i=first;i<last;i++){
      const a=ring[i],b=ring[i+1],len=a.distanceTo(b);
      const n=Math.max(1,Math.round(len/9.7));
      const arcade=id===1056849313&&i>=5&&i<9;
      const front=arcade||(id===1056849314&&i>=3&&i<5)||(id===1056849315&&i>=5&&i<10);
      const point=(s,d,y)=>V(mix(a.x,b.x,s/n)+(a.y-b.y)*d/len,y+1.5,
                              -mix(a.y,b.y,s/n)+(a.x-b.x)*d/len);
      for(let j=0;j<n;j++,bay++){
        const p=(f,d,y)=>point(j+f,d,y);
        const face=(bin,d,y,z)=>panel(bin,p(1,d,y),p(0,d,y),p(0,d,z),p(1,d,z));
        const edge=(bin,d,e,y,z)=>panel(bin,p(1,d,y),p(0,d,y),p(0,e,z),p(1,e,z));
        const rail=(bin,d,y,r)=>bar(bin,p(0,d,y),p(1,d,y),r);
        const base=arcade?17.45:1.35;
        for(const [low,high] of arcade?[[base,24.42]]:[[base,7.35],[7.35,13.75],[13.75,18.6],[18.6,24.42]]){
          const u=((bay+Math.floor(low))%4)*.25,v=u+.25;
          panel(interior,p(1,.065,low),p(0,.065,low),p(0,.065,high),p(1,.065,high),
            [...uv(u,0),...uv(v,0),...uv(v,1),...uv(u,1)]);
          face(coating,.145,low,high);
          face(reveal,.205,high-.46,high);
          edge(steel,.21,.65,high-.47,high-.47);
          rail(glow,.32,high-.56,front ? .039 : .021);
          for(let k=1;k<=3;k++)rail(frame,.19,mix(low,high,k*.25),.061);
        }
        for(let k=0;k<6;k++)bar(frame,p(k/6,.208,base),p(k/6,.208,24.46),.059);
        bar(steel,p(0,.37,base),p(0,.37,24.9),front ? .146 : .28,8);
        if(j===n-1)bar(steel,p(1,.37,base),p(1,.37,24.9),.15,8);
        face(shade,.24,24.42,25);
        edge(reveal,.19,1.4,24.5,24.5);
        rail(steel,1.39,24.54,.102);
        if(!front)continue;
        // Horizontal shades, recessed lighting and the paired roof stays.
        for(let k=0;k<6;k++)edge(steel,.24,.61,19.42+k*.69,19.34+k*.69);
        if(!arcade){
          edge(shade,.24,2.6,14.23,13.34);
          face(steel,2.6,13.07,13.34);
          edge(reveal,.24,2.6,13.92,13.07);
          rail(glow,2.45,13.03,.046);
          for(let k=0;k<3;k++){
            const f=k/3;
            bar(steel,p(f,.24,14.24),p(f,2.6,13.35),.057);
          }
          if(j%2===0){
            const tip=p(0,.38,24.91);
            bar(steel,tip,p(0,2.6,13.38),.052);
            for(const k of [-1,1])if(j+k>=0&&j+k<=n)bar(steel,tip,p(k,2.6,13.38),.036);
          }
        }
      }
    }
  }
  build();
  scene.add(group);
  return (day,night)=>{
    daylight.value=day;
    coating.mat.opacity=.22+.47*day;
    interior.mat.emissiveIntensity=interior.mat.emissiveMap ? .89*night : 0;
    for(const section of roofs)section.mat.emissiveIntensity=night*.78;
    glow.mat.emissiveIntensity=.1+night*2.26;
    steel.mat.emissive.setRGB(.033*night,.025*night,.017*night);
  };
}

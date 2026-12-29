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

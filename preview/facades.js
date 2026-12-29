import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Coordinates are measured on the unmodified 1,280 px Commons previews.
// Four corners run TL, TR, BL, BR. The first and last OSM vertices delimit
// a clockwise chain. Looking in from outside, the last vertex is on the left.
const size={ '02':469,'06':703,'09':854,22:854,23:964,24:845,28:854,29:960,30:1464,31:854,32:409 };
const strip=(photo,...corners)=>[String(photo),corners];
const d=(...p)=>strip('02',...p), n=(...p)=>strip('06',...p), dusk=(...p)=>strip(32,...p);
const centre=(...p)=>strip(22,...p);
const elevations=[
  // Marina Centre. The two arms of the Mandarin meet at the illuminated corner.
  [393090402,5,3,15.5,83,centre(244,538,357,565,246,738,358,755),null],
  [393090402,7,5,15.5,83,centre(366,565,517,537,369,714,518,691),null],
  [742205656,0,9,20,83.2,centre(86,508,229,495,88,640,234,630),null],
  [155987124,8,7,21,111,centre(540,377,570,380,541,620,570,620),null],
  [155987124,12,8,21,111,centre(570,378,749,373,570,620,749,623),null],
  // Ritz-Carlton. The four piers below 30 m remain separate, as mapped.
  [326926564,1,8,30,140,centre(797,383,1063,401,798,688,1063,722),null],
  [326926564,0,1,30,140,centre(1067,402,1100,392,1067,726,1097,711),null],
  // Millenia Tower west and south elevations, with separate daylight and dusk views.
  [48035153,3,1,46.5,184,strip(23,356,302,408,303,355,489,410,490),centre(1016,247,1078,245,1016,381,1078,388)],
  [48035153,4,3,46.5,184,centre(1103,242,1141,242,1104,635,1144,620),null],
  // Visible upper wings of the Suntec towers, behind Millenia and Pan Pacific.
  [172373826,3,4,150,181,centre(709,236,752,234,709,287,752,283),null],
  [172373825,3,4,150,181,centre(826,236,873,234,826,290,873,290),null],
  [172373827,4,5,150,181,centre(907,237,949,237,907,287,949,288),null],
  [393090483,5,6,150,181,centre(954,233,1000,232,954,291,1000,291),null],

  // Southern, central and northern bays of the Marina Bay Sands podium.
  // Stop at the dark gaps and separate the photographed levels of glazing.
  [1056849313,5,9,13,25,d(820,332,1221,333,821,353,1216,354),n(648,332,1061,281,648,347,1062,312)],
  [1056849313,5,9,2,13,d(820,354,1220,354,822,384,1215,384),n(648,349,1057,316,648,385,1058,381),[0,.336]],
  [1056849313,5,9,2,13,d(820,354,1220,354,822,384,1215,384),n(648,349,1057,316,648,385,1058,381),[.515,1]],
  [1056849313,5,9,2,13,null,n(648,349,1057,316,648,385,1058,381),[.336,.515]],
  [1056849313,0,5,1,23,null,n(1066,293,1250,314,1066,380,1250,384)],
  [1056849314,3,5,12,25,d(516,347,807,346,517,362,805,361),n(429,351,618,349,429,359,616,357)],
  [1056849314,3,5,1,12,d(517,362,807,361,518,382,805,380),n(423,360,525,357,423,387,525,385)],
  [1056849315,5,10,10,24,d(326,350,480,351,326,364,480,365),n(322,359,413,349,322,369,413,359)],
  [1056849315,5,10,1,10,d(325,364,410,364,325,380,410,380),n(322,369,411,360,322,387,411,386),[0,.56]],
  // Marina Bay Financial Centre. Distinct tower tops, photographed from the bay.
  [116905040,0,3,35,186.1,strip(30,938,448,1167,388,936,1170,1166,1162),strip('09',937,302,1036,275,940,408,1036,406)],
  [116905040,3,4,35,186.1,strip(29,491,449,570,369,468,891,564,892),dusk(182,188,208,172,182,214,208,217)],
  [116905041,0,2,36,240,strip(30,476,190,675,206,428,1170,661,1175),strip('09',751,214,824,220,752,484,826,487)],
  [116905042,4,0,200,245,strip(30,792,211,1065,253,786,377,1065,381),strip('09',840,228,932,226,840,296,932,295)],
  [116905042,3,4,35,245,strip(29,349,363,383,316,309,870,351,871),null],
  [116905045,6,0,35,221.9,strip(30,142,101,270,110,103,1161,238,1157),strip('09',655,175,696,174,653,532,699,531)],
  [116905047,1,2,35,245,strip(30,295,262,430,287,260,1209,407,1210),dusk(113,141,129,155,114,240,128,228)],
  [728243729,1,2,1,22,strip(29,125,920,403,913,121,958,402,958),null],
  // The Sail and One Raffles Quay.
  [325793771,0,6,13,245,strip(29,914,351,963,373,1043,914,1095,916),dusk(366,126,407,146,357,308,408,308)],
  [325793747,14,6,24,215,strip(29,799,473,837,444,860,868,919,866),dusk(325,162,347,153,325,300,346,303)],
  [172915345,8,9,24,245,strip(29,1017,402,1086,399,1146,868,1227,864),dusk(426,140,455,138,422,304,451,305)],
  // NTUC Centre, Ocean Financial Centre, OUE Bayfront and Fullerton Bay.
  [172915350,19,20,12,163,strip(28,80,59,246,55,64,712,236,713),dusk(476,187,500,186,476,306,499,305)],
  [172915350,16,19,12,163,strip(28,274,93,296,128,266,709,286,710),null],
  [46595387,5,14,108,245,strip(31,606,232,632,239,608,368,632,366),dusk(559,158,592,125,559,218,592,219)],
  [679032154,2,3,12,100,strip(28,443,303,714,379,445,681,714,626),dusk(516,234,590,230,516,300,590,292)],
  [406900561,4,5,1,25,strip(28,893,623,1048,639,893,764,1029,764),dusk(546,304,579,303,546,319,578,320)],
  [406900561,5,0,1,25,strip(28,683,666,836,636,688,733,838,764),null],
  [395113920,6,7,1,10,strip(28,416,713,540,719,413,770,539,771),null],
  // The Concert Hall's lower south face, beneath the shell visible in 24.
  [256163011,25,10,1,20,strip(24,228,625,791,564,230,735,792,727),null],
  // Fullerton Hotel and the towers beyond the river mouth.
  [46595395,14,18,1,25,strip(31,948,429,1005,425,947,478,1004,478),dusk(914,290,944,296,915,311,943,310)],
  [46595395,21,22,1,25,strip(31,809,440,947,429,809,466,947,476),dusk(856,296,912,292,856,311,912,311)],
  [46595384,1,6,16,95,strip(31,737,368,804,363,737,462,804,459),dusk(761,213,789,211,761,274,789,274)],
  [46595385,7,16,25,55,strip(28,901,535,956,531,901,599,956,603),null],
  [1075240988,3,0,62,175,strip(31,884,237,931,234,885,405,932,405),dusk(834,185,851,190,848,269,852,268)],
  [172915353,11,2,101,179,strip(28,797,388,840,390,798,490,841,492),null],
];

// Homography from the unit square to a measured image quadrilateral.
// Perspective is evaluated at a fine grid, including the bends in each wall.
function fit([photo,[x,y,X,Y,a,b,A,B]]){
  const i=X-A,j=a-A,k=x-X-a+A,l=Y-B,m=b-B,n=y-Y-b+B;
  const g=(k*m-j*n)/(i*m-j*l),h=(i*n-k*l)/(i*m-j*l);
  return (u,v)=>{
    const q=1+g*u+h*v;
    return [(x+((1+g)*X-x)*u+((1+h)*a-x)*v)/(q*1280),
            1-(y+((1+g)*Y-y)*u+((1+h)*b-y)*v)/(q*size[photo])];
  };
}

// Apple hides the lower part of several towers in the night panorama.
// Restrict those night samples to the upper floors, preserving daylight UVs.
const firstVisibleAtNight={48035153:128,116905040:128,116905041:75,116905047:134,116905045:49};
const centreHeight={116905040:186.1,116905041:240,116905045:221.9};
const vertex=(x,y,h)=>new T.Vector3(x,h+1.5,-y);
const lerp=T.MathUtils.lerp;
// OSM ways absent from the numeric-height extract. See FACADES.md for sources.
// Coordinates retain the project origin. These records contain geometry only.
const centreRings=[
  [46594816,15.5,0,[[-176.25,686.47],[-237.09,722.14],[-231.78,731.09],[-229.81,734.41],[-199.27,786.35],[-157.39,761.21],[-152.8,758.5],[-146.43,754.78],[-138.44,750.1]]],
  [393090402,83,15.5,[[-223.21,737.04],[-227.76,735.72],[-226.92,732.15],[-231.78,731.09],[-187.78,705.38],[-178.92,700.11],[-173.54,709.13],[-146.43,754.78],[-151.23,753.07],[-152.8,758.5],[-158.38,756.9],[-157.75,754.83],[-157.09,752.67],[-161.52,751.34],[-160.87,749.23],[-160.2,747.07],[-164.68,745.72],[-164.03,743.62],[-163.38,741.49],[-168.06,740.08],[-167.41,737.94],[-166.76,735.82],[-204.69,724.37],[-205.29,726.33],[-205.93,728.46],[-210.44,727.09],[-211.09,729.2],[-211.73,731.29],[-216.18,729.94],[-216.84,732.08],[-217.49,734.18],[-221.93,732.84],[-222.57,734.97]]],
  [742205653,15.5,0,[[-349.8,875.28],[-281.07,833.74],[-288.31,821.54],[-293.93,812.08],[-315.74,775.41],[-339.35,788.78],[-356.87,776.07],[-374.93,787.07],[-376.13,806.89],[-374.32,818.26],[-428.44,849.22],[-407.92,907.62]]],
  [742205656,83.2,15.5,[[-293.93,812.08],[-288.31,821.54],[-292.69,824.07],[-290.68,827.5],[-296.17,830.67],[-294.37,833.76],[-353.96,868.17],[-355.74,865.12],[-368.92,872.72],[-376.5,859.79],[-364.14,852.64],[-361.9,851.35],[-359.86,850.18],[-357.57,848.85],[-355.99,847.93],[-354.6,847.14],[-353.43,846.46],[-352.26,845.79],[-342.68,840.25],[-341.86,839.77],[-325.1,830.09],[-323.67,829.27],[-315.82,824.73],[-314.73,824.1],[-313.2,823.23],[-312.05,822.57],[-310.24,821.52],[-308.37,820.43],[-306.63,819.43],[-304.62,818.27]]],
  [155987124,111,0,[[-134.21,947.42],[-137.87,962.41],[-169.19,954.86],[-165.36,939.19],[-185.64,903.96],[-179.98,900.74],[-171.21,895.67],[-186.59,870.8],[-145.57,847.5],[-118.28,893.14],[-102.43,921.02],[-101.35,922.91],[-99.63,925.97],[-107.62,930.7]]]
];
// Keep the conservative collision envelope and visible walls in one register.
export function cityBlocks(site){
  const mapped=new Set(site.buildings.map(row=>row[0]));
  return site.buildings.concat(centreRings.filter(([id])=>!mapped.has(id)))
    // The Stadium GLB replaces all 21 overlapping ring sections of the roof.
    .filter(([id])=>!(id>=530727673&&id<=530727727)&&id!==463857957&&!(id>=509003526&&id<=509003529))
    .map(([id,h,base,points])=>[id,centreHeight[id]??h,base,points]);
}
export function createFacades(scene,site,photos){
  const batches=new Map(),updates=[],rings=new Map(),nightMaps={};
  const add=(mesh,name)=>{
    mesh.name=name;mesh.receiveShadow=true;scene.add(mesh);return mesh;
  };
  const fabrics=[[],[],[],[]];
  const towerStyle=new T.MeshPhysicalMaterial({
    color:0x597a8e,metalness:.31,roughness:.235,ior:1.51,envMapIntensity:.94,
    clearcoat:.5,clearcoatRoughness:.22,vertexColors:true
  });
  // Use the bay panorama on unphotographed glass sides. These are reflected
  // city lights, not additional projected logos or claimed window layouts.
  const envelopeLight={value:0};
  if(photos['32'])towerStyle.onBeforeCompile=shader=>{
    shader.uniforms.skylineNight={value:photos['32']};
    shader.uniforms.afterDark=envelopeLight;
    shader.fragmentShader='uniform sampler2D skylineNight; uniform float afterDark;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',`
        vec3 ray=transformDirectionByInverseViewMatrix(reflect(-normalize(vViewPosition),normal),viewMatrix);
        vec3 wN=transformNormalByInverseViewMatrix(normal,viewMatrix);
        vec3 wP=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;
        float bearing=atan(ray.x,ray.z);
        float skyU=.487+.224*sin(bearing*1.91+.003*wP.x);
        float skyV=.222+clamp(.00167*wP.y+.09*ray.y,0.,.45);
        vec3 city=texture2D(skylineNight,vec2(skyU,skyV)).rgb;
        float seam=abs(fract(wP.y/4.)-.5);
        float band=1.-smoothstep(.37,.49,seam);
        float wall=1.-smoothstep(.08,.45,abs(wN.y));
        vec3 reflected=outgoingLight*(.65+.24*band)+city*(.016+.46*afterDark)*(.38+.62*band);
        outgoingLight=mix(outgoingLight,reflected,wall);
        #include <opaque_fragment>`);
  };
  updates.push((day,night)=>{envelopeLight.value=night});
  const finishes=[towerStyle,
    new T.MeshStandardMaterial({color:0xb0b6b9,metalness:.31,roughness:.48,vertexColors:true}),
    new T.MeshStandardMaterial({color:0xb7b1a5,metalness:.1,roughness:.71,vertexColors:true}),
    new T.MeshStandardMaterial({color:0x84999d,metalness:.38,roughness:.47,vertexColors:true})];

  for(const [id,height,floor,points] of cityBlocks(site)){
    const dome=id===256163011||id===256163012;
    const h=height;
    const top=dome?20:id===48035153?184:h;
    const outline=points.map(([x,y])=>new T.Vector2(x,y));
    rings.set(id,outline);
    const body=new T.ExtrudeGeometry(new T.Shape(outline),{depth:top-floor,bevelEnabled:false});
    body.rotateX(-Math.PI/2).translate(0,floor+1.5,0);
    const pos=body.attributes.position,normal=body.attributes.normal;
    const colors=new Float32Array(3*pos.count);
    const type=id>=827847264&&id<=827847307 ? 1 :
      id>=1056849313&&id<=1056849315 ? 3 : h>=65 || id===406900561 ? 0 : 2;
    for(let j=0;j<pos.count;j++){
      const v=(pos.getY(j)-1.5-floor)/(top-floor);
      // Ambient falloff at the base and a slightly lighter horizontal roof plane.
      const strength=normal.getY(j)>.9?1.10:lerp(.63,.98,v);
      colors.set([strength,strength,strength],3*j);
    }
    body.setAttribute('color',new T.BufferAttribute(colors,3));
    fabrics[type].push(body);
    if(dome) roof(outline,top,h,id);
    if(id===48035153) millenia(outline,top,h);
  }
  fabrics.forEach((parts,i)=>{
    if(!parts.length)return;
    const city=add(new T.Mesh(mergeGeometries(parts),finishes[i]),
      ['Office envelopes','Metal roof bays','Lower city buildings','Marina Bay Sands podium'][i]);
    city.castShadow=true;
    parts.forEach(part=>part.dispose());
  });

  function batch(day,night){
    const key=(day||'-')+'/'+(night||'-');
    if(!batches.has(key))batches.set(key,{day,night,pos:[],uv:[],uv1:[],indices:[]});
    return batches.get(key);
  }
  function grid(b,nx,ny,point){
    let k=b.pos.length/3;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++,k++){
      const [p,uv,uv1]=point(i/nx,j/ny);
      b.pos.push(...p);b.uv.push(...uv);b.uv1.push(...uv1);
      if(i&&j)b.indices.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1);
    }
  }

  function millenia(points,base,top){
    // The two observed slopes meet the cropped summit at roughly 40% the width.
    const c=points[1].clone().lerp(points[4],.5);
    const outer=[1,3,4,0].map(i=>points[i]);
    const inner=outer.map(p=>p.clone().lerp(c,.6));
    const plain=batch(null,null),lit=batch('23','22');
    for(let i=0;i<4;i++){
      const edge=(i+1)%4;
      grid(i<2?lit:plain,5,8,(u,v)=>{
        const q=outer[i].clone().lerp(outer[edge],u).lerp(c,.6*v);
        const s=(i+u)/2;
        return [vertex(q.x,q.y,lerp(base,top,v)),
          [lerp(349+70*s,373+25*s,v)/1280,1-lerp(287,235,v)/964],
          [lerp(1009+139*s,1051+55*s,v)/1280,1-lerp(228,145,v)/854]];
      });
    }
    grid(plain,1,1,(u,v)=>{
      const q=inner[0].clone().lerp(inner[1],u).lerp(inner[3].clone().lerp(inner[2],u),v);
      return [vertex(q.x,q.y,top),[0,0],[0,0]];
    });
  }

  function roof(points,base,top,id){
    // The two Esplanade roof outlines have a documented 15 m dome rise.
    // Retain the asymmetric footprint and converge to its centroid at the crown.
    const c=new T.Vector2();
    for(const p of points)c.add(p);
    c.multiplyScalar(1/points.length);
    const outline=points.slice().reverse();
    outline.push(outline[0]);
    const crown=batch(null,null),face=id===256163011?batch('24',null):null;
    const p=(i,t)=>vertex(lerp(c.x,outline[i].x,Math.cos(t)),lerp(c.y,outline[i].y,Math.cos(t)),base+(top-base)*Math.sin(t));
    const pt=(i,t)=>{
      const a=p(i,t), dx=(a.x-c.x)*.955-(a.z+c.y)*.297;
      // Registered to the southern half of the actual concert hall only.
      const u=T.MathUtils.clamp((dx+43)/89,.02,.98);
      const x=165+817*u;
      const y=lerp(571-53*u,341,Math.sin(t));
      return [a,[x/1280,1-y/845],[0,0]];
    };
    for(let i=0;i<outline.length-1;i++){
      const delta=outline[i+1].clone().sub(outline[i]);
      const b=face&&delta.x*.955+delta.y*.297>delta.length()*.25?face:crown;
      grid(b,2,14,(u,v)=>{
        const t=v*Math.PI*.5;
        const [a,uv]=pt(i,t),[next,uv2]=pt(i+1,t);
        return [a.lerp(next,u),uv.map((s,k)=>lerp(s,uv2[k],u)),[0,0]];
      });
    }
  }
  for(const [id,start,end,low,high,dayPhoto,nightPhoto,clip=[0,1]] of elevations){
    const ring=rings.get(id);
    if(!ring)continue;
    const path=[ring[end]];
    const step=T.ShapeUtils.isClockWise(ring)?-1:1;
    for(let i=end;i!==start;)path.push(ring[i=(i+ring.length+step)%ring.length]);
    const ds=path.slice(1).map((p,i)=>p.distanceTo(path[i]));
    const length=ds.reduce((a,b)=>a+b,0);
    const nightBase=nightPhoto?(firstVisibleAtNight[id]??low):low;
    const bands=nightBase>low?[[low,nightBase,false],[nightBase,high,true]]:[[low,high,true]];
    const dayUV=dayPhoto?fit(dayPhoto):()=>[0,0],nightUV=nightPhoto?fit(nightPhoto):()=>[0,0];
    let offset=0;
    for(let i=0;i<ds.length;i++){
      const a=offset/length,z=(offset+=ds[i])/length;
      const u0=Math.max(clip[0],a),u1=Math.min(clip[1],z);
      if(u0>=u1)continue;
      for(const [bottom,top,light] of bands){
        const b=batch(dayPhoto?.[0]||null,light?nightPhoto?.[0]||null:null);
        grid(b,Math.ceil(ds[i]/8),Math.ceil((top-bottom)/10),(u,v)=>{
          const s=lerp(u0,u1,u),point=path[i].clone().lerp(path[i+1],(s-a)/(z-a));
          const h=lerp(bottom,top,v);
          return [vertex(point.x,point.y,h),dayUV(s,(high-h)/(high-low)),nightUV(s,1-v)];
        });
      }
    }
  }
  const geo=(b)=>{
    const g=new T.BufferGeometry();
    g.setIndex(b.indices);
    g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    g.setAttribute('uv1',new T.Float32BufferAttribute(b.uv1,2));
    g.computeVertexNormals();
    return g;
  };
  for(const [key,b] of batches){
    if(!b.indices.length)continue;
    if(!b.day&&!b.night){
      const roof=add(new T.Mesh(geo(b),new T.MeshStandardMaterial({
        color:0xaeafaa,metalness:.41,roughness:.36})), 'Esplanade and Millenia roof shells');
      roof.castShadow=true;
      continue;
    }
    const day=photos[b.day],night=photos[b.night];
    if(!day&&!night)continue;
    if(day){day.colorSpace=T.SRGBColorSpace;day.anisotropy=4}
    if(night&&!nightMaps[b.night]){
      const tex=nightMaps[b.night]=night.clone();
      tex.colorSpace=T.SRGBColorSpace;tex.channel=1;tex.anisotropy=4;tex.needsUpdate=true;
    }
    const mat=new T.MeshStandardMaterial({
      map:day||null,emissiveMap:nightMaps[b.night]||day||null,
      color:day?0xffffff:0x82929d,metalness:.07,roughness:.44,envMapIntensity:.4,
      polygonOffset:true,polygonOffsetFactor:-1.35,polygonOffsetUnits:-3
    });
    const wall=add(new T.Mesh(geo(b),mat),'Photograph elevations '+key);
    if(b.day==='24'||b.day==='23')wall.castShadow=true;
    updates.push((solar,nightLevel)=>{
      if(day)mat.color.setScalar((b.day==='02'?1.34:1.08)*(.16+.84*solar));
      mat.emissive.setScalar(nightLevel*(night ? (b.night==='06' ? .89 : .95) : b.day==='22' ? .56 : .045));
    });
  }
  const update=(day,night)=>updates.forEach(fn=>fn(day,night));
  update(1,0);
  return update;
}

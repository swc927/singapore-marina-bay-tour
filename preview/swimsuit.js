import * as T from 'three';

// The visitor GLB contains a single garment mesh, including the arms. Use
// the pinned mesh's connected islands, keeping the refined joint weights.
// The seeds refer to original vertices, which refineClothes leaves in place.
function tailor(source){
  const {position:p,skinIndex:j,skinWeight:w,uv}=source.attributes;
  const index=source.index.array;
  const parent=Int32Array.from({length:p.count},(_,i)=>i);
  function root(i){
    while(parent[i]!==i)i=parent[i]=parent[parent[i]];
    return i
  }
  for(let i=0;i<index.length;i+=3){
    const a=root(index[i]);
    parent[root(index[i+1])]=a;parent[root(index[i+2])]=a
  }
  // Arms, two bodice panels, shoulder bridges, neck, left and right legs.
  // Leave the wrist seams, discarding the belt ties, jewellery and sandals.
  const arms=new Set([0,269,464,197].map(root));
  const legs=new Set([884,1169].map(root));
  const keep=new Set([...arms,...legs,...[260,257,121,519,548,536,572,626].map(root)]);
  const pos=[],ids=[],weights=[],coords=[],parts=[],tris=[],used=new Map();
  const {smoothstep,lerp}=T.MathUtils;
  function fit(i){
    if(used.has(i))return used.get(i);
    const id=parts.length,part=root(i);
    used.set(i,id);
    let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const sign=Math.sign(x);
    if(legs.has(part)){
      // Taper the trouser block into the calf and ankle. The original
      // rig's feet splay slightly outwards, away from the centre line.
      const dx=.092+.032*(1-smoothstep(y,.04,.65));
      const dz=-.073+.055*smoothstep(y,.20,.54);
      const calf=.60+.39*smoothstep(y,.12,.32)-.17*smoothstep(y,.35,.48)+.18*smoothstep(y,.49,.64);
      x=sign*dx+(x-sign*dx)*calf;z=dz+(z-dz)*calf
    }else if(!arms.has(part)){
      // Draw the flared tunic up to a fitted waist which overlaps the
      // hip seam. Leave shoulders and the existing neck join unchanged.
      const hem=1-smoothstep(y,.81,1.06);
      y+=.072*hem;
      x*=1-.093*hem;
      z=lerp(z,-.023+(z+.023)*.90,hem);
      const waist=1-smoothstep(Math.abs(y-1.09),.02,.16);
      x*=1-.06*waist;z*=1-.06*waist;
      const tuck=1-smoothstep(y,.895,.939);
      x*=1-.065*tuck;z=lerp(z,-.023+(z+.023)*.91,tuck)
    }
    pos.push(x,y,z);
    parts.push(arms.has(part)?1:0);
    coords.push(uv.getX(i),uv.getY(i));
    for(let k=0;k<4;k++){
      ids.push(j.getComponent(i,k));weights.push(w.getComponent(i,k))
    }
    return id
  }
  for(let i=0;i<index.length;i+=3){
    if(keep.has(root(index[i])))tris.push(fit(index[i]),fit(index[i+1]),fit(index[i+2]))
  }
  // The civilian rig has sandals but no foot underneath. Loft a low
  // heel, arch and tapered forefoot. Flex the toes at the toe-base joint.
  for(const side of [1,-1]){
    const ankle=side===1?4:8;
    const rows=[
      [-114,115,50,3,3],[-109,116,52,18,22],[-100,117,54,27,38],
      [-81,119,58,31,47],[-58,121,60,33,49],[-38,123,55,32,39],
      [-12,127,46,34,29],[16,131,37,38,24],[44,135,30,44,23],
      [65,138,26,45,20],[82,137,23,41,17],[98,132,21,33,14],
      [108,123,20,20,10],[111,121,20,3,3]
    ];
    const start=parts.length,N=20;
    rows.forEach(([z,x,y,rx,ry],r)=>{
      const toe=smoothstep(z,19,76);
      for(let k=0;k<N;k++){
        const a=k*2*Math.PI/N;
        pos.push((side*x+rx*Math.cos(a))*.001,(y+ry*Math.sin(a))*.001,z*.001);
        parts.push(0);coords.push(.13,.07);
        ids.push(ankle,ankle+1,0,0);weights.push(1-toe,toe,0,0);
        const u=start+r*N+k,v=start+r*N+(k+1)%N;
        if(r)tris.push(u-N,v-N,u,v-N,v,u)
      }
    });
    const end=start+(rows.length-1)*N;
    for(let k=1;k<N-1;k++)tris.push(start,start+k+1,start+k,end,end+k,end+k+1)
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  g.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
  g.setAttribute('armPanel',new T.Float32BufferAttribute(parts,1));
  g.setIndex(tris);g.computeVertexNormals();
  return g
}

function fabric(map){
  const m=new T.MeshStandardMaterial({map,roughness:.46,metalness:0,envMapIntensity:.72});
  m.name='SkyPark | coral and midnight kneesuit';
  m.customProgramCacheKey=()=> 'SkyParkSwimwear1';
  m.onBeforeCompile=s=>{
    s.vertexShader='attribute float armPanel;varying vec4 pattern;\n'+s.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\npattern=vec4(position,armPanel);');
    s.fragmentShader='varying vec4 pattern;\n'+s.fragmentShader
      .replace('#include <map_fragment>',`
        // Place seams in bind space so they follow every joint through
        // the stroke. Antialias the piping when looking down the lane.
        float x=abs(pattern.x),y=pattern.y,z=pattern.z;
        float aa=max(.0006,fwidth(x)+.45*fwidth(y));
        float cuff=.605+.012*cos(x*26.);
        float arm=step(.5,pattern.w);
        float skin=max(arm,1.-smoothstep(cuff-aa,cuff+aa,y));
        vec3 flesh=mix(vec3(.477,.231,.149),texture2D(map,vMapUv).rgb,arm);
        float wrist=smoothstep(.475,.496,x);
        flesh=mix(flesh,vec3(.52,.255,.15),wrist);
        float waist=smoothstep(.91,1.115,y)*(1.-smoothstep(1.115,1.39,y));
        float neck=smoothstep(1.29,1.46,y);
        float panel=x-(.123-.079*waist-.065*neck+.009*sin(y*18.)+.065*z);
        vec3 navy=vec3(.005,.026,.075),lagoon=vec3(.008,.26,.34);
        vec3 coral=vec3(.98,.072,.038),piping=vec3(1.,.70,.36);
        vec3 cloth=mix(navy,lagoon,smoothstep(-aa,aa,panel+.041));
        cloth=mix(cloth,coral,smoothstep(-aa,aa,panel));
        float seam=1.-smoothstep(.002,.002+aa,abs(panel+.007));
        float trim=1.-smoothstep(.002,.002+aa,abs(y-cuff-.015));
        float zip=(1.-smoothstep(.002,.002+aa,x))*smoothstep(1.13,1.19,y)*step(z,-.04);
        cloth=mix(cloth,piping,max(max(trim,seam),zip*.76));
        float band=1.-smoothstep(.006,.006+aa,abs(y-1.088));
        cloth=mix(cloth,navy,.86*band);
        diffuseColor.rgb=mix(cloth,flesh,skin);`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.51,.57,skin);')
  };
  return m
}

// Lazy first fitting. Keep the same skinned mesh, bind matrices, render
// layers and shadow flags for the pool capture. No network or clip changes.
export function swimWardrobe(cloth){
  const dry={geometry:cloth.geometry,material:cloth.material};
  let suit;
  return wet=>{
    if(wet&&!suit)suit={geometry:tailor(dry.geometry),material:fabric(dry.material.map)};
    const next=wet?suit:dry;
    cloth.geometry=next.geometry;cloth.material=next.material
  }
}

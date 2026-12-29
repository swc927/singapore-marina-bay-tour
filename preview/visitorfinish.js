import * as T from 'three';

// A single midpoint split on the outfit softens the low-poly sleeves, hem,
// shoulders and legs. Preserve silhouettes at hard edges and keep UV seams
// coincident by limiting curvature to the shared interior of each patch.
function refineClothes(mesh){
 const geo=mesh.geometry,src=geo.attributes,idx=geo.index.array;
 const attrs=['position','normal','uv','color','skinWeight','skinIndex'];
 const ids=src.skinIndex,weights=src.skinWeight;
 const edges=new Map(),order=[],indices=[];
 const n=src.position.count;
 function split(a,b){
   const key=Math.min(a,b)*n+Math.max(a,b);
   let e=edges.get(key);
   if(!e){
     e={a,b,index:n+order.length,count:0};
     edges.set(key,e);order.push(e)
   }
   e.count++;return e.index
 }
 for(let j=0;j<idx.length;j+=3){
   const a=idx[j],b=idx[j+1],c=idx[j+2];
   const u=split(a,b),v=split(b,c),w=split(c,a);
   indices.push(a,u,w,u,b,v,w,v,c,u,v,w)
 }
 const result=new T.BufferGeometry();
 for(const name of attrs){
   const from=src[name],stride=from.itemSize;
   const data=new from.array.constructor((n+order.length)*stride);
   data.set(from.array);
   result.setAttribute(name,new T.BufferAttribute(data,stride,from.normalized))
 }
 const dst=result.attributes;
 const start=new T.Vector3(),end=new T.Vector3(),na=new T.Vector3(),nb=new T.Vector3();
 const p=new T.Vector3(),axis=new T.Vector3(),delta=new T.Vector3();
 for(const {a,b,index:i,count} of order){
   start.fromBufferAttribute(src.position,a);end.fromBufferAttribute(src.position,b);
   na.fromBufferAttribute(src.normal,a);nb.fromBufferAttribute(src.normal,b);
   p.lerpVectors(start,end,.5);
   if(count===2&&na.dot(nb)>.52&&p.y>.11){
     axis.subVectors(end,start);
     delta.copy(na).multiplyScalar(-axis.dot(na)).addScaledVector(nb,axis.dot(nb))
       .multiplyScalar(.094).clampLength(0,.0036);
     p.add(delta)
   }
   dst.position.setXYZ(i,p.x,p.y,p.z);
   na.add(nb).normalize();dst.normal.setXYZ(i,na.x,na.y,na.z);
   for(const k of ['uv','color']){
     const attr=src[k];
     for(let j=0;j<attr.itemSize;j++)
       dst[k].setComponent(i,j,.5*(attr.getComponent(a,j)+attr.getComponent(b,j)))
   }
   // Bone IDs themselves cannot be interpolated. Resolve both endpoints'
   // influences onto the strongest four bones, then normalize them.
   const mix=new Map();
   for(const v of [a,b])for(let j=0;j<4;j++){
     const id=ids.getComponent(v,j),weight=weights.getComponent(v,j);
     if(weight>0)mix.set(id,(mix.get(id)||0)+weight)
   }
   const sorted=[...mix].sort((a,b)=>b[1]-a[1]||a[0]-b[0]).slice(0,4);
   const sum=sorted.reduce((a,t)=>a+t[1],0);
   sorted.forEach(([id,w],j)=>{
     dst.skinIndex.setComponent(i,j,id);dst.skinWeight.setComponent(i,j,w/sum)
   })
 }
 result.setIndex(indices);mesh.geometry=result;
 // This clip set animates bones only. Facial expression morphs remain
 // on the separate head mesh, with their original vertex indexing.
 mesh.morphTargetInfluences=undefined;mesh.morphTargetDictionary=undefined
}

function physical(source){
 const mat=new T.MeshPhysicalMaterial(),defines=mat.defines;
 T.MeshStandardMaterial.prototype.copy.call(mat,source);
 mat.defines=defines;
 mat.metalness=0;mat.envMapIntensity=.64;
 return mat
}

export function finishVisitor(gltf){
 const get=name=>gltf.scene.getObjectByName(name);
 const hair=get('Hair'),cloth=get('Outfit_original');
 refineClothes(cloth);
 const evening={value:0},textile={value:null},available={value:0};
 const textureIndex=cloth.userData.textileNormal;
 // Loading the optional map does not delay the first frame of the tour.
 const loaded=Number.isInteger(textureIndex)?gltf.parser.getDependency('texture',textureIndex).then(map=>{
   if(!map)return false;
   map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;map.needsUpdate=true;
   textile.value=map;available.value=1;return true
 }).catch(()=>false):Promise.resolve(false);
 const fabric=cloth.material=physical(cloth.material);
 fabric.sheen=.25;fabric.sheenRoughness=.73;fabric.sheenColor.setHex(0xc4b1a4);
 fabric.roughness=.94;
 fabric.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{textile,available,evening});
   shader.fragmentShader='uniform sampler2D textile;uniform float available,evening;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`
      #include <map_fragment>
      // Dark lower garments occupy the atlas corners. Exclude shoes,
      // hands and the magenta neck panel from the measured denim normal.
      float pants=smoothstep(.54,.59,vMapUv.y)*smoothstep(.159,.199,abs(vMapUv.x-.5));
      pants*=1.-smoothstep(.035,.087,diffuseColor.r);
      float blouse=smoothstep(.006,.039,diffuseColor.b-diffuseColor.g);
      vec3 grain=texture2D(textile,vMapUv*5.2).xyz*2.-1.;
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.53,1.75,2.08),pants);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.24,.66,.10))),.28*blouse);
      diffuseColor.rgb*=1.+available*pants*(grain.z-.79)*.35;`)
   .replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      normal=normalize(normal+available*pants*(tbn[0]*grain.x-tbn[1]*grain.y)*.43);`)
   .replace('#include <opaque_fragment>',`
      // A soft cool sky rim and lower, warmer shop bounce keep the dark
      // silhouette legible when the sun has dropped below the horizon.
      float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      outgoingLight+=evening*(diffuseColor.rgb*vec3(.12,.094,.072)
                          +edge*vec3(.009,.014,.024));
      #include <opaque_fragment>`)
 };
 fabric.customProgramCacheKey=()=> 'OlympicWalkGarment1';
 for(const mesh of [get('Body'),get('Skin_original')]){
   const m=mesh.material=physical(mesh.material);
   m.roughness=.77;m.ior=1.4;m.normalScale.setScalar(.72);
   m.onBeforeCompile=s=>{
     s.uniforms.evening=evening;
     s.fragmentShader='uniform float evening;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 albedo=diffuseColor.rgb;
        float skin=smoothstep(.01,.066,albedo.r-albedo.g);
        float grazing=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
        outgoingLight+=skin*albedo*vec3(1.,.61,.40)*(.035+.092*grazing+.115*evening);
        #include <opaque_fragment>`)
   };
   m.customProgramCacheKey=()=> 'OlympicWalkSkin1'
 }
 const locks=hair.material=physical(hair.material);
 locks.roughness=.66;locks.sheen=.28;locks.sheenRoughness=.63;
 locks.sheenColor.setHex(0x957663);locks.alphaTest=.72;locks.alphaToCoverage=false;
 locks.color.setRGB(1.72,1.56,1.42);locks.specularIntensity=.44;
 // Solid roots write depth. Composite the atlas's fine translucent fringe
 // separately so the face remains visible through the thinnest strands.
 const fringe=hair.clone(false);
 fringe.name='Hair | flyaway strands';
 fringe.material=locks.clone();fringe.castShadow=false;
 const tips=fringe.material;
 tips.transparent=true;tips.depthWrite=false;tips.forceSinglePass=true;
 tips.alphaTest=.035;
 tips.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>',
     '#include <alphatest_fragment>\nif(diffuseColor.a>=.72)discard;');
 };
 tips.customProgramCacheKey=()=> 'OlympicWalkHair1';
 hair.parent.add(fringe);
 const positions=hair.geometry.attributes.position;
 const rest=positions.array.slice();positions.setUsage(T.DynamicDrawUsage);
 let drift=0,lift=0;
 function animate(dt,time,night,turn,pace,air,fast){
   evening.value=night;
   drift=T.MathUtils.damp(drift,T.MathUtils.clamp(turn*.035,-.036,.036),7,dt);
   lift=T.MathUtils.damp(lift,air*(.017+.069*fast),6,dt);
   const loose=.0025+.009*pace+.014*air;
   for(let i=0;i<rest.length;i+=3){
     // The roots stay anchored. Motion increases towards the free ends.
     const k=1-T.MathUtils.smoothstep(rest[i+1],1.30,1.625);
     const phase=time*(4.1+air*6)+rest[i]*7+rest[i+1]*12;
     positions.array[i]=rest[i]+k*(drift+loose*Math.sin(phase));
     positions.array[i+1]=rest[i+1]+lift*.14*k*k;
     positions.array[i+2]=rest[i+2]-k*(lift+loose*(.6+.46*Math.cos(phase)))
   }
   positions.needsUpdate=true
 }
 return {animate,loaded}
}

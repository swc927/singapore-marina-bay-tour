// The large environment mirrors are cached. A small independent target
// resolves the moving visitor at close range, including in first person.
import * as T from 'three';
const V=()=>new T.Vector3();
const paneNames=new Set([
 'MBS | west curtain wall','MBS | street glazing','MBS | recessed balcony doors','MBS | silver balcony glazing',
 'Arrival | glass atrium','Arrival | door glazing','Shoppes_outer_glass','Shoppes_entrance_reflection',
 'Fullerton | Retail glass','Fullerton | Hotel glazing'
]);
const cell=x=>Math.floor(x/24);
const key=(x,z)=>x*65536+z;

// The fitted surfaces are static. Index in horizontal cells only so a tall
// office tower needs no separate copy for each storey.
export function paneIndex(meshes){
 const grid=new Map(),near=V(),normal=V(),closest=V(),plane=new T.Plane();
 for(const mesh of meshes){
   mesh.updateWorldMatrix(true,false);
   const {attributes:{position},index}=mesh.geometry;
   const read=(q,i)=>q.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld);
   for(let i=0;i<(index||position).count;i+=3){
     const tri=new T.Triangle(read(V(),i),read(V(),i+1),read(V(),i+2));
     if(tri.getArea()<.00001)continue;
     const {a,b,c}=tri;
     const x0=cell(Math.min(a.x,b.x,c.x)),x1=cell(Math.max(a.x,b.x,c.x));
     const z0=cell(Math.min(a.z,b.z,c.z)),z1=cell(Math.max(a.z,b.z,c.z));
     for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
       const k=key(x,z);
       if(!grid.has(k))grid.set(k,[]);
       grid.get(k).push(tri)
     }
   }
 }
 return (centre,eye)=>{
   let best=24*24,hit=null;
   const x=cell(centre.x),z=cell(centre.z);
   for(let u=x-1;u<=x+1;u++)for(let w=z-1;w<=z+1;w++){
     const entries=grid.get(key(u,w));
     if(!entries)continue;
     for(const tri of entries){
       const {a,b,c}=tri;
       if(centre.y<Math.min(a.y,b.y,c.y)-24||centre.y>Math.max(a.y,b.y,c.y)+24)continue;
       const distance=tri.closestPointToPoint(centre,near).distanceToSquared(centre);
       if(distance>=best)continue;
       plane.setFromNormalAndCoplanarPoint(tri.getNormal(normal),a);
       if(plane.distanceToPoint(eye)*plane.distanceToPoint(centre)<=.001)continue;
       closest.copy(near);best=distance;hit=tri
     }
   }
   if(!hit)return null;
   return plane.setFromNormalAndCoplanarPoint(hit.getNormal(normal),closest)
 }
}
export function reflectedEye(cam,eye,centre,plane){
 cam.position.copy(eye).addScaledVector(plane.normal,-2*plane.distanceToPoint(eye));
 const d=cam.position.distanceTo(centre);
 // Keep the full arm span inside the target as the camera moves in.
 cam.fov=2*Math.atan(1.34/Math.max(.1,d-.23))*180/Math.PI;
 cam.lookAt(centre);cam.updateProjectionMatrix();cam.updateMatrixWorld()
}

function patch(mat,uniforms){
 const base=mat.onBeforeCompile,cache=mat.customProgramCacheKey();
 const mask=mat.userData.mirrorGlass||'1.0';
 mat.customProgramCacheKey=()=>cache+'-visitor18-'+mask;
 mat.onBeforeCompile=function(shader,renderer){
   base.call(this,shader,renderer);
   Object.assign(shader.uniforms,uniforms);
   // Reconstruct a ray from this glass fragment, then intersect the plane
   // through the rig perpendicular to the reflected camera. On flat glass
   // all these rays pass through that camera. On curved glass each pixel
   // follows its own surface normal using the nearest facet as a reference.
   shader.fragmentShader=`
     uniform sampler2D figureMap;
     uniform mat4 figureVP;
     uniform vec3 figureCentre,figureAxis;
     uniform float figureActive;
   `+shader.fragmentShader.replace('#include <opaque_fragment>',`
     if(figureActive>0. && dot(vViewPosition,vViewPosition)<1156.){
       vec3 viewer18=normalize(vViewPosition);
       vec3 surface18=cameraPosition-transformDirectionByInverseViewMatrix(viewer18,viewMatrix)*length(vViewPosition);
       vec3 ray18=transformDirectionByInverseViewMatrix(reflect(-viewer18,normal),viewMatrix);
       float travel18=dot(figureCentre-surface18,figureAxis)/max(.001,dot(ray18,figureAxis));
       if(travel18>0. && travel18<24. && dot(ray18,figureAxis)>.25){
         vec4 q18=figureVP*vec4(surface18+travel18*ray18,1.);
         vec2 uv18=.5+.5*q18.xy/q18.w;
         if(q18.w>0. && all(lessThan(abs(uv18-.5),vec2(.5)))){
           vec4 rig18=texture2D(figureMap,uv18);
           float edge18=1.-clamp(abs(dot(normal,viewer18)),0.,1.);
           float coat18=(.75+.17*edge18*edge18)*(1.-smoothstep(13.,24.,travel18))*(${mask});
           outgoingLight=outgoingLight*(1.-coat18*rig18.a)+rig18.rgb*vec3(.82,.96,1.)*coat18;
           diffuseColor.a=mix(diffuseColor.a,1.,rig18.a*coat18);
         }
       }
     }
     #include <opaque_fragment>`);
 };
 mat.needsUpdate=true
}

export function installVisitorReflection(scene,renderer,visitor){
 const glass=[],mats=new Set(),layer=29;
 visitor.frame.traverse(o=>o.layers.enable(layer));
 scene.traverse(o=>{
   if(o.isLight)o.layers.enable(layer);
   if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material))return;
   const mat=o.material;
   if(!paneNames.has(o.name)&&!mat.userData.mirrorGlass&&mat.customProgramCacheKey()!=='MarinaAppleGlass1')return;
   glass.push(o);mats.add(mat)
 });
 const nearest=paneIndex(glass);
 const cam=new T.PerspectiveCamera(45,1,.025,64);
 cam.layers.set(layer);
 const size=innerWidth<820?256:448;
 const target=new T.WebGLRenderTarget(size,size,{
   type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
 });
 target.texture.name='Moving visitor in glass';
 const centre=V(),axis=V(),vp=new T.Matrix4(),enabled={value:0};
 const uniforms={figureActive:enabled,figureMap:{value:target.texture},figureCentre:{value:centre},figureAxis:{value:axis},figureVP:{value:vp}};
 for(const mat of mats)patch(mat,uniforms);
 const colour=new T.Color(),lamp=V();
 function update(eye,active,night){
   enabled.value=0;
   if(!active||visitor.swimming)return;
   centre.copy(visitor.frame.position);centre.y+=visitor.flying?1.04:.91;
   const plane=nearest(centre,eye.position);
   if(!plane)return;
   reflectedEye(cam,eye.position,centre,plane);
   cam.getWorldDirection(axis);vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
   const {frame,focus}=visitor;
   const visible=frame.visible,power=focus.intensity,shadow=renderer.shadowMap.autoUpdate;
   const bg=scene.background,old=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();
   renderer.getClearColor(colour);
   try{
     // The existing camera-side portrait light would backlight the face
     // in this pass. Place its virtual counterpart at the glass side.
     lamp.copy(focus.position);
     frame.visible=true;
     focus.position.copy(centre).addScaledVector(axis,-1.52);
     focus.position.y+=1.16;
     focus.intensity=2.35+night*1.75;
     renderer.shadowMap.autoUpdate=false;scene.background=null;
     renderer.setClearColor(0,0);renderer.setRenderTarget(target);
     renderer.render(scene,cam);
     enabled.value=1
   }finally{
     renderer.setRenderTarget(old);renderer.setClearColor(colour,alpha);scene.background=bg;
     renderer.shadowMap.autoUpdate=shadow;frame.visible=visible;focus.intensity=power;focus.position.copy(lamp)
   }
 }
 // No feedback when drawing reflections of buildings into water or glass.
 return (eye,active,night,draw)=>{
   update(eye,active,night);
   try{draw(night)}finally{enabled.value=0}
 }
}

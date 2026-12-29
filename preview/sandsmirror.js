// One off-axis mirror per bay-facing tower. Each glass plane is a window
// onto the scene from an eye reflected across that tower's own axis.
import * as T from 'three';
import {tower} from './sandsprofile.js';
import {measureBays,patchBays,balconyRooms} from './rooms17.js';
const up=new T.Vector3(0,1,0);
const span=70,height=178;
export function westPlane(index){
 const {p}=tower(index);
 const center=p(.5,0,0).setY(1.5);
 const right=p(0,0,110).sub(p(1,0,110)).normalize();

 const bounds=new T.Box3().setFromPoints([p(0,0,176),p(1,0,0),p(1,0,176),p(0,0,0)]).expandByScalar(2);
 return planeWindow(center,right,bounds,span,height)
}
function planeWindow(center,right,bounds,span,height){
 const normal=up.clone().cross(right);
 const camera=new T.PerspectiveCamera();
 function aim(eye){
   const offset=eye.clone().sub(center),distance=offset.dot(normal);
   if(distance<=.12)return false;
   const u=-offset.dot(right),v=-offset.y-1;
   camera.position.copy(eye).addScaledVector(normal,-2*distance);
   camera.lookAt(camera.position.clone().add(normal));
   camera.near=distance;camera.far=distance+11000;
   camera.projectionMatrix.makePerspective(u-span/2,u+span/2,v+height,v,camera.near,camera.far);
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
   camera.updateMatrixWorld();return true
 }
 return {center,right,normal,camera,bounds,aim}
}

export function installMirrors(scene,renderer,hotel,water,sky,visitor){
 const mobile=innerWidth<820;
 const mirrors=[0,1,2].map(i=>{
   const plane=westPlane(i);
   const rt=new T.WebGLRenderTarget(mobile?160:288,mobile?400:736,{
     type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,
     minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true
   });
   rt.texture.name='Bay mirror '+(i+1);
   return {...plane,rt,prev:null,stamp:null}
 });
 let mainEye=null;
 const day={value:1};
 const enabled={value:0};
 const primaryPass=(_r,_s,camera)=>{enabled.value=Number(camera===mainEye)};

 balconyRooms(hotel,day,enabled,primaryPass);
 for(const name of ['MBS | west curtain wall','MBS | street glazing']){
   const mesh=hotel.getObjectByName(name);
   if(!mesh)continue;
   // Separate attributes keep the photographed interiors, evening emission
   // and reflected scene in independent coordinate systems.
   const pos=mesh.geometry.attributes.position;
   const attr=new T.BufferAttribute(new Float32Array(pos.count*3),3);
   const q=new T.Vector3();
   for(let i=0;i<pos.count;i++){
     q.fromBufferAttribute(pos,i);
     const k=q.z>86?0:q.z> -10?1:2;
     const m=mirrors[k],h=q.y;
     attr.setXYZ(i,.5+q.sub(m.center).dot(m.right)/span,(h+1)/height,k);
   }
   mesh.geometry.setAttribute('glassUV',attr);
   measureBays(mesh);
   mesh.onBeforeRender=primaryPass;
   const mat=mesh.material;
   mat.envMapIntensity=.062;mat.roughness=.215;mat.metalness=.07;
   mat.customProgramCacheKey=()=> 'sands-planar-interiors-17';
   mat.onBeforeCompile=s=>{
     patchBays(s);
     s.uniforms.glassDay=day;s.uniforms.glassLive=enabled;
     mirrors.forEach((m,i)=>s.uniforms['bay'+i]={value:m.rt.texture});
     s.vertexShader='attribute vec3 glassUV; varying vec3 pane;\n'+s.vertexShader.replace(
       '#include <begin_vertex>','#include <begin_vertex>\npane=glassUV;');
     s.fragmentShader='uniform sampler2D bay0,bay1,bay2; uniform float glassDay,glassLive; varying vec3 pane;\n'+
       s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 incident=normalize(vViewPosition);
       float graze=1.-clamp(abs(dot(incident,normal)),0.,1.);
       vec2 panel=vec2((pane.x-.5)*70./1.56,(pane.y*178.-20.5)/3.);
       vec2 tile=floor(panel);
       float rnd=fract(52.982*fract(dot(tile,vec2(.06711056,.00583715))));
       float clarity=1.-smoothstep(.3,2.1,max(fwidth(panel.x),fwidth(panel.y)));
       vec2 bend=(.15*(rnd-.5)+.105*sin(6.28318*panel))*clarity;
       vec2 xy=pane.xy+bend/vec2(70.,178.);
       // Differentiate before selecting a sampler so tower edges keep their mip.
       vec2 dx=dFdx(pane.xy),dy=dFdy(pane.xy);
       vec3 ray=pane.z<.5?textureGrad(bay0,xy,dx,dy).rgb:
                pane.z<1.5?textureGrad(bay1,xy,dx,dy).rgb:textureGrad(bay2,xy,dx,dy).rgb;
       float f=.178+.57*pow(graze,3.4);
       float transmission=.57-.34*graze;
       vec3 room=(outgoingLight-totalEmissiveRadiance)*transmission*vec3(.72,.95,1.03);
       float coat=.93+.25*(rnd-.5)*clarity;
       room+=totalEmissiveRadiance*(.88-.42*graze);
       vec3 glass=room17(room,vViewPosition,glassDay,glassLive)
         +ray*vec3(.57,.87,1.)*f*coat*(.9+.1*glassDay);
       outgoingLight=mix(outgoingLight,glass,glassLive);
       #include <opaque_fragment>`);
   };
 }
 // A second recursion through the water reflector would include the mirror
 // target itself. A non-reflecting water surface fills its footprint here.
 const bay=new T.Mesh(new T.PlaneGeometry(14000,14000),new T.MeshBasicMaterial());
 bay.rotation.x=-Math.PI/2;bay.position.y=.53;bay.visible=false;scene.add(bay);
 // The entrance looks out along Sheares Link. A shorter reflection plane
 // covers the doors and the base of the atrium, including the truss soffit.
 const p=tower(0).p;
 const center=p(1+.52/55,33,0).setY(1.5);
 const right=p(1,32,0).sub(p(1,33,0)).normalize();
 const doorPlane=planeWindow(center,right,new T.Box3().setFromCenterAndSize(center.clone().setY(12),new T.Vector3(44,26,34)),46,28);
 const entry={...doorPlane,rt:new T.WebGLRenderTarget(mobile?384:800,mobile?224:480,{
   minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true,
   type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
 }),prev:null,stamp:null};
 const portal=[hotel.getObjectByName('Arrival | glass atrium'),hotel.getObjectByName('Arrival | door glazing')];
 const court={value:0};
 for(const mesh of portal){
   const mat=mesh.material,door=mesh===portal[1];
   mesh.onBeforeRender=primaryPass;
   const pos=mesh.geometry.attributes.position;
   const uv=new T.BufferAttribute(new Float32Array(pos.count*2),2);
   const q=new T.Vector3();
   for(let i=0;i<pos.count;i++){
     q.fromBufferAttribute(pos,i).sub(center);
     uv.setXY(i,.5+q.dot(right)/46,(pos.getY(i)+1)/28);
   }
   mesh.geometry.setAttribute('courtUV',uv);
   mat.customProgramCacheKey=()=> 'arrival-mirror-'+Number(door);
   mat.onBeforeCompile=s=>{
     s.uniforms.outside={value:entry.rt.texture};
     s.uniforms.court=court;s.uniforms.directView=enabled;
     s.vertexShader='attribute vec2 courtUV; varying vec2 coords;\n'+s.vertexShader.replace(
       '#include <begin_vertex>','#include <begin_vertex>\ncoords=courtUV;');
     s.fragmentShader='uniform sampler2D outside; uniform float court,directView; varying vec2 coords;\n'+
     s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 ray=texture2D(outside,coords).rgb;
       float edge=1.-abs(dot(normal,normalize(vViewPosition)));
       float f=.43+.47*pow(edge,3.);
       float amount=court*directView*(1.-smoothstep(.64,.97,coords.y));
       vec3 behind=(outgoingLight-totalEmissiveRadiance)*.37+totalEmissiveRadiance*${door?'.33':'.62'};
       outgoingLight=mix(outgoingLight,behind+ray*vec3(.67,.93,.97)*f,amount);
       #include <opaque_fragment>`);
   };
 }
 const omit=[hotel,water,visitor.frame,visitor.shadow];
 scene.traverse(obj=>{
   if(obj.isInstancedMesh&&/^(Leafy planting|Palms|Palm stems|Palm crowns|Fern 02|Hotel planting)/.test(obj.name))omit.push(obj)
 });
 const frustum=new T.Frustum(),vp=new T.Matrix4();
 return (eye,stamp,sunlight)=>{
   day.value=sunlight;
   mainEye=eye;
   eye.updateMatrixWorld();
   frustum.setFromProjectionMatrix(vp.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));
   const pending=mirrors.filter(m=>{
     if(!frustum.intersectsBox(m.bounds)||!m.aim(eye.position))return false;
     const moved=!m.prev||m.prev.distanceTo(eye.position)>Math.max(.048,m.camera.near*.0015);
     return moved||stamp!==m.stamp;
   });
   const r=eye.position.distanceTo(center);
   court.value=r<100&&frustum.intersectsBox(entry.bounds)&&entry.aim(eye.position)?
     1-T.MathUtils.smoothstep(r,76,100):0;
   if(court.value&&(!entry.prev||entry.prev.distanceTo(eye.position)>.026||entry.stamp!==stamp))pending.push(entry);
   if(!pending.length)return;
   const previous=renderer.getRenderTarget(),shadows=renderer.shadowMap.autoUpdate;
   const vis=omit.map(o=>o.visible),skyEye=sky.position.clone(),light=visitor.focus.intensity;
   renderer.shadowMap.autoUpdate=false;
   omit.forEach(o=>o.visible=false);
   visitor.focus.intensity=0;
   bay.visible=true;bay.material.color.setHex(0x316060).multiplyScalar(.07+.9*sunlight);
   try{
     for(const m of pending){
       if(m===entry){
         hotel.visible=true;
         for(const mesh of portal)mesh.visible=false;
         for(const o of omit)if(o.name.startsWith('Hotel planting'))o.visible=true;
       }
       sky.position.copy(m.camera.position);
       renderer.setRenderTarget(m.rt);renderer.render(scene,m.camera);
       m.prev=eye.position.clone();m.stamp=stamp;
     }

   }finally{
     for(const mesh of portal)mesh.visible=true;
     renderer.setRenderTarget(previous);renderer.shadowMap.autoUpdate=shadows;
     omit.forEach((o,i)=>o.visible=vis[i]);sky.position.copy(skyEye);
     visitor.focus.intensity=light;bay.visible=false
   }
 }
}

import * as T from 'three';
import {bridgePoint,bridgeLength} from './wharf.js';
import {Reflector} from 'three/addons/objects/Reflector.js';

// Two-dimensional wave slopes. Sum periodic Fourier components once at load.
// The GPU can then filter the short waves at grazing angles instead of
// sampling a few high frequencies directly at each pixel.
function waveSlopes(){
 const n=256,pi=2*Math.PI,a=new Float32Array(n*n*2),bytes=new Uint8Array(n*n*4);
 let seed=847;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<72;i++){
   const f=2+Math.pow(random(),1.8)*33,b=random()*2.6-.4;
   const kx=Math.round(Math.sin(b)*f),kz=Math.round(Math.cos(b)*f);
   const phase=random()*pi,w=.050*(.65+random())/f;
   const row=new Float32Array(n);
   for(let j=0;j<n;j++)row[j]=w*Math.sin(pi*j/n+phase);
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
     const p=2*(y*n+x),v=row[(x*kx+y*kz)&255];a[p]+=kx*v;a[p+1]+=kz*v
   }
 }
 for(let i=0;i<n*n;i++){
   for(let j=0;j<2;j++)bytes[4*i+j]=T.MathUtils.clamp(Math.round(127.5+152*a[2*i+j]),0,255);
   bytes[4*i+3]=255;
 }
 const t=new T.DataTexture(bytes,n,n);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
 t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
 return t
}

export function createBay(sunDir,haze){
 const sheet=new Reflector(new T.PlaneGeometry(10800,10800),{textureWidth:16,textureHeight:16,clipBias:.00004,multisample:0});
 sheet.rotation.x=-Math.PI/2;
 const wm=sheet.material;
 sheet.userData.resize=()=>{
   const s=Math.min(1.12,1728/Math.max(innerWidth,innerHeight));
   sheet.getRenderTarget().setSize(Math.floor(innerWidth*s),Math.floor(innerHeight*s));
 };
 sheet.userData.resize();
 const piers=Array.from({length:10},(_,i)=>{
   const q=bridgePoint((i+.55)*bridgeLength/10);return new T.Vector2(q.x,q.z)
 });
 Object.assign(wm.uniforms,{piers:{value:piers},sunDir:{value:sunDir},time:{value:0},day:{value:1},surfaceHaze:{value:haze},slopes:{value:waveSlopes()}});
 wm.vertexShader=wm.vertexShader.replace('varying vec4 vUv;','varying vec4 vUv; varying vec3 wPos;').replace('vUv = textureMatrix','wPos=(modelMatrix*vec4(position,1.)).xyz;vUv = textureMatrix');
 wm.fragmentShader=`
 uniform float time,day;
 uniform vec3 surfaceHaze,sunDir;
 uniform sampler2D tDiffuse,slopes;
 uniform vec2 piers[10];
 varying vec4 vUv;
 varying vec3 wPos;
 vec2 ripple(vec2 p){return texture2D(slopes,p).rg-.5;}
 vec3 mirror(vec2 p){return texture2D(tDiffuse,clamp(p,.001,.999)).rgb;}
 void main(){
   vec3 eye=cameraPosition-wPos;
   float dist=max(length(eye),.01);eye/=dist;
   float t=time;
   vec2 p=wPos.xz;
   mat2 rot=mat2(.8,.6,-.6,.8);
   // Long wind bands break the repeating shimmer. Reflect the waves
   // around the pavilion and damp the capillary ripples under the bridge.
   vec2 longWave=ripple(rot*p*.0128+vec2(t*.008,-t*.006));
   vec2 delta=p-vec2(-270.295,74.041);
   float radius=length(delta),under=0.,edge=0.;
   vec2 rebound=vec2(0.);
   if(radius<48.){
     float nearest=100.;
     for(int i=0;i<10;i++)nearest=min(nearest,length(p-piers[i]));
     under=1.-smoothstep(.45,3.2,nearest);
     edge=max(1.-smoothstep(.19,.84,nearest),1.-smoothstep(14.,17.3,radius));
     rebound=delta/max(radius,.001)*sin(7.1*radius-4.5*t+3.*longWave.r)
          *.013*(1.-smoothstep(14.,21.,radius));
   }
   vec2 swell=ripple(p*.058+vec2(t*.024,-t*.013)+.047*longWave);
   vec2 chop=ripple(rot*p*.197+vec2(-t*.036,t*.028)+.029*swell);
   vec2 wind=ripple(p.yx*.76+vec2(t*.061,t*.018)+.043*chop);
   vec2 slope=longWave*.061+swell*.117+rebound+
      (chop*.158+wind*.119)*(1.+.67*longWave.y-.43*under);
   vec3 norm=normalize(vec3(slope.x,1.,slope.y));
   float f=pow(1.-clamp(dot(eye,norm),.0,1.),4.5);
   vec2 uv=vUv.xy/vUv.w;
   vec2 glint=(viewMatrix*vec4(slope.x,0.,slope.y,0.)).xz;
   float mag=smoothstep(0.,5.,dist)*(.42+.58/(1.+.009*dist));
   vec2 offset=glint*vec2(.084+.16*eye.y,.52)*mag;
   vec2 blur=vec2(.00071,.0026)*mag;
   vec3 refl=.46*mirror(uv+offset)+.18*mirror(uv+offset+blur)+.18*mirror(uv+offset-blur)
            +.09*mirror(uv+offset*.64)+.09*mirror(uv+offset*1.32);
   vec3 base=mix(vec3(.0012,.0042,.008),vec3(.036,.092,.083),day);
   base*=1.+.48*swell.x+.29*chop.y;
   // Low grazing angles stretch window and handrail highlights vertically.
   vec2 spread=vec2(.15*offset.x,.012+abs(offset.y)*.93);
   vec3 trail=.5*(mirror(uv+offset+spread)+mirror(uv+offset-spread));
   refl=mix(refl,trail,(1.-day)*(.13+.13*f));
   base*=mix(.24,1.,smoothstep(14.,22.,radius));
   vec3 col=mix(base,refl,.102+.77*f);
   col+=max(refl-vec3(.28),0.)*(1.-day)*(.12+.33*f);
   vec3 h=normalize(eye+sunDir);
   col*=1.-.51*edge-.13*under;
   float cosine=clamp(dot(h,norm),0.,1.);
   float spec=.72*pow(cosine,1820.)+.09*pow(cosine,294.);
   col+=vec3(1.,.78,.49)*spec*5.9*day*smoothstep(.0,.09,sunDir.y);
   col=mix(col,surfaceHaze,smoothstep(620.,3650.,dist));
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`;
 return sheet
}

// A single nearby radiance probe includes the actual promenade and hotel.
// Use the panorama on the rest of the city and during the offscreen capture.
export function glassProbe(scene,renderer,dome,water,sky,visitor){
 const rt=new T.WebGLCubeRenderTarget(innerWidth<820?192:384,{type:T.HalfFloatType});
 const probe=new T.CubeCamera(.3,12000,rt);
 probe.position.copy(dome.position);probe.position.y=9;
 const floor=new T.Mesh(new T.PlaneGeometry(14000,14000),new T.MeshBasicMaterial());
 floor.rotation.x=-Math.PI/2;floor.visible=false;scene.add(floor);
 const omit=[dome,water,visitor.frame,visitor.shadow];
 scene.traverse(o=>{
   if(o.isInstancedMesh&&/^(Leafy planting|Palms|Palm stems|Palm crowns|Fern 02|Hotel planting)/.test(o.name))omit.push(o)
 });
 const mats=new Set();
 dome.traverse(o=>{if(o.material?.isMeshStandardMaterial)mats.add(o.material)});
 let key='',request='',at=0;
 return (stamp,now,day,force)=>{
   if(stamp===key)return;
   if(request!==stamp){request=stamp;at=now}
   if(!force&&now-at<280)return;
   key=stamp;
   const vis=omit.map(o=>o.visible),eye=sky.position.clone(),lamp=visitor.focus.intensity;
   const shadows=renderer.shadowMap.autoUpdate;
   omit.forEach(o=>o.visible=false);visitor.focus.intensity=0;
   floor.material.color.setHex(0x345755).multiplyScalar(.04+day);
   floor.visible=true;sky.position.copy(probe.position);
   renderer.shadowMap.autoUpdate=false;
   try{probe.update(renderer,scene)}finally{
     renderer.shadowMap.autoUpdate=shadows;
     omit.forEach((o,i)=>o.visible=vis[i]);visitor.focus.intensity=lamp;
     floor.visible=false;sky.position.copy(eye)
   }
   for(const m of mats)if(m.envMap!==rt.texture){m.envMap=rt.texture;m.needsUpdate=true}
 }
}

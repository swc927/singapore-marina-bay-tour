// Bake four light samples above each patch of floor from the actual lamps,
// trims and fixture footprints. One shared sheet, no shadow pass per store.
import * as T from 'three';
const width=2048,height=768;
export function displayLight(){
 const pixels=new Uint8Array(width*height*4);
 const texture=new T.DataTexture(pixels,width,height);
 texture.minFilter=texture.magFilter=T.LinearFilter;
 texture.needsUpdate=true;
 let active=false;
 const empty=new T.Vector4(0,0,0,-1);
 let key=empty,profile;
 const row=32,depth=48,count=row*depth*4;
 const lights=new Float32Array(count),occlusion=new Float32Array(count);
 function begin({x,y,z,dir},study){
   active=true;profile=study;
   key=new T.Vector4(x,y,z,study.id);
   lights.fill(0);occlusion.fill(0)
 }
 function footprint(x,y,z,w,h,d,lamp=0){
   if(!active)return;
   const cx=Math.abs(x-key.x)*4,cz=(z-key.z)*4.5+23.5;
   const dx=w*2,dz=d*2.25;
   const spread=lamp?7:3;
   const left=Math.max(0,Math.floor(cx-dx-spread)),right=Math.min(row,Math.ceil(cx+dx+spread));
   const front=Math.max(0,Math.floor(cz-dz-spread)),back=Math.min(depth,Math.ceil(cz+dz+spread));
   for(let level=0;level<4;level++){
     const delta=level*1.5-(y-key.y);
     const vertical=lamp?Math.exp(-Math.max(0,delta)*3-.39*Math.abs(delta)):Math.exp(-3*Math.max(0,Math.abs(delta)-h*.5));
     if(vertical<.04)continue;
     for(let j=front;j<back;j++)for(let i=left;i<right;i++){
       const u=Math.max(0,Math.abs(i+.5-cx)-dx),v=Math.max(0,Math.abs(j-cz)-dz);
       const n=(level*depth+j)*row+i;
       if(lamp)lights[n]+=lamp*vertical*Math.exp(-.096*(u*u+v*v));
       else occlusion[n]=Math.max(occlusion[n],vertical*Math.exp(-.65*(u*u+v*v)))
     }
   }
 }
 function end(){
   const {id,base}=profile;
   const dim=['charcoal','dark','black','navy'].includes(base);
   const cool=['silver','white','steel','grey','pale'].includes(base);
   for(let level=0;level<4;level++)for(let j=0;j<depth;j++)for(let i=0;i<row;i++){
     const t=((Math.floor(id/16)*depth+j)*width+(id%16*4+level)*row+i)*4;
     const n=(level*depth+j)*row+i;
     pixels[t]=Math.round(255*(1-Math.exp(-lights[n])));
     pixels[t+1]=Math.round(255*occlusion[n]);
     pixels[t+2]=cool?202:dim?0:81;
     pixels[t+3]=dim?97:cool?239:187
   }
   texture.needsUpdate=true;key=empty;active=false
 }
 return {texture,begin,end,get key(){return key},
   lamp:(x,y,z,w,h,d)=>footprint(x,y,z,w,h,d,w*d<.003?.18:.72),
   shadow:(x,y,z,w,h,d)=>footprint(x,y,z,w,h,d)
 }
}

export function illuminate(shader,light){
 shader.uniforms.baked={value:light.texture};
 shader.vertexShader='attribute vec4 suite;varying vec4 localShop; varying vec3 shopEye; varying vec3 shopNormal;\n'+shader.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\n localShop=vec4((instanceMatrix*vec4(position,1.)).xyz-suite.xyz,suite.w); shopEye=(-modelViewMatrix[3].xyz)*mat3(modelViewMatrix)-suite.xyz; shopNormal=transformedNormal*mat3(modelViewMatrix);');
 shader.fragmentShader='uniform sampler2D baked; varying vec4 localShop; varying vec3 shopEye; varying vec3 shopNormal;\n'+shader.fragmentShader
 .replace('#include <opaque_fragment>',`
   if(localShop.w>=0.){
     float id=localShop.w;
     vec3 point=localShop.xyz;
     float slice=clamp(point.y/1.5,0.,3.);
     vec2 atlas=vec2(mod(id,16.)*128.,floor(id/16.)*48.);
     vec2 ij=clamp(vec2(abs(point.x)*4.,24.+4.5*point.z),vec2(.5),vec2(31.5,47.5));
     vec2 stride=vec2(32.,0.);
     vec2 res=vec2(2048.,768.);
     vec4 lower=texture2D(baked,(atlas+ij+floor(slice)*stride)/res);
     vec4 upper=texture2D(baked,(atlas+ij+ceil(slice)*stride)/res);
     vec4 field=mix(lower,upper,fract(slice));
     float dist=abs(point.x);
     float sideWall=4.8-abs(point.z);
     float moulding=exp(-4.*max(0.,min(sideWall,6.65-dist)));
     float bottomEdge=exp(-3.*abs(point.y));
     float spotLight=.5+.5*cos(3.35*point.z);
     float cone=exp(-.66*pow(abs(dist-3.72),2.));
     vec3 lamp=mix(vec3(1.,.659,.365),vec3(.94,.977,1.),field.b);
     float relief=1.-field.g*(.26+bottomEdge*.21)-.19*moulding-.14*bottomEdge;
     float spill=(.08+.26*field.a)*field.r+.09*cone*spotLight;
     outgoingLight*=relief*(.26+.53*field.a);
     outgoingLight+=lamp*diffuseColor.rgb*relief*(.039+spill*(1.53+.13*late));
     // Project the view ray onto the upper light slice for broad, moving
     // specular reflections. The batch transform is rigid. Gloss depends on finish.
     vec3 n=normalize(shopNormal);
     vec3 sight=normalize(shopEye-point);
     vec3 ray=reflect(-sight,n);
     vec3 hit=point+ray*(4.50-point.y)/max(.01,ray.y);
     vec2 st=vec2(abs(hit.x)*4.,24.+4.5*hit.z);
     vec2 coord=(atlas+3.*stride+clamp(st,vec2(.5),vec2(31.5,47.5)))/res;
     float visible=smoothstep(.05,.43,ray.y)*(1.-smoothstep(6.,7.,abs(hit.x)))*(1.-smoothstep(4.2,4.8,abs(hit.z)));
     float sheen=texture2D(baked,coord).r;
     float f=pow(1.-clamp(dot(sight,n),0.,1.),4.);
     float gloss=.035+.39*metalnessFactor+.19*bottomEdge+.28*f;
     float facing=clamp(.77+.21*n.y+.11*abs(n.x),.46,1.);
     outgoingLight*=facing;
     outgoingLight+=lamp*(visible*sheen*sheen*gloss+.052*field.r*max(0.,normal.z));
     outgoingLight+=mix(lamp,diffuseColor.rgb,.29)*f*metalnessFactor*.17;
   }
   #include <opaque_fragment>
 `)
}

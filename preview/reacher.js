// Lightweight asymmetric spinnaker for a broad reach. All stations are local
// to the existing rig. The head follows the mast, tack the bowsprit and clew
// the working sheet. Curvature and panel seams move with the cloth.
import * as T from 'three';
const {sin,cos,PI}=Math;
const {damp,smoothstep}=T.MathUtils;
export function reacher(parent){
 const cols=36,rows=52;
 const geo=new T.PlaneGeometry(1,1,cols,rows);
 const p=geo.attributes.position,uv=geo.attributes.uv;
 const cloth=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.79,color:0xffffff});
 const glow={value:1};
 cloth.onBeforeCompile=shader=>{
   shader.uniforms.luminanceSail=glow;
   shader.vertexShader='varying vec2 radialUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nradialUV=uv;');
   shader.fragmentShader='varying vec2 radialUV;uniform float luminanceSail;\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 uvS=radialUV;
     float u=uvS.x,v=uvS.y;
     float h=min(v,1.-v);
     float cut=u+.17*sin(v*3.14159)-.12*v;
     vec3 ink=mix(vec3(.006,.047,.165),vec3(.012,.24,.52),smoothstep(.0,.72,cut));
     ink=mix(ink,vec3(.016,.48,.56),smoothstep(.72,.735,cut));
     ink=mix(ink,vec3(.87,.94,.89),smoothstep(.82,.831,cut));
     ink=mix(ink,vec3(.024,.23,.34),smoothstep(.865,.88,cut));
     float cornerSpan=length(vec2(min(u,1.-u)*.7,v));
     float spoke=atan(v+.001,min(u,1.-u)*.7+.001);
     vec2 seamGrid=vec2(mix(u*17.,spoke*7.,1.-smoothstep(.14,.27,v)),v*6.+.24*sin(3.14159*u));
     vec2 folded=abs(fract(seamGrid)-.5);
     vec2 seam=1.-smoothstep(vec2(.005),max(vec2(.009),fwidth(seamGrid)*.7),folded);
     float ripple=.056*sin(65.*spoke+31.*cornerSpan)*exp(-cornerSpan*6.);
     ink*=.97+ripple-.19*max(seam.x,seam.y)+.044*cos(seamGrid.x*6.2832);
     ink*=1.-.28*(1.-smoothstep(.08,.085,cornerSpan));
     float hem=min(h,min(u,1.-u));
     ink=mix(ink,vec3(.012,.066,.107),1.-smoothstep(.005,.011,hem));
     diffuseColor.rgb=ink;
   `).replace('#include <opaque_fragment>',`
     outgoingLight+=diffuseColor.rgb*(.04+.34*luminanceSail);
     #include <opaque_fragment>
   `);
 };
 const sail=new T.Mesh(geo,cloth);
 sail.name='Asymmetric spinnaker';sail.castShadow=true;sail.frustumCulled=false;
 parent.add(sail);p.setUsage(T.DynamicDrawUsage);
 const rope=new T.BufferGeometry(),ends=new T.BufferAttribute(new Float32Array(12),3);
 rope.setAttribute('position',ends);
 const sheets=new T.LineSegments(rope,new T.LineBasicMaterial({color:0x5b5550}));
 sheets.frustumCulled=false;parent.add(sheets);
 let fill=1,tack=1;
 function reset(){fill=1;tack=1}
 function update(dt,wind,speed,side,t,night){
   const shouldTack=side!==tack;
   const goal=shouldTack?0:smoothstep(-cos(wind),.09,.59)*smoothstep(speed,1.55,3.8);
   fill=damp(fill,goal,shouldTack?6:2.8,dt);
   if(shouldTack&&fill<.035)tack=side;
   sail.visible=sheets.visible=fill>.025;
   if(!sail.visible)return;
   glow.value=1-night;
   const breathe=fill*(1+.029*sin(1.87*t)+.015*sin(3.07*t+1));
   for(let i=0;i<p.count;i++){
     const u=uv.getX(i),v=uv.getY(i),taper=Math.pow(1-v,.65);
     const belly=sin(PI*v),broad=sin(PI*u),curve=sin(2.37*u);
     const wrinkles=.048*sin(31*u+8*v+4.1*t)*sin(PI*v)
        +.105*cos(v*22.-3.4*t+3*u)*Math.exp(-u*6.5)*belly;
     const x=tack*(1.58*belly*(1-u)-3.19*u*taper-1.4*broad*belly+wrinkles)*breathe;
     const z=-5.08+4.32*v+fill*(4.30*u*(1-v)-1.95*belly-2.33*broad*taper-.64*belly*curve);
     const y=1.06+10.70*v+fill*((.97*u+.28*broad)*(1-v)+.18*belly*broad);
     p.setXYZ(i,x,y,z)
   }
   p.needsUpdate=true;geo.computeVertexNormals();
   const k=rows*(cols+1)+cols;
   for(let i=0;i<2;i++){
     ends.setXYZ(2*i,p.getX(k),p.getY(k),p.getZ(k));
     ends.setXYZ(2*i+1,-tack*(i?.88:1.09),i?.95:.85,i?1.33:2.82)
   }
   ends.needsUpdate=true
 }
 return {update,reset}
}

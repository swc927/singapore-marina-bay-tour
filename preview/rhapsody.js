import * as THREE from 'three';

// Independent, silent 72-second illumination study. No recording or cue sheet.
// https://www.gardensbythebay.com.sg/en/things-to-do/calendar-of-events/garden-rhapsody.html
// https://www.gardensbythebay.com.sg/en/things-to-do/attractions/supertree-grove.html
// Visual references only: https://www.youtube.com/watch?v=bM1EvXHl2dc and
// https://www.youtube.com/watch?v=EE2nvxdI6P4
// World centres from models/grove.json © OpenStreetMap contributors (ODbL).
const trees = [
 [572839866,415.23,267.07,40],[572839871,463.31,185.05,45],
 [572839877,437.74,227.62,50],[681693635,459.41,259.06,41],
 [681695775,407.34,298.03,36],[681695782,489.74,166.41,41],
 [681695786,491.24,248.65,41],[681695790,498.31,200.01,41],
 [681695794,481.11,221.04,41],[681695798,427.47,173.38,41],
 [681695802,399.43,188.34,41],[681695810,385.71,221.25,41]
];
const sequence = `
 uniform float cycle;
 varying vec3 tint;
 varying float brightness;
 const float tau=6.283185307;
 // Interpolate blue, orchid, coral, pale gold, jade, then cyan.
 vec3 spectrum(float p){
   float k=6.*fract(p);
   float f=smoothstep(0.,1.,fract(k));
   vec3 a=vec3(.19,.32,1.), b=vec3(.79,.16,1.), c=vec3(1.,.125,.36);
   vec3 d=vec3(1.,.76,.29), e=vec3(.06,1.,.61), g=vec3(.075,.75,1.);
   if(k<1.)return mix(a,b,f);
   if(k<2.)return mix(b,c,f);
   if(k<3.)return mix(c,d,f);
   if(k<4.)return mix(d,e,f);
   if(k<5.)return mix(e,g,f);
   return mix(g,a,f);
 }
 void cue(vec3 world,vec3 local){
   // Time appears only in integer cycles. Phase delays travel in metres.
   vec2 offset=world.xz-vec2(437.74,227.62);
   float across=dot(offset,vec2(.008,.005));
   float radial=length(offset)*.012;
   float angle=atan(local.z,local.x);
   float h=local.y;
   float drift=.5+.5*cos(tau*cycle*2.);
   float delay=mix(across,radial,drift);
   float bloom=.5+.5*cos(tau*(cycle*12.-h*1.13-.61*delay));
   float sweep=.5+.5*sin(angle*2.+tau*(cycle*6.+delay*.41));
   float reveal=.5+.5*cos(tau*(cycle*4.-delay));
   float trail=bloom*bloom*(.52+.48*sweep);
   float crest=smoothstep(.49,.99,trail);
   vec3 c=spectrum(cycle*2.+.045+delay*.22+.105*h+.054*sweep);
   tint=mix(c,vec3(1.,.96,.89),crest*.67);
   brightness=.29+.21*reveal+.32*trail+.19*sweep;
 }
`;
const finish = `
 varying vec3 tint;
 varying float brightness;
 void main(){
 #ifdef PIXEL
   vec2 uv=gl_PointCoord*2.-1.;
   float r2=dot(uv,uv);
   float core=exp(-37.*r2);
   float glow=exp(-4.3*r2)*(1.-smoothstep(.63,1.,r2));
   vec3 rgb=mix(tint,vec3(1.),core*.56);
   float a=(core+.24*glow)*brightness;
 #else
   vec3 rgb=tint;
   float a=brightness;
 #endif
   gl_FragColor=vec4(pow(rgb,vec3(2.2)),a);
   #include <colorspace_fragment>
 }`;

export function createRhapsody(scene,grove){
 const group=new THREE.Group();
 group.name='Grove • night lighting';
 group.visible=false;
 scene.add(group);
 const cycle={value:0}, viewport={value:900};
 const common={transparent:true,depthWrite:false,depthTest:true,
   blending:THREE.AdditiveBlending,toneMapped:false,fragmentShader:finish};
 // Share the actual GLB surfaces. Only these overlays receive coloured light.
 grove.updateWorldMatrix(true,true);
 grove.traverse(node=>{
   if(!node.isMesh || !/Lattice|Upper.bowl|Planted.column/i.test(node.name))return;
   const tree=trees.find(t=>node.name.includes(t[0]));
   if(!tree)return;
   const [,x,z,h]=tree;
   const power=/Lattice/i.test(node.name)?1.04:/Upper/i.test(node.name)?.56:.27;
   const mat=new THREE.ShaderMaterial({...common,polygonOffset:true,
     polygonOffsetFactor:-1,polygonOffsetUnits:-1,
     uniforms:{cycle,centre:{value:new THREE.Vector4(x,1.5,z,h)},power:{value:power}},
     vertexShader:sequence+`
       uniform vec4 centre;
       uniform float power;
       void main(){
         vec4 w=modelMatrix*vec4(position,1.);
         vec3 local=(w.xyz-centre.xyz)/centre.w;
         cue(w.xyz,local);
         brightness*=power*(.46+.54*smoothstep(.08,.65,local.y));
         gl_Position=projectionMatrix*viewMatrix*w;
       }`});
   const overlay=new THREE.Mesh(node.geometry,mat);
   overlay.name='Wash '+node.name;
   overlay.matrixAutoUpdate=false;
   overlay.matrix.copy(node.matrixWorld);
   group.add(overlay);
 });
 // Sample the same sixteen alternating radial frames as models/bay.py. Small
 // lights follow straight segments, including every fork, down to the column.
 const positions=[], samples=[];
 for(const [,x,z,h] of trees){
   const xyz=(a,r,y)=>[r*Math.cos(a),y,-r*Math.sin(a)];
   function line(a,b,n,width){
     for(let k=1;k<=n;k++){
       const [dx,dy,dz]=a.map((v,i)=>v+(b[i]-v)*(k/n));
       positions.push(x+h*dx,1.5+h*dy,z+h*dz);
       samples.push(dx,dy,dz,width);
     }
   }
   for(let j=0;j<16;j++){
     const a=j*Math.PI/8, shift=j%2?.022:-.015;
     const plinth=xyz(a,.07,.015), mid=xyz(a,.066,.37), neck=xyz(a,.093,.585);
     line(plinth,mid,16,.94);
     line(mid,neck,10,1.08);
     function fork(p,angle,l){
       for(const side of [-1,1]){
         const theta=angle+side*[.117,.066,.035,.017][l];
         const point=xyz(theta,[.152,.24,.335,.414][l],[.704,.802,.886,.978][l]+shift);
         line(p,point,[5,4,2,1][l],[1.22,1.31,1.45,1.94][l]);
         if(l<3)fork(point,theta,l+1);
       }
     }
     fork(neck,a,0);
   }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('sampleData',new THREE.Float32BufferAttribute(samples,4));
 const material=new THREE.ShaderMaterial({...common,defines:{PIXEL:1},
   uniforms:{cycle,viewport},vertexShader:sequence+`
    attribute vec4 sampleData;
    uniform float viewport;
    void main(){
      cue(position,sampleData.xyz);
      vec4 mv=viewMatrix*vec4(position,1.);
      float d=max(.5,-mv.z);
      // Offset each centre towards the observer to clear the steel skin.
      mv.xyz*=1.-min(.2,.12/max(length(mv.xyz),.01));
      gl_Position=projectionMatrix*mv;
      float size=sampleData.w*projectionMatrix[1][1]*viewport*.5/d;
      gl_PointSize=clamp(size,2.,56.);
      brightness*=smoothstep(.3,2.8,size)*(.77+.51*brightness);
    }`});
 const pixels=new THREE.Points(geometry,material);
 pixels.name='Branch and column lights';
 const bufferSize=new THREE.Vector2();
 pixels.onBeforeRender=renderer=>{viewport.value=renderer.getDrawingBufferSize(bufferSize).y;};
 group.add(pixels);
 group.updateMatrixWorld(true);
 return (t,active)=>{
   group.visible=!!active && grove.visible;
   if(group.visible)cycle.value=(t%72)/72;
 };
}

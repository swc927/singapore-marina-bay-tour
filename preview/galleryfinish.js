import {displayLight,illuminate} from './displaylight.js';
import {paintPavilion} from './pavilionlogos.js';
import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const V=(...args)=>new T.Vector3(...args),PI=Math.PI;

export function assembly(root){
 const light=displayLight();
 const nearby=[],parts=new Map(),maps=new Map(),mat=new T.Matrix4(),quat=new T.Quaternion();
 const size=V(),point=V();
 function map(style){
   if(typeof document==='undefined'||!['timber','floor','ao','stone'].includes(style))return null;
   if(maps.has(style))return maps.get(style);
   const c=document.createElement('canvas');c.width=c.height=512;
   const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,512,512);
   let state=42;const rand=()=>((state=state*16807%2147483647)/2147483647);
   if(style==='ao'){
     const grad=ctx.createRadialGradient(256,256,1,256,256,254);
     grad.addColorStop(0,'#170b04b9');grad.addColorStop(.72,'#1f110936');grad.addColorStop(1,'#13070000');
     ctx.clearRect(0,0,512,512);ctx.fillStyle=grad;ctx.fillRect(0,0,512,512)
   }else{
     for(let i=0;i<3200;i++){
       const x=rand()*512,y=rand()*512;
       ctx.strokeStyle='rgba(61,33,21,'+(.02+rand()*.15)+')';ctx.beginPath();ctx.moveTo(x,y);
       if(style==='timber')ctx.lineTo(x+1,y+rand()*260);
       else ctx.bezierCurveTo(x+8,y-9,x+19,y-4,x+21,y-8);
       ctx.stroke()
     }
     if(style==='floor'){
       ctx.strokeStyle='#b4a69a';ctx.lineWidth=.8;
       for(let i=0;i<512;i+=64)for(let j=0;j<512;j+=64)ctx.strokeRect(i,j,64,64)
     }
   }
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
   if(style==='floor'){t.wrapT=t.wrapS=T.RepeatWrapping;t.repeat.set(1,4)}
   maps.set(style,t);return t
 }
 function part(type,x,y,z,w,h,d,col,style='silk',angle=0,roll=0,tilt=0){
   const small=w<1.4&&d<1.4&&h<2.4;
   const inside=light.key.w>=0;
   const zone=inside||small||type==='round'||type==='orb'?Math.floor(z/30):null;
   if(inside&&style==='lit')light.lamp(x,y,z,w,h,d);
   if(inside&&style!=='lit'&&style!=='glass'&&h>.38&&y-light.key.y<2.6&&w*d>.08)
     light.shadow(x,y,z,w,h,d);
   const key=style+'/'+type+(zone===null?'':'/detail'+zone);
   if(!parts.has(key))parts.set(key,{style,type,items:[],zone});
   quat.setFromEuler(new T.Euler(tilt,angle,roll,inside?'YXZ':'XYZ'));
   mat.compose(point.set(x,y,z),quat,size.set(w,h,d));
   parts.get(key).items.push([mat.clone(),new T.Color(col),light.key])
 }
 const b=part.bind(null,'box'),p=part.bind(null,'post'),o=part.bind(null,'orb'),r=part.bind(null,'round');
 function sign(text,x,y,z,width,h,yaw=-PI/2,base='#221b17',tint='#ffeed3'){
   if(typeof document==='undefined')return;
   const c=document.createElement('canvas');c.width=512;c.height=Math.min(192,Math.round(512*h/width));
   const ctx=c.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,c.width,c.height);
   ctx.fillStyle=tint;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='500 '+Math.round(c.height*.58)+'px Georgia, serif';
   const role={'APPLE   MARINA BAY SANDS':'apple','LOUIS   VUITTON':'lv','THE   SHOPPES':'shoppes','T H E   S H O P P E S':'shoppes'}[text];
   if(role)paintPavilion(ctx,role,32,c.height*.12,448,c.height*.76,tint);
   else ctx.fillText(text,256,c.height*.51,464);
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
   const obj=new T.Mesh(new T.PlaneGeometry(width,h),new T.MeshBasicMaterial({map:t,toneMapped:false}));
   obj.position.set(x,y,z);obj.rotation.y=yaw;root.add(obj);nearby.push([obj,z,85])
 }
 const night={value:0};
 const geometries={post:new T.CylinderGeometry(.5,.5,1,12),orb:new T.SphereGeometry(.5,10,7),round:new RoundedBoxGeometry(1,1,1,1,.12),box:new T.BoxGeometry()};
 const small={post:new T.CylinderGeometry(.5,.5,1,8),orb:new T.SphereGeometry(.5,7,5)};
 const finishes=new Map();
 function finishMaterial(style){
   if(finishes.has(style))return finishes.get(style);
   const lit=style==='lit',ao=style==='ao',glass=style==='glass',metal=style==='metal';
   const mat=lit||ao?new T.MeshBasicMaterial({map:map(style),transparent:ao,depthWrite:!ao}):
     new T.MeshStandardMaterial({map:map(style),roughness:glass?.085:metal?.28:style==='floor'?.24:.69,metalness:glass?.38:metal?.58:.04,transparent:glass,depthWrite:!glass,opacity:glass?.21:1});
   if(lit)mat.color.setRGB(4,3.25,2.05);
   if(!lit&&!ao){
     mat.onBeforeCompile=s=>{
       s.uniforms.late=night;
       s.vertexShader='varying vec3 arcade;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\narcade=(instanceMatrix*vec4(position,1.)).xyz;');
       s.fragmentShader='varying vec3 arcade; uniform float late;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 q=arcade;
         float indoor=smoothstep(-1.,3.,q.x);
         float store=max(1.-smoothstep(6.8,8.2,q.x),smoothstep(26.,27.5,q.x))*smoothstep(-.15,.1,q.x);
         vec2 spot=mod(q.xz+vec2(.4,.0),vec2(2.,2.5))-vec2(1.,1.25);
         float arch=exp(-3.*abs(mod(q.y+.6,5.)-4.80));
         float wall=clamp((abs(q.x-17.)-7.)*.2,0.,1.);
         float sky=exp(-.058*abs(q.y-4.));
         float sparkle=exp(-3.7*dot(spot,spot));
         vec3 warm=vec3(1.,.745,.49)*(.16+.28*store+.24*wall+.29*arch+.44*sparkle);
         float rise=mod(q.y+.05,5.);
         float ao=.54+.46*smoothstep(.0,.75,abs(rise-.05));
         float rim=exp(-6.8*abs(q.x-27.))+.6*exp(-3.*abs(q.x-7.));
         float floorBand=(1.-step(.08,rise))*step(.015,rise);
         float base=exp(-3.8*abs(mod(q.z,10.)-5.));
         float tile=fract(sin(dot(floor(q.xz*.66),vec2(16.62,38.53)))*1481.);
         float edge=exp(-3.1*min(mod(q.z,10.),10.-mod(q.z,10.)));
         float litBay=pow(max(0.,.5+.5*cos(q.z*3.14159)),6.)*exp(-2.2*abs(q.x-25.1));
         float lightPool=exp(-.61*pow(abs(mod(q.z,10.)-5.),2.)-.42*abs(q.x-26.))+litBay;
         ao=mix(ao,.8+.16*tile-.32*rim-.19*base*wall,floorBand);
         ao*=1.-.26*edge*store;
         warm*=.82+.42*lightPool;
         vec3 indirect=warm+vec3(.25,.203,.17)*store+vec3(.38,.4,.47)*sky*(1.-.91*late);
         float skylight=.74+.25*cos(q.z*.58)*cos(q.x*.34);
         float bottom=step(q.y,-1.);
         outgoingLight*=mix(.67,.47-.26*bottom,indoor)*skylight;
         outgoingLight+=diffuseColor.rgb*(indirect+vec3(1.,.68,.39)*floorBand*lightPool)*max(indoor,.49*store);
         float joint=min(mod(q.z,10.),10.-mod(q.z,10.));
         float floorLight=exp(-1.12*max(0.,rise-.05));
         float recess=exp(-2.4*min(joint,min(abs(q.x-.33),abs(q.x-33.67))));
         outgoingLight*=ao*(1.-store*(.21*recess+.15*floorLight));
         outgoingLight+=vec3(.36,.27,.17)*floorBand*lightPool;
         #include <opaque_fragment>
       `)
       illuminate(s,light)
     };
     mat.customProgramCacheKey=()=>'gallery-light-v3'
   }
   finishes.set(style,mat);return mat
 }
 function finish(){
   for(const {style,type,items,zone} of parts.values()){
     const mat=finishMaterial(style);
     const geometry=(zone===null?null:small[type])||geometries[type];
     // Instance-local room ids let a batch span shops without mixing light fields.
     const shape=new T.BufferGeometry();
     shape.index=geometry.index;shape.attributes={...geometry.attributes};
     const suite=new T.InstancedBufferAttribute(new Float32Array(4*items.length),4);
     items.forEach((row,i)=>row[2].toArray(suite.array,4*i));
     shape.setAttribute('suite',suite);
     const m=new T.InstancedMesh(shape,mat,items.length);
     if(zone!==null)nearby.push([m,30*zone+15]);
     items.forEach(([a,c],i)=>{m.setMatrixAt(i,a);m.setColorAt(i,c)});
     m.castShadow=false;m.receiveShadow=style!=='ao'&&style!=='lit';
     m.name='Galleria · '+style;root.add(m)
   }
   parts.clear()
 }
 return {b,p,o,r,sign,finish,night,nearby,light}
}

// Actual camera reflections, with animated ripples in projected light.
export function canal(root){
 const water=new Reflector(new T.PlaneGeometry(6.86,244),{textureWidth:512,textureHeight:384,multisample:0,clipBias:.001});
 const m=water.material;
 m.uniforms.wave={value:0};
 m.vertexShader='varying vec2 basin;\n'+m.vertexShader.replace('void main() {','void main() {\n basin=position.xy;');
 m.fragmentShader='varying vec2 basin; uniform float wave;\n'+m.fragmentShader.replace(/vec4 base = texture2DProj[^;]*;/,`
    vec2 q=basin-vec2(0.,98.);
    float s=sin(q.y*9.+q.x*2.+wave*2.1)+cos(q.x*12.-q.y*7.+wave*3.);
    float d=length(q);
    float ripple=sin(d*18.-wave*4.)*exp(-.42*d);
    vec2 uv=vUv.xy/vUv.w+vec2(.003*s,.006*s+.013*ripple);
    vec4 base=texture2D(tDiffuse,uv);
    base.rgb=mix(vec3(.021,.183,.17)*(.90+.07*s),base.rgb,.44);
    base.rgb+=vec3(.72,.91,.86)*(.55+ripple*.31)*exp(-1.4*abs(d-1.2));`);
 water.rotation.x=-PI/2;water.position.set(16,-10.28,98);root.add(water);
 const draw=water.onBeforeRender;
 let last=-1;
 water.onBeforeRender=function(renderer,scene,camera){
   const t=m.uniforms.wave.value;
   if(rendering||t-last<.09)return;
   last=t;reflect(this,draw,renderer,scene,camera)
 };
 const drops=new T.BufferGeometry(),N=1100,xyz=new Float32Array(N*3);
 drops.setAttribute('position',new T.BufferAttribute(xyz,3));
 const spray=new T.Points(drops,new T.PointsMaterial({size:.062,color:0xe5ffff,opacity:.72,transparent:true,depthWrite:false}));
 spray.position.set(16,0,0);spray.frustumCulled=false;root.add(spray);
 return (dt,q)=>{
   spray.visible=q.x>-.2&&Math.abs(q.z)<85;
   water.visible=q.x>-.2&&q.z> -81&&q.x<34;
   const t=m.uniforms.wave.value+=dt;
   if(!spray.visible)return;
   for(let i=0;i<N;i++){
     const v=(i*.618034+t*.53)%1,a=i*2.39+t*.34;
     const r=.25+.55*v+.5*Math.abs(Math.cos(a*3.2))+.78*Math.pow(v,16);
     xyz[i*3]=r*Math.cos(a);xyz[i*3+1]=-.56-9.71*v*v;xyz[i*3+2]=r*Math.sin(a)
   }
   drops.attributes.position.needsUpdate=true
 }
}

// Share the recursion guard across the canal and the polished concourse.
let rendering=false;
function reflect(obj,draw,renderer,scene,camera){
 rendering=true;
 try{draw.call(obj,renderer,scene,camera)}finally{rendering=false}
}
export function polish(root){
 const floor=new Reflector(new T.PlaneGeometry(20,94),{textureWidth:512,textureHeight:288,multisample:0,clipBias:.001});
 const m=floor.material;
 m.transparent=true;m.depthWrite=false;
 m.uniforms.offset={value:0};
 m.vertexShader='varying vec2 tile;\n'+m.vertexShader.replace('void main() {','void main() {\n tile=position.xy;');
 m.fragmentShader='varying vec2 tile;uniform float offset;\n'+m.fragmentShader.replace(/vec4 base = texture2DProj[^;]*;/,`
    float x=tile.x+17.;
    if(x>12.47&&x<19.53||abs(offset-tile.y)>219.85||x<11.1)discard;
    vec2 uv=vUv.xy/vUv.w;
    vec3 blurred=texture2D(tDiffuse,uv).rgb*.36;
    for(int i=1;i<=4;i++){
      vec2 d=vec2(.00055,.0028)*float(i);
      blurred+=.08*(texture2D(tDiffuse,uv+d).rgb+texture2D(tDiffuse,uv-d).rgb);
    }
    vec4 base=vec4(blurred,1.);`).replace(/gl_FragColor = vec4\( blendOverlay[^;]+;/,
   'gl_FragColor=vec4(blurred,.27*(1.-smoothstep(34.,47.,abs(tile.y))));');
 floor.rotation.x=-PI/2;root.add(floor);
 const draw=floor.onBeforeRender;
 let time=0,last=-1;
 floor.onBeforeRender=function(renderer,scene,camera){
   if(rendering||time-last<.084)return;
   last=time;reflect(this,draw,renderer,scene,camera)
 };
 return (dt,q)=>{
   time+=dt;
   floor.visible=q.x>1&&q.x<34&&q.y<.01&&Math.abs(q.y-Math.round(q.y/5)*5)<.01;
   floor.position.set(17,q.y+.014,q.z);m.uniforms.offset.value=q.z
 }
}

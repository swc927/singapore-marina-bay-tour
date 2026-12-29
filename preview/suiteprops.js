import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Original, repeatable finish maps. No photo or movie pixels are included.
function paint(style){
 if(typeof document==='undefined')return null;
 let s=12609;
 const random=()=>((s=Math.imul(s,16807)>>>0)/4294967296);
 const c=document.createElement('canvas');c.width=c.height=512;
 const ctx=c.getContext('2d');
 const line=(a,b,d,e)=>{ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(d,e);ctx.stroke()};
 ctx.fillStyle=style==='shadow'?'transparent':'#fff';ctx.fillRect(0,0,512,512);
 if(style==='carpet'||style==='wood'||style==='linen'||style==='weave'){
   const wood=style==='wood';
   for(let i=0;i<5400;i++){
     const x=random()*512,y=random()*512;
     ctx.strokeStyle='rgba(42,29,25,'+(.02+random()*.18)+')';
     if(wood)line(x,y,x+random()*3,y+random()*170);
     else line(x,y,x+random()*23,y+random()*3);
   }
   if(style==='weave'){
     ctx.strokeStyle='#745a4519';for(let i=0;i<512;i+=4)line(i,0,i,512);
   }else if(style==='carpet'){
     for(let i=0;i<465;i++){
       let a=random()*512,b=random()*512;
       ctx.beginPath();ctx.moveTo(a,b);
       ctx.bezierCurveTo(a+85,b+27,a-15,b+78,a+75,b+99);
       ctx.strokeStyle=i%4?'rgba(102,70,53,.16)':'rgba(255,241,212,.5)';
       ctx.lineWidth=random()**3*6;ctx.stroke()
     }
   }else if(!wood){
     ctx.strokeStyle='#63484137';
     for(let i=0;i<512;i+=4)line(i,0,i,512);
   }
 }else if(style==='marble'){
   for(let k=0;k<21;k++){
     let x=0,y=random()*820-310;ctx.beginPath();ctx.moveTo(x,y);
     const slope=random()*12-8;
     while(x<512){x+=random()*14;y+=random()*17+slope-4;ctx.lineTo(x,y)}
     for(const width of [17,6,2,.7]){
       ctx.strokeStyle=width>4?'#89746809':'#85756f30';ctx.lineWidth=width;ctx.stroke()
     }
   }
 }else if(style==='shadow'){
   let g=ctx.createRadialGradient(256,256,0,256,256,256);
   g.addColorStop(0,'#100708e5');g.addColorStop(.5,'#120a08ae');g.addColorStop(1,'#11080800');
   ctx.fillStyle=g;ctx.fillRect(0,0,512,512)
 }else if(style==='lacquer'){
   ctx.fillStyle='#241d1c';ctx.fillRect(0,0,512,512);
   ctx.strokeStyle='#c19758';ctx.fillStyle='#c19758';
   for(let i=0;i<33;i++)line(0,393+i*3,512,390+i*4);
   for(let i=0;i<5;i++){
     const w=38+i*12,h=188+i*39;
     ctx.beginPath();ctx.moveTo(307-w,h);ctx.quadraticCurveTo(307,h-50,307+w,h);
     ctx.quadraticCurveTo(307,h-10,307-w,h);ctx.fill();
     for(let j=-1;j<=1;j++)ctx.fillRect(307+j*w*.52,h-7,4,34)
   }
   line(307,124,307,195);
   for(let i=0;i<240;i++){
     const y=random()*226+81,x=102+Math.cos(y*.045)*53+random()*63;
     line(72,411,x,y);ctx.beginPath();ctx.arc(x,y,random()*12,0,6.29);ctx.fill()
   }
 }else if(style==='screen'){
   ctx.strokeStyle='#b79b83';ctx.lineWidth=1.9;
   for(let i=-512;i<1024;i+=40){
     line(i,0,i+512,512);line(i,0,i-512,512)
   }
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 map.anisotropy=4;return map
}

// Geometry is packed per finish, keeping intricate fittings in a few draw calls.
// Local lighting isolates indoor surfaces from the unoccluded world directional light.
export function studio(root,night,cache){
 let serial=0;
 const materials=new Map(),primitives=new Map();
 const v=new T.Vector3(),mat4=new T.Matrix4(),rot=new T.Matrix3();
 function material(kind){
   if(materials.has(kind))return materials.get(kind);
   const shadow=kind==='shadow',clear=kind==='glass',lit=kind==='light';
   const m=new T.MeshBasicMaterial({vertexColors:true,transparent:clear||shadow,
     opacity:clear ? .16 : 1,depthWrite:!clear&&!shadow,
     map:['plain','brass','glass','light'].includes(kind)?null:paint(kind)});
   if(clear)m.side=T.DoubleSide;
   if(!lit&&!clear&&!shadow){
     m.customProgramCacheKey=()=>'suite/'+kind;
     m.onBeforeCompile=shader=>{
       shader.uniforms.suiteNight=night;
       const vary='varying vec3 roomP, roomN, roomView;\n';
       shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',
         '#include <begin_vertex>\nroomP=position;roomN=normal; roomView=(modelViewMatrix*vec4(position,1.)).xyz;');
       shader.fragmentShader=vary+'uniform float suiteNight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 n=normalize(roomN);
         vec3 p=roomP;
         float bay=clamp((p.z-2.)*.124,0.,1.);
         float side=mod(p.x,4.5);
         float corners=min(min(side,4.5-side),min(abs(p.y),abs(p.y-2.76)));
         float ao=.63+.37*smoothstep(.0,.39,corners);
         float nearFloor=exp(-9.8*abs(p.y));
         ao*=1.-(1.-abs(n.y))*.39*nearFloor;
         ao*=.83+.17*max(0.,dot(n,normalize(vec3(.42,.5,1.))));
         vec3 b=vec3(.32,.254,.20)+vec3(.29,.238,.19)*max(0.,n.y);
         b+=vec3(.60,.65,.76)*(.15+bay*bay*1.36)*(1.-suiteNight*.94)*(.76+.5*n.z+.22*n.y);
         float lampZ=p.x<0.?abs(abs(p.z-6.04)-1.406):abs(p.z-6.04);
         float key=exp(-1.12*length(vec3(side-.54,p.y-1.22,lampZ)));
         float cove=exp(-6.*abs(p.y-2.57))*(.3+exp(-2.*abs(side-.25)));
         vec2 lamps=vec2(side-3.59,mod(p.z+.45,2.10)-1.05);
         float spot=exp(-3.5*dot(lamps,lamps));
         float wash=exp(-3.*abs(p.y-1.52))*exp(-1.68*abs(side-1.35))*step(.1,p.z)*step(p.z,3.55);
         b+=vec3(1.,.68,.36)*(.16+key*1.44+cove*.90+wash*.85+spot*.51);
         outgoingLight*=b*ao;
         float sheen=pow(max(0.,dot(normalize(roomView),normalize(vec3(.3,-.2,-1.)))),8.0);
         ${kind==='wood'||kind==='marble'?'outgoingLight+=vec3(.068,.054,.04)*sheen*ao;':''}
         ${kind==='linen'?'outgoingLight*=.976+.024*cos(p.z*89.+sin(p.x*33.)*1.8+sin(p.y*31.));':''}
         ${kind==='brass'?'outgoingLight+=vec3(1.,.77,.43)*(.08+.36*pow(.5+.5*sin(dot(normalize(roomView),vec3(8.,15.,4.))+n.y*3.),4.));':''}
         #include <opaque_fragment>`);
     }
   }else if(lit){m.color.setRGB(3.3,2.3,1.4)}
   materials.set(kind,m);return m;
 }
 function batch(parent=root){
   const bins=new Map();
   function primitive(type,x,y,z,w,h,d,color,finish='plain',radius=0,angle=0,tilt=0){
     if(cache){bins.set(finish,null);return}
     const key=radius?[w,h,d,radius].join(','):type;
     if(!primitives.has(key))primitives.set(key,radius?new RoundedBoxGeometry(w,h,d,2,radius):
       type==='orb'?new T.SphereGeometry(.5,14,9):type==='post'?new T.CylinderGeometry(.5,.5,1,20):new T.BoxGeometry());
     const g=primitives.get(key),a=g.attributes,col=new T.Color(color);
     mat4.makeRotationFromEuler(new T.Euler(0,angle,tilt));
     rot.setFromMatrix4(mat4);mat4.setPosition(x,y,z);
     if(!radius)mat4.scale(v.set(w,h,d));
     if(!bins.has(finish))bins.set(finish,{position:[],normal:[],color:[],uv:[],indices:[]});
     const b=bins.get(finish),base=b.position.length/3;
     for(let i=0;i<a.position.count;i++){
       v.fromBufferAttribute(a.position,i).applyMatrix4(mat4);b.position.push(v.x,v.y,v.z);
       v.fromBufferAttribute(a.normal,i);if(!radius)v.set(v.x/w,v.y/h,v.z/d).normalize();
       v.applyMatrix3(rot);b.normal.push(v.x,v.y,v.z);
       b.uv.push(a.uv.getX(i),a.uv.getY(i));b.color.push(col.r,col.g,col.b)
     }
     if(g.index)for(const i of g.index.array)b.indices.push(base+i);
     else for(let i=0;i<a.position.count;i++)b.indices.push(base+i)
   }
   function flush(){
     for(const [name,b] of bins){
       const key='Guest '+serial+++' '+name;
       if(cache){
         if(!cache[key])throw Error('Missing interior '+key);
         const item=new T.Mesh(cache[key],material(name));item.name='Sands · '+name;
         parent.add(item);continue
       }
       const g=new T.BufferGeometry();
       for(const a of ['position','normal','color','uv'])g.setAttribute(a,new T.Float32BufferAttribute(b[a],a==='uv'?2:3));
       g.setIndex(b.indices);g.name=key;const item=new T.Mesh(g,material(name));item.name='Sands · '+name;
       parent.add(item)
     }
     bins.clear()
   }
   return {box:primitive.bind(null,'box'),orb:primitive.bind(null,'orb'),post:primitive.bind(null,'post'),flush}
 }
 return {batch}
}

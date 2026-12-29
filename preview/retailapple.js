// Metres from the centre of the glass pavilion at shop floor level.
// See RETAILAPPLE.md for photo references and approximated details.
import * as T from 'three';
import {avenue,avenueWalk} from './applepassage.js';
export {applePath} from './applepassage.js';

const {PI,cos,sin,hypot,abs}=Math,TAU=2*PI;
const vec=(x,y,z)=>new T.Vector3(x,y,z);
const stone=0xd7d3c8,white=0xf3f1eb,timber=0xe0b175,chrome=0xcdd3d5,ink=0x1d2227;
function paint(w,h,draw){
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=w;c.height=h;
 draw(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}

// Original screen art. The graphic scales to the Forum and to devices.
function art(ctx,w,h){
 const colours=['#3e123a','#ac1243','#ff4f3a','#ffa83e','#fee3d3','#7215b1','#02acff','#071345'];
 const grad=ctx.createLinearGradient(0,0,w,h);
 colours.forEach((c,i)=>grad.addColorStop(i/(colours.length-1),c));
 ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
 ctx.scale(w,h);
 for(let i=0;i<10;i++){
   const z=.06*i-.21;
   const g=ctx.createLinearGradient(.32,z+.38,.54,z+.72);
   g.addColorStop(0,'#ffdfb6');g.addColorStop(.27,colours[i%8]);g.addColorStop(1,'#01217f00');
   ctx.fillStyle=g;
   ctx.beginPath();ctx.moveTo(0,z+.37);
   ctx.bezierCurveTo(.33,z-.61,.4,z+1.29,1,z+.15);
   ctx.lineTo(1,1);ctx.lineTo(0,1);ctx.fill()
 }
}

export function createRetailApple({connected=false}={}){
 const group=new T.Group();group.name='Apple Marina Bay Sands · dome level';
 const solids=[],fittings=[],doors=[],lighting=[],shadows=[],nightMix={value:0};
 let seed=279,opening=0;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const standard=(props={},glow=.27)=>{
   const m=new T.MeshStandardMaterial({roughness:.48,...props});
   if(glow){
     // Vary the warm reflected light with the colour of each surface.
     m.emissive.setHex(0xffe6c9);
     m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
       '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;')};
     lighting.push([m,glow]);m.emissiveIntensity=.055
   }
   return m
 };
 const mesh=(geo,m,name,cast=true,parent=group)=>{
   const o=new T.Mesh(geo,m);o.name=name;o.castShadow=cast;o.receiveShadow=!m.transparent;parent.add(o);return o
 };
 const steel=standard({metalness:.78,roughness:.17},.13),plain=standard(),double=T.DoubleSide;
 const glass=standard({color:0xbadce8,transparent:true,opacity:.155,metalness:.73,
   roughness:.055,side:double,depthWrite:false,envMapIntensity:1.21},0);
 glass.forceSinglePass=true;
 const oak=standard({map:paint(256,256,(ctx,w,h)=>{
   ctx.fillStyle='#fbf9f4';ctx.fillRect(0,0,w,h);
   for(let k=0;k<900;k++){
     const x=random()*w,y=random()*h;
     ctx.fillStyle='rgba(123,54,10,'+(.14*random())+')';
     ctx.fillRect(x,y,4+random()*84,.72)
   }
 })},.42);
 const screen=new T.MeshBasicMaterial({map:paint(768,432,art),toneMapped:false});
 const led=new T.MeshBasicMaterial({color:new T.Color(2.2,1.65,1.19)});
 const box=new T.BoxGeometry(),flat=new T.PlaneGeometry(),round=new T.CylinderGeometry(.5,.5,1,32);
 const batches=new Map(),matrix=new T.Matrix4(),local=new T.Matrix4(),scale=vec(1,1,1);
 function place(g,m,x,y,z,w,h,d,col=white,yaw=0,pitch=0,frame){
   if(!batches.has(g))batches.set(g,new Map());
   const set=batches.get(g);
   if(!set.has(m))set.set(m,[]);
   local.makeRotationFromEuler(new T.Euler(pitch,yaw,0,'YXZ')).scale(scale.set(w,h,d)).setPosition(x,y,z);
   if(frame)local.premultiply(frame);
   set.get(m).push([local.clone(),new T.Color(col)])
 }
 const b=place.bind(null,box);
 function span(from,to,width,depth,m,col){
   const dir=to.clone().sub(from),mid=from.clone().add(to).multiplyScalar(.5);
   matrix.makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(vec(0,1,0),dir.clone().normalize())).setPosition(mid);
   place(box,m,0,0,0,width,dir.length(),depth,col,0,0,matrix)
 }
 const block=(x,z,w,d,h=1,yaw=0)=>solids.push({x,z,u:w*.5,v:d*.5,c:cos(yaw),s:sin(yaw),h});
 function shade(x,z,w,d,yaw=0){shadows.push([x,z,w,d,yaw])}

 // Glass profile follows the exterior model. Cut out the bottom course
 // across the vestibule, leaving a physical opening at the bridge.
 const profile=[-Math.asin(2/15),...[3.8,15.1,26.3,37.2,47.5,56.7,64.8,71.4,76.7,80.8,84].map(a=>a*PI/180)];
 const at=a=>[15*cos(a),2+15*sin(a)];
 function lathe(name,mat,cast){
   const xyz=[],indices=[],rgb=[];
   return {
     strip(points,gap=0,n=120){
       const base=xyz.length/3,k=points.length;
       for(let j=0;j<=n;j++){
         const a=gap+(TAU-2*gap)*j/n;
         for(let l=0;l<k;l++){
           const [r,y,c=1]=points[l];xyz.push(r*sin(a),y,r*cos(a));rgb.push(c,c,c);
           if(j&&l){
             const p=base+j*k+l;
             indices.push(p-k-1,p-1,p,p-k-1,p,p-k)
           }
         }
       }
     },
     finish(){
       const g=new T.BufferGeometry();
       g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(indices);
       if(mat.vertexColors)g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
       g.computeVertexNormals();return mesh(g,mat,name,cast)
     }
   }
 }
 const shell=lathe('Glazing · ten meridians',glass,false);
 const metal=lathe('Circular steel transoms',standard({metalness:.78,roughness:.19,side:double},.12),false);
 const fins=lathe('Acoustic baffles · 25 rings',standard({side:double,vertexColors:true,color:0xe2e1db},.69),true);
 const accent=lathe('Cove lighting',new T.MeshBasicMaterial({color:0xfff4df,side:double}),false);
 shell.strip(profile.slice(0,2).map(at),.128);
 shell.strip(profile.slice(1).map(at).concat([at(1.51),at(1.547),at(PI/2)]));
 shell.finish();
 for(let j=1;j<profile.length;j++){
   const [r,y]=at(profile[j]),[r0,y0]=at(profile[j-1]);
   metal.strip([[r,y-.035],[r-.13,y-.035],[r-.13,y+.035],[r,y+.035]]);
   for(let k=0;k<10;k++){
     const a=TAU*(k+.5)/10;
     span(vec(r0*sin(a),y0,r0*cos(a)),vec(r*sin(a),y,r*cos(a)),.086,.085,steel,chrome)
   }
 }
 metal.finish();
 for(let j=0;j<25;j++){
   const t=1+9.85*(j/24)**1.16,i=Math.floor(t),u=t-i;
   const a=profile[i],f=profile[i+1],tilt=(a+(f-a)*u)*.29;
   const lip=2.95-j*.078;
   const [r,y]=at(a),[r1,y1]=at(f);
   const pt=(x,h,c)=>[r+(r1-r)*u-x*cos(tilt)-lip*h*sin(tilt),y+(y1-y)*u-x*sin(tilt)+lip*h*cos(tilt),c];
   const depth=1.19-j*.0185;
   fins.strip([pt(.10,-.056,.42),pt(depth-.056,-.05,.95),pt(depth,-.03,1),pt(depth,.033,.94),pt(depth-.04,.055,1),pt(.10,.055,.63)]);
   accent.strip([pt(.18,.06,1),pt(.265,.06,1)])
 }
 fins.finish();accent.finish();
 const base=lathe('Black glass plinth',standard({color:0x161e21,metalness:.38,roughness:.12},.03),false);
 base.strip([[14.45,-4.6],[14.88,0]]);base.finish();
 // Slatted timber approach. Two door leaves slide sideways in the tour.
 b(plain,0,-.213,19.2,3.85,.32,9.35,ink);
 for(let i=0;i<57;i++)b(oak,0,-.033,14.84+.16*i,3.78,.065,.155,
   [0x96684d,0x906d55,0xa47e62,0xa16e50][i%4]);
 b(steel,0,.001,15.55,3.76,.009,1.59,chrome);
 b(steel,0,2.97,15.51,3.86,.112,1.78,chrome);
 b(led,0,2.903,16.1,3.65,.016,.035);
 for(const sign of [-1,1]){
   const x=sign*1.855;
   b(glass,x,1.45,15.50,.03,2.9,1.68,white);
   b(steel,x,1.45,16.3,.056,2.9,.071,chrome);
   b(steel,x,1.45,14.72,.062,2.9,.06,chrome);
   for(let k=0;k<6;k++)b(steel,x, .54,16.52+k*1.33,.053,1.08,.08,chrome);
   for(let k=0;k<6;k++)b(steel,x,.13+k*.149,20,.015,.015,7.3,chrome);
   b(steel,x,1.061,20,.076,.065,7.34,chrome);
   const leaf=new T.Group();group.add(leaf);doors.push({leaf,sign});
   function part(x,y,z,w,h,d,m=steel){
     const item=mesh(box,m,'Vestibule',false,leaf);
     item.position.set(x*sign,y,z+16.3);item.scale.set(w,h,d)
   }
   part(.926,1.446,0,1.836,2.891,.021,glass);
   for(const edge of [.019,1.834])part(edge,1.448,0,.033,2.89,.05);
   for(const h of [.03,2.866])part(.926,h,0,1.846,.059,.05);
   for(const z of [-.068,.068])part(.14,1.21,z,.031,1.22,.034);
   for(const h of [.76,1.66])part(.14,h,0,.024,.029,.152)
 }

 // Paired escalators. The well is a real opening with separate treads.
 if(connected)avenue({b,place,span,glass,steel,led,screen,flat,paint});
 else{
   block(0,.975,3.46,6.7,1.15);
   b(steel,0,.001,-2.52,3.48,.007,.60,chrome);
   b(plain,0,-3.67,1,3.55,.05,6.82,ink);
   for(const s of [-1,1]){
     b(plain,s*1.74,-1.83,1,.095,3.66,6.78,stone);
     b(glass,s*1.724,.51,.99,.025,1.03,6.67,white);
     b(steel,s*1.726,1.029,.99,.028,.025,6.68,chrome);
     for(let i=0;i<23;i++){
       const y=-.155*i-.09,z=-2.234+i*.288;
       b(steel,s*.817,y,z,1.195,.173,.288,0x808488);
       b(plain,s*.817,y+.089,z+.125,1.135,.007,.013,0xe3c47e)
     }
     for(const x of [s*.143,s*1.496]){
       span(vec(x,.01,-2.27),vec(x,-3.51,4.18),.165,.26,steel,chrome);
       span(vec(x,.54,-2.27),vec(x,-2.97,4.18),.044,1.05,glass,0xe0f8fa);
       span(vec(x,1.038,-2.27),vec(x,-2.47,4.18),.083,.076,plain,ink);
       const loop=new T.TorusGeometry(.466,.04,7,18,PI);
       loop.rotateZ(-PI*.5);loop.rotateY(PI*.5);
       place(loop,plain,x,.576,-2.27,1,1,1,ink)
     }
   }
   b(glass,0,.512,4.34,3.46,1.026,.032);b(steel,0,1.022,4.34,3.46,.03,.044,chrome);
   b(plain,0,-1.83,4.35,3.48,3.68,.065,stone);
   b(plain,0,-1.83,-2.40,3.48,3.65,.055,ink);
 }
 const mirror=standard({metalness:.94,roughness:.047,color:0xe4e8ea,envMapIntensity:1.09},0);
 // The outdoor environment is shared with the dome. Add an analytic
 // reflection of its bright interior bands to the lift and video wall.
 mirror.onBeforeCompile=s=>{
   s.uniforms.appleNight=nightMix;
   s.fragmentShader='uniform float appleNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 R=transformDirectionByInverseViewMatrix(reflect(-normalize(vViewPosition),normal),viewMatrix);
     float q=asin(clamp(R.y,-1.,1.));
     float stripe=abs(fract(q*13.7)-.5);
     float line=(1.-smoothstep(.13,.23,stripe))*smoothstep(.013,.135,q);
     float floorMask=1.-smoothstep(-.22,.025,q);
     vec3 lower=vec3(.33,.315,.275)*(.91+.11*cos(7.*R.x));
     float warm=clamp(.34+.8*appleNight,0.,1.);
     outgoingLight=mix(outgoingLight,lower,floorMask*.94);
     outgoingLight=mix(outgoingLight,vec3(warm,warm*.95,warm*.87),line*.89);
     #include <opaque_fragment>`);
 };
 mirror.customProgramCacheKey=()=> 'AppleMirrorBands';
 place(round,mirror,3.65,1.81,3.2,2.67,3.62,2.67,white);
 place(round,steel,3.65,.034,3.2,2.706,.068,2.706,chrome);
 for(let i=-1;i<=1;i++)
   b(steel,3.65+i*.575,1.13,4.544,.031,2.26,.031,ink);
 b(steel,3.65,2.267,4.534,1.17,.039,.046,ink);
 b(mirror,3.65,1.13,4.407,1.18,2.24,.25,white);
 block(3.65,3.2,2.58,2.68,3.63);shade(3.65,3.2,2.45,2.45);
 function bench(z,w){
   b(oak,0,.36,z,w,.092,.79,timber);b(plain,0,.436,z,w-.035,.075,.773,0x916045);
   for(const t of [-1,0,1])b(oak,t*(w/2-.6),.166,z,.47,.332,.632,timber);
   block(0,z,w,.79,.48);shade(0,z,w,.8)
 }
 bench(4.91,4.23);bench(-4.17,5.81);

 // Forum display, including the mirrored rear and the illuminated mark.
 block(0,-11.76,8.65,.45,3.95);shade(0,-11.76,8.64,.55);
 b(mirror,0,1.993,-11.78,8.62,3.986,.39);
 b(plain,0,2.08,-11.566,8.65,3.81,.06,ink);
 const video=new T.MeshBasicMaterial({map:paint(896,405,(ctx,w,h)=>{
   const g=ctx.createLinearGradient(0,h,w*.9,0);
   ['#00e6fc','#4380f5','#ec147f','#ff2737'].forEach((c,i)=>g.addColorStop(i/3,c));
   ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   const f=ctx.createLinearGradient(w*.38,0,w*.38,h);
   f.addColorStop(0,'#ffe39000');f.addColorStop(1,'#ffcb85df');ctx.fillStyle=f;ctx.fillRect(0,0,w,h)
 }),toneMapped:false});
 place(flat,video,0,2.075,-11.529,8.35,3.796,1,0xffffff);
 const mark=new T.Shape();
 mark.moveTo(0,.36);mark.bezierCurveTo(-.8,.75,-.76,-.36,-.32,-.69);
 mark.bezierCurveTo(-.19,-.78,-.12,-.64,.026,-.65);
 mark.bezierCurveTo(.26,-.67,.32,-.85,.56,-.34);
 mark.bezierCurveTo(.32,-.21,.31,.086,.516,.247);
 mark.bezierCurveTo(.36,.49,.19,.45,0,.36);
 const blade=new T.Shape();
 blade.moveTo(.015,.445);blade.bezierCurveTo(-.01,.613,.14,.795,.331,.814);blade.bezierCurveTo(.34,.644,.206,.44,.015,.445);
 const symbol=new T.ShapeGeometry([mark,blade]);
 for(const s of [-1,1])place(symbol,led,0,2.12,-11.766+s*.25,.87,.87,.87,white,s===1?0:PI);
 let seat=0;
 for(const z of [-5.63,-7.22])for(const x of [-2.97,-1.77,-.59,.59,1.77,2.97]){
   const soft=seat++%3!==1;
   block(x,z,.447,.447,.45);shade(x,z,.52,.48);
   for(const s of [-1,1]){
     b(oak,x+.208*s,.223,z,.029,.431,.431,timber);
     b(oak,x,.222+.206*s,z,.446,.031,.445,timber)
   }
   b(plain,x,.225,z-.183,.39,.382,.028,0x623819);
   if(soft){b(plain,x,.22,z,.381,.373,.423,0xa06341);b(plain,x,.305,z+.217,.145,.039,.008,ink)}
 }

 // Radial oak tables. Each side uses its own local frame, so screens
 // tilt toward the visitor when approached from either aisle.
 const products=['iPhone','Mac','iPad','Mac','iPhone'];
 for(let k=0;k<10;k++){
   const i=k%5,a=(k<5?-1:1)*[20,49,76,101,126][i]*PI/180;
   const x=8.73*sin(a),z=8.73*cos(a),product=products[i];
   fittings.push([x,z,product]);block(x,z,1.27,3.4,1.13,a);shade(x,z,1.26,3.4,a);
   b(oak,x,.786,z,1.268,.088,3.4,timber,a);
   b(plain,x,.831,z,.024,.003,3.085,0x51331e,a);
   for(const s of [-1,1]){
     const frame=new T.Matrix4().makeRotationY(a+s*PI/2).setPosition(x,0,z);
     const item=(m,u,h,d,w,y,l,c,t=0,g=box)=>place(g,m,u,h,d,w,y,l,c,0,t,frame);
     for(const corner of [-1.633,1.633])item(oak,corner,.375,.583,.12,.75,.103,timber);
     const mac=product==='Mac',phone=product==='iPhone',count=mac?4:6;
     for(let j=0;j<count;j++){
       const u=(j-(count-1)*.5)*(mac?.743:.508);
       if(mac){
         item(steel,u,.839,.357,.337,.018,.226,chrome);
         item(plain,u,.85,.325,.297,.005,.103,ink);
         item(steel,u,.95,.224,.338,.218,.011,chrome,-.218);
         item(plain,u,.95,.231,.336,.216,.006,ink,-.218);
         item(steel,u,.849,.425,.119,.003,.064,0x9aa5ad);
         item(screen,u,.953,.236,.319,.191,1,j%2?0xb6eaff:white,-.218,flat)
       }else{
         const w=phone?.079:.242,h=phone?.156:.179,t=phone?-.295:-.86;
         const y=phone?.922:.90;
         item(plain,u,.839,.37,w+.027,.016,phone?.104:.18,white);
         item(steel,u,.862,.33,.038,.051,.016,chrome);
         item(steel,u,y,.367,w+.003,h+.003,.009,chrome,t);
         item(plain,u,y,.371,w,h,.009,ink,t);
         item(screen,u,y+.005,.376,w-.009,h-.009,1,j%3?white:0xaceefc,t,flat);
         if(phone)item(plain,u,y+.072,.357,.022,.005,.005,ink,t)
       }
     }
   }
   if(i===0||i===2){
     b(oak,x,1.142,z,.027,.625,.023,timber,a);
     b(oak,x,1.466,z,.052,.038,3.265,timber,a);b(led,x,1.442,z,.037,.009,3.21,white,a)
   }
 }
 // The trees have forked trunks, elliptical flocks of distinct leaf pairs,
 // a pebble recess and a leather cushion on each rounded planter.
 const bark=standard({roughness:.85},.17),leather=standard({roughness:.54,color:0x965735},.24);
 const pot=new T.LatheGeometry([[.37,.008],[.51,.018],[.584,.057],[.628,.118],[.65,.206],[.65,.47],[.615,.51],[.25,.51]].map(p=>new T.Vector2(...p)),32);
 const pad=new T.LatheGeometry([[.646,.466],[.65,.515],[.63,.56],[.59,.585],[.37,.585],[.33,.563],[.32,.496]].map(p=>new T.Vector2(...p)),32);
 const branch=new T.CylinderGeometry(.356,.5,1,8),twig=vec(0,1,0),pebble=new T.IcosahedronGeometry(.5,0);
 function limb(from,to,d){
   const dir=to.clone().sub(from),length=dir.length();
   matrix.makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(twig,dir.normalize())).setPosition(from.clone().lerp(to,.5));
   place(branch,bark,0,0,0,d,length,d,0x6a513b,0,0,matrix)
 }
 const greenery=standard({vertexColors:true,roughness:.73,side:double},.25);
 const vertices=[],colours=[],indices=[];
 for(let k=0;k<12;k++){
   const a=(k<6?-1:1)*[14,39,64,89,114,139][k%6]*PI/180;
   const x=12.52*sin(a),z=12.52*cos(a);
   block(x,z,1.21,1.21,4.6,a);shade(x,z,1.29,1.29);
   place(pot,plain,x,0,z,1,1,1,white);place(pad,leather,x,0,z,1,1,1,white);
   place(round,plain,x,.492,z,.65,.048,.65,ink);
   for(let i=0;i<31;i++){
     const angle=i*2.4,r=.30*Math.sqrt(i/31);
     place(pebble,plain,x+sin(angle)*r,.533,z+cos(angle)*r,.08,.066,.097,i%2?0x736556:0x494640,angle)
   }
   const fork=vec(x+.09*random(),2.17+random()*.34,z-.08);
   limb(vec(x,.51,z),fork,.124);
   for(let j=0;j<12;j++){
     const theta=a+2.4*j,r=.825*Math.sqrt(j/11);
     const tip=vec(x+r*cos(theta),4.42-r*1.25+.48*random(),z+r*sin(theta));
     const knee=fork.clone().lerp(tip,.58).add(vec(.08,-.15,.01));
     limb(fork,knee,.042);limb(knee,tip,.023);
     for(let l=0;l<113;l++){
       const angle=TAU*random(),e=2*random()-1,d=.68*Math.cbrt(random()),q=d*Math.sqrt(1-e*e);
       const cx=tip.x+q*cos(angle),cz=tip.z+q*sin(angle),cy=tip.y+d*e;
       const w=.062+.084*random(),o=random()*TAU,c=cos(o)*w,s=sin(o)*w;
       const id=vertices.length/3,L=(.34+.79*random())*(.95+.36*e);
       vertices.push(cx-c,cy+w*.18,cz-s,cx+s*.42,cy+w*.34,cz-c*.42,cx+c,cy-w*(.3+random()),cz+s,cx-s*.42,cy-w*.29,cz+c*.42);
       for(let v=0;v<4;v++)colours.push(L*.086,L*.208,L*.028);
       indices.push(id,id+1,id+2,id,id+2,id+3)
     }
   }
 }
 const crown=new T.BufferGeometry();
 crown.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 crown.setAttribute('color',new T.Float32BufferAttribute(colours,3));crown.setIndex(indices);crown.computeVertexNormals();
 mesh(crown,greenery,'Perimeter trees · canopy');

 // Bake foot shadows into the honed floor once. Keep the sun shadow map
 // free to track the moving baffles, furniture and foliage shadows.
 const tile=paint(1024,1024,(ctx,w,h)=>{
   ctx.fillStyle='#eeeae3';ctx.fillRect(0,0,w,h);
   const grain=ctx.createImageData(128,128);
   for(let i=0;i<grain.data.length;i+=4){
     const n=(random()-.5)*13;
     grain.data[i]=238+n;grain.data[i+1]=234+n;grain.data[i+2]=227+n;grain.data[i+3]=255
   }
   for(let x=0;x<w;x+=128)for(let y=0;y<h;y+=128)ctx.putImageData(grain,x,y);
   ctx.translate(w/2,h/2);ctx.scale(w/30,h/30);
   ctx.strokeStyle='#68564061';ctx.lineWidth=.009;
   for(let i=-11;i<=11;i++){
     ctx.beginPath();ctx.moveTo(-15,i*1.36);ctx.lineTo(15,i*1.36);
     ctx.moveTo(i*1.36,-15);ctx.lineTo(i*1.36,15);ctx.stroke()
   }
   for(let i=0;i<5;i++){
     ctx.strokeStyle='#322f27a0';ctx.lineWidth=.016;
     ctx.beginPath();ctx.arc(0,0,14.25+i*.033,0,TAU);ctx.stroke()
   }
   for(const [x,z,W,D,a] of shadows){
     ctx.save();ctx.translate(x,z);ctx.rotate(-a);
     ctx.fillStyle='#3826180a';
     for(let j=0;j<19;j++){
       const f=.0019*j*j;
       ctx.beginPath();ctx.roundRect(-W/2-f,-D/2-f,W+f*2,D+f*2,Math.min(.22+f,W/2,D/2));ctx.fill()
     }
     ctx.restore()
   }
 });
 const plan=new T.Shape();plan.absarc(0,0,14.89,0,TAU,false);
 const hole=new T.Path();hole.moveTo(-1.737,2.38);hole.lineTo(1.737,2.38);hole.lineTo(1.737,-4.34);hole.lineTo(-1.737,-4.34);hole.closePath();plan.holes.push(hole);
 const floor=new T.ShapeGeometry(plan,64);floor.rotateX(-PI/2);
 const uv=floor.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/30,.5+uv.getY(i)/30);
 const stoneFinish=standard({color:0xeae8e4,map:tile,roughness:.29,metalness:.113},.25);
 const original=stoneFinish.onBeforeCompile;
 stoneFinish.onBeforeCompile=s=>{
   original(s);
   s.uniforms.appleNight=nightMix;
   s.fragmentShader='uniform float appleNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 p=(vMapUv-.5)*30.;
     vec3 d=transformDirectionByInverseViewMatrix(reflect(-normalize(vViewPosition),normal),viewMatrix);
     float shine=pow(1.-clamp(d.y,0.,1.),4.);
     float r=length(p);
     float glow=.18*exp(-.27*pow(abs(r-8.5),2.0))+.17*exp(-.83*abs(r-13.4));
     vec3 pool=glow*vec3(1.,.83,.65);
     outgoingLight+=diffuseColor.rgb*(pool*(.2+.98*appleNight)+shine*vec3(.125,.142,.179));
     #include <opaque_fragment>`);
 };
 stoneFinish.customProgramCacheKey=()=> 'AppleStoneSheen';
 mesh(floor,stoneFinish,'Terrazzo floor',false);
 for(const [g,set] of batches)for(const [m,items] of set){
   const o=new T.InstancedMesh(g,m,items.length);o.name='Pavilion fittings';
   items.forEach(([transform,colour],i)=>{o.setMatrixAt(i,transform);o.setColorAt(i,colour)});
   o.castShadow=!m.transparent&&!m.isMeshBasicMaterial;o.receiveShadow=!m.transparent;group.add(o)
 }

 // Sweep the visitor in small steps so that a low frame rate cannot
 // carry them through a bench, through glass or into the escalator well.
 function clear(x,z,r,h){
   if(z>14.49&&abs(x)<1.81-r){if(z>23.53-(connected?0:r)+1e-8||h>2.86&&z<16.4)return false}
   else if(hypot(x,z)>14.77-r)return false;
   if(connected&&h<1.16&&abs(x)<1.745+r&&z<4.34+r&&z> -2.38-r){
     const onLane=abs(abs(x)-.817)<.603-r;
     if(!(onLane&&z<=-2.28+1e-6))return false
   }
   for(const item of solids){
     if(h>item.h+.08)continue;
     const dx=x-item.x,dz=z-item.z;
     if(abs(dx*item.c-dz*item.s)<item.u+r&&abs(dx*item.s+dz*item.c)<item.v+r)return false
   }
   return true
 }
 function move(a,b){
   const p=a.clone();p.y=0;
   const n=Math.max(1,Math.ceil(hypot(b.x-a.x,b.z-a.z)/.095));
   const dx=(b.x-a.x)/n,dz=(b.z-a.z)/n;
   for(let j=0;j<n;j++){
     if(clear(p.x+dx,p.z,.255,0))p.x+=dx;
     if(clear(p.x,p.z+dz,.255,0))p.z+=dz
   }
   return p
 }
 function camera(a,b){
   const n=Math.ceil(a.distanceTo(b)/.12),p=a.clone();
   for(let j=1;j<=n;j++){
     p.lerpVectors(a,b,j/n);
     if(p.y<.13||!clear(p.x,p.z,.108,p.y))return p.lerpVectors(a,b,(j-1)/n)
   }
   return p
 }
 const lane=connected?avenueWalk(clear):null;
 const nearMall=p=>p.y>=-.01&&p.z< -2.41&&p.z> -3.67&&abs(p.x)<2.14;
 function label(p){
   const level=lane?.label(p);
   if(level)return level;
   if(p.z>14.75)return 'Apple · Boardwalk';
   if(nearMall(p))return 'Apple · Escalators to The Shoppes';
   if(p.z< -3.1&&abs(p.x)<4.7)return 'Apple · Forum';
   if(hypot(p.x-3.65,p.z-3.2)<2.15)return 'Apple · Lift';
   for(const [x,z,product] of fittings)if(hypot(x-p.x,z-p.z)<2.56)return 'Apple · '+product;
   return 'Apple · Dome level'
 }
 return {
   group,spawn:vec(0,0,19.4),yaw:PI,move:lane?.move??move,camera:lane?.camera??camera,label,nearMall,
   nearExit:p=>p.y>=-.01&&p.z>16.6,
   update(dt,foot,night){
     nightMix.value=night;
     opening=T.MathUtils.damp(opening,foot.y>=-.01&&abs(foot.z-16.3)<2.96&&abs(foot.x)<3.6?1:0,6.5,dt);
     for(const {leaf,sign} of doors)leaf.position.x=1.848*sign*opening;
     for(const [m,k] of lighting)m.emissiveIntensity=.055+night*k;
     glass.opacity=.165-night*.073
   }
 }
}

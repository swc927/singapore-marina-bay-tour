import {paintPavilion} from './pavilionlogos.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// A walkable section of the Tower 1 atrium. Sources and scale in RETAILLOBBY.md.
const pi=Math.PI,V=(...xyz)=>new T.Vector3(...xyz);
const brass=0xc5924f,dark=0x2b1815,bronze=0x6a4027,pale=0xf2e4c7,
 cream=0xfff5e5,wood=0x8b4d36,steel=0x8b8982,ink=0x171619;

function paint(role){
 if(!globalThis.document)return null;
 const c=document.createElement('canvas'),n=c.width=512;
 c.height=role==='title'||role==='key'||role==='desk'?86:n;
 const ctx=c.getContext('2d');
 let seed=48;const random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
 ctx.fillStyle='#fff';ctx.fillRect(0,0,n,n);
 if(c.height===86){
   ctx.fillStyle='#251814';ctx.fillRect(0,0,n,86);
   if(role==='title')paintPavilion(ctx,'hotel',4,5,504,76,'#fff2d1');
   else{
     ctx.font='37px Arial';ctx.fillStyle='#ffebbb';ctx.textAlign='center';
     ctx.fillText(role==='key'?'G U E S T    L I F T S':'R E C E P T I O N',256,57,458)
   }
 }else if(role==='ao'){
   ctx.clearRect(0,0,n,n);const grad=ctx.createRadialGradient(256,256,24,256,256,255);
   grad.addColorStop(0,'#1c0802ef');grad.addColorStop(.45,'#200a03bb');grad.addColorStop(1,'#12080200');
   ctx.fillStyle=grad;ctx.fillRect(0,0,n,n)
 }else if(role==='wood'){
   for(let i=0;i<6000;i++){
     ctx.fillStyle=i%4?'#4a1d100d':'#f1e3bc33';ctx.fillRect(n*random(),n*random(),.1+1.7*random(),random()*380)
   }
 }else if(role==='canopy'){
   ctx.clearRect(0,0,n,n);
   for(let i=0;i<238;i++){
     const a=pi*2*random(),r=203*Math.sqrt(random());
     ctx.save();ctx.translate(256+Math.cos(a)*r,256+Math.sin(a)*r);ctx.rotate(a+.4*random());
     ctx.beginPath();ctx.moveTo(-29,0);ctx.bezierCurveTo(0,-20,19,-10,34,1);
     ctx.bezierCurveTo(14,13,-7,18,-29,0);
     ctx.fillStyle=['#f7f8ae','#96ad72','#729458','#ccd499','#567454'][i%5];
     ctx.fill();ctx.restore()
   }
 }else{
   for(let i=0;i<92;i++){
     const y=n*random();ctx.beginPath();ctx.moveTo(0,y);
     for(let j=1;j<=80;j++)ctx.lineTo(j*6.4,y+Math.sin(j*.23)*7-j*1.3+random()*4);
     ctx.strokeStyle=i%5===1?'#84534a35':'#9878640e';ctx.lineWidth=.44+random()*3;ctx.stroke()
   }
   for(let i=0;i<4000;i++){ctx.fillStyle='#50281018';ctx.fillRect(random()*n,random()*n,1.2,1.4)}
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 if(role==='floor'){tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(16,18)}
 return tex
}

export function createRetailLobby(){
 const group=new T.Group(),night={value:0},blocks=[],parts=new Map(),mats={},leaves=[];
 group.name='Hotel Tower 1 · atrium, reception and guest lifts';
 const shapes={box:new T.BoxGeometry(),soft:new RoundedBoxGeometry(1,1,1,1,.19),
     post:new T.CylinderGeometry(.5,.5,1,10),drum:new T.CylinderGeometry(.5,.5,1,32),
     pot:new T.LatheGeometry([[.04,.05],[.79,.05],[.87,.11],[.91,.43],[1.12,2.69],[1.16,2.87],
       [1.16,2.979],[1.14,3],[1.041,3],[1.013,2.843]].map(([x,y])=>new T.Vector2(x,y)),32),
     plane:new T.PlaneGeometry(),petal:new T.IcosahedronGeometry(.5,0)};
 function material(k){
   if(mats[k])return mats[k];
   const glass=k==='glass',leaf=k==='canopy',ao=k==='ao',metal=k==='metal',floor=k==='floor';
   const tex=['title','key','desk','ao','canopy','wood','stone','floor'].includes(k)?paint(k):null;
   let m;
   if(ao||k==='title'||k==='key'||k==='desk'||k==='lamp'){
     m=new T.MeshBasicMaterial({map:tex,transparent:ao,depthWrite:!ao,toneMapped:false,opacity:ao ? .78 : 1})
   }else{
     m=new T.MeshStandardMaterial({map:tex,metalness:metal ? .68 : glass ? .37 : .045,roughness:metal ? .18 : glass ? .064 : floor ? .24 : .54,
       transparent:glass,depthWrite:!glass,opacity:glass ? .17 : 1,alphaTest:leaf ? .45 : 0,
       side:glass||leaf?T.DoubleSide:T.FrontSide});
     m.forceSinglePass=true;
     m.customProgramCacheKey=()=>floor?'atrium-floor-1':'atrium-sun-1';
     m.onBeforeCompile=s=>{
       s.uniforms.dusk=night;
       s.fragmentShader='uniform float dusk;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 flood = vec3(1.,.59,.32);
         vec3 tint = mix(vec3(1.,.924,.81),flood,dusk);
         float edge=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
         outgoingLight=outgoingLight*.62+diffuseColor.rgb*tint*(.236+.133*dusk);
         ${floor?`
         vec2 p=(vMapUv/vec2(16.,18.)-.5)*vec2(42.,-57.)+vec2(0.,-1.5);
         float stripes=pow(max(0.,cos(p.x*2.37-p.y*.91))*.5+.5,8.);
         vec2 d=vec2(abs(p.x)-8.,mod(p.y+1.,5.)-2.5);
         float lights=exp(-.43*dot(d,d));
         float glow=exp(-.75*abs(p.y-3.)-.29*abs(p.x-11.));
         float bounce=exp(-.7*abs(p.x+10.)-.15*abs(p.y-5.));
         float rail=.15*exp(-.62*abs(p.x-10.))+.23*exp(-.49*abs(p.x+11.));
         vec2 joints=abs(fract(p/.992)-.5);
         float seam=smoothstep(.493,.499,max(joints.x,joints.y));
         outgoingLight*=.43+.14*smoothstep(1.,12.,p.y)+.36*(1.-dusk)*stripes-.125*seam-rail;
         outgoingLight+=flood*(bounce*.36+glow*.62);
         outgoingLight+=lights*flood*.69 + edge*(.095+.13*stripes)*tint;
         `:'outgoingLight+=.074*tint*edge;'}
         #include <opaque_fragment>
       `)
     }
   }
   m.name='Atrium · '+k;return mats[k]=m
 }
 const q=new T.Quaternion(),rot=new T.Euler();
 function place(g,x,y,z,w,h,d,col,k='wall',ry=0,rz=0,rx=0){
   const id=g+' '+k;
   if(!parts.has(id))parts.set(id,{g,k,list:[]});
   const mat=new T.Matrix4().compose(V(x,y,z),q.setFromEuler(rot.set(rx,ry,rz)),V(w,h,d));
   parts.get(id).list.push([mat,col])
 }
 const b=(...a)=>place('box',...a),r=(...a)=>place('post',...a),round=(...a)=>place('drum',...a),
     soft=(...a)=>place('soft',...a),glass=(x,y,z,w,h,d)=>b(x,y,z,w,h,d,0xb8d8e7,'glass');
 function rod(a,c,d,color,k='metal'){
   const v=c.clone().sub(a),p=a.clone().lerp(c,.5);
   const e=new T.Euler().setFromQuaternion(q.setFromUnitVectors(V(0,1,0),v.clone().normalize()));
   r(p.x,p.y,p.z,d,v.length(),d,color,k,e.y,e.z,e.x)
 }
 function shade(x,z,w,d,h=.009){place('plane',x,h,z,w,d,1,0xffffff,'ao',0,0,-pi/2)}
 function block(x,z,w,d,h=4){blocks.push([x-w/2,x+w/2,z-d/2,z+d/2,h])}
 function sign(x,y,z,w,k,angle=0){b(x,y,z,w,w*.168,.03,0xffffff,k,angle)}
 function sliding(x,z){
   for(const dir of [-1,1]){
     const leaf=new T.Group();leaf.position.set(x,0,z);group.add(leaf);
     for(const [offset,y,w,h,col,k] of [[0,1.63,1.63,3.26,0xa1ced3,'glass'],[-dir*.81,1.63,.045,3.26,brass,'metal'],
        [dir*.81,1.63,.045,3.26,brass,'metal'],[0,.105,1.63,.206,bronze,'metal'],[0,1.15,1.63,.026,cream,'wall']]){
       const m=material(k).clone();m.color.setHex(col);
       const panel=new T.Mesh(shapes.box,m);panel.position.set(offset,0,0);panel.scale.set(w,h,.034);panel.position.y=y;
       leaf.add(panel)
     }
     leaves.push({leaf,x,z,dir});leaf.position.x=x+.817*dir
   }
 }
 b(0,-.135,-1.5,42,.27,57,0xdfcdb4,'floor');
 b(0,.007,20,3.9,.014,3.18,0x483527,'wood');
 // Glazed southern head wall, entry portal and glass visor.
 for(const s of [-1,1]){
   const z=s===1?20:-29;
   for(let i=-6;i<=6;i++){
     const x=i*3.34;
     b(x-1.67,18.1,z,.126,36.2,.176,steel,'metal');
     if(s===1&&!i)glass(x,19.8,z,3.32,32.7,.053);
     else glass(x,18,z,3.32,36,.053);
     if(i%2===0){
       b(x-1.67,18,z-.92*s,.079,36,.089,steel,'metal');
       for(let j=0;j<8;j++)rod(V(x-1.67,j*4.5,z-.89*s),V(x-1.67,j*4.5+2.25,z),.041,steel)
     }
   }
   for(let i=1;i<=8;i++)b(0,i*4.5,z,41.9,.27,.44,cream);
   for(let j=0;j<11;j++){
     const y=38.3+j*3.24;
     b(0,y,z,26.9,1.39,.21,cream);
     glass(0,y+1.6,z,26.9,1.88,.04)
   }
 }
 sliding(0,20);
 sign(0,3.803,20.494,5.62,'title');
 b(0,3.792,20,6.2,1.09,.946,bronze,'metal');
 for(const s of [-1,1]){
   b(s*1.756,1.69,20,.221,3.38,.934,bronze,'metal');
   b(s*1.763,1.67,20.484,.033,2.97,.027,cream,'lamp');
   for(let i=0;i<3;i++){
     const x=s*(3.2+i*2.47);
     b(x,7.926,24,.144,.22,8,steel,'metal');
     r(x,7.784,23,.187,.10,.187,cream,'lamp');
     glass(x,7.99,24,2.46,.046,8)
   }
   for(let i=0;i<4;i++){
     const x=s*(2.47+i*1.37);
     r(x,.46,25.67,.158,.91,.158,steel,'metal');
     r(x,.853,25.67,.166,.051,.166,cream,'lamp');
     block(x,25.67,.2,.2,.94);shade(x,25.67,.73,.71)
   }
 }
 // Receding galleries follow Tower 1's curved eastern slab. The height
 // changes more quickly at the base, closing the atrium towards the crown.
 const east=y=>-17+2+38*Math.max(0,1-y/93)**2.94;
 for(let level=0;level<20;level++){
   const y=7.3+level*3.23;
   for(const s of [-1,1]){
     const x=s===1?east(y):-17;
     // The back of a gallery must meet the course above at a sloping soffit.
     const next=s===1?east(y+3.23):-17;
     b((x+next)/2+s*3.88,y+2.26,-4.45,.42+Math.abs(next-x),.423,49.22,0x9d876a,'wood');
     b(x,y,-4.45,.31,1.574,49.1,0xf5efe2);
     b(x+s*2.19,y-.627,-4.45,4.66,.336,49.2,pale);
     b(x+s*3.91,y+1.144,-4.45,.24,3.3,49.19,0x886451,'wood');
     b(x-.143*s,y+.812,-4.45,.098,.051,49.01,steel,'metal');
     for(let j=0;j<11;j++){
       const z=17-j*4.28;
       b(x+3.61*s,y+.951,z,.28,2.19,1.18,dark,'wood');
       b(x+3.376*s,y+1.42,z-.737,.126,.614,.143,(j+level)%5?0xffc275:0xffedb8,'lamp');
       if(level<9)r(x+s*.77,y-.839,z,.193,.045,.193,0xffd798,'lamp')
     }
   }
 }
 b(-15.87,70,-4.4,5.35,.4,49.1,pale);
 b(-17.97,6.15,-4.45,5.93,.68,49.21,0xbb9f7c);
 b(16.02,6.15,-4.45,6.5,.68,49.21,0xbb9f7c);
 b(-15.031,6.17,-4.45,.073,.048,49.13,0xffca82,'lamp');
 b(12.772,6.17,-4.45,.073,.048,49.13,0xffca82,'lamp');
 for(const s of [-1,1]){
   for(let i=0;i<12;i++){
     const x=s<0?-15.53:13.47,z=18-4.1*i;
     r(x,5.789,z,.199,.037,.199,0xffcd8f,'lamp');
     b(x+s*.03,5.61,z,.37,.283,.104,0x644437,'wood')
   }
 }
 b(-17.15,3.26,-4.45,.31,6.53,49.1,wood,'wood');
 b(18.34,3.26,-4.45,.36,6.53,49.1,wood,'wood');
 for(const s of [-1,1])for(let j=0;j<19;j++){
   const x=s===1?18.14:-16.952,z=18.84-2.56*j;
   b(x,3.28,z,.079,6.49,.073,brass,'metal');
   if(j%2===0)b(x-s*.057,1.98,z,.106,1.43,.063,pale,'lamp')
 }
 // Fine suspended wire canopy, represented by a sparse independent lattice.
 const links=[];
 for(let j=0;j<33;j++)for(let k=0;k<12;k++){
   const a=k*pi/6+j*.59,t=3.7+1.6*Math.sin(2.83*j+k),y=25+Math.cos(a)*t+2.47*Math.cos(j*.37);
   links.push(V(-5+Math.sin(a)*t,y,15-j*1.12+Math.sin(k)))
 }
 const lines=[];
 for(let j=12;j<links.length;j++)for(const k of [1,9,12,7])lines.push(links[j],links[j-k]);
 group.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(lines),
   new T.LineBasicMaterial({color:0x6b625a,transparent:true,opacity:.66})));

 // Tall tapered stoneware, irregular crowns and lacquered rims.
 function tree(x,z,index){
   const glaze=[0x49322a,0x59382c,0x53382a,0x3f2f28][index%4];
   block(x,z,2.23,2.23,3.1);shade(x,z,5.73,5.42);shade(x,z,2.52,2.61,.011);
   place('pot',x,0,z,1,1,1,glaze,'stone');
   round(x,2.856,z,2.13,.051,2.13,dark);
   for(const [y,w] of [[.146,1.802],[.332,1.85],[2.72,2.28],[2.91,2.334]])round(x,y,z,w,.025,w,bronze,'metal');
   rod(V(x,2.84,z),V(x+.18,6.55,z+.07),.265,0x514036,'wood');
   for(let j=0;j<13;j++){
     const a=j*2.39+index,rad=1.22+.75*Math.sin(j+index);
     const p=V(x+rad*Math.sin(a),6.35+j*.237,z+rad*Math.cos(a));
     rod(V(x+.11,4.36+j*.177,z),p,.095,0x594532,'wood');
     for(let k=0;k<7;k++){
       const t=k*4.2+j;
       place('plane',p.x+.55*Math.sin(t),p.y+.412*Math.sin(k*3.8),p.z+.53*Math.cos(t),
         2.05,1.83,1,[0x7a9d5f,0x8aa53d,0x598447,0x759645][(j+k)%4],'canopy',t,t/3,(k-3)*.32)
     }
   }
 }
 for(const s of [-1,1]){
   for(let i=0;i<3;i++)tree(s*(i===2?10.34:6.44),13-i*11.4,i+(s+1)*2);
   tree(11.89*s,-22.8,1)
 }
 // Guest lift bank on the west. The central portal is the transfer point.
 b(-14.61,3.07,4,4.86,6.14,12.43,0xd1b58d,'stone');
 block(-14.61,4,4.86,12.43,6.14);
 for(const z of [.27,4,7.73]){
   b(-12.134,1.302,z,.196,2.61,2.38,dark,'wood');
   for(const s of [-1,1]){
     b(-11.993,1.301,z+s*1.18,.114,2.62,.068,brass,'metal');
     b(-11.999,1.277,z+s*.536,.094,2.54,1.057,z===4?0xb68b54:0x685440,'metal');
     b(-11.918,1.28,z+s*.738,.042,2.478,.036,brass,'metal');
     b(-12.053,1.231,z+s*1.43,.103,.467,.179,dark);
     r(-11.966,1.234,z+s*1.43,.058,.026,.058,z===4?cream:brass,'lamp',0,pi/2);
     b(-11.917,2.893,z+s*.054,.041,.137,.022,z===4?cream:brass,'lamp',0,0,s*.82)
   }
   b(-11.962,2.62,z,.118,.079,2.462,brass,'metal');
   for(const s of [-1,1])b(-11.941,1.254,z+s*.023,.042,2.49,.032,dark,'metal');
   shade(-11.994,z,2.56,4.84)
 }
 sign(-12.089,3.855,4,3.796,'key',pi/2);
 for(const s of [-1,1])b(-12.074,2.466,4+s*5.59,.043,4.29,.115,0xffe4bc,'lamp');

 // Reception counter, timber flutes, reading lamps, flowers and terminals.
 b(11.87,.554,5.28,1.17,1.107,15.06,wood,'wood');
 block(11.87,5.28,1.261,15.1,1.33);
 b(11.87,1.127,5.28,1.261,.091,15.063,pale,'stone');
 for(const y of [.12,.19,1.034])b(11.24,y,5.28,.036,.033,15.061,y===1.034?pale:brass,y===1.034?'lamp':'metal');
 for(let i=0;i<147;i++)b(11.259,.59,-2.13+i*.101,.062,.81,.043,bronze,'wood');
 for(let i=0;i<6;i++){
   const z=-1+i*2.51;
   shade(11.81,z,3.47,5.52);
   b(12.22,1.316,z,.124,.271,.121,ink);
   soft(12.16,1.556,z,.086,.368,.631,ink);
   b(12.11,1.55,z,.035,.113,.078,brass,'metal');
   b(11.575,1.187,z,.324,.023,.54,dark);
   b(11.575,1.205,z,.259,.013,.481,cream);
   b(11.54,1.222,z-.13,.024,.012,.137,brass,'metal');
   round(11.823,1.196,z+.906,.241,.061,.241,brass,'metal');
   r(11.823,1.506,z+.906,.023,.61,.023,brass,'metal');
   round(11.823,1.764,z+.906,.284,.24,.284,0xffdf9a,'lamp');
   r(11.823,1.929,z+.906,.047,.082,.047,brass,'metal');
   b(15.54,3.131,z,4.941,.085,2.47,pale);
   b(13.047,3.069,z,.031,.045,2.44,cream,'lamp');
   shade(14,z,5.43,3.34);
   if(i%2===0){
     for(const sign of [-1,1]){
       b(17.926,2.54,z+sign*.14,.091,4.97,.145,brass,'metal')
     }
   }
 }
 sign(12.978,3.531,5.23,4.04,'desk',-pi/2);
 b(13.271,3.51,5.23,.51,.78,4.114,dark);
 for(const z of [-1.64,12.447]){
   round(11.69,1.381,z,.252,.461,.252,0x446956,'stone');
   for(let i=0;i<11;i++){
     const flower=V(11.69+Math.sin(i*5)*.215,1.926+.13*Math.cos(i*1.61),z+.198*Math.cos(i*5));
     rod(V(11.69,1.488,z),flower,.009,0x476745,'wall');
     place('petal',flower.x,flower.y,flower.z,.138,.143,.161,i%3===0?0xb54a52:cream,'wall')
   }
 }
 // Oval lounge tucked beyond the clear arrival path. Curved bars and
 // individual tables keep a through route on either side of the lounge.
 const cz=-15;
 round(0,.014,cz,16.91,.021,19.21,0x773f30,'wood');
 round(0,.032,cz,15.45,.021,17.61,0x452125,'wood');
 for(let i=0;i<52;i++){
   const a=i*pi/26,x=3.19*Math.cos(a),z=cz-4.59*Math.sin(a);
   b(x,.618,z,.36,1.18,.585,i%3?bronze:wood,'wood',a);
   b(x,1.224,z,.78,.081,.594,pale,'stone',a);
   b(x,.238,z,.408,.031,.603,brass,'metal',a);
   if(i%2===0){
     r(x,1.348,z,.081,.162,.081,i%6===0?0x563933:0x315443);
     r(x,1.478,z,.029,.109,.029,brass,'metal')
   }
 }
 for(let i=0;i<16;i++){
   const a=i*pi/8,x=6.135*Math.cos(a),z=cz-7.3*Math.sin(a);
   round(x,.745,z,.826,.062,.826,0xd3b28b,'stone');
   r(x,.381,z,.092,.677,.092,brass,'metal');
   round(x,.074,z,.427,.067,.427,dark);
   round(x,.836,z,.129,.135,.129,0xffd290,'lamp');shade(x,z,2.51,2.47,.064);
   for(const t of [-1,1]){
     round(x+t*.211,.806,z,.119,.047,.119,pale);
     r(x+t*.211,.839,z,.071,.066,.071,cream)
   }
   for(const s of [-1,1]){
     const xx=x+s*.796*Math.sin(a),zz=z+s*.796*Math.cos(a);
     soft(xx,.334,zz,.643,.519,.567,0x99654d,'wood',a);
     soft(xx,.625,zz,.67,.148,.591,pale,'wall',a);
     soft(xx+s*.272*Math.sin(a),.734,zz+s*.272*Math.cos(a),.644,.712,.146,0x9f6953,'wood',a)
   }
 }
 for(let i=0;i<24;i++){
   const a=i*pi/12;
   block(6.19*Math.cos(a),cz+7.32*Math.sin(a),2.18,2.24,1.07)
 }
 block(0,cz,6.82,9.48,1.44);
 for(const [y,d,h,col] of [[.59,2.43,1.12,bronze],[1.21,2.56,.093,brass],[1.71,1.98,.94,dark],[2.191,2.1,.087,brass]]){
   round(0,y,cz,d,h,d*1.42,col,'metal')
 }
 for(const {g,k,list} of parts.values()){
   const mesh=new T.InstancedMesh(shapes[g],material(k),list.length),color=new T.Color();
   list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.setHex(c))});
   mesh.receiveShadow=k!=='lamp';mesh.name='Tower 1 · '+g+' '+k;
   mesh.renderOrder=k==='glass'?2:k==='ao'?1:0;group.add(mesh)
 }
 function clear(p,r){
   if(p.x< -16.75+r||p.x>17.88-r||p.z< -28.67+r||p.z>26.8-r||p.y<0)return false;
   if(p.z>20&&Math.abs(p.x)>8.13-r)return false;
   if(p.z<20&&p.x>12.61&&p.z<13&&p.z>-2.42)return false;
   if(Math.abs(p.z-20)<1.09+r&&Math.abs(p.x)>1.4-r)return false;
   for(const [a,b,c,d,h] of blocks)if(p.y<h+r&&p.x>a-r&&p.x<b+r&&p.z>c-r&&p.z<d+r)return false;
   return true
 }
 function move(a,b){
   const p=a.clone().setY(0),d=b.clone().sub(a),n=Math.max(1,Math.ceil(d.length()/.073));
   d.divideScalar(n);
   for(let i=0;i<n;i++)for(const axis of ['x','z']){
     p[axis]+=d[axis];if(!clear(p,.243))p[axis]-=d[axis]
   }
   return p
 }
 function camera(a,b){
   const p=a.clone(),test=a.clone(),n=Math.ceil(a.distanceTo(b)/.079);
   for(let i=1;i<=n;i++){
     test.lerpVectors(a,b,i/n);
     if(!clear(test,.107)||test.y<.194)break;
     p.copy(test)
   }
   return p
 }
 const nearLift=p=>Math.abs(p.z-4)<2&&p.x< -9.6&&p.x> -12.4;
 return {group,spawn:V(0,0,25.75),yaw:pi,move,camera,nearLift,nearExit:p=>p.z>21,
   update(dt,p,amount){
     night.value=amount;
     for(const {leaf,x,z,dir} of leaves){
       const open=Math.abs(p.z-z)<3.29&&Math.abs(p.x-x)<3.35;
       leaf.position.x=T.MathUtils.damp(leaf.position.x,x+dir*(open?2.491:.817),10,dt)
     }
   },
   label(p){
     if(nearLift(p))return 'Guest lifts';
     if(p.z>20)return 'Tower 1 entrance';
     if(p.x>7.9&&p.z<13&&p.z>-3)return 'Reception';
     if(p.z< -4.28)return 'Atrium lounge';
     return 'Hotel atrium'
   }
 }
}

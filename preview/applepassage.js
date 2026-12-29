// The Avenue spans 45 m by 7.6 m beyond the paired escalators.
// Length and width follow the Chicago Athenaeum entry. Rise, doors,
// displays and merchandise are a reconstruction. See RETAILAPPLE.md.
import * as T from 'three';

export const applePath=[
 [0,0,19.4],[0,0,6],[-3,0,6],[-3,0,-3.1],[-.817,0,-3.1],[-.817,0,-2.28],
 [-.817,-10,16],[-.817,-10,18],[-1.85,-10,20],[-1.85,-10,57],[0,-10,59.8],[0,-10,61]
];
const top=-2.28,bottom=16,end=61,rise=10,run=bottom-top,lane=.817;
const height=z=>-rise*T.MathUtils.clamp((z-top)/run,0,1);
const V=(x,y,z)=>new T.Vector3(x,y,z);
const {abs,PI}=Math;
const white=0xfffdf7,ash=0xebdfce,timber=0xe1b77d,aluminium=0xbbbdc1,ink=0x191b1f;
const tables=['Mac','iPad','Apple Watch','iPhone','iPad','iPhone'];
const tableZ=i=>24+6*i;
const paintbox=[0x52473d,0xe48357,0xf4b889,0xad9678,0x354b38,0xc8d2b8,0x81adb5,0x1f4e7b,0x716880,0x28282e];

function interior(kind){
 const m=new T.MeshBasicMaterial();
 m.customProgramCacheKey=()=> 'AppleAvenue/'+kind;
 m.onBeforeCompile=s=>{
   const varying='varying vec3 passageP, passageN;\n';
   s.vertexShader=varying+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\npassageP=(instanceMatrix*vec4(transformed,1.)).xyz; passageN=normalize(mat3(instanceMatrix)*normal);');
   s.fragmentShader=varying+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 p=passageP, n=normalize(passageN);
     float h=p.y+10.;
     float offset=abs(p.x);
     float t=mod(p.z-16.,1.5)-.75;
     float u=mod(p.x+.84,1.68)-.84;
     float led=exp(-4.5*(t*t+u*u));
     float edge=exp(-2.*abs(offset-3.6));
     float ramp=1.-smoothstep(12.,18.,p.z);
     float speck=fract(sin(dot(floor(p.xz*652.),vec2(19.87,4.392)))*1472.432);
     vec3 light=vec3(1.12,1.03,.91)*(.73+.34*n.y+.19*abs(n.x)+.12*n.z);
     light+=vec3(.39,.35,.29)*edge+.23*led;
     light=mix(light,vec3(.94,.97,1.04)*(.97+.26*n.y),ramp);
     ${kind==='floor'?`
       vec2 tile=abs(fract((p.xz+vec2(.0,.2))/1.28)-.5);
       float joint=smoothstep(.495,.5,max(tile.x,tile.y));
       float z=abs(mod(p.z-21.,6.)-3.);
       float under=(1.-smoothstep(.55,1.48,offset))*(1.-smoothstep(1.5,2.22,z))*step(21.,p.z)*step(p.z,57.);
       float contact=exp(-6.*length(vec2(offset-.554,z-1.61)))*step(21.,p.z)*step(p.z,57.);
       light*=1.-.25*under-.49*contact-.15*joint-.44*edge;
       light+=.38*exp(-2.*abs(offset-2.76))+.16*led+.034*speck;`:''}
     ${kind==='oak'?`
       light*=.94+.05*sin(27.*p.z+1.3*sin(4.*p.x))+.05*speck;
       if(h>3.){light+=.47;light*=1.-.24*smoothstep(.453,.5,abs(fract(p.z*8.)-.5));}`:''}
     ${kind==='stone'?`
       light*=.89+.055*sin(6.*h+.55*cos(p.z))+.025*cos(41.*h+sin(p.z*.4))+.038*speck;
       light*=.76+.24*smoothstep(0.,.77,h); `:''}
     outgoingLight*=light;
     #include <opaque_fragment>`);
 };
 return m
}

export function avenue({b,place,span,glass,steel,led,screen,flat,paint}){
 const basic=interior('product'),oak=interior('oak'),wall=interior('stone'),floor=interior('floor');
 const metal=new T.MeshStandardMaterial({roughness:.21,metalness:.62,emissive:0x34373b});
 // Mirror panels in the well reflect the long handrails and steps.
 // Intersect the reflected ray with the inclined tread plane in local space.
 const mirror=metal.clone();
 mirror.customProgramCacheKey=()=> 'AppleEscalatorSteel';
 mirror.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 passagePos, passageEye, passageNormal;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\npassagePos=(instanceMatrix*vec4(transformed,1.)).xyz; passageEye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix); passageNormal=normalize(mat3(instanceMatrix)*normal);');
   s.fragmentShader='varying vec3 passagePos, passageEye, passageNormal;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 p=passagePos;
     vec3 d=reflect(normalize(p-passageEye),normalize(passageNormal));
     float slope=10./18.28;
     float v=d.y+d.z*slope;
     float h=p.y+(p.z+2.28)*slope;
     if(v<-.001){
       vec3 hit=p-d*h/v;
       float x=abs(hit.x), z=hit.z;
       float tread=.12+.15*smoothstep(.2,.75,fract((z+2.28)*60./18.28));
       float outside=smoothstep(1.43,1.72,x);
       float platform=smoothstep(15.72,16.25,z)+1.-smoothstep(-2.53,-2.,z);
       outgoingLight=mix(outgoingLight,vec3(tread+tread*platform),.62*(1.-outside));
       if(h>1.04){
         vec3 rail=p-d*((h-1.04)/v);
         float ix=abs(rail.x);
         float gap=min(abs(ix-1.491),abs(ix-.124));
         float stripe=(1.-smoothstep(.02,.10,gap))*step(-2.28,rail.z)*step(rail.z,16.);
         outgoingLight*=1.-.78*stripe;
       }
     }
     outgoingLight+=.36*vec3(.78,.85,1.)*exp(-1.9*abs(h-3.2));
     #include <opaque_fragment>`)
 };
 const lit=new T.MeshBasicMaterial({color:new T.Color(1.68,1.53,1.33)});
 const grooved=new T.MeshBasicMaterial({map:paint(256,32,ctx=>{
   ctx.fillStyle='#93959a';ctx.fillRect(0,0,256,32);
   for(let j=0;j<256;j+=4){ctx.fillStyle='#383838';ctx.fillRect(j,0,2,32)}
   ctx.fillStyle='#e2e2df';ctx.fillRect(0,0,256,2)
 })});
 const loop=new T.TorusGeometry(.46,.039,6,16,PI);
 loop.rotateZ(-PI*.5);loop.rotateY(PI*.5);
 const sphere=new T.SphereGeometry(.5,10,7);
 const puck=new T.CylinderGeometry(.5,.5,1,10);
 b(metal,0,.001,-2.584,3.46,.009,.60,aluminium);
 b(metal,0,-9.998,16.62,3.46,.008,1.21,aluminium);
 b(basic,0,-1.766,top-.062,3.48,3.49,.103,ink);
 b(glass,0,.512,4.34,3.46,1.026,.032);b(steel,0,1.022,4.34,3.46,.03,.044,aluminium);
 // A sloping mirror-lined reveal. Keep the underside of the bridge
 // out of the walkable section and 3.2 m above the steps.
 const join=top+3.2*run/rise;
 const tail=top+9.8*run/rise;
 span(V(0,0,join),V(0,-6.6,tail),3.53,.095,mirror,aluminium);
 span(V(0,-.21,top),V(0,-10.21,bottom),3.54,.19,basic,ink);
 for(const s of [-1,1]){
   const x=s*1.745;
   b(glass,x,.51,.99,.024,1.03,6.69,white);
   b(steel,x,1.033,.99,.027,.027,6.69,aluminium);
   b(mirror,x,-1.86,1,.047,3.74,6.65,aluminium);
   for(let i=0;i<40;i++){
     const z=4.31+(bottom-4.31)*(i+.5)/40;
     b(mirror,x,height(z)+1.54,z,.057,3.70,.297,aluminium);
   }
   b(mirror,x,-1.93,4.074,.057,3.78,.482,aluminium);
   for(let j=0;j<60;j++){
     const z=top+run*(j+.5)/60,h=height(z);
     b(grooved,s*lane,h-.09,z,1.263,.18,run/60+.003,white);
     b(basic,s*lane,h+.002,z+.144,1.19,.006,.011,0xdaba77)
   }
   for(const u of [s*.124,s*1.491]){
     span(V(u,.006,top),V(u,-9.994,bottom),.159,.194,metal,aluminium);
     span(V(u,.52,top),V(u,-9.48,bottom),.041,.92,glass,white);
     span(V(u,1.04,top),V(u,-8.96,bottom),.096,.078,basic,ink);
     place(loop,basic,u,.58,top,1,1,1,ink);
     place(loop,basic,u,-9.42,bottom,1,1,1,ink,PI)
   }
   span(V(s*.041,.17,top),V(s*.041,-9.83,bottom),.054,.024,lit,white)
 }

 // Side display bays, matching the two rows in the retailer's gallery.
 b(floor,0,-10.06,38.5,7.76,.12,45,0xe6e2db);
 b(oak,0,-6.542,(tail+end)/2,7.72,.116,end-tail,0xc49d6e);
 for(let n=0;n<30;n++)for(const x of [-2.74,-1.45,0,1.45,2.74]){
   const z=16.75+n*1.5;
   place(puck,basic,x,-6.613,z,.135,.022,.135,ink);
   place(puck,led,x,-6.627,z,.088,.009,.088,white)
 }
 for(const s of [-1,1]){
   b(wall,s*2.765,-8.3,15.94,2.08,3.4,.12,ash);
   b(wall,s*3.91,-8.29,38.5,.17,3.42,45,ash);
   b(wall,s*3.595,-7.039,38.5,.49,.872,45,ash);
   b(wall,s*3.595,-9.736,38.5,.49,.526,45,ash);
   b(metal,s*3.345,-9.954,38.5,.018,.092,45,aluminium);
   for(const [z,length] of [[19,6],[38.5,3],[58,6]]){
     b(wall,s*3.59,-8.486,z,.492,2.01,length,ash);
     if(z===38.5){
       b(oak,s*3.329,-8.821,z,.04,2.36,1.1,timber);
       b(metal,s*3.296,-8.78,z+.38,.044,.268,.036,aluminium)
     }
   }
   for(let j=0;j<6;j++){
     const z=(j>=3?42.5:24.5)+j%3*5;
     b(oak,s*3.802,-8.486,z,.036,2.005,4.99,timber);
     b(oak,s*3.588,-8.486,z-2.48,.514,2.005,.052,timber);
     b(oak,s*3.588,-9.467,z,.523,.057,5,timber);
     b(led,s*3.445,-7.511,z,.051,.029,4.91,white);
     const panel=j===0||j===5;
     if(panel){
       b(lit,s*3.694,-8.486,z+1.691,.118,1.886,1.583,white);
       place(flat,screen,s*3.621,-8.49,z+1.69,1.409,1.78,1,white,-s*PI/2)
     }
     const n=panel?3:4;
     const width=panel?3.315:4.88;
     const center=z+(width-4.88)/2;
     if((j===2&&s===1)||(j===4&&s===-1)){
       // Colour families of tablets, watches, cases and phones.
       for(let k=0;k<10;k++){
         const dz=center+(k-4.5)*.433,col=paintbox[k];
         for(let l=0;l<3;l++){
           const yy=-9.065+l*.577;
           b(basic,s*3.622,yy,dz,.073,.413,.251,col);
           b(metal,s*3.582,yy+.14,dz-.073,.037,.068,.067,ink);
           b(basic,s*3.64,yy,dz+.159,.037,.312,.024,col)
         }
       }
     }else{
       for(let k=0;k<4;k++){
         const y=-9.398+k*.451;
         b(oak,s*3.55,y,center,.428,.043,width,timber);
         b(lit,s*3.515,y+.409,center,.276,.015,width,white);
         for(let u=0;u<n*4;u++){
           const zz=center+(u-(n*4-1)*.5)*width/(n*4+.55);
           const h=(j+k)%2?.246:.316;
           const col=paintbox[(Math.floor(u/2)+j*3+k)%10];
           b(basic,s*3.64,y+h/2+.023,zz,.125,h,.191,white);
           b(basic,s*3.572,y+h/2+.016,zz,.012,h*.76,.142,col);
           if((j+k)%2===0)b(basic,s*3.56,y+h*.72,zz-.031,.012,.034,.034,ink)
         }
       }
     }
   }
 }

 // One continuous line of oak product tables with two clear aisles.
 for(const [i,name] of tables.entries()){
   const z=tableZ(i);
   b(oak,0,-9.22,z,1.296,.11,3.51,timber);
   b(basic,0,-9.164,z,.018,.004,3.34,0x7a4a29);
   for(const s of [-1,1]){
     for(const e of [-1,1])b(oak,s*.578,-9.64,z+e*1.659,.123,.73,.162,timber);
     const mac=name==='Mac',watch=name==='Apple Watch',phone=name==='iPhone';
     const count=mac?4:6;
     for(let k=0;k<count;k++){
       const zz=z+(k-(count-1)*.5)*(mac?.767:.53),col=paintbox[(i+k)%10];
       const yaw=s*PI/2;
       if(mac){
         b(metal,s*.398,-9.153,zz,.238,.023,.343,aluminium);
         b(basic,s*.373,-9.138,zz,.126,.008,.304,ink);
         b(metal,s*.478,-9.139,zz,.071,.003,.123,0x9a9aa1);
         b(metal,s*.247,-9.029,zz,.344,.217,.014,aluminium,yaw,-.313);
         b(basic,s*.257,-9.026,zz,.337,.214,.007,ink,yaw,-.313);
         place(flat,screen,s*.263,-9.023,zz,.324,.203,1,white,yaw,-.313)
       }else if(watch){
         b(basic,s*.384,-9.148,zz,.204,.034,.149,white);
         place(sphere,basic,s*.376,-9.091,zz,.128,.093,.061,col);
         b(metal,s*.439,-9.081,zz,.054,.066,.016,aluminium,yaw,-.31);
         place(flat,screen,s*.449,-9.077,zz,.044,.057,1,white,yaw,-.31)
       }else{
         const w=phone?.083:.249,h=phone?.168:.179,pitch=phone?-.35:-.91;
         b(basic,s*.39,-9.154,zz,phone?.177:.251,.02,w+.07,white);
         b(metal,s*.396,-9.12,zz,.08,.079,.055,col);
         b(metal,s*.385,-9.064,zz,w,h,.012,col,yaw,pitch);
         b(basic,s*.392,-9.058,zz,w-.003,h-.002,.005,ink,yaw,pitch);
         place(flat,screen,s*.396,-9.053,zz,w-.012,h-.017,1,white,yaw,pitch)
       }
     }
   }
 }
 // A recessed curved stone threshold. The last plane is deliberately
 // open to the adjoining B2 mesh. No collision or material spans the seam.
 for(const s of [-1,1])for(let i=0;i<10;i++){
   const a=(i+.5)*PI/20,x=2.497+.84*(1-Math.cos(a)),z=60.09+.84*Math.sin(a);
   b(wall,s*(x+.057),-8.3,z,.15,3.4,.157,ash,s*a);
   b(wall,s*(x+.057),-8.3,120.18-z,.15,3.4,.157,ash,-s*a)
 }
}

export function avenueWalk(clear){
 const width=z=>3.34-.85*Math.sqrt(Math.max(0,1-((z-60.09)/.85)**2));
 const laneAt=(x,r)=>abs(abs(x)-lane)<.603-r;
 function step(p,x,z){
   // The bridge is directly over the Avenue. Use the current foot
   // height and the open end of each run to choose a surface.
   const onDeck=abs(p.y)<1e-7;
   if(z<top||onDeck&&(p.z>top+1e-6||!laneAt(x,.244))){
     if(p.y>-.09&&clear(x,z,.255,0))p.set(x,0,z);
     return
   }
   if(z<bottom){
     if(!laneAt(x,.244)||abs(p.y-height(z))>.081)return;
     p.set(x,height(z),z);return
   }
   if(p.y> -9.91||z>end+1e-7||abs(x)>width(Math.min(z,60.09))-.256)return;
   if(abs(x)<.929&&tables.some((_,i)=>abs(z-tableZ(i))<2.028))return;
   p.set(x,-rise,z)
 }
 function move(a,b){
   const p=a.clone();
   const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.086));
   for(let i=0;i<n;i++){
     step(p,p.x+(b.x-a.x)/n,p.z);
     step(p,p.x,p.z+(b.z-a.z)/n)
   }
   return p
 }
 function camera(a,b){
   const n=Math.max(1,Math.ceil(a.distanceTo(b)/.071)),p=a.clone();
   for(let i=1;i<=n;i++){
     const q=a.clone().lerp(b,i/n),{x,y,z}=q;
     const opening=abs(x)<1.709&&z>top&&z<4.31;
     if(y>=.12&&!opening){
       if(!clear(x,z,.10,y))break
     }else if(z>=bottom){
       if(z>end+.015||abs(x)>width(Math.min(z,60.09))-.115||y< -9.88||y> -6.72)break;
       if(y< -8.86&&abs(x)<.76&&tables.some((_,i)=>abs(z-tableZ(i))<1.89))break
     }else if(z<top||y<height(z)+.12||abs(x)>1.6||!opening&&y>height(z)+3.06)break;
     p.copy(q)
   }
   return p
 }
 return {move,camera,label(p){
   if(p.y>-.001)return null;
   if(p.z<bottom-1e-6)return 'Apple · Escalators';
   const station=tables.findIndex((_,i)=>abs(p.z-tableZ(i))<1.84);
   return station<0?'Apple · The Avenue':abs(p.x)>2.38?'Apple · Accessories':'Apple · '+tables[station]
 }}
}

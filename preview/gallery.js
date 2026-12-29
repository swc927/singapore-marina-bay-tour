import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// A compressed gallery. These are unit identifiers, not surveyed coordinates.
// Entries are selected only from the corroborated directory.
export const decks=[
 ['01-13','01-15','01-17','01-19','01-21','01-25','01-30','01-33','01-35','01-36','01-41','01-43'],
 ['B1-11','B1-18','B1-99','B1-103','B1-107','B1-115','B1-116','B1-118','B1-127','B1-129','B1-138','B1-146'],
 ['B2-16','B2-17','B2-18','B2-20','B2-23','B2-26','B2-32','B2-41','B2-42','B2-43','B2-45','B2-65']
];
const edge=['01-81','01-82','01-83','01-84','01-85','01-86','01-87'];
const V=(...args)=>new T.Vector3(...args), PI=Math.PI;
export function retailPlan(records){
 const plan=new Map();
 function add(id,i,level,outside=false){
   const unit=new RegExp('(?:^|[^A-Z0-9])'+id+'(?![A-Z0-9])','i');
   const item=records.find(r=>unit.test(r.unit));
   if(!item)return;
   const z=outside?[36,23,10,-10,-23,-36,-49][i]:55-10*i;
   plan.set(item.name,{id,level,outside,z,name:item.name,x:outside?0:27,y:-5*level})
 }
 decks.forEach((d,k)=>d.forEach((id,i)=>add(id,i,k)));
 edge.forEach((id,i)=>add(id,i,0,true));
 return plan
}
const ivory=0xf7eedc,steel=0x756e60,brass=0xcd9c5c,wood=0x955933,ink=0x241e1e;
function assembly(root){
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
   if(style==='floor'){t.wrapT=t.wrapS=T.RepeatWrapping;t.repeat.set(1,13)}
   maps.set(style,t);return t
 }
 function part(type,x,y,z,w,h,d,col,style='silk',angle=0,roll=0,tilt=0){
   const small=w<1.2&&d<1.2&&h<2.1;
   const zone=small&&w<.52&&h<.72&&d<.52?Math.floor(z/20):null;
   const key=style+'/'+type+(small?'/detail':'')+(zone===null?'':zone);
   if(!parts.has(key))parts.set(key,{style,type,items:[],zone});
   quat.setFromEuler(new T.Euler(tilt,angle,roll));
   mat.compose(point.set(x,y,z),quat,size.set(w,h,d));
   parts.get(key).items.push([mat.clone(),new T.Color(col)])
 }
 const b=part.bind(null,'box'),p=part.bind(null,'post'),o=part.bind(null,'orb'),r=part.bind(null,'round');
 function sign(text,x,y,z,width,h,yaw=-PI/2,base='#221b17',tint='#ffeed3'){
   if(typeof document==='undefined')return;
   const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/width);
   const ctx=c.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,c.width,c.height);
   ctx.fillStyle=tint;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='500 '+Math.round(c.height*.58)+'px Georgia, serif';
   ctx.fillText(text,512,c.height*.51,916);
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
   const obj=new T.Mesh(new T.PlaneGeometry(width,h),new T.MeshBasicMaterial({map:t,toneMapped:false}));
   obj.position.set(x,y,z);obj.rotation.y=yaw;root.add(obj)
 }
 const night={value:0};
 function finish(){
   const geometries={post:new T.CylinderGeometry(.5,.5,1,12),orb:new T.SphereGeometry(.5,10,7),round:new RoundedBoxGeometry(1,1,1,1,.12),box:new T.BoxGeometry()};
   const small={post:new T.CylinderGeometry(.5,.5,1,8),orb:new T.SphereGeometry(.5,7,5)};
   for(const [key,{style,type,items,zone}] of parts){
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
           warm*=.53+.42*lightPool;
           vec3 indirect=warm+vec3(.38,.4,.47)*sky*(1.-.91*late);
           float skylight=.74+.25*cos(q.z*.58)*cos(q.x*.34);
           float bottom=step(q.y,-1.);
           outgoingLight*=mix(.67,.47-.26*bottom,indoor)*skylight;
           outgoingLight+=diffuseColor.rgb*(indirect+vec3(1.,.68,.39)*floorBand*lightPool)*max(indoor,.49*store);
           outgoingLight*=ao;
           outgoingLight+=vec3(.36,.27,.17)*floorBand*lightPool;
           #include <opaque_fragment>
         `)
       };
       mat.customProgramCacheKey=()=>'gallery-light-v1'
     }
     const m=new T.InstancedMesh((zone===null?null:small[type])||geometries[type],mat,items.length);
     if(zone!==null)nearby.push([m,20*zone+10]);
     items.forEach(([a,c],i)=>{m.setMatrixAt(i,a);m.setColorAt(i,c)});
     m.castShadow=!key.includes('detail')&&!glass&&!ao&&!lit&&style!=='floor';m.receiveShadow=!ao&&!lit;
     m.name='Galleria · '+style;root.add(m)
   }
 }
 return {b,p,o,r,sign,finish,night,nearby}
}

// Actual camera reflections, with animated ripples in projected light.
function canal(root){
 const water=new Reflector(new T.PlaneGeometry(6.86,119.9),{textureWidth:512,textureHeight:384,multisample:0,clipBias:.001});
 const m=water.material;
 m.uniforms.wave={value:0};
 m.vertexShader='varying vec2 basin;\n'+m.vertexShader.replace('void main() {','void main() {\n basin=position.xy;');
 m.fragmentShader='varying vec2 basin; uniform float wave;\n'+m.fragmentShader.replace(/vec4 base = texture2DProj[^;]*;/,`
    vec2 q=basin;
    float s=sin(q.y*9.+q.x*2.+wave*2.1)+cos(q.x*12.-q.y*7.+wave*3.);
    float d=length(q);
    float ripple=sin(d*18.-wave*4.)*exp(-.42*d);
    vec2 uv=vUv.xy/vUv.w+vec2(.003*s,.006*s+.013*ripple);
    vec4 base=texture2D(tDiffuse,uv);
    base.rgb=mix(vec3(.021,.183,.17)*(.90+.07*s),base.rgb,.44);
    base.rgb+=vec3(.72,.91,.86)*(.55+ripple*.31)*exp(-1.4*abs(d-1.2));`);
 water.rotation.x=-PI/2;water.position.set(16,-10.28,0);root.add(water);
 const draw=water.onBeforeRender;
 let last=-1;
 water.onBeforeRender=function(renderer,scene,camera){
   const t=m.uniforms.wave.value;
   if(t-last<.085)return;
   last=t;draw.call(this,renderer,scene,camera)
 };
 const drops=new T.BufferGeometry(),N=1100,xyz=new Float32Array(N*3);
 drops.setAttribute('position',new T.BufferAttribute(xyz,3));
 const spray=new T.Points(drops,new T.PointsMaterial({size:.062,color:0xe5ffff,opacity:.72,transparent:true,depthWrite:false}));
 spray.position.set(16,0,0);spray.frustumCulled=false;root.add(spray);
 return dt=>{
   const t=m.uniforms.wave.value+=dt;
   for(let i=0;i<N;i++){
     const v=(i*.618034+t*.53)%1,a=i*2.39+t*.34;
     const r=.25+.55*v+.5*Math.abs(Math.cos(a*3.2))+.78*Math.pow(v,16);
     xyz[i*3]=r*Math.cos(a);xyz[i*3+1]=-.56-9.71*v*v;xyz[i*3+2]=r*Math.sin(a)
   }
   drops.attributes.position.needsUpdate=true
 }
}

export function createGallery(plan){
 const group=new T.Group(),{b,p,o,r,sign,finish,night,nearby}=assembly(group);
 group.name='The Shoppes · promenade, galleries and canal';
 const bounds=[],stops=new Map(),stairs=[{a:14,z:14,dir:1,y:0},{a:14,z:-14,dir:-1,y:-5}];
 function block(x,y,z,w,d,h=4.9){bounds.push([x-w/2,x+w/2,z-d/2,z+d/2,y,y+h])}
 function wall(x,y,z,w,d,c=ivory,style='stone'){b(x,y+2.38,z,w,4.76,d,c,style);block(x,y,z,w,d)}
 function glow(x,y,z,w,d){b(x,y,z,w,.032,d,0xffebbf,'lit')}
 function shade(x,y,z,w,d){b(x,y+.009,z,w,.002,d,0xffffff,'ao')}
 function balustrade(x,y,z,length,across=false){
   b(x,y+.56,z,across?length:.043,1.10,across?.043:length,0xaed3d5,'glass');
   b(x,y+1.123,z,across?length:.076,.074,across?.076:length,wood,'timber');
   for(let j=-length*.5;j<=length*.5+.01;j+=1.5)
     p(x+(across?j:0),y+.55,z+(across?0:j),.045,1.1,.045,steel,'metal');
   block(x,y,z,across?length:.072,across?.072:length,1.16)
 }
 const sites=[...plan.values()];
 function furniture({name,id,x,y,z,level,outside},i){
   const dining=outside||id==='B2-20'||id==='B2-65';
   const cafe=id==='B2-65'||id==='01-87';
   const cellar=id==='01-30';
   const iz=(v)=>.5+.5*Math.sin(v*36.721+i*9.3);
   const scent=/le labo|penhaligon|diptyque|sephora|guerlain|la mer|beauty/i.test(name);
   const jewels=/breitling|tasaki|chopard|chaumet|fred|buccellati|mikimoto/i.test(name);
   const shoe=/birkenstock|louboutin|vivier|edelman/i.test(name);
   const color=[0x43372f,0x573521,0xf0e2c6,0x1c443f,0xb1876a,0x3e3e45,0x90453f][i%7];
   const fascia=i%3===2?'#ead9c8':i%3===1?'#361c12':'#10191b';
   const span=outside?6.45:4.96;
   wall(x+6.93,y,z,.18,span*2,color,'timber');
   for(const s of [-1,1]){
     wall(x+3.45,y,z+s*span,7,.09,ivory);
     const center=z+s*((span+1.38)/2);
     b(x,y+1.724,center,.08,3.45,span-1.38,0xaecbcb,'glass');block(x,y,center,.092,span-1.38);
     for(const u of [1.38,(span+1.38)/2,span]){
       b(x-.026,y+1.74,z+s*u,.095,3.48,.075,brass,'metal')
     }
     glow(x-.045,y+3.423,center,.12,span-1.39);
     b(x,y+.12,center,.14,.24,span-1.38,steel,'metal')
   }
   b(x,y+4.065,z,.37,1.25,span*2,color,'timber');
   sign(name.toUpperCase(),x-.201,y+4.02,z,Math.min(8.6,Math.max(4.25,name.length*.39)),.90,-PI/2,fascia,i%3===2?'#221d19':'#ffe7bf');
   sign(id,x-.10,y+1.57,z+1.65,.46,.17,-PI/2);
   b(x+3.5,y+4.72,z,7,.12,span*2,0xe7d4c1);
   for(let j=0;j<4;j++)for(const u of [-3,0,3])p(x+1.15+j*1.48,y+4.631,z+u,.2,.06,.2,ivory,'lit');
   b(x+6.65,y+1.98,z,.25,3.76,span*1.84,0xc49568,'timber');
   for(let j=-3;j<=3;j++){
     const v=z+j*(span*.246);
     b(x+6.51,y+1.98,v,.05,3.12,span*.227,0xffe1bb);
     b(x+6.47,y+1.98,v,.02,3.02,span*.214,0xa88265);
     for(let e=0;e<4;e++){
       const h=y+.66+e*.71;
       b(x+6.31,h,v,.57,.054,span*.229,brass,'metal');
       glow(x+6.26,h+.635,v,.34,span*.21);
       const tint=[0x66341b,0x33241d,0x82382f,0xf8ddd1,0x916643,0x202426,0xffc363][(30+j+e+i)%7];
       if(cafe){
         for(let f=-1;f<=1;f++){
           const l=v+f*.313;
           p(x+6.25,h+.215,l,.245,.374,.245,[0xe69d26,0x1a3a33,0xac532a,0x765338,0x292425][(j+e+f+7)%5],'metal');
           p(x+6.25,h+.42,l,.265,.038,.265,brass,'metal');
           b(x+6.13,h+.21,l,.02,.18,.152,ivory);
           b(x+6.11,h+.21,l,.012,.106,.113,ink)
         }
       }else if(dining||scent||cellar){
         for(let q=-2;q<=2;q++){
           if(iz(q+j*5+e*7)<.13)continue;
           const l=v+q*.184,m=(dining||cellar?.29:.16)*(.76+.52*iz(q*3+j*11+e*2));
           const top=q%2?brass:ink;
           p(x+6.23,h+.03+m/2,l,.112,m,.112,q%2?tint:0x75380e);
           o(x+6.23,h+m+.026,l,.11,.083,.111,q%2?tint:0x642717);
           p(x+6.23,h+m+.083,l,.049,.099,.049,top,'metal');
           p(x+6.23,h+m*.58,l,.113,m*.32,.113,iz(e+q*2+j)<.32?brass:ivory)
         }
       }else if(jewels){
         o(x+6.24,h+.19,v,.22,.33,.32,ivory);o(x+6.13,h+.18,v,.035,.077,.076,brass,'metal')
       }else if(shoe){
         for(const s of [-1,1]){r(x+6.21,h+.09,v+.17*s,.148,.104,.32,tint);b(x+6.21,h+.042,v+.17*s,.15,.025,.325,ivory)}
       }else{
         r(x+6.246,h+.187,v,.205,.301,.476,tint);
         for(const s of [-1,1])p(x+6.246,h+.396,v+.099*s,.021,.16,.021,brass,'metal');
         b(x+6.246,h+.471,v,.024,.026,.21,tint);
         b(x+6.137,h+.245,v,.015,.049,.078,brass,'metal')
       }
     }
   }
   block(x+6.46,y,z,.9,span*2);
   if(dining){
     r(x+4.86,y+.52,z,.69,1.023,3.6,color,'timber');
     b(x+4.86,y+1.063,z,.87,.091,3.73,0x543b31,'stone');
     for(let ix=-1;ix<=1;ix++){
       p(x+4,y+.42,z+ix*.93,.106,.78,.106,brass,'metal');
       p(x+4,y+.763,z+ix*.93,.487,.122,.487,0x593323,'timber');
       p(x+4.82,y+1.22,z+ix*.89,.101,.22,.101,0x71b4b6,'glass');
       p(x+4.76,y+1.124,z+ix*.89,.244,.022,.244,ivory)
     }
     block(x+4.47,y,z,1.52,3.71,1.19)
   }
   for(const s of [-1,1]){
     for(let j=-1;j<=1;j++){
       const v=z+s*(span-.095),u=x+3.5+1.693*j;
       b(u,y+2.129,v,1.418,2.669,.062,color,'timber');
       b(u,y+2.129,v-s*.056,1.335,2.571,.038,brass,'metal');
       b(u,y+2.129,v-s*.086,1.294,2.522,.054,i%3===0?0x383432:0xb19170,'stone');
       for(let f=0;f<6;f++)b(u+.26*Math.sin(f+.7+i),y+2.129,v-s*(.11+.004*f),i%3===0?.14:.048,.72+.78*iz(f+j),.035,f%2?ivory:brass,'metal',0,f*(i%4)*.24);
       glow(u,y+3.62,v-s*.093,1.32,.113)
     }
     const u=z+s*(span*.584);
     if(dining){
       for(const xx of [x+1.61,x+4.47,...outside?[x-2.29]:[]]){
         shade(xx,y,u,2.78,2.76);p(xx,y+.38,u,.157,.76,.157,steel,'metal');
         p(xx,y+.758,u,1.23,.068,1.23,wood,'timber');
         for(const side of [-1,1]){
           const zz=u+side*.968;
           r(xx,y+.461,zz,.604,.132,.542,color);
           r(xx,y+.782,zz+side*.231,.594,.618,.112,color);
           for(const edge of [-1,1])b(xx+edge*.201,y+.215,zz,.063,.431,.24,wood);
           p(xx,y+.8,u+side*.341,.292,.018,.292,ivory);
           p(xx+.253,y+.896,u+side*.242,.094,.186,.094,0xb1d6d2,'glass')
         }
         p(xx,y+.953,u,.103,.33,.103,brass,'metal');o(xx,y+1.087,u,.239,.154,.239,ivory,'lit');
         block(xx,y,u,1.285,2.55,1.21)
       }
     }else{
       shade(x+3.06,y,u,5.76,2.36);
       b(x+3.1,y+.46,u,3.57,.92,1.22,color,'timber');b(x+3.1,y+.944,u,3.7,.064,1.26,ivory,'stone');
       b(x+3.1,y+1.225,u,3.68,.5,1.24,0xbfdedc,'glass');
       for(let j=0;j<6;j++){
         const xx=x+1.72+j*.54;
         r(xx,y+1.012,u,.4,.067,.67,ink);
         for(const k of [-1,1]){
           const v=u+k*.153;
           if(scent){r(xx,y+1.16,v,.144,.222,.134,0xb97436);p(xx,y+1.306,v,.092,.075,.09,ink)}
           else {o(xx,y+1.126,v,.175,.146,.163,ivory);p(xx,y+1.188,v,.106,.04,.106,brass,'metal')}
         }
       }
       block(x+3.1,y,u,3.71,1.27,1.53)
     }
     for(const a of [1.4,4.5]){
       p(x+a,y+3.86,u,.022,1.404,.022,steel,'metal');o(x+a,y+3.153,u,.525,.493,.525,ivory,'lit')
     }
   }
   stops.set(name,{position:V(x-4.58,y,z),yaw:PI/2})
 }
 // Interior decks and waterfront terraces.
 for(let k=0;k<3;k++){
   const y=-5*k;
   for(const [x,w] of [[6.25,12.5],[26.75,14.5]]){
     if(k<2&&x===6.25){
       const center=k===0?19:-19;
       b(4.19,y-.16,0,8.38,.32,120,0xe5d7c5,'floor');
       b(11.695,y-.16,0,1.61,.32,120,0xe5d7c5,'floor');
       for(const [a,c] of [[-60,center-5],[center+5,60]])b(9.635,y-.16,(a+c)/2,2.51,.32,c-a,0xe5d7c5,'stone')
     }else b(x,y-.16,0,w,.32,120,0xe5d7c5,'floor');
     b(x>16?20.08:11.97,y+.005,0,.106,.009,120,0x836045,'metal');
     if(k>0)for(const dx of [x-3.91,x+.36]){
       b(dx,y+4.613,0,.28,.112,120,0x725443,'metal');
       for(let i=-59;i<=59;i+=2.5)p(dx,y+4.49,i,.172,.146,.172,ivory,'lit')
     }
   }
   if(k===0){
     b(-6.25,-.167,0,12.5,.333,120,0xb3aaa0,'floor');
     balustrade(-12.4,0,0,120);
     for(let i=-55;i<=55;i+=10){
       p(-10,2.1,i,.078,4.2,.078,steel,'metal');p(-10,4.2,i,.4,.21,.4,ivory,'lit');
       p(-8.4,.38,i,1.32,.76,1.32,0xb6aaa1,'stone');p(-8.4,1.9,i,.271,3.1,.27,wood,'timber');
       block(-8.4,0,i,1.44,1.44);shade(-8.4,0,i,4,3.81);
       for(let f=0;f<22;f++)o(-8.4+Math.sin(f*2.4)*1.03,3.7+.74*Math.cos(f*4),i+Math.cos(f*2.4),1.28,1.56,1.21,f%2?0x426731:0x60783d)
     }
     for(const s of [-1,1]){
       if(s<0)wall(3.48,0,-57.69,6.95,4.59,0xb59b7d,'timber');
       if(s>0)wall(3.48,0,s*51.24,6.95,17.5,0xb59b7d,'timber');
       if(s>0)b(-.08,2.17,s*51.24,.032,3.92,17.4,0x94afbb,'glass')
     }
     for(let j=-3;j<=3;j++)for(const u of [-2.22,2.22]){
       const v=j*9.7;
       p(3.33,4.51,v+u,.35,.075,.35,ivory,'lit')
     }
     for(let i=0;i<25;i++)b(.31+.26*i,4.636,0,.138,.138,6.96,0x945730,'timber');
     sign('T H E   S H O P P E S',-.21,4.01,0,6.52,.93);
     b(0,4.09,0,.36,1.34,7.04,ink);
     for(const s of [-1,1]){
       b(.012,1.68,s*2.77,.13,3.37,1.44,0xb1dbd7,'glass');block(0,0,s*2.77,.13,1.44);
       b(.004,1.68,s*2.048,.123,3.37,.087,brass,'metal')
     }
   }else{
     wall(.03,y,0,.12,120,0xac947b,'timber');
     for(let i=-55;i<=55;i+=10){
       b(1.073,y+2.11,i,1.98,4.23,8.97,0xad845d,'timber');
       b(2.097,y+2.12,i,.072,3.67,8.49,0x41505a,'glass');
       for(let j=-3;j<=3;j++)glow(2.136,y+3.957,i+j*1.19,.168,1.13);
       block(1,y,i,2.22,9.1)
     }
   }
   for(const z of [-54,-31,-11,10,31,54]){
     const x=20.58;
     p(x,y+.273,z,1.045,.507,1.045,0xa4856f,'stone');
     p(x,y+.546,z,1.057,.068,1.057,brass,'metal');
     for(let i=0;i<41;i++){
       const a=i*2.401,rx=.305+.197*Math.sin(i*3.13+.65),h=.35+.41*Math.cos(i*.43);
       o(x+rx*Math.cos(a),y+.806+h*.42,z+rx*Math.sin(a),.171,.246+Math.abs(h),.14,i%2?0x36561b:0x567740,'silk',-a,.82)
     }
     shade(x,y,z,2.92,2.99);block(x,y,z,1.136,1.13,1.41)
   }
   for(const s of [-1,1]){
     wall(17,y,60*s,34,.12,0xa5764e,'timber');
     for(let i=-50;i<=50;i+=10){
       const x=16+9.92*s;
       if(!i&&s<0)continue;
       p(x,y+2.4,i,.458,4.89,.458,ivory,'stone');p(x,y+.265,i,.49,.53,.49,brass,'metal');
       block(x,y,i,.51,.51);shade(x,y,i,2.71,2.63)
     }
     const side=16+s*3.5;
     {
       for(const [a,e] of [[-60,-39.45],[-34.55,34.55],[39.45,60]])balustrade(side,y,(a+e)/2,e-a)
     }
     b(side,y-.154,0,.123,.331,120,ivory,'stone');
     glow(side-.068*s,y-.144,0,.024,120)
   }
   for(const z of [-37,37]){
     b(16,y-.168,z,7,.336,4.9,0xd8be9e,'stone');
     for(const s of [-1,1])balustrade(16,y,z+2.4*s,7,true)
   }
 }
 sites.forEach(furniture);
 // Two escalator flights occupy the west gallery. The visitor may walk
 // either way. Keep both landings flush with the finished floors.
 for(const stair of stairs){
   const {z,y,dir}=stair;
   for(let i=0;i<30;i++){
     const t=i/30;
     b(9.64,y-t*5-.105,z+dir*(i+.5)/3,2.42,.21,.338,steel,'metal');
     b(9.64,y-t*5+.001,z+dir*(i+.91)/3,2.4,.023,.018,brass,'metal')
   }
   for(const s of [-1,1]){
     for(const [h,w,c] of [[.45,1,0x94aeb4],[1,.093,ink],[-.28,.44,ivory]])
       b(9.64+s*1.217,y-2.5+h,z+dir*5,.131,w,11.2,c,h===.45?'glass':'silk',0,0,dir*Math.atan(.5));
     block(9.64+s*1.217,y-5,z+dir*5,.145,10,6.4)
   }
   sign('↓  '+(y===0?'B1  ·  GALLERIA':'B2  ·  CANAL'),9.64,y+2.91,z,2.38,.48,dir===1?PI:0)
 }
 // A double barrel vault, slatted soffits and white exposed ribs.
 for(const s of [-1,1]){
   for(let j=0;j<=18;j++){
     const a=(j/18-.5)*2.56;
     const x=16.5+s*8.5+Math.sin(a)*8.83,h=5.22+Math.cos(a)*5.14;
     const tilt=-Math.atan(.582*Math.tan(a));
     for(let i=-60;i<=60;i+=6)b(x,h,i,1.49,.20,.22,ivory,'silk',0,tilt);
     b(x,h+.133,0,1.42,.084,120,j<6||j>12?0xbb9163:0xa7cedf,j<6||j>12?'timber':'glass',0,tilt);
     b(x,h-.057,0,.063,.125,120,ivory);
   }
 }
 for(let i=-60;i<=60;i+=6){
   for(const x of [0,16.5,33])p(x,5.76,i,.22,2.23,.22,ivory);
   b(16.5,6.865,i,33,.144,.174,ivory)
 }
 for(const s of [-1,1]){
   b(16.5,7.161,s*60,33,5.666,.101,0xbaccca,'glass');
   b(16.5,5.73,s*60,33,.176,.31,steel);
   for(let j=0;j<34;j+=2)b(j,7.161,s*60,.084,5.666,.121,ivory)
 }
 for(let j=0;j<64;j++){
   const angle=(j+.5)*2*PI/64;
   const x=Math.cos(angle),z=Math.sin(angle);
   b(16+x*3.37,.11,z*3.37,.15,.19,.34,steel,'metal',-angle);
   b(16+x*1.96,-.25,z*1.96,2.881,.055,.251,0x82b5be,'glass',-angle,.22);
   if(j%4===0)b(16+x*1.96,-.27,z*1.96,2.876,.08,.082,steel,'metal',-angle,.22)
 }
 for(let i=0;i<18;i++){
   const u=i/17,z=11+u*5.42,w=.24+1.337*Math.pow(Math.sin(u*PI),.52);
   b(16,-10.13,z,w,.35,.34,0x763721,'timber');
   b(16,-9.92,z,w*.94,.11,.339,i%5===1?0xb58156:0x552214,'timber');
   for(const s of [-1,1])b(16+s*w*.493,-9.846,z,.092,.149,.349,0xb44729)
 }
 b(16,-10.85,0,7.32,.2,120,0x2b636b);
 const ripple=canal(group);
 finish();
 function entrance(where='gallery'){
   if(stops.has(where))return stops.get(where);
   return ({
     gallery:{position:V(-7.56,0,0),yaw:PI/2},waterfront:{position:V(-6.68,0,17),yaw:2.88},
     arcade:{position:V(22.52,0,30),yaw:.26},galleria:{position:V(22.46,-5,29),yaw:.26},
     canal:{position:V(10.71,-10,8.34),yaw:2.61},
     landing:{position:V(8.64,0,1),yaw:1.65}
   })[where]||{position:V(9.44,0,6),yaw:.02}
 }
 function onRamp(q){
   for(const s of stairs){
     const u=(q.z-s.z)*s.dir;
     if(u>=0&&u<=10&&Math.abs(q.x-9.64)<1.15&&Math.abs(s.y-u*.5-q.y)<.42)return s.y-.5*u
   }
   return null
 }
 function ok(q,eye=false){
   const k=T.MathUtils.clamp(Math.round(-q.y/5),0,2);
   if(q.x<(k?.36:-12.12)||q.x>33.59||Math.abs(q.z)>59.56)return false;
   if(q.x>12.46&&q.x<19.54&&Math.abs(Math.abs(q.z)-37)>2.15)return false;
   for(const s of stairs){
     const d=(q.z-s.z)*s.dir;
     if(Math.abs(q.x-9.64)<1.2&&d>1.5&&d<10&&q.y>s.y-.37)return false;
     if(Math.abs(q.x-9.64)<1.2&&d>0&&d<8.5&&Math.abs(q.y-s.y+5)<.37)return false
   }
   const r=eye?.083:.24;
   return !bounds.some(([l,h,a,b,lo,hi])=>q.x>l-r&&q.x<h+r&&q.z>a-r&&q.z<b+r&&q.y>lo-.15&&q.y<hi)
 }
 function move(a,c){
   const q=a.clone();
   const n=Math.ceil(a.distanceTo(c)/.125);
   for(let j=0;j<n;j++)for(const key of ['x','z']){
     const p=q.clone();p[key]+=(c[key]-a[key])/n;
     p.y=onRamp(p)??Math.round(q.y/5)*5;
     if(Math.abs(p.y-q.y)<.28&&ok(p))q.copy(p)
   }
   return q
 }
 function camera(a,c){
   const q=a.clone();
   for(let i=1;i<=36;i++){
     const p=a.clone().lerp(c,i/36);if(!ok(p,true))break;q.copy(p)
   }
   return q
 }
 function label(q){
   const site=sites.find(s=>Math.abs(q.y-s.y)<.23&&Math.abs(q.z-s.z)<(s.outside?6.45:4.96)&&q.x>=s.x-.44&&q.x<s.x+7);
   if(site)return site.name+' · '+site.id;
   if(onRamp(q)!==null)return 'The Shoppes · Escalator';
   return q.y<-7?'B2 · Canal level':q.y<-2?'B1 · Galleria':q.x<0?'Bayfront promenade':'L1 · The Shoppes'
 }
 return {group,move,camera,label,entrance,update(dt,q,n){night.value=n;ripple(dt);
   for(const [mesh,z] of nearby)mesh.visible=Math.abs(q.z-z)<39}}
}

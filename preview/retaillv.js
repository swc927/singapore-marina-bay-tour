import {passage} from './lvpassage.js';
export {lvPath} from './lvpassage.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Fit-out after the Island Maison opening photographs. See RETAILLV.md.
const V=(...v)=>new T.Vector3(...v),pi=Math.PI,half=pi/2;
const chalk=0xfff8e7,metal=0xb9b4aa,gold=0xd49d50,ivory=0xf4e3bf,
      wood=0x8d4d30,coffee=0x452a1f,black=0x221a18;
const upper=4.9,landing=-6,foot=3,stair=-3.5,run=foot-landing;
const height=z=>upper*T.MathUtils.clamp((foot-z)/run,0,1);

// Paint the local wood, woven checks, sun diffusers and branding without external requests.
function map(style){
 if(typeof document==='undefined')return null;
 const tile=document.createElement('canvas');
 const n=tile.width=style==='parquet'?1024:512;
 tile.height=style==='letters'?80:n;
 const ctx=tile.getContext('2d');
 let state=92;
 const rnd=()=>((state=Math.imul(state,16807)>>>0)/4294967296);
 ctx.fillStyle='white';ctx.fillRect(0,0,n,n);
 if(style==='letters'){
   ctx.fillStyle='#171515';ctx.fillRect(0,0,n,80);
   ctx.fillStyle='#fff7e9';ctx.font='500 51px Arial';ctx.textAlign='center';
   ctx.fillText('L O U I S   V U I T T O N',256,57,458)
 }else if(style==='fade'){
   const g=ctx.createRadialGradient(256,256,12,256,256,255);
   for(const [at,o] of [[0,1],[.36,.85],[.66,.38],[1,0]])g.addColorStop(at,'rgba(28,11,6,'+o+')');
   ctx.clearRect(0,0,n,n);ctx.fillStyle=g;ctx.fillRect(0,0,n,n)
 }else if(style==='shelf'){
   const light=ctx.createLinearGradient(0,0,0,n/4);
   light.addColorStop(0,'#a57c52');light.addColorStop(.15,'#ffc66e');
   light.addColorStop(.62,'#ffe7bb');light.addColorStop(1,'#ffdd99');
   for(let i=0;i<4;i++){
     ctx.save();ctx.translate(0,i*n/4);ctx.fillStyle=light;ctx.fillRect(0,0,n,n/4);
     for(let x of [86,255,424]){
       const bloom=ctx.createRadialGradient(x,39,2,x,39,85);
       bloom.addColorStop(0,'#fffeeabb');bloom.addColorStop(1,'#fff4dc00');
       ctx.fillStyle=bloom;ctx.fillRect(x-85,0,170,n/4)
     }ctx.restore()
   }
   const edge=ctx.createLinearGradient(0,0,n,0);
   edge.addColorStop(0,'#401703bb');edge.addColorStop(.12,'#40170311');
   edge.addColorStop(.88,'#40170311');edge.addColorStop(1,'#401703bb');
   ctx.fillStyle=edge;ctx.fillRect(0,0,n,n)
 }else if(style==='check'){
   ctx.fillStyle='#956a43';
   for(let r=0;r<12;r++)for(let c=0;c<8;c++){
     if((r+c)%2)ctx.fillRect(c*64,r*n/12,64,43)
   }
   ctx.fillStyle='#371e0e55';
   for(let i=0;i<512;i+=4){ctx.fillRect(i,0,1,n);ctx.fillRect(0,i,n,1)}
 }else if(style==='parquet'||style==='veneer'){
   const count=style==='parquet'?64:9,d=n/count,w=n/(style==='parquet'?7:1);
   for(let i=0;i<count;i++){
     const phase=rnd()*w;
     for(let x=-phase;x<n;x+=w){
       const y=i*d;
       ctx.fillStyle='rgba(72,24,6,'+(rnd()*.36)+')';
       ctx.fillRect(x,y,w,d);
       ctx.fillStyle='#4a230f4f';ctx.fillRect(x,y,w,.7);ctx.fillRect(x,y,.6,d);
       for(let j=0;j<55;j++){
         ctx.fillStyle=j%2?'#fff5d426':'#6c40271a';
         ctx.fillRect(x+rnd()*w*.55,y+d*rnd(),w*rnd()*.45,.75)
       }
     }
   }
 }else{
   for(let i=0;i<n;i+=4){ctx.fillStyle='#4d46291a';ctx.fillRect(i,0,1,n);ctx.fillRect(0,i,n,1)}
 }
 const t=new T.CanvasTexture(tile);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 return t
}

export function createRetailLV({connected=false}={}){
 const group=new T.Group(),night={value:0},panes=[],solids=[],batches=new Map();
 group.name='Island Maison · bridge, leather goods and travel mezzanine';
 const shapes={
   box:new T.BoxGeometry(),soft:new RoundedBoxGeometry(1,1,1,1,.12),
   bar:new T.CylinderGeometry(.5,.5,1,10),
   stool:new T.CylinderGeometry(.5,.5,1,28),
   strap:new T.TorusGeometry(.47,.03,4,11,pi),spot:new T.PlaneGeometry()
 };
 const finishes={};
 function finish(kind){
   if(finishes[kind])return finishes[kind];
   const gloss=kind==='alloy',glass=kind==='glass',textile=kind==='sail';
   const surface=['parquet','veneer','check','shelf','letters','fade','sail'].includes(kind)?map(kind):null;
   let m;
   if(kind==='fade'||kind==='shelf'||kind==='lamp'||kind==='letters'){
     m=new T.MeshBasicMaterial({map:surface,transparent:kind==='fade',opacity:kind==='fade' ? .68 : 1,
        depthWrite:kind!=='fade',toneMapped:false});
   }else{
     m=new T.MeshStandardMaterial({metalness:gloss ? .65 : glass ? .48 : .03,
       roughness:gloss ? .22 : glass ? .09 : kind==='parquet' ? .31 : .52,
       transparent:glass||textile,opacity:glass ? .105 : textile ? .88 : 1,depthWrite:!(glass||textile),
       map:surface,side:textile||glass?T.DoubleSide:T.FrontSide});
     m.forceSinglePass=true;
     // Broad, warm reflected light from the luminous shelves and textile ceiling.
     // Retain reflections from the moving bay and avoid sun bleaching under glass.
     m.onBeforeCompile=s=>{
       s.uniforms.lvNight=night;
       s.fragmentShader='uniform float lvNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 bounce = diffuseColor.rgb * vec3(1.,.832,.647);
         float facing=abs(dot(normalize(vViewPosition),normal));
         float fresnel=pow(max(0.,1.-facing),3.);
         outgoingLight = outgoingLight*.59 + bounce*(.24+lvNight*.21)*(.71+.44*facing);
         outgoingLight += vec3(.28,.22,.14)*fresnel*(.32+.17*lvNight);
         ${kind==='parquet'?`
         vec2 local=(vMapUv-.5)*vec2(28.,-34.);
         float stripe=max(cos(local.x*2.23+local.y*.97)*.5+.46,0.);
         float pool=pow(max(0.,cos(local.y*.97)*.5+.5),6.)*pow(max(0.,cos(local.x*.82)*.5+.5),3.);
         float weak=1.-smoothstep(3.,10.,-local.y);
         outgoingLight*=.60+(.33*stripe*stripe*stripe*(1.-lvNight)+.19)*weak;
         outgoingLight+=vec3(1.,.59,.28)*.34*pool;
         outgoingLight+=vec3(1.,.83,.69)*fresnel*pow(stripe,5.)*.16*(1.-lvNight);
         ` : ''}
         #include <opaque_fragment>
       `)
     };
     m.customProgramCacheKey=()=>kind==='parquet'?'maison-floor-v2':'maison-light-v2';
   }
   m.name='Maison · '+kind;
   return finishes[kind]=m
 }
 let base=new T.Matrix4();
 const rot=new T.Euler(),q=new T.Quaternion();
 function at(x,y,z,r,fn){
   const prev=base;
   base=prev.clone().multiply(new T.Matrix4().makeRotationY(r).setPosition(x,y,z));fn();base=prev
 }
 function object(form,x,y,z,w,h,d,color,kind='stone',rx=0,ry=0,rz=0){
   if(form==='soft'&&(h<.135||w<.125))form='box';
   const key=form+' '+kind;
   if(!batches.has(key))batches.set(key,{form,kind,items:[]});
   const m=new T.Matrix4().compose(V(x,y,z),q.setFromEuler(rot.set(rx,ry,rz)),V(w,h,d)).premultiply(base);
   batches.get(key).items.push([m,color])
 }
 const b=(...a)=>object('box',...a),soft=(...a)=>object('soft',...a),bar=(...a)=>object('bar',...a);
 const shade=(x,y,z,w,d)=>object('spot',x,y+.005,z,w,d,1,0xffffff,'fade',-half);
 const glass=(x,y,z,w,h,d,...r)=>b(x,y,z,w,h,d,0x95c7d1,'glass',...r);
 function block(x,z,w,d,y=0,h=2.85){
   const a=V(x-w/2,y,z-d/2).applyMatrix4(base),c=V(x+w/2,y+h,z+d/2).applyMatrix4(base);
   solids.push([Math.min(a.x,c.x),Math.max(a.x,c.x),Math.min(a.z,c.z),Math.max(a.z,c.z),a.y,c.y])
 }
 function rail(a,v,r,c=metal,k='alloy'){
   const dir=v.clone().sub(a),mid=v.clone().lerp(a,.5);
   const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize()));
   bar(mid.x,mid.y,mid.z,r,a.distanceTo(v),r,c,k,e.x,e.y,e.z)
 }

 // Boardwalk and sliding glass leaves beneath the black entrance blade.
 b(0,-.14,23,5.2,.28,12,0xb89272,'parquet');
 for(let i=0;i<75;i++)b(0,.001,17+i*.16,5.19,.002,.007,coffee);
 for(const s of [-1,1]){
   const x=2.45*s;
   for(let j=0;j<=10;j++){
     bar(x,.55,17+j*1.2,.046,1.1,.046,metal,'alloy');
     if(j<10)glass(x,.54,17.6+j*1.2,.025,.92,1.17)
   }
   b(x,1.11,23,.095,.08,12,wood,'veneer');
   b(s*1.86,1.7,17,.25,3.4,.72,black,'alloy');
   const leaf=new T.Group();
   for(const [x,y,w,h,m,col] of [[0,1.53,1.78,3.06,'glass',0xc4d9df],[s*.88,1.53,.03,3.06,'alloy',metal],
     [-s*.85,1.53,.035,3.06,'alloy',metal],[-s*.69,1.22,.055,.83,'alloy',metal],[0,.055,1.76,.11,'alloy',metal]]){
     const part=new T.Mesh(shapes.box,finish(m).clone());part.material.color.setHex(col);
     part.position.set(x,y,h===.83?.053:0);part.scale.set(w,h,.06);leaf.add(part)
   }
   group.add(leaf);leaf.position.set(s*.89,0,17.09);panes.push([leaf,s])
 }
 b(0,3.35,17,4.22,.71,1.08,black,'alloy');
 b(0,3.37,17.549,3.86,.60,.012,0xffffff,'letters');
 b(0,2.988,17.4,3.57,.016,.032,chalk,'lamp');
 b(0,.006,16.06,3.55,.012,1.78,coffee);
 const tunnel=connected?passage({at,b,soft,bar,glass,rail,block,shade,group,solid}):null;
 if(!connected){
   b(0,-.28,0,28,.56,34,0xbb6d42,'parquet');
   b(0,-3.43,0,27.9,6.21,33.9,0x584f49,'alloy')
 }
 // Splayed walls, interrupted bands of suspended shade cloth and inset mullions.
 for(const s of [-1,1]){
   at(14*s,0,0,s*half,()=>{
     const tilt=s>0?-.18:.18;
     const outward=y=>Math.tan(tilt)*y;
     for(let i=0;i<12;i++){
       const x=-17+(i+.5)*34/12;
       for(let j=0;j<5;j++){
         const y=1.52+j*3.04;
         glass(x,y,outward(y),2.824,3.20,.032,tilt);
         if(j>0&&!(j===1&&i%4===2))b(x,y,outward(y)-.3,2.68,2.99,.026,chalk,'sail',tilt);
         b(x,y+1.52,outward(y+1.52),2.84,.087,.115,metal,'alloy');
         b(x-1.411,y,outward(y),.085,3.22,.14,metal,'alloy',tilt)
       }
     }
   });
   // Far face of the tall pavilion spans the bay behind the mezzanine.
   at(0,0,s*17,s>0?0:pi,()=>{
     for(let i=-6;i<=6;i++){
       const x=i*2.55+.005;
       for(let j=0;j<5;j++){
         const y=1.52+j*3.04;
         if(!(s>0&&j===0&&!i)){
           glass(x,y,0,2.54,3.03,.026);
           if(j>2||j===2&&i%3===1)b(x,y,-.34,2.37,2.86,.03,chalk,'sail')
         }
         b(x,y+1.52,0,2.56,.072,.122,metal,'alloy');
         if(!(s>0&&j===0&&(!i||i===1)))b(x-1.27,y,0,.082,3.06,.135,metal,'alloy')
       }
     }
   })
 }
 for(let i=-9;i<10;i++){
   const x=1.84*i;
   for(let k=-2;k<3;k++)b(x,11.91-.136*x,k*6.8,1.787,.046,6.72,chalk,'sail',0,0,-.136);
   b(x+.92,12.04-.136*x,0,.074,.2,34,metal,'alloy');
   for(let j=-4;j<=4;j++)bar(x+.92,11.82-.136*x,j*3.7,.083,.05,.083,chalk,'lamp')
 }

 // Teak stair, shallow landing, stepped stringers and stainless balustrades.
 b(0,upper-.20,-11.5,25,.4,11,0xbe794c,'parquet');
 b(0,upper-.42,-11.5,25,.05,11,ivory);
 const rise=upper/30;
 for(let i=0;i<30;i++){
   const z=foot-(i+.5)*run/30,y=(i+.5)*rise;
   b(stair,y-.13,z,3.1,.26,.301,0xa1502b,'veneer');
   b(stair,y,z+.124,3.12,.022,.058,metal,'alloy')
 }
 for(const s of [-1,1]){
   for(let j=0;j<=8;j++)bar(12.42*s,upper+.54,-6-1.36*j,.04,1.08,.04,metal,'alloy');
   for(let j=1;j<=7;j++)b(12.42*s,upper+j*.15,-11.47,j===7?.087:.022,j===7?.08:.019,10.94,j===7?wood:metal,'alloy');
   const x=stair+1.52*s;
   for(let j=0;j<=6;j++)bar(x,height(foot-j*1.5)+.47,foot-j*1.5,.055,1.21,.055,metal,'alloy');
   for(const r of [-.21,-.12,.16,.32,.48,.64,.80,1.06]){
     rail(V(x,r,foot),V(x,upper+r,landing),r<0?.135:r>1?.09:.023,r>1?wood:metal)
   }
   const l=s<0?-12.42:x,h=s<0?x:12.42;
   for(let j=0;j<=Math.ceil((h-l)/1.36);j++)bar(l+j*(h-l)/Math.ceil((h-l)/1.36),upper+.54,landing,.04,1.08,.04,metal,'alloy');
   for(let j=1;j<=7;j++)b((l+h)/2,upper+j*.15,landing,h-l,j===7?.08:.019,j===7?.087:.022,j===7?wood:metal,'alloy')
 }
 for(let i=-2;i<=2;i++){
   const x=5.27*i;
   b(x,upper/2,-13,.67,upper,.72,ivory,'veneer');block(x,-13,.67,.72,0,upper)
 }

 // Leather silhouettes with rolled handles, brass keepers, gussets and saddle seams.
 const colors=[0x482719,0xc48952,0x86202a,0x16363f,0x272128,0xaf6756,0x49302b,0xe4c990,0x55382b,0x9f441b];
 function bag(x,y,z,n,scale=1){
   const printed=n%4===0,c=printed?0x966541:colors[n%colors.length],
         trim=printed?0xb87d4a:n%2?coffee:c,
         w=(.379+.044*(n%3))*scale,h=(.262+.036*(n%2))*scale,d=.177*scale;
   shade(x,y,z,w*1.78,d*2.22);
   if(n%5===2){
     soft(x,y+h*.41,z,w,h*.8,d,c);
     soft(x,y+h*.64,z,w*1.014,h*.44,d*1.07,trim,'veneer');
     for(const sign of [-1,1]){
       soft(x,y+h*.51,z+sign*d*.54,.074,.044,.012,gold,'alloy');
       object('strap',x,y+h*.79,z+sign*d*.37,w*.9,h*.854,w*.56,gold,'alloy');
     }
     return
   }
   soft(x,y+h/2,z,w,h,d,c,printed?'check':'stone');
   soft(x,y+h*.94,z,w*.94,h*.12,d*.9,trim,'veneer');
   soft(x,y+h*.992,z,w*.78,h*.034,d*.19,black);
   for(const s of [-1,1]){
     const edge=z+s*d*.485;
     object('strap',x,y+h,edge,w*.57,h*.94,w*.52,trim);
     for(const side of [-1,1]){
       const k=x+side*w*.268;
       soft(k,y+h*.77,edge,w*.072,h*.41,.017,trim);
       soft(k,y+h*.93,edge,w*.088,h*.102,.022,gold,'alloy');
       if(s===1)bar(k,y+h*.661,edge+.013,.012,.015,.012,gold,'alloy',half)
     }
     b(x,y+h*.60,edge,w*.15,h*.074,.011,gold,'alloy');
     b(x,y+h*.10,edge,w*.8,.003,.006,0xddae71)
   }
   if(n%3===1){
     soft(x+.08*scale,y+h*.55,z+.109*scale,.063*scale,.094*scale,.012,0xc8995d,'veneer',0,0,-.21);
     b(x+.08*scale,y+h*.774,z+.107*scale,.008,.102*scale,.014,gold,'alloy',0,0,-.21)
   }
 }
 function trunk(x,y,z,n,scale=1){
   const w=.8*scale,d=.427*scale,h=.453*scale;
   shade(x,y,z,w*1.7,d*2.25);
   soft(x,y+h/2,z,w,h,d,n%2?0x7e4a27:0x6f4221,'check');
   for(const s of [-1,1]){
     for(const f of [-1,1]){
       soft(x+s*w*.483,y+h*.5,z+f*d*.481,.045,h,.044,coffee);
       for(const t of [-1,1])soft(x+s*w*.483,y+h*(.5+t*.44),z+f*d*.481,.072,.072,.063,gold,'alloy');
     }
     b(x+s*w*.31,y+h/2,z,.056,h+.008,d+.008,wood);
     soft(x+s*w*.31,y+h*.7,z+d*.51,.067,.083,.023,gold,'alloy')
   }
   b(x,y+h*.755,z,w+.006,.017,d+.017,coffee);
   b(x,y+h*.524,z+d*.55,w*.23,.034,.042,wood);
   soft(x,y+h*.73,z+d*.52,.081,.083,.027,gold,'alloy')
 }
 function wall(length,style){
   const w=length*2.38;
   shade(0,0,0,w*1.53,2.41);block(0,0,w,.81,0,3.05);
   b(0,1.54,-.07,w,3.08,.58,style==='travel'?coffee:0xb57a4f,'veneer');
   b(0,.304,.041,w,.61,.77,wood,'veneer');
   b(0,.089,.076,w-.12,.053,.787,coffee);
   for(let i=0;i<length;i++){
     const x=(i+.5)*2.38-w/2;
     b(x,1.788,.121,2.30,2.31,.216,0xffffff,'shelf');
     b(x-1.164,1.83,.084,.082,2.32,.714,ivory,'veneer');
     for(let j=0;j<4;j++){
       const y=.661+j*.57;
       b(x,y,.169,2.32,.039,.613,style==='travel'?wood:ivory,'veneer');
       b(x,y+.493,.408,2.20,.018,.053,0xffefc3,'lamp');
       if(style==='coats'&&i%2===0&&j>0)continue;
       if(style==='travel'){
         for(const r of [-1,1])trunk(x+r*.52,y+.023,.344,i+j,.83)
       }else if(style==='coats'&&i%2===0){
         b(x,2.55,.37,2.262,.031,.031,gold,'alloy');
         for(let a=-1;a<=1;a++){
           const t=x+a*.66,c=colors[(a+3*i+6)%10];
           rail(V(t-.206,2.292,.394),V(t,2.42,.394),.025,gold);
           rail(V(t+.206,2.292,.394),V(t,2.42,.394),.025,gold);
           bar(t,2.469,.394,.014,.15,.014,gold,'alloy');
           soft(t,1.781,.38,.428,1.012,.175,c);
           for(const sign of [-1,1]){
             soft(t+sign*.221,1.892,.398,.136,.741,.157,c,'stone',0,0,.134*sign);
             b(t+sign*.083,2.126,.484,.049,.36,.036,coffee,'veneer',0,0,-sign*.38)
           }
           for(let k=0;k<4;k++)bar(t,1.97-k*.113,.48,.022,.012,.022,gold,'alloy',half);
           soft(t,.774,.344,.184,.165,.302,black)
         }
       }else{
         for(let a=-1;a<=1;a++)bag(x+a*.681,y+.021,.357,23*i+3*j+a+9,.88)
       }
     }
     b(x,2.948,.07,2.38,.31,.77,style==='travel'?wood:ivory,'veneer');
     for(const sign of [-1,1])bar(x+sign*.61,2.777,.29,.091,.025,.091,chalk,'lamp')
   }
 }
 function showcase(n){
   const tall=n%2===1,h=tall?1.01:.719,w=2.5;
   shade(0,.016,0,w*2.17,3.8);shade(0,.019,0,w*1.50,2.25);
   block(0,0,w,1.01,0,h+.58);
   b(0,.084,0,w-.19,.165,.82,coffee,'veneer');
   b(0,h*.51,0,w-.093,h-.136,.919,tall?0x925135:ivory,'veneer');
   b(0,h*.493,0,w-.049,.017,.935,gold,'alloy');
   b(0,h-.042,0,w,.071,1.01,gold,'alloy');
   b(0,h-.009,0,w-.013,.026,.991,chalk,'lamp');
   glass(0,h+.55,0,w,.019,1.011);
   for(const s of [-1,1]){
     glass(s*(w/2-.014),h+.27,0,.011,.54,1);
     glass(0,h+.27,s*.497,w-.03,.54,.009);
     for(const t of [-1,1]){
       b(s*(w/2-.017),h+.27,t*.488,.013,.566,.013,gold,'alloy')
     }
     b(0,h+.55,s*.498,w,.014,.018,metal,'alloy')
   }
   for(let k=-1;k<=1;k++){
     at(k*.77,h+.006,0,-k*.43,()=>{
       bag(0,0,0,n*7+k,1.13);
       b(.191,.021,.222,.131,.032,.064,ivory);
       b(.191,.032,.257,.084,.006,.002,coffee)
     })
   }
 }
 for(const s of [-1,1]){
   at(11.81*s,0,7,-half*s,()=>wall(5,'bags'));
   at(11.81*s,0,-7.18,-half*s,()=>wall(5,'coats'));
   at(3.903*s,0,10.08,0,()=>showcase(s+4));
   if(!connected||s<0)at(7.67*s,0,6.59,-s*half,()=>showcase(s+6));
   if(!connected||s<0)at(5.61*s,0,5.06,0,()=>showcase(s+3));
   if(!connected||s<0)at(7.99*s,0,-3.15,-s*half,()=>showcase(s+9));
   at(4.38*s,0,-10.69,0,()=>showcase(s+5));
   at(6.66*s,upper,-15.2,0,()=>wall(3,'travel'));
   at(5.7*s,upper,-11.47,0,()=>{
     shade(0,0,0,4,2.6);
     block(0,0,2.9,1,0,1.58);
     b(0,.31,0,2.9,.62,1,wood,'veneer');
     b(0,.619,0,2.934,.063,1.031,gold,'alloy');
     trunk(-.75,.66,0,1,1.45);trunk(-.75,1.319,0,2,1.13);trunk(.72,.66,0,4,1.56)
   });
   // Pendant lights over the counters and inlaid borders in the carpet.
   for(const z of [-10.69,10.08]){
     const x=s*4.22;
     for(const t of [-1,1])bar(x+t*.98,7.5,z,.012,9,.012,metal,'alloy');
     b(x,3.226,z,2.94,.136,.628,ivory,'veneer');
     b(x,3.149,z,2.85,.022,.569,0xffedc0,'lamp')
   }
   // Light grazing the floating cabinets softens near their base.
   for(let k=0;k<5;k++){
     shade(s*11.8,.004,5.5*k-11,3,8);
     if(s===1)shade(5.27*(k-2),.001,-13,2.98,3.1)
   }
   if(!connected||s<0)b(5.76*s,.008,8.17,7.51,.011,8.8,0x815436,'veneer');
   if(!connected||s<0)for(const r of [-1,1])b(5.76*s,.014,8.17+r*4.21,7.38,.004,.045,ivory)
 }
 // Glass-topped counter, warm upholstery and leather stools facing the staircase.
 at(4.55,0,-.21,-half,()=>{
   block(0,0,6.81,1.14,0,1.19);shade(0,0,0,10.42,2.83);
   b(0,.433,0,6.76,.866,1.14,wood,'veneer');
   b(0,.794,0,6.78,.103,1.18,coffee,'veneer');
   glass(0,1.107,0,6.81,.036,1.197);
   b(0,.891,0,6.72,.049,1.108,ivory,'lamp');
   for(let i=-3;i<=3;i++){
     b(i,.998,0,.015,.229,1.133,0xe6d5ae,'glass');
     soft(i-.18,.952,0,.257,.068,.152,colors[i+5],'check');
     if(i===-3||i===3)continue;
     block(i,1.21,.5,.50,0,.63);shade(i,0,1.21,.97,.97);
     object('stool',i,.288,1.21,.439,.563,.439,ivory);
     object('stool',i,.565,1.21,.45,.085,.45,chalk);
     object('stool',i,.042,1.21,.445,.067,.445,gold,'alloy')
   }
 });
 // Rotating the stock around a fixed viewing drum echoes the cylindrical
 // display seen across the atrium. Access remains clear along the main aisle.
 at(2.68,0,-6.836,0,()=>{
   block(0,0,1.51,1.51,0,2.79);shade(0,0,0,3.18,3.19);
   object('stool',0,.367,0,1.66,.742,1.66,wood,'veneer');
   object('stool',0,2.649,0,1.66,.32,1.66,wood,'veneer');
   object('stool',0,1.59,0,1.08,1.87,1.08,ivory,'lamp');
   object('stool',0,1.59,0,1.627,1.87,1.627,0xe4fbff,'glass');
   for(let k=0;k<=6;k++){
     object('stool',0,.729+.294*k,0,1.632,.025,1.632,gold,'alloy');
     for(let j=0;j<12&&k<6;j++)at(0,0,0,j*pi/6,()=>{
       soft(0,.841+.294*k,.673,.253,.145,.16,colors[(k+j)%10],j%4?'stone':'check');
       b(0,.863+.294*k,.757,.051,.016,.01,gold,'alloy')
     })
   }
 });
 // Downlights beneath the mezzanine and shaded floor beneath the stair.
 for(let x=-11.5;x<=11.5;x+=2.87)for(let z=-16;z<-6;z+=2.61){
   bar(x,upper-.484,z,.23,.053,.23,metal,'alloy');
   bar(x,upper-.512,z,.18,.02,.18,chalk,'lamp')
 }
 for(let j=0;j<=4;j++)shade(stair,.003,foot-1.93*j,4.83,5.43);
 // The suspended rope work is represented by a loose rigging study.
 for(let i=0;i<7;i++){
   const knots=[V(-7,7.45,1),V(-2,6.71+Math.sin(i)*.14,1.84),V(2,7.7,1.72),
      V(5,7.3,1),V(3,6.91,.12),V(-3,7.72,.91),V(-7,7.45,1)];
   for(let j=0;j<6;j++){
     const d=V(0,.109*Math.sin(4*i+j),.064*i);
     rail(knots[j].add(d),knots[j+1].clone().add(d),.044,0xe4bc80,'veneer')
   }
 }
 for(let i=-6;i<=4;i+=5)rail(V(i,6.98,1.37),V(i,11.96-.137*i,1.37),.011,metal);
 for(const {form,kind,items} of batches.values()){
   const mesh=new T.InstancedMesh(shapes[form],finish(kind),items.length),col=new T.Color();
   for(let i=0;i<items.length;i++){
     mesh.setMatrixAt(i,items[i][0]);mesh.setColorAt(i,col.setHex(items[i][1]))
   }
   mesh.name='Island Maison · '+kind+' '+form;
   mesh.receiveShadow=kind!=='lamp';mesh.renderOrder=kind==='glass'?3:kind==='sail'?2:kind==='fade'?1:0;
   group.add(mesh)
 }

 // Two walkable slabs share a single ramp surface on the stair. Guard the
 // upper edges in both directions, even if a visitor approaches diagonally.
 function inside(x,z,r){
   if(z>(connected?29.12:28.95-r)||z< -16.8+r||Math.abs(x)>13.1-r)return false;
   if(z>17-r&&Math.abs(x)>2.38-r)return false;
   if(Math.abs(z-17)<.447+r&&Math.abs(x)>1.69-r)return false;
   return true
 }
 function solid(x,y,z,r,h){
   for(const [a,b,c,d,e,f] of solids){
     if(y<f&&y+h>e&&x>a-r&&x<b+r&&z>c-r&&z<d+r)return true
   }
   return false
 }
 function step(p,x,z){
   if(tunnel?.handle(p,x,z))return;
   const r=.244;
   if(!inside(x,z,r))return;
   const gap=Math.abs(x-stair),aisle=gap<1.52-r;
   let y=0;
   if(p.y>=upper-.001&&p.z<=landing+.001){
     if(Math.abs(x)>12.17||z<-16.59||!aisle&&z>landing-r)return;
     y=height(z)
   }else if(p.y>0||aisle&&z<=foot&&z>landing){
     if(!aisle)return;
     y=height(z)
   }else if(z<foot+r&&z>landing-r&&gap<1.52+r&&!(aisle&&z>=foot))return;
   if(Math.abs(p.y-y)>.103||solid(x,y,z,r,1.74))return;
   p.set(x,y,z)
 }
 function move(a,b){
   const pt=a.clone(),n=Math.max(1,Math.ceil(a.distanceTo(b)/.075));
   const dx=(b.x-a.x)/n,dz=(b.z-a.z)/n;
   for(let i=0;i<n;i++){step(pt,pt.x+dx,pt.z);step(pt,pt.x,pt.z+dz)}
   return pt
 }
 function camera(a,b){
   const p=a.clone(),test=a.clone(),n=Math.ceil(a.distanceTo(b)/.09);
   for(let i=1;i<=n;i++){
     test.lerpVectors(a,b,i/n);
     const {x,y,z}=test;
     const below=tunnel?.cameraClear(x,y,z);
     if(below===false)break;
     if(below!==true&&(!inside(x,z,.101)||solid(x,y,z,.12,.11)||y<.14))break;
     if(z<=landing&&Math.abs(x)<12.5&&y>upper-.59&&y<upper+.12)break;
     if(Math.abs(x-stair)<1.65&&z>landing&&z<foot&&y<height(z)+.14)break;
     p.copy(test)
   }
   return p
 }
 return {
   group,spawn:V(0,0,21.8),yaw:pi,move,camera,
   update(dt,p,amount){
     night.value=amount;
     for(const [leaf,s] of panes){
       const open=Math.abs(p.z-17)<3.02&&Math.abs(p.x)<3.12;
       leaf.position.x=T.MathUtils.damp(leaf.position.x,s*(open?2.7:.89),9,dt)
     }
   },
   label(p){
     const lower=tunnel?.label(p);if(lower)return lower;
     if(p.y>=upper-.01)return 'Travel Room';
     if(p.y>.01)return 'Mezzanine stairs';
     if(p.z>17)return 'Island Maison bridge';
     return 'Leather goods'
   },
   nearExit:p=>p.y===0&&p.z>19
 }
}

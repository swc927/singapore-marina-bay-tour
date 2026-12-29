import * as T from 'three';
import {studio} from './suiteprops.js';

const gold=0xd0a15e,dark=0x32201c,oak=0x81523c,linen=0xfffbf4,ivory=0xf9eddc;
const wall=0xe8d6bd,stone=0xf9f3ed,teal=0x305f65,lacquer=0x27191a;
const V=T.Vector3;

export function createSuite(cache){
 const group=new T.Group(),night={value:0},art=studio(group,night,cache);
 group.name='Sands Premier · two furnished examples';
 const {box:b,post:p,orb:o,flush}=art.batch(),doors=[],bounds=[];
 function block(x,z,w,d,height=2.76){bounds.push([x-w/2,x+w/2,z-d/2,z+d/2,height])}
 function shadow(x,z,w,d,y=.005){b(x,y,z,w,.001,d,0xffffff,'shadow')}
 function divider(x,z,w,d,col=wall,finish='weave'){
   b(x,1.38,z,w,2.76,d,col,finish);
   b(x,.063,z,w+.019,.126,d+.019,dark,'wood');
   b(x,.13,z,w+.021,.008,d+.021,gold,'brass');
   block(x,z,w,d)
 }
 function light(x,z){p(x,2.692,z,.11,.018,.11,gold,'brass');p(x,2.68,z,.083,.013,.083,ivory,'light')}
 b(0,2.80,3.8,9.15,.08,12.6,ivory);
 b(0,-.05,-1.2,9,.1,2.4,0x9e7456,'carpet');
 for(const z of [-.27,-.33,-2.07,-2.13])b(0,.002,z,9,.003,.017,0xd4b483);
 divider(0,-2.44,9.10,.08,dark,'wood');
 for(let i=-4;i<=4;i++){
   b(i,1.40,-2.389,.932,2.37,.024,i%2?0x966441:0x82543a,'wood');
   b(i+.5,1.42,-2.387,.014,2.55,.026,gold,'brass');
   if(i%2===0){
     b(i,1.50,-2.355,.112,.72,.07,dark);
     b(i,1.5,-2.319,.07,.59,.066,ivory,'light',.018);
     light(i,-1.5)
   }
 }
 for(const x of [-4.54,4.54])divider(x,3.8,.08,12.4);
 divider(0,5,.08,10);
 block(0,10.05,9,.1);

 function entry(x,twin){
   const center=x+3.50;
   divider(x+1.445,0,2.89,.11,oak,'wood');divider(x+4.305,0,.39,.11,oak,'wood');
   b(center,2.52,0,1.22,.48,.11,oak,'wood');
   for(const s of [-1,1]){
     b(center+s*.583,1.15,0,.069,2.30,.185,dark,'wood');
     b(center+s*.548,1.15,-.089,.008,2.30,.018,gold,'brass')
   }
   b(center,2.29,0,1.21,.09,.189,dark,'wood');
   b(center,2.22,0,1.10,.038,.081,gold,'brass');
   b(center,.005,0,1.19,.01,.16,gold,'brass');
   // A pictogram instead of a fabricated hotel room number.
   const sign=center-.87;
   b(sign,1.42,-.085,.29,.215,.045,dark,'wood');
   for(const side of twin?[-1,1]:[0]){
     b(sign+side*.056,1.423,-.113,twin?.091:.166,.086,.02,gold,'brass');
     b(sign+side*.056,1.461,-.127,twin?.07:.133,.021,.012,ivory,'light')
   }
   p(sign-.32,1.55,-.18,.072,.53,.072,ivory,'light');
   const hinge=new T.Group();group.add(hinge);hinge.position.set(center-.544,0,0);
   const door=art.batch(hinge);
   door.box(.543,1.102,0,1.086,2.204,.075,0x60402f,'wood');
   for(const s of [-1,1]){
     door.box(.54,1.15,s*.041,.85,1.79,.009,oak,'wood');
     for(const dx of [.085,.999])door.box(dx,1.15,s*.047,.008,2.02,.009,gold,'brass');
     door.box(.959,1.12,s*.05,.08,.296,.026,dark);
     door.box(.959,1.04,s*.09,.056,.056,.119,gold,'brass');
     door.box(.897,1.04,s*.148,.165,.035,.032,gold,'brass');
     door.box(.54,1.62,s*.057,.022,.023,.018,gold,'brass')
   }
   door.flush();doors.push({center,hinge});
 }
 function bath(x){
   b(x+2.25,-.05,1.85,4.5,.10,3.7,stone,'marble');
   for(let i=1;i<6;i++)b(x+2.24,.0004,i*.61,4.44,.0008,.003,0xcab9ad);
   divider(x+2.805,.56,.09,1.12,stone,'marble');
   divider(x+2.805,3,.09,1.30,stone,'marble');
   b(x+2.805,2.55,1.74,.09,.42,1.26,stone,'marble');
   divider(x+1.41,3.625,2.82,.09,stone,'marble');
   b(x+.065,1.38,1.80,.043,2.76,3.56,stone,'marble');
   b(x+1.39,1.38,.073,2.72,2.76,.033,stone,'marble');
   for(const i of [0,1]){
     let cx=x+.73+1.20*i;
     b(cx,.50,.372,1.183,.58,.54,oak,'wood');
     b(cx,.51,.642,1.08,.022,.025,gold,'brass');
     b(cx,.819,.38,1.20,.086,.604,stone,'marble',.015);
     o(cx,.866,.42,.703,.056,.366,0xfbf8f3);
     o(cx,.884,.42,.55,.032,.287,0xada5a0);
     o(cx,.899,.42,.06,.006,.06,gold,'brass');
     p(cx,1.019,.205,.034,.32,.034,gold,'brass');b(cx,1.174,.31,.037,.038,.22,gold,'brass');
     p(cx,1.145,.41,.034,.077,.034,gold,'brass');
     b(cx,1.704,.111,1.072,1.399,.034,gold,'brass',.014);
     b(cx,1.704,.134,1.017,1.344,.017,0x8d9595);
     for(const s of [-1,1])p(cx+.452*s,1.71,.174,.035,1.14,.035,ivory,'light');
     for(let j=0;j<3;j++){
       const xx=cx+.325+.073*j;
       p(xx,.944,.252,.057,.167,.057,j===2?teal:0xc09e68);
       p(xx,1.043,.252,.033,.033,.033,dark)
     }
   }
   shadow(x+1.3,.476,3.24,.91);block(x+1.33,.38,2.44,.63,.91);
   // Tub with a recessed bowl, built from the rim inwards.
   const tx=x+.62,tz=1.73;
   b(tx,.136,tz,.94,.255,1.79,0xd7cfc4,'plain',.115);
   for(const s of [-1,1]){
     b(tx+.413*s,.36,tz,.126,.51,1.8,linen,'plain',.059);
     b(tx,.36,tz+.838*s,.885,.511,.129,linen,'plain',.059)
   }
   b(tx,.264,tz,.758,.042,1.61,0xe5dfd6,'plain',.02);
   p(tx,.29,tz-.63,.064,.009,.064,gold,'brass');block(tx,tz,.97,1.81,.66);
   shadow(tx,tz,1.97,2.91);
   b(x+.228,.81,tz,.32,.039,.04,gold,'brass');
   for(const s of [-1,1])b(x+.12,.81,tz+s*.155,.069,.057,.057,gold,'brass');
   b(x+1.45,.018,3.08,2.51,.036,.95,0xd6c6b8,'marble');
   b(x+.866,1.173,2.64,1.52,2.35,.018,0xc1dfdc,'glass');
   b(x+.866,2.354,2.64,1.52,.023,.028,gold,'brass');
   b(x+1.612,1.173,2.64,.023,2.35,.028,gold,'brass');block(x+.866,2.64,1.53,.033);
   p(x+1.24,2.52,3.13,.036,.41,.036,gold,'brass');p(x+1.24,2.31,3.13,.31,.045,.31,gold,'brass');
   for(let n=0;n<18;n++){
     const a=n*Math.PI/9;
     p(x+1.24+.117*Math.sin(a),2.287,3.13+.117*Math.cos(a),.01,.007,.01,dark)
   }
   b(x+1.802,.038,3.441,.86,.006,.068,dark);
   for(let i=0;i<13;i++)b(x+1.408+i*.065,.043,3.441,.046,.007,.064,gold,'brass');
   b(x+1.24,1.133,3.501,.34,.086,.153,gold,'brass');
   for(let i=0;i<3;i++)b(x+2.686,1.49-.142*i,3.07,.135,.122,.58,linen,'linen',.052);
   block(x+2.68,3.07,.145,.6);
   b(x+4.278,1.31,1.746,.363,2.62,3.13,dark,'wood');
   for(let i=0;i<4;i++){
     b(x+4.094,1.337,.61+i*.764,.051,2.485,.724,oak,'wood');
     b(x+4.037,1.194,.61+i*.764+(i%2?-.253:.253),.091,.38,.019,gold,'brass')
   }
   block(x+4.259,1.76,.475,3.15);
   light(x+1.39,1.54);light(x+1.86,3.1)
 }
 function bedroom(x,twin){
   const accent=twin?teal:0xaf5434;
   b(x+2.25,-.05,6.85,4.5,.1,6.3,twin?0xd0bda4:0xceb29a,'carpet');
   b(x+.085,1.335,6.03,.092,2.67,4.655,dark,'wood');
   for(let i=0;i<10;i++){
     const z=3.99+.454*i;
     b(x+.142,1.482,z,.077,2.186,.435,0xddc3a5,'screen');
     b(x+.188,1.468,z+.218,.021,2.212,.012,gold,'brass');
   }
   b(x+.164,2.594,6.05,.044,.016,4.565,ivory,'light');
   b(x+.192,.899,6.04,.15,1.13,4.515,0x986443,'linen',.063);
   b(x+.211,1.482,6.04,.161,.037,4.545,gold,'brass',.014);
   for(const z of twin?[5,7.078]:[6.04]){
     const w=twin?1.535:1.99;
     block(x+1.287,z,2.18,w,.74);shadow(x+1.308,z,3.32,w*1.66);
     b(x+1.298,.161,z,2.065,.316,w-.126,dark,'wood',.065);
     b(x+1.309,.295,z,2.139,.084,w+.03,0x96775d,'linen',.041);
     b(x+1.318,.454,z,2.155,.275,w+.044,ivory,'linen',.088);
     b(x+1.382,.559,z,2.12,.219,w+.096,linen,'linen',.106);
     b(x+1.096,.66,z,.306,.088,w+.062,0xf6efe2,'linen',.044);
     for(const s of [-1,1]){
       const zz=z+s*w*.227;
       b(x+.451,.867,zz,.246,.575,w*.438,linen,'linen',.117,0,.206);
       b(x+.656,.825,zz,.272,.439,w*.427,ivory,'linen',.131,0,.311);
       b(x+.82,.807,zz,.144,.309,.477,accent,'linen',.07,0,.351);
       b(x+.891,.813,zz,.027,.272,.048,gold,'brass',.012,0,.351)
     }
     b(x+2.02,.674,z,.385,.014,w+.067,accent,'linen',.006);
     for(const s of [-1,1])b(x+2.02,.54,z+s*(w/2+.045),.385,.263,.016,accent,'linen')
   }
   for(const z of twin?[6.04]:[4.634,7.446]){
     shadow(x+.521,z,1.2,.972);
     block(x+.54,z,.535,.51,1.46);
     p(x+.54,.286,z,.487,.546,.487,dark,'wood');
     for(const y of [.133,.461])p(x+.54,y,z,.495,.018,.495,gold,'brass');
     p(x+.54,.574,z,.526,.046,.526,stone,'marble');
     p(x+.54,.63,z,.16,.064,.16,gold,'brass');
     p(x+.54,.953,z,.029,.62,.029,gold,'brass');
     o(x+.54,.823,z,.151,.305,.151,0x856c5d);
     p(x+.54,1.247,z,.29,.386,.29,ivory,'light');
     for(const y of [1.052,1.44])p(x+.54,y,z,.304,.016,.304,gold,'brass');
     b(x+.666,.615,z+.102,.164,.03,.097,lacquer,'plain',.011);
     b(x+.675,.634,z+.102,.13,.007,.079,0x5a5050)
   }
   // Television, sound bar, writing console and lacquer armoire.
   b(x+4.407,1.522,6.062,.128,2.075,2.265,oak,'wood');
   b(x+4.274,1.507,6.062,.157,.963,1.68,dark);
   b(x+4.19,1.507,6.062,.012,.931,1.651,0x202528);
   b(x+4.172,.945,6.062,.071,.069,1.189,0x201f1e,'linen',.03);
   b(x+4.19,.733,6.062,.492,.097,2.241,oak,'wood',.043);
   for(const z of [5.041,7.074])b(x+4.209,.34,z,.388,.68,.057,gold,'brass');
   block(x+4.223,6.06,.51,2.262,2.03);
   shadow(x+4.285,6.044,1.403,3.2);
   b(x+4.118,1.124,4.205,.633,2.208,1.173,lacquer,'wood',.033);
   b(x+3.79,1.364,4.205,.035,1.715,1.098,0xffffff,'lacquer');
   for(const z of [3.652,4.758,4.205])b(x+3.767,1.272,z,.031,1.929,.019,gold,'brass');
   for(const z of [4.139,4.271])b(x+3.73,1.195,z,.047,.284,.025,gold,'brass');
   for(const y of [.285,.519,2.228])b(x+3.78,y,4.205,.089,.018,1.114,gold,'brass');
   block(x+4.13,4.198,.684,1.201,2.34);
   const cart=x+4.113;
   for(const y of [.143,.684])b(cart,y,7.763,.57,.049,.964,stone,'marble',.023);
   for(const xx of [cart-.24,cart+.24])for(const z of [7.357,8.173]){
     p(xx,.447,z,.025,.827,.025,gold,'brass');o(xx,.077,z,.09,.121,.121,lacquer)
   }
   for(let i=0;i<5;i++){
     const zz=7.473+i*.118,yy=.779+i*.009;
     p(cart,yy,zz,.099,(yy-.701)*2,.099,[0x341c17,teal,0x6d8338,0x844d1a,lacquer][i]);
     o(cart,yy*2-.704,zz,.097,.072,.097,0x4a3124);
     p(cart,yy*2-.655,zz,.035,.086,.035,lacquer);
     p(cart,yy*2-.604,zz,.04,.026,.04,gold,'brass');
     p(cart,yy,zz,.10,.069,.1,i%2?ivory:0xcea56e);
     p(cart,yy-.029,zz,.101,.004,.101,dark)
   }
   block(cart,7.76,.643,1.024,1.1);
   shadow(cart,7.76,1.139,1.51);
   for(const z of [7.5,7.711,7.922]){
     p(cart-.125,.18,z,.143,.019,.143,ivory);
     p(cart-.125,.238,z,.095,.106,.095,linen);p(cart-.125,.292,z,.08,.002,.08,0xb4a496);
     o(cart-.077,.247,z,.073,.062,.017,ivory);
     p(cart+.129,.243,z,.105,.152,.105,teal);p(cart+.129,.322,z,.108,.021,.108,gold,'brass')
   }
   b(x+4.158,.796,6.665,.288,.034,.411,0x342020,'wood',.014);
   b(x+4.158,.817,6.665,.242,.014,.338,ivory,'plain',.006);
   p(x+4.153,.853,5.333,.072,.151,.072,0x6f9895);p(x+4.153,.956,5.333,.038,.055,.038,gold,'brass');
   b(x+4.142,.795,5.655,.069,.029,.207,dark,'plain',.013);
   for(let i=0;i<6;i++)b(x+4.137,.81,5.58+i*.026,.026,.004,.008,i===0?accent:ivory);
   // Low settee, contrasting cushions, stone table and a vase of flowers.
   shadow(x+.739,8.96,1.79,2.642);block(x+.602,8.96,1.006,1.525,1.01);
   for(const sx of [-1,1])for(const sz of [-1,1]){
     const leg=x+.602+sx*.394,pos=8.955+sz*.603;
     p(leg,.119,pos,.079,.236,.079,dark,'wood');p(leg,.038,pos,.085,.062,.085,gold,'brass')
   }
   b(x+.61,.346,8.966,1.013,.316,1.531,0xe1c4ab,'linen',.154);
   b(x+.263,.697,8.97,.279,.655,1.55,0xd6b89c,'linen',.138);
   for(const s of [-1,1]){
     b(x+.624,.594,8.96+s*.691,.997,.415,.164,0xc8ad92,'linen',.081);
     b(x+.553,.763,8.96+s*.324,.236,.48,.438,s===1?accent:ivory,'linen',.117,0,.196)
   }
   const xx=x+1.898;
   shadow(xx,8.974,1.314,1.32);block(xx,8.97,.898,.89,1);
   p(xx,.036,8.97,.472,.054,.472,gold,'brass');p(xx,.26,8.97,.46,.488,.46,dark,'wood');p(xx,.501,8.97,.878,.026,.878,gold,'brass');
   p(xx,.537,8.97,.873,.056,.873,stone,'marble');
   o(xx,.683,8.97,.18,.23,.18,teal);p(xx,.788,8.97,.078,.137,.078,gold,'brass');
   for(let i=0;i<9;i++){
     let a=(i-4)*.077;
     p(xx-a*.106,.913,8.97,.007,.253,.007,0x537245,'plain',0,0,a);
     o(xx-a*.23,1.02+Math.cos(i*4)*.04,8.97+Math.sin(i)*.069,.084,.089,.084,i%2?0xeeae93:0xf1d8bd)
   }
   for(const s of [-1,1]){
     const side=x+2.25+s*2.15;
     b(side,2.61,6.78,.22,.18,5.96,ivory);
     b(side-s*.098,2.695,6.78,.068,.023,5.96,ivory,'light');
     for(let j=0;j<12;j++){
       p(side-s*.043*j,1.327,9.715+Math.cos(j*Math.PI)*.039,.071,2.634,.106,j%2?0x97775f:0xc3a589,'linen');
       p(side-s*(.45+.037*j),1.336,9.867+Math.cos(j*Math.PI)*.02,.054,2.648,.071,ivory,'linen')
     }
   }
   for(const xx of [x+.073,x+1.5,x+3,x+4.42])b(xx,1.365,9.974,.049,2.73,.059,0x4c4542);
   b(x+2.25,.071,9.959,4.454,.141,.103,dark);
   b(x+2.25,2.64,9.901,4.454,.242,.231,ivory);
   for(const z of [.61,2.71,4.81,6.91,9.01])light(x+3.59,z)
 }
 for(const x of [-4.5,0]){entry(x,x===0);bath(x);bedroom(x,x===0)}
 flush();
 const spawn=new V(-1,0,-1.65);
 function update(dt,foot,n){
   night.value=n;
   for(const {center,hinge} of doors){
     const near=Math.hypot(foot.x-center,foot.z)<1.98;
     hinge.rotation.y=T.MathUtils.damp(hinge.rotation.y,near?-1.577:0,6.7,dt)
   }
 }
 function clear(pos,r){
   for(const [x0,x1,z0,z1,h] of bounds){
     if(pos.x>x0-r&&pos.x<x1+r&&pos.z>z0-r&&pos.z<z1+r&&pos.y<h+r)return false
   }
   for(const {center,hinge} of doors){
     const dx=pos.x-center+.544,a=hinge.rotation.y;
     const u=dx*Math.cos(a)-pos.z*Math.sin(a),v=dx*Math.sin(a)+pos.z*Math.cos(a);
     if(u>-r&&u<1.09+r&&Math.abs(v)<.05+r)return false
   }
   return true
 }
 function move(from,to){
   const f=from.clone().setY(0),v=to.clone().setY(0).sub(f);
   const count=Math.max(1,Math.ceil(v.length()/.085));
   v.divideScalar(count);
   for(let i=0;i<count;i++)for(const key of ['x','z']){
     f[key]+=v[key];if(!clear(f,.224))f[key]-=v[key]
   }
   return f
 }
 function camera(from,to){
   const count=Math.max(1,Math.ceil(from.distanceTo(to)/.05)),q=new V();
   for(let i=1;i<=count;i++){
     q.lerpVectors(from,to,i/count);
     if(q.y<.15||q.y>2.55||!clear(q,.123))return q.lerpVectors(from,to,(i-1)/count)
   }
   return q
 }
 return {group,spawn,yaw:0,move,camera,update,windowZ:10,roomAt:v=>v.z<=0?'Corridor':v.x<0?'King':'Two queens'}
}

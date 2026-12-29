// See VANITIES.md for branch coverage. Coordinates are local to the gallery bay.
// Keep the full 2.2 m central walking lane through the first 3.8 metres.
const white=0xfbfaf6,navy=0x0d1936,chrome=0xc0c6cb,gold=0xe5bb6d,black=0x171519;
const metal='metal',stone='stone',glass='glass',lit='lit',wood='timber',tau=Math.PI*2;
const branches=new Map([
 ['La Prairie',prairie],['Tom Ford Beauty',ford],['Clé de Peau Beauté',peau],['Creed',creed]
]);
export function vanities(item,kit){
 const make=branches.get(item.name);
 if(!make)return false;
 const {b,p,r,o,block,shade}=kit;
 function base(x,z,w,d,h=1.22){
   block(x,0,z,w,d,h);
   shade(x,.014,z,w+.68,d+.68)
 }
 function spot(x,z,y=4.46){
   p(x,y,z,.149,.04,.149,black,metal);
   p(x,y-.023,z,.105,.015,.105,white,lit)
 }
 function chair(x,z,facing,cloth,feet){
   base(x,z,.62,.61,.91);
   for(const i of [-1,1])for(const j of [-1,1])
     p(x+i*.18,.236,z+j*.18,.038,.46,.038,feet,metal);
   r(x,.488,z,.54,.114,.54,cloth);
   r(x,.72,z+facing*.226,.52,.423,.095,cloth)
 }
 function dais(w,d,c){
   b(3.47,.023,0,w,.015,d,c,stone);
   for(const s of [-1,1]){
     b(3.47+s*(w*.5-.015),.033,0,.025,.01,d,chrome,metal);
     b(3.47,.033,s*(d*.5-.015),w,.01,.025,chrome,metal)
   }
 }
 make({b,p,r,o,base,spot,chair,dais});
 return true
}

// Opening photos from above and from the front show two canopy beams,
// an oblique capsule island, an end podium and a narrow consultation suite.
function prairie({b,p,r,o,base,spot,chair,dais}){
 const pearl=0xedece9,blue=0x12258d;
 dais(6.32,7.27,pearl);
 const left=-2.25,right=2.23;
 for(const z of [left,right]){
   b(5.184,2.95,z,2.55,.437,.29,pearl,stone);
   b(5.184,1.39,z,2.54,2.73,.28,pearl,stone);
   base(5.184,z,2.55,.3,3.18)
 }
 for(const x of [4.055,5.176,6.307]){
   b(x,2.95,0,.297,.437,4.47,pearl,stone);
   for(const z of [-1.6,-.62,.62,1.6])spot(x,z,2.726)
 }
 for(const x of [4.055,6.307])p(x,1.6,left,.3,3.14,.3,pearl);
 b(5.16,.049,0,2.44,.032,4.208,0xc9c0b5);
 for(let j=0;j<8;j++)b(3.476,.045,-1.598+j*.178,.78,.012,.067,0x646565);
 b(5.162,.86,0,.91,.102,3.02,white,stone);
 for(const s of [-1,1]){
   b(5.162,.437,1.437*s,.91,.81,.149,white,stone);
   chair(5.16,s*1.893,s,0xd4d1cf,chrome)
 }
 base(5.162,0,.91,3.02,.911);
 for(const [x,z] of [[1.43,-2.5],[2.65,-2.02],[1.13,2.02]])spot(x,z);
 // Freestanding frame, vertical display and silver sculpture.
 base(3.01,2.347,3.55,.746,2.98);
 b(3.01,.5,2.347,3.54,.93,.734,pearl,stone);
 b(3.01,.976,2.347,3.54,.04,.74,white,metal);
 for(let i=0;i<6;i++)b(1.527+i*.59,.491,1.973,.575,.86,.026,pearl);
 b(3.01,3,2.347,3.57,.336,.727,pearl,stone);
 for(const x of [1.269,2.2,3.32,4.342]){
   b(x,1.903,2.534,.042,1.933,.043,chrome,metal);
   spot(x,2.26,2.823)
 }
 b(2.76,1.981,2.51,1.07,1.59,.041,navy);
 b(2.76,1.975,2.473,.955,1.49,.031,0x49477e);
 for(let i=0;i<5;i++)o(1.66+.069*(i%2),1.113+.212*i,2.231,.239,.246,.25,i%2?black:chrome,metal);
 for(let i=0;i<3;i++)b(3.839,1.246+i*.52,2.335,.96,.037,.41,white,lit);
 // Global kit angle is measured about the vertical Y axis.
 function island(x,z,w,d,a){
   const c=Math.cos(a),s=Math.sin(a);
   const point=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
   function oval(y,h,tint,mat){
     b(x,y,z,w-d,h,d,tint,mat,a);
     for(const dir of [-1,1]){
       const [tx,tz]=point(dir*(w-d)/2,0);
       p(tx,y,tz,d,h,d,tint,mat)
     }
   }
   oval(.476,.876,white,stone);
   oval(.928,.069,chrome,metal);
   oval(.986,.05,white,stone);
   oval(.067,.066,chrome,metal);
   base(x,z,Math.abs(c)*(w-d)+d,Math.abs(s)*(w-d)+d);
   return point
 }
 function jar(x,y,z,i){
   const h=[.106,.176,.23,.114,.21][i%5],w=h<.12?.123:.089;
   const c=[blue,0x1947a9,0xf2cecd,0xb4568d,0xeeb962][i%5];
   p(x,y+h*.44,z,w,h*.88,w,c);
   p(x,y+.022,z,w+.012,.044,w+.012,chrome,metal);
   p(x,y+h,z,w+.004,h*.31,w+.004,chrome,metal);
   p(x,y+h*.54,z,w+.003,.009,w+.003,white);
   p(x,y+h*.44,z,w+.014,h*.878,w+.014,white,glass);
   if(i%5===1){
     b(x-.045,y+.089,z,.009,.076,.038,0xd7b57e,metal);
     p(x,y+.226,z,.056,.069,.056,chrome,metal);
     b(x-.018,y+.267,z,.092,.018,.038,chrome,metal)
   }
 }
 const at=island(2.063,-2.087,3.023,.77,-.461);
 for(let i=0;i<4;i++){
   const [x,z]=at(i*.554-.966,0);
   b(x,1.024,z,.52,.032,.55,chrome,metal,-.461);
   for(let j=-1;j<=1;j++)for(let k=0;k<=1;k++){
     const [tx,tz]=at(i*.554-.966+j*.148,k*.214-.121);
     jar(tx,1.04,tz,i+k)
   }
 }
 const [fx,fz]=at(1.158,0);
 p(fx,1.191,fz,.184,.366,.184,white,glass);
 for(let i=0;i<11;i++){
   const a=i*2.4;
   p(fx+.075*Math.cos(a),1.302,fz+.075*Math.sin(a),.013,.541,.013,0x637648);
   o(fx+.139*Math.cos(a),1.538+.063*(i%3),fz+.139*Math.sin(a),.196,.184,.183,white)
 }
 island(.733,2.142,1.361,.737,tau/4);
 b(.949,1.294,2.018,.059,.56,.651,navy);
 // The sample bottle is framed by the concentric blue halo on the plinth.
 for(let i=0;i<24;i++){
   const a=tau*i/24;
   b(.916,1.324+.195*Math.cos(a),2.018+.195*Math.sin(a),.011,.054,.017,0x5e96be,'silk',0,0,a)
 }
 b(.688,1.038,2.018,.404,.049,.572,chrome,metal);
 b(.688,1.072,2.018,.341,.024,.498,white);
 jar(.665,1.084,2.018,1);
 jar(.732,1.011,2.52,4)
 for(let i=0;i<3;i++)for(let j=0;j<4;j++)jar(3.555+j*.19,1.265+i*.52,2.244,i);
 for(let i=0;i<4;i++)jar(5.12,.911,-.42+i*.225,i)
}

// Fragrance and colour studies. The 2024 pop-up cover shows a tiered,
// mirrored display. The K4 fixture plan is illustrative.
function ford({b,p,r,base,spot,dais}){
 const cocoa=0x29191b,bronze=0xae8460;
 const lip=[0xb21824,0x9c484b,0x7e1837,0xd47369,0xa14b36,0x9f2749];
 const quad=[0xe6c8b7,0xc28b7b,0x8d6655,0x653441,0x332031,0xda9f7c];
 dais(6.15,7.66,0x302e30);
 function desk(x,z,w,d){
   base(x,z,w,d);
   b(x,.49,z,w-.133,.91,d-.123,cocoa);
   b(x,.167,z,w-.08,.065,d-.06,bronze,metal);
   b(x,.934,z,w,.072,d,black,metal);
   b(x,.973,z,w,.027,d,chrome,metal);
   for(let i=0;i<Math.floor(d/.088);i++)
     b(x-w*.5+.057,.563,z-d*.5+.088*(i+1),.037,.645,.045,0x422a22,metal);
   b(x-w*.5+.017,.905,z,.028,.021,d-.085,white,lit);
   spot(x,z)
 }
 function flacon(x,y,z,i){
   const c=[white,black,0xb74860,white][i%4],cap=i%2?bronze:gold;
   b(x,y+.114,z,.104,.221,.147,c);
   b(x-.054,y+.116,z,.007,.107,.107,cap,metal);
   for(let j=-1;j<=1;j++)b(x-.059,y+.116+j*.019,z,.004,.005,j===0?.074:.048,black);
   b(x,y+.237,z,.084,.034,.092,c);
   b(x,y+.267,z,.104,.031,.157,c);
   b(x,y+.291,z,.126,.023,.172,cap,metal)
 }
 desk(5.12,0,1.44,4.5);
 for(let i=0;i<3;i++){
   const x=4.673+i*.391,y=1.111+i*.243;
   b(x,y-.066,0,.378,.098,4.27,black);
   b(x,y-.004,0,.388,.027,4.301,chrome,metal);
   b(x-.183,y-.062,0,.009,.073,4.27,0xb8c3ce,glass);
   if(i)b(x,y-.217,0,.349,.218,4.196,cocoa);
   for(let j=-5;j<=5;j++)flacon(x,y+.01,j*.363,i===1?j+5:i===0?0:3)
 }
 for(const j of [-1,1])spot(5.1,j*1.59,4.45);
 for(const s of [-1,1]){
   desk(2.029,s*2.238,1.16,2.163);
   for(const z of [s*2.238-.97,s*2.238+.97]){
     b(2.54,1.778,z,.093,1.58,.063,bronze,metal);
     b(2.473,1.778,z,.037,1.58,.055,white,lit)
   }
   b(2.553,2.503,s*2.238,.093,.13,1.97,bronze,metal);
   b(2.546,1.746,s*2.238,.033,1.432,1.84,0x899196,metal);
   // Side lights and samples on the vanity ledge leave the centre clear.
   for(const off of [-.81,.81]){
     b(2.473,1.772,s*2.238+off,.066,1.396,.041,gold,metal);
     b(2.411,1.104,s*2.238+off*.82,.239,.238,.341,black);
     b(2.411,1.238,s*2.238+off*.82,.255,.034,.351,bronze,metal);
     flacon(2.398,1.255,s*2.238+off*.82,s>0?2:1)
   }
   for(let i=0;i<2;i++){
     const x=1.667+.413*i,y=1.049+.121*i;
     b(x,(y+.986)/2,s*2.238,.406,y-.986,1.781,black);
     if(s<0)for(let j=0;j<11;j++){
       const z=s*2.238+(j-5)*.148;
       b(x,y+.047,z,.052,.094,.056,black);
       b(x,y+.096,z,.053,.015,.057,gold,metal);
       p(x,y+.132,z,.041,.066,.041,gold,metal);
       p(x,y+.181,z,.033,.053,.033,lip[(i*5+j)%lip.length])
     }
     else for(let j=-2;j<=2;j++){
       const z=s*2.238+j*.343;
       b(x,y+.022,z,.239,.045,.279,cocoa);
       b(x+.111,y+.144,z,.023,.241,.277,cocoa);
       b(x+.098,y+.15,z,.006,.183,.225,chrome,metal);
       for(let l=0;l<4;l++)b(x-.063+.093*(l%2),y+.048,z+(l<2?1:-1)*.061,.087,.011,.113,quad[(l+i+j+2)%6])
     }
   }
 }
}

function peau({b,p,r,o,base,spot,chair,dais}){
 const pearl=0xe9e7e0;
 dais(5.83,7.51,pearl);
 // The Singapore product photography shows tall gold tops, translucent
 // blue serum, navy liquid lip caps and square foundation bottles.
 function serum(x,y,z){
   p(x,y+.112,z,.092,.223,.092,0x9ecfe7);
   p(x,y+.112,z,.108,.221,.108,0xadd7ed,glass);
   p(x,y+.222,z,.105,.019,.105,gold,metal);
   p(x,y+.281,z,.089,.108,.089,gold,metal);
   o(x,y+.332,z,.09,.028,.09,gold,metal);
   p(x,y+.145,z,.096,.012,.096,white)
 }
 const colours=[0xa52c46,0xc14a59,0xfe8392,0xad3544,0xd59774,0xa83c5e];
 const sand=[0xd59f75,0xf9e4cf,0xe9bf91,0xbc866c,0xac6551,0xdfaf87];
 for(const s of [-1,1]){
   const z=s*2.553;
   base(2.62,z,2.986,1.04);
   r(2.62,.482,z,2.82,.896,.903,navy);
   r(2.62,.896,z,2.904,.046,.982,gold,metal);
   r(2.62,.959,z,2.986,.083,1.04,pearl,stone);
   for(let j=0;j<29;j++)b(1.308+j*.093,.468,z-s*.461,.045,.744,.028,0x243058);
   for(let i=0;i<8;i++)b(1.198,.47,z-.311+.089*i,.035,.69,.046,0x354064,metal);
   b(1.189,.879,z,.021,.027,.801,gold,metal);
   for(let j=0;j<3;j++)spot(1.672+j*.984,z);
   for(let j=0;j<2;j++){
     const x=1.536+2.166*j;
     p(x,1.404,z,.045,.809,.045,gold,metal);
     p(x,1.844,z,.831,.078,.831,gold,metal,0,tau/4);
     p(x-.043,1.844,z,.791,.011,.791,white,lit,0,tau/4);
     p(x-.054,1.844,z,.719,.014,.719,0xb1c4d0,metal,0,tau/4)
   }
   for(let i=0;i<2;i++)for(let j=0;j<6;j++){
     const x=1.914+.276*j,t=z+(i-.5)*.315;
     b(x,1.031,t,.247,.061,.288,white,stone);
     if(s>0){
       const h=i?.191:.132;
       b(x,1.062+h/2,t,.085,h,.084,sand[j]);
       b(x,1.069+h,t,.091,.023,.09,gold,metal);
       b(x,1.125+h,t,.092,.092,.091,navy)
     }else{
       b(x,1.128,t,.063,.133,.068,colours[(j+3*i)%6]);
       b(x,1.127,t,.073,.133,.079,white,glass);
       b(x,1.202,t,.079,.012,.077,gold,metal);
       b(x,1.269,t,.079,.123,.077,navy)
     }
   }
   chair(2.6,z-s*.983,-s,navy,gold)
 }
 const x=5.337;
 base(x,0,1.923,1.923);
 for(const [i,w,h] of [[0,1.897,.87],[1,1.244,.193],[2,.822,.215]]){
   const y=[.035,.905,1.098][i];
   p(x,y+h/2,0,w,h,w,i?white:navy);
   p(x,y+h-.04,0,w+.011,.034,w+.011,gold,metal);
   p(x,y+.027,0,w+.01,.027,w+.01,white,lit);
   const n=[15,9,5][i];
   for(let j=0;j<n;j++)serum(x+(w-.221)/2*Math.sin(tau*j/n),y+h,(w-.221)/2*Math.cos(tau*j/n))
 }
 for(let j=0;j<7;j++){
   const a=j*tau/7;
   spot(x+Math.cos(a),Math.sin(a),4.45)
 }
}

// Consultation, wrapping and the Aventus flask are supported. The cabinet
// arrangement, finishes, seats and light placements remain interpretive.
function creed({b,p,r,o,base,spot,chair}){
 const oak=0x69452e,cream=0xf0debb,green=0x1b362d,brass=0xc19d63;
 b(3.49,.025,0,6.831,.014,9.841,cream,stone);
 b(3.49,4.498,0,6.838,.068,9.812,0xe4d3bf,stone);
 for(const s of [-1,1]){
   b(3.52,2.25,s*4.796,6.762,4.43,.084,cream,stone);
   b(3.52,1.179,s*4.727,6.762,2.31,.084,oak,wood);
   b(3.52,2.331,s*4.69,6.762,.043,.092,brass,metal);
   b(3.52,4.377,s*4.646,6.734,.173,.253,green);
   b(3.52,4.288,s*4.582,6.717,.021,.053,white,lit);
   for(let j=0;j<19;j++)b(.346+j*.352,1.176,s*4.676,.056,2.208,.055,0x54301d,wood);
   for(let j=0;j<3;j++)spot(1.465+j*2.017,s*2.678,4.441)
 }
 function flask(x,y,z){
   // Curved glass shoulders above the black wrap. A tapered stack
   // approximates the flared cap with the gallery's shared cylinder mesh.
   p(x,y+.092,z,.087,.169,.164,0xc4ad75);
   p(x,y+.089,z,.103,.163,.193,white,glass);
   o(x,y+.168,z,.1,.061,.18,0xe5d4af);
   p(x,y+.101,z,.104,.114,.191,black);
   b(x-.052,y+.094,z,.006,.049,.099,white);
   b(x-.056,y+.092,z,.003,.006,.056,black);
   p(x,y+.211,z,.059,.04,.064,chrome,metal);
   for(let j=0;j<3;j++)p(x,y+.239+j*.017,z,.061+.008*j,.02,.06+.009*j,black)
 }
 function gift(x,y,z,w,c){
   b(x,y+w*.38,z,w*.73,w*.76,w,c);
   b(x,y+w*.766,z,w*.77,w*.115,w*1.03,c);
   b(x,y+w*.825,z,.047,.004,w,brass,metal);
   b(x,y+w*.41,z,w*.79,w*.837,.043,brass,metal);
   for(const s of [-1,1])o(x,y+w*.875,z+s*.043,.061,.041,.106,brass,metal,0,0,-s*.265)
 }
 base(6.282,0,.816,9.147,3.88);
 b(6.557,2.233,0,.246,4.435,9.515,green);
 b(6.223,.498,0,.738,.951,9.203,oak,wood);
 b(6.167,3.641,0,.729,.224,9.345,oak,wood);
 b(6.136,3.511,0,.587,.042,9.246,brass,metal);
 for(let j=-2;j<=2;j++){
   const z=j*1.806;
   b(6.396,2.232,z,.092,2.484,1.622,cream,stone);
   for(const s of [-1,1]){
     b(6.167,2.24,z+s*.861,.513,2.53,.059,oak,wood);
     b(5.897,2.24,z+s*.861,.03,2.53,.028,brass,metal);
     b(5.826,.512,z+s*.429,.076,.834,.786,0x734c32,wood);
     p(5.771,.669,z+s*.11,.063,.076,.067,brass,metal,0,tau/4)
   }
   for(let i=0;i<4;i++){
     const y=.994+.637*i;
     b(6.137,y,z,.566,.072,1.673,oak,wood);
     b(5.846,y,z,.021,.051,1.652,brass,metal);
     b(5.984,y+.574,z,.045,.034,1.504,white,lit);
     if(j===0||Math.abs(j)===1&&i<2){
       for(let n=-2;n<=2;n++)flask(6.113,y+.036,z+n*.291)
     }else for(let n=-1;n<=1;n++)gift(6.087,y+.036,z+n*.449,.353,(i+n)%2?cream:green)
   }
 }
 const z=-2.678;
 base(2.747,z,2.74,.927);
 r(2.747,.962,z,2.74,.115,.927,cream,stone);
 for(const x of [1.731,3.761]){
   p(x,.468,z,.321,.881,.409,oak,wood);
   p(x,.084,z,.587,.113,.682,brass,metal);
   chair(x+.045,z+.978,1,green,brass);
   b(x,1.035,z,.606,.031,.48,green);
   flask(x-.126,1.051,z);
   p(x+.126,1.138,z,.103,.174,.103,white,glass);
   for(let i=-2;i<=2;i++)b(x+.126,1.228,z+i*.021,.012,.309,.019,white,'silk',0,0,i*.121)
 }
 base(2.652,2.69,2.063,1.64);
 b(2.652,.551,2.69,1.853,1.014,1.442,green);
 b(2.652,1.073,2.69,2.063,.101,1.64,oak,wood);
 b(2.652,.991,2.69,1.914,.062,1.504,brass,metal);
 for(let i=0;i<3;i++)gift(2.322,1.124,2.211+i*.481,.441,i%2?green:cream);
 for(let i=0;i<3;i++)p(3.071,1.221,2.39+i*.313,.212,.191,.212,[white,brass,green][i])
}

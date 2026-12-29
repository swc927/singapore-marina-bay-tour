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
 const cocoa=0x29191b,bronze=0xae8460,champagne=0xdbc098;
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
   const c=[white,black,0xae4558,gold][i%4];
   const finish=i===3?metal:'silk',label=i===3?white:i===1?bronze:black;
   b(x,y+.093,z,.121,.186,.127,c,finish);
   b(x-.061,y+.092,z,.004,.109,.095,label,metal);
   for(let j=-1;j<=1;j++)
     b(x-.065,y+.091+j*.019,z,.004,.004,j?.049:.071,i===3?black:white);
   b(x,y+.194,z,.087,.017,.091,c,finish);
   b(x,y+.216,z,.111,.036,.113,c,finish);
   b(x,y+.251,z,.137,.036,.141,c,finish);
   b(x,y+.271,z,.115,.005,.119,i?white:gold,metal)
 }
 function clearFlacon(x,y,z){
   b(x,y+.092,z,.094,.183,.168,0xfcdca8);
   b(x,y+.099,z,.121,.195,.194,white,glass);
   b(x-.059,y+.099,z,.009,.095,.108,black);
   for(const j of [-1,0,1])b(x-.065,y+.099+j*.018,z,.004,.005,j?.054:.079,champagne,metal);
   p(x,y+.239,z,.085,.087,.085,chrome,metal)
 }
 desk(5.12,0,1.44,4.5);
 // The MBS preview shows a single gold bottle on the lower step, an
 // asymmetrical group on the next, and a small plinth under the hero scent.
 for(let i=0;i<3;i++){
   const x=4.673+i*.391,y=1.111+i*.243;
   b(x,y-.066,0,.378,.098,4.27,black);
   b(x,y-.004,0,.388,.027,4.301,chrome,metal);
   b(x-.183,y-.062,0,.009,.073,4.27,0xb8c3ce,glass);
   if(i)b(x,y-.217,0,.349,.218,4.196,cocoa);
   if(i===0){
     flacon(x,y+.01,-.096,3);
     flacon(x,y+.01,.747,0)
   }else if(i===1){
     clearFlacon(x,y+.01,-.652);
     flacon(x,y+.01,-.286,0);
     b(x,y+.076,.121,.265,.132,.268,black,metal);
     b(x,y+.145,.121,.271,.009,.276,chrome,metal);
     flacon(x,y+.15,.121,0);
     flacon(x,y+.01,.512,0)
   }else{
     // A lit lightbox retains the silhouette of the campaign display.
     // The advertising portrait is omitted from the model.
     b(x+.157,2.328,0,.073,1.518,1.615,black);
     b(x+.113,2.328,0,.027,1.464,1.549,champagne,lit);
     b(x+.079,1.666,0,.181,.124,1.201,black,metal);
     // Study the gold-and-ivory flacon in relief in place of the model photo.
     b(x+.074,2.246,0,.072,.631,.446,gold,metal);
     b(x+.034,2.246,0,.019,.376,.331,white);
     b(x+.074,2.602,0,.064,.104,.262,gold,metal);
     b(x+.074,2.731,0,.072,.149,.382,champagne,metal);
     b(x+.074,2.866,0,.073,.133,.483,gold,metal);
     for(const j of [-1,1])flacon(x+.042,1.729,j*.479,0)
   }
   for(const s of [-1,1]){
     const z=s*1.433;
     b(x,y+.036,z,.303,.053,.701,black,metal);
     flacon(x,y+.063,z+.17,i);
     if(i===0)clearFlacon(x,y+.063,z-.148);
     else flacon(x,y+.063,z-.17,s>0?1:3)
   }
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
       b(x,y+.047,z,.052,.094,.056,i?black:white);
       b(x-.027,y+.046,z,.005,.073,.043,i?cocoa:gold,metal);
       b(x,y+.096,z,.053,.015,.057,gold,metal);
       p(x,y+.132,z,.041,.066,.041,gold,metal);
       p(x,y+.181,z,.033,.053,.033,lip[(i*5+j)%lip.length])
     }
     else for(let j=-2;j<=2;j++){
       const z=s*2.238+j*.343,ivory=i===0;
       const shell=ivory?white:cocoa;
       b(x,y+.022,z,.239,.045,.279,shell);
       b(x+.111,y+.144,z,.023,.241,.277,shell);
       b(x+.098,y+.15,z,.006,.183,.225,chrome,metal);
       p(x+.099,y+.05,z,.019,.234,.019,chrome,metal,0,0,tau/4);
       b(x-.122,y+.023,z,.009,.019,.064,gold,metal);
       if(ivory&&Math.abs(j)===1){
         b(x-.064,y+.048,z,.091,.011,.238,0xc95058);
         b(x+.036,y+.048,z,.091,.011,.238,0xdec5ae)
       }else{
         for(let l=0;l<4;l++)b(x-.063+.093*(l%2),y+.048,z+(l<2?1:-1)*.061,.087,.011,.113,
           ivory?[0x312026,0xb79680,0x7d4237,0xe6c0a0][l]:quad[(l+i+j+2)%6],l===1?metal:'silk')
       }
     }
   }
 }
}

// Three views of Astique Design's MBS kiosk. The open side faces the
// arcade. Counter offsets leave the guide's centre lane free to x=3.8.
function peau({b,p,r,o,base,spot,chair,dais}){
 const pearl=0xeee6d6,bronze=0xb48b4d,champagne=0xe3c082;
 dais(6.21,6.72,pearl);
 const colours=[0xa52c46,0xc14a59,0xfe8392,0xad3544,0xd59774,0xa83c5e];
 const sand=[0xd59f75,0xf9e4cf,0xe9bf91,0xbc866c,0xac6551,0xdfaf87];
 function serum(x,y,z,scale=1){
   const w=.068*scale;
   p(x,y+w,z,w,2*w,w,0xc1dfec);
   p(x,y+w,z,w*1.12,2*w,w*1.12,0xdbe7ed,glass);
   p(x,y+2*w,z,w*1.09,w*.16,w*1.09,gold,metal);
   p(x,y+2.54*w,z,w*.85,w*.93,w*.85,gold,metal);
   o(x,y+3*w,z,w*.86,w*.22,w*.86,gold,metal);
   p(x,y+1.06*w,z,w*1.035,.006,w*1.035,white)
 }
 // Open brass grid. The long edges span the two illuminated side displays.
 for(const z of [-3.12,-1.59,1.59,3.12])
   b(3.47,3.373,z,5.95,.113,.104,bronze,metal);
 for(const x of [.548,2.394,4.45,6.398])
   b(x,3.371,0,.106,.125,6.32,bronze,metal);
 for(const s of [-1,1]){
   const z=2.58*s;
   base(5.454,2.84*s,2.301,1.52,3.32);
   b(5.454,1.677,z,1.948,3.273,1.118,pearl,stone);
   b(5.454,1.68,z,1.96,.011,1.133,bronze,metal);
   // Square gold light boxes hold a solitary bottle at each end.
   for(const k of [-1,1]){
     const x=5.454+k*.985;
     b(x,1.534,z,.039,.606,.606,bronze,metal);
     b(x+k*.028,1.534,z,.021,.524,.524,0xffefb2,lit);
     b(x+k*.092,1.256,z,.148,.038,.551,bronze,metal);
     serum(x+k*.112,1.275,z,1.48)
   }
   // Upright illuminated product study in place of campaign photographs.
   b(5.446,1.766,3.156*s,1.397,2.098,.066,bronze,metal);
   b(5.446,1.766,3.198*s,1.308,2.004,.023,0xffe6af,lit);
   b(5.446,.784,3.37*s,1.308,.041,.427,bronze,metal);
   serum(5.446,.805,3.391*s,4.91);
   for(const x of [.548,2.394,4.45])spot(x,z,3.293)
 }
 // The reverse has a clear lower pane and a suspended facet mosaic.
 base(6.389,0,.123,2.064,3.23);
 b(6.389,1.672,0,.029,3.231,1.967,0xd9e6ec,glass);
 for(const s of [-1,1]){
   b(6.389,1.67,s*.992,.096,3.283,.067,bronze,metal);
   b(6.389,.086,s*.48,.083,.035,.949,white,lit)
 }
 b(6.389,1.993,0,.046,2.132,1.922,chrome,metal);
 const tile=[0xa9b0b2,0x625957,0xe9e4ce,0xdcd9d4,0x525863,0xefe2bc,0xa3927b];
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   if(i===0&&j===0)continue;
   const n=13+i+5*j;
   b(6.392,1.99+.393*i,.355*j,.067,.303,.303,tile[n%7],metal,.127*(n%3-1),0,tau/8);
   if(i<2&&j<2)b(6.375,2.188+.393*i,.355*j+.178,.054,.242,.244,tile[(n+3)%7],metal,.09*(n%4-1),0,tau/8)
 }
 for(const s of [-1,1]){
   p(6.389+s*.073,1.99,0,1.007,.045,1.007,0xffd68c,lit,0,tau/4);
   p(6.389+s*.111,1.99,0,.949,.041,.949,0x925523,metal,0,tau/4)
 }
 // Small hanging crystals follow a circular band under the open centre.
 p(3.787,3.206,0,1.824,.194,1.824,bronze,metal);
 p(3.787,3.105,0,1.706,.023,1.706,0x342a28,metal);
 for(let j=0;j<22;j++){
   const a=j*tau/22,x=3.787+.722*Math.cos(a),z=.722*Math.sin(a);
   const drop=.134+.052*(j%4);
   p(x,3.092-drop/2,z,.009,drop,.009,chrome,metal);
   for(let k=0;k<3;k++)b(x,3.085-drop+k*.053,z,.034,.042,.034,j%3?chrome:white,k===0&&j%4===0?lit:metal,a,tau/8,0)
 }
 // Dark rug, consultation table, halo mirror and seat.
 p(3.969,.037,0,2.758,.014,2.867,navy);
 base(4.555,0,1.303,2.263,.93);
 b(4.621,.469,0,1.021,.862,1.874,black);
 for(const s of [-1,1]){
   b(4.061,.51,s*.876,.157,.843,.116,white,stone);
   r(4.036,.77,s*.382,.125,.128,.791,navy);
   p(3.968,.756,.381*s,.022,.023,.022,gold,metal,0,tau/4)
 }
 b(4.555,.929,0,1.303,.081,2.263,white,stone);
 p(4.584,1.257,-.336,.042,.57,.042,champagne,metal);
 p(4.584,1.54,-.336,.596,.056,.596,gold,metal,0,tau/4);
 p(4.548,1.54,-.336,.565,.018,.565,white,lit,0,tau/4);
 p(4.531,1.54,-.336,.511,.018,.511,chrome,metal,0,tau/4);
 chair(4.5,-1.489,-1,navy,bronze);
 b(4.278,.987,.569,.383,.033,.787,navy);
 for(let i=0;i<4;i++)serum(4.256,1.004,.281+i*.192,.95+.057*i);
 base(5.788,0,.493,.493,.669);
 p(5.788,.662,0,.464,.067,.464,black);
 for(const s of [-1,1])for(const k of [-1,1])
   p(5.788+s*.133,.336,k*.133,.024,.597,.024,bronze,metal);
 // Two outward-facing stations have warm underlighting and black tester decks.
 function station(x,z,angle){
   const rotated=angle!==0;
   base(x,z,rotated?2.082:.985,rotated?.985:2.082,1.896);
   const c=Math.cos(angle),s=Math.sin(angle);
   function box(u,y,v,w,h,d,col,m){
     b(x+u*c+v*s,y,z-u*s+v*c,w,h,d,col,m,angle)
   }
   box(0,.529,0,.953,.979,2.045,pearl,stone);
   box(-.478,.472,.652,.036,.874,.735,bronze,metal);
   box(-.493,.917,-.331,.015,.038,1.325,0xffecb3,lit);
   box(-.483,.966,0,.054,.044,2.051,black);
   box(0,1.069,0,.956,.116,2.072,black,metal);
   box(.362,1.451,-.157,.101,.646,1.633,black);
   box(.304,1.451,-.157,.024,.575,1.562,white,lit);
   for(let j=0;j<3;j++){
     box(.273,1.448,-.68+.52*j,.038,.532,.443,j===1?bronze:pearl);
     box(.237,1.421,-.68+.52*j,.035,.359,.174,j===1?navy:champagne,metal)
   }
   for(let j=0;j<2;j++){
     const u=-.33+.299*j,h=1.163+.099*j;
     box(u,h-.021,-.16,.302,.041,1.662,rotated?black:white);
     if(j)box(u,h-.085,-.16,.287,.089,1.619,black);
     for(let i=0;i<9;i++){
       const v=-.863+i*.175;
       if(!rotated&&i<6)serum(x+u,h,v+z,.95+.18*((i+j)%3));
       else if(rotated&&j===0){
         box(u,h+.048,v,.046,.096,.054,colours[i%6]);
         box(u,h+.048,v,.061,.097,.062,white,glass);
         box(u,h+.103,v,.059,.012,.064,gold,metal);
         box(u,h+.159,v,.058,.101,.065,navy)
       }else{
         box(u,h+.083,v,.068,.166,.085,sand[i%6]);
         box(u,h+.174,v,.073,.026,.093,gold,metal);
         box(u,h+.221,v,.078,.069,.091,navy)
       }
     }
   }
 }
 station(.983,2.183,0);
 station(2.936,-2.607,-tau/4);
 for(const x of [1.907,3.959]){
   b(x,1.683,-3.121,.062,3.303,.065,bronze,metal);
   base(x,-3.121,.075,.072,3.31)
 }
 b(2.936,2.652,-3.09,1.982,1.084,.075,bronze,metal);
 b(2.936,2.652,-3.049,1.877,.991,.029,0xdac5a1,stone);
 b(2.936,2.692,-3.136,1.881,.918,.023,0xf3dec4,stone);
 for(let i=0;i<2;i++)for(let j=0;j<3;j++)
   b(2.477+i*.313,2.681+(j-1)*.238,-3.156,.276,.216,.024,sand[3*i+j]);
 b(3.331,2.541,-3.166,.187,.429,.044,colours[1]);
 b(3.331,2.925,-3.166,.204,.339,.047,navy)
 // The small gold-framed front stand displays one bottle.
 base(.933,-2.427,.833,.863,1.473);
 b(.933,.523,-2.427,.833,.983,.863,bronze,metal);
 b(.933,1.03,-2.427,.842,.056,.877,black);
 b(.933,1.093,-2.427,.506,.073,.659,white,lit);
 b(1.123,1.378,-2.427,.065,.619,.666,champagne,metal);
 b(1.075,1.378,-2.427,.041,.547,.596,white,lit);
 serum(.887,1.131,-2.427,1.44)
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
 function flask(x,y,z,variant=0){
   // White band, dark band and gold bottle have different necks and caps.
   const imperial=variant===2,band=imperial?gold:variant?white:black,ink=variant?brass:white;
   const cap=variant?gold:black,finish=imperial?metal:'silk';
   p(x,y+.092,z,.087,.169,.164,imperial?gold:0xc4ad75,finish);
   p(x,y+.089,z,.103,.163,.193,imperial?gold:white,imperial?metal:glass);
   o(x,y+.168,z,.1,.061,.18,imperial?gold:0xe5d4af,finish);
   p(x,y+.087,z,.104,.112,.191,band,finish);
   p(x,y+.018,z,.106,.019,.198,imperial?gold:0xece0ce,finish);
   b(x-.053,y+.091,z,.006,.051,.099,ink);
   b(x-.058,y+.092,z,.003,.006,.057,variant?white:black);
   p(x,y+.211,z,.059,.04,.064,variant?gold:chrome,metal);
   for(let j=0;j<3;j++)
     p(x,y+.239+j*.017,z,.061+.008*j,.02,.06+.009*j,cap,variant?metal:'silk')
 }
 function gift(x,y,z,w,c){
   // Off-centre ribbon and a circular white seal on the pale gift box.
   const ribbon=c===green?gold:black;
   b(x,y+w*.376,z,w*.824,w*.752,w,c);
   b(x,y+w*.764,z,w*.86,w*.118,w*1.03,c);
   b(x,y+w*.823,z-w*.263,w*.882,.008,w*.131,ribbon);
   b(x-w*.436,y+w*.414,z-w*.263,.011,w*.83,w*.131,ribbon);
   p(x+w*.185,y+w*.842,z-w*.263,w*.212,.012,w*.212,white);
   b(x-w*.418,y+w*.378,z+w*.124,.015,w*.264,w*.291,brass,metal)
 }
 function vialSet(x,y,z,n){
   b(x,y+.012,z,.23,.024,.146*n+.063,chrome,metal);
   for(let k=0;k<n;k++){
     const v=z+.146*(k-(n-1)*.5);
     p(x,y+.112,v,.043,.176,.043,0xefce9d);
     p(x,y+.115,v,.054,.179,.054,white,glass);
     p(x,y+.23,v,.051,.062,.051,black);
     b(x-.025,y+.117,v,.005,.051,.019,0x41251b)
   }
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
       const n=i===2?2:1;
       for(let t=-n;t<=n;t++)flask(6.113,y+.036,z+t*(n===2?.285:.393),(i+j+3)%3)
     }else if(i===1){
       vialSet(6.089,y+.036,z,5)
     }else{
       gift(6.087,y+.036,z-.403,.429,i===2?green:white);
       gift(6.087,y+.036,z+.329,.34,white);
       if(i===0)gift(6.087,y+.317,z+.329,.286,green)
     }
   }
 }
 const z=-2.678;
 base(2.747,z,2.74,.927);
 r(2.747,.962,z,2.74,.115,.927,cream,stone);
 for(const x of [1.731,3.761]){
   p(x,.468,z,.321,.881,.409,oak,wood);
   p(x,.084,z,.587,.113,.682,brass,metal);
   chair(x+.045,z+.978,1,green,brass);
   r(x,1.035,z,.606,.031,.48,chrome,metal);
   for(const m of [-1,1]){
     b(x,1.058,z+m*.218,.528,.027,.031,brass,metal);
     b(x+m*.278,1.058,z,.028,.027,.381,brass,metal)
   }
   flask(x-.126,1.051,z);
   p(x+.126,1.138,z,.103,.174,.103,white,glass);
   for(let i=-2;i<=2;i++)b(x+.126,1.228,z+i*.021,.012,.309,.019,white,'silk',0,0,i*.121)
 }
 vialSet(2.71,1.02,z,3);
 base(2.652,2.69,2.063,1.64);
 b(2.652,.551,2.69,1.853,1.014,1.442,green);
 b(2.652,1.073,2.69,2.063,.101,1.64,oak,wood);
 b(2.652,.991,2.69,1.914,.062,1.504,brass,metal);
 for(let i=0;i<3;i++)gift(2.322,1.124,2.211+i*.481,.441,i%2?green:cream);
 for(let i=0;i<3;i++){
   p(3.071,1.221,2.39+i*.313,.212,.191,.212,[black,brass,green][i]);
   p(3.071,1.317,2.39+i*.313,.105,.005,.105,cream)
 }
}

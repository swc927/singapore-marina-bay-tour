// Local 3D studies of the photographic references listed in TIMEPIECES.md.
// x runs into the boutique, z to the visitor's right. Quantities and sizes
// are rescaled to preserve an open threshold through each compressed room.
const PI=Math.PI,white=0xfdfbf6,cream=0xf6ecd9,oak=0xb58b64,walnut=0x785033;
const gilt=0xdbb379,steel=0xc3cacd,black=0x18191d,glass='glass',lit='lit',metal='metal',stone='stone',wood='timber';
const fits=new Map([
 ['Rolex Boutique Marina Bay',rolex],['Grand Seiko',seiko],['Hublot',hublot],
 ['Cartier',cartier],['Bvlgari',bvlgari],['Tiffany & Co.',tiffany],
 ['Van Cleef & Arpels',vanCleef],['Laopu Gold',laopu]
]);

export function timepieces(item,kit){
 const fit=fits.get(item.name);
 if(!fit)return false;
 const {b,p,r,o,block,glow,shade}=kit;
 function reserve(x,z,w,d,h=1.38){
   shade(x,.01,z,w+.774,d+.774);
   block(x,0,z,w,d,h)
 }
 function finish(wall,floor,ceil,edge,mat=stone){
   b(3.441,.023,0,6.872,.01,9.816,floor,mat);
   b(3.443,4.517,0,6.881,.06,9.768,ceil);
   b(6.752,2.276,0,.152,4.528,9.571,wall,stone);
   b(6.617,.149,0,.068,.246,9.5,edge,metal);
   block(6.588,0,0,.365,9.49,4.43);
   for(const s of [-1,1]){
     b(3.5,2.26,s*4.809,6.965,4.515,.133,wall,stone);
     b(3.423,.131,s*4.684,6.561,.212,.077,edge,metal);
     block(3.461,0,s*4.617,6.567,.414,4.424);
     for(let i=0;i<6;i++){
       const x=.815+1.009*i;
       p(x,4.455,s*3.459,.106,.072,.106,edge,metal);
       p(x,4.416,s*3.459,.086,.018,.086,white,lit)
     }
   }
 }
 // A real cylindrical bezel, raised dial, paired hands and a cushion.
 function watch(x,y,z,k,c,large=false){
   const band=[black,0x20314b,0xd56333,0x43403e][k%4],d=.126;
   (large?r:b)(x,y+.113,z,.129,.226,.138,cream);
   b(x-.064,y+.124,z,.063,.217,.065,band);
   p(x-.102,y+.151,z,d,.035,d,c,metal,0,PI/2);
   p(x-.124,y+.151,z,.102,.012,.102,[black,0x132646,white,0x164630][k%4],metal,0,PI/2);
   for(const s of [-1,1])b(x-.132,y+.166,z+.013*s,.007,.043,.006,k%4===2?black:white,'silk',0,0,s*.879);
   if(large){
     p(x-.107,y+.151,z+.069,.018,.025,.018,c,metal,0,0,PI/2);
     for(let j=0;j<12;j++){
       const a=j*PI/6;
       b(x-.133,y+.151+.043*Math.cos(a),z+.043*Math.sin(a),.006,.009,.005,c,lit,0,0,a)
     }
   }
 }
 // Busts, chain segments and independent stones stay in 3D when viewed
 // from the side. The pendant colours stand in for changing collections.
 function bust(x,y,z,k,velvet=cream){
   const gem=[0x368477,0xe3c4a6,0x801824,0x285c94][k%4];
   p(x,y+.022,z,.293,.04,.293,velvet);
   o(x,y+.201,z,.194,.357,.307,velvet);
   p(x,y+.367,z,.129,.083,.129,velvet);
   for(let i=0;i<11;i++){
     const a=(i-5)/5;
     o(x-.107+.043*a*a,y+.156+.151*a*a,z+.104*a,.02,.03,.023,gilt,metal)
   }
   o(x-.123,y+.125,z,.036,.068,.053,gem,metal);
   o(x-.142,y+.139,z+.006,.01,.018,.01,white,lit)
 }
 function counter(x,z,w,d,base,edge,kind='pendant',open=false){
   const h=kind==='pendant'?.5:.374;
   reserve(x,z,w,d);
   if(open){
     for(const s of [-1,1])for(const a of [-1,1])
       b(x+s*(w/2-.068),.455,z+a*(d/2-.068),.053,.857,.053,edge,metal)
   }else{
     b(x,.469,z,w-.146,.802,d-.131,base,wood);
     b(x,.144,z,w-.113,.123,d-.102,edge,metal);
     b(x,.84,z,w-.097,.038,d-.091,edge,metal)
   }
   b(x,.904,z,w,.09,d,cream,stone);
   b(x,.966,z,w-.105,.036,d-.113,0xe5d3b8);
   b(x,.95+h/2,z,w-.039,h,d-.039,0xc6e1f3,glass);
   for(const s of [-1,1]){
     b(x+s*(w*.5-.012),.954+h,z,.032,.024,d,edge,metal);
     b(x,.954+h,z+s*(d*.5-.014),w,.024,.032,edge,metal);
     for(const a of [-1,1])b(x+s*(w*.5-.018),.95+h/2,z+a*(d*.5-.019),.021,h,.021,edge,metal)
   }
   const n=Math.max(1,Math.floor(d/(kind==='pendant'?.501:.363)));
   for(let j=0;j<n;j++){
     const t=z+(j-(n-1)/2)*d*.84/n;
     if(kind==='pendant')bust(x,.987,t,j,j%2?base:cream);
     else watch(x,.987,t,j,edge,j===Math.floor(n/2))
   }
 }
 function alcove(z,w,frame,back,kind='pendant'){
   b(6.443,2.18,z,.338,2.786,w,frame,metal);
   b(6.248,2.18,z,.084,2.648,w-.12,back,stone);
   for(const s of [-1,1])b(6.079,2.18,z+s*(w*.5-.048),.398,2.79,.081,frame,metal);
   glow(6.041,3.442,z,.318,w-.133);
   for(const y of [1.345,2.284]){
     b(6.021,y,z,.553,.056,w-.091,cream,stone);
     const n=Math.floor(w/.434);
     for(let i=0;i<n;i++){
       const t=z+(i-(n-1)/2)*(w-.111)/n;
       if(kind==='pendant')bust(6.011,y+.032,t,i,back===black?0x36353a:cream);
       else watch(6.011,y+.033,t,i,frame)
     }
   }
   reserve(6.18,z,.822,w,3.606)
 }
 function seat(x,z,c){
   for(const s of [-1,1])for(const t of [-1,1])b(x+s*.231,.255,z+t*.236,.05,.465,.051,walnut,wood);
   r(x,.523,z,.613,.166,.637,c);
   r(x-.263,.786,z,.103,.651,.642,c);
   reserve(x,z,.633,.666,1.152)
 }
 function dome(x,z,w,h,col=white){
   p(x,h,z,w,.058,w,col,lit);
   p(x,h-.033,z,w-.213,.052,w-.213,cream)
 }
 fit({...kit,reserve,finish,watch,bust,counter,alcove,seat,dome});
 return true
}

function rolex({b,p,finish,glow,counter,reserve,alcove,seat,sign}){
 const green=0x005039;
 finish(0xf7edda,0xded0bb,white,walnut);
 for(const s of [-1,1]){
   glow(3.363,4.466,s*2.96,5.99,.086);
   glow(3.365+s*2.947,4.466,0,.082,5.961);
   b(3.422,2.31,s*4.587,5.794,3.788,.274,walnut,wood);
   b(3.422,2.312,s*4.423,5.119,3.211,.072,0xf2debd,stone);
   for(let i=0;i<3;i++){
     const x=2.06+i*1.349;
     b(x,2.347,s*4.365,.853,1.859,.12,0x68523b,metal);
     b(x,2.347,s*4.285,.777,1.765,.071,s>0?0xf1e7d6:green);
     glow(x,3.182,s*4.203,.74,.207);
     p(x,2.352,s*4.207,.348,.124,.348,gilt,metal,0,0,PI/2);
     p(x,2.352,s*4.131,.296,.047,.296,s>0?green:white,metal,0,0,PI/2);
     b(x,2.348,s*4.294,.178,1.038,.102,gilt,metal)
   }
   reserve(3.427,s*4.27,5.738,.447,4.27)
 }
 // Striated green glass panel behind the counter and consultation area.
 for(let j=0;j<65;j++){
   const y=.459+j*.056;
   b(6.55,y,0,.116,.056,4.737,[0x007a57,0x1b543e,0x337451,0x1a6147,0x1d614d][j%5],metal)
 }
 glow(6.429,4.139,0,.269,4.8);
 sign?.('R O L E X',6.471,2.663,0,1.647,.394,-PI/2,'#185943','#f0cb8c');
 alcove(-3.339,1.766,walnut,cream,'watch');
 alcove(3.339,1.766,walnut,cream,'watch');
 counter(2.028,-2.085,1.142,1.692,oak,walnut,'watch',true);
 counter(4.485,-1.541,1.008,3.483,walnut,gilt,'watch');
 counter(4.607,2.173,1.192,2.456,walnut,gilt,'watch',true);
 for(const z of [1.543,2.724])seat(3.302,z,green);
 // Small wall clock.
 p(6.301,3.539,2.56,.528,.099,.528,gilt,metal,0,PI/2);
 p(6.245,3.539,2.56,.481,.026,.481,cream,'silk',0,PI/2);
 b(6.223,3.601,2.604,.012,.177,.018,black,'silk',0,0,.615);
 b(6.223,3.591,2.478,.012,.21,.016,black,'silk',0,0,-1.04)
}

// A round gold case set into a grey disk, framed in royal blue and oak.
function seiko({b,p,finish,reserve,down,dome,watch,seat,glow,alcove,sign}){
 const blue=0x122e65;
 finish(0xf8f4e9,0xd7ad7d,cream,oak,wood);
 for(let j=0;j<24;j++)b(3.486,.03,(j-11.5)*.391,6.777,.002,.008,0xb88651);
 const x=5.084;
 p(x,.039,0,3.766,.015,3.766,0x877f7b,stone);
 dome(3.606,0,3.864,4.426);
 for(let i=0;i<12;i++){
   const a=i*PI/6;
   p(x+.969*Math.cos(a),.458,.969*Math.sin(a),.034,.839,.034,steel,metal);
   if(i%2===0)p(3.606+1.179*Math.cos(a),4.381,1.179*Math.sin(a),.096,.045,.096,white,lit)
 }
 p(x,.874,0,2.474,.284,2.474,0xb79564,metal);
 p(x,1.018,0,2.441,.061,2.441,cream);
 p(x,1.225,0,2.441,.389,2.441,0xc7dee7,glass);
 for(let i=0;i<16;i++){
   const t=i*PI/8;
   watch(x+.954*Math.cos(t),1.052,.954*Math.sin(t),i,steel,i%4===0)
 }
 reserve(x,0,2.474,2.474,1.49);
 b(6.587,2.334,0,.14,2.372,3.435,blue);
 sign?.('Grand Seiko',6.498,2.458,0,1.762,.427,-PI/2,'#122e65','#f8f0df');
 for(const s of [-1,1]){
   alcove(s*3.262,1.86,oak,cream,'watch');
   b(3.358,2.357,s*4.662,4.551,2.191,.126,s<0?blue:oak);
   if(s>0)for(let k=0;k<3;k++){
     b(1.961+k*1.417,2.367,4.553,1.292,1.759,.097,cream);
     glow(1.961+k*1.417,3.141,4.47,1.266,.158)
   }
   b(3.358,.495,s*4.1,4.441,.934,.788,oak,wood);
   b(3.358,1.016,s*4.1,4.505,.107,.843,cream,stone);
   reserve(3.358,s*4.1,4.499,.884,1.533);
   for(let j=0;j<7;j++)watch(1.521+j*.593,1.073,s*4.075,j,gilt);
   for(let j=0;j<2;j++)seat(2.113+j*1.54,s*2.891,0x514739)
 }
}

function hublot({b,p,r,finish,watch,seat,sign,glow,reserve,alcove}){
 const light=0xd8b18a,neutral=0xb0a599;
 finish(0x535150,light,white,black,wood);
 const pop=[0xeecc16,0x4585cb,0xb31148,0x242c51,0xb44f49,0xf39b63,0x8b37a3];
 for(const s of [-1,1]){
   b(.218,1.782,4.169*s,.161,3.484,.543,black,metal);
   for(let j=0;j<63;j++)
     b(.13,.16+3.19*j/63,s*4.156+.131*Math.sin(1.963*j),.031,.191,.201,pop[j%7],'silk',0,0,.996*j);
   // Display ribbons of alternating colour, steel panels and open watches.
   const z=s*2.088;
   b(2.419,.925,z,3.298,.178,1.537,light,wood);
   for(const t of [-1,1])for(const q of [-1,1])
     b(2.419+t*1.504,.452,z+q*.619,.087,.866,.077,light,wood);
   reserve(2.419,z,3.306,1.526,1.379);
   for(let i=0;i<5;i++)for(let j=0;j<3;j++){
     const x=1.172+i*.624,u=z+(j-1)*.441,k=i+2*j;
     b(x,1.029,u,.606,.039,.426,k%2?0x283346:cream);
     if(k%2===0)watch(x,1.071,u,k%5,steel,i===0);
     else if(k%3===0)for(let t=0;t<19;t++){
       b(x+.221*Math.sin(t*2.447),1.054,u+.148*Math.sin(t*5.75),.129,.01,.092,pop[t%7],'silk',t*.777)
     }
   }
   for(const x of [1.611,3.275])seat(x,s*3.581,neutral);
   b(3.188,2.411,4.653*s,3.793,2.533,.089,black,metal);
   b(3.188,2.412,4.597*s,3.59,2.372,.075,0x6d7474);
   glow(3.198,4.444,s*1.498,5.866,.089);
   alcove(3.265*s,1.815,steel,black,'watch')
 }
 b(6.541,2.177,0,.227,3.656,3.813,black,metal);
 b(6.396,2.177,0,.144,3.43,3.538,0x315782);
 for(let j=0;j<79;j++){
   b(6.304,2.185+1.408*Math.sin(1.933*j),1.436*Math.cos(2.764*j),.032,.418,.212,pop[j%7],'silk',0,0,1.8*j)
 }
 sign?.('H U B L O T',6.274,2.543,0,2.107,.476,-PI/2,'#141414','#ffffff')
}

function cartier({b,p,o,finish,counter,reserve,dome,bust,seat,glow}){
 finish(0xece1ce,0xc7ad88,0xf6eddf,gilt);
 // Cluster of lobed metal pendants within the large oval ceiling recess.
 dome(3.935,-.425,3.911,4.394);
 for(let j=0;j<13;j++){
   const a=j*2.4,t=.399*Math.sqrt(j),x=3.935+t*Math.cos(a),z=-.425+t*Math.sin(a);
   const y=3.593-.289*Math.cos(j*1.67);
   p(x,(4.353+y)*.5,z,.019,4.353-y,.019,gilt,metal);
   for(let k=0;k<5;k++)o(x+.171*Math.cos(k*1.257),y,z+.171*Math.sin(k*1.257),.263,.092,.253,
     [0xd5ac70,0x88897d,0x6d8d89,0xcfaf90][j%4],metal);
   p(x,y-.038,z,.135,.056,.135,white,lit)
 }
 for(const s of [-1,1]){
   b(.217,1.699,4.176*s,.154,3.307,.988,gilt,metal);
   for(let i=0;i<7;i++)b(.135,1.761,s*(3.773+.131*i),.041,3.411,.029,0x7a5d38,metal);
   glow(3.471,4.401,s*4.356,6.261,.085)
 }
 for(let j=0;j<4;j++)for(let i=0;i<16;i++){
   const x=1.122+1.397*j+.242*Math.sin(i*.717),y=.816+i*.16;
   b(x,y,-4.626,.97,.067,.085,[0xf4e5cd,0xcfb998,0xf5e9cc][i%3],stone,0,.38*Math.sin(i*.422))
 }
 // Curved glass cabinet modelled as an eight-sided island.
 const x=5.029,z=-.679;
 p(x,.899,z,2.33,.12,2.33,cream,stone);
 p(x,.479,z,2.188,.819,2.188,0xaa9178);
 for(let i=0;i<8;i++){
   const a=i*PI/4,u=x+1.072*Math.cos(a),v=z+1.072*Math.sin(a);
   b(u,.459,v,.087,.828,.852,0xb79f85,wood,-a);
   b(u,1.197,v,.028,.473,.901,0xe7edf4,glass,-a);
   b(u,1.454,v,.051,.036,.903,gilt,metal,-a);
   bust(x+.789*Math.cos(a),.964,z+.789*Math.sin(a),i)
 }
 reserve(x,z,2.33,2.322,1.493);
 counter(2.909,-3.459,2.828,1.645,cream,gilt);
 counter(5.437,3.265,1.366,2.155,walnut,gilt);
 seat(3.942,3.282,0x647665);
 seat(2.04,3.282,0x647665);
 for(let i=0;i<18;i++)b(6.469,2.355,-4.292+.505*i,.064,3.842,.043,gilt,metal);
 for(const z of [-2.827,0,2.827])b(6.601,2.354,z,.122,3.841,2.745,0x8d9996,glass)
}

function bvlgari({b,p,o,finish,glow,reserve,alcove,down,bust,counter}){
 finish(0xf8efdc,0xe7d9be,white,gilt);
 for(const s of [-1,1]){
   glow(3.425,4.43,s*3.884,6.52,.069);
   for(let i=0;i<4;i++){
     const x=1.004+1.584*i;
     b(x,2.208,s*4.638,1.486,4.324,.157,0xd6c4a7,stone);
     b(x,2.206,s*4.514,1.339,4.011,.105,0xf4ebd9,stone);
     for(const u of [-1,1])b(x+.617*u,2.186,s*4.436,.016,3.971,.019,gilt,metal)
   }
 }
 // The three small rear niches are salmon coloured in the internal view.
 for(const z of [-2.417,0,2.417]){
   b(6.636,2.511,z,.056,1.349,1.448,0xd99377);
   p(6.631,3.173,z,1.451,.061,1.451,0xd99377,'silk',0,PI/2);
   for(let i=0;i<13;i++){
     const a=i*PI/12;
     b(6.517,3.172+.731*Math.sin(a),z+.731*Math.cos(a),.221,.054,.192,gilt,metal,0,0,-PI/2-a)
   }
   b(6.248,1.929,z,.569,.064,1.456,cream,stone);
   bust(6.312,1.967,z,2,cream);
   reserve(6.309,z,.621,1.442,3.231)
 }
 // Two long crystal panels, each with a brass ring structure.
 for(const x of [2.21,4.828]){
   for(const z of [-1.413,1.413])p(x,4.082,z,.021,.798,.021,gilt,metal);
   b(x,3.735,0,1.056,.043,3.471,gilt,metal);
   for(let j=0;j<15;j++){
     const z=(j-7)*.201;
     for(const q of [-1,0,1])b(x+q*.31,3.637,z,.283,.182,.174,j%2?0xf5e5c1:0xf8f3e6,lit)
   }
 }
 for(let j=0;j<8;j++){
   const a=j*PI/4;
   b(1.539+.319*Math.cos(a),.031,.319*Math.sin(a),.69,.004,.049,walnut,metal,-a)
 }
 counter(4.741,0,1.68,3.404,cream,gilt,'pendant',true);
 for(const s of [-1,1])counter(3.224,s*3.579,2.487,1.444,cream,gilt)
}

function tiffany({b,p,r,o,finish,glow,reserve,dome,seat,counter,alcove}){
 const bronze=0xac7952,blue=0x61c5c2;
 finish(0xc7a78f,0xcca689,0xffe8ce,bronze);
 for(const s of [-1,1]){
   for(let j=0;j<21;j++){
     const x=.506+j*.298;
     b(x,2.239,4.628*s,.193,4.389,.113,j%2?0x735339:0x9d8069,metal);
     b(x,2.24,4.556*s,.059,4.386,.063,0xcfb8a9,metal)
   }
   glow(3.427,4.404,4.421*s,6.559,.093);
   alcove(s*3.275,1.794,bronze,cream)
 }
 dome(3.42,0,3.964,4.413);
 for(let j=0;j<3;j++){
   const w=1.583-j*.253,y=3.932-j*.275;
   p(3.42,y,0,w,.259,w,cream,lit);
   p(3.42,y-.129,0,w+.038,.043,w+.038,bronze,metal);
   for(let i=0;i<28;i++)p(3.42+w*.5*Math.cos(i*PI/14),y,w*.5*Math.sin(i*PI/14),.017,.259,.017,gilt,metal)
 }
 // Bronze central window with a narrow line-lit ceiling above.
 b(6.435,2.248,0,.406,4.45,3.597,bronze,metal);
 for(let j=-16;j<=16;j++)b(6.189,2.25,.103*j,.036,4.445,.027,gilt,metal);
 b(6.124,2.34,0,.099,1.617,1.423,cream,lit);
 b(6.056,2.338,0,.089,1.489,1.293,blue);
 glow(6.131,4.351,0,.099,3.614);
 counter(4.673,0,1.404,2.973,cream,bronze,'pendant',true);
 counter(2.301,-2.755,1.436,2.451,cream,bronze);
 for(let j=0;j<3;j++){
   b(2.015,.37+j*.212,-2.724,.423,.199,.435,blue);
   b(2.013,.374+j*.212,-2.724,.433,.214,.033,white)
 }
 // Seating niche with an oval low table and cushions along the slatted wall.
 reserve(3.406,3.714,3.078,1.307,1.341);
 b(3.444,.041,2.957,4.751,.021,3.221,0xe1d3bd,stone);
 r(3.388,.456,3.758,3.196,.562,1.241,cream);
 r(3.388,.937,4.137,3.139,.829,.467,cream);
 for(const s of [-1,1]){
   r(3.388+s*1.39,.716,3.616,.407,.658,1.006,cream);
   r(3.388+s*.867,.965,3.698,.539,.535,.221,0xcd8c72,'silk',0,-.194*s,.23)
 }
 p(3.397,.628,2.189,1.74,.107,.82,cream,stone);
 for(const x of [2.896,3.898])p(x,.35,2.21,.054,.544,.057,bronze,metal);
 reserve(3.396,2.187,1.71,.881,.659)
}

function vanCleef({b,p,finish,dome,reserve,glow,counter,bust,alcove}){
 const ebony=0x211e22;
 finish(0x27252b,0x36353c,cream,steel);
 dome(3.701,0,4.611,4.401);
 // The large inverted cone consists of luminous, overlapping crystal tiers.
 for(let j=0;j<5;j++){
   const w=1.763-.298*j,y=4.125-j*.301;
   p(3.707,y,0,w,.217,w,cream,lit);
   p(3.707,y+.115,0,w+.036,.045,w+.036,gilt,metal);
   for(let i=0;i<24;i++){
     const t=i*PI/12;
     p(3.707+.51*w*Math.cos(t),y-.067,.51*w*Math.sin(t),.063,.327,.061,i%2?0xcfd6e3:0xd1ae71,metal)
   }
 }
 for(const s of [-1,1]){
   glow(3.434,4.353,s*4.483,6.65,.047);
   for(const x of [1.22,3.37,5.526]){
     b(x,2.14,s*4.557,2.079,4.25,.248,ebony,wood);
     b(x,2.11,s*4.363,1.571,2.236,.138,0x77717b,metal);
     b(x,2.101,s*4.26,1.5,2.15,.119,0x3b414e);
     glow(x,3.123,s*4.138,1.388,.154);
     b(x,1.307,s*4.063,1.532,.069,.652,ebony);
     for(const u of [-1,0,1])bust(x+u*.444,1.344,s*4.025,u+1,u?cream:0x28273a)
   }
   reserve(3.406,s*4.093,6.341,.749,3.316);
   alcove(3.194*s,1.845,steel,black);
   counter(2.929,s*2.374,1.258,1.596,ebony,steel)
 }
 for(let j=0;j<15;j++)b(6.51,2.294,(j-7)*.247,.164,4.391,.078,0xb5a393,metal);
 p(4.624,.039,0,3.326,.016,3.326,cream,stone);
 p(4.624,.058,0,2.936,.019,2.936,0x4e4541,stone);
 counter(4.647,0,1.308,2.338,ebony,steel)
}

function laopu({b,p,o,finish,reserve,counter,down,glow}){
 const panel=0x2a1e19,bronze=0xbb833f;
 finish(0x6e432a,0xc68954,0x945e39,panel,wood);
 for(const s of [-1,1]){
   for(let j=0;j<3;j++){
     const z=s*(1.709+j*1.394);
     b(.206,1.772,z,.115,3.503,.046,panel,metal)
   }
   for(const y of [.566,1.911,3.331])b(.207,y,3.092*s,.116,.04,3.283,panel,metal);
   b(.183,3.479,s*3.211,.125,.19,3.197,panel);
   for(let j=0;j<40;j++)b(.128,3.414+(j%4)*.038,s*(1.755+j*.074),.025,.089,.008,bronze,metal);
   glow(3.518,4.348,s*4.299,6.048,.067);
   for(let i=0;i<3;i++){
     const x=1.823+1.746*i;
     b(x,2.225,s*4.628,1.618,2.435,.176,panel,wood);
     b(x,2.229,s*4.475,1.455,2.255,.135,0xe0bc87);
     for(let j=0;j<3;j++){
       const y=1.351+j*.622;
       b(x,y,4.255*s,1.368,.031,.425,panel,wood);
       glow(x,y+.498,4.245*s,1.347,.066);
       for(const k of [-1,0,1]){
         p(x+k*.421,y+.103,4.24*s,.215,.178,.215,0x5b2822);
         p(x+k*.421,y+.193,4.24*s,.239,.043,.239,gilt,metal)
       }
     }
   }
   reserve(3.513,s*4.319,5.324,.52,3.343);
   counter(3.618,s*2.223,1.354,1.917,panel,bronze);
   // Floral arrangements are based on the opening photograph.
   const z=s*3.392;
   p(.981,.583,z,.299,1.116,.299,panel,wood);
   reserve(.978,z,1.049,1.111,1.948);
   for(let j=0;j<28;j++){
     const a=j*2.4,t=.426*Math.sqrt((j+.5)/28),x=.976+t*Math.cos(a),u=z+t*Math.sin(a);
     const y=1.754-.704*t;
     b(x,y-.198,u,.019,.51,.019,0x415634);
     o(x,y,u,.224,.224,.208,[0xec867d,0xdcad72,cream,0xb53b52,0xd3ac77][j%5])
   }
 }
 counter(5.891,0,1.16,3.612,panel,bronze);
 for(let j=-9;j<=9;j++)b(6.551,2.342,.448*j,.167,4.233,.049,panel,wood)
}

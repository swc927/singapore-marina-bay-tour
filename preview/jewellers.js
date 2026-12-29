// Individually arranged galleries studied from MBS photographs in JEWELLERS.md.
// Aisle coordinates use metres from the threshold. All fixtures are built
// from the gallery's instanced materials and only loaded in active sections.
const PI=Math.PI,white=0xfffdf6,cream=0xf3e6d3,black=0x141418,gold=0xd2a363,steel=0xb9bec8;
const oak=0xbe9063,walnut=0x76432a,espresso=0x392524,blue=0x102850,scarlet=0xbd0e21;
const wood='timber',stone='stone',lit='lit',glass='glass',metal='metal';
const sides=[-1,1];
const branches=new Map([
 ['APM Monaco',apm],['Bell & Ross',bell],['Boucheron',boucheron],['Buccellati',buccellati],
 ['Chaumet',chaumet],['Chopard',chopard],['Fossil',fossil],['FRED',fred],['Graff',graff],
 ['Piaget',piaget],['Pomellato',pomellato],['Puyi Optical',puyi],['Qeelin',qeelin],['RADO',rado],
 ['Roger Dubuis',roger],['Sincere Haute Horlogerie',sincere],['SK Gold',sk],
 ['Spectacle Hut Boutique',spectacle],['Tasaki',tasaki]
]);
export function jewellers(item,kit){
 const fit=branches.get(item.name);
 if(!fit)return false;
 const {b,p,r,o,shade,glow,block}=kit;
 function footprint(x,z,w,d,h=1.47){
   shade(x,.012,z,w+.8,d+.88);
   block(x,0,z,w,d,h)
 }
 function lining(wall,ground,ceiling,trim,material=stone){
   b(3.438,.022,0,6.854,.009,9.863,ground,material);
   b(3.438,4.527,0,6.854,.065,9.833,ceiling);
   b(6.753,2.255,0,.142,4.505,9.641,wall,stone);
   b(6.631,.143,0,.081,.241,9.444,trim,material);
   block(6.631,0,0,.341,9.446,4.51);
   for(const s of sides){
     b(3.473,2.258,4.822*s,6.931,4.514,.172,wall,stone);
     b(3.457,.148,s*4.67,6.729,.194,.097,trim,metal);
     block(3.442,0,s*4.631,6.576,.403,4.551);
     for(let j=0;j<5;j++){
       const x=1.012+j*1.212;
       p(x,4.473,s*3.043,.137,.047,.137,trim,metal);
       p(x,4.439,s*3.043,.084,.028,.084,white,lit)
     }
   }
 }
 function desk(x,z,w,d,h,base,top,legs=false){
   footprint(x,z,w,d,h+.5);
   if(legs){
     for(const s of sides)for(const q of sides)
       b(x+s*(w/2-.075),h*.5,z+q*(d/2-.074),.078,h,.081,base,metal);
     b(x,.161,z,w-.142,.074,.064,base,metal)
   }else{
     b(x,h*.469,z,w-.121,h*.86,d-.127,base,wood);
     b(x,.144,z,w-.158,.211,d-.147,base,metal);
     b(x,h-.148,z,w-.117,.066,d-.113,top,metal)
   }
   b(x,h-.051,z,w,.102,d,top,stone)
 }
 // Watch cushion, strap, bezel and dial are independent geometry.
 function display(x,y,z,k,casework,detail=false){
   const face=[0x222125,0xf7f3e6,0x1b2c49,0x394141][k%4];
   const strap=[black,walnut,steel,0x2b2525][k%4];
   b(x,y+.117,z,.153,.216,.144,0xd7c4a5);
   b(x-.081,y+.131,z,.04,.221,.073,strap);
   p(x-.096,y+.147,z,.143,.038,.143,casework,metal,0,PI/2);
   p(x-.124,y+.147,z,.117,.019,.117,face,metal,0,PI/2);
   for(const s of sides)b(x-.139,y+.162,z+s*.016,.008,.049,.006,k%4===1?black:white,'silk',0,0,s*.824);
   if(!detail)return;
   for(let j=0;j<12;j++){
     const a=PI*j/6;
     b(x-.137,y+.147+.046*Math.cos(a),z+.046*Math.sin(a),.008,.012,.005,casework,metal,0,0,-a)
   }
   p(x-.107,y+.148,z+.079,.021,.024,.021,casework,metal,0,0,PI/2)
 }
 function vitrine(x,z,w,d,base,trim,top=cream,legs=false){
   desk(x,z,w,d,.919,base,trim,legs);
   b(x,.948,z,w-.096,.051,d-.086,top);
   b(x,1.14,z,w-.022,.417,d-.018,0xd7edf3,glass);
   for(const s of sides){
     b(x+s*(w*.5-.018),1.347,z,.031,.028,d,trim,metal);
     b(x,1.348,z+s*(d*.5-.016),w,.028,.027,trim,metal);
     for(const q of sides)b(x+s*(w*.5-.02),1.139,z+q*(d*.5-.018),.024,.408,.023,trim,metal)
   }
   const n=Math.max(1,Math.floor(d/.296));
   for(let i=0;i<n;i++)display(x,.978,z+(i-(n-1)/2)*d*.861/n,i,trim,i===Math.floor(n*.5))
 }
 function niche(z,w,frame,back,two=false){
   b(6.468,2.196,z,.31,2.547,w,frame,wood);
   b(6.28,2.186,z,.078,2.328,w-.147,back);
   glow(6.145,3.273,z,.377,w-.187);
   for(const y of two?[1.373,2.153]:[1.728]){
     b(6.089,y,z,.547,.063,w-.141,frame,metal);
     const n=Math.floor(w/.394);
     for(let j=0;j<n;j++)display(6.042,y+.037,z+(j-(n-1)/2)*.368,j,steel)
   }
   footprint(6.169,z,.727,w,3.445)
 }
 function chair(x,z,c,wide=false){
   if(wide){
     r(x,.474,z,.951,.705,.971,c);
     for(const s of sides)r(x,.757,z+s*.411,.936,.392,.184,c)
   }else for(const s of sides)for(const q of sides)
     b(x+.216*s,.246,z+.207*q,.046,.419,.046,espresso,wood);
   r(x,.506,z,.617,.164,.61,c);
   r(x-(wide?.384:.252),.863,z,.129,.766,wide?.955:.612,c,'silk',0,.139);
   footprint(x,z,wide?1.008:.69,wide?1.013:.676,1.274)
 }
 // Some stores show a watch or a large dial mounted on the rear wall.
 function dial(x,y,z,d,rim,face,c,strap=false){
   if(strap)b(x+.071*d,y,z,.087*d,d*1.797,d*.633,black,metal);
   p(x,y,z,d,d*.082,d,rim,metal,0,PI/2);
   p(x-.048*d,y,z,d*.887,.047*d,d*.887,face,metal,0,PI/2);
   for(let j=0;j<48;j++){
     const a=PI*j/24;
     b(x-.077*d,y+.372*d*Math.cos(a),z+.372*d*Math.sin(a),.024*d,(j%4?.019:.094)*d,.021*d,c,j%4?'silk':lit,0,0,a)
   }
   for(const s of sides)b(x-.089*d,y+.069*d,z+s*.128*d,.029*d,.322*d,.022*d,c,metal,0,0,s*1.097);
   p(x-.117*d,y,z,.072*d,.053*d,.072*d,rim,metal,0,PI/2)
 }
 function hoop(x,y,z,d,color){
   for(let j=0;j<32;j++){
     const t=j*PI/16;
     b(x+d*.5*Math.cos(t),y,z+d*.5*Math.sin(t),d*.101,.05,.052,color,lit,PI/2-t)
   }
 }
 function stripes(z,x,w,n,c){
   for(let i=0;i<n;i++)b(x+((i+.5)/n-.5)*w,2.223,z,.039,4.384,.071,c,wood)
 }
 function frame(x,y,z,w,h,c,trim){
   const sign=Math.sign(z);
   b(x,y,z,w,h,.089,trim,metal);
   b(x,y,z-sign*.061,w-.129,h-.127,.066,c,stone)
 }
 function rug(x,z,w,d,c){
   b(x,.031,z,w,.006,d,c)
 }
 // Raised collar, curved bust, individual chain links and pendant.
 function bust(x,y,z,tone,jewel=white){
   b(x,y+.024,z,.236,.048,.274,tone);
   o(x,y+.178,z,.19,.284,.293,tone);
   p(x,y+.29,z,.112,.082,.14,tone);
   for(let i=-6;i<=6;i++){
     const t=i/6;
     o(x-.096+.036*t*t,y+.146+.123*t*t,z+t*.104,.018,.022,.019,jewel===white?white:gold,metal)
   }
   o(x-.095,y+.123,z,.031,.044,.033,jewel,metal)
 }
 function rings(x,y,z,tone){
   b(x,y+.017,z,.233,.034,.19,tone);
   for(let i=0;i<3;i++){
     const u=z+(i-1)*.061;
     p(x,y+.061,u,.056,.049,.055,gold,metal);
     o(x,y+.092,u,.041,.041,.046,[0x126264,0x24253e,0xaba0b2][i],metal)
   }
 }
 function jewels(x,z,w,d,base,trim,c=cream,style=0,gem=white){
   if(style===2){
     footprint(x,z,w,d);
     p(x,.445,z,w*.86,.878,d*.86,base,metal);
     p(x,.904,z,w,.077,d,trim,metal);
     p(x,.957,z,w*.96,.034,d*.96,c);
     p(x,1.198,z,w,.458,d,0xddeefa,glass)
   }else{
     desk(x,z,w,d,.919,base,trim,style===1);
     b(x,.951,z,w-.034,.066,d-.035,c);
     b(x,1.21,z,w-.02,.452,d-.02,0xddeefa,glass);
     for(const s of sides){
       b(x+s*(w/2-.02),1.433,z,.035,.029,d,trim,metal);
       b(x,1.433,z+s*(d/2-.02),w,.029,.035,trim,metal)
     }
   }
   const n=Math.max(1,Math.floor(d/.37));
   for(let j=0;j<n;j++){
     const u=z+(j-(n-1)*.5)*.365;
     if(j%2||n===1)bust(x,.985,u,c,gem);else rings(x,.985,u,c)
   }
 }
 function salon(z,width,edging,back,tone,jewel=white){
   b(6.5,2.059,z,.31,2.47,width,edging,metal);
   b(6.303,2.069,z,.1,2.294,width-.167,back);
   b(6.075,1.29,z,.565,.074,width-.152,edging,metal);
   glow(6.084,3.132,z,.561,width-.19);
   const n=Math.floor((width-.2)/.453);
   for(let i=0;i<n;i++){
     const h=i%2?.181:.059,u=z+(i-(n-1)*.5)*.45;
     b(6.057,1.328+h/2,u,.294,h,.341,tone);
     bust(6.057,1.328+h,u,tone,jewel)
   }
   footprint(6.18,z,.806,width,3.28)
 }
 function drops(x,z,n,c,broad=.154){
   for(let i=0;i<n;i++){
     const y=3.16+(i%3)*.187,u=z+(i-(n-1)*.5)*.295;
     p(x,(y+4.5)/2,u,.018,4.5-y,.018,c,metal);
     p(x,y+.121,u,.071,.145,.071,c,metal);
     o(x,y,u,broad,.203,broad,cream,lit)
   }
 }
 function glasses(x,z,count,trim){
   b(x,1.873,z,.158,2.774,1.621,trim,metal);
   b(x-.099,1.876,z,.059,2.614,1.484,white);
   glow(x-.247,3.094,z,.289,1.43);
   footprint(x-.116,z,.49,1.642,3.202);
   for(let j=0;j<count;j++){
     const y=.79+j*(2.318/count);
     b(x-.216,y,z,.28,.026,1.423,trim,metal);
     for(let k=0;k<4;k++){
       const u=z+(k-1.5)*.315,c=[black,gold,0x562e20,steel][(j+k)%4];
       b(x-.32,y+.088,u,.022,.015,.058,c,metal);
       for(const s of sides){
         o(x-.32,y+.071,u+s*.062,.03,.106,.115,c,metal);
         o(x-.331,y+.071,u+s*.062,.018,.087,.097,k%3===0?0x2b3540:0xb9cad4,metal);
         b(x-.245,y+.093,u+s*.113,.161,.014,.012,c,metal)
       }
     }
   }
 }
 fit({...kit,footprint,lining,desk,display,vitrine,niche,chair,dial,hoop,stripes,frame,rug,bust,rings,jewels,salon,drops,glasses});
 return true
}
function apm({lining,b,jewels,frame,glow,rug,sign}){
 lining(0x98653e,0x9f6844,0x9f6032,espresso,wood);
 rug(3.72,0,5.41,6.51,0x182541);
 for(let j=0;j<47;j++)b(3.371,4.461,(j-23)*.176,6.405,.061,.063,walnut,wood);
 for(const s of sides){
   glow(3.415,4.409,s*4.179,6.28,.069);
   for(let j=0;j<3;j++){
     frame(1.154+j*1.839,2.153,s*4.607,1.61,1.819,s===1?black:oak,gold);
     jewels(1.154+j*1.839,s*3.932,1.498,.813,espresso,black,cream)
   }
   jewels(2.886,s*2.201,1.245,2.135,black,oak,white,1)
 }
 b(6.559,2.187,0,.166,3.784,6.426,black);
 sign?.('apm',6.427,2.649,0,1.24,.539,-PI/2,'#141418','#fafafa')
}
function bell({lining,b,niche,vitrine,frame,chair,desk,sign}){
 lining(0xe7e3de,0xeae4dd,white,black);
 b(6.573,2.281,-1.07,.208,4.377,6.733,oak,wood);
 for(let i=0;i<4;i++)niche(-3.34+i*1.454,1.294,walnut,oak);
 for(const s of sides){
   frame(2.6,2.182,s*4.614,4.752,3.897,black,black);
   for(let j=0;j<23;j++)b(.4+.194*j,1.766+.665*Math.sin(j*.134),s*4.503,.209,1.254,.028,[0x14334c,0x1a4051,0x1b4250][j%3]);
   vitrine(1.995,s*3.428,2.671,1.03,black,black,cream,true)
 }
 desk(4.932,-1.405,1.02,2.634,.793,black,walnut,true);
 chair(3.831,-1.967,black);
 sign?.('Bell & Ross',2.414,2.843,-4.457,2.012,.452,0,'#141418','#ffffff')
}
function boucheron({lining,p,b,jewels,salon,hoop,chair,desk,frame}){
 lining(0xeadaca,0xe6d4c0,cream,espresso);
 p(3.468,.03,-2.22,4.372,.006,3.878,0x285369);
 hoop(3.468,4.137,-2.22,2.063,white);
 for(let j=0;j<23;j++){
   const a=j*PI*2/23;
   p(3.468+Math.sin(a),4.19,-2.22+Math.cos(a),.145,.597,.159,white,lit)
 }
 jewels(3.468,-2.22,1.218,1.452,0x7a2824,espresso,white);
 salon(-2.22,2.147,espresso,cream,white);
 for(const s of sides){
   b(6.548,2.194,-2.22+s*1.644,.134,3.696,.994,oak,wood);
   p(6.429,2.131,-2.22+s*1.644,.728,.096,.728,0x32607b,metal,0,PI/2)
 }
 frame(3.822,2.269,4.588,3.951,2.823,0xf4d6c4,espresso);
 desk(4.514,2.825,1.185,2.315,.837,espresso,walnut,true);
 for(const z of [2.197,3.381])chair(3.54,z,0x962a31)
}
function buccellati({lining,b,frame,jewels,salon}){
 lining(0xd4b99b,0xa98260,cream,0x625044,wood);
 for(let i=0;i<13;i++)b(.35+i*.489,.028,0,.009,.002,9.138,walnut,wood);
 for(const s of sides){
   for(let i=0;i<9;i++)b(.68+i*.676,2.166,s*4.57,.146,4.266,.228,espresso,wood);
   for(const x of [1.51,3.381,5.331]){
     frame(x,2.206,s*4.455,1.515,2.838,cream,gold);
     jewels(x,s*3.766,1.292,.96,espresso,gold,cream)
   }
   salon(s*2.104,2.412,walnut,cream,white)
 }
 jewels(4.69,0,1.185,2.424,espresso,gold,cream,1)
}
function chaumet({lining,b,p,chair,jewels,hoop,salon,rug,desk}){
 lining(0xd7c5ae,0xd7bfaa,cream,oak);
 rug(3.794,0,5.581,7.806,0xdcc5b3);
 for(const d of [1.329,2.084,2.875]){
   hoop(3.563,3.854+d*.112,0,d,gold);
   for(let j=0;j<24;j++)p(3.563+d*.5*Math.cos(j*PI/12),3.815+d*.116,d*.5*Math.sin(j*PI/12),.097,.288,.095,cream,lit)
 }
 b(6.501,2.278,2.288,.33,4.33,4.35,blue);
 salon(2.263,2.974,gold,blue,cream);
 jewels(2.624,2.42,1.555,2.351,0xb6a593,gold,cream,2);
 jewels(5.012,-2.206,1.435,1.458,gold,cream,white,2);
 desk(2.765,-3.357,1.133,2.272,.841,oak,white,true);
 for(const z of [-2.863,-3.818])chair(1.821,z,blue)
}
function chopard({lining,b,p,jewels,frame,chair,salon}){
 lining(0xd7be9b,0xad8051,cream,espresso,wood);
 for(let j=0;j<7;j++)for(let k=0;k<9;k++){
   const x=.543+j*.924,z=(k-4)*.978;
   b(x,.029,z,.888,.003,.936,espresso,wood);
   b(x,.032,z,.704,.003,.75,0xcb9b65,wood)
 }
 for(const s of sides){
   for(const x of [1.365,3.58,5.794]){
     frame(x,2.09,4.612*s,1.846,2.519,cream,walnut);
     p(x,3.463,s*4.265,.296,.362,.288,cream,lit)
   }
   jewels(2.731,s*3.764,2.443,1.123,walnut,gold,white);
   chair(2.515,s*2.526,0x853334,true);
   salon(2.31*s,2.862,espresso,cream,white)
 }
}
function fossil({lining,b,vitrine,niche,frame,sign,dial}){
 lining(0xd9d6d2,0xc49c76,0x454341,black,wood);
 for(let j=0;j<3;j++)niche(-3.149+j*1.963,1.857,white,white,true);
 b(6.51,2.195,2.936,.198,3.75,2.589,black,metal);
 for(let j=0;j<9;j++)for(let k=0;k<12;k++)b(6.37,.655+k*.274,1.89+j*.254,.076,.228,.209,[0x9b6840,0xbaa17d,black,0x264752,0xeddbbe,0x892f26][(j*11+k*k+Math.floor(k*.42))%6],wood);
 for(const s of sides){
   vitrine(2.715,2.775*s,1.359,2.62,walnut,steel,cream);
   frame(2.715,2.246,s*4.601,4.372,2.12,white,steel)
 }
 dial(6.006,2.734,-1.078,1.072,black,black,white);
 sign?.('CUSTOM SHOP',6.274,3.063,2.97,2.036,.464,-PI/2,'#18181b','#fffcf4')
}
function fred({lining,b,p,jewels,desk,chair,rug,frame,salon}){
 lining(0xe3ceba,0xd9c0a0,white,cream,wood);
 b(6.526,1.405,0,.214,2.773,3.011,0x007566);
 p(6.526,2.655,0,3.011,.215,3.011,0x007566,'silk',0,PI/2);
 for(const s of sides)salon(s*2.887,2.057,gold,cream,cream);
 jewels(4.815,0,1.427,2.157,0x007667,gold,white,2);
 rug(3.088,2.688,4.742,3.252,0xbfb6a3);
 desk(3.225,2.729,1.124,2.063,.814,oak,cream,true);
 for(const z of [2.112,3.231])chair(2.144,z,0x174647,true);
 frame(3.575,2.213,-4.611,4.438,3.154,0x357978,gold);
 jewels(3.436,-3.484,2.982,1.264,oak,cream,white)
}
function graff({lining,b,p,o,hoop,jewels,salon,chair,frame}){
 lining(0xa9c8bd,0xede6da,white,steel);
 for(let j=0;j<25;j++){
   const t=(j-12)*.069;
   b(5.284+1.363*Math.cos(t),2.249,5.51*Math.sin(t),.097,4.429,.436,j%2?0x89aba0:0x91b2a5,'silk',t*.271)
 }
 hoop(3.49,4.378,0,5.922,white);
 salon(0,2.431,steel,0xb3cdbd,cream);
 for(let j=0;j<18;j++){
   const t=j*PI/9,u=3.286+.567*Math.cos(t),v=.547*Math.sin(t),a=3.416+.163*Math.sin(t*4);
   p(u,(4.48+a)/2,v,.012,4.48-a,.012,gold,metal);
   o(u,a,v,.284,.298,.304,white,lit)
 }
 for(const s of sides){
   p(2.613,2.212,s*4.553,2.417,4.363,1.229,s===1?0x8fa69c:0x0e4449);
   frame(2.632,2.487,s*3.922,.967,1.688,black,white);
   for(let j=0;j<19;j++){
     const t=j*PI/18;
     o(2.63+.295*Math.cos(t),2.779-.709*Math.sin(t),s*3.812,.031,.031,.034,white,metal)
   }
 }
 for(const s of sides){
   jewels(2.036,s*2.926,1.473,2.47,0xb5c9c0,steel,white,2);
   jewels(4.967,s*2.138,1.407,1.8,cream,gold,cream,2);
   chair(4.94,s*3.725,0xb5c4ab,true)
 }
}
function piaget({lining,b,p,jewels,salon,drops,rug,frame,chair}){
 lining(white,0xc59965,white,black,wood);
 rug(4.267,0,4.325,7.808,0xd1c5b6);
 for(const s of sides){
   jewels(1.534,s*2.524,1.143,2.025,black,gold,white,1);
   jewels(4.242,s*2.417,1.356,2.425,black,black,white);
   drops(1.534,s*2.515,6,black);
   frame(3.231,2.131,s*4.574,3.148,2.89,cream,black);
   salon(2.616*s,1.817,gold,white,black)
 }
 for(let i=0;i<29;i++){
   const t=(i-14)*PI/28;
   b(6.541,1.817+Math.cos(t)*.766,Math.sin(t)*.766,.109,1.216,.029,gold,metal,0,0,t)
 }
 p(6.472,1.829,0,.517,.129,.517,gold,metal,0,PI/2)
}
function pomellato({lining,b,p,jewels,rings,desk,frame}){
 lining(0xb92825,0xe0c4aa,cream,0xc9895e);
 for(const s of sides){
   const z=s*2.566;
   b(6.434,2.111,z,.351,3.46,3.12,gold,metal);
   b(6.232,2.135,z,.114,3.224,2.871,0xb2362e);
   for(let i=-5;i<=5;i++)b(6.104,2.077,z+i*.245,.079,3.015,.03,0xd5ad69,metal);
   jewels(5.855,z,.965,2.533,oak,gold,0xe8c99f);
   jewels(1.921,z,1.52,2.583,0xa82d24,gold,cream,2,0x1d7b7c);
   frame(3.382,2.325,s*4.605,3.879,2.981,0xc24531,gold)
 }
 desk(4.885,0,1.059,1.943,.811,walnut,cream,true);
 for(let i=-2;i<=2;i++)rings(4.853,.814,.275*i,0xf6dbaf)
}
function puyi({lining,b,p,o,desk,glasses,rug,chair,frame}){
 lining(0xdecfb8,0xe7decf,white,0xaf9470);
 for(let j=-2;j<=2;j++)glasses(6.449,j*1.624,4,0xb69e7b);
 desk(2.97,-2.859,1.026,3.318,.862,0xb6946c,cream);
 for(const z of [-3.764,-2.922,-2.08]){
   p(1.882,.088,z,.45,.092,.451,steel,metal);
   p(1.882,.321,z,.072,.482,.072,steel,metal);
   p(1.882,.573,z,.513,.127,.511,0xbca88e);
   b(2.976,1.011,z,.095,.31,.437,cream,metal,0,-.132)
 }
 rug(2.793,2.985,4.452,3.159,0xcfb792);
 frame(2.851,2.386,4.516,2.388,1.737,0x789897,white);
 chair(2.663,2.739,0xcdbc9f,true);
 p(4.748,.402,3.375,.691,.738,.691,cream,stone);
 p(4.748,1.293,3.375,.087,1.634,.087,walnut,wood);
 for(let j=0;j<12;j++){
   const a=j*PI/6;
   o(4.747+.266*Math.sin(a),1.961+.21*Math.cos(3*a),3.375+.286*Math.cos(a),.456,.623,.45,j%2?0x324827:0x465734)
 }
}
function qeelin({lining,b,p,sign,jewels,drops,hoop}){
 lining(0xd8ad82,0xdfccaf,espresso,gold);
 // The kiosk's circular overhead rail is reduced to fit the gallery.
 hoop(4.181,3.959,0,4.746,gold);
 for(const s of sides){
   b(6.466,2.069,s*1.922,.323,3.816,2.029,0xa7191f);
   drops(5.687,s*2.645,3,gold);
   jewels(4.543,s*2.427,1.124,2.252,0xa48057,gold,black,1,scarlet);
   jewels(1.457,s*2.035,1.172,1.639,scarlet,gold,cream,2,scarlet)
 }
 b(6.46,2.079,0,.316,3.829,1.879,black);
 sign?.('Qeelin',6.27,3.154,0,1.512,.399,-PI/2,'#141418','#fff7ec');
 jewels(5.551,0,.969,1.287,black,gold,black,0,scarlet)
}
function rado({lining,b,p,vitrine,display,footprint,niche,dial,frame,sign}){
 lining(0xcec1ab,0xebdfcb,white,black);
 for(let i=0;i<42;i++)b(6.521,2.256,(i-20.5)*.21,.135,4.383,.069,0x766050,wood);
 for(const z of [-3.124,-1.13,.865])niche(z,1.725,steel,cream,true);
 dial(6.156,2.352,2.959,1.688,cream,white,black,true);
 for(const s of sides){
   frame(3.888,2.189,s*4.559,4.125,2.926,black,espresso);
   vitrine(3.957,s*2.727,1.264,2.617,black,steel,cream);
   for(const z of [1.764,2.845]){
     const u=z*s;
     footprint(1.271,u,.637,.633,1.985);
     b(1.271,.719,u,.562,1.408,.544,0xbba885,metal);
     b(1.271,1.373,u,.596,.194,.594,black);
     b(1.271,1.725,u,.595,.51,.592,0xc8dbdb,glass);
     display(1.271,1.476,u,0,steel,true);
     sign?.('RADO',.965,1.382,u,.476,.133,-PI/2,'#141418','#ffffff')
   }
 }
}
function roger({lining,b,vitrine,rug,chair,desk,frame,glow}){
 lining(0xb2a598,0xc3b9ac,0xe4ded7,0x585554);
 rug(3.928,0,5.105,6.165,0x746965);
 for(let i=0;i<12;i++){
   const t=i*PI/6,y=2.254+Math.cos(t)*1.189,z=Math.sin(t)*1.189;
   b(6.544,y,z,.1,1.869,.195,0xa9a098,stone,0,0,t);
   b(6.481,y,z,.034,1.85,.034,cream,lit,0,0,t)
 }
 b(6.276,2.254,0,.416,.702,.71,black,metal,0,0,.31);
 b(6.049,2.254,0,.054,.584,.606,scarlet,lit,0,0,.31);
 vitrine(4.419,0,1.155,3.273,0x514745,steel,scarlet);
 for(const s of sides){
   for(const x of [1.275,3.053]){
     frame(x,2.027,s*4.585,1.261,1.405,scarlet,black);
     vitrine(x,s*3.766,.881,1.01,black,steel,scarlet,true)
   }
   chair(5.462,s*2.845,0x79695e)
 }
}
function sincere({lining,b,niche,vitrine,chair,desk,display,dial}){
 lining(0xd3c2ab,0x94633e,white,walnut,wood);
 for(let i=0;i<22;i++)b(3.31,.029,(i-10.5)*.412,6.563,.002,.014,espresso,wood);
 for(let j=-2;j<=2;j++)niche(j*1.713,1.538,espresso,0x423a34,true);
 for(const s of sides){
   for(const x of [1.021,2.182,3.343]){
     vitrine(x,s*3.327,.742,.756,0xb79171,0xb79171,cream,true)
   }
   desk(4.94,s*2.07,.976,2.089,.782,walnut,oak,true);
   chair(3.985,s*2.139,0x563428);
   display(4.831,.786,s*2.111,1,gold,true)
 }
 dial(5.847,2.806,0,.958,gold,black,gold)
}
function sk({lining,b,jewels,glow,frame}){
 lining(0x583726,0xc6ac8d,cream,walnut);
 for(let i=-1;i<=1;i++){
   const z=i*2.931;
   for(let j=0;j<2;j++)for(const s of sides){
     const y=1.973+j*.889,u=z+.589*s;
     b(6.442,y,u,.278,.849,1.15,gold,metal);
     b(6.269,y,u,.089,.778,1.052,0xb4141d);
     for(let k=-3;k<=3;k++)for(const t of sides)b(6.212,y+.064,u+k*.129+t*.028,.018,.483,.015,gold,metal,0,0,t*.108);
     glow(6.207,y+.346,u,.211,1.01)
   }
   jewels(5.87,z,.927,2.379,walnut,gold,scarlet)
 }
 for(const s of sides){
   jewels(2.561,2.619*s,1.255,2.764,steel,steel,cream);
   frame(2.585,2.303,4.585*s,3.735,3.096,0x792937,steel)
 }
}
function spectacle({lining,b,glasses,frame,desk,chair,glow}){
 lining(0xe9e2d7,0xc7b69f,black,steel);
 for(const s of sides){
   for(const z of [1.095,2.764])glasses(6.46,z*s,7,white);
   for(let j=0;j<3;j++){
     frame(1.351+j*1.814,2.312,4.593*s,1.591,2.481,j%2?0x9c9381:0x433d3b,black);
     glow(1.351+j*1.814,3.631,4.329*s,1.621,.265)
   }
   desk(3.157,2.827*s,1.082,2.755,.856,black,white);
   for(const z of [2.241,3.242])chair(2.139,z*s,0x756555)
 }
}
function tasaki({lining,b,p,salon,jewels,frame,sign}){
 lining(0x828a94,0xded8cc,white,steel);
 for(let j=-4;j<5;j++)b(6.6,2.253,j*1.022,.124,4.403,.017,steel,metal);
 for(let j=0;j<5;j++)b(6.6,.211+j*.976,0,.113,.012,9.273,steel,metal);
 for(const s of sides){
   salon(2.667*s,1.963,black,white,white);
   jewels(2.443,s*2.959,1.174,1.735,0x858891,steel,cream,1);
   frame(3.195,2.317,4.616*s,3.363,2.629,0x353c47,steel);
   for(let i=0;i<18;i++){
     const a=i*PI/17;
     p(3.195+Math.cos(a)*1.219,2.961-Math.sin(a)*1.332,4.515*s,.141,.141,.141,white,metal)
   }
 }
 sign?.('TASAKI',6.493,2.988,0,2.334,.533,-PI/2,'#828a94','#fffef8')
}

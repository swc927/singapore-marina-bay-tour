// Individually arranged galleries studied from MBS photographs in HOROLOGY.md.
// Aisle coordinates use metres from the threshold. All fixtures are built
// from the gallery's instanced materials and only loaded in active sections.
const PI=Math.PI,white=0xfffdf6,cream=0xf3e6d3,black=0x141418,gold=0xd2a363,steel=0xb9bec8;
const oak=0xbe9063,walnut=0x76432a,espresso=0x392524,blue=0x102850,scarlet=0xbd0e21;
const wood='timber',stone='stone',lit='lit',glass='glass',metal='metal';
const sides=[-1,1];
const branches=new Map([
 ['Breitling',hangar],['Omega',omega],['Patek Philippe',patek],
 ['Swarovski',facets],['Swatch',swatch],['G-SHOCK Casio Premium',casio],
 ['IWC Schaffhausen',iwc],['Jaeger-LeCoultre',lattice],['Longines',longines],
 ['Panerai',panerai],['TAG Heuer',racing],['Tissot',tissot],['Tudor',tudor],
 ['Vacheron Constantin',vacheron],['Zenith',zenith],['Oakley',sports],
 ['OWNDAYS',eyewear],['SUNS',suns],['Mikimoto',pearls],['Pandora',charms],
 ['Franck Muller',muller],['Breguet',breguet],['Blancpain',blancpain]
]);

export function horology(item,kit){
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
 fit({...kit,footprint,lining,desk,display,vitrine,niche,chair,dial,hoop,stripes,frame,rug});
 return true
}

function hangar({b,p,lining,frame,glow,dial,vitrine,desk,display,footprint,rug}){
 lining(0x48382e,0x9a5c39,0x262426,black,wood);
 for(let i=0;i<17;i++)b(3.421,.028,(i-8)*.526,6.815,.002,.009,0x4b3229);
 for(let j=0;j<13;j++)b(6.551,2.183,(j-6)*.668,.123,4.303,.061,black,metal);
 for(let j=0;j<7;j++)b(6.521,.614+j*.538,0,.187,.073,8.361,black,metal);
 for(let j=0;j<3;j++){
   const x=1.21+j*2.184;
   b(x,4.36,0,.078,.169,9.347,black,metal);
   frame(x,2.141,-4.576,2.011,3.802,0x727275,black);
   for(let i=0;i<4;i++)b(x,1.077+i*.752,-4.447,2.08,.036,.102,black,metal)
 }
 for(let j=0;j<10;j++)b(3.306,1.271+j*.279,4.584,5.732,.018,.041,0x846048,stone);
 dial(6.29,2.695,2.791,1.496,gold,black,0xffb712);
 vitrine(3.147,-3.909,4.62,1.073,black,steel,black,true);
 vitrine(3.212,3.944,4.146,1.139,espresso,black,oak);
 desk(5.736,0,1.089,3.535,1.171,espresso,walnut);
 for(let i=0;i<9;i++)display(5.688,1.176,(i-4)*.354,i,steel);
 rug(2.711,0,3.415,4.586,0xd0ac8b);
 for(const s of sides){
   b(2.747,.359,s*1.778,1.233,.627,1.041,0x85452f,wood);
   for(let j=0;j<5;j++)b(2.26+j*.245,.719,s*1.778,.226,.137,.993,0x905239);
   footprint(2.747,s*1.778,1.233,1.041);
   glow(3.415,4.329,s*3.474,6.283,.047)
 }
}

function omega({b,lining,frame,rug,niche,vitrine,chair,glow}){
 lining(cream,0xe2d0ac,white,oak);
 rug(3.783,.121,5.861,7.921,0x931629);
 for(const s of sides){
   b(3.333,2.217,4.552*s,1.023,4.424,.221,0x4b4741,metal);
   for(const x of [1.371,5.319])frame(x,2.264,4.604*s,2.199,1.449,0x84655d,oak);
   niche(2.565*s,2.633,oak,white);
   vitrine(1.753,s*2.876,1.285,2.513,oak,cream,white);
   vitrine(4.443,s*2.747,1.552,2.708,oak,cream,white);
   glow(3.307,4.448,s*3.806,6.186,.062)
 }
 b(6.558,2.137,0,.171,2.804,2.258,walnut,wood);
 chair(5.14,-.837,0xc4524d)
}

function patek({b,p,lining,frame,niche,chair,desk,vitrine,footprint,glow}){
 lining(0xe2d5bd,0xcabcac,espresso,walnut);
 const x=3.944,z=2.385;
 p(x,4.053,z,.028,.868,.028,black,metal);
 for(let i=0;i<21;i++){
   const a=i*2.4,t=.692*Math.sqrt(i/21);
   b(x+t*Math.cos(a),3.327+t*.579,z+t*Math.sin(a),.125,.593,.129,i%3?white:gold,i%3?lit:metal,a)
 }
 p(x,.047,z,2.731,.027,2.731,0x756860);
 p(x,.475,z,.175,.876,.175,espresso,wood);
 p(x,.929,z,1.126,.076,1.126,walnut,wood);
 footprint(x,z,1.151,1.151);
 chair(2.822,z,0x302929);chair(5.033,z,0x302929);
 frame(3.449,2.423,4.626,3.546,2.363,0xd8b79b,gold);
 for(let i=0;i<13;i++)b(2+.249*i,2.419+.357*Math.cos(i),4.508,.026,1.27,.021,espresso,wood,0,Math.sin(i));
 vitrine(3.252,-3.122,2.952,1.517,walnut,gold);
 for(const u of [-3.268,-1.382,.507])niche(u,1.822,walnut,0xefcb87,true);
 b(6.446,2.113,3.076,.216,4.204,2.205,espresso,wood);
 for(let j=0;j<4;j++)b(6.313,1.053+j*.726,3.032,.053,.026,2.026,gold,metal);
 glow(3.446,4.423,-4.346,6.11,.079)
}

function casio({b,p,lining,frame,glow,vitrine,dial,niche,desk}){
 lining(0xe2ded4,0x545354,0x1d1a19,black);
 b(3.448,4.474,2.318,6.818,.049,4.561,white);
 for(let j=0;j<15;j++)b(.385+j*.392,4.349,-2.277,.089,.16,4.603,black,metal);
 for(const x of [1.245,3.435,5.496])frame(x,2.554,-4.59,1.948,2.397,0x3f342b,black);
 dial(6.463,2.522,2.634,2.071,black,white,black,true);
 niche(0,2.013,black,cream,true);
 niche(-2.766,2.418,black,0x292823,true);
 for(const s of sides){
   vitrine(2.536,s*2.405,1.314,2.01,0x313138,steel,black);
   for(let i=0;i<3;i++)b(1.841,.514,s*2.407+(i-1)*.45,.038,.779,.049,steel,metal)
 }
 vitrine(4.824,0,1.081,2.472,black,steel,black);
 glow(3.516,4.21,-2.663,6.292,.067)
}

function iwc({b,p,lining,vitrine,niche,glow,dial,frame,chair}){
 lining(0xf4efe6,0xe9dbbf,white,black);
 for(const s of sides){
   glow(3.457,4.441,s*3.717,5.899,.119);
   glow(3.457+s*2.903,4.443,0,.118,7.421);
   frame(3.436,2.285,4.596*s,5.947,3.956,espresso,black);
   for(let i=0;i<3;i++){
     const x=1.624+i*1.779;
     frame(x,2.638,4.441*s,1.631,1.379,i===1?0x77675e:cream,black)
   }
   vitrine(3.427,s*3.839,5.735,1.092,walnut,black,cream,true);
   niche(3.256*s,1.945,espresso,cream,true);
   for(let j=0;j<7;j++)b(6.264,2.184,s*.278*j,.059,3.278,.043,steel,metal)
 }
 dial(6.032,2.52,0,1.896,steel,0x5c534b,white);
 vitrine(4.561,0,1.225,2.793,espresso,black,white,true);
 chair(2.226,2.362,0x1b4639)
}

function lattice({b,lining,vitrine,niche,hoop,frame,glow}){
 lining(0xb6926d,0xdac1a1,0xffeedd,0x6d4d2f);
 for(const s of sides){
   for(let i=0;i<18;i++)b(.334,1.853,s*(1.776+i*.163),.058,3.616,.033,0x71543b,metal);
   vitrine(1.284,s*3.121,.988,2.449,black,gold,blue,true);
   vitrine(4.053,s*2.923,1.546,2.845,espresso,gold,cream,true);
   frame(3.218,2.295,4.629*s,4.795,3.958,cream,gold);
   glow(3.437,4.376,s*4.146,6.527,.064);
   niche(2.915*s,1.783,espresso,cream,true)
 }
 for(let j=0;j<3;j++)hoop(3.057+j*.66,3.391+j*.303,(j-1)*1.259,1.917,gold);
 b(6.573,2.264,0,.174,4.385,3.488,white,lit);
 b(6.459,2.173,0,.124,2.75,1.797,black,metal)
}

function longines({b,p,o,lining,chair,frame,desk,niche,vitrine,rug,glow}){
 lining(espresso,0xd9c9ac,cream,espresso);
 rug(4.424,-2.318,3.58,3.743,0xaa9b82);
 for(const s of sides){
   frame(3.371,2.211,s*4.621,5.628,3.544,0x4d2d22,walnut);
   for(const x of [1.938,3.302,4.665])frame(x,2.413,s*4.501,1.192,1.314,cream,black);
   glow(3.296,4.288,s*4.369,6.117,.051)
 }
 for(const z of [-3.324,-1.186,1.239])niche(z,1.969,espresso,white,true);
 chair(3.475,-2.902,cream,true);chair(4.987,-1.734,cream,true);
 vitrine(1.524,-2.688,1.086,2.277,espresso,steel,cream,true);
 vitrine(3.828,3.358,1.211,2.21,black,steel);
 chair(2.643,3.234,black);
 p(5.641,.778,3.347,.366,1.476,.366,white);
 for(let i=0;i<11;i++){
   const a=i*2.401;
   o(5.65+.25*Math.cos(a),1.749+.14*Math.sin(i),3.36+.25*Math.sin(a),.194,.223,.194,white)
 }
}

function panerai({b,p,lining,frame,chair,vitrine,dial,footprint,glow,stripes,rug}){
 lining(0xe7cfaa,0xe0d6bf,cream,walnut);
 stripes(-4.527,3.448,5.704,59,oak);
 for(const x of [1.94,4.987]){
   frame(x,2.43,-4.376,2.323,3.677,blue,gold);
   p(x,2.491,-4.186,1.43,.141,1.43,steel,metal,0,0,PI/2);
   p(x,2.491,-4.097,1.265,.076,1.265,black,metal,0,0,PI/2);
   for(let i=0;i<12;i++){
     const t=i*PI/6;
     b(x+.53*Math.cos(t),2.491+.53*Math.sin(t),-4.032,.108,.039,.038,cream,lit,0,t)
   }
 }
 rug(3.544,-2.244,5.316,3.103,0x343436);
 rug(3.51,2.926,4.634,2.993,0x3c3631);
 vitrine(3.275,-2.503,2.013,2.023,oak,gold,cream,true);
 chair(1.631,-2.458,0xa58e46);chair(4.932,-2.412,0xa58e46);
 for(const x of [2.3,4.57])chair(x,2.414,0xa4873f);
 p(3.456,.379,2.448,.466,.678,.466,black,metal);
 p(3.456,.767,2.448,1.32,.098,1.32,oak,wood);
 footprint(3.456,2.448,1.313,1.313,.824);
 for(const z of [-3.429,-1.785,0,1.69,3.322]){
   b(6.565,2.488,z,.132,1.41,1.249,gold,metal);
   b(6.475,2.488,z,.083,1.309,1.143,black)
 }
 // Large luminous dial from the entrance window, facing the concourse.
 b(.497,1.905,3.406,.176,2.84,2.495,black);
 dial(.381,1.87,3.406,2.189,0x373934,black,0x5dd578);
 footprint(.482,3.406,.481,2.496,3.532);
 glow(3.432,4.419,-4.198,6.491,.049)
}

function racing({b,p,o,lining,frame,vitrine,niche,glow,chair,stripes,dial}){
 lining(0xcbc1b6,0xdcb384,0xf4f1e9,black,wood);
 stripes(1.921,4.754,3.109,14,black);
 for(const s of sides){
   b(3.44,4.416,s*2.316,5.932,.076,.095,black);
   for(let j=0;j<3;j++){
     const x=1.144+j*1.876;
     p(x,3.883,s*2.315,.016,1.08,.016,black);
     o(x,3.438,s*2.315,.469,.413,.469,black,metal);
     p(x,3.314,s*2.315,.394,.028,.394,white,lit);
     frame(x,2.373,4.643*s,1.561,2.44,s<0?0xc3bebb:walnut,black)
   }
 }
 vitrine(2.951,-2.766,2.683,2.259,oak,steel,0xc6262d);
 vitrine(2.044,2.785,1.212,2.275,black,steel,0x7e3029,true);
 chair(1.285,-2.383,0x214766);chair(1.285,-3.267,0x214766);
 for(const z of [-3.535,-1.807,2.657])niche(z,1.529,walnut,0x66503f,true);
 dial(6.445,2.14,.275,1.895,steel,0x202628,scarlet,true);
 glow(3.368,4.294,-4.233,6.328,.047)
}

function tissot({b,p,lining,glow,frame,vitrine,niche,dial,sign}){
 lining(0x29292e,0xd4d0c8,0x292a31,scarlet);
 for(const s of sides){
   b(.471,1.784,s*3.39,.214,3.412,2.483,0x362259,metal,s*.263);
   for(let i=0;i<28;i++){
     const z=s*(2.376+i*.074),x=.493+(i-14)*.018;
     b(x,1.777,z,.131,3.323,.072,[0x282769,0x582367,0x932859,0x143088][Math.floor(i/7)])
   }
   dial(.331,1.927,s*3.374,1.627,steel,white,black,true);
   frame(3.604,2.191,4.627*s,5.667,3.226,s===1?0x15171e:scarlet,black);
   glow(3.424,4.254,s*2.994,6.225,.047);
   niche(s*2.496,2.437,scarlet,0x423631,true);
   for(const x of [1.945,4.259])vitrine(x,s*2.947,1.388,2.366,black,steel,white)
 }
 b(6.539,2.153,0,.141,2.766,2.31,scarlet);
 sign?.('TISSOT',6.426,2.493,0,1.873,.418,-PI/2,'#bb0e20','#ffffff')
}

function tudor({b,p,o,lining,niche,vitrine,frame,glow,rug,chair}){
 lining(0x777675,0xd3c5ac,0x151617,black,wood);
 rug(2.952,0,5.152,7.196,0xafaaa5);
 for(const s of sides){
   frame(3.46,2.29,4.651*s,5.702,3.17,0xa9a7a4,0x231d1f);
   for(let j=0;j<31;j++)b(.88+j*.168,2.361,s*4.571,.038,2.931,.032,0x656466);
   frame(3.426,2.418,s*4.439,1.742,1.667,0x383532,black);
   niche(s*2.944,2.182,black,0x62534e,true);
   for(const x of [2.074,4.672]){
     const z=s*(x>3?1.922:2.825);
     vitrine(x,z,1.248,1.452,black,black,0x534644);
     b(x-.588,.484,z,.047,.603,.74,0xb90013,lit);
     for(const a of sides)b(x-.606,.49,z+a*.41,.036,.635,.063,scarlet)
   }
 }
 for(let j=0;j<7;j++){
   const a=2.4*j,x=3.398+.823*Math.cos(a),z=1.183*Math.sin(a),y=3.412+.302*Math.sin(j);
   p(x,(4.472+y)/2,z,.016,4.472-y,.016,steel,metal);
   o(x,y,z,.421,.412,.421,j%2?0xc4322a:0x5c6268,metal);
   p(x,y-.123,z,.344,.116,.344,white,lit)
 }
 for(const s of sides)b(6.531,2.239,s*1.147,.089,3.599,.238,scarlet,lit);
 niche(0,1.945,black,0x456282)
}

function vacheron({b,p,lining,frame,niche,chair,vitrine,glow,stripes}){
 lining(0x96715d,0xd5c7b6,cream,walnut);
 stripes(4.524,3.415,6.189,53,walnut);
 for(let j=0;j<9;j++){
   const a=(j-4)*.825;
   b(6.537,2.23,a,.113,3.841,.838,[0x8f1d29,0x791528,0xac2735][j%3]);
   b(6.42,2.37+.591*Math.cos(j),a,.046,.019,1.125,gold,metal,0,0,j%2?.741:-.741)
 }
 for(const x of [1.429,3.342,5.256])frame(x,2.34,-4.615,1.673,2.694,0x4d3a35,gold);
 for(let i=0;i<2;i++){
   const x=2.332+i*2.64;
   frame(x,2.317,4.453,2.191,1.61,0xdcb8a1,cream);
   for(let j=0;j<4;j++)b(x-.753+j*.493,2.312,4.382,.382,1.371,.074,[0xd59a78,0x772637,cream,0x6a513c][(i+j)%4]);
   vitrine(x,3.321,1.47,1.849,walnut,gold);
   chair(x-1.057,3.284,0x902e33)
 }
 vitrine(4.996,-.558,1.331,2.848,walnut,gold,cream,true);
 chair(2.396,-2.717,cream,true);
 p(3.602,.409,-2.611,.079,.741,.079,gold,metal);
 p(3.602,.802,-2.611,.817,.089,.817,cream,stone);
 glow(3.44,4.421,4.163,6.041,.093)
}

function zenith({b,p,lining,glow,chair,niche,frame,rug,vitrine}){
 lining(0xe7dbcb,0xd1b38e,cream,blue,wood);
 rug(3.623,0,5.99,3.116,0x182c4a);
 b(6.418,2.238,0,.368,4.474,1.982,0x115788,metal);
 for(let i=0;i<21;i++)b(6.195,2.212,(i-10)*.087,.051,4.376,.041,[0x1f659b,0x315aa9,0x162653][i%3],i%5?metal:lit);
 for(const s of sides){
   glow(3.427,4.298,s*4.373,6.487,.081);
   for(let i=0;i<3;i++){
     const x=1.132+2.092*i;
     frame(x,2.287,s*4.658,1.379,2.216,black,cream);
     for(const q of sides)b(x+q*.662,2.292,s*4.489,.038,2.144,.046,white,lit)
   }
   niche(s*2.714,1.952,black,cream);
 }
 vitrine(4.933,0,1.714,1.289,blue,steel,0x284555);
 vitrine(3.221,-3.352,2.973,1.336,0x362322,steel,0x28212c);
 chair(1.417,-3.364,0x333638);
 chair(3.971,2.932,0x242531);
 for(let i=0;i<7;i++){
   const x=2.255+i*.314;
   p(x,3.863,-3.476,.019,1.222,.019,gold,metal);
   p(x,3.163+.154*Math.sin(i),-3.476,.085,.238,.085,gold,lit)
 }
}

function swatch({b,p,lining,vitrine,frame,glow,dial,display,footprint}){
 lining(white,0xdbd9ce,white,white);
 for(const s of sides){
   const c=s===1?0x982478:0x33897e;
   b(3.428,2.238,4.594*s,6.733,4.439,.188,c);
   for(let j=0;j<3;j++){
     const x=1.292+2.072*j;
     frame(x,2.28,s*4.433,1.756,2.743,[0xe4c128,0x8d1f1b,0x193993][j],white);
     for(let k=0;k<6;k++)for(let a=0;a<5;a++){
       const y=1.331+k*.375,u=x+(a-2)*.296;
       b(u,y,s*4.313,.094,.309,.053,[0x125192,white,scarlet,0xc4b21e,black][(k+a)%5]);
       p(u,y,s*4.257,.171,.068,.171,steel,metal,0,0,PI/2)
     }
   }
   footprint(3.377,s*4.337,6.177,.321,3.721);
   for(const x of [1.566,3.677,5.441]){
     b(x,4.422,s*1.333,1.527,.061,2.37,white,lit)
   }
 }
 for(const [x,z,c] of [[1.617,2.112,blue],[3.293,-2.143,0xe2be18],[5.075,.527,scarlet]])
   vitrine(x,z,.992,1.325,c,white,white);
 b(6.593,2.206,0,.102,4.293,6.713,0x265c98);
 dial(6.349,2.228,0,2.034,0x16191d,white,0xe86938,true)
}

function muller({b,p,lining,vitrine,chair,footprint,frame,glow,rug,display,sign}){
 lining(0x948575,0x8f6546,0xe5e1db,0xe3b55f,wood);
 rug(3.751,-.446,4.663,5.564,0xd7cec0);
 for(const s of sides){
   for(const x of [1.347,3.364,5.379]){
     frame(x,2.302,s*4.601,1.983,3.999,0x1d2029,black);
     b(x-.968,2.308,s*4.475,.054,3.979,.056,gold,lit);
     b(x,1.626,s*4.093,1.721,.071,.866,black,metal);
     b(x,2.021,s*4.099,1.719,.714,.844,0xccdae5,glass);
     for(let j=0;j<4;j++)display(x-.508+.338*j,1.669,s*4.058,j,gold)
   }
   footprint(3.348,s*4.076,5.831,.889,3.196);
   glow(3.417,4.445,s*3.745,6.097,.041)
 }
 vitrine(4.695,0,1.394,2.817,black,gold,0x24212b);
 chair(2.36,2.597,0x281f21,true);chair(2.51,-2.593,white,true);
 sign?.('FRANCK MULLER',6.57,2.647,0,3.194,.467,-PI/2,'#8d8276','#ffe4ac')
}

function breguet({b,p,lining,frame,dial,chair,niche,vitrine,display,footprint,glow}){
 lining(0xece1cc,0xceb489,white,walnut);
 b(6.541,2.254,-1.481,.211,4.356,4.753,0xad7242,wood);
 b(6.35,2.369,-1.514,.134,1.282,2.347,blue);
 dial(6.456,2.845,2.356,.951,steel,cream,blue);
 for(const z of [-3.053,3.053]){
   vitrine(2.089,z,1.133,1.421,cream,black,white);
   glow(3.478,4.325,Math.sign(z)*4.243,6.118,.086)
 }
 const x=4.695;
 p(x,.554,0,1.329,1.054,1.329,cream);
 p(x,1.126,0,1.424,.108,1.424,black);
 p(x,1.196,0,1.401,.044,1.401,white);
 p(x,1.651,0,1.389,.898,1.389,0xccdfee,glass);
 p(x,2.124,0,1.391,.051,1.391,black,metal);
 for(let j=0;j<7;j++){
   const t=j*PI/3.5,u=x+.413*Math.cos(t),v=.413*Math.sin(t),h=.136+.129*Math.cos(j);
   p(u,1.221+h*.5,v,.159,h,.159,white);
   display(u,1.223+h,v,j,gold,true)
 }
 footprint(x,0,1.432,1.432,2.188);
 chair(5.208,2.723,espresso,true);
 frame(3.386,2.315,4.616,3.166,2.295,0xa69478,cream);
 frame(3.381,2.282,-4.613,3.541,2.331,0x6c4a31,gold)
}

function blancpain({b,p,lining,niche,glow,vitrine,frame,display,footprint,sign}){
 lining(0xa45228,0xccb287,cream,0xc28341,wood);
 for(const s of sides){
   for(let j=0;j<3;j++){
     const x=1.621+j*1.874;
     frame(x,2.289,s*4.607,1.577,2.786,0xeab075,walnut);
     for(const y of [1.207,2.165]){
       b(x,y,s*4.251,1.488,.047,.542,oak,wood);
       glow(x,y+.824,s*4.291,1.393,.106);
       for(const q of [-1,0,1])display(x+q*.341,y+.026,s*4.154,q+1,steel)
     }
   }
   footprint(3.416,s*4.274,5.85,.619,3.53);
   vitrine(1.094,s*3.067,1.213,2.027,0xa1552f,gold,blue);
   b(1.082,2.075,s*3.061,1.191,2.169,2.078,0xbddae0,glass);
   b(1.145,3.183,s*3.074,1.234,.17,2.143,walnut,wood);
   glow(1.079,3.064,s*3.061,1.104,1.951);
   niche(s*2.985,2.221,oak,cream,true)
 }
 vitrine(4.815,0,1.635,2.874,walnut,steel,blue,true);
 sign?.('BLANCPAIN',6.543,2.524,0,2.484,.435,-PI/2,'#a45228','#fffff4')
}

function necklace({b,p,o},x,y,z,c,gem){
 p(x,y+.033,z,.352,.059,.352,c);
 o(x,y+.252,z,.214,.409,.341,c);
 p(x,y+.472,z,.142,.11,.142,c);
 for(let i=-7;i<=7;i++){
   const q=i/7;
   o(x-.116+.039*q*q,y+.186+.173*q*q,z+.124*q,.029,.032,.031,gem,metal)
 }
 o(x-.133,y+.149,z,.056,.099,.064,gem,metal)
}

function pearls(k){
 const {b,p,o,r,lining,glow,frame,desk,chair,hoop,footprint}=k;
 lining(0xeee5d7,0xf8f0df,white,0x937952);
 for(const s of sides){
   glow(3.447,4.401,s*3.281,6.115,.087);
   for(const x of [1.462,3.327,5.189]){
     frame(x,2.209,s*4.644,1.775,3.827,cream,0xcdb68b);
     desk(x,s*3.89,1.721,.919,1.161,0xb6a28c,espresso);
     b(x,1.697,s*3.89,1.636,1.054,.862,0xd5e7f5,glass);
     for(const t of sides)necklace(k,x+t*.315,1.164,s*3.93,white,gold)
   }
   for(let j=0;j<3;j++){
     const z=s*(1.924+j*.976);
     b(.322,1.79,z,.078,3.554,.073,0xcab593,metal)
   }
   hoop(2.707+s*.112,3.514+s*.171,0,2.481+s*.41,gold)
 }
 for(const z of [-1,0,1])for(const y of [1.877,2.943]){
   b(6.516,y,z,.161,.942,.908,0xd2c2a7,metal);
   b(6.416,y,z,.082,.866,.836,z?black:cream);
   for(let i=-6;i<=6;i++)o(6.362,y-.179+.431*i*i/36,z+.041*i,.034,.041,.042,white,lit)
 }
 p(5.117,.041,0,2.673,.017,2.673,0x948581,stone);
 chair(4.945,-.632,0xa3b2b2,true);chair(4.945,.632,0xa3b2b2,true);
 p(4.186,.389,0,.097,.699,.097,steel,metal);
 p(4.186,.766,0,.805,.069,.805,white,stone);
 footprint(4.273,0,.797,.82,.822)
}

function charms({b,p,o,lining,desk,glow,frame,footprint}){
 lining(white,0xf1e7de,0xfff7ea,0xe4b8a8);
 const rose=0xd8948d;
 for(const s of sides){
   for(let i=0;i<3;i++){
     const x=1.348+i*1.884;
     frame(x,2.147,4.614*s,1.756,2.442,0xf5dece,0xd9b8aa);
     for(const y of [1.474,2.059,2.643]){
       b(x,y,4.37*s,1.587,.054,.415,white);
       for(let j=0;j<6;j++)p(x-.566+.235*j,y+.128,4.254*s,.142,.075,.142,j%2?rose:steel,metal,0,0,PI/2)
     }
   }
   desk(3.357,4.137*s,5.513,1.084,1.012,white,cream);
   glow(3.325,4.412,3.948*s,6.144,.063)
 }
 for(let i=0;i<22;i++){
   const x=3.592+.791*Math.sin(i*2.4),z=1.309*Math.cos(i*2.4),y=3.057+.913*(.5+.5*Math.cos(i));
   p(x,(4.466+y)/2,z,.014,4.466-y,.014,rose,metal);
   o(x,y,z,.254,.254,.254,i%2?white:rose,i%2?lit:metal)
 }
 desk(4.983,0,1.733,3.348,1.045,white,rose);
 b(4.983,1.195,0,1.695,.282,3.311,0xd5e7f5,glass);
 for(let i=0;i<6;i++)for(let j=0;j<12;j++){
   const x=4.33+i*.26,z=(j-5.5)*.26;
   b(x,1.088,z,.241,.079,.238,(i+j)%3?white:0xefd6c8);
   for(let t=0;t<5;t++){
     const a=t*PI*.4;
     o(x+.048*Math.cos(a),1.15,z+.048*Math.sin(a),.044,.041,.042,[rose,gold,steel][(t+j)%3],metal)
   }
 }
 for(const s of sides)for(let j=0;j<4;j++)b(6.597,1.109+j*.616,2.15*s,.092,.483,2.921,j%2?cream:0xecd9d8)
}

function facets(k){
 const {b,p,o,lining,footprint,glow,desk,hoop}=k;
 lining(0x63713b,0xccbd67,0x353629,0xd2b872);
 for(const s of sides){
   const c=s===1?0x759146:0xdb6b8a;
   b(3.462,2.207,s*4.634,6.804,4.365,.134,c);
   for(let j=0;j<6;j++)for(let l=0;l<3;l++){
     const x=1.072+j*.976,y=1.062+l*.984;
     b(x,y,s*4.423,.853,.874,.277,0x453936,metal);
     b(x,y,s*4.256,.762,.791,.122,c);
     for(let t=0;t<8;t++){
       const a=t*PI/4;
       b(x+.341*Math.cos(a),y+.341*Math.sin(a),s*4.103,.301,.037,.043,gold,metal,0,a+PI*.5)
     }
     o(x,y,s*4.085,.221,.268,.191,(j+l)%3?white:0xb6c1e6,metal)
   }
   footprint(3.467,s*4.324,6.071,.761,3.913);
   for(let i=0;i<2;i++){
     const x=1.754+i*2.761,z=s*(2.154+i*.489);
     p(x,.491,z,1.103,.941,1.103,0xa29035,metal);
     p(x,.998,z,1.169,.099,1.169,0xd6c452,metal);
     necklace(k,x,1.049,z,cream,steel);
     for(let j=0;j<28;j++){
       const t=PI*j/14;
       b(x,1.608+.689*Math.sin(t),z+.609*Math.cos(t),.077,.071,.171,white,lit,0,0,-PI/2-t)
     }
     footprint(x,z,1.277,1.372,2.374)
   }
 }
 for(let j=0;j<32;j++){
   const x=.814+j%6,z=(Math.floor(j/6)-2.5)*1.394;
   p(x,4.439,z,.119,.068,.119,white,lit)
 }
}

// The lenses, rim, bridge and folded temples remain distinct from above.
function glasses({b,o},x,y,z,rim,lens,side=0){
 for(const q of sides){
   const u=x+(side?q*.068:0),v=z+(side?0:q*.068);
   o(u,y+.069,v,side?.12:.024,.093,side?.024:.12,rim,metal);
   o(u-(side?0:.009),y+.069,v-side*.011,side?.101:.022,.07,side?.022:.101,lens);
   b(x+(side?q*.122:.079),y+.094,z+(side?.074*side:q*.122),side?.016:.165,.014,side?.165:.016,rim,metal)
 }
 b(x,y+.082,z,side?.045:.025,.014,side?.024:.044,rim)
}

function sports(k){
 const {b,o,lining,glow,desk,footprint}=k;
 lining(0x777574,0xc6bfa9,black,black);
 for(const s of sides){
   b(3.407,2.228,4.589*s,5.993,3.31,.241,0xdddacf);
   for(let j=0;j<6;j++){
     const y=.793+.441*j;
     b(3.416,y,s*4.223,5.762,.051,.624,0x44474b);
     glow(3.411,y-.041,4.45*s,5.716,.054);
     if(s===1)for(let i=0;i<11;i++)
       glasses(k,.949+.492*i,y+.028,s*4.143,black,[0x607898,0x31546c,0x875527][(i+j)%3],s);
     else for(let i=0;i<8;i++){
       const x=1.016+.677*i;
       o(x,y+.136,s*4.182,.439,.155,.228,j%2?black:white);
       o(x,y+.056,s*4.182,.481,.061,.245,(i+j)%2?0x849342:black);
       o(x+.144,y+.161,s*4.181,.187,.175,.213,j%2?black:white)
     }
   }
   footprint(3.411,s*4.227,5.81,.711,3.601);
   b(3.448,4.388,s*3.271,6.237,.079,.078,0x4c4442,metal);
 }
 b(6.49,2.236,0,.182,3.732,6.565,black);
 for(let i=0;i<8;i++){
   const z=(i-3.5)*.681;
   b(6.27,1.663,z,.331,1.579,.606,[0x232222,0x737877,0x464338][i%3]);
   b(6.299,2.442,z,.378,.211,.699,black)
 }
 footprint(6.264,0,.436,5.658,3.378);
 // Coloured visor fixture is offset to leave the entrance walkable.
 for(let j=0;j<9;j++){
   const y=.237+j*.358;
   b(1.75,y,1.929,.698,.347,1.014,[0x782552,0x732b35,0x5a4843,0xffbc01,0x87c32a,0x127247,0x2689c1,0x3b4891,0xb32c72][j]);
   if(j>1&&j<7)glasses(k,1.298,y-.089,1.915,black,0x4a529e)
 }
 footprint(1.75,1.929,.825,1.03,3.511);
 desk(4.353,-1.891,1.789,1.243,.932,0x242424,0xd9d9d9)
}

function eyewear(k){
 const {b,p,lining,glow,desk,footprint}=k;
 lining(0xebd8b7,0xd6c8b3,0x292828,oak);
 // Suspended light-oak coffer and matched side shelving.
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
   const x=.93+i*1.21,z=(j-1)*1.69;
   b(x,4.281,z,1.177,.254,1.631,oak,wood);
   p(x,4.127,z,.181,.058,.181,white,lit)
 }
 for(const s of sides){
   b(3.334,3.849,4.281*s,6.241,.437,.787,oak,wood);
   for(let i=0;i<6;i++){
     const y=.976+i*.389;
     b(3.384,y,4.346*s,6.196,.037,.614,oak,wood);
     glow(3.379,y-.037,4.161*s,6.072,.038);
     for(let j=0;j<8;j++)glasses(k,1+j*.671,y+.024,4.191*s,(j+i)%2?espresso:steel,0x8a8983,s)
   }
   footprint(3.384,s*4.333,6.218,.657,3.868);
   desk(2.877,s*1.994,3.253,1.326,.993,0xc7c3bc,cream);
   for(let j=0;j<4;j++)for(let i=0;i<3;i++)
     glasses(k,1.787+j*.704,1.016,1.998*s+(i-1)*.373,i%2?steel:black,0x6a7983)
 }
 b(6.569,2.202,0,.119,3.617,6.938,0x99876d,wood);
 for(const z of [-2.257,0,2.257]){
   b(6.447,2.151,z,.118,2.383,2.066,0xc8beb2,metal);
   b(6.381,2.151,z,.06,2.297,1.967,0xc8deea,glass)
 }
}

function suns({b,p,o,r,lining,glow,hoop,desk,footprint}){
 const mint=0x3fab92,pink=0xe27399;
 lining(white,0xf7f2ed,white,gold);
 hoop(3.567,4.085,0,2.762,gold);
 hoop(3.567,4.193,0,2.886,cream);
 for(const s of sides){
   for(let j=0;j<3;j++){
     const x=1.169+j*2.132;
     b(x,3.593,s*4.556,2.078,.524,.269,s===1?mint:0xedece6);
     for(let i=0;i<4;i++){
       const y=.932+i*.578;
       b(x,y,s*4.321,1.977,.05,.616,cream);
       glow(x,y-.042,s*4.217,1.962,.043);
       for(let k=0;k<5;k++){
         const u=x+(k-2)*.351;
         p(u,y+.18,s*4.268,.196,.316,.196,[mint,white,pink,0x434941,0xd29158][(i+j+k)%5]);
         p(u,y+.35,s*4.268,.201,.045,.201,gold,metal)
       }
     }
   }
   footprint(3.344,s*4.314,6.107,.653,3.338);
   b(6.417,2.142,s*3.097,.273,4.189,.728,mint);
 }
 desk(4.921,0,1.335,2.475,.991,oak,white);
 p(4.827,1.235,0,.506,.478,.506,mint);
 for(let j=0;j<3;j++)for(let i=0;i<3;i++)b(4.754,1.125+j*.279,.694*(i-1),.351,.267,.424,mint);
 // Pink display cart from the entry view.
 const x=1.774,z=2.77;
 r(x,.884,z,.882,.506,1.972,pink);
 for(const a of sides){
   p(x-.392,.415,z+.641*a,.658,.108,.658,black,metal,0,PI/2);
   p(x-.461,.415,z+.641*a,.565,.057,.565,cream,'silk',0,PI/2);
   b(x,1.791,z+a*.879,.055,1.516,.059,gold,metal)
 }
 r(x,2.583,z,1.041,.418,2.33,pink);
 footprint(x,z,1.068,2.33,2.849);
 for(let i=0;i<4;i++){
   o(1.693,1.303,2.133+.413*i,.267,.279,.294,[mint,white,pink,gold][i]);
   r(2.135+.578*i,.502,-2.519,.432,.123,.423,mint);
   p(2.135+.578*i,.254,-2.519,.126,.442,.126,gold,metal)
 }
 desk(3.016,-3.474,2.633,.936,.897,cream,white,true);
 footprint(3.011,-2.517,2.33,.466,.606)
}

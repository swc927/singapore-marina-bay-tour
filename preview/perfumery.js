// Local metres from the open threshold. Display furniture is modelled on
// the branches in PERFUMERY.md. Inventory, dimensions and circulation are studies.
const black=0x141418,ivory=0xfff5df,white=0xfdfbfa,gold=0xdab278,silver=0xb8bfc3;
const lit='lit',metal='metal',wood='timber',stone='stone',glass='glass',PI=Math.PI;
const palette=[0x9a1933,0xf8b38c,0xcd6055,0x6b1833,0xe7a477,0x9d6553,0xe86e77];
const branches=new Map([
 ['Diptyque',candles],['Aesop',washroom],['Le Labo',lab],['Sephora',beautyStudio],
 ['Dior Beauty',dior],['Chanel Fragrance & Beauty',chanel],['Jo Malone London',malone],
 ['La Mer',sea],['Guerlain',salon],['Amaffi Perfume House',jewelBox]
]);

export function perfumery(item,kit){
 const fit=branches.get(item.name);
 if(!fit)return false;
 const {b,p,o,r,block,shade,glow}=kit;
 function footprint(x,z,w,d,h=1.15){
   block(x,0,z,w,d,h);
   shade(x,.009,z,w+.88,d+.86)
 }
 function shell(wall,floor,ceiling,trim,material=stone){
   b(3.45,.022,0,6.89,.01,9.84,floor,material);
   b(3.45,4.52,0,6.89,.062,9.8,ceiling);
   b(6.74,2.25,0,.14,4.51,9.68,wall,stone);
   b(6.62,.135,0,.11,.27,9.47,trim,material);
   block(6.62,0,0,.32,9.45,4.5);
   for(const s of [-1,1]){
     b(3.5,2.26,4.8*s,6.97,4.52,.112,wall,stone);
     b(3.44,.111,4.7*s,6.6,.18,.135,trim,material);
     b(3.44,4.36,4.681*s,6.63,.252,.162,trim,material);
     block(3.43,0,s*4.57,6.46,.47,4.5)
   }
 }
 function down(x,z,y=4.48){
   p(x,y,z,.141,.038,.141,black,metal);
   p(x,y-.018,z,.092,.021,.092,white,lit)
 }
 function table(x,z,w,d,h,top,base,frame=false){
   footprint(x,z,w,d,h+.32);
   if(frame){
     for(const s of [-1,1])for(const t of [-1,1])
       b(x+s*(w*.5-.08),h*.5,z+t*(d*.5-.08),.087,h,.087,base,wood);
     b(x,.202,z,w-.102,.063,d-.102,base,wood)
   }else{
     b(x,h*.46,z,w-.23,h*.92,d-.18,base,stone);
     b(x,.124,z,w-.184,.188,d-.15,gold,metal)
   }
   b(x,h-.049,z,w,.098,d,top,stone)
 }
 // Bottle diameters are kept large enough to read in the small gallery.
 function bottle(x,y,z,kind,k=0){
   const t=k%4;
   if(kind==='amber'||kind==='sample'){
     const pump=kind==='amber',h=pump?.193:.146;
     p(x,y+h*.5,z,.114,h,.114,pump?0x572909:0x957447);
     p(x,y+h*.51,z,.117,h*.53,.117,pump?[ivory,0xc6baa0,0xdccec0,0xceb693][t]:ivory);
     p(x,y+h+.03,z,pump?.049:.084,.062,pump?.049:.084,pump?black:silver,metal);
     if(pump)b(x-.028,y+h+.06,z,.115,.016,.034,black);
   }else if(kind==='candle'){
     const c=[ivory,0xe6ded6,0xadc7b1,0xf1ede4,0xcd9268,0xf8eee2][k%6];
     p(x,y+.129,z,.223,.256,.223,c);
     p(x,y+.255,z,.213,.013,.213,white);
     o(x-.113,y+.129,z,.012,.182,.135,black);
     o(x-.118,y+.129,z,.011,.155,.114,ivory);
     b(x-.126,y+.13,z,.012,.027,.064,0x574127)
   }else if(kind==='cream'){
     const c=[ivory,0x004c36,white,0x14273f][t];
     p(x,y+.061,z,.166,.115,.166,c);
     p(x,y+.127,z,.171,.02,.171,gold,metal);
     p(x,y+.153,z,.17,.043,.17,c);
     b(x-.083,y+.07,z,.011,.023,.078,c===white||c===ivory?0x908659:ivory);
   }else{
     const malone=kind==='cologne',h=.175+.046*(k%3);
     const c=malone?[0xf2d392,0xe8e1c1,0xe4bc74,0x312b2d][t]:kind==='parfum'?0x181518:[0x291d15,0xbd873c,0xe1b763,0xdca482][t];
     b(x,y+h*.5,z,.119,h,.146,c);
     b(x-.063,y+h*.55,z,.009,h*.62,.115,malone?ivory:black);
     b(x-.068,y+h*.58,z,.006,.013,.072,malone?black:gold);
     p(x,y+h+.018,z,.063,.037,.063,gold,metal);
     if(malone)o(x,y+h+.068,z,.079,.083,.079,silver,metal);
     else b(x,y+h+.06,z,.097,.057,.112,black,metal)
   }
 }
 function row(x,y,z,count,step,kind,side=false,phase=0){
   for(let i=0;i<count;i++){
     const q=(i-(count-1)/2)*step;
     bottle(x+(side?q:0),y,z+(side?0:q),kind,i+phase)
   }
 }
 function makeup(x,z,w,d,h,n){
   for(let j=0;j<n;j++){
     const x0=x-w/2+w*(j+.5)/n,y=h+.082*j;
     b(x0,y+.041,z,w/n,.083,d,black);
     b(x0-w/(2*n),y+.071,z,.016,.012,d-.06,white,lit);
     for(let i=0;i<9;i++){
       const z0=z+d*((i+.5)/9-.5),c=palette[(i+2*j)%7];
       if(j===0){
         b(x0,y+.088,z0,w/n*.69,.019,d/11,c);
       }else{
         p(x0,y+.144,z0,.067,.123,.067,j===1?black:gold,metal);
         p(x0,y+.229,z0,.046,.071,.046,c)
       }
     }
   }
 }
 function crystal(x,z,w,drop){
   p(x,4.448,z,w,.069,w,gold,metal);
   for(let i=0;i<28;i++){
     const a=i*2.4,rad=w*.46*Math.sqrt((i+.5)/28),d=drop*(.57+.44*Math.pow(Math.cos(i*1.08),2));
     const u=x+rad*Math.cos(a),v=z+rad*Math.sin(a);
     p(u,4.439-d/2,v,.012,d,.012,silver,metal);
     b(u,4.43-d,v,.051,.275,.044,i%3?ivory:white,i%3?glass:lit,a);
     o(u,4.29-d,v,.065,.073,.065,white,lit)
   }
 }
 fit({...kit,shell,footprint,down,table,row,bottle,makeup,crystal});
 return true
}

// Three unequal rear bays, a red candle vault and two blue trestles.
function candles({b,p,o,shell,table,row,bottle,footprint,glow,down}){
 const red=0xac4024,edge=0x6a2519,oak=0xb47b43,blue=0x2998b5;
 shell(0xf8e7d3,0xd6b58a,0xffe5cd,edge,wood);
 for(let j=1;j<14;j++)b(j*.488,.028,0,.006,.002,9.45,0xa88561);
 for(let i=0;i<3;i++)for(const s of [-1,1])down(1.1+i*2.09,s*2.6);
 b(6.36,2.21,-.51,.53,4.406,3.38,red,wood);
 b(6.082,1.65,-.51,.037,2.09,2.73,edge);
 // Use chords to fill the curved top so the jambs cast a visible shadow.
 for(let i=0;i<24;i++){
   const z=(i-11.5)*.114,h=Math.sqrt(1.37**2-z*z);
   b(6.082,2.695+h*.5,z-.51,.04,h,.115,edge);
   const a=PI*(i+.5)/24;
   b(5.943,2.697+1.37*Math.sin(a),-.51+1.37*Math.cos(a),.314,.102,.189,red,wood,0,0,-PI/2-a)
 }
 for(const s of [-1,1])b(5.945,1.347,-.51+s*1.37,.327,2.69,.123,red,wood);
 b(5.89,.36,-.51,.465,.707,2.65,red,wood);
 for(let j=0;j<5;j++){
   const y=.72+j*.422;
   b(5.91,y,-.51,.382,.056,2.64,0xba532c,wood);
   row(5.886,y+.03,-.51,7,.36,'candle',false,j)
 }
 footprint(6.085,-.51,.99,3.22,4.5);
 for(let l=0;l<3;l++){
   const z=-4.24+l*.747;
   b(6.347,.368,z,.51,.694,.718,oak,wood);
   for(const s of [-1,1])b(6.342,2.52,z+s*.346,.499,3.63,.038,oak,wood);
   for(let i=0;i<7;i++){
     const y=.721+i*.521;
     b(6.335,y,z,.51,.041,.72,oak,wood);
     for(let j=0;j<3;j++){
       const h=.182+.11*((i+j)%3);
       b(6.327,y+.021+h/2,z+(j-1)*.194,.21,h,.165,[ivory,0xdbb575,white,0x3d4527][(j+i+l)%4]);
     }
   }
 }
 footprint(6.341,-3.49,.55,2.4,4.34);
 b(6.584,2.133,2.91,.08,4.236,3.18,0x996443,wood);
 b(6.52,2.012,2.91,.07,3.883,2.858,0xe9ceab);
 for(let j=0;j<4;j++){
   b(6.355,.9+j*.62,2.91,.39,.035,2.12,oak,wood);
   row(6.36,.922+j*.62,2.91,5,.364,'sample')
 }
 footprint(6.369,2.91,.49,2.27,3.88);
 // Side-wall low cabinets, fragrance drawers and botanical colour study.
 for(const s of [-1,1]){
   const z=4.28*s;
   table(3.5,z,5.6,.76,.945,oak,s===1?oak:ivory);
   for(let i=0;i<7;i++)for(let j=0;j<3;j++){
     b(1.14+i*.79,.209+j*.24,z-s*.342,.749,.216,.055,s===1?oak:ivory,wood);
     b(1.14+i*.79,.252+j*.24,z-s*.374,.117,.022,.027,edge,metal)
   }
   row(3.54,.946,z,16,.313,'sample',true);
   if(s===1){
     b(3.48,2.66,4.683,5.73,3.1,.06,ivory);
     for(let j=0;j<42;j++)o(1.1+j*.117,1.77+j*.035+.55*Math.sin(j*.5),4.61,.21+(j%4)*.07,.27,.031,[0xcf5239,0xe9a474,0xecba6a,0xa7b582][j%4],'silk',0,-.7);
   }else for(const x of [1.79,3.48,5.17]){
     b(x,2.48,-4.686,1.52,1.95,.074,oak,wood);
     b(x,2.48,-4.64,1.417,1.841,.029,0xe6ddc9,stone);
     for(let j=0;j<14;j++)b(x+.48*Math.sin(j*2.86),2.47+.631*Math.cos(1.32*j),-4.609,.015,.409,.015,j%2?oak:0x798576,'silk',0,j)
   }
   glow(3.44,4.17,s*4.623,6.44,.064)
 }
 // The two tables are separated here for the visitor's walk path.
 for(const s of [-1,1]){
   const z=s*1.88;
   table(2.27,z,2.22,1.015,.868,blue,blue,true);
   for(const t of [-1,1])b(2.27,.44,z+t*.431,.06,1.951,.045,blue,'silk',0,t*1.18);
   p(1.853,.897,z,.745,.06,.745,white);
   for(const i of [-1,0,1])bottle(1.85,.927,z+i*.231,'candle',i+1);
   p(2.757,1.04,z,.281,.345,.281,white);
   for(let i=0;i<9;i++){
     const a=2.4*i,u=2.757+.217*Math.cos(a),v=z+.217*Math.sin(a);
     b(u,1.285,v,.019,.331,.019,0x617335);
     o(u,1.45+.059*Math.sin(a),v,.164,.143,.143,[ivory,0xe49988,0x9e6448][i%3])
   }
 }
}

// Asylum's walls fold into thin fins. The paired tap arms rise from the
// brushed steel sink. Narrow steel shelves carry grouped amber dispensers.
function washroom({b,p,r,down,shell,row,footprint}){
 const clay=0xb07b60,steel=0x9f948f;
 shell(clay,0xc18e71,0xb48971,clay);
 for(const s of [-1,1]){
   for(const z of [1.62,3.82]){
     b(1.04,2.233,s*z,1.746,4.443,.159,clay,stone);
     footprint(1.04,s*z,1.76,.146,4.4)
   }
   for(let i=0;i<4;i++)down(1.18+1.39*i,s*2.45);
 }
 for(let j=0;j<4;j++)for(let k=0;k<5;k++){
   const y=1.02+j*.571+.224*((k*3+j)%3),z=-3.37+k*1.657;
   b(6.421,y,z,.51,.048,1.618,steel,metal);
   if(j===0&&k>2){
     for(let i=-2;i<3;i++){
       b(6.388,y+.167,z+.296*i,.174,.287,.273,ivory);
       b(6.299,y+.173,z+.296*i,.014,.071,.274,black)
     }
   }else row(6.33,y+.025,z,k===2?4:6,.212,'amber')
 }
 footprint(6.328,0,.382,8.2,3.2);
 // Sloped kick plate, two seams, inset sink and reflected steel lip.
 footprint(3.602,2.392,1.405,2.412,1.2);
 b(3.635,.294,2.392,1.223,.545,2.25,0x61534d,metal);
 for(const s of [-1,1])b(3.609+s*.616,.286,2.392,.049,.468,2.385,steel,metal,0,-s*.37);
 for(let i=0;i<2;i++)r(3.602,.605+.244*i,2.392,1.432,.233,2.421,steel,metal);
 b(3.602,.98,2.392,1.411,.048,2.415,0x403836,metal);
 for(const s of [-1,1]){
   b(3.602+s*.569,1.025,2.392,.297,.064,2.412,silver,metal);
   const z=2.392+s*.774;
   b(3.602,1.021,2.392+s*1.088,1.377,.068,.247,silver,metal);
   p(4.147,1.248,z,.038,.397,.038,silver,metal);
   b(3.961,1.432,z,.395,.037,.038,silver,metal);
   p(3.783,1.366,z,.042,.141,.042,silver,metal)
 }
 row(4.165,1.062,2.392,6,.184,'amber');
 footprint(4.03,-3.476,2.965,.921,1.2);
 b(4.03,1.031,-3.476,2.966,.083,.921,steel,metal);
 b(2.59,.532,-3.476,.09,1.041,.921,steel,metal);
 b(4.03,.55,-3.843,2.966,.946,.048,0x6b5952,metal);
 b(4.04,1.872,-4.46,3.88,.059,.478,steel,metal);
 row(4.04,1.905,-4.442,16,.197,'amber',true)
}

// Glazed black-framed laboratory, raw plank worktable and white tile wall.
function lab({b,p,down,shell,row,table,footprint}){
 const zinc=0x777779;
 shell(0xeeeae2,0x584038,0xc6b394,0x80624a,wood);
 for(let j=0;j<29;j++)b(3.45,.028,(j-14)*.321,6.78,.002,.008,0x362623);
 for(let j=0;j<19;j++){
   b(6.647,.22+j*.227,0,.015,.009,9.47,0x928d88);
   for(let k=0;k<15;k++)b(6.648,.333+j*.227,-4.64+k*.621+(j%2)*.314,.016,.212,.009,0xb1aca1);
 }
 for(const s of [-1,1])for(let k=0;k<3;k++){
   const x=1.3+1.853*k,z=s*1.91,h=3.085+.159*((k+1)%2);
   p(x,(h+4.49)/2,z,.02,4.49-h,.02,black,metal);
   for(let j=0;j<6;j++)p(x,h+.053*j,z,.436-.06*j,.061,.436-.06*j,black,metal);
   p(x,h-.021,z,.392,.028,.392,ivory,lit);
   down(x,s*3.664)
 }
 footprint(4.755,-3.256,2.084,2.36,3.42);
 b(4.75,3.488,-3.26,2.115,.166,2.379,black,metal);
 for(let k=0;k<4;k++){
   const z=-4.402+k*.762,x=3.721+k*.691;
   b(3.7,1.763,z,.057,3.459,.051,black,metal);
   b(x,1.763,-2.102,.055,3.459,.058,black,metal);
   b(4.755,1.056+k*.636,-2.104,2.121,.049,.062,black,metal);
   b(3.697,1.056+k*.636,-3.26,.068,.049,2.362,black,metal)
 }
 for(const [x,z,w,d] of [[3.704,-3.26,.04,2.33],[4.76,-2.1,2.121,.04]]){
   b(x,.525,z,w,1.051,d,0x292a2b,metal);
   b(x,2.238,z,w,2.368,d,0xa7bfcb,glass)
 }
 b(4.88,1.231,-3.28,1.33,.233,1.871,zinc,metal);
 row(4.752,1.351,-3.25,6,.228,'sample');
 table(5.84,.104,1.01,3.47,1.079,zinc,0x3b3a36);
 b(5.83,1.249,-.163,.106,.339,.523,black);
 row(5.681,1.082,1.07,4,.244,'amber');
 table(3.014,1.927,1.502,1.57,.864,0x907256,0x644930,true);
 for(let i=0;i<3;i++){
   b(2.643+.37*i,.883+.068*i,1.927,.37,.049+.13*i,1.471,zinc,metal);
   row(2.642+.37*i,.912+.133*i,1.927,7,.195,'sample')
 }
 for(let j=0;j<4;j++){
   const z=2.59+(j%2)*.425,y=.978+j*.549;
   b(6.38,y,z,.55,.109,2.156,zinc,metal);
   row(6.293,y+.057,z,7,.239,j%2?'amber':'sample');
   b(3.27,y,4.408,3.847,.079,.602,0x614c3a,wood);
   row(3.256,y+.04,4.323,11,.28,j%2?'sample':'amber',true)
 }
 footprint(6.31,3.08,.38,2.87,3.32);footprint(3.29,4.35,3.86,.62,3.32)
}

function beautyStudio({b,p,shell,table,makeup,glow,down,footprint}){
 shell(0x19181a,0x28282e,white,white);
 for(const s of [-1,1]){
   for(let j=0;j<11;j++)b(.173,.178+j*.317,s*4.33,.213,.32,1.053,j%2?black:white,j%2?'silk':lit);
   // Fan of white ribs turning into the dark circular ceiling inset.
   const x=3.396,z=s*2.45;
   p(x,4.431,z,2.84,.072,2.84,black);
   p(x,2.034,z,.281,4.039,.281,white);
   for(let j=0;j<13;j++){
     const a=2*PI*j/13;
     for(let i=0;i<5;i++){
       const q=(i+.5)*PI/10,t=.15+1.16*(1-Math.cos(q));
       b(x+t*Math.cos(a),3.23+1.16*Math.sin(q),z+t*Math.sin(a),.069,.386,.083,white,'silk',-a,-q)
     }
   }
   footprint(x,z,1.64,1.64,1.27);
   for(let j=0;j<6;j++)p(x,.108+j*.184,z,1.604,.177,1.604,j%2?black:0x27262a);
   p(x,1.127,z,1.714,.099,1.714,0xc72a40);
   for(let i=0;i<17;i++){
     const a=2*PI*i/17;
     p(x+.66*Math.cos(a),1.302,z+.66*Math.sin(a),.108,.253,.108,palette[i%7])
   }
   for(let j=0;j<3;j++){
     const u=.985+j*2.379;
     b(u,2.186,s*4.65,2.087,3.069,.072,j===1?0x612b39:0x252230);
     for(let i=0;i<6;i++){
       const y=.609+i*.441;
       b(u,y,s*4.442,2.081,.068,.479,black);
       b(u,y-.015,s*4.195,2.076,.021,.02,white,lit);
       for(let k=0;k<8;k++)b(u-.823+k*.233,y+.18,s*4.433,.142,.283,.182,[ivory,black,0xeb98aa,0xbd1834][(k+i*j)%4])
     }
   }
   footprint(3.417,s*4.346,6.303,.476,3.6);
   for(const v of [1.107,5.584]){
     table(v,s*2.851,1.008,2.381,.852,black,black);
     makeup(v,s*2.851,1.007,2.32,.861,3);
     down(v,s*2.884)
   }
   glow(3.483,4.454,s*4.038,6.474,.048);
   glow(3.483,4.454,s*.83,6.474,.05)
 }
 for(let j=0;j<7;j++){
   const z=1.183*(j-3);
   b(6.585,2.3,z,.103,1.844,1.051,[0xfac8aa,0x6d2136,white,0xd89993][j%4]);
   b(6.526,3.328,z,.071,.122,1.054,white,lit)
 }
}

// The two shop windows at Dior show separate makeup and perfume displays.
// The red fluted panel marks the change from the dark tester to pale shelves.
function dior({b,p,r,shell,down,table,row,makeup,footprint,glow,crystal}){
 shell(0xfffbf2,0xf1eae1,0xfffdfa,0xf0e5d7);
 r(3.4,4.399,-1.398,5.29,.172,4.262,0xa59d90,metal);
 for(const s of [-1,1]){
   glow(3.45+s*2.754,4.436,-1.398,.038,4.052);
   glow(3.45,4.436,-1.398+s*2.266,5.212,.035);
   for(let i=0;i<4;i++)down(1.258+1.445*i,-1.398+s*.876,4.29);
   for(let j=0;j<9;j++)b(.195,1.777,s*(4.29+j*.063),.162,3.521,.052,0xe5e7f1,j%2?lit:metal)
 }
 for(const z of [-3.252,-1.09,1.09,3.252]){
   b(6.527,2.021,z,.252,3.331,2.088,0xe8e4dc);
   b(6.38,2.019,z,.066,2.932,1.807,white,lit);
   for(let j=0;j<4;j++){
     const y=.778+j*.546;
     b(6.148,y,z,.483,.046,1.859,white);
     row(6.131,y+.023,z,5,.302,z<0?'cream':'eau')
   }
 }
 footprint(6.218,0,.687,8.686,3.667);
 for(let i=0;i<2;i++){
   const x=1.809+i*2.058;
   table(x,-2.677,1.132,2.655,.894,black,black);
   makeup(x,-2.677,1.013,2.413,.895,3);
   for(let j=0;j<8;j++)b(x-.467+.132*j,.491,-1.414,.046,.621,.041,0x533831,metal)
 }
 b(1.114,1.741,3.882,.302,3.425,1.258,0xb51035);
 for(let j=0;j<15;j++)b(.94,1.763,3.884+(j-7)*.078,.056,3.342,.026,j%3?0xd9143e:0xf597a0,metal);
 footprint(1.081,3.921,.454,1.35,3.42);
 p(1.896,.519,2.318,.424,1.015,.424,white);
 p(1.896,1.031,2.318,1.164,.077,1.164,white,stone);
 row(1.807,1.071,2.318,4,.197,'cream');
 row(2.122,1.071,2.318,3,.223,'eau');
 footprint(1.896,2.318,1.15,1.15);
 for(let i=0;i<13;i++){
   const a=-1.181+.196*i,x=5.825-1.883*Math.cos(a),z=2.52+1.883*Math.sin(a);
   b(x,.546,z,.818,1.022,.391,0xf4ecdf,stone,a);
   b(x,1.075,z,.881,.081,.391,white,stone,a);
   p(x,1.211,z,.174,.214,.174,0xd79c46);
   p(x,1.35,z,.126,.1,.126,gold,metal)
 }
 footprint(4.66,2.555,1.65,3.969,1.402);
 crystal(4.153,2.578,1.14,1.375)
}

function chanel({b,p,shell,down,glow,table,row,makeup,footprint,sign}){
 shell(0xf5f1e9,0xf1ebe2,white,black);
 for(const s of [-1,1]){
   b(3.44,4.443,s*1.872,6.5,.076,.069,black);
   for(let j=0;j<5;j++)down(1.283+j*1.195,s*1.872,4.395);
   for(const x of [1.872,4.573]){
     table(x,3.992*s,2.281,.967,.926,black,black);
     b(x,2.266,4.602*s,2.369,2.362,.162,black);
     b(x,2.265,4.507*s,2.233,2.243,.077,white,lit);
     for(let j=0;j<4;j++){
       const y=1.233+.472*j;
       b(x,y,4.216*s,2.212,.042,.399,black);
       row(x,y+.023,4.155*s,6,.313,j%2?'cream':'eau',true);
     }
   }
   const x=3.862,z=2.324*s;
   for(const d of [-1,1])b(x+.657*d,3.983,z,.021,.964,.025,black,metal);
   b(x,3.486,z,1.962,.085,1.365,black);
   glow(x,3.432,z,1.849,1.263);
   p(x,.41,z,.135,.746,.135,silver,metal);
   p(x,.827,z,.665,.152,.665,black);
   footprint(x,z,.644,.644)
 }
 // Central suspended display kept behind the required passable threshold.
 table(4.816,0,1.535,2.611,.891,white,black);
 makeup(4.56,0,.853,2.381,.906,3);
 b(5.272,2.535,0,.194,3.061,1.372,black);
 b(5.158,2.505,0,.059,2.859,1.252,0xa21e39);
 b(5.112,2.501,0,.04,2.484,1.084,0xe9d0ac);
 b(5.063,2.217,0,.06,1.132,.849,0xb87145,metal);
 b(5.046,2.971,0,.061,.369,.458,black,metal);
 sign?.('N°5',5.018,2.233,0,.712,.265,-PI/2,'#fff7e9','#141313');
 footprint(5.269,0,.258,1.389,4.28);
 for(const z of [-2.61,2.61]){
   table(1.341,z,.915,2.198,.875,black,black);
   makeup(1.341,z,.869,2.102,.879,3);
   b(6.574,2.292,z,.156,2.481,1.925,black);
   b(6.481,2.291,z,.035,2.228,1.731,ivory,lit)
 }
}

function malone({b,o,shell,footprint,down,table,row,glow}){
 shell(0xf5edda,0xede4cf,0xf7f0df,black);
 for(const s of [-1,1]){
   b(3.529,.03,s*3.929,6.01,.004,.058,black);
   for(const x of [1.625,3.455,5.284]){
     down(x,s*2.895);
     b(x,2.193,s*4.633,1.698,3.438,.114,black);
     b(x,2.197,s*4.555,1.609,3.316,.098,0xf4e2c2);
     for(let j=0;j<4;j++){
       const y=1.165+j*.604;
       b(x,y,4.281*s,1.657,.063,.481,ivory);
       b(x,y-.047,4.14*s,1.501,.02,.025,white,lit);
       if(j%2===0)row(x,y+.034,s*4.236,5,.277,'cologne',true);
       else for(let k=-1;k<=1;k++){
         const u=x+.473*k;
         b(u,y+.195,s*4.282,.361,.322,.342,ivory);
         b(u,y+.195,s*4.282,.047,.332,.347,black)
       }
     }
   }
   table(3.432,s*4.295,5.389,.663,.897,ivory,ivory);
 }
 for(let i=0;i<2;i++){
   const x=2.213+2.161*i,z=i?2.172:-2.172;
   table(x,z,1.209,2.101,.925,ivory,black,true);
   for(const j of [-1,0,1])row(x+.299*j,.926,z,7,.248,'cologne');
   b(x,3.769,z,.041,1.448,.041,black,metal);
   o(x,3.053,z,.686,.403,.686,ivory,lit);
   b(x,3.003,z,.037,.058,.698,black)
 }
 for(let j=0;j<8;j++)b(6.611,2.12,(j-3.5)*1.184,.078,4.166,.043,black);
 for(const z of [-2.788,0,2.788]){
   table(5.969,z,.918,2.466,.958,black,ivory);
   row(5.951,.96,z,9,.242,'cologne');
   b(6.577,2.25,z,.128,1.838,1.947,black);
   b(6.491,2.25,z,.063,1.75,1.859,0xe5d2b7);
   glow(6.268,3.276,z,.411,1.919)
 }
}

function sea({b,p,r,crystal,shell,down,table,row,footprint,glow,sign}){
 const green=0x005041;
 shell(0xeee9dc,0xe7dac3,white,0xd2be97);
 for(let i=0;i<18;i++){
   const a=2*PI*i/18;
   b(3.464+.066*Math.cos(a),4.272,.041*Math.sin(a),.024,.387,.022,gold,metal)
 }
 crystal(3.441,0,1.473,1.398);
 p(4.876,.033,0,3.733,.011,3.733,0x292a32,stone);
 footprint(4.741,0,1.697,2.745);
 for(const s of [-1,1]){
   b(4.724,.539,.811*s,.962,1.001,.247,white,stone);
   b(4.724,.121,.811*s,1.016,.154,.289,gold,metal);
   glow(3.446,4.245,s*4.456,6.382,.051);
   for(const x of [1.452,3.412,5.349]){
     down(x,s*2.343);
     b(x,2.418,s*4.673,1.759,3.648,.088,0xdeccb1);
     b(x,2.418,s*4.618,1.691,3.576,.054,ivory)
   }
   table(2.537,s*4.161,3.78,.994,.943,ivory,s===1?0xf8efdf:0xc9a276);
   row(2.477,.947,4.138*s,14,.225,'cream',true);
   for(let j=0;j<3;j++){
     const x=1.227+j*1.261;
     b(x,2.41,s*4.532,1.002,1.667,.093,gold,metal);
     b(x,2.409,s*4.471,.917,1.58,.082,[0x16473b,0x134567,ivory][j],stone);
     for(let k=0;k<3;k++){
       const y=1.742+k*.532;
       b(x,y,s*4.271,.978,.033,.299,white,lit);
       row(x,y+.021,s*4.266,3,.252,'cream',true,k)
     }
   }
   for(const x of [1.8,3.373]){
     p(x,.322,s*3.125,.268,.603,.268,gold,metal);
     r(x,.657,s*3.125,.76,.179,.73,green);
     r(x,.931,s*2.827,.76,.604,.168,green);
     footprint(x,s*3.136,.776,.74)
   }
 }
 b(4.723,1.048,0,1.51,.172,2.623,ivory,stone);
 sign?.('LA MER',3.96,1.035,0,.616,.158,-PI/2,'#fff4dc','#836331');
 for(let j=0;j<3;j++)row(4.241+j*.469,1.137,0,7,.32,'cream',false,j);
 b(6.517,2.072,0,.286,3.446,2.789,gold,metal);
 b(6.341,2.07,0,.102,3.355,2.652,0x183d5b,stone);
 for(let j=0;j<58;j++){
   const z=Math.cos(j*2.395)*1.149*Math.sqrt((j+.5)/58),h=Math.sin(j*2.395)*1.415*Math.sqrt((j+.5)/58);
   p(6.252,2.04+h,z,.046+.123*(j%5)/5,.045,.046+.123*(j%5)/5,[0x6686ab,0xf1ecc9,0x9fbace][j%3],j%5?metal:lit,0,PI/2)
 }
 footprint(6.341,0,.353,2.789,3.9)
}

function salon({b,p,r,shell,table,glow,down,footprint,row,makeup}){
 const linen=0xf3ebd9;
 shell(0xeee0c8,linen,white,linen);
 glow(6.32,4.363,0,.11,9.186);
 for(const s of [-1,1]){
   glow(3.393,4.363,s*4.474,6.512,.101);
   for(let j=0;j<4;j++)down(1.167+1.473*j,s*2.617);
   for(const x of [1.68,4.682]){
     b(x,2.359,s*4.687,2.613,3.302,.076,gold,metal);
     b(x,2.359,s*4.64,2.54,3.202,.044,linen);
   }
 }
 b(6.583,2.22,-.819,.167,4.413,1.408,0xce964b,metal);
 for(let j=0;j<17;j++)b(6.472,2.22,-1.466+j*.081,.036,4.259,.033,0xe6bd82,metal);
 for(let j=0;j<3;j++){
   const y=1.331+j*.713;
   b(6.289,y,-.82,.38,.04,1.381,ivory,lit);
   row(6.305,y+.022,-.82,j===2?1:4,.311,'eau')
 }
 for(const z of [-2.96,2.247]){
   b(6.617,2.481,z,.091,1.652,2.625,gold,metal);
   b(6.556,2.481,z,.041,1.556,2.522,z>0?0x2a2321:0xf8ebd2,stone);
   for(let j=0;j<9;j++){
     const u=z+(j-4)*.255,h=.291+.32*Math.sin((j+.75)*.348);
     b(6.521,2.031+h*.5,u,.031,h,.199,0xc07f24,metal);
     b(6.517,2.077+h,u,.037,.116,.117,black)
   }
   table(5.994,z,.904,2.912,.999,ivory,linen);
   row(5.862,1.001,z,11,.219,'eau');
   row(6.147,1.001,z,11,.219,'eau')
 }
 table(3.294,4.043,3.044,.96,.954,ivory,linen);
 for(const x of [2.374,3.366,4.333])makeup(x,4.037,.87,.901,.96,2);
 b(3.64,.042,-2.464,4.316,.019,3.491,0x4b4a5a,stone);
 for(let i=0;i<14;i++)for(let j=0;j<6;j++)
   b(1.649+i*.306,.054,-3.951+.552*j+.121*Math.sin(i+j),.327,.004,.154,[0x656f8b,0xbabbbe,0x929bb2][j%3],'silk',.29*Math.cos(i+j));
 // Rounded chairs and loose cushions around the low consultation table.
 for(const z of [-1.754,-3.282]){
   p(3.846,.442,z,1.044,.824,1.044,linen);
   for(let j=0;j<10;j++){
     const a=-1.402+j*.311;
     b(3.846+.427*Math.cos(a),.687,z+.427*Math.sin(a),.143,.718,.165,linen,'silk',-a);
   }
   r(4.044,.945,z,.155,.365,.681,0x333953,'silk',0,-.22);
   footprint(3.846,z,1.1,1.1)
 }
 p(3.616,.427,-2.515,.533,.75,.533,0xad8363,wood);
 p(3.617,.82,-2.515,.626,.041,.626,ivory);
 footprint(3.62,-2.515,.603,.603);
 for(const z of [-3.294,-1.723])b(2.294,.564,z,.432,1.089,.402,white,stone);
 r(2.292,1.115,-2.513,.946,.137,2.699,white,stone);
 footprint(2.292,-2.513,1.008,2.693);
 for(let i=0;i<3;i++)row(2.023+i*.279,1.184,-2.513,10,.239,'parfum',false,i)
}

function jewelBox({b,p,o,shell,crystal,footprint,down,glow,sign}){
 shell(0x161317,0x292329,black,gold);
 crystal(2.806,0,1.903,1.396);
 function decanter(x,y,z,k){
   const c=[0xcc132e,0x2d4578,gold,0x0c543c,0xefe2c5][k%5];
   if(k===2){
     o(x,y+.203,z,.339,.339,.339,gold,metal);
     p(x,y+.388,z,.142,.077,.142,gold,metal);
     for(let j=0;j<7;j++){
       const t=2*PI*j/7;
       o(x+.083*Math.cos(t),y+.443,z+.083*Math.sin(t),.034,.085,.034,gold,metal)
     }
     return
   }
   p(x,y+.036,z,.288,.07,.288,gold,metal);
   o(x,y+.224,z,.283,.368,.253,c,metal);
   o(x-.123,y+.22,z,.051,.145,.119,gold,metal);
   p(x,y+.399,z,.147,.105,.147,gold,metal);
   o(x,y+.501,z,.166,.148,.166,c,metal)
 }
 for(const s of [-1,1]){
   for(const x of [1.376,3.509,5.642]){
     b(x,2.317,4.665*s,1.951,3.24,.119,gold,metal);
     b(x,2.317,4.581*s,1.866,3.143,.081,0xf0c98d);
     b(x,.606,4.205*s,2.105,1.14,1.039,black,metal);
     b(x,1.188,4.205*s,2.096,.051,1.038,gold,metal);
     for(let j=0;j<3;j++){
       const u=x+(j-1)*.574;
       b(u,1.817,s*4.199,.536,1.207,.534,0xa9bace,glass);
       b(u,1.331,s*4.2,.504,.222,.492,black);
       decanter(u,1.449,s*4.198,j+Math.floor(x))
     }
     glow(x,3.736,4.41*s,1.838,.213);down(x,2.414*s)
   }
   footprint(3.497,s*4.195,6.323,1.019,3.74);
   for(let i=0;i<10;i++)b(.152,.276+i*.442,4.265*s,.16,.018,.991,gold,metal);
   b(.217,2.236,s*4.265,.114,4.47,1.031,black);
   for(const x of [1.088,3.961]){
     const z=s*2.65;
     footprint(x,z,1.157,1.369,2.331);
     b(x,.613,z,1.135,1.155,1.352,black,metal);
     for(let i=0;i<3;i++)b(x,.12+i*.517,z,1.153,.037,1.379,gold,metal);
     b(x,1.835,z,1.044,1.232,1.254,0xaac2d1,glass);
     for(const u of [-1,1])for(const v of [-1,1])
       b(x+.522*u,1.82,z+.638*v,.024,1.247,.024,gold,metal);
     glow(x,2.446,z,1.073,1.311);
     p(x,1.308,z,.804,.225,.804,black);
     decanter(x,1.425,z,x>2?2+s:1+s)
   }
 }
 for(let i=0;i<7;i++)b(6.58,.491+.567*i,0,.035,.017,9.535,gold,metal);
 b(6.52,2.264,0,.102,1.808,3.057,black);
 sign?.('AMAFFI',6.453,2.245,0,2.067,.521,-PI/2,'#161317','#ecc089')
}

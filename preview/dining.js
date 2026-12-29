// Individual MBS branch studies. Source links and scope are in DINING.md.
// Coordinates run from the public threshold towards the back bar.
const styles=new Map([
 ['Angelina','cart'],['Beanstro','stripe'],['Black Tap Craft Burgers & Beer','burger'],
 ['BreadTalk','bread'],['Canton Paradise','cant'],['CUT by Wolfgang Puck','cut'],
 ['Din Tai Fung','steam'],['estiatorio Milos','milos'],['HEYTEA','tea'],
 ['Ippudo','ramen'],['Läderach','cocoa'],['Maison Boulud by Daniel Boulud','maison'],
 ['Old Seng Choong','tins'],['PS.Cafe','cafe'],['Sen of Japan','sen'],
 ['Toast Box','toast'],['Venchi','gelato'],['Yardbird Southern Table & Bar','yard']
]);
const dark=0x201f1f,coal=0x313134,brass=0xc79b59,bone=0xf0e6d1,white=0xfdf8ef,amber=0xeba151,
      oak=0xb77645,walnut=0x5a3325,wine=0x77332a,metal='metal',lit='lit',glass='glass',
      grain='timber',stone='stone',pair=[-1,1],{cos,sin,PI}=Math;
export function dining({name},kit){
 const style=styles.get(name);
 if(!style)return false;
 const {b,p,o,r,block,shade}=kit;
 function room(floor,walls,ceiling,lining=stone){
   b(3.42,.022,0,6.74,.006,9.56,floor,stone);
   b(3.42,4.49,0,6.74,.09,9.56,ceiling,lining);
   b(6.7,2.25,0,.11,4.47,9.54,walls,lining);
   for(const s of pair){
     b(3.44,2.25,4.78*s,6.73,4.47,.105,walls,lining);
     b(3.44,.125,4.705*s,6.73,.21,.044,ceiling,grain)
   }
 }
 function base(x,z,w,d,h,c,m=grain){
   b(x,.5*(h+.025),z,w,h-.025,d,c,m);
   block(x,0,z,w,d,h+.3);shade(x,.006,z,w+.47,d+.47)
 }
 function casework(x,z,w,d,h,c,top=bone){
   base(x,z,w,d,h,c);
   b(x,h+.028,z,w+.045,.057,d+.035,top,stone);
   b(x,.106,z,w+.009,.131,d+.006,dark,metal)
 }
 function frame(x,y,z,w,d,c,m=metal,t=.049){
   for(const s of pair){
     b(x+w*.5*s,y,z,t,t,d+t,c,m);
     b(x,y,z+d*.5*s,w,t,t,c,m)
   }
 }
 function canopy(cols=4,rows=3){
   for(let j=0;j<cols;j++)for(let k=0;k<rows;k++){
     const x=.9+5*j/(cols-1),z=-3.71+7.42*k/(rows-1);
     p(x,4.408,z,.164,.058,.164,dark,metal);
     p(x,4.375,z,.114,.02,.114,white,lit)
   }
 }
 function pendant(x,y,z,c,rad=.23){
   p(x,(4.45+y)*.5,z,.014,4.45-y,.014,c,metal);
   p(x,y+rad*.47,z,rad*.4,.122,rad*.4,c,metal);
   o(x,y,z,rad,rad*1.09,rad,0xffe1a2,lit)
 }
 function band(x,y,z,rad,c,m=metal,sweep=0,steps=36){
   for(let j=0;j<steps;j++){
     const angle=(j+.5)*(sweep?PI:2*PI)/steps;
     const l=rad*(sweep?PI:2*PI)*1.015/steps;
     if(sweep)b(x,y+rad*sin(angle),z+rad*cos(angle),.099,.059,l,c,m,0,0,angle-PI*.5);
     else b(x+rad*sin(angle),y,z+rad*cos(angle),l,.056,.047,c,m,angle)
   }
 }
 function arch(x,z,h,rad,c,m=metal){
   for(const s of pair)b(x,h*.5,z+s*rad,.1,h,.081,c,m);
   band(x,h,z,rad,c,m,1,20)
 }
 function bottle(x,y,z,i){
   const c=[0x393825,0x834625,0x475032,0x722c22,0xcaaa71,0x3f2927][i%6];
   const h=.172+(i%4)*.023;
   p(x,y+h*.5,z,.084,h,.084,c);
   p(x,y+h*.51,z,.086,.079,.086,i%3?white:brass);
   p(x,y+h+.043,z,.038,.095,.038,c);
   p(x,y+h+.093,z,.041,.029,.041,i%2?dark:brass,metal)
 }
 function bar(x,y,w,n,tier,c){
   for(let j=0;j<=tier;j++){
     const h=y+.493*j;
     b(x,h,0,.427,.052,w,c,grain);
     if(j>0)b(x+.108,h-.039,0,.023,.025,w-.025,0xffdb9b,lit);
     if(j<tier)for(let k=0;k<n;k++)bottle(x-.037,h+.027,(k-(n-1)*.5)*(w-.4)/(n-1),k+7*j)
   }
   for(let j=0;j<5;j++)b(x-.182,y+tier*.246,(-.5+.25*j)*w,.041,.493*tier,.042,c,metal)
 }
 function cup(x,y,z,c=white){
   p(x,y+.019,z,.172,.021,.172,c);
   p(x,y+.065,z,.107,.079,.107,c);
   p(x,y+.105,z,.09,.008,.09,walnut);
   o(x+.058,y+.073,z,.05,.061,.021,c)
 }
 function stem(x,y,z){
   p(x,y+.01,z,.092,.011,.092,bone,glass);
   p(x,y+.064,z,.012,.111,.012,bone,metal);
   o(x,y+.176,z,.104,.15,.104,0xeeeade,glass)
 }
 function stool(x,z,c){
   p(x,.073,z,.42,.088,.42,dark,metal);
   p(x,.387,z,.075,.619,.075,brass,metal);
   p(x,.43,z,.29,.028,.29,dark,metal);
   p(x,.729,z,.441,.124,.441,c);
   block(x,0,z,.47,.47,.85)
 }
 function table(x,z,c,top,round=false,meal='dinner'){
   const h=.794;
   block(x,0,z,2.21,1.14,1.17);shade(x,.012,z,2.55,1.51);
   p(x,.053,z,.602,.056,.602,dark,metal);
   p(x,.409,z,.096,.72,.096,dark,metal);
   (round?p:b)(x,.755,z,1.238,.075,1.12,top,top===white?stone:grain);
   if(meal==='cloth')b(x,.567,z,1.22,.387,1.106,white);
   for(const u of pair){
     const a=x+u*.83;
     r(a,.498,z,.538,.121,.557,c);
     r(a+u*.225,.758,z,.103,.525,.57,c,undefined,0,-u*.095);
     for(const v of pair)for(const d of pair)b(a+v*.2,.23,z+d*.207,.034,.426,.034,walnut,grain,0,-v*.072);
     const px=x+.348*u;
     if(meal==='coffee')cup(px,h,z);
     else if(meal==='ramen'){
       o(px,h+.086,z,.29,.18,.29,wine);p(px,h+.132,z,.253,.01,.253,amber);
       o(px,h+.147,z+.05,.085,.024,.079,white);
       for(const a of pair)b(px,h+.182,z+.011*a,.348,.012,.011,walnut,grain,.47)
     }else{
       p(px,h+.015,z,.287,.026,.287,white);p(px,h+.029,z,.222,.007,.222,bone);
       stem(px-u*.129,h,z+.166*u);
       for(const v of pair)b(px,h+.019,z+v*.192,.225,.015,.021,0xc9c4b4,metal)
     }
   }
 }
 function banquette(s,c,tufts){
   base(3.32,4.148*s,5.83,.841,.48,c);
   b(3.32,.862,s*4.508,5.83,.819,.137,c);
   for(let i=0;i<tufts;i++)b(.44+(i+.5)*5.76/tufts,.878,4.42*s,5.48/tufts,.757,.126,c);
   for(const x of [1.22,3.28,5.34]){
     p(x,.381,3.302*s,.085,.736,.085,coal,metal);
     b(x,.777,3.302*s,1.22,.069,.844,white,stone);
     for(const u of pair)cup(x+u*.31,.813,3.29*s);
     block(x,0,3.302*s,1.25,.89,1)
   }
 }
 function pastry(x,y,z,j){
   const c=[0xedbf7a,0xd59d58,0x663826,0xeca168,0xe6a999][j%5];
   p(x,y+.013,z,.142,.022,.142,white);
   o(x,y+.058,z,.12,.079,.127,c);
   o(x-.018,y+.103,z,.043,.035,.046,j%2?wine:bone)
 }
 function display(x,z,w,d,c,tiers,count){
   casework(x,z,w,d,.787,c);
   const high=.843+tiers*.31;
   b(x-.5*w,.5*(high+.845),z,.017,high-.845,d,0xbccfd1,glass);
   for(let j=0;j<=tiers;j++){
     const y=.848+.31*j;
     b(x,y,z,w,.017,d,0xb5c5c8,glass);
     b(x-w*.5,y,z,.033,.024,d,c,metal);
     if(j===tiers)continue;
     b(x+.32*w,y+.244,z,.035,.024,d,0xffe3b4,lit);
     for(let k=0;k<count;k++)for(const u of pair)
       pastry(x+.198*w*u,y+.009,z+(k+.5-count*.5)*(d-.11)/count,k+j+u+1)
   }
   for(const u of pair)for(const v of pair)b(x+.5*w*u,(.84+high)*.5,z+d*.5*v,.028,high-.84,.028,c,metal)
 }
 function grid(x,y,z,width,height,cols,rows,c){
   for(let j=0;j<=cols;j++)b(x,y,z+width*(j/cols-.5),.053,height,.038,c,metal);
   for(let i=0;i<=rows;i++)b(x,y+height*(i/rows-.5),z,.053,.041,width,c,metal)
 }
 function packet(x,h,z,w,t,c){
   b(x,h+t/2,z,.158,t,w,c);
   b(x-.082,h+t*.57,z,.009,t*.239,w*.72,bone);
   b(x-.087,h+t*.589,z,.005,.011,w*.472,brass,metal)
 }
 function leafTree(x,z){
   p(x,.347,z,.587,.63,.587,0xb7a98a,stone);p(x,1.61,z,.072,2.409,.072,walnut,grain);
   for(let j=0;j<19;j++){
     const a=j*2.399,y=1.52+.089*j;
     b(x+cos(a)*.179,y,z-sin(a)*.179,.57,.042,.038,oak,grain,a,.82);
     for(const d of [-.34,0,.34])o(x+cos(a+d)*.432,y+.281,z-sin(a+d)*.432,.408,.142,.204,
       [0x254328,0x49562e,0x6c7842][j%3],undefined,a+d,.579)
   }
   block(x,0,z,.63,.63,3.51)
 }
 if(style==='cart'){
   room(0xefece1,0xe9ddca,white);
   canopy();
   // The little wheeled patisserie cart at the glazed entrance.
   const x=1.086,z=2.728;
   b(x,.573,z,.848,.527,1.82,bone,stone);
   block(x,0,z,.95,1.94,2.35);shade(x,.008,z,1.13,2.29);
   b(x,.889,z,.956,.073,1.948,white,stone);
   for(const u of pair)for(const s of pair){
     const wx=x+.415*u,wz=z+.655*s;
     p(wx,.317,wz,.576,.061,.576,0x7d7873,metal,0,PI*.5);
     p(wx+u*.038,.317,wz,.518,.064,.518,white,metal,0,PI*.5);
     for(let j=0;j<10;j++)b(wx+u*.073,.317,wz,.016,.513,.019,brass,metal,0,0,j*PI/10);
     b(wx,.998,wz,.031,1.942,.032,brass,metal)
   }
   for(let i=-4;i<=4;i++)for(const u of pair)pastry(x+.214*u,.929,z+i*.184,i+4);
   b(x,2.008,z,1.075,.098,2.126,bone);
   frame(x,1.963,z,1.07,2.12,brass);
   kit.sign?.('ANGELINA',.652,.617,z,1.46,.253,-PI/2,'#ede4d3','#7e633e');
   display(5.777,-1.12,1.125,4.91,brass,3,13);
   for(const d of [-2.96,-1.042,.876]){
     arch(6.462,d,2.635,.885,brass);
     b(6.539,1.537,d,.084,3.007,1.62,0xddd4be,stone)
   }
   for(const x of [2.92,5.077])pendant(x,3.15,-.46,brass,.32);
   table(2.54,-2.852,0xb77456,white,true,'coffee');
   table(4.81,2.85,0xb77456,white,true,'coffee');
   // Suspended stacked trays for tea pastries.
   p(4.81,1.047,2.85,.017,.494,.017,brass,metal);
   for(let j=0;j<2;j++){
     const y=.934+j*.233;p(4.81,y,2.85,.35,.018,.35,white);
     for(let i=0;i<3;i++)pastry(4.81+.092*cos(i*2.094),y+.01,2.85+.092*sin(i*2.094),i+j)
   }
 }else if(style==='stripe'){
   room(0xe7dfce,0x916b49,0x706359,grain);
   for(let i=0;i<14;i++)b(3.394,.028,(i-6.5)*.677,6.644,.004,.347,dark,stone);
   frame(3.41,4.364,0,6.017,8.92,bone,lit,.074);
   for(let i=0;i<34;i++){
     const a=2.399*i,rad=.19+.039*i;
     pendant(3.34+rad*cos(a),2.866+.423*sin(i*1.25),rad*sin(a),brass,.147)
   }
   display(5.73,-1.008,1.019,4.23,dark,2,9);
   for(const u of [1.631,4.284])table(u,2.827,coal,0x353232,true,'coffee');
   table(2.067,-3.129,coal,0x272629,true,'coffee');
   for(let i=0;i<6;i++)p(6.531,1.753+.515*sin(i),1.739+i*.439,.253+i*.04,.053,.253+i*.04,bone,stone,0,PI/2);
   for(let i=0;i<21;i++)b(6.537,2.175,-4.4+i*.253,.102,4.234,.039,oak,grain)
 }else if(style==='burger'){
   room(0x3f3b32,0x2d3236,dark,grain);
   for(let x=0;x<12;x++)for(let z=0;z<17;z++)
     if((x+z)%2)b(.37+x*.547,.028,-4.392+z*.549,.54,.004,.54,0xe6dfcb,stone);
   for(const x of [.694,2.18,3.666,5.152,6.424]){
     b(x,4.245,0,.127,.274,9.367,0x633d28,grain);
     for(const d of [-3,-1,1,3])pendant(x,3.08+.167*cos(d+x),d,dark,.17)
   }
   banquette(-1,coal,12);
   casework(5.374,.767,1.145,6.173,1.08,dark,0x36302c);
   for(let j=0;j<17;j++)b(4.781,.585,-1.93+j*.334,.041,1.005,.163,j%2?0x655e52:0xa59e8d,grain,0,0,.324);
   grid(6.443,2.266,0,8.878,3.871,32,15,0x646059);
   for(const d of [-1.581,-.44,1.341,3.01]){
     stool(4.188,d,0x9b522c);
     p(5.077,1.152,d,.337,.031,.337,white);
     for(let j=0;j<4;j++)p(5.073,1.194+j*.041,d,.212,.041,.212,[oak,walnut,0x7d9b46,amber][j]);
     o(5.075,1.345,d,.227,.117,.213,0xcd843e);
     p(5.084,1.343,d+.337,.131,.405,.131,0xe5b7a0);
     for(let j=0;j<5;j++)o(5.079+.049*cos(j*1.327),1.591,d+.337+.046*sin(j*1.327),.098,.13,.102,white);
     b(5.079,1.697,d+.373,.014,.295,.014,wine,undefined,0,0,.165)
   }
   table(1.66,2.813,0x724130,oak);
   leafTree(2.821,4.073)
 }else if(style==='bread'){
   room(0xdac5ad,0xada596,0xe3d8c7);
   canopy();
   // Recessed bakery windows behind the central pastry islands.
   for(const z of [-3.105,0,3.105]){
     b(6.59,1.392,z,.064,2.647,2.774,0x4a473f,metal);
     p(6.587,2.709,z,2.771,.071,2.771,0x4a473f,metal,0,PI/2);
     arch(6.431,z,2.737,1.406,bone);
     for(let i=0;i<7;i++)b(6.377,.517+i*.291,z,.334,.033,2.337,0x8b8581,metal);
     pendant(5.847,3.085,z,brass,.438)
   }
   for(const z of [-2.963,2.963]){
     casework(3.036,z,3.894,1.083,.835,oak);
     for(let k=0;k<6;k++){
       const x=1.441+.64*k;
       b(x,.924,z,.579,.044,.946,bone,grain);
       for(let j=0;j<4;j++)for(const u of pair){
         const v=z+(j-1.5)*.221;
         o(x+u*.136,1.026,v,.228,.143,.194,[0xcc894f,0xa86424,0xf1ba6f,0xdf9855][(j+k)%4]);
         for(let m=-1;m<=1;m++)b(x+u*.136+m*.047,1.093,v,.013,.011,.082,bone,undefined,.409)
       }
       b(x,1.007,z-Math.sign(z)*.477,.26,.132,.033,white)
     }
     for(const u of pair)b(3.032,1.172,z+u*.535,3.879,.637,.019,0xe0ece7,glass)
   }
   casework(5.347,0,.817,2.137,1.007,oak);
   for(let k=0;k<11;k++)packet(5.214,1.069,(k-5)*.177,.139,.23,k%2?amber:wine)
 }else if(style==='cant'){
   room(0xb69b7e,0xdecdb8,0xf6e2ca);
   for(let i=0;i<7;i++)b(.348+i*.995,4.378,0,.079,.119,9.413,bone);
   for(let j=0;j<10;j++)b(3.42,4.378,(j-4.5)*1.016,6.455,.116,.081,bone);
   frame(3.41,4.295,0,6.029,8.928,0xffdfad,lit,.069);
   for(const s of pair){
     for(let j=0;j<10;j++){
       const k=3.074+(j-4.5)*.078;
       b(3.108,2.24,s*k,.046,4.415,.029,brass,metal)
     }
     block(3.108,0,s*3.074,.081,.84,4.42);
     for(const x of [1.68,4.72])table(x,2.893*s,0xb7976b,white);
     b(6.53,2.14,2.971*s,.091,3.914,2.55,0xc28c77,stone);
     grid(6.426,2.14,2.971*s,2.55,3.914,7,3,brass)
   }
   table(5.23,0,0xcbae8e,white,true);
   for(let j=0;j<16;j++)pendant(5.23+.721*cos(j*2.4),2.826+.299*sin(j),.71*sin(j*2.4),brass,.136)
 }else if(style==='cut'){
   room(0x483430,0x2b201f,0x885632,grain);
   for(let j=0;j<19;j++)b(3.4,4.41,(j-9)*.498,6.561,.077,.433,j%2?0x715133:0x926442,grain);
   canopy(5,4);
   bar(6.28,.738,8.932,27,5,walnut);
   for(const z of [-2.884,0,2.884]){
     b(5.768,2.189,z,.053,4.377,.078,brass,metal);
     b(5.753,2.189,z,.026,4.26,2.779,0xbfb3a4,glass)
   }
   block(6.148,0,0,.927,9.19,4.42);
   for(const s of pair){
     for(const x of [1.513,4.206]){
       table(x,2.758*s,0x722921,0x45261f);
       p(x,.818,2.758*s,.142,.045,.142,brass,metal);
       p(x,.892,2.758*s,.104,.115,.104,0xffae54,lit)
     }
     for(let j=0;j<4;j++)b(.883+j*1.462,2.223,4.665*s,1.355,4.193,.061,0x4a3230,grain)
   }
 }else if(style==='steam'){
   room(0xd2b899,0xb6825e,bone,grain);
   for(let k=0;k<40;k++)b(6.572,2.23,-4.296+.219*k,.081,4.297,.106,oak,grain);
   for(const x of [1.251,3.518,5.798])for(const d of [-3.26,0,3.26])pendant(x,3.251,d,walnut,.411);
   banquette(1,0xba8a61,10);
   casework(5.409,-1.004,1.035,5.831,.983,oak);
   for(let j=0;j<4;j++)b(4.872,.305+j*.17,-1.004,.036,.021,5.793,0x793e27,grain);
   // Stacked bamboo baskets behind the dumpling counter glazing.
   for(let k=0;k<8;k++){
     const z=-3.462+k*.684,y=1.044;
     for(let j=0;j<1+k%3;j++){
       p(5.336,y+.061+j*.103,z,.406,.105,.406,0xc99256,grain);
       p(5.336,y+.113+j*.103,z,.41,.016,.41,bone,grain)
     }
     for(let j=0;j<5;j++)o(5.336+.114*cos(j*1.257),y+.153+k%3*.103,z+.114*sin(j*1.257),.109,.11,.101,white)
   }
   b(4.957,1.982,-1.004,.031,1.875,5.77,0xd4e3ea,glass);
   for(let j=0;j<4;j++)b(4.931,1.982,-3.887+j*1.922,.067,1.875,.045,dark,metal);
   b(5.392,2.965,-1.004,1.006,.099,5.815,wine);
   casework(1.384,-3.092,.946,2.401,1,oak);
   b(1.293,1.314,-3.12,.083,.408,.634,coal,metal,0,.289)
 }else if(style==='milos'){
   room(0xc6a58c,0xf0ddca,0xead8bf);
   canopy();
   // Linen partitions, pale dining chairs and stoneware.
   for(const s of pair)for(let j=0;j<34;j++){
     const x=.472+j*.175;
     b(x,2.336,4.529*s,.228,3.994,.052,j%2?0xf2e8d8:0xd9c9b5,undefined,j%2?.58:-.58)
   }
   for(const s of pair)for(const x of [1.621,4.361]){
     table(x,2.922*s,0xe0c9ac,white,false,'cloth');
     bottle(x,.804,2.922*s,0)
   }
   casework(5.876,0,.918,3.281,1.061,0xd4bda0);
   for(let j=0;j<7;j++){
     const z=(j-3)*.453;
     pendant(5.838,2.819+.107*(j%2),z,brass,.184);
     for(let u=0;u<2;u++)bottle(5.739+u*.244,1.119,z,j+u)
   }
   o(6.043,.726,3.922,.94,1.309,.94,0x996443,stone);
   p(6.043,1.293,3.922,.511,.339,.511,0x9c6c4a,stone);
   p(6.043,1.461,3.922,.434,.01,.434,walnut);
   block(6.043,0,3.922,.944,.944,1.453)
 }else if(style==='tea'){
   room(0xb5a695,0xc5bbaf,0xc9beb3);
   // HEYTEA’s light hoop, asymmetrical shelving and open floor.
   band(3.581,3.106,.071,1.529,bone,lit,0,52);
   for(let i=0;i<3;i++)p(3.581+1.516*cos(i*2.094),3.782,.071+1.516*sin(i*2.094),.016,1.345,.016,coal,metal);
   casework(5.01,.359,1.001,4.291,1.061,0x98938a,0x9d978b);
   b(4.482,.111,.359,.035,.047,4.241,0xffce87,lit);
   b(6.498,2.38,-.415,.092,1.369,1.747,0x4bafd0,lit);
   for(let k=0;k<3;k++){
     const z=-1.004+k*.577;
     b(6.431,2.274,z,.058,.589,.245,[0xf4c482,0xf9dfbb,0x93af71][k]);
     b(6.404,2.631,z,.029,.114,.281,bone)
   }
   for(let i=0;i<6;i++)for(let j=0;j<3;j++)p(6.546,1.484+.319*j,.837+i*.341,.054,.079,.054,walnut,metal,0,PI/2);
   for(let j=0;j<2;j++){
     const y=1.291+j*.913;
     b(3.284,y,-4.529,4.976,.067,.323,coal);
     b(3.284,y-.089,-4.641,4.898,.041,.047,0xffd384,lit);
     for(let k=0;k<5;k++)p(1.393+k*.989,y+.099,-4.557,.16,.124,.16,dark)
   }
   for(const z of [-1.19,-.952,-.714]){
     p(4.857,1.249,z,.133,.247,.133,0xb68f5c);
     p(4.857,1.379,z,.141,.023,.141,bone)
   }
   for(const x of [1.657,4.187])base(x,4.083,1.946,.642,.484,0x696254)
 }else if(style==='ramen'){
   room(0x655444,0xd2ba9d,white);
   frame(3.418,4.299,0,6.055,8.908,bone,lit);
   for(let j=0;j<5;j++){
     const z=(j-2)*1.748;
     b(6.512,2.265,z,.121,2.675,1.574,dark,grain);
     b(6.428,2.265,z,.089,2.547,1.467,0xf4e1b9);
     for(let k=0;k<9;k++){
       const phi=j*7+k*1.76;
       o(6.377,2.067+.517*cos(phi),z+.409*sin(phi),.021,.597,.36,[0xb04730,0x3f4751,0xe8b267][k%3],undefined,0,0,phi)
     }
   }
   casework(6.113,0,.604,8.976,.939,walnut);
   for(const s of pair)for(const x of [1.778,4.391]){
     table(x,2.841*s,0x685241,oak,false,'ramen');
     pendant(x,3.306,2.841*s,brass,.216);
     for(const h of [-.244,-.068,.068,.244])band(x,3.306+h,2.841*s,.438-h*h,0xbdb8a6,metal,0,15)
   }
   for(let j=0;j<7;j++)b(.376,3.147,(j-3)*.57,.045,.769,.547,j===3?wine:bone);
   for(let j=0;j<30;j++)b(.592+j*.19,2.311,-4.665,.069,4.222,.077,oak,grain)
 }else if(style==='cocoa'){
   room(0xc8b6a6,0x564238,coal,grain);canopy(5,3);
   // Open slab trays and shelves of narrow chocolate bars.
   for(const s of pair){
     const z=s*2.908;
     casework(2.47,z,1.129,2.962,.802,dark);
     for(let j=0;j<5;j++)for(let k=0;k<2;k++){
       const a=2.23+k*.491,d=z+(j-2)*.535;
       const chocolate=[0x532a1f,0xa46644,0xe0be8b,0x432019][(k+j)%4];
       b(a,.899,d,.459,.048,.501,0x3d2b23);
       for(let t=0;t<4;t++)b(a,.943+t*.025,d,.414,.024,.478,chocolate,undefined,t*.018);
       for(let h=0;h<9;h++)o(a+.126*sin(1.632*h),1.045,d+.151*cos(2.375*h),.046,.028,.032,h%2?bone:amber);
       b(a-.184,1.121,d,.03,.117,.172,white,undefined,0,.126)
     }
     b(1.93,1.196,z,.022,.671,2.919,0xd1e6eb,glass);
     b(2.47,1.54,z,1.116,.024,2.919,0xd1e6eb,glass);
     b(2.753,1.505,z,.046,.031,2.881,bone,lit)
   }
   casework(5.816,0,.923,7.827,1,0x59321d);
   for(let j=0;j<4;j++){
     const y=1.221+j*.613;
     b(6.317,y,0,.532,.06,7.693,walnut,grain);
     b(6.059,y-.022,0,.037,.027,7.636,bone,lit);
     for(let i=0;i<28;i++)packet(6.186,y+.032,(i-13.5)*.252,.191,.376,[0xf1b844,0x886548,0x201714,0xc5846a,0x605480][(Math.floor(i/4)+j)%5])
   }
 }else if(style==='maison'){
   room(0x644232,0xebd7bc,0xc9aa85);
   for(const x of [.584,2.478,4.372,6.266])b(x,4.184,0,.157,.212,9.367,coal,metal);
   for(const s of pair){
     b(3.415,4.228,s*3.743,6.381,.159,.148,coal,metal);
     b(3.415,4.034,s*3.682,6.381,.042,.042,bone,lit);
     for(const x of [1.789,4.44]){
       table(x,s*2.83,0xb06649,oak,true);
       stem(x,.799,s*2.83);
       pendant(x,2.96,s*2.83,brass,.254);
       for(let k=0;k<9;k++){
         const a=k*2*PI/9;
         b(x+.222*cos(a),2.978,s*2.83+.222*sin(a),.023,.437,.037,brass,metal)
       }
     }
   }
   for(const z of [-2.809,0,2.809]){
     arch(6.392,z,2.584,1.302,bone,stone);
     b(6.548,1.336,z,.111,2.496,2.37,0x4d3932,grain);
     p(6.523,2.58,z,2.372,.104,2.372,0x4d3932,grain,0,PI/2);
     for(let j=0;j<4;j++)b(6.288,.832+j*.467,z,.379,.054,2.171,brass,metal)
   }
   leafTree(5.882,.421);leafTree(.748,-4.06)
 }else if(style==='tins'){
   room(bone,0x975f42,bone,grain);canopy();
   const jade=0x427570;
   for(const s of pair){
     b(.294,2.129,3.79*s,.179,4.252,.134,jade);
     casework(1.113,3.161*s,1.092,2.529,.802,0xb17e57);
     for(let i=0;i<7;i++)packet(1.232,.863,3.161*s+(i-3)*.284,.267,.348,[wine,jade,amber][Math.floor(i/3)])
   }
   for(let j=0;j<5;j++){
     const y=.529+j*.603;
     b(6.399,y,0,.44,.076,8.674,oak,grain);
     b(6.235,y-.053,0,.041,.042,8.539,0xffc98d,lit);
     for(let k=0;k<24;k++){
       const z=(k-11.5)*.346;
       p(6.335,y+.249,z,.25,.419,.25,[0x662b2c,0x4f3332,jade,0x65372d][Math.floor(k/6)]);
       p(6.335,y+.473,z,.251,.043,.251,brass,metal);
       b(6.213,y+.252,z,.015,.163,.104,brass)
     }
   }
   block(6.387,0,0,.52,8.754,3.5);
   p(4.831,.426,0,1.449,.813,1.449,walnut,grain);
   p(4.831,.877,0,1.613,.084,1.613,white,stone);
   block(4.831,0,0,1.64,1.64,1.824);
   for(let i=0;i<13;i++){
     const a=i*2*PI/13;
     p(4.831+.618*cos(a),1.059,.618*sin(a),.218,.276,.218,wine);
     p(4.831+.618*cos(a),1.211,.618*sin(a),.221,.029,.221,brass,metal)
   }
   for(let x=0;x<12;x++)for(let z=0;z<16;z++)
     b(.38+x*.539,.029,(z-7.5)*.567,.112,.006,.112,walnut,stone,PI/4)
 }else if(style==='cafe'){
   room(white,0xefebe3,0xece2ce);canopy(3,3);
   // Black grilles, white stone, hanging spirits rail and long pastry counter.
   for(let j=0;j<10;j++)b(3.369,.028,(j-4.5)*.933,6.62,.006,.196,dark,stone);
   for(const s of pair){
     for(let k=0;k<5;k++)b(.643+k*1.382,2.252,s*4.64,.067,4.371,.053,dark,metal);
     for(let j=0;j<5;j++)b(3.399,.613+j*.834,s*4.64,6.59,.061,.059,dark,metal)
   }
   grid(6.375,2.18,0,8.94,3.972,12,6,dark);
   display(4.938,-1.845,1.031,4.131,dark,2,12);
   casework(4.938,1.996,1.031,3.54,1.069,dark,white);
   for(let j=0;j<28;j++)b(4.402,.555,1.996+(j-13.5)*.124,.027,.934,.103,coal);
   bar(5.031,2.737,7.826,28,2,dark);
   for(const z of [-3.84,-1.94,0,1.94,3.84])b(4.875,3.561,z,.038,1.716,.043,dark,metal);
   for(const s of pair)table(1.752,s*2.966,walnut,white,true,'coffee');
   leafTree(3.303,4.094)
 }else if(style==='sen'){
   room(0x5e4732,0x39312a,0x342820,grain);
   // Open counter, warm shelf lighting and square frosted window screens.
   grid(6.425,2.07,0,8.776,3.766,23,9,dark);
   b(6.537,2.072,0,.089,3.76,8.767,0xd2c8b2,stone);
   for(const s of pair){
     b(3.219,2.011,s*4.651,5.994,3.697,.091,0x9e5a33,grain);
     for(let k=0;k<18;k++)b(.432+k*.324,1.987,s*4.584,.045,3.654,.032,dark,metal)
   }
   bar(6.013,1.052,6.65,23,3,oak);
   block(6.013,0,0,.577,6.666,2.92);
   casework(4.646,0,1.002,7.734,1.054,walnut,0xcd955f);
   for(let j=0;j<45;j++)b(4.119,.589,(j-22)*.169,.053,.867,.083,oak,grain);
   b(4.469,3.18,0,.929,.852,7.953,dark,grain);
   b(4.325,2.729,0,.048,.039,7.797,0xffdb9b,lit);
   kit.sign?.('SEN  OF  JAPAN',3.982,3.184,0,3.073,.501,-PI/2,'#201f1f','#ffe6a8');
   for(let j=-4;j<=4;j++){
     const z=j*.789;
     if(Math.abs(z)>1.426)stool(3.583,z,0x787463);
     p(4.435,1.127,z,.259,.018,.259,bone);
     for(const v of pair){
       o(4.43,1.167,z+v*.049,.129,.063,.062,white);
       o(4.43,1.19,z+v*.049,.163,.023,.074,v===1?0xe89563:0xab5340)
     }
     p(4.573,1.18,z+.193,.087,.127,.087,dark)
   }
   for(const s of pair)table(1.438,s*3.091,coal,oak)
 }else if(style==='toast'){
   room(white,0xf2eae0,white);canopy(6,5);
   for(let k=0;k<17;k++)b(.287+k*.388,.028,0,.011,.003,9.291,0x65615a);
   for(let j=0;j<24;j++)b(3.443,.028,(j-11.5)*.391,6.57,.003,.011,0x65615a);
   for(let i=0;i<16;i++)for(let j=0;j<23;j++)
     b(.48+i*.388,.031,(j-11)*.391,.097,.004,.097,coal,stone,PI/4);
   banquette(-1,0x986437,15);
   for(const x of [1.297,3.232,5.167])stool(x,-2.481,walnut);
   table(1.696,2.937,0x634935,white,true,'coffee');
   casework(4.955,2.773,1.348,3.303,.987,white);
   for(let j=0;j<4;j++){
     const z=1.587+j*.74;
     p(4.812,1.084,z,.37,.057,.37,bone);
     for(let k=0;k<4;k++)b(4.814,1.139+k*.066,z,.226,.063,.216,k%2?oak:amber,grain,.116*k);
     cup(5.149,1.044,z)
   }
   for(let i=0;i<8;i++){
     b(6.403,.586+i*.415,0,.358,.039,5.433,white);
     if(i<7)for(let j=0;j<17;j++)packet(6.293,.606+i*.415,(j-8)*.298,.243,.288,[0xa87946,walnut,wine][(j+i)%3])
   }
   block(6.408,0,0,.411,5.464,3.76);
   for(const z of [1.712,2.682,3.652])pendant(4.891,2.829,z,brass,.179)
 }else if(style==='gelato'){
   room(0xe7d8b7,0xf8f0df,white);canopy();
   const colours=[0xb72835,0x224c91,0xf6b632,0x268173,0x70412e,0xb25a28];
   // A tall lattice of bright confectionery, a low tasting island and cone samples.
   for(let j=0;j<7;j++){
     const y=.383+j*.543;
     b(6.381,y,0,.462,.038,8.97,brass,metal);
     b(6.518,y+.048,0,.062,.026,8.823,0xffdfae,lit);
     for(let k=0;k<26;k++)packet(6.294,y+.029,(k-12.5)*.33,.27,.384,colours[(j+Math.floor(k/3))%6])
   }
   for(let j=0;j<=9;j++)b(6.117,2.224,(j-4.5)*.99,.036,4.421,.041,brass,metal);
   block(6.35,0,0,.546,9.011,4.141);
   casework(4.371,-2.641,1.026,3.518,.963,0xd5a561);
   for(let j=0;j<8;j++){
     const z=-4.177+j*.434;
     b(4.397,1.023,z,.729,.053,.38,0xb5bab5,metal);
     for(let k=0;k<5;k++)o(4.145+k*.117,1.074,z,.177,.122,.304,[bone,walnut,0xb7b585,0xe6b3a9][j%4]);
     b(3.953,1.162,z,.04,.118,.219,white)
   }
   b(3.882,1.338,-2.641,.027,.628,3.488,0xd9e6e7,glass);
   casework(1.66,2.977,1.109,2.743,1.141,0xd8bc81);
   for(let i=0;i<3;i++){
     const z=2.18+i*.761;
     p(1.592,1.314,z,.449,.226,.449,amber);
     p(1.592,1.427,z,.387,.017,.387,walnut);
     for(let j=0;j<10;j++)p(1.593,1.457+j*.036,z,.065+j*.02,.042,.065+j*.02,0xcf8e47);
     o(1.591,1.853,z,.27,.254,.27,[walnut,0xb9905f,amber][i])
   }
 }else if(style==='yard'){
   room(0x745338,0xe5ddc9,0xb7834e,grain);
   for(let j=0;j<12;j++)b(3.409,4.336,(j-5.5)*.788,6.61,.202,.173,0x6d4529,grain);
   bar(6.21,1.013,8.546,35,4,0x704d35);
   block(6.196,0,0,.51,8.67,3.311);
   for(const s of pair){
     b(3.517,2.172,4.641*s,6.147,3.581,.081,0xdcd4b8,stone);
     for(let j=0;j<7;j++)b(.591+j*.963,2.233,4.536*s,.075,4.333,.086,white,grain);
     for(let j=0;j<4;j++)b(3.417,.681+j*.984,4.552*s,6.042,.079,.084,white,grain)
   }
   casework(4.532,0,1.056,8.252,1.119,walnut,0x30291f);
   for(const z of [-3.4,-2.58,-1.74,1.74,2.58,3.4]){
     stool(3.469,z,0x314438);
     stem(4.248,1.179,z);
     pendant(4.49,3.136,z,walnut,.219)
   }
   for(let j=-2;j<=2;j++){
     const z=j*.31;
     p(4.728,1.502,z,.07,.658,.07,brass,metal);
     p(4.576,1.752,z,.065,.367,.065,brass,metal,0,PI/2);
     p(4.411,1.681,z,.051,.152,.051,brass,metal);
     p(4.446,1.876,z,.048,.261,.048,dark,grain)
   }
   for(const s of pair)table(1.589,s*3.031,0x785139,oak)
 }
 return true
}

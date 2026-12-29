// Branch-specific restaurant and salon studies. Sources in RESTAURANTS.md.
const styles=new Map([
 ["BLOSSOM",35],
 ["Bread Street Kitchen by Gordon Ramsay",41],
 ["Buff'd Nail Spa",47],
 ["Café Nesuto",51],
 ["Dallas Café & Bar",73],
 ["Haidilao Hot Pot",111],
 ["Imperial Treasure Fine Chinese Cuisine",118],
 ["Imperial Treasure Fine Teochew Cuisine",119],
 ["Jumbo Signatures",127],
 ["Le Noir",140],
 ["Mott 32",160],
 ["Natureland Premium",162],
 ["Punjab Grill",181],
 ["PUTIEN Reserve",182],
 ["Rasapura Masters",190],
 ["Reborn Healthcare Center",192],
 ["Roberta's Pizza",195],
 ["Tim Ho Wan PEAK",224],
 ["VS Revive Salon Sanctuary",238],
 ["Waku Ghin by Tetsuya Wakuda",239],
]);
const dark=0x201f1f,coal=0x313134,brass=0xc79b59,bone=0xf0e6d1,white=0xfdf8ef,amber=0xeba151,
      oak=0xb77645,walnut=0x5a3325,wine=0x77332a,metal='metal',lit='lit',glass='glass',
      grain='timber',stone='stone',pair=[-1,1],{cos,sin,PI}=Math;
export function restaurants({name},kit){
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
     else{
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
     for(const u of pair)cup(x+u*.31,.866,3.29*s);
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
 function flutes(c,n=45){
   for(let j=0;j<n;j++)b(6.546,2.21,(j+.5-n*.5)*9.27/n,.154,4.397,5.42/n,c,grain)
 }
 function check(){
   for(let i=0;i<10;i++)for(let j=i%2;j<14;j+=2)
     b(.404+i*.662,.03,(j-6.5)*.672,.662,.008,.672,dark,stone)
 }
 function fans(){
   for(const z of pair){
     p(2.61,4.18,z*2.82,.045,.56,.045,dark);
     p(2.61,3.89,z*2.82,.326,.18,.326,dark);
     for(let i=0;i<5;i++){
       const a=i*2*PI/5;
       b(2.61+.62*cos(a),3.904,z*2.82-.62*sin(a),1.01,.038,.191,dark,grain,a)
     }
   }
 }
 function roundDining(x,z,seat,top=white){
   table(x,z,seat,top,true);
   if(top===white)p(x,.586,z,1.221,.324,1.122,white);
   p(x,.827,z,.504,.041,.504,bone,glass);
   for(const s of pair){
     cup(x,.796,z+s*.422);
     r(x,.488,z+s*.846,.567,.156,.54,seat);
     r(x,.773,z+s*1.066,.588,.599,.139,seat);
     for(const u of pair)for(const v of pair)b(x+u*.195,.246,z+s*.844+v*.19,.047,.443,.046,walnut,grain);
     block(x,0,z+s*.855,.589,.558,1.089)
   }
 }
 function banquet(seat,top){
   for(const s of pair)for(const x of [1.64,4.61])roundDining(x,2.72*s,seat,top)
 }
 function mirror(x,z,w,c){
   arch(x,z,2.24,w,c);
   b(x+.041,1.56,z,.041,1.362,w*1.981,0xaab7b8,metal);
   p(x+.042,2.24,z,w*1.98,.039,w*1.98,0xaab7b8,metal,0,PI/2)
 }
 function stock(c,cover){
   for(let k=0;k<3;k++){
     let h=1.26+k*.563;
     for(const s of pair){
       b(6.32,h,s*3.121,.498,.056,2.821,c,grain);
       b(6.247,h-.041,s*3.121,.051,.019,2.751,0xffd495,lit);
       for(let j=0;j<10;j++)packet(6.214,h+.029,3.12*s+(j-4.5)*.258,.191,.214+.043*(j%3),j%4?cover:brass)
     }
   }
 }
 if(style===35){
   room(0xb99778,walnut,0xffe3c0);
   canopy();
   bar(6.184,.946,8.81,20,4,walnut);
   for(const s of pair){
     for(let i=0;i<5;i++)for(let j=0;j<13;j++)for(const t of pair)
       b(.55+j*.468,1.61+i*.444,s*4.297,.024,.631,.028,0xe1ccab,'silk',0,t*.79);
     for(let j=0;j<22;j++){
       const x=.38+j*.266,z=s*(4.496-.154*cos(x*2));
       b(x,2.22,z,.073,4.41,.114,walnut,grain);
       for(const y of [.71,3.74])b(x,y,z-s*.067,.27,.056,.065,0xffba54,lit)
     }
   }
   banquet(0x71442b,0x8a5838)
 }else if(style===41){
   room(0xece4d7,0x867465,dark);check();
   for(const x of [1.48,3.96])for(const s of pair){
     const z=2.747*s;
     table(x,z,0xdfa425,oak);
     pendant(x,2.91,z,dark,.284);
     p(x,2.991,z,.681,.179,.681,coal,metal)
   }
   bar(6.234,.831,8.592,20,5,dark);
   for(const x of [.4,2.34,4.28,6.22])b(x,4.22,0,.151,.281,9.42,coal,metal)
 }else if(style===47){
   room(0xeee6db,0x35989b,bone);canopy();
   arch(6.389,2.15,2.461,.74,dark);
   b(6.556,1.246,2.15,.053,2.49,1.476,dark);
   p(6.546,2.457,2.15,1.477,.043,1.477,dark,stone,0,PI/2);
   casework(5.53,-1.771,.918,3.611,1.041,0x327981);
   for(let i=0;i<13;i++){
     b(5.064,.564,-3.413+.274*i,.037,.953,.033,brass,metal);
     const z=-3.328+.205*i;
     p(5.356,1.154,z,.115,.105,.115,[0xb5555f,0xd4a194,0x914978,0xd5b1b6][i%4]);
     p(5.356,1.281,z,.073,.157,.073,dark)
   }
   for(const s of pair){
     table(1.982,3.21*s,0x267e86,white,true,'coffee');
     pendant(1.982,3.085,3.21*s,brass,.312)
   }
 }else if(style===51){
   room(0xb28e67,0xeab5aa,0xffdebc,grain);
   for(const z of [-3,0,3]){
     arch(6.428,z,2.64,1.18,walnut);
     grid(6.39,1.99,z,2.213,3.104,2,4,walnut);
     pendant(4.961,2.731,z,brass,.361);
     for(let j=0;j<16;j++){
       const a=j*PI/8;
       b(4.96+.241*cos(a),2.789,z-.241*sin(a),.323,.259,.101,brass,metal,a,.7)
     }
   }
   display(5.18,-.938,1.091,5.318,walnut,3,14);
   casework(5.18,2.811,1.09,2.052,.914,walnut);
   for(const s of pair)table(1.864,2.922*s,0xb18377,white,true,'coffee')
 }else if(style===73){
   room(0x756f67,0x263932,coal);
   bar(6.344,.941,8.801,23,5,dark);
   casework(4.877,0,.819,8.414,1.052,0xa51637,dark);
   for(let j=-3;j<=3;j++){
     const z=j*1.142;
     stem(4.75,1.112,z);
     p(4.01,.409,z,.571,.765,.571,0xc5c2bc,metal);
     for(const y of [.087,.35,.493,.739])p(4.01,y,z,.612,.04,.612,0x888683,metal);
     block(4.104,0,z,.601,.61,.83)
   }
   fans();
   for(const s of pair)table(1.722,2.801*s,coal,coal)
 }else if(style===111){
   room(0xbab5a7,0x50423a,0xae8054);flutes(0x262a30,78);
   for(const [z,y,d,c] of [[-.5,2.933,2.071,0xb8593e],[.65,2.62,1.821,0x383435]])
     p(6.303-z*.17,y,z,d,.147,d,c,stone,0,PI/2);
   casework(5.29,0,1.029,6.627,.972,walnut,0xf7f4e8);
   for(let i=-6;i<=6;i++)for(const s of pair){
     const z=i*.476,x=5.29+s*.221;
     p(x,1.032,z,.375,.02,.375,0xbbbab2,metal);
     p(x,1.044,z,.315,.007,.315,[0x874127,0x5b712d,0x5e2c1f,0xc98d54][(i+6)%4]);
     b(x-.122,1.074,z,.225,.014,.027,0xc4c1b7,metal,0,-.192);
     for(let k=0;k<6;k++)o(x+sin(k)*.081,1.05,z+.091*cos(k),.039,.026,.042,k%2?0x90442a:0xc8a463)
   }
   for(const s of pair){
     const z=2.811*s;
     table(2.018,z,0x9f6240,bone);
     p(2.018,.836,z,.469,.116,.469,0xbbbab2,metal);
     p(2.018,.896,z,.418,.01,.418,wine);
     for(let i=-2;i<=2;i++)pendant(2.018+.47*i,3.1+.233*cos(i*2),z,brass,.231)
   }
 }else if(style===118){
   room(0xb4aa9c,0xc6a372,0xf3dfc2);
   for(const x of [2.021,4.618])for(const s of pair){
     const z=s*2.711;
     roundDining(x,z,0x975834);
     band(x,4.372,z,1.238,0xffd397,lit);
     for(let j=0;j<6;j++)pendant(x+.38*cos(j*PI/3),3.023,z+.38*sin(j*PI/3),brass,.126)
   }
   for(const s of pair){
     p(3.293,2.207,s*4.108,1.063,4.396,1.063,0xc38a53,grain);
     for(const y of [.181,3.881,4.019])p(3.293,y,s*4.108,1.077,.062,1.077,0xffd69e,lit);
     block(3.293,0,s*4.108,1.081,1.081,4.38)
   }
 }else if(style===119){
   room(0x692328,walnut,bone,grain);
   for(const z of [-2.69,2.69,0]){
     const x=z?2.287:5.203;
     roundDining(x,z,0x574036);
     for(let i=0;i<3;i++)band(x,2.892+.407*i,z,.431+i*.303,i===1?brass:0xffdda4,i===1?metal:lit);
     for(const s of pair)p(x,3.647,z+.414*s,.014,1.543,.014,brass,metal);
   }
   for(let j=-5;j<=5;j++){
     const z=j*.846;
     b(6.53,2.216,z,.077,4.361,.792,[0xcbb099,0x552624,0x8e5452,0x432d29][(j+5)%4]);
     b(6.463,2.204,z+.399,.052,4.346,.018,brass,metal)
   }
 }else if(style===127){
   room(0x958574,0xf3dfc8,bone);
   canopy();
   for(const s of pair){
     grid(6.321,2.218,s*2.131,4.241,4.381,5,3,dark);
     b(6.5,2.218,s*2.131,.04,4.25,4.21,0xc1c5bd,metal);
     for(let i=0;i<11;i++){
       const x=.416+i*.547;
       b(x,.035,s*(3.02+.433*sin(i)),.354,.008,2.171,i%2?0x675c59:0xc1b8a5,stone,.467)
     }
   }
   casework(5.818,0,.902,8.731,.97,dark);
   for(let j=-10;j<=10;j++)stem(5.595,1.03,j*.396);
   for(const s of pair)for(const x of [1.536,3.95])
     table(x,2.724*s,0xad7145,white,false,'cloth')
 }else if(style===140){
   room(0xe9e0ce,0x201622,0x282336,metal);check();
   for(const s of pair){
     for(let i=-1;i<=1;i++)
       b(3.38,4.241,s*(2.629+.444*i),6.181,.052,.056,i===1?0xf664c9:0x5672ff,lit,.431*s);
     for(let j=0;j<6;j++){
       const x=.683+j*.941;
       p(x,2.417+.654*sin(j*2.891),s*4.525,.771,.051,.771,[0xb841ae,0xffce69,0x5e66e6][j%3],lit,0,0,PI/2)
     }
     for(const x of [1.443,3.793]){
       const z=2.87*s;
       table(x,z,0x412b3d,dark);
       b(x,.954,z,.034,.336,.033,brass,metal);
       p(x,1.117,z,.212,.117,.212,0xffd899,lit)
     }
   }
   bar(6.28,.981,8.46,21,3,coal);
   casework(5.518,0,.783,8.538,1.101,dark,walnut)
 }else if(style===160){
   room(0x584437,0x483a2c,dark,grain);
   // The octagonal, gridded lantern framing the central dining area.
   for(let k=0;k<8;k++){
     const a=PI*k/4,dx=sin(a),dz=cos(a);
     for(const rad of [1.741,2.051,2.352,2.622]){
       b(3.32+rad*dx,3.68,rad*dz,.83*rad,.699,.05,coal,metal,a);
       if(rad!==2.622)b(3.32+(rad+.14)*dx,3.415,(rad+.14)*dz,.83*rad,.046,.277,0xffe8cb,lit,a);
       if(rad===2.622){
         b(3.32+rad*dx,3.687,rad*dz,.796*rad,.581,.063,0xf8e9ce,lit,a);
         for(let j=-3;j<=3;j++)b(3.32+(rad+.056)*dx+.261*j*dz,3.689,(rad+.056)*dz-.261*j*dx,.032,.621,.036,coal,metal,a)
       }
     }
   }
   for(const z of [-3.962,3.962]){
     for(let j=0;j<6;j++){
       const x=.831+.823*j;
       for(const u of pair)b(x,1.043,z,.043,1.148,.041,dark,metal,0,.791*u);
       o(x,1.584,z,.63,.456,.73,j%2?0x254121:0x556234)
     }
     base(2.981,z,5.364,.556,1.324,walnut)
   }
   for(const s of pair)for(const x of [1.66,4.176]){
     table(x,2.529*s,0x283730,walnut);
     pendant(x,2.671,2.529*s,brass,.369);
     for(let j=0;j<14;j++){
       const a=j*PI/7;
       b(x+.221*cos(a),2.678,2.529*s+.221*sin(a),.039,.472,.034,brass,metal)
     }
   }
   grid(6.037,2.173,0,8.68,2.981,10,5,dark);
   bar(6.311,1.194,8.46,19,4,walnut)
 }else if(style===162){
   room(0x413b38,0x826b5c,0x302622);
   stock(dark,bone);
   for(let j=-2;j<=2;j++){
     const z=j*.782;
     b(6.578,2.267,z,.038,4.317,.756,0x89735f,stone);
     pendant(6.171,4.218,z,brass,.122);
     b(6.535,3.268,z,.033,1.945,.031,0xe6bf88,lit)
   }
   casework(4.783,0,1.014,4.171,1.097,0xded4c8,walnut);
   b(4.239,1.029,0,.055,.045,4.137,0xffcd84,lit);
   for(const s of pair){
     const z=s*3.42;
     base(2.28,z,2.876,1.147,.678,walnut);
     r(2.28,.787,z,2.946,.246,1.193,bone);
     r(3.42,.97,z,.582,.171,.844,white);
     p(1.142,1.012,z,.183,.827,.183,0xbea17d,'silk',0,0,PI/2);
     for(let j=0;j<24;j++)b(.562+j*.194,2.191,s*(4.525+.069*cos(j*PI)),.213,4.292,.105,j%2?0x49322a:0x674638)
   }
   for(let j=0;j<6;j++)packet(4.568,1.154,.171+j*.245,.182,.257,0xe7d7a1)
 }else if(style===181){
   room(0xcebea4,0x645033,white);
   // Glass wine walls flank a long chandelier.
   for(const s of pair){
     for(let k=0;k<7;k++){
       const y=.445+.5*k;
       b(3.338,y,4.385*s,6.276,.056,.558,dark,metal);
       b(3.338,y-.046,4.317*s,6.177,.017,.058,0xffe1b2,lit);
       for(let j=0;j<12;j++){
         const x=.636+.485*j;
         p(x,y+.155,4.381*s,.186,.451,.186,j%2?0x2c3024:0x422822,'silk',0,0,PI/2);
         p(x,y+.154,4.385*s,.192,.134,.192,bone,'silk',0,0,PI/2)
       }
     }
     b(3.36,2.168,s*4.078,6.357,4.147,.047,0xc1d8dd,glass);
     block(3.36,0,s*4.39,6.351,.656,4.323);
     for(const x of [1.602,4.31])table(x,2.57*s,0x222c39,bone,true)
   }
   frame(3.42,4.337,0,5.66,1.681,brass);
   for(let j=0;j<15;j++)for(let k=-3;k<=3;k++){
     const x=.784+j*.38,d=.318+.439*Math.abs(cos(j*.689+k*.739));
     p(x,4.301-d*.5,k*.221,.045,d,.045,0xffebbd,lit);
     o(x,4.314-d,k*.221,.099,.134,.099,0xe4dec8,glass)
   }
 }else if(style===182){
   room(0xe4d9bd,0xdaccae,0xe8dbc5,grain);
   for(const s of pair){
     banquette(s,0xc6bb9d,21);
     for(const x of [1.22,3.28,5.34]){
       r(x,.48,2.565*s,.761,.156,.659,0xd2bf9f);
       r(x,.808,2.273*s,.761,.711,.121,0xc6bb9d);
       b(x,.237,2.565*s,.611,.423,.545,oak,grain);
       block(x,0,2.525*s,.783,.761,1.132);
       b(x,.837,3.306*s,1.225,.054,.841,0xb98152,grain);
       pendant(x,2.961,3.301*s,brass,.281)
     }
   }
   for(let i=0;i<16;i++){
     const z=(i-7.5)*.562;
     b(6.566,2.233,z,.117,4.392,.519,0xc39666,grain);
     b(6.531,2.228,z+.272,.039,4.313,.027,0xffddb2,lit)
   }
   casework(5.751,0,.701,3.627,.898,oak)
 }else if(style===190){
   room(0x6a4e3b,0x967151,0x605042);
   for(let i=0;i<3;i++){
     const z=(i-1)*2.993;
     casework(4.991,z,1.016,2.873,.932,oak,walnut);
     frame(5.031,3.442,z,1.178,2.823,brass);
     for(const s of pair)p(4.69,2.235,z+s*1.373,.057,2.464,.057,brass,metal);
     b(4.522,3.018,z,.108,.798,2.736,0xffdc9d,lit);
     for(let j=-2;j<=2;j++){
       const q=z+j*.514;
       p(4.459,3.078,q,.341,.015,.341,bone,stone,0,PI/2);
       o(4.433,3.087,q,.043,.245,.267,[wine,amber,0x779138][(i+j+3)%3]);
       b(4.437,2.815,q,.022,.047,.317,walnut);
       p(4.981,1.044,q,.417,.069,.417,white);
       for(let k=0;k<7;k++)o(4.981+.098*cos(k),1.107,q+.092*sin(k),.139,.097,.116,[0xb48136,0x738735,0xb55e2c][(i+k)%3])
     }
   }
   for(const s of pair){
     p(1.584,1.002,s*3.218,.448,1.921,.448,brass,metal);
     for(let j=0;j<18;j++)o(1.584+.279*sin(j*1.042),1.878+.44*Math.abs(cos(j)),s*3.218+.267*cos(j*1.042),.18,.152,.173,j%3?0xb22561:0xdb87a6);
     block(1.584,0,s*3.218,.485,.485,2.461)
   }
   bar(6.304,1.071,8.441,16,2,walnut)
 }else if(style===192){
   room(0xe9e7de,0xc3c1be,white);
   band(3.424,4.365,0,3.186,0x81eaff,lit,0,66);
   band(3.424,4.337,0,3.049,0xf8f6ed,lit,0,66);
   casework(5.254,-1.531,.974,4.391,1.014,0xe7e8e3);
   b(6.565,2.656,1.662,.105,1.063,1.946,dark,metal);
   b(6.503,2.651,1.653,.036,.959,1.839,0x35414b,metal);
   for(const s of pair){
     for(let i=0;i<4;i++){
       const x=.92+i*.889;
       r(x,.487,3.996*s,.883,.187,.746,white);
       r(x,.884,4.296*s,.88,.707,.198,bone);
       for(const q of pair)b(x+.354*q,.241,s*3.986,.061,.463,.645,0xadaca2,metal)
     }
     block(2.267,0,4.019*s,3.59,.82,1.175);
     casework(2.22,2.765*s,1.878,.722,.446,0xe0ddd8,white)
   }
 }else if(style===195){
   room(0xa29d91,0x773427,0x382824);
   grid(6.561,2.237,0,9.247,4.339,22,11,0x4f3026);
   const red=0xca301f;
   base(5.653,-1.874,1.634,3.272,1.121,coal);
   o(5.716,1.232,-1.874,1.872,2.862,3.354,red,stone);
   p(5.766,3.34,-1.874,.445,2.192,.445,0x8b8a88,metal);
   arch(4.781,-1.874,1.329,.681,0x493329);
   b(4.743,1.441,-1.874,.041,.637,1.348,0x1f1612);
   p(4.739,1.379,-1.874,1.301,.052,1.301,dark,stone,0,PI/2);
   b(4.71,1.082,-1.874,.666,.105,2.024,coal,stone);
   for(let j=0;j<12;j++)o(4.688,1.189,-2.397+j*.091,.058,.158+.273*Math.abs(sin(j)),.136,j%2?0xff7822:0xffc245,lit);
   casework(5.203,1.973,1.33,3.621,.955,walnut);
   // Two illuminated colours from the sign behind the counter.
   for(const [y,c] of [[2.671,0xff4328],[2.109,0xffdf38]]){
     for(const s of pair){
       b(6.408,y+.205*s,1.911,.052,.041,2.976,c,lit);
       b(6.408,y,1.911+s*1.477,.052,.433,.041,c,lit)
     }
   }
   for(const s of pair){
     const z=2.747*s;
     table(1.937,z,walnut,oak);
     pendant(1.946,3.081,z,coal,.344);
     p(1.937,.823,z,.483,.058,.483,0xe0a85c);
     p(1.937,.852,z,.398,.013,.398,red);
     for(let k=0;k<8;k++)o(1.937+.122*cos(k*.785),.871,z+.122*sin(k*.785),.098,.024,.083,k%2?white:0xb14734)
   }
 }else if(style===224){
   room(0xe0d8c9,0xacb098,bone);canopy(4,2);
   fans();
   casework(4.869,0,.965,6.631,1.023,0x91aaa0,white);
   for(let j=-30;j<=30;j++)b(4.37,.549,j*.108,.053,.867,.053,0xc2cfc1);
   for(let j=-2;j<=2;j++)b(4.332,.555,j*1.611,.05,.977,.042,brass,metal);
   for(let j=-3;j<=3;j++){
     const z=j*.853;
     for(let k=0;k<3;k++){
       p(4.822,1.164+k*.152,z,.546,.147,.546,0xd69e5d,grain);
       p(4.822,1.231+k*.152,z,.551,.017,.551,0x9c6c42,grain)
     }
     for(let k=0;k<5;k++)o(4.821+.14*cos(k*1.257),1.591,z+.14*sin(k*1.257),.121,.085,.121,bone)
   }
   for(const s of pair){
     const z=2.726*s,x=1.681;
     table(x,z,walnut,bone);
     o(x,.926,z,.278,.252,.279,bone,glass);
     o(x,.885,z,.249,.137,.249,0x9f6c26);
     p(x,1.052,z,.121,.029,.121,bone,glass);
     o(x,1.084,z,.046,.063,.046,white,glass);
     b(x,.951,z+.161,.047,.054,.193,white,glass,0,0,.387)
   }
   grid(6.496,2.277,0,9.189,4.234,13,4,0x62684a)
 }else if(style===238){
   room(0xe7ded0,0xf3dfc5,white);canopy();
   for(const z of [-3.174,0,3.174]){
     mirror(6.454,z,.981,0xffd798);
     arch(6.377,z,2.241,.898,0xffd288,lit);
     casework(6.047,z,.612,2.693,.876,bone,white);
     for(let j=0;j<6;j++)bottle(6.012,.934,z-.941+.185*j,j);
     p(4.671,.119,z,.622,.126,.622,coal,metal);
     p(4.671,.377,z,.129,.474,.129,0xafa999,metal);
     r(4.671,.615,z,.808,.189,.796,dark);
     r(4.342,1.036,z,.169,.874,.81,dark,undefined,0,-.136);
     for(const s of pair)r(4.698,.804,z+s*.379,.691,.243,.117,coal);
     block(4.664,0,z,.966,.922,1.459)
   }
   for(const s of pair){
     base(1.689,s*3.655,1.672,1.001,.498,coal);
     r(1.691,.719,s*3.655,1.501,.443,.931,dark,undefined,0,.356);
     o(2.621,1.117,s*3.655,.897,.496,.823,white,stone);
     o(2.621,1.253,s*3.655,.717,.302,.643,0x514e48,stone);
     block(2.684,0,s*3.654,.829,.865,1.42)
   }
 }else if(style===239){
   room(0x77553d,0xa46135,0x281c16,grain);
   for(let j=0;j<4;j++)for(let k=-2;k<=2;k++){
     const x=.972+j*1.518,z=k*1.82;
     frame(x,4.303,z,1.493,1.781,0x4c3529,grain,.11);
     b(x,4.372,z,1.162,.089,1.275,0xffe5ba,lit)
   }
   flutes(0xa66538,79);
   b(6.421,2.891,0,.191,1.027,9.286,0x2e2520,metal);
   b(6.272,2.363,0,.043,.041,9.236,0xffb857,lit);
   b(6.344,1.616,0,.137,1.267,8.888,0xbf793d,grain);
   casework(5.273,0,1.184,8.877,1.018,0x9b5a2d,0x171818);
   b(4.742,1.092,0,.584,.039,8.873,0xd7a461,grain);
   b(5.571,1.253,-2.679,.063,.33,.052,0xc7c2b6,metal);
   b(5.454,1.419,-2.679,.274,.043,.045,0xc7c2b6,metal);
   for(let j=-3;j<=3;j++){
     const z=j*1.164;
     stool(4.093,z,0x992827);
     r(3.912,1.016,z,.123,.589,.521,0xa62727);
     b(4.721,1.12,z,.451,.011,.594,dark);
     p(4.729,1.142,z,.266,.03,.266,white);
     for(const s of pair)b(4.739,1.144,z+.213+.012*s,.286,.013,.012,bone);
     stem(4.874,1.134,z-.206)
   }
   for(const s of pair)table(1.676,2.767*s,0xa52828,walnut)
 }
 return true
}

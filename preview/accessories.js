// Gallery-scale accessories and footwear. Each named fit uses the observed
// display language and product group in ACCESSORIES.md. Local X runs inward.
const branches=new Set(['Bottega Veneta','Prada','Hermès','Loewe','RIMOWA',
 'Samsonite Black Label','TUMI','Christian Louboutin','Jimmy Choo','Manolo Blahnik',
 'Bao Bao Issey Miyake','Fendi','Limited Edt','Delvaux','Miu Miu']);
const ink=0x19191c,white=0xf5f5f3,sand=0xd9bf9e,oak=0x9d6942,walnut=0x72412c,cream=0xf6e9d6,
      gold=0xc7a060,steel=0xb9bfc2,navy=0x192c43,green=0x2f593e,rose=0xd9a4a5,red=0xaa2633,
      wood='timber',lit='lit',stone='stone',metal='metal',glass='glass',sides=[-1,1],PI=Math.PI;
const {cos,sin}=Math;
export function accessories({name},kit){
 if(!branches.has(name))return false;
 const {b,r,p,o,block,glow,shade}=kit;
 const limited=name==='Limited Edt',bottega=name==='Bottega Veneta',fendi=name==='Fendi',
       prada=name==='Prada',rimowa=name==='RIMOWA',tumi=name==='TUMI',
       manolo=name==='Manolo Blahnik',jimmy=name==='Jimmy Choo',delvaux=name==='Delvaux';
 function room(floor,back,left,right,ceiling=white,style=stone){
   b(3.422,.024,0,6.804,.012,9.583,floor,style);
   b(3.422,4.514,0,6.804,.054,9.583,ceiling);
   b(6.708,2.244,0,.103,4.489,9.67,back,style);
   for(const s of sides){
     b(3.408,2.242,4.762*s,6.769,4.489,.076,s<0?left:right,style);
     b(3.408,.103,4.692*s,6.758,.154,.073,s<0?left:right,metal);
     shade(3.326,.007,s*4.579,6.461,.742)
   }
   shade(6.461,.007,0,.783,9.483)
 }
 function border(x,y,z,w,d,c,t=.041,m=metal){
   for(const s of sides){
     b(x+s*w/2,y,z,t,t,d+t,c,m);
     b(x,y,z+s*d/2,w,t,t,c,m)
   }
 }
 function lamps(xs,zs,c){
   for(const x of xs)for(const z of zs){
     b(x,4.444,z,.234,.071,.101,c,metal);
     for(const s of sides)p(x+s*.055,4.407,z,.072,.021,.073,white,lit)
   }
 }
 function base(x,z,w,d,h,c,m=stone){
   b(x,(h+.03)*.5,z,w,h-.03,d,c,m);
   block(x,0,z,w,d,h+.631);shade(x,.021,z,w+.514,d+.578)
 }
 function rail(x,z,w,colors,along=false,n=8){
   const put=(a,y,t,l,h,d,c,m,yaw=0)=>{
     if(along)b(x+t,y,z-a,d,h,l,c,m,yaw);
     else b(x+a,y,z+t,l,h,d,c,m,yaw)
   };
   for(const s of sides)put(0,1.156,s*w/2,.03,2.241,.028,ink,metal);
   put(0,2.276,0,.032,.038,w,ink,metal);
   for(let j=0;j<n;j++){
     const t=w*((j+.5)/n-.5)*.949,c=colors[Math.floor(j*colors.length/n)],h=.751+(j%3)*.194;
     put(0,2.191,t,.016,.174,.017,steel,metal);
     put(0,2.103,t,.497,.046,.052,oak,wood,-.134);
     put(0,2.09-h/2,t,.386,h,.099,c,undefined,-.134);
     for(const s of sides)put(s*.22,1.76,t+s*.028,.096,.701,.119,c,undefined,-.134)
   }
   block(x,0,z,along?w:.638,along?.638:w,2.29);
   shade(x,.023,z,along?w:.998,along?.998:w)
 }
 function seat(x,z,c,w=1.073){
   r(x,.365,z,.975,.298,w,c);
   r(x+.394,.732,z,.219,.714,w,c);
   for(const s of sides){
     r(x,.583,z+s*(w/2-.084),.87,.291,.176,c);
     for(const t of sides)b(x+t*.382,.143,z+s*(w/2-.116),.063,.216,.066,walnut,wood)
   }
   block(x,0,z,1.025,w,1.124);shade(x,.024,z,1.5,w+.561)
 }
 function bag(x,y,z,c,kind=0){
   const tall=kind===1,h=tall?.366:.266,d=tall?.394:.431;
   (kind===2?o:r)(x,y+h/2,z,.174,h,d,c);
   if(kind!==2){
     b(x-.091,y+h*.736,z,.017,h*.416,d*.962,c);
     b(x-.107,y+h*.549,z,.017,.044,.061,gold,metal)
   }
   for(const s of sides){
     b(x-.036,y+h+.049,z+s*.079,.015,.125,.019,c,undefined,0,0,-s*.437);
     b(x-.056,y+h-.008,z+s*.107,.037,.023,.021,gold,metal)
   }
   b(x-.036,y+h+.107,z,.017,.018,.131,c)
 }
 function handbagWall(z,w,c,style,colors,n=3){
   b(6.555,2.083,z,.153,3.842,w,c,style);
   for(let j=0;j<n;j++){
     const y=.721+j*.864;
     b(6.243,y,z,.507,.041,w-.042,c,style);
     glow(6.108,y-.036,z,.071,w-.09);
     for(const s of sides)bag(6.253,y+.021,z+s*w*.225,colors[(j+s+1)%colors.length],j%3)
   }
   block(6.274,0,z,.582,w,3.19)
 }
 function frames(x,z,w,d,h,c){
   for(const s of sides)for(const t of sides)b(x+s*w/2,h*.5,z+t*d/2,.031,h,.031,c,metal);
   border(x,h,z,w,d,c,.032);
   b(x,h,z,w,.018,d,0xc4dedb,glass)
 }
 function checks(){
   for(let i=0;i<10;i++)for(let j=0;j<14;j++)if((i+j)%2===0)b(.339+i*.678,.033,(j-6.5)*.681,.677,.005,.68,ink,stone)
 }
 if(bottega){
   room(0xede5d9,0xe3ceac,0xeddbc2,0xe3cdaf,0xdfc8aa,wood);
   // Diagonals meet tip to tip in alternating green and white stone.
   for(let j=0;j<11;j++)for(let i=0;i<7;i++){
     const a=j%2===0?.591:-.591;
     b(.537+i*.922,.033,(j-5)*.81,.521,.005,.983,0x304632,stone,a)
   }
   for(let j=0;j<6;j++){
     const z=-4.052+j*1.582;
     b(6.225,2.063,z,.038,4.017,.026,steel,metal);
     if(j===5)continue;
     for(let i=0;i<4;i++){
       const y=.651+i*.744;
       b(6.242,y,z+.779,.509,.024,1.508,cream,stone);
       bag(6.224,y+.017,z+.731,[ink,cream,rose,green,walnut][(j+i)%5],(j+i)%3)
     }
   }
   block(6.215,0,0,.539,8.18,3.534);
   for(const s of sides){
     rail(3.39,s*3.149,3.953,s>0?[white,0x799cc3,rose,0x426255]:[ink,walnut,cream,ink],true,15);
     glow(3.374,4.161,s*4.416,6.34,.136)
   }
   glow(6.268,4.169,0,.113,8.838);
   p(.868,.442,-3.784,.862,.794,.862,cream,stone);
   for(let i=0;i<27;i++){
     const a=i*2.4,u=sin(i*.781);
     b(.865,1.256,-3.784,.032,1.108,.032,0x43512d);
     o(.876+.436*cos(a),1.83+u*.583,-3.784+.52*sin(a),.29,.882,.208,i%2?0x456635:0x658946,undefined,-a,-.854)
   }
   block(.848,0,-3.749,.901,1.034,2.764);
   base(2.366,1.78,1.681,1.159,.324,0xb5a18c);
   bag(2.132,.324,1.497,0x40602f,1);bag(2.388,.324,2.012,walnut,2);
   lamps([1.393,3.326,5.423],[-2.958,0,2.958],sand);return true
 }

 if(prada||fendi){
   const mint=0xcbd1b6,pink=0xd2b9ad,lining=prada?mint:cream,c=prada?ink:gold;
   room(prada?white:pink,lining,lining,lining,lining);
   if(prada)checks();
   else{
     // Recessed dark diagonal tracks above the carpeted Fendi salon.
     for(const s of sides){
       b(3.456,4.433,0,9.55,.07,.091,ink,metal,.887*s);
       b(3.445,4.441,s*3.874,6.317,.046,.078,ink,metal)
     }
     for(let i=0;i<7;i++){
       b(2.44+i*.544,.036,4.191,.516,.013,.796,cream,stone);
       b(2.44+i*.544,.043,4.191,.032,.002,.776,0xab8f81)
     }
   }
   const clothes=prada?[ink,navy,white,sand,ink]:[cream,0xa79276,ink,white,0x695743];
   for(const s of sides){
     rail(3.476,s*3.611,4.029,clothes,true,14);
     b(3.476,3.47,s*3.842,4.238,.107,1.209,prada?0xc8d4b6:cream,stone);
     for(let i=0;i<5;i++)b(1.391+i*1.044,1.888,s*4.472,.043,3.646,.058,c,metal);
     glow(3.476,3.386,s*3.439,4.111,.063);
     if(prada)for(let i=0;i<4;i++)b(3.476,2.598+i*.249,s*4.233,4.119,.036,.619,c,metal)
   }
   for(let i=0;i<4;i++){
     const z=(i-1.5)*2.107;
     if(prada){
       for(let j=0;j<6;j++){
         const y=.599+j*.526;
         b(6.312,y,z,.611,.041,2.068,ink,metal);
         for(const s of sides)for(let k=0;k<3;k++)b(6.27,y+.061+.072*k,z+s*.451,.349,.069,.471,clothes[(j+i+(s+1))%5])
       }
       block(6.308,0,z,.619,2.066,3.291)
     }else handbagWall(z,2.003,white,stone,[ink,cream,0xbcb59a,oak]);
     for(const s of sides)b(6.026,2.11,z+s*1.016,.036,3.95,.036,c,metal)
   }
   if(prada){
     frames(3.43,-2.041,1.953,1.009,1.206,steel);
     block(3.43,0,-2.041,1.959,1.013,1.31);
     for(let j=0;j<3;j++){
       b(3.43,.241+j*.337,-2.041,1.944,.052,.989,mint,metal);
       for(let i=0;i<4;i++)for(let k=0;k<3;k++)b(2.797+i*.414,.302+j*.337+k*.071,-2.041,.34,.068,.54,clothes[(j+i)%5])
     }
     seat(4.221,1.572,0x594e46,.837);seat(4.221,2.593,0x594e46,.837);
     border(3.491,4.416,0,5.797,8.226,white,.063,lit)
   }else{
     for(const s of sides){
       r(3.926,.387,s*1.88,1.042,.615,1.452,0x183234);
       block(3.926,0,s*1.88,1.043,1.453,.903);
       shade(3.926,.022,s*1.88,1.568,1.893)
     }
     base(4.36,0,.883,1.263,.614,white);bag(4.36,.615,0,walnut);
     frames(1.371,-2.268,1.28,1.362,1.163,gold);
     block(1.371,0,-2.268,1.28,1.362,1.178);
     bag(1.36,1.182,-2.268,0xaf8b59,1)
   }
   lamps([.972,2.174,4.223,5.762],[-3.711,-1.622,1.622,3.711],ink);return true
 }

 if(name==='Hermès'||name==='Loewe'){
   const hermes=name==='Hermès',dye=hermes?walnut:0xa88a62,chair=hermes?0x99603a:white;
   room(hermes?0xba865d:0xf2ede5,dye,dye,dye,hermes?0xe9c4a5:white,hermes?wood:stone);
   if(hermes){
     for(let i=0;i<24;i++){
       b(3.375,.031,(i-11.5)*.392,6.52,.003,.015,0x916044);
       b(2.181,2.245,-4.457+i*.138,.092,4.454,.058,0x66402f,wood)
     }
     block(2.181,0,-2.876,.141,3.311,4.471);
     b(2.097,1.017,-2.901,.038,1.174,3.257,0xc3d3cf,glass);
     b(2.072,1.631,-2.909,.069,.073,3.269,walnut,wood);
     for(let j=0;j<4;j++)handbagWall((j-1.5)*2.089,2.037,walnut,wood,[0xb35c22,ink,0x7b9eba,cream],2);
     for(const s of sides){
       b(6.46,2.927,s*2.118,.067,.932,1.972,walnut,wood);
       b(6.412,2.927,s*2.118,.059,.829,1.881,0xe5caa0);
       for(let k=0;k<16;k++)b(6.378,2.847+.061*sin(k),s*2.118+(k-7.5)*.096,.021,.05+.087*(1+cos(k)),.062,0x8d705b)
     }
     base(4.079,2.438,2.661,1.053,.886,oak,wood);
     for(let i=0;i<3;i++)bag(3.188+i*.852,.892,2.438,[walnut,cream,0xd8701d][i],i);
     seat(4.349,-2.453,chair);
     lamps([.779,2.831,4.077,5.609],[-3.261,-.901,1.429,3.244],sand)
   }else{
     for(const s of sides){
       for(let j=0;j<14;j++)for(let k=0;k<12;k++)b(.382+j*.462,2.087+k*.184,s*4.592,.45,.174,.098+((k+j)%2)*.075,(k+j)%3?0xac966e:0xb39972,wood);
       rail(3.537,s*3.603,4.809,[white,0x627999,ink,0x915333,navy,cream],true,17);
       glow(3.396,4.338,s*4.433,6.394,.102)
     }
     rail(6.057,0,5.535,[cream,rose,white,0x628b96,ink,sand],false,17);
     b(4.181,.041,0,2.626,.016,4.221,0x252732);
     for(let i=-9;i<=9;i++)b(4.181,.051,i*.207,2.46,.003,.022,cream);
     seat(4.614,-1.276,chair);seat(4.614,1.276,chair);
     base(4.404,0,.841,.889,.574,0x92a1a6,metal);
     frames(2.365,2.246,1.274,1.167,1.105,steel);
     block(2.365,0,2.246,1.274,1.167,1.131);
     bag(2.365,1.117,2.246,0xd97735,2);lamps([1.498,3.613,5.342],[-3.192,-1.601,0,1.601,3.192],white)
   }
   border(3.498,4.43,0,5.879,8.458,cream,.057,lit);
   return true
 }

 if(rimowa||tumi||name==='Samsonite Black Label'){
   const shell=rimowa?0xe2c6a3:tumi?0xb79572:0xbcb8b2,dark=0x34373c;
   room(shell,rimowa?white:tumi?cream:dark,rimowa?0xe9e7e4:tumi?0x60443a:dark,rimowa?white:steel,white,rimowa?wood:stone);
   function suitcase(x,y,z,c,s=1,detail=false){
     const h=s*.866;
     r(x,y+h*.5+.063,z,s*.362,h,s*.563,c,metal);
     b(x-.011,y+h*.5+.063,z,.036,h+.006,.577*s,ink);
     for(const t of sides){
       p(x+.093,y+h+.119,z+t*.092,.026,.157,.023,steel,metal);
       for(const u of sides)o(x+u*.116,y+.056,z+t*s*.216,.077,.097,.078,ink)
     }
     b(x+.085,y+h+.207,z,.063,.062,.204,ink);
     for(let k=-3;k<=3;k++){
       const face=rimowa||tumi;
       b(x-s*.183,y+h*.49+.068,z+k*.064*s,.018,h*.848,.016,c,metal,0,0,face?0:k*.027)
     }
     if(detail){
       for(const t of sides)for(const u of sides)r(x-.146*s,y+.062+h*(.5+t*.416),z+s*u*.213,.078,.104,.084,steel,metal);
       b(x-.193*s,y+h*.842,z,.013,.041,.143,ink,metal)
     }
   }
   function pack(x,y,z,c){
     b(x,y+.249,z,.198,.363,.353,c);
     o(x,y+.392,z,.197,.251,.353,c);
     b(x-.122,y+.187,z,.087,.197,.322,c);
     b(x-.171,y+.217,z,.011,.021,.298,steel,metal);
     b(x,y+.553,z,.044,.03,.152,ink);
     for(const t of sides)b(x,y+.509,z+t*.063,.035,.088,.035,ink)
   }
   const cases=rimowa?[steel,0x9b998f,0xd6cbc4,0x9fae9f]:tumi?[ink,0x64513c,navy,0x555858]:[steel,ink,0x95979a,0x9f7973];
   for(const s of sides){
     const z=3.993*s;
     b(4.161,2.103,z,.123,4.078,.058,steel,metal);
     for(let k=0;k<3;k++){
       const y=.334+1.121*k;
       b(4.018,y,z,4.671,.061,.812,tumi?ink:steel,metal);
       glow(4.018,y+.997,z-.249*s,4.653,.052);
       for(let j=0;j<4;j++){
         const x=2.348+j*1.13;
         if(tumi&&k!==0)pack(x,y+.032,z,[ink,0x4d5267,0x812221,0x34373c][(k+j)%4]);
         else suitcase(x,y+.032,z,cases[(j+k)%4],.777)
       }
     }
     block(4.004,0,z,4.735,.827,3.88)
   }
   if(rimowa){
     // Service workshop in a black-framed glazed enclosure.
     for(let i=0;i<22;i++)b(3.376,.031,(i-10.5)*.406,6.306,.002,.009,0xb79f7b,wood);
     for(const z of [-3.491,-2.073,-.691,.683]){
       b(5.322,2.204,z,.062,4.334,.061,ink,metal);
       b(5.952,4.35,z,1.258,.072,.063,ink,metal)
     }
     for(const y of [1.116,2.94,4.315])b(5.32,y,-1.404,.06,.063,4.201,ink,metal);
     b(5.323,2.507,-1.407,.028,3.641,4.183,0xcee0df,glass);
     base(5.825,-1.407,1.106,4.12,1.117,oak,wood);
     b(5.819,1.148,-1.41,1.206,.093,4.206,ink,stone);
     base(4.426,1.959,1.837,.779,.929,oak,wood);
     b(4.426,.963,1.959,1.871,.067,.834,white,stone);
     base(1.841,-1.714,1.084,.889,.361,steel,metal);
     suitcase(1.841,.37,-1.714,0xc6c7c1,1.082,true);
     base(1.219,2.337,.798,1.104,.774,0x193885,metal);
     b(1.344,1.994,2.337,.097,2.411,1.087,0x162034);
     for(const h of [1.37,2.363])for(let j=0;j<16;j++){
       const a=j*PI/8;
       b(1.282,h+.32*cos(a),2.337+.371*sin(a),.014,.017,.149,0x9dcfff,lit,0,0,a)
     }
   }else{
     const ks=tumi?[ink,ink,0x51392b]:[steel,ink,0xde959f];
     for(const s of sides){
       for(let j=0;j<3;j++)suitcase(6.119,.514,s*(1.227+j*.899),ks[j],.897);
       base(6.116,s*2.09,.709,2.89,.517,dark,metal);
       base(2.236,1.976*s,2.337,.988,.518,tumi?oak:steel);
       if(tumi){
         pack(1.534,.519,s*1.907,ink);pack(2.193,.519,s*2.109,navy);
         suitcase(2.992,.523,s*1.937,ink,.913)
       }else{
         suitcase(1.737,.52,s*1.929,s>0?0xb88190:0x607796,.83,true);
         suitcase(2.814,.52,s*1.93,s>0?0xbe7565:steel,.987)
       }
     }
     if(tumi){
       b(6.519,2.285,0,.146,1.177,1.469,ink,metal);
       for(const s of sides)b(6.517,2.351,s*2.449,.107,4.128,2.851,0x694639,wood);
       border(3.339,4.415,0,5.739,8.194,ink,.083)
     }else{
       for(let j=0;j<3;j++){
         border(3.438,4.404,.03,5.874-j*.241,8.484-j*.25,j===1?white:ink,.099,j===1?lit:metal)
       }
       for(let i=0;i<3;i++)b(6.325,1.797+i*.97,0,.563,.067,7.617,steel,metal)
     }
   }
   lamps([.863,2.741,4.314,6.083],[-3.162,-1.496,1.496,3.162],rimowa?white:ink);
   return true
 }

 if(limited||jimmy||manolo||name==='Christian Louboutin'){
   const redSole=!limited&&!jimmy&&!manolo;
   const wall=limited?0x1c1d23:manolo?walnut:jimmy?0xc79d8b:0xe4d9cb,framesTone=jimmy?gold:ink;
   room(limited?0xb3b2ac:cream,wall,wall,wall,limited?ink:white);
   const shoes=limited?[white,0x626264,ink,0x6589a8]:manolo?[0xe2c124,rose,0x2a5551,ink]:jimmy?[cream,ink,0xc9ab88,0xbb8179]:[0xd65024,ink,white,0x9b1f20];
   function shoe(x,y,z,c,t,heel){
     if(heel){
       o(x,y+.056,z+t*.086,.119,.098,.23,c);
       o(x,y+.023,z+t*.061,.124,.026,.226,redSole?red:0x583127);
       b(x,y+.093,z-t*.066,.103,.031,.167,c,undefined,0,0,t*.576);
       o(x,y+.167,z-t*.137,.132,.102,.106,c);
       p(x,y+.077,z-t*.132,.018,.148,.018,redSole?red:ink,metal)
     }else{
       o(x,y+.078,z,.157,.141,.391,c);
       o(x,y+.036,z,.164,.077,.417,redSole?red:white);
       o(x,y+.144,z-t*.106,.158,.166,.183,c);
       o(x,y+.216,z-t*.119,.096,.035,.081,ink);
       for(let i=0;i<3;i++)b(x,y+.131+i*.017,z+t*(.071-i*.043),.117,.016,.017,c===white?ink:white)
     }
   }
   for(const s of sides){
     if(manolo)for(let i=0;i<48;i++){
       b(.263+i*.133,2.167,s*4.571,.086,4.279,.084,i%3?oak:walnut,wood)
     }
     for(let i=0;i<4;i++){
       const y=.611+i*.699;
       b(3.453,y,4.206*s,5.742,.044,.674,framesTone,metal);
       if(!manolo)glow(3.454,y-.038,4.061*s,5.694,.032);
       for(let j=0;j<6;j++)shoe(1.061+j*.944,y+.025,s*4.107,shoes[(i+j)%4],s,!limited&&(!redSole||i===1))
     }
     block(3.449,0,s*4.214,5.719,.677,3.202);
     for(let j=0;j<4;j++)b(.591+j*1.904,1.831,s*4.368,.055,3.594,.038,framesTone,metal)
   }
   if(limited){
     // Circular metal display beneath a blue-rimmed overhead disc.
     p(5.072,.413,0,2.421,.768,2.421,steel,metal);
     p(5.072,.099,0,2.482,.054,2.482,0x6488cf,lit);
     p(5.072,.794,0,1.506,.107,1.506,0x323846,metal);
     block(5.072,0,0,2.428,2.428,1.12);
     for(let j=0;j<12;j++){
       const a=j*PI/6;
       shoe(5.07+1.017*cos(a),.801,1.017*sin(a),shoes[j%4],j%2?1:-1,false)
     }
     p(4.722,4.274,0,3.224,.219,3.224,0x414d62,metal);
     p(4.722,4.149,0,3.076,.069,3.076,0x5c9efa,lit);
     p(4.722,4.115,0,2.898,.047,2.898,0x899ab3,metal);
     for(const x of [.347,1.319])for(let j=0;j<22;j++){
       const a=j*PI/21;
       b(x,.211+3.423*sin(a),3.469*cos(a),.161,.116,.544,ink,metal,0,0,-PI/2-a);
       b(x-.099,.211+3.398*sin(a),3.405*cos(a),.057,.041,.529,0xe5f4ff,lit,0,0,-PI/2-a)
     }
     for(const s of sides)rail(6.071,s*2.743,2.007,[white,ink,0xbe5353,ink],false,7)
   }else if(manolo){
     checks();
     b(3.332,.043,0,6.157,.013,2.253,ink);
     for(let i=0;i<12;i++)for(let j=0;j<6;j++)b(6.569,.369+j*.698,(i-5.5)*.733,.131,.693,.728,(i+j)%2?0xcaac92:ink,wood);
     b(3.417,4.415,0,6.19,.067,2.154,ink);
     for(const x of [.339,2.926,5.661])for(const s of sides){
       b(x,2.223,s*3.164,.111,4.429,.11,ink,metal);
       block(x,0,s*3.164,.116,.116,4.42);
       b(x,4.337,s*2.174,.118,.12,2.069,ink,metal)
     }
     for(const s of sides){
       base(3.016,s*2.284,2.472,.72,.493,cream);
       r(3.017,.605,s*2.284,2.47,.204,.721,0xe5bd32);
       base(5.19,s*1.973,.736,.712,.51,red)
     }
     p(5.23,.463,0,.178,.857,.178,gold,metal);p(5.23,.915,0,1.109,.047,1.109,ink,stone);
     block(5.23,0,0,1.112,1.112,1.327);
     for(let i=0;i<15;i++){
       const a=i*2.4;
       b(5.23+.128*cos(a),1.174,.118*sin(a),.009,.47,.009,green,undefined,-a,.32);
       o(5.23+.208*cos(a),1.391+.078*sin(i*.971),.199*sin(a),.129,.145,.149,white)
     }
   }else{
     for(let j=0;j<4;j++){
       const z=(j-1.5)*1.963;
       base(6.201,z,.69,1.898,.481,jimmy?oak:red,wood);
       for(let i=0;i<3;i++){
         const y=.916+i*.821;
         b(6.296,y,z,.608,.047,1.875,framesTone,metal);
         glow(6.215,y-.041,z,.382,1.846);
         shoe(6.198,y+.027,z+.411,shoes[(i+j)%4],1,true);
         bag(6.215,y+.029,z-.411,shoes[(i+j+2)%4])
       }
       b(6.091,1.98,z+.946,.047,3.713,.046,framesTone,metal)
     }
     if(jimmy)b(3.619,.043,0,5.421,.017,6.389,0xb9a490);
     for(const s of sides){
       frames(2.676,s*2.117,1.854,1.135,1.019,framesTone);
       block(2.676,0,s*2.117,1.856,1.141,1.207);
       for(let j=0;j<3;j++)shoe(2.037+j*.575,1.047,s*2.161,shoes[j],s,jimmy);
       if(redSole)b(2.676,.304,s*2.116,1.8,.567,1.124,0xb72123);
       for(const t of sides){
         b(.387,1.812,s*(2.96+t*1.238),.063,3.612,.052,framesTone,metal);
         block(.387,0,s*(2.96+t*1.238),.071,.061,3.612)
       }
     }
   }
   lamps([.684,2.329,4.531,5.739],[-3.538,-1.368,1.368,3.538],framesTone);return true
 }

 if(delvaux){
   room(0xc09468,0xa03939,0xe8d5c6,0xe8d5c6);
   for(let i=0;i<15;i++)for(let j=0;j<8;j++)b(.616+j*.779,.031,(i-7)*.596,.663,.004,.069,0xb58355,wood,i%2?.709:-.709);
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
     const z=-2.906+j*.957,y=1.887+i*.694;
     b(6.572,y,z,.117,.647,.912,0xe4bb88,stone);
     b(6.395,y-.302,z,.468,.045,.917,gold,metal);
     glow(6.362,y+.267,z,.37,.021);
     bag(6.303,y-.277,z,[red,navy,cream][(i+j)%3])
   }
   base(5.191,-1.857,.967,3.756,1.083,oak,wood);
   b(5.194,1.102,-1.857,1.077,.088,3.909,cream,stone);
   for(let i=0;i<24;i++)b(4.686,.551,-3.549+i*.145,.064,1.01,.082,0xad7d53,wood);
   for(const s of sides){
     const z=-2.082+s*.612;
     p(3.993,.418,z,.069,.747,.069,gold,metal);
     p(3.993,.089,z,.543,.057,.543,steel,metal);
     p(3.993,.805,z,.621,.173,.621,0x9fb9af);
     r(3.731,1.023,z,.132,.461,.546,0x9fb9af);
     block(3.992,0,z,.641,.609,1.18)
   }
   for(const s of sides){
     base(3.414,4.218*s,5.859,.798,.456,cream);
     for(let j=0;j<3;j++){
       b(3.391,.885+j*.814,4.289*s,5.754,.034,.669,cream);
       glow(3.411,.854+j*.814,4.081*s,5.589,.034);
       for(let k=0;k<5;k++)bag(1.035+k*1.144,.904+j*.814,s*4.179,[cream,ink,rose,sand,red][(k+j)%5],j)
     }
   }
   for(const x of [2.014,4.641]){
     seat(x,2.276,0x41474b,1.263);r(x+.183,.735,2.276,.251,.491,.625,red)
   }
   p(3.253,.306,2.044,.239,.571,.239,sand,stone);
   p(3.253,.605,2.044,.834,.054,.834,sand,stone);
   block(3.253,0,2.044,.834,.84,.865);
   border(3.411,4.333,0,5.626,8.397,white,.062,lit);
   lamps([1.473,3.316,5.619],[-3.76,0,3.76],gold);return true
 }

 // Bao Bao's curved luminous ribbon and Miu Miu's pale ribbing frame
 // quite different low merchandise displays.
 const bao=name==='Bao Bao Issey Miyake',body=bao?white:0xb9c6b7;
 room(bao?0x96918c:0xcdccc2,body,body,body,body);
 if(bao){
   const swatch=[0xcd4839,0xe19c50,0x80368b,0x52a968,ink,white];
   for(let j=0;j<24;j++){
     const a=j*PI/23;
     b(3.49+.351*sin(a),4.447,4.407*cos(a),6.348,.021,.019,0xd9d5cf);
     b(.72+5.713*sin(a),4.407,3.932*cos(a),.788,.071,.089,white,lit,Math.atan2(3.932*sin(a),5.713*cos(a)))
   }
   for(let j=0;j<3;j++){
     const y=.632+j*.926;
     b(6.236,y,0,.696,.043,8.891,steel,metal);
     glow(6.077,y-.03,0,.221,8.798);
     for(let i=0;i<9;i++){
       const z=(i-4)*.962,c=swatch[(j*3+i)%6];
       bag(6.219,y+.04,z,c,1);
       for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)
         b(6.112,y+.222+v*.115,z+u*.121,.015,.082,.082,c,metal,0,0,PI/4)
     }
   }
   block(6.286,0,0,.742,8.892,3.258);
   for(const s of sides){
     for(let j=0;j<3;j++){
       const y=.693+j*.885;
       b(3.337,y,s*4.258,6.03,.053,.651,steel,metal);
       glow(3.36,y-.052,s*4.017,5.952,.072);
       for(let i=0;i<8;i++){
         const x=.885+i*.69,c=swatch[(i+j*2)%6];
         b(x,y+.21,s*4.194,.461,.36,.161,c);
         for(const t of sides)b(x+t*.088,y+.469,s*4.195,.022,.162,.023,c);
         b(x,y+.553,s*4.195,.207,.027,.027,c);
         for(let k=-1;k<=1;k++)b(x+k*.136,y+.197,s*4.103,.091,.091,.021,c,metal,0,PI/4)
       }
     }
     block(3.337,0,s*4.262,6.039,.653,3.23)
   }
 }else{
   for(let i=0;i<75;i++)b(6.587,2.218,(i-37)*.12,.078,4.364,.053,0xc1d0c1,metal);
   rail(6.041,0,5.915,[cream,white,rose,red,ink,white],false,22);
   for(const s of sides){
     for(let j=0;j<45;j++)b(.342+j*.141,2.218,s*4.625,.043,4.312,.067,0xd9d9c2,metal);
     base(3.334,s*4.048,5.391,.947,.636,body);
     for(let j=0;j<3;j++)for(let k=0;k<5;k++){
       const x=1.146+k*1.094,y=.65+j*.854;
       b(x,y,s*4.082,1.048,.042,.741,cream);
       bag(x,y+.029,s*4.086,[ink,white,rose,red,sand][(k+j)%5],j)
     }
     p(1.093,.477,s*2.263,.93,.886,.93,body);
     p(1.093,.946,s*2.263,1,.057,1,cream);
     block(1.093,0,s*2.263,.998,1,1.406);
     bag(1.093,.98,s*2.263,s>0?rose:white)
   }
   for(let j=0;j<3;j++){
     const x=4.451,y=.287+j*.351;
     b(x,y,0,1.123,.042,1.781,0x887664,metal);
     glow(x,y-.037,0,1.087,1.725);
     for(let k=0;k<3;k++)b(x-.069,y+.105,(k-1)*.55,.559,.158,.389,[sand,rose,white][(k+j)%3])
   }
   frames(4.451,0,1.121,1.784,1.318,gold);
   block(4.451,0,0,1.134,1.792,1.433);
   lamps([1.264,2.184,3.603,4.853,6.143],[-3.46,-1.191,1.191,3.46],white);
   border(3.417,4.451,0,5.794,8.376,cream,.067,lit)
 }
 return true
}

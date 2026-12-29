// Tea, coffee and dining studies, each built around an observed feature of
// the MBS premises. Reference notes and scope are in TEAHOUSES.md.
const venues=new Set(['% Arabica','Bacha Coffee','KOMA Singapore','Ralph’s Coffee','Starbucks Reserve','TWG Tea Salon & Boutique']);
const PI=Math.PI,{sin,cos}=Math,sides=[-1,1];
const cream=0xefe5d2,white=0xfbf9f4,ink=0x1b191c,oak=0xa5653a,walnut=0x512920,
      tea=0x344f32,gold=0xd49c4a,steel=0xb9bdc3,espresso=0x4e392d,orange=0xc45b1d,
      glass='glass',metal='metal',lit='lit',stone='stone',wood='timber';
export function teahouses({name},kit){
 if(!venues.has(name))return false;
 const {b,p,o,r,block,glow,shade}=kit;
 const twg=name==='TWG Tea Salon & Boutique',arabica=name==='% Arabica',ralph=name==='Ralph’s Coffee';
 function room(floor,back,left,right,top,finish=stone){
   b(3.41,.022,0,6.73,.006,9.55,floor,stone);
   b(3.43,4.493,0,6.726,.083,9.57,top,finish);
   b(6.69,2.264,0,.099,4.488,9.571,back,finish);
   for(const s of sides){
     b(3.43,2.265,s*4.79,6.765,4.493,.119,s<0?left:right,finish);
     shade(3.35,.002,s*4.531,6.166,.605)
   }
 }
 function solid(x,z,w,d,h,c,finish=wood){
   b(x,.5*(h+.025),z,w,h-.025,d,c,finish);
   block(x,0,z,w,d,h+.37);
   shade(x,.011,z,w+.66,d+.666)
 }
 function trim(x,y,z,w,d,t,c,style=metal){
   for(const s of sides){
     b(x+s*w/2,y,z,t,t,d+t,c,style);
     b(x,y,z+s*d/2,w,t,t,c,style)
   }
 }
 function recessed(xs,zs,base=ink){
   for(const x of xs)for(const z of zs){
      p(x,4.41,z,.183,.066,.183,base,metal);
      p(x,4.376,z,.104,.014,.104,white,lit)
   }
 }
 function cup(x,y,z,c=white){
   p(x,y+.016,z,.186,.023,.186,cream);
   p(x,y+.067,z,.123,.096,.123,c);
   p(x,y+.116,z,.106,.004,.106,espresso);
   o(x,y+.077,z+.068,.033,.061,.058,c)
 }
 function pot(x,y,z){
   p(x,y+.071,z,.143,.123,.143,cream);
   for(let i=0;i<6;i++){
     const a=i*PI/3;
     o(x+.082*cos(a),y+.218+.046*sin(a*2),z-.081*sin(a),.062,.314,.104,i%2?0x46652c:0x7a843d,undefined,a,.59)
   }
 }
 function chair(x,z,facing,c,wicker){
   // The chair backs run parallel to Z. Occupied floor area is blocked
   // once with the adjoining table or counter.
   for(const u of sides)for(const v of sides)b(x+u*.195,.252,z+v*.205,.041,.444,.042,walnut,wood,0,-u*.09);
   r(x,.495,z,.528,.118,.548,c);
   for(const s of sides)b(x+facing*.211,.774,z+s*.215,.031,.57,.034,wicker,wood,0,-.071*facing);
   o(x+facing*.231,.869,z,.095,.451,.491,wicker,wood);
   o(x+facing*.266,.872,z,.053,.379,.413,c);
   shade(x,.019,z,.858,.851)
 }
 function dining(x,z,linen,c){
   block(x,0,z,2.262,1.156,1.057);
   shade(x,.012,z,2.372,1.621);
   p(x,.398,z,.19,.748,.19,walnut,wood);
   p(x,.081,z,.44,.072,.44,walnut,wood);
   if(linen){
     b(x,.634,z,1.082,.295,1.065,white);
     b(x,.787,z,1.122,.038,1.1,white)
   }else p(x,.767,z,1.143,.076,1.143,oak,wood);
   for(const s of sides){
     chair(x+s*.84,z,s,c,linen?0xab8457:0x34251e);
     cup(x+.284*s,.806,z+.221*s);
     p(x+s*.303,.823,z-s*.062,.273,.023,.273,white);
     for(const t of sides)b(x+s*.301,.829,z-.064*s+t*.165,.175,.016,.014,gold,metal)
   }
   if(linen){
     o(x,.947,z,.196,.223,.193,gold,metal);
     p(x,1.059,z,.129,.034,.129,gold,metal);
     p(x+.077,.976,z,.042,.222,.054,gold,metal,0,-.79)
   }
 }
 function cafeTable(x,z,c,base){
   p(x,.073,z,.429,.061,.429,base,metal);
   p(x,.429,z,.067,.714,.067,base,metal);
   p(x,.787,z,.741,.059,.741,c,stone);
   cup(x,.817,z-.135);cup(x+.064,.817,z+.121);
   shade(x,.004,z,.989,1.051);block(x,0,z,.747,.747,.917)
 }
 function machine(x,y,z,c){
   // Group heads face into the viewing aisle. The portafilters extend in
   // front of the drip tray. Two grinders have distinct transparent hoppers.
   b(x,y+.057,z,.585,.086,1.017,steel,metal);
   b(x+.176,y+.26,z,.23,.422,1.031,c,metal);
   r(x,y+.471,z,.606,.205,1.083,c);
   b(x-.299,y+.424,z,.044,.073,1.028,ink,metal);
   for(const s of sides){
     p(x-.206,y+.33,z+s*.231,.131,.1,.131,steel,metal);
     b(x-.337,y+.31,z+s*.231,.29,.034,.039,ink);
     p(x-.206,y+.147,z+s*.231,.107,.098,.107,cream);
     for(let k=0;k<4;k++)o(x-.307,y+.496,z+s*(.092+.083*k),.036,.029,.031,0xdef7ff,lit);
     const a=z+s*.825;
     p(x,y+.187,a,.248,.369,.251,c,metal);
     p(x,y+.526,a,.247,.295,.247,0xb2c0c3,glass);
     p(x,y+.462,a,.218,.188,.218,espresso);
     p(x,y+.693,a,.259,.022,.259,ink)
   }
   for(let i=0;i<6;i++)p(x-.083,y+.638,z+(i-2.5)*.136,.112,.126,.112,white)
 }

 if(name==='KOMA Singapore'){
   const red=0xb33516,bronze=0xb99664,black=0x191415,amber=0xff8e36;
   room(0x251c18,black,0x2e1d18,0x211719,0x141215,wood);
   // A sample of the entrance tunnel, then an open view towards the bell.
   for(let i=0;i<5;i++){
     const x=.294+i*.456;
     for(const s of sides){
       p(x,1.573,s*1.421,.195,3.1,.195,red,wood);
       p(x,.327,s*1.421,.213,.621,.213,black,metal);
       p(x,.659,s*1.421,.228,.044,.228,bronze,metal);
       b(x,3.36,s*1.696,.181,.13,.653,0xb94820,wood);
       b(x,3.369,s*1.93,.198,.15,.135,ink);
       block(x,0,s*1.421,.214,.214,3.382)
     }
     b(x,3.101,0,.163,.179,3.703,red,wood);
     b(x,3.352,0,.188,.201,3.747,red,wood);
     b(x,3.485,0,.212,.066,4.073,black,wood);
     b(x,3.01,0,.069,.016,2.572,0x874423,lit)
   }
   // Metal bell with an embossed relief band inside a circular opening.
   p(6.526,2.571,0,3.645,.182,3.645,bronze,metal,0,PI/2);
   p(6.491,2.571,0,3.481,.193,3.481,0xff993f,lit,0,PI/2);
   p(6.444,2.571,0,3.41,.213,3.41,0x130f0e,undefined,0,PI/2);
   const bx=5.79;
   p(bx,4.073,0,.092,.712,.092,bronze,metal);
   o(bx,3.12,0,1.593,1.509,1.593,0x8a754d,metal);
   for(let i=0;i<10;i++){
     const d=1.864-.05*i;
     p(bx,1.98+.155*i,0,d,.158,d,i%2?0x927951:0x80674b,metal)
   }
   for(const [y,d] of [[1.884,2.043],[1.997,1.928],[2.574,1.864],[2.796,1.779],[3.211,1.563],[3.481,1.411]]){
     p(bx,y,0,d,.078,d,bronze,metal)
   }
   for(let i=0;i<20;i++){
     const a=i*PI/10;
     const relief=(distance,y,w,h,d,c,t=0)=>o(bx-distance*cos(a)+t*sin(a),y,distance*sin(a)+t*cos(a),w,h,d,c,metal,a);
     relief(.896,2.278,.208,.391,.267,bronze);
     for(const s of sides)relief(.986,2.322,.025,.033,.069,0x3b291d,.055*s);
     relief(.996,2.255,.059,.09,.048,0xb9a178);
     relief(.984,2.173,.032,.025,.097,0x473423)
   }
   // The bridge is a display model, beyond the walking lane.
   block(5.43,0,0,2.418,3.836,4.345);
   for(let i=0;i<19;i++){
     const z=(i-9)*.205,y=.31+.47*Math.cos(z*.831);
     b(4.779,y,z,.986,.117,.215,walnut,wood);
     for(const s of sides){
       const x=4.779+s*.468;
       if(i%3===0){
         b(x,y+.318,z,.069,.68,.07,red,wood);
         o(x,y+.69,z,.105,.114,.105,bronze,metal)
       }
       for(const rise of [.184,.548])b(x,y+rise,z,.071,.055,.232,red,wood,0,0,.37*sin(z*.831))
     }
   }
   for(const s of sides){
     dining(1.796,s*3.174,false,black);dining(4.672,s*3.153,false,black);
     for(let j=0;j<16;j++)b(.421+j*.383,2.232,s*4.618,.058,4.311,.101,0x63351c,wood);
     for(let j=0;j<3;j++){
       const x=1.309+j*1.925,y=2.56+(j%2)*.548,z=s*(3.134+.369*sin(j));
       p(x,(4.451+y)/2,z,.018,4.451-y,.018,black);
       o(x,y,z,1.034,.318,.996,j%2?0xcf5423:amber,lit);
       p(x,y-.126,z,.519,.03,.519,red,metal);
       o(x,y-.202,z,.206,.139,.206,amber,lit)
     }
   }
   for(const [x,z,radius] of [[2.031,-2.061,1.336],[2.331,1.226,1.529],[4.587,-.821,1.266],[4.829,2.452,1.166]]){
     p(x,4.299,z,2*radius,.105,2*radius,0x392923,stone);
     for(let j=0;j<20;j++){
       const a=j*PI/10;
       b(x+.49*radius*cos(a),4.237,z-.49*radius*sin(a),radius,.034,.027,bronze,metal,a)
     }
     p(x,4.203,z,.217,.141,.217,ink,metal)
   }
   return true
 }

 if(arabica){
   room(0xf5f5f3,white,white,white,0xc8c8c8);
   b(3.41,4.426,0,6.263,.03,8.858,0x989d9d,metal);
   // Two wraps of coffee sacks along the rear wall and curved ends.
   for(const y of [2.644,3.723]){
     for(let j=0;j<17;j++){
       const z=(j-8)*.441, x=6.094-Math.max(0,Math.abs(j-8)-4)**2*.081;
       b(x,y-.448,z,.879,.096,.451,white);
       glow(x-.388,y-.495,z,.061,.457);
       r(x,y,z,.349,.793,.407,0xb49770);
       b(x,y+.393,z,.278,.058,.373,0x8e724c);
       b(x-.181,y,z,.02,.421,.048,ink,undefined,0,0,-.536);
       for(const s of sides){
         p(x-.186,y+s*.126,z-s*.077,.103,.013,.103,ink,undefined,0,PI/2);
         p(x-.194,y+s*.126,z-s*.077,.061,.013,.061,0xb49770,undefined,0,PI/2)
       }
     }
   }
   solid(4.586,0,1.095,6.125,1.039,white,stone);
   glow(4.023,.136,0,.041,6.053);
   machine(4.483,1.049,0,0xedecea);
   for(const s of sides){
     for(let i=0;i<4;i++)cup(4.351,1.04,s*(1.472+i*.352));
     cafeTable(1.407,s*1.858,white,0xe9eaea);cafeTable(2.485,s*2.683,white,0xe9eaea);
     b(2.46,1.923,s*4.609,2.056,2.658,.153,0xdeddd7);
     for(let i=0;i<3;i++){
       b(2.46,.739+i*.84,s*4.349,1.943,.037,.553,white);
       glow(2.46,.705+i*.84,s*4.189,1.938,.044);
       for(let j=0;j<5;j++)p(1.773+j*.356,.901+i*.84,s*4.312,.149,.272,.143,j%2?cream:white)
     }
     block(2.46,0,s*4.421,2.061,.598,3.16)
   }
   recessed([1.437,3.038,4.411],[-3,-1.5,0,1.5,3],steel);
   return true
 }

 if(ralph||name==='Starbucks Reserve'){
   const timber=ralph?0x875137:0xbd8456,stoneware=ralph?cream:0x8f8577,
     accent=ralph?0x1f4335:0x2d2726,s=ralph?-1:1;
   room(ralph?0xe6dfc8:0x948779,ralph?white:0x736b62,stoneware,stoneware,ralph?oak:ink);
   // Service counter and pastry shelf. Ralph's places it opposite the bench.
   solid(3.033,s*2.84,4.621,1.452,1.045,timber);
   b(3.033,1.069,s*2.84,4.67,.058,1.5,ralph?white:oak,ralph?stone:wood);
   b(3.033,.14,s*2.103,4.612,.143,.05,accent,metal);
   b(.704,.961,s*2.84,.075,.114,1.47,accent,metal);
   machine(1.437,1.104,s*2.84,ralph?tea:ink);
   b(3.196,1.439,s*2.531,1.516,.685,.78,0xb3dada,glass);
   for(const level of [1.108,1.413,1.761]){
     trim(3.196,level,s*2.531,1.52,.78,.025,ralph?gold:ink);
     if(level>1.65)continue;
     b(3.196,level,s*2.531,1.5,.023,.77,0xd1ddcd,glass);
     for(let j=0;j<5;j++){
       const x=2.631+j*.282;
       p(x,level+.035,s*2.486,.247,.031,.237,white);
       p(x,level+.093,s*2.486,.188,.094,.188,j%2?0xa05d37:0xf2d798);
       o(x,level+.151,s*2.486,.07,.055,.063,j%2?cream:0x993133)
     }
   }
   for(const u of sides)for(const t of sides)b(3.196+u*.756,1.438,s*2.531+t*.39,.021,.685,.021,ralph?gold:ink,metal);
   for(let i=0;i<4;i++)cup(4.248+.275*i,1.101,s*2.44);
   for(let i=0;i<3;i++){
     const x=1.756+i*1.711;
     b(x,2.508,s*4.61,1.579,1.243,.066,accent);
     for(let j=0;j<11;j++){
       const w=[.36,.326,.281,.454,.376][(j+i)%5];
       b(x-.451,2.979-j*.092,s*4.568,w,.017,.011,cream);
       b(x+.063,2.979-j*.092,s*4.568,w,.017,.011,cream);
       b(x+.592,2.979-j*.092,s*4.568,.107,.017,.011,cream)
     }
   }
   if(ralph){
     // Inlaid tiles, timber soffit, window mullions and open merchandise units.
     for(let i=0;i<13;i++)for(let j=0;j<9;j++){
       b(.423+i*.478,.027,-1.81+j*.684,.079,.002,.079,accent,stone,PI/4)
     }
     for(let j=0;j<32;j++){
       b(3.46,4.368,(j-15.5)*.29,6.45,.107,.28,j%3?0x995f40:0x895134,wood)
     }
     for(let j=0;j<3;j++){
       const z=(j-1)*1.583;
       b(6.573,2.312,z,.067,3.405,1.481,0xf1dfc3);
       solid(6.259,z,.547,1.514,.889,white,stone);
       for(const t of sides){
         b(6.289,2.422,z+t*.723,.598,3.393,.094,white);
         o(5.969,.791,z+t*.153,.046,.047,.047,gold,metal)
       }
       for(let i=0;i<4;i++){
         const y=.891+i*.708;
         b(6.246,y,z,.587,.046,1.472,white);
         glow(6.03,y+.604,z,.055,1.359);
         if(i===3&&j!==1){pot(6.139,y+.026,z);continue}
         if(i===1){
           for(const t of sides){
             const zz=z+t*.361;
             b(6.197,y+.221,zz,.211,.374,.403,cream);
             b(6.082,y+.22,zz,.019,.085,.196,accent);
             for(const u of sides)b(6.197,y+.462,zz+u*.092,.021,.133,.018,oak,wood);
             b(6.197,y+.531,zz,.027,.023,.206,oak,wood)
           }
         }else for(let k=0;k<4;k++){
           const zz=z+(k-1.5)*.334;
           if(i===0)cup(6.201,y+.029,zz,k%2?tea:white);
           else{
             b(6.219,y+.214,zz,.167,.364,.249,k%2?accent:cream);
             b(6.128,y+.238,zz,.012,.071,.182,k%2?cream:accent)
           }
         }
       }
     }
     for(let j=0;j<9;j++)b(.729+j*.671,2.291,4.49,.063,3.881,.069,ink,metal);
     for(let j=0;j<4;j++)b(3.436,1.01+j*.969,4.489,5.355,.066,.061,ink,metal);
     b(3.431,2.447,4.546,5.344,3.446,.052,0x577279,glass);
     solid(3.301,4.012,4.921,.698,.469,timber);
     for(let i=0;i<6;i++)b(3.301,.619+i*.104,4.294,4.931,.084,.084,0x8d4421,wood);
     for(let i=0;i<3;i++){
       const x=1.46+i*1.759;
       cafeTable(x,2.969,white,ink);chair(x+.651,2.523,1,tea,walnut);
       block(x+.651,0,2.523,.503,.551,1.11)
     }
     // Luminous cup shape on the window. Lettering is on the entrance.
     for(let j=0;j<17;j++){
       const a=j*PI/16;
       b(3.349+.955*cos(a),2.988-.746*sin(a),4.213,.196,.029,.023,0xc4fee2,lit,0,a-PI/2)
     }
     b(3.346,2.993,4.21,1.945,.031,.03,cream,lit);
     b(3.346,2.204,4.21,1.771,.034,.03,cream,lit);
     for(let j=0;j<10;j++){
       const a=j*PI/9;
       b(4.214+.36*sin(a),2.799+.224*cos(a),4.209,.111,.035,.03,cream,lit,0,-a)
     }
     for(const x of [1.397,2.932,4.973])for(const z of [-2.217,0,2.614]){
       b(x,4.289,z,.238,.038,.127,ink,metal);
       for(const t of sides)p(x+t*.06,4.264,z,.079,.021,.079,white,lit)
     }
   }else{
     // The wood relief sweeps over the left-hand café bar. The wood slats
     // are limited to the equipment side of the ceiling.
     for(let i=0;i<16;i++)b(3.39,4.196,1.014+i*.208,6.469,.317,.135,timber,wood);
     for(let i=0;i<9;i++)b(3.425,.027,-4.452+i*.91,6.424,.003,.014,0x705e53,stone);
     for(let i=0;i<6;i++)b(.581+i*1.065,.029,0,.014,.003,9.276,0x705e53,stone);
     for(let j=0;j<64;j++){
       const x=.947+j*.077,t=2.769+.164*cos(j*.373),h=.78+.5*sin(j*.082)+.39*cos(j*.308);
       b(x,t,-4.613,.074,h+.615,.153,j%3?0x9f643c:0xb18052,wood);
       for(let i=0;i<2;i++)b(x,t-h*.5-.428-i*.167,-4.489,.063,.138,.12,i?0x6d492d:0x4d2e20,wood,0,sin(j*3+i)*.544)
     }
     solid(3.438,-4.194,5.827,.753,1.057,walnut);
     b(3.438,1.077,-4.194,5.892,.068,.798,timber,wood);
     for(let j=0;j<6;j++){
       const x=1.042+j*.903;
       b(x,.709,-3.183,.482,.078,.481,timber,wood);
       for(const u of sides)for(const t of sides)b(x+u*.187,.368,-3.183+t*.169,.043,.681,.043,0x704c31,wood,0,-.151*u);
       b(x,.401,-3.183,.452,.043,.041,walnut,wood);
       cup(x,1.116,-4.063);
       block(x,0,-3.173,.549,.614,.863);shade(x,.019,-3.189,.923,.91)
     }
     for(let k=0;k<4;k++){
       const y=.931+k*.585;
       b(6.229,y,0,.663,.055,3.673,timber,wood);
       glow(6.035,y-.043,0,.111,3.619);
       for(let j=0;j<9;j++){
         const z=(j-4)*.383;
         b(6.25,y+.24,z,.211,.41,.28,[ink,0x573d36,0x9e4e30,0x597065][Math.floor(j/3+k)%4]);
         b(6.139,y+.213,z,.019,.131,.164,cream)
       }
     }
     solid(6.168,0,.772,3.614,.887,timber);
     recessed([.711,1.991,3.632,5.225],[-4.088,-2.274,-.731]);
     for(let i=0;i<5;i++)p(1.004+i*1.103,3.904,2.191,.134,.271,.134,ink,metal)
   }
   return true
 }

 const counter=twg?0x4c221b:0xb55327,tins=twg?[0xb63830,0x293f4d,0x8a3359,0xf6ab31]:[0xc87530,0x48291c,0xba4b1e,0x1d2426];
 room(twg?0xd4ac6d:0xf6efe0,twg?0x4b261e:0xa4683b,twg?0x3b5f3b:cream,twg?0x693726:0xc38952,0xf8ebd9);
 if(twg){
   for(let i=-4;i<=4;i++)for(const s of sides){
     // Trim diagonal lines at the walls to keep the grid inside the bay.
     const mid=3.431+i*1.442,u=Math.max(.214,mid-4.614),v=Math.min(6.648,mid+4.614);
     if(v>u)b((u+v)/2,.03,s*((u+v)/2-mid),Math.SQRT2*(v-u),.007,.052,ink,stone,-s*PI/4)
   }
 }else{
   for(let i=0;i<12;i++)for(let j=0;j<18;j++)if((i+j)%2===0)b(.338+.555*i,.03,-4.505+.53*j,.554,.007,.531,ink,stone)
 }
 function can(x,y,z,h,c,side=false){
   const d=h*.648;
   p(x,y+h*.497,z,d,h*.968,d,c);
   p(x,y+h*.98,z,d*1.013,.031,d*1.013,gold,metal);
   o(x-(side?0:d*.499),y+h*.54,z-(side?d*.499:0),side?d*.711:.024,h*.433,side?.024:d*.709,c===ink?gold:0x39211d);
   // Paired foil rules on the cartouche. No invented blend or price.
   for(const u of [.49,.592])b(x-(side?0:d*.554),y+h*u,z-(side?d*.554:0),side?d*.384:.012,.012,side?.012:d*.384,c===ink?ink:gold,metal);
 }
 // A fitted back bar. At TWG the brass rows are above ruby cabinets.
 // Bacha has narrow metal shelving with taller cylindrical coffee canisters.
 solid(6.138,0,.842,8.943,1.034,counter);
 b(6.117,1.039,0,.953,.067,8.971,cream,stone);
 for(let j=0;j<7;j++){
   const z=(j-3)*1.239;
   b(5.702,.56,z,.045,.775,1.081,twg?0x882f20:0xd17536,wood);
   b(5.666,.869,z,.031,.031,.232,gold,metal);
   if(twg){
     b(5.675,.55,z,.019,.595,.888,0xbb4017,glass);
     for(const s of sides)b(5.694,.562,z+s*.551,.027,.78,.037,gold,metal)
   }
   b(6.031,2.571,z+.603,.657,3.073,.046,twg?counter:gold,twg?wood:metal);
   for(let k=0;k<3;k++){
     const y=1.258+.578*k;
     b(6.161,y,z,.685,.053,1.239,twg?counter:gold,twg?wood:metal);
     glow(5.967,y-.036,z,.073,1.177);
     for(let i=0;i<3;i++)can(6.093,y+.027,z+(i-1)*.375,.464,twg?0xd0a656:tins[(i+j+k)%4])
   }
   b(6.182,3.097,z,.679,.089,1.242,counter,wood);
   for(const s of sides)can(6.039,3.146,z+s*.289,.814,tins[(j+s+1)%4])
 }
 for(let j=0;j<5;j++){
   const x=.972+j*1.119;
   b(x,2.206,4.668,1.105,4.225,.099,twg?walnut:cream);
   for(let i=0;i<4;i++){
     const level=1.161+i*.665;
     b(x,level,4.373,1.116,.066,.579,twg?counter:gold,twg?wood:metal);
     for(let k=0;k<2;k++)can(x-.258+k*.52,level+.038,4.324,.517,twg?0xcba755:tins[(j+k)%4],true)
   }
   b(x+.525,2.209,4.229,.038,4.096,.039,gold,metal)
 }
 solid(3.172,4.368,5.569,.615,1.059,counter);
 if(twg){
   for(let i=0;i<3;i++){
     const x=1.024+i*1.852;
     b(x,2.242,-4.623,.061,4.177,.093,gold,metal);
     o(x,2.837,-4.472,.291,.295,.291,0xffd98d,lit);
     o(x,2.657,-4.489,.111,.124,.113,gold,metal)
   }
   dining(1.775,-2.818,true,0x51613d);dining(4.374,-2.818,true,0xb4845a);
   // Tea boutique and pastry vitrine opposite the salon.
   solid(3.257,2.25,3.648,1.016,.912,counter);
   b(3.257,1.321,2.25,3.638,.836,1.014,0xd2d8c4,glass);
   for(const y of [.916,1.311,1.724]){
     trim(3.257,y,2.25,3.644,1.019,.031,gold);
     if(y>1.51)continue;
     b(3.257,y,2.25,3.62,.023,.996,cream,stone);
     for(let i=0;i<7;i++){
       const x=1.786+i*.476;
       p(x,y+.035,2.083,.379,.043,.379,white);
       p(x,y+.131,2.083,.261,.151,.261,tins[i%4]);
       o(x,y+.212,2.083,.097,.053,.099,cream)
     }
   }
   for(const u of sides)for(const t of sides)b(3.257+u*1.822,1.322,2.25+t*.504,.042,.818,.042,gold,metal);
   for(let i=0;i<4;i++){
     const x=1.212+i*1.429;
     p(x,3.719,2.521,.026,1.492,.026,gold,metal);
     o(x,2.977,2.521,.428,.441,.434,0xf1c97d,lit);
     for(let k=0;k<8;k++)p(x+.198*cos(k*PI/4),2.932,2.521+.198*sin(k*PI/4),.023,.306,.023,gold,metal)
   }
   recessed([1.263,3.252,5.264],[-3.437,-1.36,.632],gold)
 }else{
   // Alternating flower-like luminous edges of the recessed ceiling.
   for(const [x,z,radius] of [[2.151,-2.079,1.57],[2.043,1.59,1.454],[4.83,-.27,1.445]]){
     const shape=a=>{
       const radiusAt=radius*(.82+.124*cos(5*a));
       return [x+radiusAt*cos(a),z+radiusAt*sin(a)]
     };
     for(let j=0;j<32;j++){
       const [ax,az]=shape(j*PI/16),[bx,bz]=shape((j+1)*PI/16);
       b((ax+bx)/2,4.217,(az+bz)/2,Math.hypot(bx-ax,bz-az)+.024,.083,.056,white,lit,Math.atan2(az-bz,bx-ax))
     }
   }
   // Orange presentation boxes and black tins flank the walking aisle.
   solid(2.591,2.371,3.641,.861,.904,orange);
   for(const y of [.938,1.566,2.187]){
     b(2.591,y,2.371,3.641,.057,.906,gold,metal);
     for(let k=0;k<8;k++){
       const x=1.061+k*.432;
       if(y>1.236)can(x,y+.032,2.369,.478,y>2?ink:0xc25f24,true);
       else {
         b(x,1.067,2.349,.385,.194,.489,orange);
         b(x,1.109,2.101,.212,.091,.016,ink)
       }
     }
   }
   for(const x of [.793,2.59,4.379])for(const s of sides)b(x,1.979,2.371+s*.413,.034,3.832,.037,gold,metal);
   dining(1.674,-2.916,true,0xba673e);dining(4.188,-2.916,true,0xcf8252);
   for(const x of [1.594,3.13,4.614]){
     b(x,2.41,-4.61,.994,1.23,.079,gold,metal);
     b(x,2.41,-4.548,.909,1.146,.062,cream);
     o(x,2.41,-4.513,.493,.714,.053,0x765034)
   }
 }
 return true
}

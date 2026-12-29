// Branch studies from the venue links in the guide. Shelves and fixtures
// fit a standard collision bay. Product silhouettes are examples.
import {studyOf,lining,surfaces} from './fitout.js';
const shoes=new Set(['Golden Goose','ECCO','Sam Edelman','Rene Caovilla','Pazzion','Birkenstock','Pedro']);
const bags=new Set(['Coach','Moynat','Abel Richard','Emporio Armani','KWANPEN',"Tod's"]);
const services=new Set(['Livewire by Singapore Pools','Far East Exchange','DBS Bank','Jasons Deli',
 'HEC Life+','Royal Selangor','LAC Nutrition for Life']);
const ivory=0xfff5dd,blush=0xecc1b7,black=0x171618,gold=0xcf9f54,tobacco=0x854220,honey=0xc18349,
 blue=0x10416a,red=0x9e2124,steel=0xafbdc1,stone='stone',metal='metal',wood='timber',
 lit='lit',glass='glass',pair=[-1,1],pi=Math.PI;
const swatch=[black,tobacco,red,blush,honey,ivory,blue,0x385950];
export function leather(item,kit){
 const {name}=item;
 if(!shoes.has(name)&&!bags.has(name)&&!services.has(name))return false;
 const {b,o,r,p,shade,glow,block}=kit;
 const {base,accent}=studyOf(name),trim=surfaces[accent],wall=surfaces[base];
 const coach=name==='Coach',moynat=name==='Moynat',rich=name==='Abel Richard',emporio=name==='Emporio Armani';
 const kw=name==='KWANPEN',tod=name==="Tod's",pedro=name==='Pedro',birken=name==='Birkenstock',
   ecco=name==='ECCO',sam=name==='Sam Edelman',rene=name==='Rene Caovilla',pazz=name==='Pazzion';
 const goose=name==='Golden Goose';
 const frame=rich||rene||kw?gold:moynat?tobacco:birken||ecco?honey:pedro?steel:black;
 lining(item,kit,[wall,frame,trim,gold]);
 block(6.346,0,0,.778,9.317,4.354);
 for(const s of pair)block(3.407,0,4.452*s,6.55,.62,4.322);
 function baseUnit(x,z,w,d,h,c,f=b,material=wood){
   f(x,h*.501,z,w,h,d,c,material);
   f(x,h,z,w+.014,.04,d+.014,c,material);
   f(x,.071,z,w+.012,.074,d+.012,frame,metal);
   shade(x,.013,z,w+.49,d+.36);block(x,0,z,w,d,h+.47)
 }
 function strap(x,y,z,c,size=.114){
   for(let j=0;j<10;j++){
     const a=pi*(j+.5)/10;
     b(x,y+size*Math.sin(a),z+size*Math.cos(a),.027,size*.332,.019,c,'silk',0,0,-a)
   }
 }
 function bag(x,y,z,i,fine=false){
   const c=swatch[i%8],w=.418+.05*(i%3);
   (fine?r:b)(x,y+.148,z,.175,.29,w,c);
   b(x-.088,y+.204,z,.015,.125,w*.945,c);
   b(x-.102,y+.154,z,.016,.037,.074,gold,metal);
   if(fine)strap(x,y+.28,z,c);
   else{
     for(const s of pair)b(x,y+.346,z+s*.101,.028,.127,.024,c);
     b(x,y+.403,z,.025,.027,.21,c)
   }
 }
 function shoe(x,y,z,i,detail=false){
   const c=swatch[i%8],heel=rene||sam||pazz;
   o(x,y+.037,z,.374,.055,.161,birken?honey:black);
   if(birken){
     o(x,y+.058,z,.367,.047,.151,0xb88853);
     for(const u of [-.079,.031]){
       b(x+u,y+.098,z,.055,.067,.157,c);
       b(x+u,y+.134,z-.044,.039,.008,.052,gold,metal)
     }
   }else if(heel){
     b(x+.14,y+.102,z,.026,.18,.036,gold,metal);
     b(x+.059,y+.134,z,.203,.025,.115,c,'silk',0,.564);
     o(x-.092,y+.081,z,.18,.063,.132,c);
     o(x+.133,y+.201,z,.09,.089,.138,c);
     if(rene&&detail)for(let j=0;j<31;j++){
       const a=j*.447;
       o(x+.121+.072*Math.sin(a),y+.247+.006*j,z+.076*Math.cos(a),.041,.034,.034,gold,metal)
     }
   }else{
     o(x,y+.101,z,.37,.131,.156,c);
     o(x+.089,y+.162,z,.181,.089,.138,c);
     o(x+.112,y+.204,z,.077,.015,.094,black);
     if(detail)for(let i=0;i<4;i++)b(x-.079+.029*i,y+.165,z,.01,.014,.101,ivory)
   }
 }
 if(shoes.has(name)||bags.has(name)){
   const n=kw?7:rich?4:moynat||pazz||sam?3:5,l=8.867/n;
   const rows=kw?3:rich?2:tod?5:4;
   if(moynat||sam||ecco)b(3.413,.032,0,6.636,.009,9.43,honey,wood);
   if(moynat){
     for(let j=0;j<9;j++){
       b(3.45,4.344,j-4,6.612,.106,.94,0xffcb77,lit);
       b(3.45,4.252,j-4.45,6.612,.153,.057,tobacco,wood)
     }
     for(const s of pair)for(let j=0;j<21;j++)b(3.291,.292+j*.183,4.364*s,6.35,.162,.113,honey,wood)
   }
   for(let i=0;i<n;i++){
     const z=(i-(n-1)*.5)*l;
     b(6.517,2.038,z,.117,3.763,l-.054,emporio?0xffcd82:moynat?0xa75026:ivory,emporio?lit:stone);
     for(const s of pair)b(6.231,2.038,z+s*(l*.5-.036),.631,3.803,.041,frame,metal);
     for(let j=0;j<rows;j++){
       const y=.473+j*(3.07/rows);
       b(6.19,y,z,.615,.056,l-.066,frame,metal);
       glow(5.983,y-.037,z,.048,l-.121);
       if(kw){
         b(6.251,y+.478,z,.151,.819,l-.179,swatch[(i+2*j+3)%8]);
         b(6.168,y+.472,z,.061,.768,l-.224,0xddd2c7)
       }
       if(bags.has(name)){
         if(tod||moynat)for(const s of pair)bag(6.052,y+.043,z+s*l*.227,(i*3+j+2+s)%8);
         else bag(6.045,y+.043,z,i+j)
       }else for(const s of pair)shoe(6.061,y+.043,z+s*l*.211,i+2*j+2+s)
     }
   }
   if(goose){
     // The opening feature shows a weaving-patterned rug, walnut steps,
     // loose star patches and laces at the personalisation bench.
     b(3.091,.031,0,4.872,.013,2.126,0x713434);
     for(const s of pair){
       for(let j=0;j<4;j++)b(3.081,.041,s*(.73+j*.082),4.721,.006,.032,j%2?ivory:blue);
       for(let j=0;j<19;j++)b(.92+j*.238,.042,s*.539,.137,.007,.138,j%2?honey:0x3e2a4f,'silk',.785)
     }
     baseUnit(4.982,0,1.211,2.551,.908,tobacco);
     for(let j=-4;j<=4;j++){
       const z=j*.257;
       for(let k=0;k<5;k++)b(4.846,.937,z,.206,.011,.057,swatch[(j+4)%8],'silk',k*pi/5);
       p(5.317,.987,z,.186,.141,.186,ivory);p(5.317,1.063,z,.113,.015,.113,black)
     }
     b(2.737,2.435,4.066,2.76,.037,.048,steel,metal);
     for(let j=0;j<6;j++){
       const x=1.657+j*.414;
       b(x,2.28,4.058,.017,.309,.022,steel,metal);
       b(x,1.603,4.053,.136,1.16,.371,j%2?red:ivory,'silk',.387)
     }
   }
   if(coach){
     for(const s of pair){
       b(.272,1.89,s*4.024,.123,3.179,1.431,0xffcc79,lit);
       for(let i=-3;i<=3;i++)b(.184,1.878,s*4.024+i*.204,.052,3.213,.023,black,metal);
       for(let i=0;i<15;i++)b(.173,.349+i*.22,s*4.024,.06,.026,1.43,black,metal);
       block(.332,0,s*4.024,.277,1.416,3.38)
     }
     b(.22,1.651,-2.727,.123,2.683,.898,black);
     b(.148,1.651,-2.727,.021,2.579,.821,0x66a9ce,lit)
   }
   if(rich){
     baseUnit(4.926,0,1.721,1.721,1.046,gold,p,metal);
     for(let j=0;j<3;j++)p(4.926,.137+j*.371,0,1.735,.023,1.735,ivory,lit);
     p(4.926,1.458,0,1.66,.767,1.66,steel,glass);bag(4.926,1.084,0,0,true)
   }
   if(birken){
     baseUnit(4.963,0,1.21,3.157,1.018,0x3b3a35,b,stone);
     for(const s of pair){
       for(let i=0;i<9;i++){
         const a=i*2.4;
         o(3.27+.553*Math.cos(a),.265,s*3.321+.572*Math.sin(a),.812,.419+.159*Math.sin(a),.743,i%2?0x566344:0x756d5e,stone)
       }
       for(const t of pair)p(3.308+t*.351,2.263,3.418*s,.287,4.49,.262,tobacco,wood,0,t*.13);
       block(3.309,0,s*3.34,1.887,1.99,4.35)
     }
   }
   for(const s of pair){
     const z=s*(pazz?2.78:2.449),x=kw?2.96:tod?2.117:s===1?1.467:3.87;
     if(bags.has(name)){
       if(rich){
         r(x,.39,z,1.204,.72,1.376,ivory);
         r(x+.481,.778,z,.196,.996,1.396,ivory);
         block(x,0,z,1.202,1.393,1.384)
       }else{
         baseUnit(x,z,kw?2.69:1.345,2.183,.837,kw?ivory:emporio?black:moynat?tobacco:coach?honey:0xb35831,emporio||tod?p:b);
         if(kw||coach)b(x,1.137,z,1.323,.557,2.174,steel,glass);
         for(let j=-1;j<=1;j++)bag(x,.873,z+j*.668,4+j+s,true);
         if(kw)for(let j=-1;j<=1;j++)baseUnit(x+1.84,z+j*.641,.367,.411,.544,black)
       }
     }else if((pazz||sam||rene)&&s<0){
       baseUnit(x,z,1.457,2.414,.471,sam?0x477659:rene?blush:0xb19576,r,'silk');
       r(x,.512,z,1.542,.183,2.481,sam?0x658b63:rene?roseGold:0xdfc6a1)
     }else if(pedro){
       baseUnit(x+.46,z,2.498,.842,.422,black);
       b(x+.46,.812,z,2.486,.762,.832,steel,glass);
       b(x+.46,1.201,z,2.49,.039,.851,ivory);
       for(let j=-1;j<=1;j++){shoe(x+.46+.671*j,.462,z,3+j);bag(x+.46+.679*j,1.225,z,4+j,true)}
     }else{
       const num=birken?1:3;
       for(let i=0;i<num;i++){
         const t=z+(i-(num-1)/2)*.732,y=.745+i*.113;
         baseUnit(x,t,.711,.701,y,frame,p,metal);
         p(x,y+.044,t,.71,.061,.71,ivory,stone);
         shoe(x,y+.083,t,i+2,true)
       }
     }
   }
 }else if(['Far East Exchange','DBS Bank','Livewire by Singapore Pools'].includes(name)){
   const dbs=name==='DBS Bank',live=name==='Livewire by Singapore Pools',c=dbs?red:blue;
   const n=dbs?3:live?6:4;
   for(let i=0;i<n;i++){
     const z=(i-(n-1)/2)*8.011/n;
     b(6.319,1.998,z,.467,3.936,7.965/n,c);
     b(6.022,1.994,z,.157,3.426,7.566/n,dbs?black:live?i%2?blue:red:steel,live?lit:metal);
     if(dbs){
       b(5.815,1.263,z,.44,2.432,1.286,steel,metal);
       b(5.581,1.582,z,.052,.696,.907,black);
       b(5.545,1.582,z,.023,.599,.833,0x8daeba,lit);
       b(5.397,1.159,z,.473,.151,1.028,black);
       for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)b(5.397+.071*j,1.244,z+.069*k,.052,.016,.05,steel,metal);
       b(5.573,.729,z,.044,.084,.511,black);
       block(5.71,0,z,1.177,1.346,2.8)
     }else{
       baseUnit(5.227,z,1,7.895/n,1.089,live?black:blue);
       b(5.051,2.036,z,.04,1.81,7.921/n,steel,glass);
       for(const s of pair)b(5.022,2.036,z+s*3.909/n,.06,1.81,.047,ivory,metal);
       b(5.257,1.453,z,.097,.474,.617,black);
       b(5.188,1.453,z,.058,.398,.549,0x7bafc4);
       b(5.257,1.197,z,.091,.191,.074,steel,metal);
       b(5.257,1.138,z,.317,.021,.428,steel,metal);
       b(4.869,1.141,z,.262,.032,.531,steel,metal);
       b(4.858,1.158,z,.201,.012,.464,black)
     }
   }
   for(const s of pair){
     b(.214,1.701,3.829*s,.044,3.385,1.541,live?red:blue,glass);
     if(!dbs)for(let i=-3;i<=3;i++)b(.221,1.702,3.829*s+.207*i,.047,3.372,.028,steel,metal)
   }
 }else{
   const royal=name==='Royal Selangor',jasons=name==='Jasons Deli',lac=name==='LAC Nutrition for Life';
   const colour=royal?black:lac?blue:jasons?honey:0x6b4786;
   if(jasons)for(let i=0;i<10;i++)for(let j=0;j<14;j++)
     b(.531+i*.647,.034,(j-6.5)*.611,.451,.012,.864,i%2?ivory:black,stone,(j%2?1:-1)*pi/4);
   if(lac){
     b(6.028,2.041,0,.207,3.528,2.911,black);
     kit.sign?.('LAC',5.91,2.434,0,2.141,.672,-pi/2,'#191819','#f7f6ee')
   }
   for(const s of pair)for(let j=0;j<4;j++){
     const y=.544+j*.612,z=s*4.341;
     b(3.394,y,z,6.132,.048,.524,royal?steel:ivory,metal);
     glow(3.394,y-.044,z-s*.169,6.135,.039);
     for(let i=0;i<14;i++){
       const x=.68+i*.422;
       if(royal){
         p(x,y+.06,z,.257,.065,.257,steel,metal);
         p(x,y+.154,z,.049,.16,.049,steel,metal);
         o(x,y+.329,z,.243,.297,.243,steel,metal)
       }else if(jasons){
         b(x,y+.22,z,.334,.357,.319,swatch[(i+j)%8]);b(x,y+.232,z-s*.163,.216,.148,.018,ivory)
       }else{
         p(x,y+.202,z,.252,.347,.252,ivory);
         p(x,y+.389,z,.224,.057,.224,colour);
         p(x,y+.165,z,.259,.17,.259,swatch[(j+Math.floor(i/4))%8])
       }
     }
   }
   for(const s of pair){
     const x=royal?2.789:lac?2.65:s===1?1.713:4.156,z=s*(lac?2.783:2.185),w=lac?3.512:1.416;
     baseUnit(x,z,w,1.814,.927,colour);
     if(royal)b(x,1.284,z,w,.693,1.814,steel,glass);
     for(let j=-2;j<=2;j++){
       const t=z+.316*j;
       if(royal){
         p(x,1.114,t,.19,.305,.19,steel,metal);
         o(x,1.148,t+.075,.11,.207,.137,steel,metal)
       }else for(let i=-1;i<=1;i++){
         b(x+i*.356,1.144,t,.269,.372,.265,swatch[3+j+s]);b(x+i*.356,1.191,t,.272,.086,.271,ivory)
       }
     }
   }
 }
 return true
}
const roseGold=0xf4b5a8;

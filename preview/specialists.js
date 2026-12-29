// The references are indexed by the same venue names as the public guide.
// Furniture follows the pictured display, with a clear path into every bay.
import {lining,studyOf,surfaces} from './fitout.js';
const groups={
 'Bath & Body Works':'gingham','Watsons':'makeup','Guardian Health & Beauty':'aisles',
 'Eu Yan Sang':'boxes',"Dragon Brand Bird's Nest":'ring','BR Aesthetics Medical Clinic':'reception',
 'Davidoff of Geneva':'cabinets',Montblanc:'pens',"Penhaligon's":'scents',
 'FILA Kids':'shoes',FILA:'sports','Kids21':'village','Miki House':'mannequins',
 'Burberry Kids':'plaid',Monnalisa:'floral'
};
const porcelain=0xfff6e3,black=0x191819,brass=0xbc8e48,steel=0xaab7c5,oak=0xcb9c67,
 plum=0x512036,rose=0xf7bcbe,navy=0x152957,tan=0xaa7255,red=0xb72229,walnut=0x693622;
const m='metal',wood='timber',glass='glass',lit='lit',sides=[-1,1],tau=2*Math.PI;
export function specialists(item,kit){
 const kind=groups[item.name];if(!kind)return false;
 const {b,o,p,r,glow,shade,block}=kit;
 const tones=studyOf(item.name),wall=surfaces[tones.base],trim=surfaces[tones.accent];
 const joinery=({gingham:navy,boxes:walnut,scents:plum,pens:black,cabinets:walnut,village:oak,mannequins:oak})[kind]||porcelain;
 lining(item,kit,[wall,joinery,trim,brass]);
 block(6.378,0,0,.64,9.422,4.51);
 for(const s of sides)block(3.214,0,s*4.48,5.93,.617,4.12);
 function counter(x,z,w,d,h,c,top=porcelain,round=false){
   const f=round?p:b;
   f(x,h*.5,z,w,h,d,c,wood);
   f(x,.083,z,w+.009,.092,d+.008,brass,m);
   f(x,h,z,w+.054,.047,d+.054,top,'stone');
   shade(x,0,z,w+.32,d+.39);block(x,0,z,w,d,h+.3)
 }
 function lamp(x,y,z,tint=porcelain){
   p(x,(y+4.52)/2,z,.017,4.52-y,.017,brass,m);
   o(x,y,z,.184,.223,.184,tint,lit)
 }
 function stock(x,y,z,i,pack=false){
   const c=[red,rose,0x88b7bd,0x364477,0xeba766,0xd8cfab,0x8b3347][i%7];
   const h=.19+.039*(i%4);
   if(pack){
     b(x,y+h/2,z,.165,h,.166,c);
     b(x,y+h*.58,z,.168,.08,.17,porcelain)
   }else{
     p(x,y+h/2,z,.143,h,.143,c);
     p(x,y+h,z,.098,.051,.098,i%2?black:brass,m);
     p(x,y+h*.48,z,.144,.079,.144,i%3?porcelain:navy)
   }
 }
 if(['gingham','makeup','aisles','boxes'].includes(kind)){
   const check=kind==='gingham',drug=kind==='aisles',wat=kind==='makeup',redwood=kind==='boxes';
   if(check){
     for(let i=0;i<30;i++)for(let j=0;j<2;j++)
       b(.151,3.071+j*.307,(i-14.5)*.309,.083,.308,.308,[porcelain,0x6992da,0x173984][i%2+j]);
     for(let i=-3;i<=3;i++)lamp(2.24,2.841,i*.824)
   }
   if(redwood)for(const s of sides){
     b(.33,1.751,3.4*s,.511,3.45,1.33,walnut,wood);block(.417,0,3.4*s,.52,1.34,3.44);
     b(.191,2.279,s*1.61,.065,.493,.493,red,'silk',0,0,.785)
   }
   if(wat){
     b(6.11,3.14,0,.052,.571,8.711,red);
     kit.sign?.('#MAKEUP',6.079,3.14,0,2.7,.493,-Math.PI/2,'#981d25','#fffefa');
     for(let i=-3;i<=3;i++){
       b(6.22,2.312,i*1.137,.083,.941,1.01,black);
       b(6.155,2.312,i*1.137,.037,.821,.912,i%2?0xd1a08a:0x996b6b)
     }
   }
   for(const s of sides)for(let j=0;j<4;j++){
     const h=.503+j*.539,z=s*4.411;
     b(3.21,h,z,5.689,.054,.553,joinery,wood);glow(3.21,h-.041,z-s*.21,5.655,.043);
     for(let i=0;i<20;i++)stock(.609+i*.271,h+.028,z-s*.097,Math.floor(i/3)+j,redwood||drug||wat)
   }
   if(!wat)for(let j=0;j<4;j++){
     const h=.724+j*.544;
     b(6.239,h,0,.6,.067,8.89,joinery,wood);glow(5.99,h-.044,0,.068,8.65);
     for(let i=0;i<29;i++)stock(6.1,h+.039,(i-14)*.288,Math.floor(i/4)+j,redwood||drug)
   }
   for(const s of sides){
     const z=s*(drug?1.74:wat?2.356:2.49),x=drug?2.28:wat?3.04:s===1?1.361:3.31;
     const w=drug?3.34:wat?3.6:1.483,d=drug?.962:wat?1.12:2.011;
     counter(x,z,w,d,.71,joinery);
     for(let j=0;j<3;j++){
       const y=.784+j*.339;
       b(x,y,z,w-j*.21,.03,d-j*.203,check?navy:drug?0xe56522:joinery);
       for(let i=-3;i<=3;i++)stock(x+(drug||wat?i*.432:-w*.5+.135+j*.105),y+.018,z+(drug||wat?-s*(d/2-.114-j*.099):i*.211),j+Math.abs(i),!check)
     }
   }
 }else if(kind==='ring'||kind==='reception'){
   const clinic=kind==='reception';
   if(clinic){
     for(let i=-3;i<=3;i++){
       const x=2.581+i*.497,z=-3.031+.065*i*i;
       r(x,.33,z,.614,.569,1.046,0xa49e97,'silk',i*-.167);
       r(x,.647,z-.475,.62,.981,.273,0x99938a,'silk',i*-.167)
     }
     block(2.602,0,-2.98,3.67,1.851,1.22);
     for(const x of [2.06,3.12])counter(x,-1.558,.671,.671,.531,brass,porcelain,true);
     counter(4.81,2.375,1.127,3.78,1.112,porcelain);
     for(let i=0;i<27;i++)b(4.235,.593,.632+i*.131,.025,1.01,.022,0xc9c2b7);
     for(let i=-1;i<=1;i++)b(6.269,1.956,i*1.026,.151,3.78,.978,0xe8ded6,'stone');
     for(let i=0;i<4;i++)p(1.1+i*1.2,4.353,-2.06,.173,.091,.173,porcelain,lit)
   }else{
     counter(4.79,2.443,1.23,3.43,1.138,0x827b73);
     for(let i=0;i<32;i++)b(6.47,2.1,.54+i*.125,.208,4.02,.042,0x818384,m);
     for(let i=0;i<2;i++)for(let j=0;j<32;j++){
       const a=j*tau/32,d=.772+i*.276;
       b(2.91+d*Math.cos(a),3.113+i*.464,-1.709+d*Math.sin(a),.068,.069,d*.201,porcelain,lit,-a)
     }
     for(const x of [2.15,3.95]){
       counter(x,-2.221,.793,.793,.958,steel,porcelain,true);
       p(x,.45,-1.421,.079,.849,.079,steel,m);p(x,.831,-1.421,.476,.151,.476,porcelain);
       for(let i=-1;i<=1;i++)stock(x+i*.17,.987,-2.21,i+1,true)
     }
     for(let j=0;j<3;j++){
       const y=.88+j*.604;
       b(6.095,y,-2.15,.816,.057,4.079,porcelain);glow(5.852,y-.055,-2.15,.043,4.01);
       for(let i=0;i<12;i++)b(5.943,y+.19,-3.953+i*.318,.177,.33,.282,i%3?rose:red)
     }
   }
 }else if(['cabinets','pens','scents'].includes(kind)){
   const pens=kind==='pens',scent=kind==='scents';
   if(scent)for(let i=-4;i<=4;i++){
     lamp(1.638,2.839+.14*(i%2),i*.87);
     p(1.639,3.074+.14*(i%2),i*.87,.334,.422,.334,plum)
   }
   for(let i=-3;i<=3;i++){
     const z=i*1.257;
     b(6.501,2.205,z,.138,4.241,1.214,pens?porcelain:scent?walnut:0x34271f,wood);
     b(6.321,2.103,z-.615,.397,4.122,.051,brass,m);
     for(let j=0;j<4;j++){
       const h=.803+j*.601;
       b(6.175,h,z,.5,.043,1.195,joinery,wood);glow(6.012,h-.043,z,.04,1.146);
       for(let k=-1;k<=1;k++){
         const t=z+k*.352;
         if(pens||scent)stock(6.16,h+.027,t,i+3,scent&&j%2);
         else for(let l=0;l<3;l++)b(6.122,h+.079+l*.107,t,.295,.097,.323,l%2?tan:black,wood)
       }
     }
     if(!scent&&!pens)b(5.908,2.125,z,.018,3.607,1.182,steel,glass)
   }
   for(const s of sides){
     const x=pens?2.07:scent?2.972:s===1?1.427:3.792,z=s*2.373;
     counter(x,z,1.281,2.31,1.027,joinery,scent?porcelain:oak,scent);
     if(!scent)b(x,1.224,z,1.274,.36,2.298,0xcceded,glass);
     for(let j=-3;j<=3;j++){
       const t=z+j*.263;
       if(pens){
         p(x+.292,1.126,t,.13,.122,.13,black);p(x+.292,1.218,t,.082,.069,.082,brass,m);
         p(x-.169,1.146,t,.047,.429,.047,black,m,0,1.169);
         p(x-.301,1.202,t,.052,.024,.052,brass,m,0,1.169)
       }else if(scent){
         p(x,1.089,t,.232,.078,.232,porcelain,lit);
         p(x,1.242,t,.166,.207,.166,j%2?rose:0xd7a965);
         p(x,1.383,t,.062,.09,.062,brass,m);
         o(x,1.447,t,.109,.108,.109,porcelain,glass);
         for(const a of sides)o(x,1.393,t+a*.045,.033,.047,.089,black,'silk',0,0,a*.31)
       }else for(let k=0;k<5;k++)p(x-.308+k*.134,1.101,t,.083,.313,.083,tan,wood,0,0,1.571)
     }
   }
 }else{
   const sport=kind==='sports'||kind==='shoes',plaid=kind==='plaid',town=kind==='village',
       pink=kind==='floral',miki=kind==='mannequins',kids=kind!=='sports';
   const dye=sport?[porcelain,navy,red,0x9fc8c9,black]:plaid?[navy,tan,black,0x81516b,porcelain]:
     pink?[rose,porcelain,red,rose,0xe4bcca]:[navy,rose,red,porcelain,0xe7ba80];
   function rail(x,z,h,n){
     const w=.267*n;
     b(x,h,z,.052,.052,w,steel,m);
     for(const s of sides)b(x,h*.51,z+s*w*.5,.049,h,.041,steel,m);
     for(let i=0;i<n;i++){
       const t=z+(i-(n-1)/2)*.267,c=dye[i%5],l=kids?.61:.912;
       b(x,h-.095,t,.017,.176,.021,black,m);
       b(x,h-.168-l/2,t,.363,l,.105,c,'silk',.393);
       for(const a of sides)b(x+a*.183,h-.374,t-a*.076,.117,.431,.153,c,'silk',.393,a*.227);
       b(x-.171,h-.285,t+.069,.056,.045,.047,i%2?navy:porcelain)
     }
   }
   for(let i=-2;i<=2;i++){
     const z=i*1.721;
     if(town||pink||miki){
       for(const t of sides){
         b(6.119,1.421,z+t*.853,.769,2.845,.077,pink?0xe8c4bc:oak,wood);
         if(town)b(6.131,3.257,z+t*.434,.737,.101,1.237,oak,wood,0,0,t*.785)
       }
       b(6.167,.525,z,.812,.067,1.682,joinery);
       b(6.214,2.413,z,.809,.067,1.681,joinery);glow(5.886,2.365,z,.053,1.49)
     }
     rail(6.014,z,kids?1.817:2.29,5)
   }
   if(sport){
     for(const t of sides){
       for(let i=0;i<5;i++)for(let j=0;j<4;j++){
         const x=.941+i*1.093,y=.818+j*.536,z=t*4.358;
         b(x,y,z,.58,.047,.493,porcelain);glow(x,y-.031,z-t*.174,.532,.036);
         o(x,y+.081,z,.437,.097,.175,porcelain);
         o(x+.006,y+.142,z,.401,.133,.173,dye[(i+j)%5]);
         o(x+.098,y+.191,z,.187,.117,.151,dye[(i+j)%5]);
         for(let l=0;l<3;l++)b(x-.092+.043*l,y+.207,z,.016,.016,.115,porcelain)
       }
       const x=kids?2.193:3.515;
       counter(x,2.34*t,.91,2,.199,kids?red:steel);
       rail(x,2.34*t,kids?1.449:2.09,7)
     }
   }else if(plaid){
     p(3.636,.033,0,5.611,.01,6.49,0xd6a040);
     for(const s of sides){
       const z=s*1.741;
       r(3.22,.377,z,1.177,.706,1.162,0x42347e);
       r(3.71,.811,z,.295,.99,1.217,0x453777);
       for(let j=-4;j<=4;j++){
         b(3.194,.739,z+j*.114,1.022,.009,.024,0x9a487f);
         b(3.161+j*.103,.743,z,.019,.008,1.023,navy);
         b(2.626,.379,z+j*.114,.018,.496,.021,0x9a487f)
       }
       block(3.271,0,z,1.362,1.206,1.31)
     }
   }else if(miki){
     counter(2.92,2.37,1.998,1.998,.253,oak,oak,true);
     for(const t of sides){
       const z=2.37+.428*t;
       for(const a of sides)p(2.92,.529,z+.088*a,.092,.506,.091,porcelain);
       r(2.92,.944,z,.241,.551,.356,t===1?red:navy);
       o(2.92,1.423,z,.275,.352,.282,porcelain);
       for(const a of sides)p(2.92,.977,z+a*.201,.087,.472,.087,porcelain,'silk',0,0,a*.183)
     }
     counter(2.398,-2.392,1.616,2.116,1,oak);rail(2.23,-2.392,1.972,6)
   }else{
     counter(2.88,2.418,1.191,2.361,.82,porcelain,porcelain,pink);
     counter(4.841,-2.192,1.052,2.644,.816,porcelain);
     for(let i=-3;i<=3;i++){
       const z=2.418+i*.281,c=dye[(i+4)%5];
       r(2.805,.997,z,.161,.274,.223,c);
       for(let j=0;j<9;j++){
         const a=j*Math.PI/8;
         b(2.805,1.116+.091*Math.sin(a),z+.086*Math.cos(a),.029,.037,.021,c,'silk',0,0,a)
       }
     }
     if(pink)for(let j=0;j<6;j++)for(let i=0;i<7;i++){
       const a=i*tau/7;
       p(1.338+(j%2)*3.509+.132*Math.sin(a),.029,(j-2.5)*1.42+.132*Math.cos(a),.198,.009,.131,rose)
     }
   }
 }
 return true
}

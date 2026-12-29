// Evidence and unresolved sightlines in CLOTHIERS.md. Local x points inward.
// Rails are separate from folded stock, so garments occlude one another on turns.
const white=0xfffbef,pearl=0xe6d8bf,grain=0xbf8f61,oak=0x855335,walnut=0x472b24,
  bronze=0xac7c54,brass=0xd0ac69,steel=0xc7cbca,ink=0x16171c,blue=0x486687,
  denim=0x324761,navy=0x1c2e48,green=0x118965,red=0x9b2333,lemon=0xefe39a,
  smoke=0x8a8881,slate=0x496658,pink=0xecb3b3,lit='lit',metal='metal',
  stone='stone',wood='timber',sides=[-1,1],{sin,cos,PI}=Math;
const names=['BOSS Green','Polo Ralph Lauren','Dolce&Gabbana Junior','Rare'];
export function clothiers({name},kit){
 if(!names.includes(name))return false;
 const {b,p,o,r,shade,block,glow}=kit;
 function base(x,z,w,d,h){
   block(x,0,z,w,d,h);shade(x,.025,z,w+.6,d+.48)
 }
 function room(wall,floor,top,timber=false){
   b(3.42,.022,0,6.82,.012,9.68,floor,timber?wood:stone);
   if(timber)for(let i=-17;i<=17;i++)
     b(3.42,.029,i*.27,6.81,.002,.006,oak);
   b(3.42,4.5,0,6.79,.081,9.66,top);
   b(6.756,2.25,0,.111,4.49,9.61,wall,stone);
   for(const s of sides){
     b(3.43,2.25,s*4.78,6.81,4.49,.11,wall,stone);
     b(3.43,.091,s*4.69,6.81,.123,.072,wall,metal);
     for(let i=0;i<6;i++){
       p(.74+i*1.03,4.444,s*3.21,.135,.041,.135,ink,metal);
       p(.74+i*1.03,4.42,s*3.21,.101,.018,.101,white,lit)
     }
   }
 }
 // A front-facing polo, complete with short sleeves, placket and turn-down collar.
 function shirt(x,y,z,c,scale=1,tipped=false){
   const d=scale,edge=tipped?white:c;
   b(x,y,z,.111*d,.631*d,.434*d,c);
   for(const s of sides){
     b(x,y+.185*d,z+s*.248*d,.132*d,.255*d,.148*d,c,'silk',0,0,-s*.28);
     b(x,y+.072*d,z+s*.281*d,.136*d,.022*d,.152*d,edge,'silk',0,0,-s*.28);
     b(x-.067*d,y+.296*d,z+s*.065*d,.039*d,.077*d,.117*d,c,'silk',0,0,-s*.38);
     b(x-.089*d,y+.289*d,z+s*.11*d,.014*d,.084*d,.017*d,edge,'silk',0,0,-s*.38)
   }
   b(x-.061*d,y+.187*d,z,.017*d,.17*d,.037*d,c);
   for(let j=0;j<3;j++)o(x-.072*d,y+(.221-.055*j)*d,z,.011*d,.012*d,.012*d,edge)
 }
 function hang(x,y,z,c,scale=1,tip=false){
   p(x,y-.044*scale,z,.013,.112*scale,.013,steel,metal);
   b(x,y-.091*scale,z,.05,.032,.319*scale,grain,wood);
   shirt(x,y-.438*scale,z,c,scale,tip)
 }
 function form(x,y,z,c,leg,style='plain'){
   const child=style==='junior',k=child?.68:1;
   p(x,y+.021,z,.44,.042,.46,steel,metal);
   for(const s of sides){
     const Z=z+.099*s*k;
     o(x-.042*k,y+.102*k,Z,.278*k,.13*k,.134*k,white);
     p(x,y+.528*k,Z,.168*k,.771*k,.153*k,leg);
     o(x,y+.984*k,z+s*.282*k,.099*k,.512*k,.096*k,white,'silk',0,0,s*.053)
   }
   p(x,y+1.548*k,z,.107*k,.17*k,.114*k,white);
   o(x,y+1.73*k,z,.198*k,.269*k,.187*k,white);
   shirt(x,y+1.223*k,z,c,k,style==='sport');
   if(style==='check'){
     for(let i=-3;i<=3;i++){
       b(x-.058,y+1.205,z+i*.06,.005,.59,.021,pearl);
       b(x-.061,y+1.21+i*.078,z,.006,.023,.428,pearl)
     }
     for(const s of sides)b(x-.078,y+1.419,z+s*.06,.027,.201,.075,walnut,'silk',0,0,-s*.56)
   }
 }
 function stacks(x,y,z,c,n=4){
   for(let i=0;i<n;i++){
     const X=x+sin(i)*.014;
     b(X,y+.034+i*.063,z,.417,.061,.354,c);
     b(X-.205,y+.031+i*.063,z,.021,.023,.058,pearl)
   }
 }
 // Rails run parallel to the side wall. Clothes are held at the hook.
 function rail(s,x,y,w,n,tones,material,scale=1){
   const z=s*4.252;
   for(const t of sides)
     b(x+t*(w/2-.043),y,z+s*.207,.038,.042,.503,material,metal);
   b(x,y,z,w,.032,.037,material,metal);
   for(let i=0;i<n;i++){
     const X=x+((i+.5)/n-.5)*(w-.133),c=tones[i%tones.length];
     p(X,y-.065*scale,z,.012,.133*scale,.012,material,metal);
     b(X,y-.122*scale,z,.047,.041,.451*scale,grain,wood);
     b(X,y-.464*scale,z,.088,.677*scale,.425*scale,c);
     b(X,y-.358*scale,z-.197*scale,.104,.43*scale,.127*scale,c,'silk',0,0,.083);
     b(X,y-.228*scale,z,.106,.081*scale,.15*scale,c);
     b(X,y-.714*scale,z-.215*scale,.092,.073*scale,.012*scale,pearl)
   }
 }
 function shoe(x,y,z,c){
   o(x,y+.037,z,.302,.063,.139,white);
   o(x+.018,y+.087,z,.259,.124,.133,c);
   o(x+.079,y+.136,z,.137,.042,.094,ink);
   for(let i=0;i<3;i++)b(x-.047+i*.028,y+.142,z,.014,.014,.082,white)
 }
 function pendant(x,z){
   p(x,3.879,z,.021,1.131,.021,ink,metal);
   for(let i=0;i<6;i++)
     p(x,3.391-i*.066,z,.203+i*.093,.077,.203+i*.093,i%2?steel:smoke,metal);
   p(x,3.012,z,.623,.047,.623,white,lit)
 }
 function polo(){
   room(white,grain,white,true);
   for(const s of sides){
     const z=s*3.914;
     b(.153,1.768,z,.141,3.49,1.78,0x183b4b,wood);
     b(.155,3.391,z,.161,.042,1.73,brass,metal);
     base(.21,z,.168,1.78,3.49);
     // Built-in cabinetry, brass rail and fine-framed timber shelves.
     base(3.51,4.244*s,5.96,.91,2.96);
     b(3.51,.133,4.25*s,5.964,.199,.88,oak,wood);
     b(3.51,2.974,4.25*s,5.964,.161,.88,white,wood);
     glow(3.51,2.864,s*3.99,5.71,.065);
     for(const x of [.61,2.005,5.122,6.38])
       b(x,1.533,4.266*s,.11,2.833,.898,white,wood);
     for(const x of [1.306,5.751])for(let i=0;i<4;i++){
       b(x,.468+i*.604,4.262*s,1.148,.061,.819,white,wood);
       for(const q of sides)stacks(x+q*.248,.499+i*.604,4.228*s,[navy,pearl,denim,walnut][i],3)
     }
     rail(s,3.566,1.769,2.86,15,[navy,navy,white,denim,red,grain],brass);
     b(3.566,2.035,4.193*s,2.997,.071,.674,oak,wood);
     for(let j=0;j<5;j++)stacks(2.457+j*.54,2.072,4.221*s,[red,pearl,ink][j%3]);
     b(3.41,3.761,s*3.783,5.88,.063,.047,ink,metal);
     for(const x of [1.681,4.763])pendant(x,s*1.843);
     const x=s<0?2.16:2.815,Z=s*2.413;
     base(x,Z,1.513,1.834,1.28);
     for(const i of sides)for(const j of sides)b(x+.659*i,.464,Z+j*.819,.093,.888,.093,oak,wood);
     for(const h of [.183,.914]){
       b(x,h,Z,1.512,.081,1.814,oak,wood);
       for(let j=-1;j<=1;j++)stacks(x-.404,h+.041,Z+j*.48,[navy,white,red][j+1],h<.4?5:2)
     }
     const X=s>0?1.422:3.621;
     base(X,Z,.738,.857,1.898);
     form(X,.036,Z,s>0?ink:red,s>0?grain:ink,s>0?'check':'plain')
   }
   b(6.39,1.87,0,.489,3.677,6.53,walnut,wood);
   base(6.124,0,.985,6.611,3.421);
   for(let j=-2;j<=2;j++){
     const z=1.257*j;
     b(6.066,1.744,z,.203,3.238,1.168,oak,wood);
     glow(5.794,3.242,z,.256,1.073);
     hang(5.819,2.879,z,[denim,white,lemon,navy,red][j+2]);
     for(const y of [.413,1.083,1.82]){
       b(5.91,y,z,.56,.057,1.127,walnut,wood);
       for(const s of sides)stacks(5.921,y+.03,z+s*.238,s<0?navy:white)
     }
   }
 }
 function junior(){
   room(walnut,0x4b3832,pearl);
   b(3.68,.033,0,4.778,.009,5.899,pearl);
   // Three square stone-and-metal reveal windows, each showing a single piece.
   const zs=[1.968,2.874,3.78];
   base(.588,3.125,.89,3.151,3.494);
   b(.894,1.77,3.135,.104,3.49,3.154,ink);
   for(const [y,h] of [[.622,1.176],[2.831,1.287]])
     b(.238,y,3.135,.179,h,3.154,pearl,stone);
   for(const z of [1.614,2.422,3.327,4.458])
     b(.224,1.703,z,.178,.991,z>4?.558:.121,pearl,stone);
   for(const [i,z] of zs.entries()){
     for(const s of sides){
       b(.337,1.688,z+s*.391,.37,.923,.022,brass,metal);
       b(.337,1.693+s*.467,z,.37,.042,.804,brass,metal)
     }
     glow(.613,2.126,z,.37,.086);
     hang(.598,1.964,z,[navy,red,white][i],.72)
   }
   for(const s of sides){
     base(3.84,4.255*s,5.14,.876,3.226);
     b(3.84,.245,4.288*s,5.131,.422,.842,walnut,wood);
     for(const x of [1.422,3.853,6.315])b(x,1.861,s*3.895,.065,3.684,.074,brass,metal);
     for(const x of [2.634,5.066]){
       for(const y of [1.467,2.41]){
         rail(s,x,y,2.23,10,[red,navy,white,blue,pearl,pink],brass,.721);
         glow(x,y+.229,s*4.119,2.301,.081)
       }
     }
     base(2.568,s*2.47,1.678,2.056,1.568);
     b(2.568,.131,s*2.47,1.678,.196,2.056,walnut,wood);
     b(2.568,.241,s*2.47,1.681,.038,2.061,brass,metal);
     for(const t of sides){
       form(2.165,.263,s*2.47+t*.444,t<0?navy:white,t<0?blue:denim,'junior');
       shoe(1.902,.272,s*2.47+t*.836,red)
     }
     for(let i=-2;i<=2;i++)glow(3.481+i*1.223,4.416,s*1.768,.19,.172)
   }
   base(5.977,0,1.036,7.083,3.267);
   b(6.015,.411,0,1.041,.762,7.063,walnut,wood);
   for(let i=-3;i<=3;i++){
     const z=i*.944;
     b(6.52,2.01,z,.174,2.396,.91,ink);
     b(6.101,2.777,z,.04,.035,.934,brass,metal);
     hang(6.088,2.764,z,[white,navy,pink,red,white,blue,pearl][i+3],.73);
     b(6.08,1.54,z,.793,.045,.911,brass,metal);
     for(const s of sides)shoe(5.929,1.564,z+s*.178,s<0?navy:pearl);
     stacks(5.936,.796,z,i%2?navy:pink);
     glow(6.042,3.085,z,.151,.798)
   }
   p(3.51,3.938,0,.83,.354,.83,pearl,lit)
 }
 function rare(){
   room(0xf4ecdf,pearl,white);
   // Light along the toe-kick, cream panels and suspended bronze tubes.
   for(const s of sides){
     base(3.491,s*4.258,5.811,.872,2.622);
     b(3.491,.106,s*4.258,5.811,.145,.872,grain,wood);
     glow(3.491,.221,s*4.547,5.807,.129);
     for(let j=0;j<7;j++)
       b(.64+j*.941,2.108,s*4.697,.014,4.202,.042,smoke,metal);
     for(const x of [1.914,4.892]){
       rail(s,x,2.065,2.408,11,s>0?[white,blue,white,pearl]:[ink,white,ink,lemon],bronze);
       for(const t of sides)p(x+t*1.141,3.216,s*4.243,.023,2.309,.023,bronze,metal)
     }
     for(let i=0;i<8;i++)
       b(2.868,.036,s*(1.061+i*.31),3.811,.011,.127,slate,stone,s*.116);
     glow(3.23,4.286,s*4.574,6.422,.151)
   }
   // A sequence of bronze-framed glass trays around an S-curve.
   for(let i=0;i<17;i++){
     const x=.714+i*.231,z=-2.491+.527*sin(i*PI/8);
     const yaw=-Math.atan(.884*cos(i*PI/8)),w=.257/cos(yaw);
     base(x,z,.398,1.045,1.09);
     b(x,.442,z,w,.774,.753,bronze,metal,yaw);
     b(x,.839,z,w,.033,.763,pearl,'silk',yaw);
     b(x,.966,z,w,.197,.752,0xb7d9df,'glass',yaw);
     for(const t of sides)
       b(x+t*sin(yaw)*.376,1.076,z+t*cos(yaw)*.376,w,.024,.023,bronze,metal,yaw);
     if(i%4===1)shoe(x,.861,z,i===5?pink:white);
     if(i%4===3){
       r(x,.947,z,.215,.159,.243,ink);
       for(const t of sides)b(x,.935,z+t*.085,.22,.161,.015,brass,metal);
       o(x,1.009,z,.12,.049,.141,bronze,metal)
     }
   }
   // Two crimson lounge chairs with sloped backs, flanking a pedestal table.
   const redVelvet=0x7b1931;
   b(3.46,.056,2.469,2.99,.016,2.609,0xeeeadc);
   base(3.5,2.515,2.774,1.21,1.036);
   for(const s of sides){
     const x=3.496+s*.847,z=2.53;
     r(x,.335,z,.927,.422,.91,redVelvet);
     r(x,.591,z+.398,.988,.907,.207,redVelvet,'silk',0,0,.115);
     for(const t of sides){
       r(x+t*.444,.422,z,.156,.487,.917,redVelvet);
       for(const u of sides)b(x+t*.385,.132,z+u*.364,.079,.151,.082,walnut,wood)
     }
   }
   p(3.487,.371,2.436,.048,.621,.048,bronze,metal);
   p(3.487,.693,2.436,.54,.04,.54,white,stone);
   p(3.487,.093,2.436,.374,.057,.374,bronze,metal);
   b(6.467,2.051,-1.493,.254,3.853,5.323,0xccd5c8,stone);
   // Thin, irregular mineral bands broken up across the stone slabs.
   for(let i=0;i<13;i++){
     let z=-3.54+i*.321;
     for(let j=0;j<8;j++){
       const a=.332*sin(i*.64+j*.821)+.051*cos(i);
       const dz=.463*Math.tan(a);
       b(6.329,.398+j*.463,z+dz*.5,.009,.48/cos(a),.018+.035*Math.abs(sin(j+i)),j%3?0x82918a:slate,stone,0,0,a);
       z+=dz
     }
   }
   base(5.881,-1.432,1.015,5.347,1.36);
   b(5.881,.581,-1.432,1.012,1.102,5.333,white,stone);
   b(5.881,1.147,-1.432,1.027,.061,5.345,bronze,metal);
   glow(6.144,3.876,-1.432,.293,5.2);
   for(const s of sides){
     base(5.894,2.563+s*.597,.784,1.045,1.861);
     form(5.894,.036,2.563+s*.597,s>0?white:ink,s>0?denim:white)
   }
 }
 function sport(){
   room(white,0xd9d3c5,white);
   for(const s of sides){
     const z=s*2.522;
     b(3.482,4.288,z,6.364,.31,.152,ink,metal);
     glow(3.481,4.12,z,6.325,.099);
     base(3.321,s*4.263,6.288,.805,3.442);
     b(3.396,.134,4.268*s,6.238,.206,.875,ink,metal);
     b(3.396,3.399,4.268*s,6.238,.103,.875,ink,metal);
     glow(3.396,3.332,4.113*s,6.172,.164);
     for(let i=0;i<4;i++)b(.257+i*2.064,1.75,3.872*s,.036,3.314,.067,ink,metal);
     for(let i=0;i<3;i++){
       const x=1.286+i*2.064;
       rail(s,x,1.905,1.868,9,[green,ink,white,navy,white],steel);
       for(const h of [.662,2.209]){
         b(x,h,4.219*s,1.987,.058,.677,smoke,metal);
         if(h>2)for(const j of [-1,0,1])stacks(x+j*.513,h+.03,s*4.146,i===1?green:navy,4);
         else for(let j=-1;j<=1;j++)shoe(x+.518*j,h+.03,4.191*s,j===1?white:ink)
       }
     }
     const X=s<0?2.09:3.673;
     base(X,z,1.816,1.604,1.293);
     for(const h of [.138,.913]){
       b(X,h,z,1.793,.061,1.59,ink,metal);
       for(const t of sides)for(const u of sides)
         stacks(X+.437*t,h+.032,z+.38*u,t===u?green:u>0?ink:white)
     }
     for(const t of sides)for(const u of sides)
       p(X+t*.832,.478,z+u*.728,.039,.899,.039,steel,metal);
     const x=s<0?3.988:1.658;
     base(x,z,1.106,1.546,2.104);
     b(x,.111,z,1.102,.168,1.543,ink,metal);
     for(const t of sides)form(x,.196,z+t*.373,t===s?green:white,t===s?navy:ink,'sport')
   }
   base(6.081,0,1.044,7.332,3.618);
   for(let j=-2;j<=2;j++){
     const z=j*1.426;
     b(6.493,1.961,z,.299,3.787,1.406,j===0?ink:0xe1e3df);
     b(6.104,2.79,z,.042,.031,1.312,ink,metal);
     hang(6.104,2.777,z,[ink,navy,green,white,green][j+2],1.18,true);
     for(const h of [.336,1.082]){
       b(6.012,h,z,.742,.053,1.326,ink,metal);
       for(const t of sides)stacks(5.998,h+.027,z+t*.285,t===1?green:white,5)
     }
     glow(6.068,3.41,z,.343,1.237)
   }
 }
 if(name==='BOSS Green')sport();
 if(name==='Polo Ralph Lauren')polo();
 if(name==='Dolce&Gabbana Junior')junior();
 if(name==='Rare')rare();
 return true
}

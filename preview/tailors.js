// Compact branch studies. See TAILORS.md for the evidence behind the choices.
// Rails, tailoring, display tables and ceiling fittings are assembled in metres.
const ivory=0xfff7e7,white=0xfafafa,stone=0xd9cdbe,taupe=0xb6a397,grey=0x686465,
   black=0x19191b,oak=0xc59768,wood=0x76462d,espresso=0x482728,bronze=0x8c704d,
   brass=0xd4ad60,silver=0xcad1d2,denim=0x6088b2,navy=0x1a2940,blue=0x175fad,
   red=0xbd1627,pink=0xe39eae,orange=0xd76b25,yellow=0xeaca49,mint=0xa1e8ce,
   green=0x6f894a,plum=0x662c42,steel='metal',lit='lit',timber='timber';
const colour=[blue,mint,orange,yellow,red,pink],beige=[ivory,stone,oak,white,taupe],
      mono=[black,white,grey,black,navy],pastel=[denim,white,pink,ivory,mint],
      classic=[plum,espresso,navy,stone,grey],sides=[-1,1],{sin,cos,PI}=Math;
export function tailors({name},kit){
 const {b,o,p,r,block,glow,shade}=kit;
 let child=false,trim=silver;
 function shell(floor,back,walls,metal,top=white,grain=false){
   trim=metal;
   b(3.41,.025,0,6.79,.01,9.58,floor,grain?timber:'stone');
   if(grain)for(let i=0;i<35;i++)b(3.388,.031,(i-17)*.27,6.562,.002,.011,wood);
   b(6.686,2.263,0,.084,4.429,9.536,back);
   b(3.411,4.503,0,6.744,.05,9.533,top);
   for(const s of sides){
     b(3.403,2.239,4.763*s,6.744,4.433,.094,walls);
     b(3.362,.117,4.667*s,6.619,.185,.069,trim,steel);
     shade(3.385,.009,4.635*s,6.635,.84)
   }
   shade(6.424,.006,0,.968,9.302)
 }
 function track(n=3,housing=black,linear=false){
   for(let i=0;i<n;i++){
     const z=(i/(n-1)-.5)*7.18;
     b(3.429,4.392,z,6.117,.071,.071,housing,steel);
     if(linear)glow(3.43,4.338,z,6.058,.044);
     else for(let j=0;j<6;j++){
       p(.74+j*1.034,4.308,z,.151,.19,.146,housing,steel,0,.187);
       p(.762+j*1.034,4.202,z,.126,.023,.122,white,lit,0,.187)
     }
   }
 }
 function cove(c=ivory){
   for(const t of sides){
     b(3.359,4.388,t*4.002,5.842,.067,.097,c,lit);
     b(3.359+t*2.861,4.388,0,.101,.067,7.971,c,lit)
   }
 }
 function ring(x,z,y,d,c=ivory,pendants=false){
   for(let i=0;i<32;i++){
     const a=i*PI/16,X=x+d*cos(a),Z=z+d*sin(a);
     b(X,y,Z,.063,.087,d*.204,pendants?trim:c,pendants?steel:lit,-a);
     if(pendants&&i%4===0){
       p(X,y+.228,Z,.175,.429,.173,c,lit);
       if(i%8===0)p(X,(4.461+y)/2,Z,.017,4.46-y,.017,trim,steel)
     }
   }
 }
 function footprint(x,z,w,d,h){
   block(x,0,z,w,d,h);
   shade(x,.024,z,w+.48,d+.552)
 }
 function plinth(x,z,w,d,h,c,material='stone'){
   b(x,(h+.036)/2,z,w,h-.036,d,c,material);
   footprint(x,z,w,d,h+.48)
 }
 function folded(x,y,z,c,count=3){
   for(let i=0;i<count;i++){
     b(x,y+.034+i*.059,z,.371,.054,.427,c);
     b(x-.184,y+.034+i*.059,z,.016,.017,.055,ivory)
   }
 }
 function table(x,z,w,d,c,cloth,h=.821){
   const n=Math.floor(w/.53),m=Math.floor(d/.531);
   for(const s of sides)for(const t of sides)
     b(x+s*(w/2-.085),h/2,z+t*(d/2-.085),.074,h-.047,.073,trim,steel);
   b(x,h-.046,z,w,.091,d,c,timber);
   b(x,.223,z,w-.162,.041,d-.162,c,timber);
   footprint(x,z,w,d,h+.34);
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     const a=x+(i+.5-n/2)*w/n,l=z+(j+.5-m/2)*d/m;
     folded(a,h,l,cloth[(i+j)%cloth.length],(i+j)%3+2)
   }
 }
 function lounge(x,z,d,c){
   r(x,.312,z,1.034,.521,d,c);
   r(x+.382,.732,z,.253,.631,d,c);
   for(const t of sides)r(x,.651,z+t*(d/2-.101),.961,.244,.205,c);
   footprint(x,z,1.086,d,1.151)
 }
 // Local transverse rail direction follows the back or side wall.
 function rail(x,z,width,cloth,side=false,n=10,h=child?1.547:2.152,pleats=false){
   const s=child?.681:1;
   function place(a,Y,t,w,H,d,c,style,yaw=0,roll=0){
     if(side)b(x+t,Y,z-a,w,H,d,c,style,yaw+PI/2,roll);
     else b(x+a,Y,z+t,w,H,d,c,style,yaw,roll)
   }
   for(const t of sides){
     place(0,h/2,t*width/2,.039,h,.039,trim,steel);
     place(0,.069,t*width/2,.431,.049,.074,trim,steel)
   }
   place(0,h,0,.034,.031,width,trim,steel);
   for(let i=0;i<n;i++){
     const t=(i+.5-n*.5)*width*.917/n,c=cloth[Math.floor(i*cloth.length/n)],l=s*(.728+.114*(i%4)),a=-.17;
     place(0,h-.063,t,.018,.129,.018,trim,steel);
     place(0,h-.141,t,.459*s,.048,.039,oak,timber,a);
     place(0,h-.173-l*.5,t,.389*s,l,.096,c,undefined,a);
     for(const j of sides)place(j*.229*s,h-.173-l*.304,t+j*.041,.116*s,l*.633,.089,c,undefined,a,j*.131);
     if(pleats)for(let k=0;k<4;k++)place((k-1.5)*.079,h-.176-l*.5,t-.061+(k-1.5)*.014,.021,l,.022,c);
     else place(0,h-.194,t,.112*s,.037,.119,ivory)
   }
   footprint(x,z,side?width:.679,side?.679:width,h+.079)
 }
 function figure(x,z,jacket,trouser,y=.043,skin=ivory,dress=false){
   const s=child?.68:1;
   function part(f,u,v,t,w,h,d,c,roll=0,tilt=0){f(x+u*s,y+v*s,z+t*s,w*s,h*s,d*s,c,undefined,0,roll,tilt)}
   for(const i of sides){
     part(o,-.057+i*.041,.057,.114*i,.267,.113,.12,black);
     part(p,.038*i,.476,.109*i,.148,.834,.159,trouser,.063*i);
     part(p,0,1.246,.239*i,.122,.503,.133,jacket,.024,.121*i);
     part(p,-.065,.93,.261*i,.087,.242,.101,dress?skin:jacket,-.281);
     part(o,-.098,.773,.268*i,.081,.162,.078,skin);
     part(b,-.158,1.37,.065*i,.024,.316,.048,trouser,0,-i*.384)
   }
   part(p,0,1.116,0,.298,.538,.377,jacket);
   part(o,0,1.399,0,.309,.298,.517,jacket);
   if(dress)for(let k=0;k<6;k++)part(p,0,1.012-k*.079,0,.314+k*.03,.086,.408+k*.04,jacket);
   part(p,0,1.584,0,.096,.162,.094,skin);
   part(o,-.012,1.751,0,.211,.261,.177,skin);
   part(o,-.046,1.689,0,.148,.161,.154,skin);
   for(let i=0;i<4;i++)part(o,-.151,1.077+.067*i,0,.022,.022,.021,trim);
   footprint(x,z,.516*s,.69*s,y+s*1.948)
 }
 function rear(cloth,c,kind='knit',n=3,count=8){
   for(let i=0;i<n;i++){
     const h=.529+i*.736;
     b(6.199,h,0,.69,.043,7.943,c);
     glow(6.008,h-.041,0,.034,7.856);
     for(let j=0;j<count;j++){
       const Z=(j+.5-count*.5)*7.943/count,col=cloth[(i+j)%cloth.length];
       if(kind==='bag'){
         b(6.19,h+.162,Z,.193,.279,.422,col);
         b(6.099,h+.222,Z,.032,.117,.393,col);
         b(6.068,h+.167,Z,.022,.042,.045,brass,steel);
         for(const t of sides)b(6.191,h+.352,Z+t*.092,.022,.122,.022,col);
         b(6.191,h+.417,Z,.024,.019,.21,col)
       }else if(kind==='shoe'){
         o(6.19,h+.049,Z,.151,.064,.37,black);
         o(6.19,h+.112,Z,.149,.107,.37,col);
         o(6.19,h+.152,Z+.103,.142,.138,.161,col);
         o(6.19,h+.218,Z+.103,.081,.023,.119,black)
       }else folded(6.213,h+.028,Z,col,j%2+3)
     }
   }
   footprint(6.203,0,.691,7.952,n*.736+.674)
 }
 function pair(cloth,n=14){for(const t of sides)rail(3.08,4.088*t,5.269,cloth,true,n)}
 function panels(c,n,w=.049){
   for(let i=0;i<n;i++)b(6.566,2.183,(i+.5-n/2)*9.23/n,.094,4.298,w,c,timber)
 }
 function rug(x,z,w,d,c){b(x,.041,z,w,.012,d,c)}
 function vignette(x,z,colors){
   const d=child?1.461:1.768;
   plinth(x,z,1.111,d,.173,white);
   for(const t of sides)figure(x+t*.172,z+t*d*.24,colors[t>0?0:1],colors[2],.178)
 }
 switch(name){
 case 'Aimer':
   shell(ivory,espresso,wood,brass,ivory);
   cove();track(2,brass);
   for(const t of sides){
     for(let j=0;j<3;j++){
       b(1.253+j*1.856,1.688,t*4.591,1.662,3.17,.11,ivory);
       rail(1.253+j*1.856,t*4.116,1.511,j%2?[pink,red,plum]:pastel,true,7)
     }
   }
   rear(pastel,brass);
   figure(.822,3.287,red,black,.061,ivory,true);
   table(2.952,-2.221,2.278,1.31,white,pastel);
   break;
 case 'Aimer Kids':
   child=true;shell(white,0xdbc6b9,ivory,stone);cove();track(3,white);
   panels(taupe,47,.023);
   rail(3.176,-4.128,5.384,pastel,true,23);
   for(let i=0;i<2;i++)rail(5.762,-2.273+i*4.562,3.96,pastel,false,16);
   r(3.417,.317,-2.261,2.077,.574,1.226,white);
   footprint(3.417,-2.261,2.077,1.226,.85);
   for(let i=0;i<3;i++)folded(2.85+i*.521,.607,-2.261,pastel[i]);
   vignette(1.141,2.81,[pink,ivory,stone]);
   break;
 case 'Aimer Men':
   shell(0xd8d7d2,grey,white,silver);track(4,white,true);
   pair(mono);rear(mono,white,'knit',4,11);
   vignette(1.119,-2.714,[white,grey,black]);
   table(3.251,2.298,1.798,1.401,stone,mono);
   break;
 case 'Balmain':
   shell(white,ivory,white,black);track(4,white);
   rear(mono,black,'bag');
   rail(3.605,4.098,4.497,mono,true);
   plinth(1.064,-2.935,1.447,3.16,.164,white);
   // The window photograph shows three stacked burnished forms.
   for(let i=0;i<3;i++)o(1.113,.695+.864*i,-3.836,1.016-i*.154,1.119-i*.188,1.269-i*.178,bronze,steel);
   for(let i=0;i<3;i++)figure(1.047,-2.914+i*.574,i===1?white:black,black,.169,white,i===1);
   table(4.12,-2.223,1.861,1.318,white,mono);
   break;
 case 'Berluti':
   shell(0xbda78e,espresso,espresso,bronze,0xdfcdb6);
   track(3,brass);cove();
   rear([espresso,wood,black,plum],oak,'shoe',4,10);
   for(const t of sides){
     rail(3.881,4.136*t,3.112,classic,true,9);
     for(let i=0;i<4;i++)b(2.381+i*1.039,1.624,t*4.537,.061,3.213,.291,oak,timber)
   }
   lounge(4.162,-2.377,1.224,wood);
   vignette(.974,3.24,[plum,grey,plum]);
   p(2.328,.44,-1.985,.267,.811,.267,bronze,steel);
   p(2.328,.85,-1.985,1.36,.079,1.36,stone);
   footprint(2.328,-1.985,1.36,1.36,1.27);folded(2.328,.892,-1.985,plum);
   break;
 case 'Bimba Y Lola':
   shell(0xbabfc0,0xbe4d2a,white,silver);track(3,white);
   rear(colour,white,'bag',4);
   rail(3.08,4.128,5.278,mono,true,19);
   for(let i=0;i<13;i++)b(.681+i*.351,1.721,-4.531,.044,3.265,.079,silver,steel);
   rail(3.216,-4.161,5.094,[pink,white,orange],true,18);
   table(2.363,-2.032,1.977,1.166,white,colour);
   break;
 case 'BOSS':
   shell(stone,black,grey,black,grey);track(4,black);cove();
   rear([white,black,grey,red],black,'shoe',3);pair(mono);
   for(const t of sides){
     plinth(2.323,t*2.519,2.937,1.251,.819,white);
     figure(1.791,t*2.519,black,black,.824,black);
     folded(2.956,.824,t*2.519,t>0?red:grey,4)
   }
   break;
 case 'Brunello Cucinelli':
   shell(0xdcbea0,ivory,stone,bronze,ivory,true);track(4,white);
   rug(3.239,0,3.288,5.879,white);
   rear(beige,ivory);pair(beige);
   lounge(3.474,2.145,1.624,stone);lounge(3.962,-2.287,2.129,taupe);
   table(1.33,-2.371,1.364,1.082,oak,beige,.644);
   figure(.857,3.282,denim,ivory);
   break;
 case 'CH Carolina Herrera':
   shell(ivory,white,stone,black);track(3,black);
   for(const t of sides){
     for(let i=0;i<5;i++)b(.509,1.947,t*(2.147+i*.472),.141,3.873,.044,black,steel);
     b(.512,3.87,t*3.097,.311,.181,2.171,black);
     vignette(1.062,t*3.076,[red,black,ivory])
   }
   rail(3.71,4.048,4.011,[red,black,white],true,15);
   rear([red,black,white],black,'bag');
   break;
 case 'Club21':
   shell(stone,grey,ivory,black,black);track(4);
   pair(colour);rear(mono,black);
   for(const t of sides){
     b(.441,3.592,t*3.106,.196,.281,2.96,black);
     for(let j=0;j<3;j++)b(.422+.049*j,1.823,t*(2.731+.273*j),.047,3.339,.082,[blue,orange,pink][j],undefined,0,0,t*(j%2?.673:-.671));
     figure(1.17,3.016*t,t>0?blue:orange,black)
   }
   break;
 case 'Club21 x PLAY Comme des Garçons':
   shell(white,white,white,black);track(4,white);
   for(let i=0;i<10;i++)for(let j=0;j<6;j++)o(6.532,.54+j*.682,(i-4.5)*.866+(j%2)*.287,.022,.327,.327,black);
   rail(6.052,0,7.755,[white,black,grey],false,23);
   for(const t of sides){
     table(2.748,2.257*t,2.945,1.286,white,mono);
     rail(3.368,4.161*t,5.674,mono,true,17)
   }
   break;
 case 'Dolce&Gabbana':
   shell(ivory,oak,bronze,brass);track(3,brass);cove();
   for(const t of sides){
     for(let i=0;i<16;i++)for(const u of sides)
       b(.717+.344*i,1.928,t*4.566,.041,3.633,.044,brass,steel,0,.192*u);
     rail(3.492,t*4.032,5.247,[pink,white,black,plum],true,19);
     plinth(2.808,t*2.046,2.549,1.317,.742,espresso);
     b(2.808,.973,t*2.046,2.533,.433,1.308,brass,'glass');
     for(let j=0;j<4;j++)folded(1.93+j*.537,.749,t*2.046,pastel[j],1)
   }
   rear(beige,brass,'bag',4);break;
 case 'Emporio Armani Junior':
   child=true;shell(white,white,white,white);cove(mint);track(3,white);
   for(let i=0;i<8;i++)for(let j=0;j<9;j++){
     const x=.712+.739*i,z=(j-4)*.87+.426*(i%2);
     if(Math.abs(z)<3.74)for(let k=0;k<3;k++)b(x,.037+k*.0007,z,.496,.008,.857,[navy,blue,mint,denim,green][(i+2*j)%5],undefined,k*PI/3)
   }
   pair(pastel,22);rear(pastel,white,'knit',3);
   vignette(1.241,2.752,[denim,mint,white]);table(3.181,-2.227,2.419,1.328,white,pastel,.621);break;
 case 'Giorgio Armani':
   shell(0x473230,0xffe7a9,ivory,black,espresso);
   track(3,black);panels(black,13,.021);
   rear(mono,black,'bag',4);
   rail(3.184,-4.121,5.279,mono,true,14);
   for(const t of sides){
     p(3.048,.367,t*2.641,1.854,.681,1.854,espresso);
     p(3.048,.729,t*2.641,1.864,.038,1.864,ivory);
     footprint(3.048,t*2.641,1.854,1.854,1.273);
     folded(3.048,.753,t*2.641,black,4)
   }
   figure(1.021,3.192,grey,black,.074,black);break;
 case 'Givenchy':
   shell(ivory,white,white,black);cove();track(3,white);
   for(const t of sides){
     for(let i=0;i<8;i++)b(.944+i*.703,2.239,t*4.698,.019,4.199,.051,taupe,undefined,0,.339*sin(i));
     b(3.177,.769,t*4.504,5.412,.227,.426,silver,steel);
     rail(3.177,t*4.05,5.364,mono,true,12,2.603);
     p(1.554,.384,t*2.683,.716,.707,.716,t<0?brass:white,steel);
     footprint(1.554,t*2.683,.716,.716,.916)
   }
   plinth(4.983,0,1.646,3.317,3.347,black);
   b(4.983,3.374,0,1.58,.052,3.218,white,lit);break;
 case 'Homme Plissé Issey Miyake':
   shell(white,white,white,silver);track(5,white,true);
   rail(6.058,0,8.529,colour,false,28,2.17,true);
   for(const t of sides){
     rail(3.141,t*4.078,5.147,t>0?mono:colour,true,18,2.002,true);
     figure(1.009,t*2.738,t>0?navy:yellow,t>0?grey:green)
   }
   break;
 case 'Kenzo':
   shell(stone,red,white,black,black);track(4);panels(plum,60,.035);
   rail(5.886,.127,7.019,[white,red,black,blue],false,22);pair(mono);
   plinth(3.682,-2.248,1.218,1.477,1.12,red);folded(3.682,1.121,-2.248,denim);
   plinth(2.882,2.761,.366,1.691,2.712,red);
   for(let j=0;j<4;j++){
     b(2.521,.501+j*.494,2.761,.481,.058,1.648,red);
     folded(2.502,.532+j*.494,2.761,colour[j])
   }
   vignette(1.095,2.892,[blue,white,denim]);break;
 case 'Loro Piana':
   shell(stone,oak,ivory,espresso,ivory);track(3,bronze);
   panels(wood,24,.068);pair(beige,12);
   for(const t of sides){
     lounge(3.43,t*2.217,1.711,ivory);
     for(let i=0;i<9;i++)b(.704+.529*i,2.207,t*4.597,.27,4.213,.126,oak,timber)
   }
   rear([stone,white,red,taupe],ivory);break;
 case 'Maje':
   shell(0xcca87f,oak,ivory,brass,ivory,true);track(4,brass);
   pair([denim,white,pink,blue]);rear(pastel,oak);
   for(const t of sides){
     plinth(.97,t*2.583,.924,2.149,.136,ivory);
     for(let j=0;j<3;j++)figure(.966,t*(1.842+j*.717),pastel[j+(t>0?1:0)],j===2?denim:white,.141,ivory,j!==2)
   }
   break;
 case 'May Tailor & Laundry':
   shell(stone,grey,white,espresso);
   ring(3.241,0,4.301,1.739);track(2,white);
   plinth(4.551,.129,1.237,6.362,1.176,espresso,timber);
   b(4.539,1.189,.129,1.323,.089,6.478,wood,timber);
   for(let j=0;j<3;j++)folded(4.543,1.236,1.413+j*.524,stone,2);
   for(const t of sides){
     rail(5.933,2.168*t,3.394,mono,false,14);
     plinth(.932,t*3.92,.173,1.241,3.288,wood,timber);
     for(let j=0;j<8;j++)b(.837,.247+j*.368,t*3.92,.029,.336,1.111,silver)
   }
   p(4.461,1.494,-1.669,.46,.53,.46,grey);
   for(let j=0;j<23;j++){
     const a=j*2.399;
     p(4.46+.13*cos(a),1.987,-1.669+.13*sin(a),.022,.72,.022,green);
     o(4.46+.16*cos(a),2.218+.173*cos(a*7),-1.669+.16*sin(a),.143,.197,.144,colour[j%6])
   }
   break;
 case 'Moodytiger':
   child=true;shell(ivory,oak,ivory,oak,white,true);ring(3.351,0,4.393,2.587);track(2,white);
   rear(colour,ivory,'knit',3,10);
   for(const t of sides){
     rail(3.216,t*4.028,5.691,colour,true,21);
     rail(3.713,t*2.349,2.752,pastel,true,11,1.292);
     figure(.851,t*2.496,t>0?pink:yellow,denim)
   }break;
 case 'Pleats Please Issey Miyake':
   shell(0xdcdad7,white,white,black);track(3,black,true);
   for(const t of sides){
     for(let i=0;i<2;i++)rail(1.679+i*2.776,t*3.903,2.428,i===1?colour:mono,true,9,1.983,true);
     rail(5.871,t*2.274,3.635,mono,false,11,2.13,true)
   }
   figure(1.293,2.325,yellow,black,.082,white,true);break;
 case 'Ralph Lauren':
   shell(oak,espresso,wood,black,oak,true);
   for(let i=0;i<32;i++)b(3.377,4.457,(i-15.5)*.286,6.621,.064,.027,wood,timber);
   track(4);panels(oak,9,.092);
   rear(classic,wood,'knit',4,11);pair(classic,12);
   rug(3.254,0,4.33,6.151,plum);b(3.254,.049,.001,3.921,.006,5.733,taupe);
   for(const t of sides){
     lounge(3.459,t*2.164,1.397,espresso);
     table(1.463,t*2.551,1.473,1.139,wood,classic,.632)
   }break;
 case 'Ralph Lauren Children':
   child=true;shell(0xd3b187,wood,ivory,espresso,ivory,true);track(3,bronze);
   panels(oak,10,.059);rear([navy,white,red],oak);pair(pastel,22);
   vignette(1.058,-2.839,[navy,white,red]);
   table(3.303,2.061,2.61,1.223,wood,pastel,.667);
   for(const s of sides){
     b(.931,2.922,s*2.638,1.016,.152,3.464,wood,timber);
     for(const t of sides)b(.931,1.452,s*2.638+t*1.554,.131,2.844,.122,wood,timber)
   }break;
 case 'Sandro':
   shell(0xd5b692,stone,ivory,black,ivory,true);track(3,black);
   rail(6.059,0,7.131,beige,false,27);
   rail(3.063,-4.043,5.398,beige,true,19);
   table(3.427,2.147,2.361,1.24,oak,mono);
   vignette(1.094,-2.601,[black,stone,oak]);break;
 case 'Shanghai Tang':
   shell(wood,black,espresso,brass,0xf6d8af,true);
   track(3,brass);rear(colour,black,'knit',4,11);
   for(const t of sides){
     rail(3.07,t*4.031,5.479,colour,true,21);
     table(2.92,t*2.436,2.713,1.621,black,colour);
     o(3.208,3.13,t*2.436,.913,1.162,.913,ivory,lit);
     p(3.208,4.051,t*2.436,.033,.858,.033,black);
     for(let j=0;j<6;j++)b(2.918,.684,t*2.436+(j-2.5)*.21,2.645,.027,.011,brass)
   }break;
 case 'Stefano Ricci':
   shell(taupe,espresso,stone,black,espresso);track(3,bronze);
   for(const t of sides){
     plinth(1.116,t*2.964,1.511,2.919,.353,stone);
     figure(1.088,t*2.964,t>0?navy:ivory,black,.355);
     b(1.141,3.292,t*2.963,1.628,.196,3.151,black);
     for(const s of sides)b(.552,1.791,t*2.963+s*1.457,.12,2.933,.127,black);
     rail(4.138,t*4.078,3.056,classic,true,9)
   }
   rear(classic,wood);break;
 case 'Stone Island':
   shell(ivory,white,ivory,black);track(2,black,true);
   for(const t of sides){
     rail(3.252,t*4.136,5.813,[navy,grey,taupe,green,yellow],true,23);
     for(let i=0;i<10;i++)b(.882+i*.524,3.273,t*4.129,.049,2.317,.048,black,steel,0,(i%2?1:-1)*.23)
   }
   rail(5.942,0,4.139,[orange,yellow,green],false,14);
   figure(1.264,2.783,yellow,navy);break;
 case 'Thom Browne':
   shell(ivory,taupe,stone,silver);track(4,white);
   for(const t of sides){
     plinth(3.22,t*4.081,5.688,.934,.123,black);
     for(let j=0;j<3;j++)rail(1.353+j*1.879,t*4.081,1.743,mono,true,8,2.135);
     for(let j=0;j<7;j++)b(.682+j*.901,2.121,t*4.656,.017,4.178,.054,grey,undefined,0,.178*sin(j))
   }
   rear(mono,silver);break;
 case 'Tory Burch':
   shell(0xe4cfaf,oak,0xd6b18a,brass,ivory);track(2,brass);
   ring(3.419,0,3.369,1.119,ivory,true);
   rug(3.497,0,5.727,6.932,0x95a94e);
   rear(beige,oak,'bag',4);
   for(const t of sides){
     for(let i=0;i<14;i++)for(let j=0;j<8;j++)o(.435+i*.445,.389+j*.501,t*4.681,.137,.182,.023,bronze);
     lounge(3.497,t*2.076,1.854,0xd2a549);
     rail(3.883,t*4.065,3.867,pastel,true,11)
   }
   vignette(.87,-3.126,[white,denim,navy]);break;
 default:return false
 }
 return true
}

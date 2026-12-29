// B2 kiosk studies. The arcade supplies an outer shell and a sign.
// All counters are free-standing. Dimensions and display groupings are estimates.
const white=0xfffcf6,warm=0xffedc6,black=0x171617,gold=0xcba15e,steel=0xb2b1ae,
      metal='metal',glass='glass',lit='lit',wood='timber',stone='stone',both=[-1,1];
const fit=new Map([['AHKAH',jewellery],['Ray-Ban',eyewear],['Crocs',footwear],['ActionCity Plus',collectables]]);

export function islands(item,kit){
 const build=fit.get(item.name);
 if(!build)return false;
 const {b,p,block,shade}=kit;
 const footprint=(x,z,w,d,h)=>{
   block(x,0,z,w,d,h);
   shade(x,.032,z,w+.73,d+.73)
 };
 const spot=(x,z,y=4.48)=>{
   p(x,y,z,.134,.063,.134,black,metal);
   p(x,y-.036,z,.106,.019,.106,white,lit)
 };
 // Keep the circulation behind the counters visible from both ends.
 b(3.45,.023,0,6.875,.009,9.83,0xe8dccc,stone);
 b(3.45,4.56,0,6.87,.039,9.82,0xf9f5ed);
 for(const z of [-3,0,3])for(const x of [1.46,4.93])spot(x,z);
 build({...kit,footprint,spot});
 return true
}

function jewellery({b,p,o,r,footprint}){
 const cream=0xf5ede1,silk=0xeae1d4;
 // Lariat and a shorter draped chain. Local +z runs across each bust.
 function bust(x,y,z,drop){
   r(x,y+.014,z,.159,.028,.215,cream);
   o(x,y+.115,z,.12,.215,.196,cream);
   p(x,y+.201,z,.098,.09,.119,cream);
   for(const side of both){
     for(const [length,span] of [[.064,.048],[.103,.06]]){
       for(let i=0;i<5;i++){
         const a=i/5,c=(i+1)/5;
         const dy=length*(c*c-a*a),dz=side*span/5;
         b(x-.061,y+.196-length*(a*a+c*c)*.5,z+side*span*(1-(a+c)*.5),
           .003,.003,Math.hypot(dy,dz)+.001,gold,metal,0,0,Math.atan(dy/dz))
       }
     }
   }
   // Open lariat slide and a fine line of reflecting stones below it.
   for(let i=0;i<10;i++){
     const a=i*Math.PI/5;
     b(x-.066,y+.091+.009*Math.cos(a),z+.009*Math.sin(a),.003,.003,.006,gold,metal,0,0,a)
   }
   b(x-.063,y+.082-drop/2,z,.003,drop,.003,gold,metal);
   for(let k=1;k<=4;k++)o(x-.067,y+.082-drop*k/4,z,.004,.006,.004,white)
   for(const yy of [y+.132,y+.082-drop]){
     o(x-.063,yy,z,.013,.015,.013,gold,metal);
     o(x-.069,yy,z,.009,.011,.009,white)
   }
 }
 // Diamond face on the forward half of a narrow, open gold band.
 function tina(x,y,z){
   for(let i=0;i<14;i++){
     const a=i*Math.PI/7,px=x-.019*Math.cos(a),pz=z+.019*Math.sin(a);
     b(px,y+.005,pz,.003,.009,.0089,gold,metal,a);
     if(Math.cos(a)>0)o(px-.002,y+.007,pz,.0035,.005,.005,white,metal)
   }
 }
 // A single asymmetric threader on a velvet paddle. The right tail
 // ends in a smooth post, the left in a line of small, faceted stones.
 function earring(x,z){
   b(x,1.039,z,.042,.031,.105,gold,metal);
   r(x,1.117,z,.019,.158,.091,0x302936);
   b(x-.011,1.16,z,.003,.002,.025,steel,metal);
   for(const t of both){
     const l=t===1?.081:.044;
     b(x-.012,1.16-l*.5,z+.012*t,.002,l,.002,steel,metal)
   }
   b(x-.012,1.066,z+.012,.003,.026,.003,steel,metal);
   for(let i=0;i<9;i++){
     o(x-.014,1.113-i*.005,z-.012,.005,.006,.006,white,metal)
   }
 }
 function casework(x,z,w,d,h,open){
   footprint(x,z,w,d,h+.4);
   b(x,.078,z,w,.093,d,gold,metal);
   if(!open)b(x,(h+.081)*.5,z,w-.026,h-.116,d-.013,cream,stone);
   for(const s of both)for(const t of both)
     b(x+s*(w/2-.018),h/2+.196,z+t*(d/2-.016),.016,h+.322,.016,gold,metal);
   b(x,h-.046,z,w,.091,d,gold,metal);
   b(x,h,z,w-.032,.015,d-.026,silk);
   for(const s of both){
     b(x+s*(w/2-.022),h+.185,z,.008,.363,d-.018,0xd8edec,glass);
     b(x+s*(w/2-.028),h+.353,z,.018,.013,d-.045,warm,lit);
     b(x,h+.185,z+s*(d/2-.012),w-.026,.363,.008,0xd8edec,glass)
   }
   b(x,h+.372,z,w,.009,d,0xcbf1f0,glass)
 }
 p(3.39,.03,0,5.9,.005,7.41,0xb9afa2);
 for(const s of both){
   // A shallow arc assembled from short tangent panels around each island.
   const cx=2.55,cz=s*2.49;
   footprint(cx,cz,2.62,1.55,1.265);
   for(let j=-3;j<=3;j++){
     const a=j*.205,theta=s*a,dx=2*Math.sin(a),z=cz+s*(2*Math.cos(a)-1.52);
     for(const [y,h,d,c,m] of [[.077,.087,.69,gold,metal],[.51,.794,.627,cream,stone],
         [.925,.049,.69,gold,metal],[1.262,.01,.69,0xdbf5f7,glass]])
       b(cx+dx,y,z,.482,h,d,c,m,theta);
     for(const t of both){
       const rad=2+t*.338;
       b(cx+rad*Math.sin(a),1.107,cz+s*(rad*Math.cos(a)-1.52),rad*.206,.312,.009,0xdbf5f7,glass,theta)
     }
     if(j%2===0)b(cx+dx,1.237,z,.333,.012,.014,warm,lit,theta);
     r(cx+dx,.989,z,.207,.071,.221,j===0?0x303035:silk);
     if(j%2)earring(cx+dx,z);
     else{
       tina(cx+dx-.032,1.025,z);
       r(cx+dx+.049,1.041,z,.065,.028,.078,cream);
       tina(cx+dx+.049,1.055,z)
     }
   }
   casework(5.04,s*2.84,.77,1.27,.953,true);
   for(let i=-1;i<=1;i++)bust(5.03,.961,s*2.84+i*.341,.033+i*.011)
 }
 casework(5.055,0,.864,2.35,1.027,false);
 for(let k=-2;k<=2;k++)bust(5,1.035,k*.462,.039+.009*k);
 p(3.18,3.987,0,.026,1.08,.026,gold,metal);
 for(let i=0;i<8;i++){
   const a=i*Math.PI/4,t=i%2?.49:.295,y=3.416+(i%2)*.213;
   b(3.18+t*.5*Math.sin(a),y,Math.cos(a)*t/2,.021,.021,t,gold,metal,a);
   const x=3.18+t*Math.sin(a),z=t*Math.cos(a);
   p(x,y+.067,z,.029,.144,.029,gold,metal);
   o(x,y+.18,z,.126,.126,.126,warm,lit)
 }
}

function eyewear(kit){
 const {b,p,r,o,footprint}=kit;
 const red=0x921932,charcoal=0x17171c,ice=0xf3faf6;
 // From both the arcade and the frontal approach, the upper truss is open.
 for(const s of both){
   const z=s*2.145;
   for(const x of [1.01,5.36]){
     b(x,1.623,z,.096,3.192,.096,charcoal,metal);
     if(x>5)footprint(x,z,.125,.125,3.22)
   }
   b(3.185,3.16,z,4.437,.132,.094,charcoal,metal);
   b(3.185,3.118,z-.506*s,4.348,.061,.062,charcoal,metal);
   for(const x of [1.19,2.188,3.187,4.184,5.18]){
     b(x,3.118,z-.247*s,.038,.039,.513,charcoal,metal);
     p(x,3.017,z-.506*s,.105,.142,.105,charcoal,metal);
     p(x,2.939,z-.506*s,.082,.014,.082,ice,lit)
   }
   // Corner lightboxes use raised product shapes in place of ad portraits.
   const c=s*1.812;
   footprint(.971,c,.204,.797,1.697);
   b(.971,.862,c,.19,1.67,.795,charcoal,metal);
   b(.871,.861,c,.015,1.596,.721,s===1?0xb8d5ae:0xc6dcef);
   b(.861,.338,c,.013,.43,.721,red);
   for(const t of both){
     b(.859,.969,c+t*.342,.013,1.316,.012,ice,lit);
     const q=c+t*.147;
     o(.845,1.08,q,.024,.211,.254,gold,metal,0,0,.27*t);
     o(.833,1.08,q,.015,.195,.239,s===1?0x21362d:0x3b2c22,metal,0,0,.27*t)
   }
   for(const h of [1.111,1.173])b(.841,h,c,.01,.012,h>1.16?.205:.088,gold,metal)
 }
 for(const x of [1.01,3.185,5.36]){
   b(x,3.16,0,.091,.132,4.289,charcoal,metal);
   b(x,2.836,0,.068,.519,2.612,red,metal);
   b(x,2.566,0,.073,.016,2.565,0xffbdac,lit)
 }
 // A rack uses local depth and width. Rotate all merchandise with its rack.
 function side(t){
   const turn=fn=>(x,y,z,w,h,d,c,m,a=0,roll=0,tilt=0)=>
     fn(3.185-t*z,y,t*x,w,h,d,c,m,a-t*Math.PI/2,roll,tilt);
   return {b:turn(b),o:turn(o),r:turn(r)}
 }
 function glasses({b,o,r},x,y,z,i){
   const brow=i%6===0,pilot=i%3!==1;
   const frame=pilot?(brow||i%2?gold:steel):black;
   const lens=brow?0x875938:[0x273926,0x232830,0x675044,0x345466][i%4];
   const centre=y+.026;
   for(const s of both){
     const u=z+s*.036;
     if(pilot){
       o(x,centre,u,.01,.051,.063,frame,metal,0,0,s*.22);
       o(x-.004,centre,u,.008,.046,.058,lens,metal,0,0,s*.22)
     }else{
       r(x,centre,u,.011,.048,.066,frame);
       b(x-.004,centre,u,.009,.037,.054,lens,metal)
     }
     if(brow){
       b(x-.008,centre+.021,u,.008,.011,.066,0x112920,undefined,0,0,.075*s);
       b(x-.007,centre+.012,z+s*.066,.01,.017,.009,0x112920);
       for(const h of [.01,.017])o(x-.013,centre+h,z+s*.066,.003,.003,.003,gold,metal)
     }
     // Highlight at the hinge, folding arm and curved earpiece.
     b(x-.005,centre+.012,z+s*.067,.007,.004,.009,steel,metal);
     b(x+.057,centre+.012,z+s*.066,.116,pilot?.004:.01,.006,frame,metal);
     b(x+.128,centre+.004,z+s*.065,.035,.007,.007,pilot?0xbfb7a1:frame,undefined,0,-.45);
     if(pilot)o(x+.011,centre-.007,z+s*.011,.016,.014,.007,0xddddd4,glass)
   }
   b(x,centre+.006,z,.005,.005,.023,frame,metal);
   if(pilot&&!brow)b(x,centre+.02,z,.005,.003,.055,frame,metal);
   b(x+.019,y+.011,z,.022,.022,.016,0xc3c4bb,glass)
 }
 for(const s of both){
   const local=side(s);
   footprint(3.185,s*1.913,3.738,.72,1.832);
   b(3.185,.097,s*1.924,3.655,.127,.612,charcoal,metal);
   b(3.185,.405,s*1.913,3.72,.498,.703,red,metal);
   b(3.185,.668,s*1.913,3.735,.043,.718,charcoal,metal);
   b(3.185,1.26,s*2.186,3.654,1.144,.083,0x332c32);
   b(3.185,1.841,s*1.928,3.74,.066,.685,charcoal,metal);
   for(const k of [-1.81,0,1.81]){
     b(3.185+k,1.253,s*1.922,.043,1.134,.675,charcoal,metal);
     b(3.185+k,1.248,s*1.568,.013,1.137,.015,ice,lit)
   }
   for(let j=0;j<4;j++){
     const y=.791+j*.277;
     b(3.185,y-.018,s*1.873,3.641,.036,.566,0xc8cccb,metal);
     b(3.185,y-.037,s*1.611,3.631,.009,.02,white,lit);
     for(let k=0;k<6;k++)glasses(local,1.689,y,(k-2.5)*.59,j+k+2)
   }
 }
 // Low service plinth and a shallow tray of open-arm samples at the rear.
 footprint(4.967,0,.811,2.163,1.128);
 b(4.967,.512,0,.758,.962,2.121,red,metal);
 b(4.967,1.017,0,.811,.052,2.163,black,stone);
 b(4.574,.171,0,.024,.025,2.031,red,lit);
 for(let k=-2;k<=2;k++){
   b(4.79,1.054,k*.398,.269,.023,.291,0xd3cfbe);
   glasses(kit,4.738,1.066,k*.398,k+5);
   r(5.125,1.079,k*.398,.095,.072,.17,k%2?0x664734:black);
   b(5.077,1.079,k*.398,.004,.007,.157,0xb48c57)
 }
}

function footwear({b,p,o,r,footprint}){
 const mint=0x89aa66,ink=0x363e42;
 const palette=[0xf8f6ee,0x222223,0xf4adbd,0x414d72,0x93c0cd,0xcabde4,0xf4dfbd,0xc0c0b9];
 function clog(x,y,z,col,band=false){
   // Each upper and sole is an ellipsoid. Dots follow the surface of the toe.
   o(x,y+.025,z,.308,.056,.132,band?white:col);
   if(band)o(x,y+.026,z,.312,.012,.134,ink);
   o(x-.044,y+.047,z,.22,.089,.137,col);
   o(x+.07,y+.047,z,.138,.012,.095,0x474342);
   for(let j=-1;j<=1;j++){
     const n=j===0?5:4,u=j*.038;
     for(let k=0;k<n;k++){
       const v=(k-(n-1)*.5)*.021;
       const h=.047+.0445*Math.sqrt(1-(u/.11)**2-(v/.0685)**2);
       o(x-.044+u,y+h,z+v,.014,.005,.013,0x373131)
     }
   }
   for(const s of both){
     for(let k=0;k<3;k++){
       const dx=-.096+k*.031;
       const extent=.0685*Math.sqrt(1-((dx+.044)/.11)**2);
       o(x+dx,y+.047,z+s*extent,.016,.013,.003,0x3c3632)
     }
     b(x+.073,y+.069,z+s*.057,.116,.022,.011,col,undefined,0,.236);
     p(x+.022,y+.056,z+s*.064,.022,.009,.022,ink,metal,0,0,Math.PI/2);
     p(x+.022,y+.056,z+s*.069,.012,.004,.012,white,undefined,0,0,Math.PI/2)
   }
   r(x+.129,y+.082,z,.014,.021,.119,col)
 }
 footprint(5.25,0,.819,5.584,2.34);
 b(5.267,.18,0,.79,.306,5.559,ink);
 b(5.542,1.197,0,.123,1.764,5.522,white);
 for(let k=-3;k<=3;k++){
   const z=k*.768;
   b(5.244,1.25,z,.676,1.844,.031,0xd6dce0,metal);
   if(k===-3||k===3)b(5.241,1.248,z+Math.sign(k)*.034,.653,1.843,.03,mint)
 }
 for(let j=0;j<4;j++){
   const y=.544+.421*j;
   b(5.212,y-.027,0,.558,.054,4.56,white);
   b(4.971,y-.057,0,.037,.009,4.534,white,lit);
   for(let k=0;k<6;k++)clog(5.169,y,(k-2.5)*.768,palette[(k+2*j)%palette.length],j===2&&k%2===1)
 }
 b(5.223,2.157,0,.767,.141,5.49,ink);
 b(5.213,2.076,0,.641,.021,4.535,white,lit);
 b(4.833,2.147,0,.014,.034,5.487,mint);
 for(const s of both){
   // Pale, two-column end display with the green lintel seen beside adidas.
   if(s===-1){
     const x=1.647,z=-2.55,oak=0xddbe95;
     footprint(x,z,1.125,1.914,2.337);
     b(x,.101,z,1.125,.144,1.914,white,stone);
     b(x,.222,z,1.031,.112,1.823,oak,wood);
     b(x+.309,1.091,z,.139,1.628,1.791,white);
     b(x,2.117,z,.982,.407,1.829,0x799c66);
     b(x-.478,1.899,z,.027,.024,1.672,white,lit);
     for(const k of [-1,0,1]){
       b(x,1.094,z+k*.881,.968,1.64,.057,oak,wood);
       b(x-.471,1.097,z+k*.881,.041,1.624,.059,white)
     }
     for(const k of both){
       const v=z+k*.443;
       b(x+.232,1.081,v,.025,1.587,.822,k===1?0xf6f4da:0xe1eef6);
       for(const d of both)b(x+.134,1.082,v+d*.391,.019,1.561,.021,white,lit);
       for(let j=0;j<3;j++){
         const y=.429+j*.394;
         b(x-.114,y-.018,v,.635,.036,.818,white);
         b(x-.388,y-.044,v,.017,.017,.75,warm,lit);
         clog(x-.167,y,v,palette[(k===1?[1,0,1]:[3,2,4])[j]],j===1)
       }
       for(let j=0;j<3;j++)b(x+.21,1.737-j*.054,v,.011,.017,.42-j*.084,0x70654d)
     }
   }else{
     // Paired sample shoes and separate fitting benches are display studies.
     const x=1.507,z=2.53*s;
     footprint(x,z,1.486,1.633,1.18);
     p(x,.079,z,1.338,.098,1.524,ink);
     p(x,.461,z,1.287,.69,1.478,white);
     p(x,.782,z,1.413,.044,1.552,mint);
     p(x,.846,z,1.482,.084,1.617,white);
     for(let j=0;j<3;j++){
       const h=.054+j*.109,q=z+(j-1)*.363;
       b(x,.888+h/2,q,.413,h,.344,ink);
       for(const d of both)clog(x,.888+h,q+d*.074,palette[(j+(s===1?3:0))%8])
     }
   }
   footprint(3.46,s*3.29,.61,1.918,.46);
   b(3.46,.205,s*3.29,.527,.346,1.846,0x949a99,metal);
   r(3.46,.426,s*3.29,.61,.132,1.918,mint)
 }
}

function collectables({b,p,r,o,footprint}){
 const ink=0x282428,salmon=0x554640,blue=0x797578;
 // The B2 pop-up clip shows a circular overhead disc, a crossed light,
 // dark framed glazing and a rounded podium carrying tiered packs.
 p(2.37,3.19,2.62,1.963,.201,1.963,0x827f80,metal);
 p(2.37,3.078,2.62,1.787,.04,1.787,ink,metal);
 for(const t of both){
   b(2.37,3.046+t*.008,2.62,1.476,.023,.072,white,lit,t*.7854);
   b(2.37,3.89,2.62+t*.731,.034,1.296,.034,steel,metal)
 }
 const colours=[0xf4cb63,0xe5a7b2,0xb8ddcb,0xb1a4cf,0xe45d3c,0x77b5b3];
 // Twelve sealed boxes in three rows. A printed band and raised graphic
 // details on the front row distinguish each series without character artwork.
 function tray(x,y,z,i){
   const c=colours[i%6],accent=colours[(i+3)%6];
   b(x,y+.022,z,.388,.044,.507,c);
   b(x+.185,y+.169,z,.017,.329,.506,accent);
   // Twelve colour swatches across the display card.
   for(let j=0;j<3;j++)for(let k=0;k<4;k++)
     b(x+.175,y+.227+j*.038,z+(k-1.5)*.114,.004,.027,.066,colours[(j*4+k+i)%6]);
   for(let row=0;row<3;row++)for(let k=0;k<4;k++){
     const u=x+(row-1)*.121,v=z+(k-1.5)*.123;
     b(u,y+.122,v,.115,.156,.116,c);
     b(u,y+.195,v,.117,.013,.119,accent);
     if(row)continue;
     b(u-.059,y+.066,v,.005,.028,.113,white);
     p(u-.061,y+.134,v,.075,.006,.075,accent,undefined,0,Math.PI/2);
     b(u-.066,y+.13,v,.004,.032,.032,white,undefined,0,0,.785)
   }
 }
 function plinth(x,z,width,depth,h,tone,top=h+.367){
   footprint(x,z,width,depth,top);
   b(x,.091,z,width-.082,.118,depth-.082,ink);
   b(x,.15+(h-.217)/2,z,width-.04,h-.217,depth-.04,tone);
   b(x,h-.0335,z,width,.067,depth,white);
   b(x-width*.5+.019,h-.072,z,.025,.013,depth-.03,white,lit)
 }
 // Low stepping stock tables on opposite sides of the through path.
 for(const s of both){
   const x=s===-1?1.67:2.374,z=s*2.616;
   if(s===1){
     footprint(x,z,1.365,1.99,1.52);
     r(x,.42,z,1.365,.74,1.99,ink,wood);
     r(x,.758,z,1.388,.064,2.01,0x483934,wood);
     for(let tier=0;tier<3;tier++)for(let k=0;k<6-tier;k++){
       const u=x-.4+.224*tier,v=z+(k-(5-tier)/2)*.222;
       const y=.79+.211*tier;
       b(u,y+.104,v,.208,.208,.218,0xf7ece5);
       b(u-.106,y+.16,v,.004,.027,.164,0xb29484);
       b(u-.107,y+.082,v,.005,.072,.086,0xe3cebf,undefined,0,0,.785);
       if(tier)b(u,.79+.1055*tier,v,.211,.211*tier,.221,0xe1cec0)
     }
     continue
   }
   plinth(x,z,1.365,1.99,.79,ink,3.016);
   b(x+.281,.924,z,.572,.268,1.78,blue);
   for(let j=-1;j<=1;j++){
     tray(x-.35,.79,z+j*.607,2+j+s);
     tray(x+.24,1.058,z+j*.607,5+j+s)
   }
   for(const i of both){
     for(const j of both)b(x+i*.649,1.49,z+j*.957,.042,2.92,.042,ink,metal);
     b(x+i*.649,1.86,z,.012,2.13,1.892,0x9caeb9,glass);
     b(x,1.86,z+i*.96,1.26,2.13,.012,0x9caeb9,glass)
   }
   b(x,2.964,z,1.36,.103,1.99,ink,metal);
   b(x,2.898,z,.906,.019,1.379,white,lit);
   // 0:12. White circular shelf marker with a narrow red border.
   p(x-.681,2.152,z+.746,.243,.022,.243,0xaf3636,undefined,0,Math.PI/2);
   p(x-.695,2.152,z+.746,.218,.011,.218,white,undefined,0,Math.PI/2);
   for(const j of [-1,0,1])b(x-.705,2.152+j*.039,z+.746,.006,.014,j?.093:.151,0xb33232);
   // 0:27. Outer cartons with their own illustrated front lips, two rows
   // of small packs above them. 0:48. Yellow cartons under a lit shelf.
   for(let level=0;level<3;level++){
     const y=1.485+level*.449;
     const face=level===1?0xe4a431:0xc7a0a7;
     const edge=level===1?0xc55f39:0x79586a;
     b(x,y-.027,z,1.263,.052,1.875,ink,metal);
     b(x,y+.004,z,1.215,.009,1.83,level===2?white:0xddd8d2,level===2?lit:glass);
     for(const s of both)b(x+s*.551,y-.063,z,.031,.018,1.769,warm,lit);
     if(level===2){
       for(let k=-2;k<=2;k++){
         const v=z+k*.353;
         p(x-.218,y+.051,v,.236,.083,.245,white);
         o(x-.218,y+.196,v,.228,.229,.223,colours[3+k],metal);
         p(x-.218,y+.19,v,.252,.012,.252,0x695762,metal,0,.313)
       }
       continue
     }
     for(const s of both){
       const v=z+s*.448;
       b(x-.148,y+.056,v,.743,.093,.878,face);
       for(let j=0;j<2;j++)for(let k=0;k<4;k++){
         const u=x-.368+j*.235,q=v+(k-1.5)*.209;
         b(u,y+.225,q,.229,.242,.202,face);
         b(u,y+.351,q,.228,.014,.204,level===1?0xffcb59:0xb9b5ac);
         b(u-.041,y+.361,q,.031,.006,.087,edge);
         if(!j){
           b(u-.116,y+.282,q,.006,.035,.162,edge);
           b(u-.116,y+.186,q,.005,.082,.071,white,undefined,0,0,.785)
         }
       }
       b(x-.511,y+.091,v,.029,.165,.872,face);
       for(let k=-2;k<=2;k++)b(x-.529,y+.094,v+k*.127,.008,.045,.114,edge,undefined,0,0,.29*k)
     }
   }
 }
 // Clear topped sample stands use unbranded geometric objects.
 for(const s of both){
   const z=2.739*s;
   plinth(5.09,z,1.076,1.22,.957,blue,1.666);
   for(const t of both){
     b(5.09+t*.505,1.299,z,.01,.681,1.128,0xc7dbe2,glass);
     b(5.09,1.299,z+t*.564,.998,.681,.01,0xc7dbe2,glass)
   }
   b(5.09,1.651,z,1.045,.033,1.19,white);
   b(5.09,1.626,z,.739,.011,.053,warm,lit);
   for(let j=0;j<3;j++){
     const u=5.071+(j===1?.216:-.16),v=z+(j-1)*.321,h=j===1?.285:.106;
     p(u,.957+h*.5,v,.267,h,.267,ink);
     p(u,.971+h,v,.258,.028,.258,white);
     o(u,1.094+h,v,.215,.224,.215,colours[2+j+s],metal);
     p(u,1.103+h,v,.272,.016,.272,gold,metal,0,.45)
   }
 }
 plinth(5.16,0,.881,3.151,.891,salmon,1.957);
 for(let k=-2;k<=2;k++)tray(5.061,.891,k*.598,k+3);
 for(const s of both)r(5.48,1.39,s*1.512,.094,1.021,.094,ink);
 b(5.48,1.905,0,.143,.102,3.19,ink);
 b(5.465,1.841,0,.079,.029,2.96,white,lit)
}

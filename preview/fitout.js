// A local metre frame. Entrance at x=0, rear wall at x=6.7, centre aisle z=0.
// Each branch has an explicit finish, lighting scheme and display arrangement.
import studies from './boutiques.json' with {type:'json'};
export const surfaces={white:0xf7f6f1,pale:0xe7e4dc,cream:0xedddbd,grey:0xaaa9a7,steel:0x919496,
 sand:0xd5bd9f,blush:0xdab6ac,rose:0xba786a,navy:0x193350,mint:0xa2c6b1,olive:0x576444,
 clay:0x9d6351,honey:0xb47b4c,oak:0xbe9664,walnut:0x67432d,tobacco:0x58311e,black:0x13131a,
 charcoal:0x363637,dark:0x30231f,bronze:0x986538,gold:0xcf9c4c,chrome:0xb6b8bd,silver:0xc2c3c3,
 brass:0xc49b63,copper:0xb67845,nickel:0xb5aea6,orange:0xe77831,burgundy:0x661934,red:0xb72122,
 blue:0x1247a2,yellow:0xe8ae35,green:0x165739,plum:0x6e3c64,rust:0x9f432c};
export const studyOf=name=>studies[name];
const sides=[-1,1],chip=0xfff3dd,black=0x161517;
export function lining(item,kit,tones){
 const {name}=item,{light,base,accent,layout}=studyOf(name);
 const {b,p,o,glow}=kit,[,wood,,trim]=tones;
 const wall=surfaces[base],colour=surfaces[accent];
 const dark=['dark','black','charcoal','navy'].includes(base);
 const ceiling=dark?wall:['beam','slat'].includes(light)?wood:0xf1e9df;
 const natural=['honey','oak','clay','dark'].includes(base);
 const floor=natural?wall:base==='white'?0xf1efe8:dark?0x584e47:0xdacbb4;
 const brass=dark?0xc49b63:trim;
 b(3.43,.02,0,6.85,.005,9.77,floor,natural?'timber':'stone');
 b(3.43,4.56,0,6.85,.045,9.77,ceiling,natural?'timber':'silk');
 b(6.708,2.24,0,.106,4.48,9.62,wall,natural?'timber':'stone');
 b(6.555,.143,0,.159,.284,9.52,wood,'timber');
 const frames=['niche','boutique','gallery','table'].includes(layout);
 for(const s of sides){
   b(3.49,2.28,s*4.769,6.59,4.55,.098,wall,natural?'timber':'stone');
   b(3.49,.12,s*4.683,6.59,.234,.086,brass,'metal');
   if(frames||light==='cove')glow(3.49,4.279,s*4.645,6.59,.108);
   const n=layout==='niche'?3:layout==='table'?2:1;
   for(let i=0;i<n;i++){
     const x=.19+(i+.5)*6.55/n,w=6.55/n-.095;
     if(frames){
       b(x,2.18,s*4.676,w,3.63,.06,brass,'metal');
       b(x,2.18,s*4.626,w-.08,3.55,.054,layout==='gallery'?wood:wall,natural?'timber':'stone');
       for(const j of sides)b(x+j*(w*.5-.08),2.192,s*4.588,.024,3.43,.023,chip,'lit')
     }
   }
   if(['slat','beam','arch'].includes(light))for(let i=0;i<24;i++)
     b(.35+i*.275,2.18,s*4.651,.044,4.32,.086,wood,'timber');
   if(layout==='salon'||layout==='booths'){
     const c=layout==='salon'?wood:colour;
     for(let i=0;i<16;i++)b(.41+i*.414,.77,4.636*s,.409,1.46,.108,c,'timber');
     b(3.49,1.52,4.55*s,6.55,.036,.13,brass,'metal')
   }
 }
 // Recessed details, tracks, coves, chandeliers and pendants.
 const inset=(x,z)=>{p(x,4.501,z,.142,.067,.142,black,'metal');p(x,4.463,z,.103,.011,.103,chip,'lit')};
 if(['grid','lattice','coffer','panel','beam','slat'].includes(light)){
   const step=light==='slat'?.22:light==='beam'?.77:1.05;
   for(let t=-4.21;t<=4.25;t+=step)b(3.47,4.392,t,6.69,.231,Math.min(step*.22,.115),wood,'timber');
   if(!['beam','slat'].includes(light))for(let i=0;i<7;i++)b(.38+i*1.03,4.392,0,.1,.231,9.49,wood,'timber');
   if(light==='panel')for(let i=-3;i<=3;i+=2)b(3.53,4.495,i,5.71,.028,.65,chip,'lit')
 }
 if(['cove','frame','strip','wave','arch','rail'].includes(light)){
   for(const s of sides){
     b(3.413,4.326,4.04*s,6.066,.157,.238,ceiling);
     glow(3.413,4.374,3.87*s,5.875,.075);
     glow(3.413+s*2.868,4.399,0,.077,7.74)
   }
 }
 if(['ring','globe','star','jewel'].includes(light)){
   const multi=light==='globe',count=multi?5:light==='jewel'?28:36;
   for(let i=0;i<count;i++){
     const a=i*2*Math.PI/count,x=3.34+Math.cos(a)*(multi?1.84:1.14),z=Math.sin(a)*(multi?2.52:1.14);
     if(light==='ring'){
       b(x,3.957,z,.064,.061,.216,chip,'lit',-a);
       if(!(i%9))p(x,4.24,z,.013,.512,.013,brass,'metal')
     }else{
       const y=3.342+.21*Math.sin(7.31*i),size=multi?.335:light==='star'?.094:.14;
       p(x,(4.52+y)*.5,z,.014,4.52-y,.014,brass,'metal');
       o(x,y,z,size,size*(light==='jewel'?3.3:1),size,chip,'lit')
     }
   }
 }
 for(const z of [-3.32,0,3.32]){
   if(light==='track'||light==='rail')b(3.376,4.454,z,6.358,.123,.049,black,'metal');
   for(const x of [.84,2.52,4.23,5.92]){
     if(light==='track'||light==='rail'){
       p(x,4.31,z,.132,.222,.132,black,'metal',0,.2);
       p(x-.023,4.207,z,.101,.019,.101,chip,'lit',0,.2)
     }else inset(x,z)
   }
 }
 if(layout==='salon'||layout==='drum'){
   const cloth=layout==='drum'?p:b;
   cloth(3.8,.023,0,4.4,.004,5.3,colour);
   cloth(3.8,.026,0,4.26,.003,5.12,base==='sand'?wood:wall)
 }
 if(['Black Tap Craft Burgers & Beer','Bread Street Kitchen by Gordon Ramsay','Jasons Deli','Le Noir','Toast Box','Montblanc'].includes(name)){
   const l=name==='Toast Box'?.352:.624;
   for(let i=0;i<Math.floor(6.79/l);i++)for(let j=0;j<Math.floor(9.5/l);j++)
     b((i+.5)*l,.0235,(j+.5-Math.floor(9.5/l)/2)*l,l-.004,.003,l-.004,(i+j)%2?chip:0x302929,'stone')
 }
 if(name==='Club21 x PLAY Comme des Garçons'||name.includes('PLAY Comme')){
   for(let j=0;j<8;j++)for(let i=0;i<7;i++)p(6.622,.52+i*.54,(j-3.5)*.72,.223,.024,.223,black,'silk',0,Math.PI/2)
 }
}

export function vitrine(item,kit,{x,z,w,d,h,trim,wall,hero,watch}){
 const {b,p,o,r,shade,block}=kit;
 const {layout,accent}=studyOf(item.name),c=surfaces[accent],round=layout==='drum';
 const shape=round?p:b;
 const m='metal',depth=round?Math.min(w*1.2,d):d;
 shape(x,.069,z,w,.114,depth,trim,m);
 shape(x,h*.5,z,w*.89,h-.09,depth*.92,wall,'stone');
 for(let i=0;i<16;i++){
   const a=i*Math.PI/8;
   if(round)p(x+.442*w*Math.cos(a),h*.5,z+.461*depth*Math.sin(a),.028,h-.08,.028,trim,m);
   else b(x-w*.447,h*.5,z+(i-7.5)*depth*.056,.041,h-.087,.016,i%2?trim:c,m)
 }
 shape(x,h,z,w+.01,.046,depth+.01,trim,m);
 shape(x,h+.028,z,w*.965,.02,depth*.972,0xeee2ce);
 shape(x,h+.236,z,w,.415,depth,0xcde1ec,'glass');
 shape(x,h+.45,z,w+.01,.018,depth+.01,0xe9ffff,'glass');
 if(!round)for(const side of sides){
   for(const t of sides)b(x+w*.492*side,h+.244,z+depth*.492*t,.018,.431,.018,trim,m);
   b(x+w*.49*side,h+.446,z,.024,.036,depth,trim,m);
   b(x+w*.471*side,h+.42,z,.013,.012,depth-.02,chip,'lit')
 }
 const n=round?3:Math.min(6,Math.floor(depth/.36));
 for(let j=0;j<n;j++){
   const v=z+((j+.5)/n-.5)*depth*.91;
   r(x,h+.064,v,.254,.051,.26,j%2?0x332c2d:c);
   if(watch){
     r(x+.019,h+.183,v,.086,.197,.129,0xf2e4d0);
     b(x-.031,h+.187,v,.023,.192,.053,j%2?0x251b14:trim,m);
     for(let t=-3;t<=3;t++)b(x-.044,h+.185+.023*t,v,.008,.006,.056,trim,m);
     p(x-.056,h+.204,v,.126,.028,.126,trim,m,0,Math.PI/2);
     p(x-.075,h+.204,v,.108,.014,.108,c,'silk',0,Math.PI/2);
     for(let i=0;i<12;i++){
       const a=i*Math.PI/6;b(x-.083,h+.204+.043*Math.cos(a),v+.043*Math.sin(a),.006,.012,.004,chip,'silk',0,0,a)
     }
     b(x-.088,h+.22,v+.008,.004,.046,.004,chip,'silk',0,0,-.44);
     b(x-.088,h+.201,v-.014,.004,.031,.003,chip,'silk',0,0,1.73)
   }else{
     const bust=j%2?0x251f24:0xfaf3dc;
     o(x+.013,h+.209,v,.154,.281,.224,bust);
     p(x+.013,h+.312,v,.142,.097,.122,bust);
     for(let i=-7;i<=7;i++){
       const t=i/7;o(x-.064+.02*t*t,h+.186+.107*Math.abs(t),v+t*.081,.017,.021,.016,0xe5bd76,m)
     }
     o(x-.084,h+.16,v,.021,.051,.039,j%2?0x82b9aa:chip,m)
   }
 }
 block(x,0,z,w,depth,1.4);shade(x,.004,z,w+.55,depth+.56)
}

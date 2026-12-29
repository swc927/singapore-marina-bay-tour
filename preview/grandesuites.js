// Grande 27M five-stateroom plan. Dimensions are local metres. Bath and
// companionway clearances are adapted to the upright walking controller.
import * as T from 'three';

export function buildSuites(kit){
 const {m,box:b,ball,mesh,rod,block}=kit;
 const {oak,walnut,ivory,carpet,lacquer,gold,chrome,marble,light}=m;
 const sides=[-1,1],main=2.4,top=4.72,low=2.22;
 function solid(y,x,z,w,d){
   block(y,x-w/2,x+w/2,z-d/2,z+d/2);
 }
 function panel(y,x,z,w,d,mat=oak){
   const height=(y?top:low)-y;
   b(mat,x,y+height/2,z,w,height,d);
   b(lacquer,x,y+.033,z,w+.008,.063,d+.008);
   solid(y,x,z,w,d);
 }
 function spot(x,y,z,r=.046){
   rod(chrome,[x,y,z],[x,y-.012,z],r,14);
   rod(light,[x,y-.012,z],[x,y-.018,z],r*.78,14);
 }
 // Soft pools against the padded headboards, independent of scene shadow maps.
 const pixels=new Uint8Array(64*64*4);
 for(let i=0;i<4096;i++){
   const x=(i%64-31.5)/32,y=(Math.floor(i/64)-31.5)/32;
   pixels.set([255,255,255,Math.round(217*Math.max(0,1-x*x-y*y)**3)],4*i);
 }
 const fade=new T.DataTexture(pixels,64,64);
 fade.magFilter=T.LinearFilter;fade.needsUpdate=true;
 const glow=new T.MeshBasicMaterial({color:0xffaa51,map:fade,transparent:true,
    opacity:.48,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
 // Feather the contact underneath each plinth. The hull moves relative
 // to the sun and the main directional shadow map covers the full Strait.
 const penumbra=pixels.slice();
 for(let i=0;i<4096;i++){
   const u=Math.abs(i%64-31.5)/32,v=Math.abs(Math.floor(i/64)-31.5)/32;
   const r=Math.hypot(Math.max(0,u-.72),Math.max(0,v-.78));
   penumbra[4*i+3]=Math.round(195*Math.max(0,1-r/.215)**1.6);
 }
 const contactMap=new T.DataTexture(penumbra,64,64);
 contactMap.magFilter=T.LinearFilter;contactMap.needsUpdate=true;
 const contact=new T.MeshBasicMaterial({map:contactMap,color:0x332114,transparent:true,
   opacity:.86,depthWrite:false,side:T.DoubleSide});
 // Each berth has its own axes, with positive local Z running toward the foot.
 function berth(x,y,z,a){
   const c=Math.cos(a),s=Math.sin(a);
   const pos=(u,v,w)=>[x+c*u+s*w,y+v,z+c*w-s*u];
   const box=(mat,u,v,w,width,h,d,r=0)=>b(mat,...pos(u,v,w),width,h,d,r,a);
   function prop(mat,g,u,v,w){
     const obj=mesh(mat,g);obj.position.set(...pos(u,v,w));obj.rotation.y=a;return obj;
   }
   function pillow(u,v,w,width,seed){
     const g=new T.SphereGeometry(1,20,10),p=g.attributes.position;
     const puff=(n,f)=>Math.sign(n)*Math.abs(n)**f;
     for(let i=0;i<p.count;i++){
       const l=puff(p.getX(i),.47),d=puff(p.getZ(i),.52),h=puff(p.getY(i),.73);
       const folds=Math.sin(l*18+seed+d*2)*.006*d*d+Math.cos(d*15+l*5)*.005*l*l;
       p.setXYZ(i,l*width/2,.104*h+.014*l*l-.035*d*d+folds,.217*d);
     }
     g.computeVertexNormals();
     const obj=prop(ivory,g,u,v,w);
     obj.rotateX(.095);obj.rotateY(.043*Math.sin(seed));
   }
   function mattress(offset,width,len,twin=false){
     const k=len/2;
     prop(contact,new T.PlaneGeometry(width+.37,len+.37),offset,y?.017:.005,k).rotateX(-Math.PI/2);
     box(lacquer,offset,.074,k,width-.13,.14,len-.09);
     box(light,offset,.105,k,width-.1,.013,len-.07);
     box(m.sand,offset,.233,k,width+.01,.24,len,.025);
     box(lacquer,offset,.365,k,width+.034,.037,len+.018,.012);
     box(ivory,offset,.508,k,width,.268,len,.105);
     box(ivory,offset,.637,.535,width-.027,.038,.165,.018);
     // Drape the throw over each side rather than leaving a flat stripe.
     const g=new T.PlaneGeometry(1,1,32,8),p=g.attributes.position;
     for(let i=0;i<p.count;i++){
       const u=p.getX(i)*2,d=p.getY(i);
       const ext=Math.max(0,(Math.abs(u)-.75)*4);
       const depth=twin?.43:.64,side=Math.min(1,Math.abs(u)/.75);
       const angle=Math.min(1,ext*2)*Math.PI/2;
       const over=.116*(1-Math.cos(angle))+.143*Math.max(0,ext*2-1);
       const wrinkle=.004*Math.sin(15*u+4*d)+.0024*Math.cos(24*d+9*u);
       p.setXYZ(i,Math.sign(u)*(side*(width/2-.102)+.116*Math.sin(angle)),
         .658-over+wrinkle,k+.33-d*depth+.008*Math.cos(u*5));
     }
     g.computeVertexNormals();prop(twin?m.sand:0xb7b9b4,g,offset,0,0);
     if(twin)pillow(offset,.714,.244,width*.94,x);
     else for(const sign of sides){
       pillow(offset+sign*width*.241,.703,.262,width*.488,x+sign);
       pillow(offset+sign*width*.239,.832,.229,width*.473,z+sign);
     }
     const [cx,,cz]=pos(offset,0,k);
     solid(y,cx,cz,Math.abs(c)*width+Math.abs(s)*len,Math.abs(s)*width+Math.abs(c)*len);
   }
   function lamp(u,twin=false){
     box(gold,u,.79,.079,.036,.34,.035);
     box(gold,u,.73,.156,.023,.025,.188);
     const v=twin?.86:.91;
     const dia=twin?.087:.102;
     const stem=(mat,lo,hi,r)=>rod(mat,pos(u,lo,.204),pos(u,hi,.204),r,18);
     stem(light,v-.129,v+.129,dia);
     for(const t of [-.13,.13])stem(gold,v+t-.003,v+t+.003,dia+.002);
     prop(glow,new T.PlaneGeometry(.69,.91),u,v,.06);
     if(!twin){
       box(lacquer,u,.062,.21,.287,.105,.307,.03);
       for(const n of [0,1]){
         box(m.leather,u,.193+.171*n,.208,.347,.168,.355,.04);
         box(chrome,u,.192+.171*n,.39,.036,.025,.015,.006);
       }
       box(lacquer,u,.451,.208,.316,.014,.321,.006);
       const [cx,,cz]=pos(u,0,.211);
       solid(y,cx,cz,.344,.369);
     }
   }
   return {pos,box,mattress,lamp,prop};
 }
 // Owner's stateroom. Starboard entry, transverse vanity and shower forward.
 b(carpet,0,main+.005,-6.718,4.54,.01,3.244);
 panel(main,-.533,-5.10,3.53,.092,walnut);
 panel(main,2.244,-5.10,.083,.092);
 b(walnut,1.715,4.62,-5.1,1.085,.2,.12);
 for(const x of [1.23,2.21]){
   b(lacquer,x,3.50,-5.10,.039,2.20,.151);
   b(gold,x,3.50,-5.18,.012,2.20,.009);
 }
 b(gold,1.718,main+.013,-5.1,1,.007,.12);
 const bed=berth(-.12,main,-5.209,Math.PI);
 for(let i=0;i<4;i++)b(oak,-1.88+i*.887,3.60,-5.179,.875,2.24,.056);
 bed.box(m.leather,0,.50,.027,2.62,.975,.052,.02);
 bed.mattress(0,1.76,1.982);
 for(const s of sides)bed.lamp(s*1.104);
 // Orchid in a dark vase, next to the entrance.
 const vase=bed.pos(-1.137,.457,.20);
 const [vx,vy,vz]=vase;
 rod(lacquer,vase,[vx,vy+.13,vz],.035);
 for(let i=0;i<3;i++){
   const x=vx+.051*(i-1),y=vy+.21+.034*i,z=vz-.022*i;
   rod(0x52663d,[vx,vy+.11,vz],[x,y,z],.003,5);
   for(let q=0;q<5;q++){
     const angle=q*2*Math.PI/5;
     ball(ivory,x+.02*Math.sin(angle),y+.021*Math.cos(angle),z,.016,.016,.008);
   }
   ball(gold,x,y,z-.008,.008,.008,.007);
 }
 // Wood reveals and thin Venetian slats over the side lights.
 for(const sign of sides){
   const x=sign*2.246;
   for(const [y,h] of [[2.61,.407],[4.616,.208]])b(oak,x,y,-6.71,.072,h,3.2);
   for(const z of [-5.30,-8.13])b(oak,x,3.65,z,.073,2.10,.36);
   for(let i=0;i<36;i++)b(walnut,x,2.827+i*.047,-6.71,.028,.005,2.48);
   for(const z of [-5.73,-7.69])b(walnut,x,3.65,z,.01,1.70,.007);
   b(lacquer,x,3.52,-6.71,.046,.081,2.5);
   b(m.black,x*.97,4.643,-6.71,.03,.033,2.52);
 }
 b(oak,0,4.691,-6.72,4.51,.054,3.20);
 b(m.leather,0,4.655,-6.72,2.62,.045,3.06,.021);
 for(const x of [-1.74,1.74])for(const z of [-5.55,-6.55,-7.75])spot(x,4.66,z);
 for(const z of [-5.57,-6.69,-7.87]){
   b(m.black,0,4.62,z,.20,.03,.096,.015);
   for(const s of sides)spot(s*.05,4.606,z,.029);
 }
 // Low tub chair, angled reading light and console at the foot of the bed.
 const chair=berth(-1.914,main,-6.136,2.03);
 chair.box(lacquer,0,.096,.29,.42,.16,.39,.047);
 chair.box(m.leather,0,.294,.303,.59,.28,.61,.132);
 chair.box(m.leather,0,.53,.059,.61,.68,.153,.075).rotateX(-.15);
 for(const side of sides)chair.box(m.leather,side*.275,.387,.279,.103,.279,.488,.051);
 solid(main,-1.678,-6.28,.70,.72);
 rod(gold,[-1.998,2.405,-6.973],[-1.998,2.436,-6.973],.132,16);
 rod(gold,[-1.998,2.43,-6.973],[-1.998,3.956,-6.973],.009);
 rod(gold,[-1.998,3.95,-6.973],[-1.80,3.98,-6.74],.007);
 const shade=mesh(m.sand,new T.CylinderGeometry(.026,.109,.221,14));
 shade.position.set(-1.77,3.89,-6.693);shade.rotation.x=-.48;shade.rotation.z=.27;
 ball(light,-1.744,3.802,-6.648,.061,.027,.059);
 panel(main,-.673,-8.358,3.185,.085,walnut);
 panel(main,2.111,-8.358,.307,.085);
 b(walnut,1.428,4.628,-8.358,1.067,.181,.118);
 for(const x of [.922,1.965])b(lacquer,x,3.47,-8.358,.04,2.136,.126);
 b(m.black,-.199,3.74,-8.303,1.60,.879,.033,.012);
 b(m.screen,-.199,3.74,-8.282,1.564,.846,.01);
 b(m.leather,-.16,2.731,-8.211,1.404,.622,.233,.085);
 b(lacquer,-.16,3.048,-8.208,1.435,.034,.266,.014);
 b(gold,-.27,3.09,-8.20,.27,.053,.109,.009);
 solid(main,-.16,-8.211,1.42,.246);
 // Owner's head. Continuous white marble with inset bowls, taps, towel rail,
 // shower screen, rainfall rose and hand spray. Leave a cross passage.
 b(m.teak,0,2.407,-9.443,4.08,.014,2.08);
 b(ivory,0,4.691,-9.44,4.084,.044,2.08);
 for(const x of [-1.46,0,1.46])spot(x,4.668,-9.355);
 for(const s of sides){
   const x=.425*s;
   b(walnut,x,2.82,-8.655,.846,.68,.480,.016);
   b(lacquer,x,3.111,-8.898,.836,.077,.020);
   b(chrome,x,3.907,-8.434,.836,1.107,.031,.011);
   // The deck counter is built around each bowl. The centre stays open.
   b(marble,x,3.226,-8.493,.849,.115,.171);
   b(marble,x,3.226,-8.929,.849,.115,.088);
   for(const side of sides)b(marble,x+.361*side,3.226,-8.733,.125,.115,.31);
   b(ivory,x,3.175,-8.733,.606,.018,.322);
   rod(chrome,[x,3.184,-8.708],[x,3.191,-8.708],.032);
   rod(chrome,[x,3.276,-8.506],[x,3.431,-8.506],.017);
   rod(chrome,[x,3.425,-8.506],[x,3.425,-8.674],.017);
   rod(chrome,[x,3.425,-8.674],[x,3.395,-8.674],.017);
   for(const side of sides){
     rod(chrome,[x+.136*side,3.28,-8.50],[x+.136*side,3.337,-8.50],.023);
     rod(chrome,[x+.136*side,3.333,-8.50],[x+.198*side,3.333,-8.50],.012);
   }
   rod(chrome,[x-.32,3.043,-8.98],[x+.32,3.043,-8.98],.014);
   for(const side of sides)rod(chrome,[x+.312*side,3.043,-8.98],[x+.312*side,3.043,-8.885],.014);
 }
 b(ivory,-.479,2.87,-8.997,.276,.381,.03,.01);
 b(m.sand,-.479,2.732,-9.016,.274,.023,.004);
 b(0xc88935,.70,3.35,-8.5,.074,.136,.076,.014);
 b(chrome,.70,3.443,-8.5,.032,.046,.039);
 b(chrome,.70,3.466,-8.539,.022,.011,.08);
 solid(main,0,-8.70,1.72,.61);
 b(marble,0,3.55,-10.46,1.758,2.283,.063);
 b(marble,0,2.432,-10.087,1.79,.043,.744);
 b(m.glass,0,3.508,-9.742,1.753,2.11,.019);
 b(marble,-.892,3.549,-10.099,.049,2.272,.753);
 b(chrome,.1,3.534,-9.721,.024,.353,.024);
 for(const x of [-.874,0,.874])b(chrome,x,3.50,-9.741,.017,2.10,.018);
 for(const y of [2.462,4.556])b(chrome,0,y,-9.741,1.766,.017,.018);
 rod(chrome,[.157,4.67,-10.08],[.157,4.542,-10.08],.017);
 rod(chrome,[.157,4.55,-10.08],[.157,4.533,-10.08],.158,22);
 rod(chrome,[-.818,3.146,-10.06],[-.818,4.354,-10.06],.017);
 rod(chrome,[-.804,4.31,-10.06],[-.656,4.337,-10.06],.014);
 rod(chrome,[-.68,4.325,-10.06],[-.641,4.311,-10.06],.057);
 b(lacquer,-.858,3.505,-10.282,.034,.282,.275);
 rod(chrome,[-.843,3.51,-10.282],[-.785,3.51,-10.282],.041);
 solid(main,0,-9.742,1.80,.049);
 solid(main,-.89,-10.1,.054,.79);
 b(ivory,-1.479,2.628,-10.199,.329,.377,.319,.086);
 ball(ivory,-1.479,2.778,-10.149,.201,.096,.262);
 ball(m.leather,-1.479,2.86,-10.138,.211,.039,.269);
 b(chrome,-1.479,3.313,-10.456,.135,.065,.045);
 solid(main,-1.479,-10.154,.436,.562);

 // The four lower berths share a central landing. VIPs are athwartships,
 // twins face aft, per the five-cabin general arrangement.
 b(carpet,0,-.038,-2.05,5.68,.076,8.9);
 panel(0,0,2.37,5.65,.06);
 panel(0,0,-6.463,5.65,.067);
 panel(0,0,1.085,.063,2.559,walnut);
 panel(0,0,-5.413,.062,2.055,m.leather);
 // Lower side glazing, opening ports and their reveals.
 function window(sign,center,width){
   const x=2.779*sign;
   for(const z of [center-width/2,center+width/2])b(lacquer,x,1.295,z,.065,1.225,.036);
   for(const y of [.744,1.868])b(lacquer,x,y,center,.073,.03,width);
   for(let i=0;i<27;i++)b(walnut,x*.992,.768+i*.041,center,.019,.004,width);
   for(const z of [center+width*.35,center-width*.35])b(oak,x*.992,1.29,z,.014,1.116,.006);
   const port=mesh(chrome,new T.TorusGeometry(.151,.019,6,24));
   port.position.set(x,1.28,center+width*.22);port.rotation.y=Math.PI/2;
 }
 function doorway(sign,z){
   const x=1.408*sign;
   for(const side of sides){
     b(lacquer,x+side*.49,1.039,z,.047,2.077,.148);
     b(chrome,x+side*.462,1.040,z,.009,2.076,.112);
   }
   b(lacquer,x,2.042,z,1.022,.061,.146);
   b(oak,x,2.146,z,1.021,.14,.128);
   b(light,x,.006,z,.955,.012,.023);
 }
 for(const s of sides){
   b(oak,2.789*s,.371,-2.05,.067,.742,8.79);
   b(oak,2.789*s,2.043,-2.05,.067,.345,8.79);
   for(const [lo,hi] of [[-6.434,-5.99],[-4.813,-.769],[1.134,2.344]])
     b(oak,2.789*s,1.303,(lo+hi)/2,.067,1.182,hi-lo);
   window(s,.183,1.91);window(s,-5.401,1.18);
   solid(0,2.787*s,-2.05,.076,8.8);
   // VIP rooms and washstand recess aft.
   panel(0,2.342*s,-2.207,.906,.082);
   panel(0,.743*s,-2.207,.337,.082);
   doorway(s,-2.207);
   const vip=berth(s*2.755,0,1.03,-s*Math.PI/2);
   vip.box(m.leather,0,.369,.029,2.50,.732,.062,.02);
   vip.mattress(0,1.38,1.814);
   for(const side of sides)vip.lamp(side*.934);
   for(const x of [1.23,2.364])for(const z of [-1.46,1.78])spot(s*x,2.213,z);
   // Framed monochrome study of the sail curves.
   const ax=2.297*s;
   b(ivory,ax,1.41,-2.142,.697,.742,.048);
   b(m.black,ax,1.41,-2.113,.517,.562,.012);
   for(let i=-3;i<4;i++){
     const line=b(m.leather,ax,1.41+.054*i,-2.105,.452-Math.abs(i)*.056,.011,.004);
     line.rotation.z=s*(.374-i*.057);
   }
   b(walnut,2.572*s,1.08,-1.761,.389,2.149,.766,.015);
   b(lacquer,2.371*s,1.077,-1.761,.024,2.143,.025);
   b(gold,2.36*s,1.013,-1.673,.027,.216,.023);
   solid(0,2.56*s,-1.76,.405,.778);
   // Move the small washbasin to the aft partition to widen the path
   // beside the companionway at foot level.
   b(walnut,.514*s,.485,2.121,.847,.844,.391,.017);
   b(marble,.514*s,.928,2.120,.86,.070,.417,.02);
   ball(ivory,.514*s,.981,2.105,.227,.056,.147);
   rod(chrome,[.514*s,.937,2.27],[.514*s,1.124,2.27],.017);
   rod(chrome,[.514*s,1.124,2.27],[.514*s,1.124,2.1],.016);
   b(chrome,.514*s,1.543,2.305,.834,.862,.017);
   solid(0,.51*s,2.117,.879,.427);
   // Sliding entry frames, wood-lined lockers either side of the landing.
   panel(0,2.326*s,-4.383,.91,.078,m.leather);
   panel(0,.459*s,-4.383,.905,.078,m.leather);
   doorway(s,-4.383);
   b(walnut,2.532*s,1.097,-3.294,.438,2.178,2.049,.016);
   for(let i=0;i<3;i++){
     const z=-2.606-.678*i;
     b(oak,2.295*s,1.098,z,.03,2.092,.667);
     b(chrome,2.266*s,1.112,z-.204,.04,.145,.024);
     b(light,2.286*s,.042,z,.02,.012,.662);
   }
   solid(0,2.505*s,-3.294,.48,2.066);
   spot(1.414*s,2.213,-2.778);spot(1.414*s,2.213,-3.93);
   // Twins with a shared lamp, bronze table inset and ceiling locker.
   const twin=berth(s*1.398,0,-6.377,0);
   twin.box(m.sand,0,.436,.036,2.694,.863,.064,.023);
   twin.box(oak,0,1.31,.019,2.695,.92,.031);
   for(const side of sides)twin.mattress(side*.841,.797,1.812,true);
   twin.box(walnut,0,.247,.191,.704,.477,.371,.026);
   twin.box(lacquer,0,.49,.196,.742,.026,.412,.012);
   twin.box(m.leather,0,.531,.201,.223,.052,.21,.025);
   twin.box(gold,0,.558,.20,.192,.009,.181,.004);
   twin.lamp(0,true);
   solid(0,s*1.398,-6.189,.751,.411);
   twin.box(m.leather,0,1.964,.262,2.691,.445,.516,.115);
   twin.box(lacquer,0,1.980,.512,2.329,.27,.032,.016);
   twin.box(ivory,0,1.979,.536,2.312,.25,.026,.013);
   spot(1.393*s,2.209,-4.848);
 }
}

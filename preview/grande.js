// Grande 27M, five-cabin arrangement. Local metres: +x starboard, +z aft.
// Stations read from the builder's plans, section heights estimated from photos.
// The foredeck and helm share a walkable level. See the tour notes for scope.
import * as T from 'three';

export function buildGrande({m,box,mesh,rod,ball,block}){
 const {hull,teak,chrome,light,navy,black,tint,glass,ivory}=m;
 const {sin,cos,PI}=Math;
 const white=ivory;
 const sides=[-1,1];
 // Loft directly between profile lines. UVs on horizontal surfaces are
 // continuous in yacht coordinates, including either side of the stairs.
 function strip(mat,a,b,n,profile,deck=false){
   const pos=[],uv=[],idx=[];
   for(let i=0;i<=n;i++){
     for(const p of profile(a+(b-a)*i/n)){
       pos.push(...p);
       uv.push(deck?p[0]*.57+.5:p[2],deck?p[2]*.30+.5:p[1]);
     }
     const j=i*2;
     if(i)idx.push(j-2,j-1,j,j,j-1,j+1)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(idx);g.computeVertexNormals();mesh(mat,g);
 }
 function quad(mat,a,b,c,d){
   strip(mat,0,1,1,t=>t?[d,c]:[a,b])
 }
 function panel(mat,x,profile){
   const shape=new T.Shape(profile.map(([z,y])=>new T.Vector2(z,y)));
   mesh(mat,new T.ShapeGeometry(shape).rotateY(-PI/2).translate(x,0,0))
 }
 function path(mat,points,r=.017){
   for(let i=1;i<points.length;i++)rod(mat,points[i-1],points[i],r,8)
 }
 const samples=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
 function rail(feet,rise=.94,lean=.04){
   const at=(p,h)=>[p[0]+Math.sign(p[0])*lean*h,p[1]+h*rise,p[2]];
   for(const p of feet){
     rod(chrome,p,at(p,1),.021);
     ball(chrome,...p,.045,.026,.045)
   }
   for(const h of [.36,.64,1])path(chrome,feet.map(p=>at(p,h)),h===1?.026:.009)
 }
 function stairs(x,width,z0,z1,y0,y1,count){
   const step=(z0-z1)/count,h=(y1-y0)/count;
   for(let j=0;j<count;j++){
     const z=z0-step*(j+.5),y=y0+h*(j+.62);
     box(white,x,y-h*.5-.03,z,width,h+.012,step+.006);
     box(teak,x,y-.018,z,width*.96,.036,step+.018,.009);
     rod(chrome,[x-width*.47,y-.02,z+step*.5],[x+width*.47,y-.02,z+step*.5],.011);
     if(!(j%2))box(light,x,y-.092,z+step*.5+.005,width*.48,.013,.008)
   }
   for(const s of sides){
     const u=x+s*width*.5;
     const flight=[0,.48,1].map(t=>[u,y0+h*.15+(y1-y0)*t,z0+t*(z1-z0)]);
     rail(flight,.89,0);
     path(white,flight,.045);
   }
 }
 // Fine entry forward, hard chine, parallel body at the cabin lights.
 function beam(z){
   const v=Math.max(0,(-z-3.7)/9.69);
   return Math.max(.03,3.295-.20*(Math.max(0,z-6)/7.4)**2-1.84*v*v-1.42*v**7)
 }
 const edge=(z,y)=>Math.max(.018,beam(z)-Math.max(0,2.38-y)*.079);
 const chineY=z=>.29+.13*(Math.max(0,-z)/13.39)**4;
 // Freeboard varies along the swim steps and the flared bow shoulders.
 const aft=y=>12.69-.95*Math.max(0,y-.59);
 const stem=y=>Math.max(-13.39,-12.2-.44*y);
 const cut=(z,y)=>Math.max(stem(y),Math.min(aft(y),z));
 // Panels meet on shared stations, leaving real apertures for the staterooms.
 for(const s of sides){
   function skin(mat,z0,z1,y0,y1,extra=0,n=16){
     strip(mat,z0,z1,n,z=>[y0,y1].map(y=>{
       const u=cut(z,y);
       return [s*(edge(u,y)+extra),y,u]
     }))
   }
   const chine=z=>[s*edge(z,chineY(z)),chineY(z),z];
   const turn=z=>[s*edge(z,-.22)*.985,-.22,z];
   strip(navy,-12.32,12.69,44,z=>[[0,-1.32+1.31*Math.pow(Math.max(0,-z/12.33),7),z],turn(z)]);
   strip(navy,-12.32,12.69,44,z=>[turn(z),chine(z)]);
   strip(white,-12.32,12.69,44,z=>[chine(z),[s*edge(z,.58),.58,cut(z,.58)]]);
   for(const y of [.309,.55,2.25,2.33]){
     path(y===.309?navy:chrome,samples(42,t=>{
       const z=stem(y)+(aft(y)-stem(y))*t;
       return [s*(edge(z,y)+.007),y,z]
     }),y===2.25?.025:.018)
   }
   skin(hull,-13.39,12.7,.58,.68,0,48);
   skin(hull,-13.39,12.7,1.91,2.40,0,48);
   skin(hull,-13.39,-6.50,.68,1.91);
   skin(hull,2.4,12.7,.68,1.91);
   // Light wells line up with the lower-deck joinery and its Venetian blinds.
   for(const [a,b] of [[-6.5,-5.99],[-4.813,-.769],[1.134,2.4]])
     skin(hull,a,b,.68,1.91,0,9);
   for(const [a,b] of [[-5.99,-4.813],[-.769,1.134]]){
     skin(tint,a,b,.68,1.91,0,9);
     for(const y of [.68,1.91])
       strip(black,a,b,8,z=>[[s*edge(z,y),y,z],[s*2.78,y,z]]);
     for(const z of [a,b]){
       quad(black,[s*edge(z,.68),.68,z],[s*2.78,.68,z],
         [s*2.78,1.91,z],[s*edge(z,1.91),1.91,z]);
       skin(black,z-.029,z+.029,.68,1.91,.008,1)
     }
   }
   // Engine-room vent and small blind port on the machinery side.
   skin(black,1.518,2.277,.80,1.88,.018,4);
   for(let i=0;i<8;i++)skin(hull,1.518,2.277,.86+i*.13,.886+i*.13,.024,4);
   // Inset black glazing for the triangular portlight band.
   for(const z of [-2.13,3.04,5.12,-9.25,-9.83]){
     const x=s*edge(z,1.44);
     const slope=(edge(z+.1,1.44)-edge(z-.1,1.44))*5;
     ball(black,x+s*.012,1.44,z,.043,.147,.147).rotation.y=-s*Math.atan(slope);
     const rim=samples(16,t=>{const q=z+.152*cos(t*2*PI),y=1.44+.152*sin(t*2*PI);
       return [s*(edge(q,y)+.028),y,q]});
     path(chrome,rim,.014)
   }
   // Stern quarter hawse and bow anchor pocket.
   skin(black,8.05,10.29,1.63,1.88,.011,4);
   skin(chrome,8.12,10.25,1.84,1.884,.016,4);
   skin(black,-11.55,-10.91,.92,1.8,.025,5);
   rod(chrome,[s*(edge(-11.5,1.42)+.17),1.7,-11.5],[s*(edge(-11.07,1.12)+.17),1.12,-11.07],.058);
   rod(chrome,[s*(edge(-11.45,1.19)+.14),1.2,-11.45],[s*(edge(-10.97,1.19)+.11),1.2,-10.97],.06);
   // The stair flights are recessed into the transom on each side.
   strip(hull,-.55,.58,4,y=>[[s*edge(aft(y),y),y,aft(y)],[0,y,aft(y)]]);
   strip(hull,.58,2.4,8,y=>[[s*2.03,y,aft(y)],[0,y,aft(y)]]);
   strip(hull,.58,2.4,8,y=>[[s*edge(aft(y),y),y,aft(y)],[s*2.95,y,aft(y)]]);
   for(const x of [2.03,2.95]){
     strip(white,.58,2.4,8,y=>[[s*x,y,aft(y)],[s*x,y,aft(y)-.58]])
   }
   strip(hull,.18,2.40,12,y=>[[s*edge(stem(y),y),y,stem(y)],[0,y,stem(y)]]);
 }
 // A warm row over the transom and four submerged stern lights.
 // One documented Grande fit-out, with estimated mounting centres.
 for(let i=-2;i<=2;i++){
   const z=aft(2.18)+.046,x=i*.72;
   box(chrome,x,2.18,z,.146,.052,.112,.017);
   box(light,x,2.151,z+.024,.114,.011,.083,.004)
 }
 for(const x of [-2.16,-.72,.72,2.16]){
   rod(chrome,[x,-.19,12.68],[x,-.19,12.719],.11,16);
   rod(0x67a9bb,[x,-.19,12.72],[x,-.19,12.733],.083,16)
 }
 // Hydraulically lowered platform shown in its raised position.
 box(white,0,.405,12.64,6.07,.29,1.50,.137);
 box(teak,0,.561,12.64,5.92,.038,1.37,.017);
 for(const s of sides){
   stairs(s*2.49,.92,12.56,10.82,.58,2.4,8);
   rod(chrome,[s*1.92,.65,12.5],[s*1.92,2.33,10.97],.032);
   rod(chrome,[s*3.07,.69,12.5],[s*3.16,2.48,10.79],.032)
 }
 // Tender garage door and transom detailing, following the transom rake.
 for(const [x0,x1,y0,y1] of [[-1.92,-1.88,.69,2.21],[1.88,1.92,.69,2.21],[-1.92,1.92,.69,.73],[-1.92,1.92,2.19,2.23]]){
   quad(black,[x0,y0,aft(y0)+.01],[x1,y0,aft(y0)+.01],[x1,y1,aft(y1)+.01],[x0,y1,aft(y1)+.01])
 }
 for(const s of sides)rod(chrome,[s*1.6,1.66,aft(1.66)+.06],[s*.72,1.66,aft(1.66)+.06],.033);

 // Deck slabs with open stairwells. Surface and soffit follow the same outline.
 const mainHalf=z=>Math.min(beam(z)-.026,z>10.82?1.995:3.28);
 const upperHalf=z=>Math.min(z<=-4.6?2.72:z>-.55?2.56:2.29,beam(z)-.05);
 function slab(y,d,half,z0,z1,gap){
   const slices=12;
   for(const s of sides){
     const spans=z=>{
       const edge=half(z);
       if(!gap)return [0,s*edge];
       if(gap[1]<0&&s===1)return [gap[1],edge];
       return [s<0?gap[0]:gap[1],s*edge]
     };
     for(const h of [y,y-d]){
       strip(h===y?teak:white,z0,z1,slices,z=>spans(z).map(x=>[x,h,z]),true)
     }
   }
   if(gap)for(const x of gap)quad(white,[x,y,z0],[x,y,z1],[x,y-d,z1],[x,y-d,z0]);
 }
 slab(2.40,.18,mainHalf,-10.55,-3.6);
 slab(2.40,.18,mainHalf,-3.6,-.2,[-.6,.6]);
 slab(2.40,.18,mainHalf,-.2,10.82);
 box(teak,0,2.31,10.985,3.99,.18,.33);
 slab(4.96,.24,upperHalf,-11.94,-4.55);
 slab(4.96,.24,upperHalf,-4.55,5.65);
 slab(4.96,.24,upperHalf,5.65,8.5,[-2.35,-1.28]);
 slab(4.96,.24,upperHalf,8.5,11);
 for(const [x,d,z,w,y] of [[0,1.2,-3.6,.18,2.31],[0,1.2,-.2,.18,2.31],[-1.815,1.07,5.65,.24,4.84],[-1.815,1.07,8.5,.24,4.84]]){
   box(white,x,y,z,d,w,.025)
 }
 stairs(-1.815,1.07,8.5,5.65,2.4,4.96,11);
 rail([[-1.28,4.96,5.67],[-1.28,4.96,7],[-1.28,4.96,8.5],[-2.35,4.96,8.5]],.94,0);

 // Salon glazing sits behind the open side passages. A swept, continuous
 // side-band rises to the wheelhouse and runs back to the stern quarter.
 for(const s of sides){
   box(white,s*2.24,2.51,1.005,.105,.22,11.91);
   box(black,s*2.24,4.67,1.005,.12,.11,11.91);
   quad(tint,[s*2.24,2.62,-4.95],[s*2.24,2.62,6.96],[s*2.24,4.622,6.96],[s*2.24,4.622,-4.95]);
   for(const z of [-4.93,-3.5,-1.85,-.08,1.62,3.35,5.24,6.94]){
     box(black,s*2.24,3.62,z,.095,2.04,.049);
     box(chrome,s*2.296,3.62,z,.012,2.04,.014)
   }
   for(const y of [2.624,4.602])box(chrome,s*2.28,y,1.005,.032,.022,11.88);
   box(white,s*2.24,3.52,-4.95,.26,2.36,.11);
   // Enclosed bottom of the sloping stair and lighter forward dressing area.
   stairs(s*2.759,.923,-.6,-4.6,2.40,4.96,13);
   panel(white,s*2.299,[[-4.63,2.4],[-.6,2.4],[-4.63,4.94]]);
   // Cockpit buttresses share the rake of the supports below the hardtop.
   for(const x of [2.38,2.52]){
     panel(white,s*x,[[7.91,2.4],[8.93,2.4],[7.15,4.73],[5.98,4.73]]);
     panel(navy,s*(x+.009),[[7.61,2.42],[7.92,2.42],[6.01,4.69],[5.63,4.69]])
   }
   for(const z of [7.91,8.93])quad(white,[s*2.38,2.4,z],[s*2.52,2.4,z],
     [s*2.52,4.73,z-1.91],[s*2.38,4.73,z-1.91]);
   rod(chrome,[s*2.04,2.42,10.43],[s*2.04,4.75,10.43],.043);
   // Lower gunwale features a recessed panel next to the lounge.
   const lip=z=>z>10.28?3.11-(z-10.28)*.91:z>5.55?3.11:z>3.20?2.68:3.11;
   for(const [a,b] of [[-.75,3.2],[3.2,5.55],[5.55,10.28],[10.28,10.87]]){
     const level=z=>lip(T.MathUtils.clamp(z,a+.0001,b-.0001));
     strip(hull,a,b,8,z=>[[s*beam(z),2.39,z],[s*beam(z),level(z),z]]);
     strip(white,a,b,8,z=>[[s*(beam(z)-.104),2.39,z],[s*(beam(z)-.104),level(z),z]]);
     strip(chrome,a,b,8,z=>[[s*beam(z),level(z),z],[s*(beam(z)-.104),level(z),z]])
   }
   for(const z of [3.2,5.55])box(chrome,s*(beam(z)-.052),2.90,z,.104,.432,.024);
   rail(samples(10,t=>{const z=-.61+t*10.9;return [s*(beam(z)-.06),2.57,z]}),.94,0);
   // Owner's suite windows, divided by the mid-height chrome spray rail.
   for(const [a,b,mat] of [[2.4,2.77,hull],[2.77,4.52,tint],[4.52,4.78,white]])
     box(mat,s*2.36,(a+b)/2,-6.635,.064,b-a,3.37);
   for(const z of [-8.28,-6.69,-5.03])box(black,s*2.36,3.63,z,.083,1.86,.056);
   for(const y of [2.78,4.5])box(chrome,s*2.36,y,-6.635,.086,.028,3.37);
   quad(white,[s*2.36,2.4,-8.32],[s*2.08,2.4,-10.55],[s*2.08,4.76,-10.55],[s*2.36,4.76,-8.32]);
   // Triangular side coamings following each outside companionway.
   const station=(z,y)=>[s*beam(z),y,z];
   const shoulder=z=>Math.min(4.96,3.11+.471*(-z-.75));
   const cap=z=>z<-11.94?4.96+(z+11.94)*.78:4.96;
   strip(hull,-4.69,-.75,9,z=>[station(z,2.385),station(z,shoulder(z))]);
   // Forward hull sides have a matching aperture through both skins.
   for(const [a,b] of [[-13.39,-8.32],[-8.32,-4.98],[-4.98,-4.69]]){
     const low=a===-8.32?2.64:3.71;
     strip(hull,a,b,22,z=>[station(z,2.39),station(z,low)]);
     strip(a===-8.32?tint:white,a,b,22,z=>[station(z,low),station(z,Math.min(4.54,cap(z)))]);
     strip(white,a,b,22,z=>[station(z,Math.min(4.54,cap(z))),station(z,cap(z))]);
     path(chrome,samples(17,t=>station(a+(b-a)*t,low)),.014)
   }
   // Clear the gap between the two window bands for a view outside.
   for(const y of [2.64,4.54])
     strip(hull,-8.32,-4.98,9,z=>[[s*2.37,y,z],station(z,y)]);
   for(const z of [-8.32,-4.98])
     quad(black,[s*2.37,2.64,z],station(z,2.64),station(z,4.54),[s*2.37,4.54,z]);
   const end=-9.37;
   for(const r of [.145,.174]){
     const p=samples(16,t=>station(end+r*cos(t*PI*2),3.975+r*sin(t*PI*2)));
     path(chrome,p,.018)
   }
   ball(black,s*beam(end),3.975,end,.037,.151,.151).rotation.y=-s*.24;
   strip(white,-13.39,-11.94,24,z=>[[0,cap(z),z],station(z,cap(z))]);
   strip(teak,-11.94,-4.60,30,z=>[[s*(upperHalf(z)-.003),4.959,z],station(z,4.96)],true);
   box(teak,s*2.738,4.878,-4.61,.98,.162,.14);

   // Folded flybridge edge, interior wash and overhead trim.
   strip(white,-4.6,11,38,z=>[[s*upperHalf(z),4.719,z],[s*upperHalf(z),4.958,z]]);
   strip(white,-4.6,11,38,z=>[[s*upperHalf(z),4.74,z],[s*(upperHalf(z)+.066),4.84,z]]);
   strip(white,-4.6,11,38,z=>[[s*(upperHalf(z)+.066),4.84,z],[s*upperHalf(z),4.975,z]]);
   for(const z of [-3.27,-.94,.85,2.9,4.78,6,7.5,9.05,10.35]){
     if(s<0&&z>5.5&&z<8.6)continue;
     rod(black,[s*1.85,4.719,z],[s*1.85,4.705,z],.082,12);
     rod(light,[s*1.85,4.704,z],[s*1.85,4.698,z],.063,12)
   }
   const foot=samples(14,t=>{const z=-4.40+t*15.30;return [s*(upperHalf(z)-.052),4.96,z]});
   rail(foot,.878,.012);
   const bowPoints=samples(8,t=>{const z=-11.94+t*7.33;return [s*(beam(z)-.164),4.96,z]});
   rail(bowPoints,.83,.119);
   rod(chrome,[s*.63,4.288,-12.8],[s*.63,4.96,-12.8],.021);
   path(chrome,[bowPoints[0].map((v,i)=>v+[s*.12,.83,0][i]),[s*.63,4.96,-12.8],[0,4.90,-13.22]],.033);
 }
 box(white,0,3.54,-10.55,4.17,2.36,.09);
 box(white,-1.774,2.96,6.96,1,1.14,.105);
 box(white,0,4.83,11.002,5.12,.254,.124,.054);
 rail(samples(4,t=>[-2.513+t*5.026,4.96,10.90]),.878,0);

 // Forward lounge, two-tone piped sunbeds, helm-facing cushions and fairleads.
 block(4.96,-1.32,1.32,-10.8,-8.1);
 block(4.96,-1.62,1.62,-7.15,-5.8);
 box(white,0,5.105,-9.45,2.66,.30,2.7,.092);
 box(white,0,5.146,-6.34,3.18,.38,1.08,.135);
 box(white,0,5.405,-5.892,3.12,.71,.21,.09);
 for(let j=-1;j<=1;j++){
   const x=j*.875;
   box(m.ivory,x,5.349,-9.45,.869,.225,2.67,.083);
   box(m.ivory,x,5.49,-8.411,.843,.117,.506,.057);
   box(m.sand,j*.945,5.411,-6.488,.932,.21,.752,.09);
   box(m.ivory,j*.945,5.677,-6.036,.932,.438,.174,.069).rotation.x=.14
 }
 for(const s of sides){
   box(white,s*1.5,5.243,-6.48,.21,.571,1.22,.097);
   box(m.gold,s*.835,5.657,-6.264,.395,.369,.155,.061,s*.175).rotation.x=.207;
   rod(chrome,[s*1.52,5.26,-10.56],[s*1.52,5.26,-8.44],.026);
   for(const z of [-10.56,-8.44])rod(chrome,[s*1.52,4.96,z],[s*1.52,5.26,z],.022);
   for(const [z,r] of [[-11.53,.175],[-11.04,.107]])rod(chrome,[s*.89,4.953,z],[s*.89,5.076,z],r,16);
   rod(chrome,[s*.89,5.067,-11.53],[s*.89,5.167,-11.53],.118,16);
   rod(chrome,[s*.89,5.139,-11.53],[s*.89,5.188,-11.53],.16,16);
   rod(chrome,[s*1.30,5.082,-11.7],[s*1.30,5.082,-11.2],.036);
   for(const z of [-11.55,-11.36])rod(chrome,[s*1.30,4.96,z],[s*1.30,5.09,z],.035)
 }
 box(white,0,4.983,-11.433,1.11,.046,.826,.02);
 box(teak,0,5.011,-11.433,1.064,.018,.786,.009);
 box(chrome,0,5.022,-11.207,.165,.014,.054);

 // Raised wheelhouse. Each windscreen panel has a separate frame and
 // shared curved header. Keep sightlines open at sitting and standing eye heights.
 const wind=(u,h)=>[(1.72-.16*h)*u,5.69+1.43*h,-4.38+.97*h+.38*u*u];
 for(const s of sides){
   const sill=[s*1.72,5.69,-4],top=[s*1.56,7.12,-3.03];
   quad(glass,sill,top,[s*1.56,7.12,1.45],[s*1.72,5.69,1.45]);
   // Glazing spans a flush reveal. The upper edge crowns gently amidships.
   box(white,s*1.68,5.314,-1.28,.12,.728,5.44);
   box(black,s*1.681,5.687,-1.28,.136,.066,5.44);
   for(const z of [-3.94,-2.44,-.58,1.43]){
     const high=z< -3?-3.03:z+.173;
     rod(black,[s*1.72,5.66,z],[s*1.56,7.14,high],.057,8)
   }
   quad(white,[s*1.565,6.991,-3.04],[s*1.565,7.206,-3.04],[s*1.565,7.206,1.57],[s*1.565,6.991,1.57]);
   panel(white,s*1.587,[[-3.13,7.022],[.44,6.82],[1.49,6.77],[1.49,7.14],[-3.13,7.17]]);
   // Aft corner of the flybridge ties into its broad swept arch.
   for(const x of [2.305,2.53]){
     panel(white,s*x,[[1.31,4.972],[3.34,4.972],[6.92,7.096],[5.96,7.096],[4.65,6.693],[2.84,5.73]]);
     panel(black,s*(x+.008),[[1.63,4.996],[3.35,4.996],[6.75,7.009],[5.55,6.744],[4.05,6.04]])
   }
   quad(white,[s*2.305,4.973,3.34],[s*2.53,4.973,3.34],[s*2.53,7.125,6.92],[s*2.305,7.125,6.92]);
   path(chrome,[[s*2.535,4.982,1.405],[s*2.535,5.721,2.84],[s*2.535,6.693,4.65],[s*2.535,7.096,5.96]],.023);
   rod(chrome,[s*2.281,4.96,.239],[s*2.317,7.156,.239],.045);
   // Starboard green, port red.
   box(black,s*2.551,5.21,2.224,.054,.137,.266,.023);
   box(s>0?0x1aab79:0xb92622,s*2.585,5.23,2.205,.036,.061,.183,.014);
 }
 strip(white,-1,1,24,u=>[wind(u,0),[1.72*u,4.965,-4.38+.38*u*u]]);
 strip(glass,-1,1,24,u=>[wind(u,0),wind(u,1)]);
 strip(white,-1,1,24,u=>[wind(u,1),[1.56*u,7.25,-3.41+.38*u*u]]);
 for(const t of [0,1])path(black,samples(18,v=>wind(v*2-1,t)),.054);
 for(const u of [-1,-.535,.535,1])rod(black,wind(u,0),wind(u,1),.05,8);
 for(const u of [-.757,-.259,.259,.757]){
   const base=wind(u,.02),tip=wind(u-.085,.45);
   base[2]-=.038;tip[2]-=.043;
   rod(black,base,tip,.011);
   const p0=wind(u-.105,.11),p1=wind(u-.046,.753);
   p0[2]-=.044;p1[2]-=.044;
   rod(black,p0,p1,.018)
 }
 strip(white,-1,1,18,u=>[wind(u,1),[1.56*u,7.12,1.492]]);
 strip(white,-1,1,18,u=>[[1.56*u,7.25,-3.41+.38*u*u],[1.56*u,7.25,1.492]]);
 box(white,0,7.147,1.478,3.206,.208,.067,.03);
 for(const z of [-2.522,-.94,.587]){
   for(const s of sides)rod(light,[s*.921,7.112,z],[s*.921,7.095,z],.041,12)
 }
 // Molded canopy with an open skylight and laminated leading and trailing edges.
 const crown=x=>7.215+.153*(1-(x/2.7)**2);
 function canopy(x0,x1,f,g){
   for(const dy of [-.183,0])
     strip(white,x0,x1,18,x=>[[x,crown(x)+dy,f(x)],[x,crown(x)+dy,g(x)]]);
   for(const z of [f,g])
     strip(white,x0,x1,18,x=>[[x,crown(x)-.183,z(x)],[x,crown(x),z(x)]]);
   for(const x of [x0,x1]){
     const y=crown(x);
     quad(white,[x,y-.183,f(x)],[x,y,f(x)],[x,y,g(x)],[x,y-.183,g(x)])
   }
 }
 const lead=x=>-.59+.062*x*x,trail=x=>7.52-.045*x*x;
 canopy(-1.623,1.623,lead,()=>1.516);
 canopy(-1.623,1.623,()=>5.21,trail);
 for(const s of sides){
   canopy(s*1.623,s*2.679,lead,trail);
   for(const x of [1.681,2.561]){
     const z0=lead(x),z1=trail(x);
     rod(chrome,[s*x,crown(x)-.181,z0],[s*x,crown(x)-.181,z1],.021)
   }
   for(const z of [.97,2.188,3.4,4.682,5.824,6.895])
     rod(light,[s*1.992,7.086,z],[s*1.992,7.064,z],.047);
   // Twin satellite radomes atop the aft band.
   const x=s*1.632;
   rod(chrome,[x,7.26,6.39],[x,7.42,6.39],.333,20);
   rod(white,[x,7.414,6.39],[x,7.598,6.39],.394,20);
   ball(white,x,7.578,6.39,.396,.479,.396);
   rod(white,[s*2.177,7.29,6.95],[s*2.177,7.592,6.95],.057);
   rod(chrome,[s*2.177,7.537,6.95],[s*2.177,9.348,6.95],.014,6)
 }
 // Radar bar, mast, signal lamps, aerial and horn.
 box(white,0,7.699,6.785,.261,.76,.262,.067).rotation.x=.206;
 box(white,0,8.052,6.859,.483,.194,.391,.061);
 box(white,0,8.221,6.889,1.977,.152,.149,.047,-.21);
 rod(chrome,[0,7.42,6.039],[0,9.267,6.039],.044);
 rod(chrome,[0,9.237,6.039],[0,9.873,6.039],.013);
 for(const y of [8.101,8.795,9.19]){
   rod(chrome,[0,y,6.034],[0,y,5.749],.023);
   rod(light,[0,y,5.749],[0,y+.117,5.749],.064)
 }
}

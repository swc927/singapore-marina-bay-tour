import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {piers,retailPlan} from './gallery.js';
import {createShoppes,followRoute} from './mallwalk.js';
import list from './retailguide.json' with {type:'json'};

const plan=retailPlan(list),mall=createShoppes(plan);
const entrance=key=>mall.entrance(key).position;
const start=entrance('gallery');
const keys=[...plan.keys(),...piers.map(p=>p.key)];
assert.equal(plan.size,243);
assert.equal(new Set(keys).size,245);
assert.equal(keys.length,list.length);
assert.equal(mall.directions(start,'missing-shop'),null);

function near(actual,expected,context,tol=.045){
 if(!(actual.distanceTo(expected)<tol)){
   assert.fail(context+' reached ['+actual.toArray()+'] instead of ['+expected.toArray()+']')
 }
}
function directions(from,key){
 const path=mall.directions(from,key);
 assert.ok(path?.length,'No route from ['+from.toArray()+'] to '+key);
 return path
}
function arrival(q,key){
 const s=plan.get(key);
 if(s){
   assert.equal(mall.label(q),s.name+' · '+s.id);
   assert.ok((q.x-s.x)*s.dir>2&&Math.abs(q.z-s.z)<.13&&Math.abs(q.y-s.y)<.01,
     'Guide must enter '+key+' and clear its door')
 }else if(key==='apple'||key==='lv'){
   assert.equal(mall.mainExit(q),key+'-door');
   assert.equal(q.y,0);
   assert.doesNotMatch(mall.label(q),/bridge|boardwalk/i)
 }else if(key==='gallery'){
   // Walk to mall leads inside L1. The entrance spawn is on the promenade.
   near(q,new Vector3(11.68,0,0),key,.125);
   assert.match(mall.label(q),/L1/)
 }else if(key.endsWith('-door')){
   const pier=piers.find(p=>key===p.key+'-door');
   near(q,new Vector3(11.68,-10,pier.z),key,.125);
   assert.match(mall.label(q),/Canal/)
 }
}

// Exercise the collision sampler on every leg in each direction. Replan
// the return from the actual position inside each shop.
for(const key of keys){
 let q=start.clone();
 for(const dest of [key,'gallery']){
   for(const point of directions(q,dest)){
     q=mall.move(q,point);
     near(q,point,key+' en route to '+dest)
   }
   arrival(q,dest)
 }
 near(mall.move(q,start),start,key+' on the way back to the gallery entrance')
}

// Replay the walking velocity damping from visitor.js. The guide supplies
// horizontal steering only. Use the physical floor for the height each frame.
function guided(from,key,dt=1/30){
 const path=directions(from,key),goal=path.at(-1),guide=followRoute(path);
 const velocity=new Vector3(),seen=new Set();
 let q=from.clone();
 for(let frame=0;frame<40000;frame++){
   const g=guide.steer(q,dt);
   if(!g)break;
   if(frame===5)guide.unlock();
   if(frame>5)assert.equal(g.aim,false);
   assert.ok(Number.isFinite(g.yaw)&&Number.isFinite(g.pitch));
   assert.equal(g.velocity.y,0);
   velocity.lerp(g.velocity,1-Math.exp(-16*dt));
   if(velocity.length()<.012)velocity.setScalar(0);
   const next=mall.move(q,q.clone().addScaledVector(velocity,dt));
   assert.ok(next.distanceTo(q)<4.6*dt,'Position jump walking to '+key);
   q=next;
   if(frame%4===0)seen.add(mall.label(q))
 }
 assert.ok(!guide.blocked,'Guide blocked walking to '+key+' at ['+q.toArray()+']');
 near(q,goal,'Guided route to '+key,.12);
 arrival(q,key);
 return {q,seen}
}
for(const [key,labels] of [
 ['apple',['Apple · Escalators','Apple · The Avenue']],
 ['lv',['Island Maison · Travelator','Island Maison · Art passage','Island Maison · Bookstore']]
]){
 const out=guided(entrance(key),key+'-door'),back=guided(out.q,key,1/60);
 for(const label of labels){
   assert.ok(out.seen.has(label)&&back.seen.has(label),'Expected both directions through '+label)
 }
}
for(const [origin,...stops] of [
 ['lv','apple-door','apple','lv-door','lv'],
 ['gallery','upper','Dior','Zara','mezzanine','Moncler','waterfront','apple','lv','gallery']
]){
 let q=entrance(origin);
 for(const target of stops)q=guided(q,target).q
}
// The upper piers have separate deck openings. Approach each mall door
// in a straight line without invoking the guide or switching levels.
for(const {key} of piers){
 const bridge=entrance(key),lobby=bridge.clone();lobby.x=11.68;
 const landing=mall.move(bridge,lobby);
 near(landing,lobby,key+' upper bridge');
 assert.match(mall.label(landing),/^L1/);
 near(mall.move(landing,bridge),bridge,key+' upper return')
}
console.log('PASS '+keys.length+' round trips, guided Apple and LV passages, cross-mall walks and all five retail levels');

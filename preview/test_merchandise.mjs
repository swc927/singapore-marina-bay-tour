import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {evidence,fascia,furnish,productFamily} from './merchandise.js';

const rows=JSON.parse(readFileSync(new URL('./retailguide.json',import.meta.url)))
 .filter(row=>!['Louis Vuitton Island Maison','Apple Marina Bay Sands'].includes(row.name));
const refs=new Set(),clips=[],families=new Set(),counts=[];
for(const row of rows){
 const title=row.name,family=productFamily(row),guide=evidence(row);
 assert(family,title);families.add(family);
 if(guide){
   assert.equal(new URL(guide.url).protocol,'https:');
   assert(guide.note.length>=25,title);
   refs.add(guide.url);
   if(guide.video){
     assert.match(guide.video,/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}&t=\d+s$/);
     clips.push(title)
   }
 }
 for(const paint of Object.values(fascia(row)))assert.match(paint,/^#[a-f0-9]{6}$/i,title);
 let shapes=0,obstacles=0,rounds=0;
 function solid(x,y,z,w,h,d,color,material='silk',...rotation){
   const label=[title,x,y,z,w,h,d].join(' ');
   assert([x,y,z,w,h,d,...rotation].every(Number.isFinite),label);
   assert(w>0&&h>0&&d>0,label);
   assert(x>=.12&&x<=6.82&&Math.abs(z)<=4.84&&y>0&&y<=4.58,label);
   assert(Number.isInteger(color)&&color>=0&&color<=0xffffff,label);
   assert(['silk','lit','timber','stone','metal','glass'].includes(material),label);
   shapes++
 }
 function block(x,y,z,w,d,h){
   assert([x,y,z,w,d,h].every(Number.isFinite),title);
   assert(w>0&&d>0&&h>0,title);
   assert(x-w/2>=.12&&x+w/2<=6.82&&Math.abs(z)+d/2<=4.84,title);
   assert(x-w/2>=3.8||Math.abs(z)-d/2>=1.1,title+' entrance obstructed');
   obstacles++
 }
 const plane=(x,y,z,w,d)=>solid(x,y+.001,z,w,.002,d,0xffffff);
 furnish(row,{b:solid,o:solid,p:solid,r:(...a)=>{rounds++;solid(...a)},glow:plane,shade:plane,block});
 assert(obstacles>=3,title);
 assert(shapes>100&&shapes<=1250,title+' '+shapes);
 assert(rounds<=48,title+' '+rounds);
 counts.push(shapes)
}
assert.equal(rows.length,243);
assert.equal(families.size,23);
const count=kind=>rows.filter(item=>evidence(item)?.kind===kind).length;
assert.deepEqual(['photo','product','text'].map(count),[230,1,12]);
assert.equal(refs.size,243);
assert.deepEqual(clips.sort(),['Dior','Gentle Monster','Moncler','Rasapura Masters','Zara']);
console.log(rows.length,'interiors,',families.size,'families,',refs.size,'references,',clips.length,'video links,',
  Math.min(...counts),'to',Math.max(...counts),'shapes, mean',Math.round(counts.reduce((n,a)=>n+a,0)/counts.length))

import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {createRetailLobby} from './retaillobby.js';

const lobby=createRetailLobby(),door=lobby.spawn,walk=(p,x,z)=>lobby.move(p,new Vector3(x,0,z));
const leaves=lobby.group.children.filter(o=>o.isGroup);
assert.equal(lobby.yaw,Math.PI);
assert.ok(lobby.nearExit(door));
assert.equal(leaves.length,2);
lobby.update(1,new Vector3(0,0,20),0);
for(const panel of leaves)assert.ok(Math.abs(panel.position.x)>2.4);
const hall=walk(door,0,4),lift=walk(hall,-16,4),desk=walk(hall,16,4);
lobby.update(1,hall,1);
for(const panel of leaves)assert.ok(Math.abs(panel.position.x)<.83);
assert.ok(Math.abs(hall.z-4)<.01);
assert.equal(lobby.label(hall),'Hotel atrium');
assert.equal(lobby.label(lift),'Guest lifts');
assert.equal(lobby.label(desk),'Reception');
assert.ok(lobby.nearLift(lift)&&!lobby.nearLift(desk)&&!lobby.nearExit(lift));
assert.ok(lift.x< -11.5&&lift.x> -12.2&&desk.x>10.7&&desk.x<11.3);
const center=walk(lift,0,4),exit=walk(center,0,23);
assert.ok(lobby.nearExit(exit));
const trees=walk(door,0,13),spot=walk(trees,9,13);
assert.ok(spot.x<5.25&&spot.x>4.94);
const lounge=walk(hall,0,-17);
assert.equal(lobby.label(lounge),'Atrium lounge');
assert.ok(lounge.z< -5&&lounge.z> -7);
assert.ok(walk(walk(door,5,23),5,13).z>21);
const camera=lobby.camera(new Vector3(0,1.61,4),new Vector3(-14,1.61,4));
assert.ok(camera.x> -12.18&&camera.x< -11.7);
let calls=0,triangles=0;
lobby.group.traverse(m=>{
 if(!m.isMesh&&!m.isLineSegments)return;
 calls++;
 if(m.isInstancedMesh)assert.ok(m.instanceMatrix.array.every(Number.isFinite));
 assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
 if(m.isMesh)triangles+=m.count*(m.geometry.index?.count||m.geometry.attributes.position.count)/3
});
assert.ok(triangles<130000&&calls<50);
console.log('Atrium entry, reception, lift, lounge, planters and return passed',{triangles,calls})

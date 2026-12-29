// Elevation controls in metres above the hotel group. See SANDS.md for
// published measurements, visual estimates and the separate camera check.
import * as T from 'three';
import paths from '../models/outlines.json' with {type:'json'};
const {lerp,clamp}=T.MathUtils;
export const crown=175.25;
const knots=[[0,0],[5,19.5],[22,70.5],[23,74],[24,78],[50,156],[55,crown]];
// Nominal courses, not a surveyed storey schedule. Preserve the continuous
// plant belt and the five taller courses at the top of the photograph.
export const levels=Array.from({length:56},(_,i)=>{
  const b=knots.findIndex(([n],k)=>k>0&&n>=i);
  const [l,y]=knots[b-1],[r,z]=knots[b];
  return lerp(y,z,(i-l)/(r-l));
});
const regular=y=>clamp((y-levels[5])/(crown-levels[5]),0,1);
export function width(y){return 11*(5+regular(y))}
export function projection(y){return .6+2.4*(regular(y)-.5)**2}
const config=[
  // OSM footprint and control vertices, approximate clear atrium width,
  // curve height, exponent, angle between slabs, upper splay.
  [116801004,4,2,40,93,2.94,-1.05,4.0],
  [172307472,1,0,20,89,2.48,-.8,3.8],
  [172307471,6,5,10,86,2.12,-.62,2.8]
];
export function tower(index){
  const [id,lo,hi,gap,fall,power,degrees,rise]=config[index];
  const point=i=>new T.Vector3(paths[id][i][0],0,-paths[id][i][1]);
  const c=point(lo).lerp(point(hi),.5),axis=point(hi).sub(point(lo)).normalize();
  const east=new T.Vector3(-axis.z,0,axis.x);
  const twist=Math.tan(degrees*Math.PI/180);
  const rear=h=>28+(gap-2)*Math.max(0,1-h/fall)**power+rise*clamp((h-104)/(crown-104),0,1)**2;
  const p=(u,d,h)=>{
    const offset=(.5-u)*width(h);
    return c.clone().addScaledVector(axis,offset).addScaledVector(east,d+offset*twist*clamp((d-13)/6,0,1)).setY(h)
  };
  return {p,rear}
}

// Constrained fit to 12 control points on photograph 02. The principal
// point lies below the centre, keeping vertical edges close to vertical.
export const westView=[[-505.99576,5,-216.40985],[48,2.8982,15.3665]];
export function westLens(cam,w,h){
  const scale=Math.min(1,(w/h)/(1692/948));
  cam.near=3;
  cam.fov=2*Math.atan(Math.tan(19.160896*Math.PI/360)/scale)*180/Math.PI;
  cam.setViewOffset(w,h,0,-.54625*h*scale,w,h)
}

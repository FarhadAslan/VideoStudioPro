import {S,camera,FRAMES,HEIGHT,shot,pose,scale,active,track} from './layout';
import {additionalChecks} from './custom';
import {checkCamera} from '../../checkers/camera_check';
import {solvePose} from '../../kit/character/skeleton';
import * as T from 'three';
const errors=new Map<string,number[]>();
function fail(key:string,f:number){if(!errors.has(key))errors.set(key,[]);errors.get(key)!.push(f)}
const cuts=S.shots.slice(1).map(s=>s.f);
const cam=checkCamera({frames:FRAMES,height:HEIGHT,shot:camera,cuts,sweeps:S.sweeps||[]});
console.log(cam.lines.join('\n'));
if(!cam.pass)fail('camera path',0);
if(S.shots[0].f!==0)fail('first shot must start at zero',0);
S.shots.forEach((s,i)=>{if(!S.sets[s.set]||!Number.isInteger(s.f)||s.f>=FRAMES||i&&s.f<=S.shots[i-1].f)fail('invalid shot '+i,s.f)});
for(let f=0;f<FRAMES;f++){
 const c=camera(f),at=shot(f),list=S.actors.filter(a=>active(a,f)),items=S.sets[at.set].items||[];
 if(![...c.pos,...c.target,c.fov,c.roll].every(Number.isFinite)||c.fov<1||new T.Vector3(...c.pos).distanceTo(new T.Vector3(...c.target))<.01)fail('invalid camera',f);
 const people=list.map(a=>{
 const p=pose(a,f);
 const joints=solvePose(p,new T.Vector3(c.pos[0]/scale-p.hips[0],c.pos[1]/scale-p.hips[1]-1.5,c.pos[2]/scale-p.hips[2]).normalize());
 const points=[['head',joints.head,.265],['torso',joints.spine(.5).p,.17*(a.style?.width||1)],['left',joints.handL,.04],['right',joints.handR,.04],['kneeR',joints.kneeR,.035],['kneeL',joints.kneeL,.035]].map(([id,v,r]:any)=>({id,v:v.clone().multiplyScalar(scale),r}));
 for(const q of points){
 if(!Number.isFinite(q.v.length()))fail(a.id+' invalid '+q.id,f);
 for(const o of items){
 if(!active(o,f))continue;
 const [w,h,d]=o.size, center=new T.Vector3().fromArray(track(o.move,f,o.p));
 let ext=[w,h,d];
 if(o.kind==='table'){center.y+=h-.06;ext=[w,.12,d]}
 if(o.kind==='house'){center.y=h/2;center.z-=1.6*Math.cos(o.yaw||0);center.x-=1.6*Math.sin(o.yaw||0);ext=[w,h,3.2]}
 if(!['house','table','box','ball','cylinder'].includes(o.kind))continue;
 const v=q.v.clone().sub(center).applyAxisAngle(new T.Vector3(0,1,0),-(o.yaw||0)-(o.spin||0)*f/30);
 const [x,y,z]=v.toArray().map((n,i)=>Math.max(0,Math.abs(n)-ext[i]/2));
 let dist=Math.hypot(x,y,z);
 if(o.kind==='ball')dist=(Math.hypot(v.x/w,v.y/h,v.z/d)-.5)*Math.min(w,h,d);
 if(o.kind==='cylinder')dist=Math.hypot(y,Math.max(0,Math.hypot(v.x,v.z)-(w+d)/4));
 if(dist<q.r-.015)fail(a.id+' '+q.id+' intersects '+(o.id||o.kind),f);
 }}
 for(const foot of [joints.ankleR,joints.ankleL,joints.toeR,joints.toeL])if(foot.y<-.05)fail(a.id+' foot below floor',f);
 return {a,p,joints,points}
 });
 for(let i=0;i<people.length;i++)for(let j=i+1;j<people.length;j++)for(const u of people[i].points)for(const v of people[j].points)
 if(u.v.distanceTo(v.v)<u.r+v.r-.02)fail(people[i].a.id+' '+u.id+' intersects '+people[j].a.id+' '+v.id,f);
 for(const err of additionalChecks(f,{people,items,camera:c,shot:at,scale}))fail(err,f);
}
for(const [why,times] of errors)console.log('FAIL',why,'first',times[0],'last',times[times.length-1],'count',times.length);
console.log('RESULT:',errors.size?'FAIL':'PASS');if(errors.size)process.exitCode=1;

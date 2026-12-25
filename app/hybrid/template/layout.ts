import plan from './scene.json';
import timing from './timing.json';
import {local} from '../../kit/character/skeleton';
import {stepWalk,blinkAt,talk} from '../../kit/character/motion';
import {overrideCamera,overridePose} from './custom';
export const S:any=plan, {fps:FPS,frames:FRAMES,width:WIDTH,height:HEIGHT,words}=timing;
export const scale=0.5;
export function shot(f:number){return [...S.shots].reverse().find(s=>s.f<=f)||S.shots[0]}
export const clamp=(v:number)=>Math.min(1,Math.max(0,v));
export const mix=(a:any,b:any,t:number):any=>Array.isArray(a)?a.map((v,i)=>mix(v,b[i],t)):a+(b-a)*t;
export function track(keys:any[],f:number,base:any){
 if(!keys?.length)return base;
 const i=keys.findIndex(k=>k[0]>f);
 if(i===0)return keys[0][1];if(i<0)return keys[keys.length-1][1];
 const [a,x]=keys[i-1],[b,y]=keys[i],t=clamp((f-a)/(b-a));
 return mix(x,y,t*t*(3-2*t));
}
export function camera(f:number){
 const s=shot(f),end=S.shots[S.shots.indexOf(s)+1]?.f??FRAMES;
 const t=clamp((f-s.f)/Math.max(1,end-s.f-1)),u=.65*t+.35*t*t*(3-2*t);
 const pos=mix(s.eye,s.to,u),target=mix(s.aim,s.endAim||s.aim,u);
 if(s.arc)pos[0]+=s.arc*Math.sin(Math.PI*t);
 return overrideCamera(f,{pos,target,fov:mix(s.fov,s.endFov??s.fov,u),roll:mix(s.roll||0,s.endRoll??s.roll??0,u)});
}
export const active=(a:any,f:number)=>f>=(a.start??0)&&f<(a.end??FRAMES)&&(!a.set||a.set===shot(f).set);
export function pose(a:any,f:number){
 const g=a.turn||0,x=a.at[0]/scale,z=a.at[1]/scale;
 const w=a.walk?stepWalk({origin:[x,z],heading:g,height:1.21,drop:.08,width:.23,L:.8,...a.walk},f):null;
 const hip=w?.hips||[x,1.21,z], swing=w?.forwardR||0;
 const b=(a.gestures||[]).find((q:any)=>q[0]<=f&&f<=q[1]);
 const t=b?(f-b[0])/Math.max(1,b[1]-b[0]):0;
 const env=b?track([[0,0],[.16,-.13],[.39,1.08],[.56,1],[.79,1],[1,0]],t,0):0;
 const gesture=b?.[2],wave=gesture==='wave'?Math.sin(t*15)*.28:0;
 const hand=(side:number)=>{
 const base=[.54*side,.05,.23+side*swing*.46];
 const goal=gesture==='surprise'?[.73*side,1.45,.48]:gesture==='wave'?[.95+wave,1.92,.19]:gesture==='point'?[1.47,1.15,.5]:[.84*side,.88,.86];
 const h=mix(base,goal,side>0||['surprise','show'].includes(gesture)?env:0);
 return local(hip as any,g,...track(side>0?a.right:a.left,f,h) as [number,number,number]);
 };
 const speaking=a.speak&&f>=a.speak[0]&&f<a.speak[1]?talk(f,words):null;
 const face={eyes:'moon',mouth:'smile',...a.face,...(b?.[3]||{}),blink:blinkAt(f,a.blinks||[])};
 if(speaking?.talking)Object.assign(face,{mouth:'talk',talk:speaking.mouth});
 const foot=(d:number)=>({p:local([x,.034,z],g,d*.31,0,.03*d),heading:g-d*.28});
 return overridePose(a.id,f,{hips:hip,turn:g,footR:w?.footR||foot(1),footL:w?.footL||foot(-1),handR:hand(1),handL:hand(-1),head:{tilt:track(a.tilt,f,.07*env),turn:track(a.look,f,0)},face});
}
export const style=(a:any)=>({stripeA:a.coat,stripeB:a.trim||'#fff2ce',bandana:a.coat,dots:'#fff',skin:'#fff4e4',skinShade:[.84,.78,.93],hat:null,hair:{color:'#4b2923',theta:.8},...a.style});

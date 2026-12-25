import * as T from 'three';
import {inkOutline} from '../../kit/ink';
import {paintedStone,paintedWood} from '../../kit/painted_wood';
import {scenery} from './scenery';
import {S,shot,track,active} from './layout';
export function sets(scene:T.Scene){
 const byId=new Map(),updates:any[]=[],cache=new Map();
 const mat=(color:string,finish?:string)=>{
 const key=color+finish;if(!cache.has(key))cache.set(key,finish==='wood'?paintedWood({base:color}):finish==='stone'?paintedStone({base:color}):new T.MeshStandardMaterial({color,roughness:.79}));
 return cache.get(key)};
 for(const [name,set] of Object.entries<any>(S.sets)){
 const root=new T.Group();scene.add(root);byId.set(name,root);
 const add=(geo:any,p:number[],color:string,finish?:string,parent=root)=>{
 const m=new T.Mesh(geo,mat(color,finish));m.position.fromArray(p);m.castShadow=m.receiveShadow=true;parent.add(m);return m};
 const box=(p:any,d:any,c:string,finish?:string,parent=root)=>add(new T.BoxGeometry(d[0],d[1],d[2]),p,c,finish,parent);
 if(set.ground)box([0,-.1,0],[65,.2,65],set.ground,'stone');
 const facade=(x:number,z:number,w:number,h:number,c:string,turn:number)=>{
 const g=new T.Group();g.position.set(x,0,z);g.rotation.y=turn;root.add(g);
 const b=(p:any,d:any,col:string,finish?:string)=>box(p,d,col,finish,g);
 b([0,h/2,-1.6],[w,h,3.2],c,'stone'); b([0,h+.08,-1.6],[w+.25,.2,3.52],'#a44831');
 b([0,.24,.06],[w,.48,.15],'#ddb787','stone');
 const n=Math.max(1,Math.floor(w/1.45));
 for(let k=0;k<n;k++){
 const u=w*((k+.5)/n-.5);
 for(let y=1.25;y<h-.52;y+=1.85){
 const door=y===1.25&&k===Math.floor(n/2);
 b([u,door?1:y,.05],[.94,door?2:1.3,.14],'#ffe5b8');b([u,door?.96:y,.15],[.75,door?1.92:1.1,.1],door?'#80422f':'#235069',door?'wood':undefined);
 if(!door){b([u,y,.23],[.045,1.1,.05],'#f3dca4');b([u,y-.62,.2],[1.04,.11,.36],'#fff2cf');
 for(const side of [-1,1])b([u+side*.51,y,.13],[.22,1.06,.09],'#267567','wood')}
 }}
 };
 for(const o of set.items||[]){
 const [x,y,z]=o.p,[w,h,d]=o.size,c=o.color;
 if(o.kind==='house'){facade(x,z,w,h,c,o.yaw||0);continue}
 if(o.kind==='street'){for(let i=0;i<o.count;i++)facade(x+i*w,z,w-.06,h+(i%3)*.7,o.colors[i%o.colors.length],0);continue}
 if(o.kind==='room'){box([x,y+h/2,z-d/2],[w,h,.12],c);for(const k of [-1,1])box([x+k*w/2,y+h/2,z],[.12,h,d],c);box([x,y+.45,z-d/2+.09],[w,.9,.09],'#865038','wood');continue}
 const g=new T.Group();root.add(g);g.position.set(x,y,z);g.rotation.y=o.yaw||0;
 if(o.kind==='tree'){add(new T.CylinderGeometry(.09,.18,h*.7,12),[0,h*.35,0],'#784835','wood',g);
 for(let k=0;k<3;k++)add(new T.IcosahedronGeometry(1,1),[(k-1)*w*.24,h*(k===1?.8:.66),0],k===1?c:'#52874b',undefined,g).scale.set(w*.36,h*.28,d*.4)}
 else if(o.kind==='table'){box([0,h-.06,0],[w,.12,d],c,'wood',g);for(const u of [-1,1])for(const v of [-1,1])box([w*.41*u,h*.48,d*.4*v],[.09,h*.96,.09],c,'wood',g)}
 else if(o.kind==='box')box([0,0,0],o.size,c,o.finish,g);
 else if(o.kind==='ball')add(new T.SphereGeometry(.5,24,16),[0,0,0],c,o.finish,g).scale.set(w,h,d);
 else if(o.kind==='cylinder')add(new T.CylinderGeometry(w/2,d/2,h,32),[0,0,0],c,o.finish,g);
 else throw Error('Unknown object '+o.kind);
 if(o.move||o.spin||o.start!=null||o.end!=null)updates.push((f:number)=>{g.visible=active(o,f);g.position.fromArray(track(o.move,f,o.p));g.rotation.y=(o.yaw||0)+(o.spin||0)*f/30});
 }
 const tick=scenery(name,root,{box,add,mat});if(tick)updates.push(tick);
 inkOutline(root);
 }
 return (f:number)=>{byId.forEach((g,k)=>g.visible=k===shot(f).set);updates.forEach(fn=>fn(f))}
}

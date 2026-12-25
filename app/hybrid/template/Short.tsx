import React,{useState,useMemo,useLayoutEffect,useEffect} from 'react';
import {AbsoluteFill,useCurrentFrame,staticFile,delayRender,continueRender,cancelRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as T from 'three';
import {mountLights,skyUrls} from './lights';
import {texturesReady,texBase} from '../../kit/materials';
import {buildCharacter,disposeCharacter} from '../../kit/character/build';
import {applySiteLight} from '../../kit/character/paint';
import {sets} from './sets';
import {S,shot,active,style,pose,camera,words,scale,WIDTH,HEIGHT} from './layout';
function Stage({bare=false}){
 const f=useCurrentFrame(),{scene,gl,camera:cam,invalidate,advance}=useThree();
 const world=useMemo(()=>{
 texBase(staticFile("tex/"));gl.toneMapping=T.NeutralToneMapping;gl.toneMappingExposure=1;gl.localClippingEnabled=true;const lights=mountLights(scene,gl),update=sets(scene),actors=new T.Group();
 actors.scale.setScalar(scale);scene.add(actors);
 return {lights,update,actors}
 },[scene,gl]);
 const [hold]=useState(()=>delayRender('Loading lighting'));
 useEffect(()=>{Promise.all([world.lights.load(skyUrls(staticFile)),texturesReady()]).then(()=>{advance(performance.now());requestAnimationFrame(()=>{advance(performance.now());continueRender(hold)})}).catch(cancelRender)},[world,hold,advance]);
 const c=camera(f),s=shot(f),hour=s.hour||'afternoon',target=new T.Vector3().fromArray(c.target);
 cam.position.fromArray(c.pos);cam.up.set(0,1,0).applyAxisAngle(target.clone().sub(cam.position).normalize(),c.roll*Math.PI/180);
 cam.lookAt(target);(cam as T.PerspectiveCamera).fov=c.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 scene.userData.camera=cam;
 const light=world.lights.blend(hour,hour,0).character;world.lights.light.fit(cam,26,14);
 world.update(f);
 useLayoutEffect(()=>{
 const env:any={cam:cam.position.toArray().map(v=>v/scale),light:light.key.dir,shadow:light.shadow,shadowStrength:light.shadowStrength,shadowLength:light.shadowLength};
 const actors=(bare?[]:S.actors).filter((a:any)=>active(a,f)).map((a:any)=>buildCharacter(pose(a,f),style(a),env));
 actors.forEach((g:any)=>world.actors.add(g));
 applySiteLight(world.actors,{color:light.color,ambient:light.ambient,lamps:[]});
 invalidate();
 return ()=>actors.forEach((g:any)=>{world.actors.remove(g);disposeCharacter(g)});
 });
 return null;
}
export function Short({captions=true,bare=false}){
 const f=useCurrentFrame(),w=words.find(v=>f>=v.f0&&f<v.f1);
 return <AbsoluteFill style={{background:'#b9d9f7'}}>
 <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{antialias:true,stencil:false,powerPreference:'high-performance'}} camera={{near:.05,far:2500,fov:50}}><Stage bare={bare}/></ThreeCanvas>
 <AbsoluteFill style={{background:'radial-gradient(ellipse 80% 70% at 50% 48%, transparent 62%, rgba(40,20,10,.25))'}}/>
 {captions&&S.captions!==false&&w&&<AbsoluteFill style={{alignItems:'center',justifyContent:'center',transform:'translateY('+(HEIGHT*(HEIGHT>WIDTH?.21:.35))+'px)'}}><div style={{fontFamily:'Arial Black,Arial',fontWeight:1000,color:'white',fontSize:Math.min(92,WIDTH*1.28/Math.max(1,w.t.length)),WebkitTextStroke:'12px #201b22',paintOrder:'stroke fill',textShadow:'0 7px 0 #201b22'}}>{w.t}</div></AbsoluteFill>}
 </AbsoluteFill>
}



window.initPoly=(W,H,D)=>{
 const T=window.THREE,scene=new T.Scene(),portrait=H>W;
 const camera=new T.PerspectiveCamera(portrait?52:36,W/H,.08,300);
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false});
 renderer.setPixelRatio(1);renderer.setSize(W,H,false);
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 const hemi=new T.HemisphereLight(0xfff7ee,0xb2c4df,1.72);
 const sun=new T.DirectionalLight(0xffedcf,2.2);
 sun.position.set(-9,14,7);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:.2,far:54});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0002;sun.shadow.normalBias=.025;
 scene.add(sun,hemi);scene.background=new T.Color(0x9ce2fa);
 const add=(parent,obj,x=0,y=0,z=0)=>{obj.position.set(x,y,z);parent.add(obj);return obj};
 const materials=new Map();
 function mat(color){
   if(color?.isMaterial)return color;
   if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.9,flatShading:true}));
   return materials.get(color);
 }
 function mesh(parent,geo,color,x,y,z){
   const obj=new T.Mesh(geo,mat(color));obj.castShadow=true;obj.receiveShadow=true;return add(parent,obj,x,y,z)
 }
 const group=(p,...a)=>add(p,new T.Group(),...a);
 const box=(p,c,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z);
 const tube=(p,c,x,y,z,top,base,h,n=8)=>mesh(p,new T.CylinderGeometry(top,base,h,n),c,x,y,z);
 const rock=(p,c,x,y,z,w,h,d)=>{const m=mesh(p,new T.DodecahedronGeometry(1),c,x,y,z);m.scale.set(w,h,d);return m};
 const face=(p,c,...points)=>{const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));geo.computeVertexNormals();return mesh(p,geo,new T.MeshStandardMaterial({color:c,side:T.DoubleSide,flatShading:true}),0,0,0)};
 const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
 function view(x,y,z,tx,ty,tz,fov=camera.fov){camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);camera.fov=fov;camera.updateProjectionMatrix()}
 view(6,6,portrait?18:12,0,1,0);
 const api={T,W,H,D,scene,portrait,camera,sun,hemi,mesh,group,box,tube,rock,face,rng,ease,view,mat};
 if(typeof window.build!=='function')throw Error('Define window.build in story.js');
 const update=window.build(api);
 if(typeof update!=='function')throw Error('window.build must return a function of time');
 return (g,t)=>{
   update(t);
   if(renderer.getContext().isContextLost()||!camera.position.toArray().every(Number.isFinite)||!(camera.fov>0&&camera.fov<175))throw Error('Invalid camera or WebGL context at '+t);
   renderer.render(scene,camera);g.drawImage(renderer.domElement,0,0);
   if(window.overlay){g.save();window.overlay(g,t,api);g.restore()}
 };
};

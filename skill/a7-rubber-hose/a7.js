// A7 Rubber Hose drawing kit: hand-inked 1930s scenery + a fine-line hero with constant-length hose limbs.
window.A7={
 ink:'#1d1b19',white:'#f6f5ef',
 rng(k=73){return()=>((k=k*16807%2147483647)/2147483647)},
 // keyframes: [[time,value,ease?],...]; a value is a number or an array of numbers. ease: 'out' snaps, 'lin' is linear
 key(t,k){
  if(t<=k[0][0])return k[0][1];
  for(let i=1;i<k.length;i++)if(t<k[i][0]){
   let [a,p]=k[i-1],[b,q,e]=k[i],u=(t-a)/(b-a);u=e==='lin'?u:e==='out'?1-(1-u)**3:V.ease(u);
   return Array.isArray(p)?p.map((v,j)=>v+(q[j]-v)*u):p+(q-p)*u}
  return k[k.length-1][1]},
 // damped spring kick: 0 before t0, rings and settles after
 ring(t,t0,amp=1,hz=3,damp=4){let u=t-t0;return u<0?0:amp*Math.exp(-damp*u)*Math.sin(u*hz*Math.PI*2)},

 // ---- painted scenery (static: draw once through A7.still) ----
 still(name,W,H,scale,fn){
  this.cache=this.cache||{};
  if(!this.cache[name]){let c=document.createElement('canvas');c.width=W*scale;c.height=H*scale;let g=c.getContext('2d');g.scale(scale,scale);fn(g);this.cache[name]=c}
  return this.cache[name]},
 wob(pts,r,j,close=true){
  let o=[],n=pts.length;
  for(let i=0;i<(close?n:n-1);i++){let a=pts[i],b=pts[(i+1)%n],m=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/42));
   for(let k=0;k<m;k++)o.push([a[0]+(b[0]-a[0])*k/m+(r()-.5)*j,a[1]+(b[1]-a[1])*k/m+(r()-.5)*j])}
  if(!close)o.push(pts[n-1]);return o},
 // pen line with thick-thin pressure
 pen(g,pts,w=3,c=this.ink,r=this.rng(9),j=1.6,close=false){
  let o=this.wob(pts,r,j,close);if(close)o.push(o[0]);
  g.save();g.strokeStyle=c;g.lineCap=g.lineJoin='round';
  for(let i=1;i<o.length;i++){g.lineWidth=w*(.72+r()*.5);g.beginPath();g.moveTo(...o[i-1]);g.lineTo(...o[i]);g.stroke()}
  g.restore()},
 // flat matte paint inside a pen contour: brush strokes, stipple and optional hatching (hatch = share of the right side in shade)
 shape(g,pts,fill,{w=3,ink=this.ink,seed=5,tex=1,dir=1.45,hatch=0,j=1.8,over}={}){
  let r=this.rng(seed),o=this.wob(pts,r,j),xs=o.map(p=>p[0]),ys=o.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys),X=Math.max(...xs),Y=Math.max(...ys);
  g.save();g.beginPath();o.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fillStyle=fill;g.fill();g.clip();
  let n=Math.min(2600,(X-x)*(Y-y)/420*tex);g.lineCap='round';
  for(let i=0;i<n;i++){let a=x+r()*(X-x),b=y+r()*(Y-y),l=8+r()*34,q=dir+(r()-.5)*.35;
   g.strokeStyle=i%2?'#fffbe60e':'#2a2c240d';g.lineWidth=2+r()*7;g.beginPath();g.moveTo(a,b);g.lineTo(a+Math.cos(q)*l,b+Math.sin(q)*l);g.stroke()}
  for(let i=0;i<n*.7;i++){g.fillStyle=i%3?'#2a2c2422':'#fffbe630';g.fillRect(x+r()*(X-x),y+r()*(Y-y),1.4,1.4)}
  if(hatch){let e=X-(X-x)*hatch;g.fillStyle='#2a2c2418';g.fillRect(e,y,X-e,Y-y);g.strokeStyle='#2a2c2440';g.lineWidth=1.3;
   for(let b=y-40;b<Y;b+=9){g.beginPath();g.moveTo(e+r()*10,b+30);g.lineTo(X,b+30-(X-e)*.5);g.stroke()}}
  if(over)over(r);
  g.restore();if(w)this.pen(g,o,w,ink,r,.6,true)},
 box(g,x,y,w,h,fill,o){this.shape(g,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],fill,o)},
 // broken plaster showing a few faded bricks
 bricks(g,x,y,rows,cols,seed=3,c=['#b58a7a','#a87d6e','#bd9484']){
  let r=this.rng(seed);for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if(r()>.24)this.box(g,x+i*46+(j%2)*22+r()*4,y+j*22,41,18,c[Math.floor(r()*3)],{w:1.8,seed:seed+i*7+j*31,ink:'#4b3c36',j:3})},
 // cobbles from the horizon line y to the bottom of the picture
 cobbles(g,W,y,H,seed=11,c=['#b9b7a6','#aeb0a0','#c2beac','#a7a798']){
  let r=this.rng(seed),h=15,row=0;g.fillStyle='#7f8278';g.fillRect(0,y,W,H-y);
  while(y<H){let w=h*2.3,x=-w*r();
   while(x<W){let q=w*(.75+r()*.5),k=h*.28;this.shape(g,[[x+k,y+1],[x+q-k,y+1],[x+q-3,y+h*.5],[x+q-k,y+h-2],[x+k,y+h-2],[x+2,y+h*.5]],c[Math.floor(r()*4)],{w:1.1+h*.022,ink:'#4a4c45',seed:seed+row*97+Math.round(x+99),dir:.1,j:h*.09,tex:.8});x+=q}
   y+=h;h*=1.13;row++}},
 // narrow drawn contact shadow
 shadow(g,x,y,a){g.save();g.beginPath();g.ellipse(x,y,a,a*.13,0,0,7);g.fillStyle='#2d302a4d';g.fill();g.restore()},
 grain(g,W,H,t=0){
  if(!this.tile){let c=document.createElement('canvas');c.width=c.height=512;let a=c.getContext('2d'),r=this.rng(41);
   for(let i=0;i<26000;i++){a.fillStyle=i%2?'#fffbe00e':'#1f1d1a0b';a.fillRect(r()*512,r()*512,1+r()*2,1+r()*2)}this.tile=c}
  let k=Math.floor(t*12);g.save();g.translate(-(k*137%512),-(k*211%512));g.fillStyle=g.createPattern(this.tile,'repeat');g.fillRect(0,0,W+512,H+512);g.restore()},
 iris(g,W,H,x,y,r){g.save();g.beginPath();g.rect(0,0,W,H);if(r>0)g.arc(x,y,r,0,Math.PI*2,true);g.fillStyle='#12110f';g.fill('evenodd');g.restore()},

 // ---- hero ----
 // hose limb: keeps length L by bowing to one side; past L it stretches
 hose(g,a,b,L,side=1,w=10,c=this.ink){
  let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,s=.87*Math.sqrt(Math.max(0,L*L-d*d))*side;
  g.beginPath();g.moveTo(...a);g.quadraticCurveTo((a[0]+b[0])/2-dy/d*s,(a[1]+b[1])/2+dx/d*s,...b);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke()},
 // glove: wrist at the origin, fingers toward +x. pose: open | relax | fist | point. flip puts the thumb on the other side
 hand(g,x,y,a,pose='relax',flip=1,s=1){
  let F={open:[[56,-24],[64,-2],[54,19]],relax:[[45,-10],[46,4],[38,17]],fist:[[31,-11],[34,1],[30,12]],point:[[66,-8],[33,4],[29,14]]}[pose],T={open:[24,-38],relax:[30,-24],fist:[25,-17],point:[24,-24]}[pose];
  V.group(g,x,y,s,a,()=>{g.scale(1,flip);
   for(let [c,e] of [[this.ink,3.2],[this.white,0]]){g.strokeStyle=g.fillStyle=c;g.lineCap='round';
    for(let f of F){g.lineWidth=17+2*e;g.beginPath();g.moveTo(18,f[1]*.42);g.quadraticCurveTo(f[0]*.7,f[1]*.8,...f);g.stroke()}
    g.lineWidth=15+2*e;g.beginPath();g.moveTo(14,-4);g.lineTo(...T);g.stroke();
    g.beginPath();g.ellipse(19,1,18+e,17+e,0,0,7);g.fill();
    g.beginPath();g.ellipse(2,0,7+e,12+e,0,0,7);g.fill()}
   g.strokeStyle=this.ink;g.lineWidth=2.4;
   for(let [p,q] of [[F[0],F[1]],[F[1],F[2]]]){let mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;g.beginPath();g.moveTo(mx-3,my);g.lineTo(27,my*.7);g.stroke()}
   for(let i of [-1,0,1]){g.beginPath();g.moveTo(9,i*6);g.lineTo(17,i*7);g.stroke()}
  })},
 shoe(g,[x,y,a=0],s=1,dir=1){V.group(g,x,y,s,a,()=>{g.scale(dir,1);V.path(g,'M-13 -7 Q-22 13 -9 14 L47 14 Q61 12 53 -1 Q40 -13 21 -7 Q8 -4 7 -9 Z',this.ink,this.ink,2)})},
 // head centre x,y. look -1..1 each way. eye: open | wide | closed | happy | half. mouth: smile | whistle | o | scream | flat | grin | sad
 head(g,x,y,r,{tilt=0,look=[.5,0],eye='open',brow=0,mouth='smile',hair=0,blink=0,squash=1,lips=0}={}){
  V.group(g,x,y,r/100,tilt,()=>{g.scale(squash,1/squash);
   let ink=this.ink,fx=look[0]*34,fy=look[1]*26,P=(d,c,w)=>V.path(g,d,c||null,ink,w);
   // two hair tufts; hair 0 = curled forward, 1 = standing up in fright
   for(let [a,b,k] of [[-14,-66,-30],[10,-60,44]]){g.beginPath();g.moveTo(a,-94);g.quadraticCurveTo(a-6,-94+b*.75-hair*30,a+k*(1-hair*.75),-94+b*(.95+hair*.75));g.strokeStyle=ink;g.lineCap='round';g.lineWidth=8;g.stroke()}
   V.circle(g,0,0,103,ink);V.circle(g,0,0,97,this.white);
   if(blink)eye='closed';
   for(let i of [-1,1]){let ex=fx+i*23*(1-Math.abs(look[0])*.12),ey=fy-14;
    if(eye==='wide'){V.oval(g,ex+i*3,ey-6,27,37,ink);V.oval(g,ex+i*3,ey-6,23,33,'#fff');V.oval(g,ex+i*3+look[0]*9,ey-6+look[1]*14,7,10,ink)}
    else if(eye==='closed')P(`M${ex-14} ${ey+4} Q${ex} ${ey+15} ${ex+14} ${ey+4}`,0,5.5);
    else if(eye==='happy')P(`M${ex-15} ${ey+9} Q${ex} ${ey-17} ${ex+15} ${ey+9}`,0,6.5);
    else{V.oval(g,ex,ey,13,27,ink);
     g.beginPath();g.moveTo(ex,ey);let q=Math.atan2(look[1]*.6-.55,look[0]||.01);g.lineTo(ex+Math.cos(q-.42)*34,ey+Math.sin(q-.42)*34);g.lineTo(ex+Math.cos(q+.42)*34,ey+Math.sin(q+.42)*34);g.closePath();g.save();g.clip();V.oval(g,ex,ey,13.6,27.6,this.white);g.restore();
     if(eye==='half'){g.fillStyle=this.white;g.fillRect(ex-19,ey-31,38,29);P(`M${ex-17} ${ey-1} Q${ex} ${ey-7} ${ex+17} ${ey-1}`,0,5)}}
    let by=ey-(eye==='wide'?52:41)-Math.max(0,brow)*9;P(`M${ex-13} ${by-i*brow*6+4} Q${ex} ${by-7} ${ex+13} ${by+i*brow*6+4}`,0,5)}
   // nose
   let nx=fx+24*Math.sign(look[0]||1),ny=fy+18;P(`M${nx-9} ${ny-7} Q${nx+15} ${ny-16} ${nx+15} ${ny} Q${nx+13} ${ny+11} ${nx-3} ${ny+8}`,this.white,4.5);
   let mx=fx-2,my=fy+46;
   if(mouth==='smile')P(`M${mx-31} ${my-8} Q${mx} ${my+20} ${mx+31} ${my-10} M${mx-36} ${my-12} q5 0 7 7`,0,5);
   if(mouth==='grin'){P(`M${mx-36} ${my-10} Q${mx} ${my+2} ${mx+36} ${my-12} Q${mx+22} ${my+31} ${mx-2} ${my+31} Q${mx-26} ${my+29} ${mx-36} ${my-10}Z`,'#2b201e',5);V.oval(g,mx,my+20,15,8,'#b27669')}
   if(mouth==='flat')P(`M${mx-20} ${my+2} Q${mx} ${my-4} ${mx+22} ${my+4}`,0,5);
   if(mouth==='sad')P(`M${mx-22} ${my+9} Q${mx} ${my-10} ${mx+22} ${my+9}`,0,5);
   if(mouth==='whistle'){V.oval(g,mx+14,my-1,9,10,ink);V.oval(g,mx+14,my-1,4,5,'#6b5049')}
   if(mouth==='o')V.oval(g,mx+3,my+2,11,14,ink);
   if(mouth==='scream'){P(`M${mx-26} ${my-8} Q${mx} ${my-24} ${mx+27} ${my-8} Q${mx+34} ${my+36} ${mx} ${my+39} Q${mx-34} ${my+36} ${mx-26} ${my-8}Z`,'#2b201e',5);V.oval(g,mx,my+25,17,9,'#b27669')}
   if(lips){V.group(g,74,20,lips,-.35,()=>this.kiss(g))}
  })},
 kiss(g){V.path(g,'M-22 0 Q-10 -15 0 -7 Q10 -15 22 0 Q0 7 -22 0Z M-20 5 Q0 11 20 5 Q8 21 0 20 Q-9 21 -20 5Z','#a95e51')},
 // hip, neck: [x,y]. feet: [x,y,angle] at the ankle (sole is 14 lower). hands: [x,y,angle,pose,flip]. bend* choose the bow side
 hero(g,{hip,neck,footL,footR,handL,handR,face={},tilt=0,r=84,arm=190,leg=192,bendL=1,bendR=-1,kneeL=-1,kneeR=-1,spine=0,w=10,shoes=1}){
  let sh=[neck[0]+(hip[0]-neck[0])*.13,neck[1]+(hip[1]-neck[1])*.13],hc=[neck[0]+Math.sin(tilt)*(r-2),neck[1]-Math.cos(tilt)*(r-2)];
  this.hose(g,sh,handL,arm,bendL,w);
  this.hose(g,hip,footL,leg,kneeL,w);this.shoe(g,footL,shoes);
  this.hose(g,hip,footR,leg,kneeR,w);this.shoe(g,footR,shoes);
  let dx=neck[0]-hip[0],dy=neck[1]-hip[1],d=Math.hypot(dx,dy)||1;
  g.beginPath();g.moveTo(...hip);g.quadraticCurveTo((hip[0]+neck[0])/2-dy/d*spine,(hip[1]+neck[1])/2+dx/d*spine,...neck);g.strokeStyle=this.ink;g.lineWidth=w;g.lineCap='round';g.stroke();
  this.hand(g,handL[0],handL[1],handL[2]||0,handL[3],handL[4]||1);
  this.head(g,...hc,r,{tilt,...face});
  return{shoulder:sh,head:hc,front:()=>{this.hose(g,sh,handR,arm,bendR,w);this.hand(g,handR[0],handR[1],handR[2]||0,handR[3],handR[4]||1)}}},
 // feet for a walk whose hip has travelled `dist`: planted feet never slide. Returns [near, far] as [x offset from the start, lift, angle]
 steps(dist,S=300){return[0,.5].map(o=>{let q=dist/S+o,n=Math.floor(q),p=q-n,u=Math.max(0,(p-.5)*2);return[S*(n-o+.25+V.ease(u)),Math.sin(Math.PI*u)*46,u?-.75*Math.sin(Math.PI*Math.min(1,u*1.3))+.5*Math.max(0,u-.6)*Math.sin(Math.PI*u):0]})},
 heart(g,x,y,s,a=0){V.group(g,x,y,s,a,()=>V.path(g,'M0 24 C-46 -8 -24 -38 0 -14 C24 -38 46 -8 0 24Z','#b06a5c',this.ink,4))},
};

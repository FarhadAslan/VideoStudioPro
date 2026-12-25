window.A8={
 sky(g,w,h){g.fillStyle=V.gradient(g,0,0,0,h*.65,'#1c6eae','#61bada','#fff3c6');g.fillRect(0,0,w,h)},
 grain(g,w,h){
 if(!this.tile){let c=document.createElement('canvas');c.width=c.height=512;let a=c.getContext('2d'),k=73,r=()=>((k=k*16807%2147483647)/2147483647);
 for(let i=0;i<42000;i++){a.fillStyle=i%2?'#fff3c419':'#422e4310';a.fillRect(r()*512,r()*512,1+r()*6,1+r()*2)}this.tile=c}
 g.save();g.fillStyle=g.createPattern(this.tile,'repeat');g.fillRect(0,0,w,h);g.restore()},
 actor(g,x,y,s,{left=[-42,-8],right=[43,-12],footL=[-27,100],footR=[28,100],lean=0,look=.5,wind=0,scarf='#cc422b',cap='#787b47',smile=5}={}){
 V.group(g,x,y,s,0,()=>{
 const ink='#221f20',line=(a,b,c=ink,w=5)=>{g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke()},
 joint=(a,b,len,side)=>{let dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,q=side*Math.sqrt(Math.max(0,len*len-m*m/4))/m,p=[a[0]+dx/2-dy*q,a[1]+dy/2+dx*q];line(a,p);line(p,b)};
 for(let b of [footL,footR]){joint([0,0],b,52,-1);line(b,[b[0]+14,b[1]],'#492f26',10)}
 line([0,0],[lean,-111]);for(let b of [left,right]){joint([lean*.83,-88],b,48,b===left?1:(b[1]<-88?1:-1));V.circle(g,...b,6,ink)}
 V.group(g,lean,-104,1,0,()=>{
 V.path(g,'M6 4 Q-32 '+(-20+wind*13)+' -81 '+(13+wind*21)+' Q-51 '+(6+wind*20)+' -7 12 Z',scarf,'#692b25',1.6);
 line([-9,7],[9,4],scarf,11);
 V.circle(g,0,-51,48,ink);V.circle(g,0,-51,45.6,'#fff5da');
 for(let i of [-1,1])V.circle(g,look*19+12*i,-54,3,ink);
 V.path(g,'M'+(look*18-8)+' -36 q8 '+smile+' 16 -1',null,ink,2.6);
 if(cap)V.path(g,'M-46 -64 Q-58 -98 -9 -105 Q28 -108 42 -85 Q58 -86 61 -78 Q13 -83 -46 -64Z',cap,ink,2);
 })
 })}
}


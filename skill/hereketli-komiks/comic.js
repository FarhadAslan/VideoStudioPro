window.K={
 panel(g,x,y,w,h,tilt,draw){
 g.save();g.translate(x,y);let p=new Path2D('M'+tilt+' 0 H'+w+' L'+(w-tilt)+' '+h+' H0 Z');
 g.save();g.clip(p);draw(w,h);g.restore();g.lineWidth=10;g.strokeStyle='#100e23';g.stroke(p);g.restore()},
 dots(g,w,h,c='#120d2933',step=14){
 const a=document.createElement('canvas');a.width=a.height=step;
 V.circle(a.getContext('2d'),step/2,step/2,step*.21,c);g.fillStyle=g.createPattern(a,'repeat');g.fillRect(0,0,w,h)},
 burst(g,x,y,r,c,n=14){
 g.save();g.translate(x,y);g.beginPath();for(let i=0;i<2*n;i++){let a=Math.PI*i/n,b=r*(i%2?.61:1);g.lineTo(b*Math.cos(a),b*Math.sin(a))}
 g.closePath();g.fillStyle=c;g.fill();g.restore()},
 bubble(g,x,y,w,text,tx,ty,size=48){
 g.save();g.font='bold '+size+'px Segoe UI';let lines=[''];for(let s of text.split(/\s+/)){let t=(lines.at(-1)+' '+s).trim();if(lines.at(-1)&&g.measureText(t).width>w*.82)lines.push(s);else lines[lines.length-1]=t}
 let h=size*(lines.length*1.22+.7),p=new Path2D();p.roundRect(x-w/2,y-h/2,w,h,h*.38);
 let a=x+Math.sign(tx-x)*w*.15,b=y+Math.sign(ty-y)*(h/2-12);
 let q=new Path2D('M'+(a-19)+' '+b+' L'+tx+' '+ty+' L'+(a+19)+' '+b);
 g.lineWidth=8;g.strokeStyle='#130e24';g.fillStyle='#fffdf2';g.stroke(q);g.stroke(p);g.fill(p);g.fill(q);
 lines.forEach((s,i)=>V.label(g,s,x,y+(i-(lines.length-1)/2)*size*1.22,size,w*.83,'#130e24'));g.restore()}
};

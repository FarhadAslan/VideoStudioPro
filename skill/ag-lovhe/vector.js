window.V={
 ease:x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x)),
 group(g,x,y,s,r,fn){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);fn();g.restore()},
 circle(g,x,y,r,c){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()},
 oval(g,x,y,a,b,c){g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fillStyle=c;g.fill()},
 path(g,d,c,stroke,w=2){const p=new Path2D(d);if(c){g.fillStyle=c;g.fill(p)}if(stroke){g.lineWidth=w;g.lineJoin=g.lineCap='round';g.strokeStyle=stroke;g.stroke(p)}},
 label(g,str,x,y,size,maxWidth,c='#fff'){g.save();g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font='bold '+size+'px "Segoe UI",sans-serif';if(g.measureText(str).width>maxWidth)g.font='bold '+Math.floor(size*maxWidth/g.measureText(str).width)+'px "Segoe UI",sans-serif';g.fillText(str,x,y);g.restore()},
 gradient(g,x,y,a,b,...colors){const grad=g.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));return grad}
};
// Whiteboard drawing primitives. Every frame is evaluated independently.
(()=>{
const ink='#192f45',cache=new Map();
function curve(d){
 if(cache.has(d))return cache.get(d);
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');
 path.setAttribute('d',d);
 const v={path,shape:new Path2D(d),len:path.getTotalLength()};
 if(cache.size>=512)cache.clear();
 cache.set(d,v);return v;
}
function marker(g,x,y,a,c,angle){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(.88,.88);g.globalAlpha*=a;
 const P=(d,fill,w=3)=>V.path(g,d,fill,w?ink:null,w);
 const skin='#ffcf9e',shade='#efa477';
 g.shadowColor='#19304732';g.shadowBlur=14;g.shadowOffsetX=9;g.shadowOffsetY=14;
 P('M70 66 Q55 14 104 2 Q146 -9 182 29 L284 118 L213 224 L97 160 Q55 143 49 110 Z',skin,4);
 g.shadowColor='transparent';
 P('M69 111 Q105 145 151 144 L240 195 L211 226 L85 154Z',shade,0);
 P('M203 205 L285 112 Q295 103 302 114 L2600 2100 L2480 2260 L202 235 Q189 220 203 205Z',V.gradient(g,240,160,560,440,'#236fa7','#398fbd','#398fbd00'),0);
 P('M205 208 L284 114 L305 128 L221 231Z','#89ddec',2);
 P('M75 127 Q38 116 57 86 Q71 71 92 89 L126 114 Q157 145 134 155 Q115 170 75 127Z',skin);
 P('M82 80 Q94 56 116 66 L153 102 Q175 130 150 134 Q139 138 127 124',skin);
 P('M99 68 Q109 42 129 53 L164 85 Q173 101 166 105 Q161 110 151 103',skin);
 g.save();g.rotate(.49);
 P('M1 0 L21 -8 L21 8Z',c,2);
 P('M15 -8 L45 -18 L45 18 L15 8Z',ink);
 P('M40 -18 Q44 -24 53 -24 L295 -24 Q314 -20 314 0 Q314 20 295 24 L53 24 Q44 24 40 18Z','#f3f6f5',4);
 P('M49 -21 L73 -22 L73 22 L49 21Z',c,0);
 P('M221 -24 H295 Q314 -21 314 0 Q314 20 295 24 H221Z',c,3);
 P('M75 11 H220 V21 H75Z','#c3d2de',0);
 P('M235 -13 H291',null,3);
 g.restore();
 P('M164 37 Q131 -5 101 0 L62 11 Q39 18 45 35 Q51 49 76 44 L104 40 Q124 61 149 66',skin,4);
 P('M48 25 Q52 17 66 17 L75 30 Q56 42 49 33Z','#ffe4c9',1.5);
 P('M180 84 Q150 62 123 68 Q106 72 83 50 Q65 33 51 47 Q37 63 59 84 L98 123 Q119 144 154 144 L199 176',skin,4);
 P('M54 49 Q61 42 75 55 L85 66 Q77 78 63 74 Q48 59 54 49Z','#ffe4c9',1.6);
 P('M121 89 Q107 108 117 125',null,2);
 g.restore();
}
window.B={
 ink,blue:'#187db8',gold:'#ffa727',red:'#df5445',green:'#18896b',
 board(g,t,W,H,bg='#fffef9'){
   g.fillStyle=bg;g.fillRect(0,0,W,H);
   let prev,next,active;
   const smooth=x=>x*x*(3-2*x),limit=x=>Math.max(0,Math.min(1,x));
   function point(a,b,p,c){
     const u=g.getTransform().transformPoint(p),value={a,b,x:u.x,y:u.y,c};
     if(t>=a&&t<b)active=value;
     else if(t>=b&&(!prev||prev.b<b))prev=value;
     else if(t<a&&(!next||next.a>a))next=value;
   }
   function stroke(d,a,b,c=ink,w=8,fill=null,hand=true){
     if(!(b>a))throw Error('Stroke duration must be positive');
     const p=curve(d),k=limit((t-a)/(b-a)),u=k*.72+smooth(k)*.28;
     if(hand)point(a,b,p.path.getPointAtLength(p.len*u),c);
     if(!k)return;
     g.save();g.lineJoin=g.lineCap='round';g.lineWidth=w;g.strokeStyle=c;
     if(fill&&k>.88){g.save();g.globalAlpha*=limit((k-.88)/.12);g.fillStyle=fill;g.fill(p.shape);g.restore()}
     if(k<1)g.setLineDash([p.len*u,p.len+2]);
     g.stroke(p.shape);g.restore()
   }
   function strokes(ds,a,b,c=ink,w=8,hand=true){
     const total=ds.reduce((s,d)=>s+curve(d).len,0)||1;let start=a;
     for(const d of ds){const end=start+curve(d).len/total*(b-a);if(end>start)stroke(d,start,end,c,w,null,hand);start=end}
   }
   function text(str,x,y,size,width,a,b,c=ink,hand=true){
     g.save();g.font='bold '+size+'px "Segoe Print","Comic Sans MS","Segoe UI",sans-serif';
     const m=g.measureText(str).width,f=Math.min(1,width/Math.max(1,m)),k=limit((t-a)/(b-a)),l=x-m*f/2;
     g.translate(l,y);g.scale(f,f);g.textBaseline='middle';g.textAlign='left';
     if(hand)point(a,b,{x:k*m,y:-size*.17+Math.sin(k*str.length*6)*size*.2},c);
     if(k>0){if(k<1){g.beginPath();g.rect(-size,-size*1.4,k*m+size,size*2.8);g.clip()}
     g.fillStyle=c;g.fillText(str,0,0)}
     g.restore()
   }
   function finish(){
     let p=active,alpha=1;
     if(!p&&prev&&next&&next.a-prev.b<.42){
       const f=smooth(limit((t-prev.b)/(next.a-prev.b)));
       p={x:prev.x+(next.x-prev.x)*f,y:prev.y+(next.y-prev.y)*f-45*Math.sin(f*Math.PI),c:next.c};
     }
     if(!p&&prev&&t-prev.b<.2){const k=(t-prev.b)/.2;p={...prev,x:prev.x+90*k,y:prev.y+65*k};alpha=1-k}
     if(!p&&next&&next.a-t<.18){const k=(next.a-t)/.18;p={...next,x:next.x+80*k,y:next.y+50*k};alpha=1-k}
     if(p){g.save();g.resetTransform();marker(g,p.x,p.y,alpha,p.c,.065*Math.sin(t*8));g.restore()}
   }
   return {stroke,strokes,text,finish};
 }
};
})();




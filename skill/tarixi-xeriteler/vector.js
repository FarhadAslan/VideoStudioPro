window.V={
 ease:x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x)),
 group(g,x,y,s,r,fn){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);fn();g.restore()},
 circle(g,x,y,r,c){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()},
 oval(g,x,y,a,b,c){g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fillStyle=c;g.fill()},
 path(g,d,c,stroke,w=2){const p=new Path2D(d);if(c){g.fillStyle=c;g.fill(p)}if(stroke){g.lineWidth=w;g.lineJoin=g.lineCap='round';g.strokeStyle=stroke;g.stroke(p)}},
 label(g,str,x,y,size,maxWidth,c='#fff'){g.save();g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font='bold '+size+'px "Segoe UI",sans-serif';if(g.measureText(str).width>maxWidth)g.font='bold '+Math.floor(size*maxWidth/g.measureText(str).width)+'px "Segoe UI",sans-serif';g.fillText(str,x,y);g.restore()},
 gradient(g,x,y,a,b,...colors){const grad=g.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));return grad}
};

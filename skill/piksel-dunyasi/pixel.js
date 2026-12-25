window.P={
 box(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},
 disc(g,x,y,r,c){r=Math.round(r);for(let i=-r;i<=r;i++){let a=Math.floor(Math.sqrt(r*r-i*i));P.box(g,x-a,y+i,2*a+1,1,c)}},
 sprite(g,x,y,rows,pal,k=1,flip=false){rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){let c=pal[row[i]];if(c)P.box(g,x+k*(flip?row.length-1-i:i),y+j*k,k,k,c)}})},
 noise(i){let n=Math.sin(i*78.233+3)*43758.5453;return n-Math.floor(n)}
}

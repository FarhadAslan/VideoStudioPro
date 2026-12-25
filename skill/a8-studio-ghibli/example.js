window.draw=(g,t,W,H,D,V)=>{
A8.sky(g,W,H);let seed=912,r=()=>((seed=seed*16807%2147483647)/2147483647),v=W<H,h=H*.49,
b=(x,y,w,l,c)=>{g.fillStyle=c;g.fillRect(x,y,w,l)},c=(...p)=>V.circle(g,...p),p=(...a)=>V.path(g,...a);
for(let i=0;i<9;i++){let x=r()*W+t*6,y=h*(.14+r()*.65);for(let j=0;j<34;j++){let z=r();c(x+z*300-150,y-r()*95*Math.sin(z*3.14),16+r()*38,j<14?'#c6e1e9':'#fffbed')}}
b(0,h,W,H-h,V.gradient(g,0,h,0,H,'#3984ae','#56beb6','#b9debb'));
for(let j=0;j<2;j++)for(let i=0;i<W;i+=3){let a=50+48*Math.sin(i*.006+j)+17*Math.sin(i*.013)+r()*5;b(i,h-a+j*46,4,a+3,j?'#508c89':'#80aab4')}
for(let i=0;i<800;i++)b((r()*W+t*(i%5))%W,h+48+r()*H*.22,r()*52,1+r()*3,'#fffde080');
let X=W*.71,Y=h+H*.11;
for(let i=0;i<120;i++)c(X+r()*W*.41-100,Y+r()*48,17+r()*39,i%3?'#366b62':'#739456');
V.group(g,X,Y,1,0,()=>{p('M-35 0L-19 -169H19L35 0Z','#fff0c9');p('M5 0L4 -169H19L35 0Z','#b3a6a3');b(-26,-112,52,28,'#bf4733');b(-29,-170,58,9,'#50434a');b(-16,-195,32,25,'#ffd477');p('M-29 -195L0 -218L29 -195Z','#b5442a');b(-4,-140,9,16,'#304459')});
let y=H*.82,x=W*.39,s=v?2.6:1.96;
b(0,y-68,W,H,'#b69971');b(0,y-65,W,H,'#ead09c');
for(let i=0;i<650;i++)b(r()*W,y-60+r()*H*.26,2+r()*36,1+r()*4,i%2?'#ad88684a':'#ffe7b8');
for(let i=0;i<6;i++){let z=i*W/5-10;b(z,y-163,27,112,'#674a37');b(z,y-163,8,112,'#bb8851')}b(0,y-152,W,15,'#77553c');b(0,y-154,W,5,'#ffc571');
V.oval(g,x-80,y,168,17,'#79626888');
let u=V.ease((t-1)/1.5)*(1-V.ease((t-7)/1.7)),a=Math.sin(t*6);
A8.actor(g,x,y-102*s,s,{right:[57+u*(18+9*a)+30*Math.sin(Math.PI*u),-22-u*111],left:[-35,-6],wind:Math.sin(t*4),lean:6*u,look:1,smile:3+u*8});
for(let i=0;i<370;i++){let z=r(),j=i%2,f=(j?W:0)+(j?-1:1)*z*W*.23,k=H-120+r()*160+100*z;c(f+Math.sin(t+z)*8,k,10+r()*38,['#24584a','#40794a','#94b94b','#678b39'][i%4]);if(i%7===0)c(f,k,8,'#fff2b1')}
A8.grain(g,W,H)
}



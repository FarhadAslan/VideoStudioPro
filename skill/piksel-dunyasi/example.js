window.notes=[[.3,330,.6,.05],[1,494,.5,.04],[1.6,659,.6,.04],[4,392,.4,.04],[4.5,494,.3,.05],[5,587,.6,.04],[7,659,.4,.05],[7.5,784,.4,.04],[8,988,1,.04]];
window.draw=(g,t,W,H,D,V)=>{
let b=(...a)=>P.box(g,...a),d=(...a)=>P.disc(g,...a),n=P.noise,S=Math.sin,h=Math.round(H*.6),X=W*.37+t*.9,Y=h-48+t*3,I='#161637',A='#fff5ac',B='#ffb45b',R='#e34b49';
let sky=['#24215c','#3b347b','#5c428b','#8e508d','#bd5986','#ef6879','#ff8664','#ffa95e','#ffd076'];
for(let i=0;i<h;i++)b(0,i,W,1,sky[Math.floor(i/h*9)]);
for(let i=0;i<60;i++){let x=n(i)*W,y=n(i+20)*h*.42;b(x,y,1,1,S(i+t*3)>.3?A:'#957ec8')}
d(X,Y,32,'#ffb662');d(X,Y,28,A);
for(let i=0;i<26;i++){let x=(n(i)*420+t*(i%4+1))%(W+80)-60,y=h*(.22+n(i+5)*.6);for(let j=0;j<7;j++){let a=n(i*j)*9;b(x+j*5,y-a,13,a+1,y<h*.49?'#724889':'#ef7179')}b(x-4,y,54,1,'#ffb06c')}
for(let j=0;j<2;j++)for(let x=0;x<W;x++){let z=x+t*(1+j),q=10+9*S(z*.043+j)+4*S(z*.13)+2*S(z*.28)+n(Math.floor(z))*2+(1-j)*9;b(x,h-q,1,Math.ceil(q)+1,j?'#614071':'#a95578')}
b(0,h,W,H-h,'#245083');for(let i=0;i<900;i++){let y=n(i+33)*(H-h),x=(n(i)*W+t*(1+y/8))%W;b(x,h+y,1+n(i+7)*8,1,Math.abs(x-X)<(12+y*.33)*n(i+91)?(i%2?A:B):['#3476a1','#4e92aa','#343e76','#876099'][i%4])}
let L=Math.round(W*.79-t*.7);
for(let i=0;i<60;i++){let a=22*(1-i/60)+n(i)*4;b(L+i-28,h+9-a,1,a+3,I)}
for(let i=0;i<49;i++){let a=6+Math.floor(i/12);b(L-a,h-58+i,a*2,1,i%24<12?'#ffdfab':R);b(L+1,h-58+i,a-1,1,i%24<12?'#a5718c':'#822c56')}
for(let i=0;i<3;i++)b(L-2,h-53+i*15,3,5,I);
b(L-9,h-60,18,3,I);b(L-6,h-69,12,9,I);b(L-4,h-68,8,7,A);for(let i=0;i<7;i++)b(L-i-1,h-76+i,2*i+2,1,I);b(L,h-81,1,6,I);
let beam=Math.max(0,S(t*1.7));g.globalAlpha=beam*.36;for(let i=0;i<L;i++)b(L-i,h-65-i*.08,1,1+i*.16,A);g.globalAlpha=1;d(L,h-65,2+beam*2,A);
for(let i=0;i<4;i++){let x=(t*13+i*13)%W,y=h-72+S(i*23)*8+S(t*2+i)*3;for(let j=-4;j<=4;j++)b(x+j,y-Math.abs(j)*S(t*5+i)*.66,1,1,I)}
let x=Math.round(W*(.19+.39*t/10)),y=Math.round(h+(H-h)*.55+2*S(t*3));
for(let i=0;i<24;i++)b(x-i*2,y+5+n(i)*4+S(i+t*4),4,1,'#94ddd5');
b(x,y-47,2,48,I);b(x-2,y-48,12,4,R);for(let i=0;i<38;i++){let a=Math.floor(i*.6);b(x-a-2,y-42+i,a,1,i>31?'#ff9448':'#fff0bc');b(x+3,y-39+i,Math.floor(i*.43),1,i<21?'#eb5960':'#f77c49')}
for(let i=0;i<8;i++)b(x-27+i,y+i,52-i*2,1,i===1?B:I);
for(let j=0;j<14;j++){let x=(j*37-t*11+500)%(W+50)-25;let a=H-9-12*S(x*.04);d(x,a+17,21,I);for(let i=0;i<9;i++)b(x+i,a+3-i*n(j)*1.4,1,17,I)}
}

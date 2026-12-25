window.notes=[[0.2,392,.3,.08],[1,523,.24,.06],[3,660,.24,.08],[4.8,110,.16,.12],[5,523,.3,.1],[5.15,659,.3,.1],[5.3,784,.45,.09],[7,1046,.5,.06],[8,784,.5,.07],[8.4,1046,.6,.08]];
window.draw=(g,t,W,H,D,V)=>{
let v=H>W,I='#15122d',Y='#ffda45',C='#40ead7',F='#fff6da',R='#ff484b',u=V.ease((t-2)/3),l=V.ease((t-5)/2),s=Math.sin(t*3),catching=V.ease((t-3)/2);
g.fillStyle=F;g.fillRect(0,0,W,H);
function city(w,h){
g.fillStyle=V.gradient(g,0,0,0,h,'#442490','#fd4570','#ffad45');g.fillRect(0,0,w,h);K.dots(g,w,h);V.circle(g,w*.72,h*.38,Math.min(w,h)*.31,Y);
for(let j=0;j<2;j++)for(let i=-1;i<16;i++){let x=i*w/12-((t*(j+1)*9)%(w/12)),y=h*(.49+.19*j+.15*Math.sin(i*44+j));g.fillStyle=j?I:'#552361';g.fillRect(x,y,w/11,h);g.fillRect(x+16,y-43,6,50);g.fillStyle=l>(i+2)/18?Y:'#883770';for(let a=y+17;a<h;a+=42)g.fillRect(x+12,a,w/24,13)}
}
function star(x,y,r){V.group(g,x,y,r/100,t*.55,()=>{K.burst(g,0,0,150+10*s,'#fff8a477',13);K.burst(g,0,0,108,I,5);K.burst(g,0,0,95,Y,5);K.burst(g,0,0,57,F,5)})}
let scene=(w,h)=>{city(w,h);star(w*(.3+.43*u),h*(.25+.45*u),65+30*u);if(t>5){g.globalAlpha=l;for(let i=0;i<15;i++)K.burst(g,(i*127)%w,h*.21+90*Math.sin(i*32+t),9+5*Math.sin(i+t),F,4);g.globalAlpha=1}};
let hero=(w,h)=>{city(w,h);
let z=Math.min(w/960,h/980)*(1+.045*Math.sin(t*1.6)),x=w*.41,y=h*.53+11*s;
V.group(g,x,y,z,-.08+.04*s,()=>{
let p=(d,c)=>V.path(g,d,c,I,13),o=(x,y,r,c)=>{V.circle(g,x,y,r,I);V.circle(g,x,y,r-10,c)};
p('M-100 120 L-380 '+(80+40*s)+' L-308 194 L-420 247 L-83 220Z',R);
p('M-125 160 Q-210 300 -150 450 H142 Q170 220 102 162Z',C);
p('M-120 252 L-64 374 H98 L128 278 L55 314Z','#11889e');o(4,283,49,Y);
V.group(g,132,230,1,.51-.85*catching,()=>{p('M0 -44 H192 V42 H0Z',C);o(0,0,61,'#11889e');o(190,0,68,C);o(224,-35,29,C)});
p('M-162 110 Q-14 170 146 90 L135 203 Q-13 252 -150 190Z',R);
V.group(g,0,0,1,.09*s-.13+u*.23,()=>{
p('M-44 -174 L-92 -297',null);o(-92,-297,31,R);
p('M-210 32 V-90 Q-210 -207 -78 -207 H94 Q217 -207 217 -80 V30 Q217 136 100 136 H-99 Q-210 136 -210 32Z',C);
o(-202,-15,55,'#11889e');
p('M-136 -40 Q-136 -121 -56 -121 H126 Q197 -121 197 -38 V9 Q197 84 111 84 H-55 Q-136 84 -136 7Z',I);
for(let a of [-52,108]){let b=a+16*(1-u);if(l>.5)V.path(g,'M'+(b-30)+' 0 q30 -60 60 0',null,Y,16);else V.oval(g,b,-27+27*u,21,3+39*Math.min(1,Math.abs(Math.sin(t*1.6+.6))*8),Y)}
V.path(g,'M-164 -99 Q-158 -166 -86 -166 H2',null,F,15);
V.path(g,'M10 26 q24 '+(l*36-9)+' 49 0',null,F,9)});
star(423-59*u,-225+305*u+9*s,83+14*s)});
K.bubble(g,w*.54,h*.122,w*.52,t<5?'O nədir?':t<6.8?'Tutdum!':'Şəhər işıqlandı!',x+80,y-188*z,Math.min(56,w*.06))
};
if(v){K.panel(g,24,24,W-48,514,16,scene);K.panel(g,24,562,W-48,H-586,22,hero)}
else{K.panel(g,24,24,682,H-48,54,scene);K.panel(g,720,24,W-744,H-48,54,hero)}
}


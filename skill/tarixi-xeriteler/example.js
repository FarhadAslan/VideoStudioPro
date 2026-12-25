// First passenger journey. Sources and schematic limits in SOURCES.md.
window.years=[];
window.notes=[196,293.66,349.23,392,466,392,349,293.66,220,330,392,440,392,349,293.66,261.63,196,293.66,392,587.33].flatMap((f,i)=>[[i*.49,f,.56,.064],[i*.49,f/2,1.1,.048],[i*.49+.22,81,.12,.032]]);
window.draw=(g,t,W,H,D,V)=>{
 const p=H>W,u=t/D,run=V.ease((u-.10)/.72),c=M.ink,red='#ae3025',cream='#fff0cd';
 const A=[44.79,41.73],B=[46.36,40.68],C=[49.86,40.4],route=[A,B,C];
 const span=(p?8.2:11.9)+(p?2.8:4.3)*(1-Math.sin(Math.PI*u));
 const m=M.map(g,W,H,{center:[47.32+.52*(run-.5),40.98],span,graticule:1,
   paper:'#efdbaf'});
 const G=(x,y,k,a,f)=>V.group(g,x,y,k,a,f),P=(...args)=>V.path(g,...args);
 function type(txt,x,y,sz,color,font='Georgia',max=W*.88){g.save();g.font='bold '+sz+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.fillText(txt,x,y,max);g.restore()}
 function box(x,y,w,h,col,r=0){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=col;g.fill()}
 const shade=V.gradient(g,0,0,0,H,'#172e4066','#172e4000','#172e4000','#172e4055');box(0,0,W,H,shade);
 const sheet=g.createRadialGradient(W*.5,H*.5,20,W*.5,H*.5,Math.max(H,W)*.65);
 sheet.addColorStop(0,'#fff6ca1c');sheet.addColorStop(1,'#55290839');box(0,0,W,H,sheet);
 const hd=p?326:174,foot=p?267:135;
 box(0,0,W,hd,c);box(0,hd-7,W,7,'#d7ae60');box(0,H-foot,W,foot,c);box(0,H-foot,W,6,'#d7ae60');
 g.strokeStyle='#d7ae60';g.lineWidth=2;g.strokeRect(22,22,W-44,H-44);
 type('Q A F Q A Z    /    D Ə M İ R   Y O L U',W/2,p?91:55,p?28:24,'#edc77c','"Segoe UI"');
 type('Tiflis — Bakı',W/2,p?192:116,p?94:72,cream);
 if(p)type('İLK SƏRNİŞİN QATARI',W/2,272,28,cream,'"Segoe UI"');
 G(p?W-129:W-145,hd+(p?171:140),p?.93:.78,0,()=>{
  V.circle(g,0,0,83,'#ffedc9b0');g.strokeStyle=c;g.lineWidth=2;g.beginPath();g.arc(0,0,76,0,Math.PI*2);g.stroke();
  for(let i=0;i<32;i++)G(0,0,1,Math.PI*i/16,()=>P('M0 -72V-65',null,c,2));
  for(let i=0;i<8;i++)G(0,0,i%2?.55:1,Math.PI*i/4,()=>{
    P('M-12 0 L0 -93 L12 0Z',i===0?red:c);P('M0 0 L0 -80 L9 0Z',cream)
  });V.circle(g,0,0,10,red);type('Şm',0,-117,27,c);
 });
 const t0=p?hd+162:hd+113;
 G(p?185:195,t0,p?.97:.97,-.048,()=>{
  box(-125,-59,250,118,cream,8);g.strokeStyle=red;g.lineWidth=4;g.strokeRect(-117,-51,234,102);type('1883',0,0,75,red);
 });
 const [sx,sy]=m.xy([52.2,40.25]);
 G(Math.min(W-65,sx),sy+64,1,-1.36,()=>type('Xəzər dənizi',0,0,p?32:35,'#194d60','Georgia',290));
 m.line(route,1,'#49392987',5,[8,13],null);
 const loc=m.line(route,run,red,10);
 for(const [pt,name,dx,dy] of [[A,'Tiflis',p?2:0,-93],[B,'Yelizavetpol',0,70],[C,'Bakı',0,-78]]){
   m.pin(pt,11,red);m.label(pt,name,dx,dy,p?45:46);
 }
 m.label(B,'(Gəncə)',0,116,32,c);
 if(u<.91)G(loc.x,loc.y,p?1.04:1,0,()=>{
   g.globalAlpha=1-V.ease((u-.82)/.09);
   for(let i=0;i<5;i++){const k=(t*1.45+i*.2)%1;g.save();g.globalAlpha*=1-k;V.circle(g,22-k*56,-45-k*39,6+k*13,cream);g.restore()}
   box(-42,-39,32,34,c,3);box(-47,-44,41,7,red);box(-35,-33,16,13,cream);
   box(-17,-28,54,25,c,7);box(16,-43,12,21,c);box(12,-45,20,6,c);
   box(-46,-9,90,8,red);P('M36 -12L52 4H34Z',c);
   for(const x of [-29,-5,22]){V.circle(g,x,0,11,cream);V.circle(g,x,0,8,c);V.circle(g,x+3*Math.cos(t*14),3*Math.sin(t*14),3,cream)}
 });
 const captions=['Tiflis stansiyasından yola düşür','Yelizavetpoldan keçir','9 may 1883  ·  Bakıya çatır'];
 type(captions[run<.29?0:run<.996?1:2],W/2,H-(p?179:87),p?47:42,cream,'"Segoe UI"');
 type('Sxematik marşrut  ·  Tiflis – Yelizavetpol – Bakı',W/2,H-(p?92:46),p?28:22,'#edc77c','"Segoe UI"');
};


// "The Thirsty Flower", 10 s, 1920x1080. Four shots: 0-2.5 strut, 2.5-5 watering, 5-7.2 spring and scare, 7.2-10 kiss + iris.
const K=(t,k)=>A7.key(t,k),GROUND=900;

function yard(g){
 const s=(...a)=>A7.shape(g,...a),b=(...a)=>A7.box(g,...a),pen=(p,w=2.4,c)=>A7.pen(g,p,w,c,A7.rng(Math.round(p[0][0]*3+p[0][1]*7+1)));
 // sky, far roofs
 b(-20,-20,1960,560,'#cdd2c6',{w:0,dir:.08});
 for(let [x,y,q] of [[620,120,1],[1120,70,1.25],[1420,190,.8]])for(let i=0;i<5;i++)s(Array.from({length:14},(_,k)=>[x+(i-2)*58*q+Math.cos(k*.449)*(76-Math.abs(i-2)*17)*q,y-(2-Math.abs(i-2))*13*q+Math.sin(k*.449)*(34-Math.abs(i-2)*6)*q]),'#dfe1d6',{w:0,dir:.1,seed:i+9});
 const far={w:2.2,ink:'#5f685e'};
 for(let [x,w,y,c] of [[430,300,330,'#9fab9d'],[700,260,285,'#94a194'],[930,330,340,'#a3ae9f'],[1230,300,295,'#97a496']]){
  b(x,y+70,w,240,'#b4b9a9',far);s([[x-18,y+78],[x+42,y-10],[x+w-42,y-10],[x+w+18,y+78]],c,{...far,seed:x});
  for(let i=1;i<4;i++)pen([[x-8+i*4,y+78-i*22],[x+w+8-i*4,y+78-i*22]],1.3,'#76807480');
  b(x+w*.62,y-58,36,66,'#a99387',{...far,hatch:.35});b(x+w*.62-5,y-66,46,11,'#b7a99b',far);
  b(x+w*.3,y+22,34,38,'#7f8b81',far)}
 // garden wall
 b(380,455,1260,270,'#c0bdab',{hatch:0,tex:1.2,seed:21});
 A7.bricks(g,560,520,3,3,4);A7.bricks(g,850,640,2,4,8);A7.bricks(g,1395,500,4,3,12);
 for(let i=0;i<13;i++)b(376+i*98,436,96,26,i%3?'#a9a797':'#b3b09f',{w:2.4,seed:40+i});
 for(let p of [[[740,470],[752,520],[738,556],[757,600]],[[1180,470],[1172,510],[1190,548]],[[1010,560],[1040,575],[1052,610]]])pen(p,1.6,'#6d6c60');
 // ivy over the wall
 {let r=A7.rng(77);for(let [x0,n] of [[1010,34],[1090,26],[620,20]]){pen([[x0,440],[x0+14,500],[x0-6,560],[x0+16,618]],3,'#4d5a49');
  for(let i=0;i<n;i++){let u=r(),x=x0+(r()-.5)*(95-u*62),y=434+u*185,q=11+r()*8,a=r()*6;s([0,1,2,3,4,5,6,7,8,9].map(k=>[x+Math.cos(a+k*.628)*q*(k%2?.66:1.05),y+Math.sin(a+k*.628)*q*(k%2?.66:1.05)]),['#7d8d74','#8c9a80','#6f8069'][i%3],{w:1.9,seed:i+3,j:.6})}}}
 // left house
 b(-20,-20,440,760,'#d3cebb',{seed:31,hatch:.12});A7.bricks(g,-10,30,4,2,17);A7.bricks(g,300,560,5,2,23);A7.bricks(g,20,650,3,1,25);
 b(-20,690,446,52,'#a5a596',{seed:33});for(let x of [90,205,330])pen([[x,692],[x+3,740]],2);
 b(400,-20,24,712,'#b3b0a0',{seed:34});for(let y=30;y<680;y+=62)pen([[400,y],[424,y+2]],2);
 // door with a drawn arch and planks
 s([[92,742],[92,392],[112,342],[160,306],[210,298],[260,306],[308,342],[328,392],[328,742]],'#b4ad9b',{w:3.6,seed:35});
 s([[116,742],[116,398],[134,356],[172,328],[210,322],[248,328],[286,356],[304,398],[304,742]],'#86967f',{w:3.4,seed:36,tex:2});
 for(let x of [147,178,210,242,273])pen([[x,x===210?322:344],[x+1,740]],2.2);
 for(let y of [430,650]){b(118,y,130,17,'#5e6860',{w:2.4,seed:y});for(let x of [134,180,226])V.circle(g,x,y+8,3.6,'#2b2c29')}
 s([[180,372],[210,350],[240,372],[240,408],[180,408]],'#9fae9f',{w:2.8});pen([[210,352],[210,408]],2.2);
 V.circle(g,284,556,11,A7.ink);V.circle(g,284,556,8,'#c4b793');b(276,576,17,30,'#a99a78',{w:2.2});
 // step, lantern (off), window box
 b(76,732,268,30,'#bdbaa9',{w:3.2,seed:37});b(56,758,308,34,'#aeac9c',{w:3.2,seed:38});
 pen([[352,372],[352,350],[374,350]],4);s([[356,372],[392,372],[386,424],[362,424]],'#c9cbbd',{w:2.8});s([[350,374],[374,354],[398,374]],'#66706a',{w:2.6});
 b(150,40,150,168,'#a49a87',{w:3.4});b(164,54,122,140,'#7e8a85',{w:2.6});pen([[225,54],[225,194]],5,'#a49a87');pen([[164,120],[286,120]],5,'#a49a87');
 s([[166,56],[208,56],[190,110],[168,150]],'#dbd8c8',{w:1.9});s([[284,56],[244,56],[260,110],[283,150]],'#dbd8c8',{w:1.9});
 b(138,206,176,18,'#8f8674',{w:3});
 for(let [x,q] of [[96,-1],[302,1]]){b(x,40,50,168,'#879780',{w:3,seed:x});for(let y=56;y<200;y+=17)pen([[x+7,y],[x+43,y]],1.8)}
 // right: timber shed, window, shelf, barrel, downpipe
 b(1560,130,400,640,'#b5ab98',{seed:51,tex:1.6});
 for(let x=1560;x<1930;x+=47){pen([[x,132],[x+2,768]],2.5);let r=A7.rng(x);for(let i=0;i<5;i++){let y=170+r()*560;pen([[x+14+r()*12,y],[x+18+r()*12,y+30+r()*50]],1.1,'#6b6355')}}
 s([[1505,146],[1590,20],[1960,20],[1960,146]],'#7c887e',{w:4,seed:52});
 for(let j=0;j<4;j++)for(let i=0;i<9;i++){let x=1512+i*56+(j%2)*28+(3-j)*21,y=116-j*31;s([[x,y],[x+52,y],[x+50,y+27],[x+27,y+34],[x+3,y+27]],i*j%3?'#87938a':'#768279',{w:2,seed:i*9+j,j:1})}
 b(1498,144,470,18,'#6e746b',{w:3});
 b(1650,240,236,220,'#968b78',{w:3.6});b(1668,258,200,184,'#7b8782',{w:2.8});
 for(let x of [1735,1802])pen([[x,258],[x,442]],7,'#968b78');pen([[1668,350],[1868,350]],7,'#968b78');
 for(let [x,y] of [[1684,280],[1752,370],[1818,276]])for(let i=0;i<3;i++)pen([[x+i*9,y+34],[x+i*9+20,y]],1.5,'#a9b3aa');
 b(1634,458,268,20,'#847a68',{w:3.2});
 for(let [x,h] of [[1662,40],[1728,52],[1800,36]]){s([[x,458-h],[x+46,458-h],[x+38,457],[x+8,457]],'#b28779',{w:2.8,seed:x,hatch:.3});b(x-4,452-h,54,11,'#bb9385',{w:2.5})}
 b(1524,160,24,560,'#8b968f',{w:3,hatch:.4});for(let y of [250,430,610])b(1517,y,38,15,'#78837c',{w:2.6});
 s([[1524,712],[1548,712],[1548,742],[1510,766],[1494,750]],'#8b968f',{w:3});
 // ground
 A7.cobbles(g,1920,738,1100);
 b(376,722,1190,22,'#a3a292',{w:3,seed:61});b(1556,752,400,34,'#a9a797',{w:3.2,seed:62});
 // rain barrel
 A7.shadow(g,1700,898,105);
 s([[1618,668],[1782,668],[1800,780],[1780,896],[1620,896],[1600,780]],'#a08f78',{w:4,seed:63,hatch:.28,tex:1.8});
 for(let x of [1648,1682,1718,1752])pen([[x,670],[x+(x-1700)*.14,782],[x,894]],2.2);
 for(let y of [700,850])s([[1606,y],[1794,y],[1796,y+18],[1604,y+18]],'#6b736d',{w:2.8,seed:y});
 V.oval(g,1700,668,84,17,A7.ink);V.oval(g,1700,668,79,13,'#87948f');
 // crate under the pot
 A7.shadow(g,1254,914,122);
 b(1158,800,184,114,'#a3947d',{w:3.8,seed:71,hatch:.15,tex:2});
 for(let y of [836,874])pen([[1160,y],[1340,y+1]],3);
 for(let x of [1162,1318]){b(x,802,20,110,'#8f816c',{w:2.8,seed:x});for(let y of [818,855,893])V.circle(g,x+10,y,3,'#2e2b27')}
 b(1148,790,204,18,'#b3a48c',{w:3.4,seed:72});
 // grass in the joints, pebbles
 {let r=A7.rng(19);for(let [x,y] of [[470,748],[930,744],[1440,752],[1128,912],[1370,914],[1590,902],[380,790]])for(let i=0;i<7;i++)pen([[x+i*5,y],[x+i*5+(r()-.5)*22,y-12-r()*20]],2.6,i%2?'#5f6f58':'#7b8a6f')}
 // thin paper wash: pushes the painting behind the actors
 g.fillStyle='#cfcdbf33';g.fillRect(0,0,1920,1080)
}

function can(g,x,y,a){V.group(g,x,y,1,a,()=>{
 let P=(d,c,w=4)=>V.path(g,d,c,A7.ink,w);
 P('M44 86 L104 14 L120 26 L50 106Z','#87928c');P('M98 6 L132 32 L124 42 L90 16Z','#a3aca5');
 g.lineCap='round';for(let [c,w] of [[A7.ink,13],['#87928c',6]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-42,40);g.quadraticCurveTo(-34,0,0,0);g.quadraticCurveTo(34,0,42,40);g.stroke()}
 P('M-50 36 Q0 26 50 36 L56 104 Q0 118 -56 104Z','#9aa59e');P('M-53 62 Q0 54 53 62 M-55 90 Q0 102 55 90',null,2.6);
 g.strokeStyle='#2a2c2450';g.lineWidth=2;for(let i=0;i<5;i++){g.beginPath();g.moveTo(28+i*4,46+i*3);g.lineTo(32+i*4,80);g.stroke()}
 P('M-50 36 Q0 26 50 36 Q0 46 -50 36Z','#5d6762',3)})}

function pot(g,x,y,sq=1){V.group(g,x,y,1,0,()=>{g.scale(2-sq,sq);
 V.path(g,'M-58 -72 L58 -72 L43 0 L-43 0Z','#b48576',A7.ink,4.5);
 g.fillStyle='#2a2c2420';g.fill(new Path2D('M18 -72 L58 -72 L43 0 L14 0Z'));
 V.path(g,'M-68 -98 H68 V-70 H-68Z','#c09587',A7.ink,4.5);V.path(g,'M-40 -52 L-34 -18 M-26 -56 L-22 -30 M-50 -84 H-8 M34 -84 H52',null,'#6b463c',2.2)})}

function flower(g,[ax,ay,bx,by,x,y,s],{droop=0,turn=0,face='happy',rot=0,sway=0,blink=0}={}){
 // hose stem with an ink edge, two leaves on its lower third
 for(let [c,w] of [[A7.ink,18],['#82936f',10.5]]){g.beginPath();g.moveTo(1250,692);g.bezierCurveTo(ax,ay,bx,by,x,y);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke()}
 let q=.24,m=1-q,L=(a,b,c,d)=>m*m*m*a+3*m*m*q*b+3*m*q*q*c+q*q*q*d,lx=L(1250,ax,bx,x),ly=L(704,ay,by,y);
 for(let d of [-1,1])V.group(g,lx,ly+(d>0?14:0),.55+s*.45,0,()=>{g.scale(d,1);g.rotate(droop*.95-.42+sway*d);V.path(g,'M0 0 Q26 -34 84 -10 Q46 24 0 0Z','#8c9d79',A7.ink,4);V.path(g,'M8 -1 Q40 -8 66 -7',null,'#4f5d47',2.4)});
 V.group(g,x,y,s,rot,()=>{
  for(let i=0;i<9;i++){let a=i*Math.PI*2/9+.2,k=turn*Math.max(0,-Math.cos(a))*.42,o=Math.max(0,-Math.sin(a))*droop*.45;
   V.group(g,Math.cos(a)*(56-56*k-20*o),Math.sin(a)*(56-20*o)+droop*9,1,a+droop*Math.cos(a)*.6,()=>{V.path(g,'M-22 -13 Q8 -31 35 -13 Q44 0 35 13 Q8 31 -22 13Z',i%2?'#c99b8d':'#d3aa9b',A7.ink,4.2);V.path(g,'M2 0 L22 0',null,'#8d5f53',2.4)})}
  V.circle(g,0,0,48,A7.ink);V.circle(g,0,0,43.5,'#ece5cd');
  let f=-turn*13,P=(d,c,w=4)=>V.path(g,d,c||null,A7.ink,w);
  if(face==='sleep'){P(`M-22 0 q8 8 16 0 M6 0 q8 8 16 0 M-9 22 q9 -9 18 0`)}
  else{for(let i of [-1,1]){let ex=f+i*14;
    if(blink||face==='kiss')P(`M${ex-9} -8 q9 9 18 0`,0,4.4);
    else{V.oval(g,ex,-9,7.5,14.5,A7.ink);V.path(g,`M${ex} -9 l${turn?-13:9} -9 l0 9Z`,'#ece5cd')}
    P(`M${ex-8} -30 q8 -7 16 0`,0,3.2);P(`M${ex+i*7} -20 l${i*8} -6`,0,3)}
   if(face==='kiss')V.group(g,-46,14,.74,-.2,()=>{V.path(g,'M16 -18 Q-20 -20 -19 -5 Q-10 0 -19 5 Q-20 20 16 18Z','#a95e51',A7.ink,4)});
   else V.path(g,`M${f-20} 12 Q${f} 22 ${f+20} 12 Q${f+10} 35 ${f} 34 Q${f-10} 35 ${f-20} 12Z`,'#a95e51',A7.ink,3.6)}
 })}

window.draw=(g,t,W,H,D,V)=>{
 const fear=t>5.38&&t<7.2,shiver=t>6.1&&t<8.1?Math.sin(t*88)*3*(1-V.ease((t-7.4)/.6)):0;
 // camera: one entry per shot, then its slow move
 let c=t<2.5?K(t,[[0,[930,540,1.04]],[2.5,[985,560,1.12],'lin']]):t<5?K(t,[[2.5,[1120,585,1.7]],[5,[1140,595,1.82]]]):t<7.2?K(t,[[5,[1010,560,1.14]],[5.38,[1010,560,1.14]],[5.6,[1010,480,1.08],'out'],[7.2,[1010,500,1.12]]]):K(t,[[7.2,[1020,490,1.55]],[8.2,[985,490,1.62]],[10,[935,480,1.72]]]);
 let z=c[2],hw=W/2/z,hh=H/2/z,cx=Math.min(1920-hw,Math.max(hw,c[0]+A7.ring(t,5.38,9,13,6))),cy=Math.min(1080-hh,Math.max(hh,c[1]+A7.ring(t,5.38,14,11,6)+A7.ring(t,6.45,5,12,9)));
 g.translate(W/2,H/2);g.scale(z,z);g.translate(-cx,-cy);
 g.imageSmoothingQuality='high';g.drawImage(A7.still('yard',1920,1080,1.8,yard),0,0,1920,1080);

 // --- hero: planted walk to 2.2 s, then keyed acting ---
 let u=Math.min(1,Math.max(0,(t-1.75)/.5)),dist=t<1.75?t*365:639+111*(1-(1-u)**1.64),walk=1-V.ease((t-1.95)/.3),f=dist/300*Math.PI*2,[sa,sb]=A7.steps(dist),B=250;
 let hip=K(t,[[2.25,[1000,724]],[2.7,[1006,728]],[3.9,[1006,728]],[4.35,[1014,738]],[5.05,[1014,738]],[5.32,[1022,758]],[5.52,[905,596],'out'],[5.86,[868,722]],[5.98,[866,752]],[6.2,[866,724]],[8.15,[862,724]],[8.32,[850,726],'out'],[8.46,[850,726]],[8.85,[866,726]]]);
 let neck=K(t,[[2.25,[1018,549]],[2.7,[1032,554]],[3.9,[1032,554]],[4.35,[1080,594]],[5.05,[1088,598]],[5.32,[1078,628]],[5.5,[858,352],'out'],[5.84,[846,520]],[5.98,[842,592]],[6.22,[838,548]],[7.2,[838,550]],[7.9,[846,552]],[8.18,[852,552]],[8.32,[838,556],'out'],[8.46,[837,556]],[8.85,[866,552]]]);
 if(t<2.25)hip=[B+dist,724-walk*13*Math.abs(Math.sin(f))],neck=[hip[0]+18+walk*7*Math.cos(2*f),hip[1]-175-walk*6*Math.sin(2*f+1)];
 let melt=V.ease((t-8.75)/.4),sw=Math.sin((t-8.75)*6.4)*melt;
 hip[0]+=shiver+sw*13;neck[0]+=-shiver+sw*-7;neck[1]+=A7.ring(t,5.98,16,3.2,5)+Math.abs(sw)*5;
 let footL=t<5?[B+sa[0],886-sa[1],sa[2]]:K(t,[[5.32,[925,886,0]],[5.52,[828,742,-.5],'out'],[5.86,[790,886,0]]]);
 let footR=t<5?[B+sb[0],886-sb[1],sb[2]]:K(t,[[5.32,[1075,886,0]],[5.52,[985,748,.55],'out'],[5.88,[936,886,0]]]);
 let swing=[hip[0]-20+95*Math.cos(f),hip[1]-72-22*Math.abs(Math.sin(f)),1.25-.5*Math.cos(f)];
 let hl=t<2.25?swing:K(t,[[2.25,[885,652,1.75]],[2.65,[966,700,.25]],[3.9,[966,700,.25]],[4.35,[1004,812,1.1]],[5.05,[1004,812,1.1]],[5.32,[985,830,1.2]],[5.5,[704,300,-2.2],'out'],[5.86,[715,400,-2.4]],[6.25,[812,618,-1.05]],[7.9,[812,622,-1.05]],[8.3,[752,600,-2],'out'],[8.46,[752,600,-2]],[8.85,[834,640,-.35]]]);
 let hr=t<2.25?[hip[0]+88+walk*12*Math.cos(f),hip[1]-40,1.57]:K(t,[[2.25,[1088,684,1.57]],[2.65,[1165,502,1.5]],[3.85,[1165,502,1.5]],[4.3,[1078,668,1.57]],[5.05,[1078,668,1.57]],[5.32,[1080,690,1.57]],[5.5,[1010,282,-.9],'out'],[5.86,[985,390,-.75]],[6.25,[892,620,-2.1]],[7.9,[892,624,-2.1]],[8.3,[918,650,-.1],'out'],[8.46,[918,650,-.1]],[8.85,[912,642,-2.75]]]);
 if(t>=6.2){hl[0]+=shiver;hr[0]+=shiver;hl[0]+=sw*8;hr[0]+=sw*8}
 let blink=[1.05,4.12,6.75,7.7].some(b=>t>b&&t<b+.11);
 let face=t<2.35?{look:[.62,-.05],mouth:'whistle',brow:.6}:t<3.95?{look:[.85,.45],mouth:'smile'}:t<4.62?{look:[.95,.6],mouth:'flat',brow:1}:t<5.38?{look:[.95,.55],eye:'wide',mouth:'o',hair:V.ease((t-4.62)/.3)*.35}:
  t<6.15?{look:[.75,-.75],eye:'wide',mouth:'scream',hair:1}:t<7.35?{look:[.8,-.8],mouth:'sad',brow:1.1,hair:.7}:t<8.12?{look:[.85,-.5+V.ease((t-7.5)/.6)*.5],mouth:'flat',brow:1.2,hair:.45}:
  t<8.62?{look:[.8,0],eye:'wide',mouth:'o',hair:1,squash:K(t,[[8.12,1],[8.24,.86,'out'],[8.62,1.04]])}:t<8.82?{look:[.55,0],eye:'closed',mouth:'smile',hair:.4}:{look:[.42,-.1],eye:'happy',mouth:'grin',brow:.8,hair:.1*Math.sin(t*9)};
 if(t>8.46)face.lips=.95;
 let tilt=t<2.35?.07*Math.sin(f*2):K(t,[[2.35,.05],[3.9,.1],[4.35,.3],[5.05,.32],[5.32,.42],[5.5,-.34,'out'],[5.98,.12],[6.3,-.14],[7.9,-.1],[8.18,-.05],[8.32,-.16,'out'],[8.46,-.16],[8.85,.06]])+sw*.13;
 let knock=t>6.1&&t<7.6?Math.sin(t*44)*.55:0;

 // flung can: ballistic, clangs at 6.45, one bounce, rests on its side
 const loose=t>5.42;
 if(loose){let a=Math.min(1,(t-5.42)/1.03),b=Math.min(1,Math.max(0,(t-6.45)/.32));if(a===1)A7.shadow(g,600,902,66);can(g,1010-a*390-b*46,520+a*334-1720*a*(1-a)-150*b*(1-b),-a*Math.PI*2.5-(b*(1-b))*1.2)}
 let air=Math.max(0,GROUND-14-Math.max(footL[1],footR[1]));A7.shadow(g,hip[0]+4,GROUND+3,118-Math.min(60,air*.4));
 let h=A7.hero(g,{hip,neck,footL,footR,handL:[...hl,fear&&t<6.15||(t>8.25&&t<8.7)?'open':t<2.25?'fist':'relax',t>2.3&&t<5.2?-1:1],handR:[...hr,!loose?'fist':t<6.15||(t>8.25&&t<8.7)?'open':'relax',t>6.15?-1:1],tilt,face:{...face,blink},
  bendL:t<2.25?1:t<5.3?1:t<6?-1:1,bendR:t<5.42?K(t,[[2.2,-1],[2.6,.8]]):t<6?1:-1,kneeL:-1+Math.max(0,knock)*1.6,kneeR:-1-Math.min(0,knock)*-1.6,spine:t<2.3?-14:K(t,[[2.3,-14],[4.35,-30],[5.32,-44],[5.5,20,'out'],[5.98,-34],[6.25,12],[8.8,-10]])+sw*16});

 // --- pot and flower ---
 let quake=t>4.55&&t<5.38?Math.sin(t*95)*(1.5+(t-4.55)*5):0,sq=K(t,[[4.9,1],[5.32,.84],[5.42,1.16,'out'],[5.6,.95],[5.75,1]]);
 let st=K(t,[[4.9,[1236,570,1300,520,1322,622,.62]],[5.36,[1240,630,1286,592,1304,668,.55]],[5.52,[1250,470,1250,300,1250,176,1.12],'out'],[5.8,[1250,500,1250,390,1250,292,.98]],[6.1,[1250,490,1252,370,1246,258,1]],[7.35,[1250,490,1252,370,1246,268,1]],[7.72,[1262,500,1300,360,1284,262,1]],[8.2,[1290,420,1180,250,984,462,1],'out'],[8.32,[1290,420,1165,255,953,466,1]],[8.46,[1290,420,1165,255,952,466,1]],[8.98,[1280,440,1250,270,1128,392,1]]]);
 let ring=A7.ring(t,5.5,46,2.1,2.4),idle=t>6?Math.sin(t*5)*9*(t<7.4||t>8.8?1:.2):0;st[0]-=ring*.3;st[2]+=ring*.5;st[4]+=ring+idle+quake;st[2]+=quake;
 if(t<4.9)st[5]+=t>3&&t<3.95?Math.sin(t*26)*2.5:0;
 pot(g,1250+quake,790,sq);
 flower(g,st,{droop:t<5.36?1:0,turn:K(t,[[6.2,0],[6.6,1]]),face:t<5.38?'sleep':t>7.8&&t<8.6?'kiss':'happy',rot:t<5.38?.55:ring*.006+idle*.008+K(t,[[7.4,0],[8.2,-.12],[8.9,-.1]]),sway:Math.sin(t*5)*.08+ring*.006,blink:t>6.9&&t<7.02||t>9.2&&t<9.32});
 // rim over the stem foot
 V.path(g,`M${1182+quake} ${790-98*sq} h136 v${15*sq} h-136Z`,'#c09587');V.path(g,`M${1182+quake} ${790-98*sq} h136`,null,A7.ink,4.5);

 // --- can in hand, water, front arm ---
 if(!loose)can(g,hr[0],hr[1]+24,K(t,[[2.5,walk*.06*Math.sin(f)],[2.86,.86],[3.75,.86],[4.05,0]]));
 h.front();
 for(let i=0;i<48;i++){let t0=2.88+i*.0185,a=t-t0;if(a<0||a>.46)continue;let k=(i*.618)%1,l=(i*.382+.3)%1,x=1233+k*16+a*(k*150-35),y=612+k*22+l*10+a*(40+l*70)+620*a*a;
  if(y<692)V.group(g,x,y,.62+l*.4,.2-k*.5,()=>V.path(g,'M0 -13 Q8 0 5 6 Q0 11 -5 6 Q-8 0 0 -13Z','#d5e0de',A7.ink,2));
  else if(i%5===0){let s=(y-692)/70;if(s<1)V.path(g,`M${x-8-s*16} ${686-s*10} q-4 -5 -7 -1 M${x+8+s*16} ${686-s*10} q4 -5 7 -1`,null,A7.ink,2.6)}}

 // --- drawn effects ---
 let rays=(x,y,a,b,n,w)=>{for(let i=0;i<n;i++){let q=i/n*Math.PI*2+.2;V.path(g,`M${x+Math.cos(q)*a} ${y+Math.sin(q)*a} L${x+Math.cos(q)*b} ${y+Math.sin(q)*b}`,null,A7.ink,w)}};
 if(t>5.4&&t<5.66){let a=(t-5.4)/.26;rays(1250,620,70+a*120,105+a*150,13,5*(1-a)+1.5)}
 if(t>6.45&&t<6.65){let a=(t-6.45)/.2;rays(640,860,70+a*30,90+a*48,9,3.5)}
 for(let [t0,x] of [[5.86,790],[5.88,960]]){let a=(t-t0)/.42;if(a>0&&a<1)for(let d of [-1,1])for(let i=0;i<3;i++){let r=(9+i*5)*(1-a*.7),X=x+d*(38+i*16+a*46),Y=894-i*5-a*20;V.circle(g,X,Y,r+2.6,A7.ink);V.circle(g,X,Y,r,'#dcdacb')}}
 if(t>5.5&&t<7.1)for(let i=0;i<6;i++){let a=((t-5.5)*1.7+i*.37)%1,d=i%2?1:-1;V.group(g,h.head[0]+d*(88+a*52),h.head[1]-34+(i%3)*24-a*34+a*a*66,(1-a*.5)*.95,d*(1-a)*.9,()=>V.path(g,'M0 -13 Q8 0 5 6 Q0 11 -5 6 Q-8 0 0 -13Z','#d5e0de',A7.ink,2.4))}
 if(t>8.44&&t<8.66){let a=(t-8.44)/.22;for(let i=0;i<7;i++){let q=-2.47+i*.3;V.path(g,`M${915+Math.cos(q)*(62+a*40)} ${452+Math.sin(q)*(62+a*40)} L${915+Math.cos(q)*(88+a*60)} ${452+Math.sin(q)*(88+a*60)}`,null,A7.ink,4)}}
 for(let [t0,x,y,s] of [[8.62,745,415,.62],[8.82,985,330,.8],[9.02,770,345,.95],[9.2,900,300,.7]]){let a=t-t0;if(a>0)A7.heart(g,x+Math.sin(a*6+x)*9,y-a*70,s*Math.min(1,V.ease(a/.12)*1)+A7.ring(t,t0,.3,3.4,9),Math.sin(a*6+x)*.16)}

 // --- finish: light print grain, closing iris on the face ---
 g.setTransform(1,0,0,1,0,0);A7.grain(g,W,H,t);
 if(t>9.2)A7.iris(g,W,H,W/2+(h.head[0]-cx)*z,H/2+(h.head[1]-cy)*z,K(t,[[9.2,1500],[9.56,235],[9.7,215],[9.88,0]]));
};

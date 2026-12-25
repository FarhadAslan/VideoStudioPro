// The last ferry home
window.notes=[293.66,369.99,440,554.37,493.88,440,369.99,329.63,293.66,440,493.88,587.33,659.25,554.37,440,369.99,329.63,440,369.99,293.66].flatMap((f,i)=>[[i*.49,f,.97,.073],[i*.49,[146.83,110,123.47,98,146.83][i>>2],1.35,.057],[i*.49+.24,f*1.5,.53,.024]]);
window.build=({T,scene:S,portrait:p,group:G,mesh,rock:R,tube:C,box:B,face,view,rng,ease,D})=>{
const random=rng(123),{sin,cos,PI}=Math,red=0xef462c,white=0xfff2d6,dark=0x1b3348,wood=0x975442;
S.background=new T.Color(0x96ddf6);S.fog=new T.FogExp2(0xc7eef5,.017);
const water=new T.PlaneGeometry(170,160,150,135);water.rotateX(-PI/2);
const pos=water.attributes.position;
for(let i=0;i<pos.count;i++)pos.setXYZ(i,pos.getX(i)+random()*.65,0,pos.getZ(i)+random()*.62);
const sea=mesh(S,water,new T.MeshStandardMaterial({color:0x0f9db1,flatShading:true,roughness:.48}),0,0,0);sea.castShadow=false;
const land=G(S,0,0,-.6);
const layer=(c,y,top,base,h)=>{let m=C(land,c,0,y,0,top,base,h,11);m.scale.z=.78;return m};
layer(0x44dacc,.015,4.75,4.95,.12);layer(0xffcc86,.15,3.95,4.35,.45);layer(0x94665d,.69,3.38,3.82,.9);layer(0x8ebd53,1.19,3.47,3.43,.26);
for(let i=0;i<32;i++){
 const a=i*2.4,d=3.45+random()*.88,b=random()*.6+.23;
 const m=R(land,[0x5e5961,0xb58b72,0x686876,0xc2997c][i%4],d*cos(a),.28,.78*d*sin(a),b,b*(.7+random()),b*.9);m.rotation.y=a;
}
function pine(x,z,k){
 const a=G(land,x,1.3,z);a.scale.setScalar(k);
 C(a,wood,0,.39,0,.085,.12,.8,6);
 for(let i=0;i<3;i++)C(a,[0x125f53,0x168464,0x37a363][i],0,.85+i*.43,0,0,.68-i*.11,1.25,7);
}
[[-2.7,.25,.85],[-2,-1.37,1.3],[-1.5,1.62,.68],[.75,-1.9,1.25],[2.47,-.96,.94],[2.76,.13,.63],[-2.4,1.16,.62]].forEach(a=>pine(...a));
const tower=G(land,-.53,1.3,-.22);
C(tower,0x667385,0,.11,0,1.08,1.14,.22,12);
for(let i=0;i<5;i++)C(tower,i%2?red:white,0,.61+i*.78,0,.935-(i+1)*.073,.935-i*.073,.785,12);
B(tower,dark,0,.63,.89,.5,.87,.12);B(tower,wood,0,.61,.965,.376,.765,.07);
for(let i=0;i<3;i++){let a=.43+i*.79,y=1.45+i*.95,r=.953-y*.092;const w=B(tower,dark,sin(a)*r,y,cos(a)*r,.25,.41,.07);w.rotation.y=a}
C(tower,dark,0,4.16,0,1,.67,.26,12);C(tower,white,0,4.31,0,.99,.99,.08,12);
for(let i=0;i<12;i++){
 let a=i*PI/6;
 C(tower,dark,.904*sin(a),4.55,.904*cos(a),.027,.027,.43,5);
 const bar=B(tower,dark,.874*sin(a+PI/12),4.76,.874*cos(a+PI/12),.48,.046,.05);bar.rotation.y=a+PI/12;
}
C(tower,new T.MeshBasicMaterial({color:0xffdc64}),0,4.89,0,.525,.525,1.06,8);
for(let i=0;i<8;i++)C(tower,dark,.53*sin(i*PI/4),4.9,.53*cos(i*PI/4),.046,.046,1.18,6);
C(tower,dark,0,5.46,0,.76,.76,.12);C(tower,red,0,5.82,0,.08,.8,.66);C(tower,dark,0,6.32,0,.035,.04,.48);
const flag=G(tower,0,6.54,0);face(flag,red,[0,0,0],[.78,-.14,0],[0,-.32,0]);
const house=G(land,1.48,1.3,.75);house.rotation.y=-.28;
B(house,white,0,.53,0,1.45,1.06,1.13);
for(const side of [-1,1]){const roof=B(house,red,side*.413,1.29,0,1.12,.14,1.48);roof.rotation.z=-side*.63;face(house,white,[-.72,1,side*.565],[.72,1,side*.565],[0,1.56,side*.565])}
B(house,wood,.42,1.61,-.24,.23,.92,.25);
B(house,0x287487,.22,.39,.572,.4,.78,.06);B(house,dark,-.35,.65,.578,.35,.34,.04);
for(let i=0;i<8;i++)B(S,wood,1.72,.39,2+i*.32,1.02,.12,.3);
for(let i=0;i<3;i++)for(const k of [-1,1])C(S,wood,1.72+k*.41,.32,2.26+i*.98,.069,.078,.86);
const ship=G(S,0,0,0);
const hull=C(ship,0xbc4d2f,0,.23,0,.92,.58,.43,8);hull.scale.z=.42;
const rim=C(ship,white,0,.428,0,.955,.95,.1,8);rim.scale.z=.43;
B(ship,wood,0,1.39,0,.055,2.02,.05);
const sail=face(ship,white,[-.86,.64,0],[-.07,2.34,0],[-.07,.64,.12]);
sail.material.emissive.setHex(0x847356);const jib=face(ship,0xffb52b,[.07,2.09,0],[.88,.62,0],[.07,.62,.16]);
jib.material.emissive.setHex(0x964600);face(ship,red,[0,2.4,0],[-.54,2.33,0],[0,2.2,0]);
const wake=Array.from({length:16},(_,i)=>R(S,0xb2fbf3,0,0,0,.15,.025,.06));
const flecks=Array.from({length:125},()=>R(S,0xadf4ef,random()*36-18,0,random()*22-8,.07+random()*.38,.019,.043));
for(let i=0;i<22;i++){
 const x=i*4-42,z=-29-random()*21,h=2+random()*8;
 C(S,i%2?0x50869c:0x6684a7,x,h*.4,z,0,5+random()*6,h*1.2,6);
}
const clouds=Array.from({length:13},(_,i)=>{const a=G(S,i*4.6-28,7+random()*5,-15-random()*10);
 for(let q=-2;q<=2;q++)R(a,white,q*.74,-Math.abs(q)*.24,0,1.1,.5+random()*.52,.76).castShadow=false;return a});
const birds=Array.from({length:4},()=>{const a=G(S,0,0,0);for(const k of [-1,1])face(a,white,[0,0,.1],[k*.53,.13,0],[0,0,-.17]);return a});
const wave=(x,z,t)=>.061*sin(2.24*x+.65*z-1.49*t)+.047*cos(1.5*z+.4*x+1.2*t);
return t=>{
 const f=t/D,u=ease(f);
 for(let i=0;i<pos.count;i++)pos.setY(i,wave(pos.getX(i),pos.getZ(i),t));pos.needsUpdate=true;
 const x=(p?5.4:11)*(f-.55),z=5.52-.045*x*x;
 ship.position.set(x,wave(x,z,t)+.035,z);ship.rotation.set(.06*sin(2*t),Math.atan(.09*x)-.13,.074*sin(t*2.3));
 wake.forEach((m,i)=>{let k=(i/16+t*.58)%1,a=x-.5-k*1.65,b=z+(i%2?1:-1)*(.15+k*.52);m.position.set(a,wave(a,b,t)+.072,b);m.scale.x=.19*(1-k)});
 flecks.forEach((m,i)=>m.position.y=wave(m.position.x,m.position.z,t)+.037+.032*sin(t*2+i));
 flag.rotation.y=-.55+.21*sin(t*5);
 clouds.forEach((c,i)=>c.position.x=i*4.6-28+t*.18);
 birds.forEach((b,i)=>{const a=t*.54+i*.42;b.position.set(cos(a)*(3.35+i*.22),6.25+.38*i+sin(a*2)*.29,sin(a)*3-1);b.rotation.y=a;b.rotation.z=.22*cos(a);b.children.forEach((wing,k)=>wing.rotation.z=(k?1:-1)*.52*sin(t*5+i))});
 const angle=p?(-.17+.37*u):(-.35+.72*u),dist=(p?19.4:21.8)-(p?1.2:1.7)*sin(f*PI);
 view(sin(angle)*dist,(p?9:7.4)+1.7*sin(f*PI),cos(angle)*dist,0,p?3.15:2.67,0,p?52:38);
};
};


// Local historical cartography. Geographic points are [longitude,latitude].
window.M=(()=>{
const layers=new Map(),D=Math.PI/180;
const land='#efdbaf',water='#78afbd',ink='#183344',red='#b73827';
function collect(geometry,name=''){
 const {type,coordinates:coords}=geometry;
 if(!['Polygon','MultiPolygon','LineString','MultiLineString'].includes(type))throw Error('Unsupported atlas geometry '+type);
 const lines=type.includes('LineString');
 const parts=type==='Polygon'?[coords]:type==='LineString'?[[coords]]:type==='MultiLineString'?coords.map(v=>[v]):coords;
 return parts.map(rings=>{
  const path=new Path2D();let l=Infinity,b=Infinity,r=-Infinity,h=-Infinity;
  for(const ring of rings){
    for(let i=0;i<ring.length;i++){
     const [x,y]=ring[i];if(!Number.isFinite(x+y))throw Error('Bad map coordinate');
     l=Math.min(l,x);b=Math.min(b,y);r=Math.max(r,x);h=Math.max(h,y);
     if(i===0)path.moveTo(x,-y);else path.lineTo(x,-y)
    }
    if(!lines)path.closePath()
  }
  return {name,path,l,b,r,h,lines}
 });
}
function ingest(key,features){layers.set(key,features.flatMap(f=>collect(f)))}
function period(key,features){layers.set(key,features.flatMap(f=>collect(f.geometry,f.name)))}
function map(g,W,H,opts){
 const {center:[lon,lat],span,year,colors={},sea=water,paper=land,graticule=0,rivers=true,coast='#79785f',border='#6f5546',palette=[],opacity=.7}=opts;
 if(!Number.isFinite(span)||span<=0||span>360||!(Math.abs(lat)<=90)||!(Math.abs(lon)<=180))throw Error('Invalid map extent');
 const sx=W/span,sy=sx/Math.max(.22,Math.cos(lat*D)),cx=W/2,cy=H/2;
 const wrap=x=>x-360*Math.round((x-lon)/360);
 const xy=([x,y])=>[cx+(wrap(x)-lon)*sx,cy+(lat-y)*sy];
 g.save();g.fillStyle=sea;g.fillRect(0,0,W,H);g.lineJoin=g.lineCap='round';
 function layer(key,fill,stroke,width,alpha=1){
  const shapes=layers.get(key);if(!shapes)throw Error('Missing map layer '+key+'; check window.years');
  for(const off of [-360,0,360]){
   const min=lon-span/2-off,max=lon+span/2-off;
   if(min>180||max< -180)continue;
   g.save();g.translate(cx+(off-lon)*sx,cy+lat*sy);g.scale(sx,sy);
   g.lineWidth=width/Math.sqrt(sx*sy);g.strokeStyle=stroke||ink;
   for(const f of shapes){
    if(f.r<min||f.l>max||f.h<lat-cy/sy||f.b>lat+cy/sy)continue;
    const c=typeof fill==='function'?fill(f.name):fill;
    if(c&&!f.lines){g.fillStyle=c;g.globalAlpha=alpha;g.fill(f.path,'evenodd');g.globalAlpha=1}
    if(stroke)g.stroke(f.path);
   }
   g.restore()
  }
 }
 layer('land',paper,coast,1.8);
 if(year!==undefined&&year!==null){
   layer(year,n=>Object.hasOwn(colors,n)?colors[n]:(n&&palette.length?palette[Array.from(n).reduce((s,c)=>(s*31+c.charCodeAt(0))>>>0,0)%palette.length]:null),border,1.6,opacity)
 }
 if(window.M.relief&&opts.relief!==false){
  g.save();g.globalCompositeOperation='overlay';g.globalAlpha=opts.relief??.84;
  for(const offset of [-360,0,360])g.drawImage(window.M.relief,cx+(-180-lon+offset)*sx,cy+(lat-90)*sy,360*sx,180*sy);
  g.restore()
 }
 if(rivers)layer('rivers_lake_centerlines',null,'#367e9b93',1.65);
 layer('lakes',sea,coast,1);
 if(graticule>0){
  const step=Math.max(span/80,graticule);
  g.strokeStyle='#16344a24';g.lineWidth=1.1;g.beginPath();
  for(let x=Math.ceil((lon-span/2)/step)*step;x<lon+span/2;x+=step){const a=cx+(x-lon)*sx;g.moveTo(a,0);g.lineTo(a,H)}
  for(let y=Math.ceil((lat-cy/sy)/step)*step;y<lat+cy/sy;y+=step){const a=cy+(lat-y)*sy;g.moveTo(0,a);g.lineTo(W,a)}
  g.stroke();
 }
 g.restore();
 function line(points,progress=1,c=red,w=9,dash=[],halo='#fff1d8'){
  const a=points.map(xy);
  if(a.length<2)throw Error('Route needs two coordinates');
  for(let i=1;i<a.length;i++)a[i][0]-=360*sx*Math.round((a[i][0]-a[i-1][0])/(360*sx));
  const seg=a.slice(1).map(([x,y],i)=>Math.hypot(x-a[i][0],y-a[i][1]));
  let n=seg.reduce((a,b)=>a+b,0)*Math.max(0,Math.min(1,progress)),[x,y]=a[0],angle=0;
  const path=new Path2D();path.moveTo(x,y);
  for(let i=0;i<seg.length;i++){
    if(!seg[i])continue;
    const dx=a[i+1][0]-x,dy=a[i+1][1]-y,u=Math.min(1,n/seg[i]);
    angle=Math.atan2(dy,dx);x+=dx*u;y+=dy*u;path.lineTo(x,y);
    n-=seg[i];if(n<=0)break;
  }
  g.save();g.lineCap=g.lineJoin='round';
  for(const k of [-1,0,1]){
    g.save();g.translate(k*360*sx,0);
    if(halo){g.lineWidth=w+5;g.strokeStyle=halo;g.stroke(path)}
    g.setLineDash(dash);g.strokeStyle=c;g.lineWidth=w;g.stroke(path);g.restore()
  }
  g.restore();return {x:cx+(x-cx)-360*sx*Math.round((x-cx)/(360*sx)),y,angle}
 }
 function label(pt,str,dx=0,dy=-42,size=40,color=ink,align='center',maxWidth=W*.44){
   const [x,y]=xy(pt);g.save();g.font='bold '+size+'px "Segoe UI",sans-serif';
   g.lineJoin='round';g.textAlign=align;g.textBaseline='middle';g.lineWidth=Math.max(4,size*.16);
   g.strokeStyle='#fff0d1';g.strokeText(str,x+dx,y+dy,maxWidth);g.fillStyle=color;g.fillText(str,x+dx,y+dy,maxWidth);g.restore();
 }
 function pin(pt,r=11,c=red){const [x,y]=xy(pt);V.circle(g,x,y,r+5,ink);V.circle(g,x,y,r+2,'#fff3da');V.circle(g,x,y,r,c)}
 return {xy,line,pin,label}
}
return {ingest,period,map,land,water,ink,red};
})();


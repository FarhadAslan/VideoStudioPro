import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
const [dirArg,mode='preview']=process.argv.slice(2);
const dir=path.resolve(dirArg), slug=path.basename(dir), qa=path.join(dir,'qa'), out=path.join(dir,'out');
const {orientation,seconds,voice}=JSON.parse(fs.readFileSync(path.join(dir,'format.json')));
if(!['portrait','landscape'].includes(orientation)||!Number.isFinite(seconds)||seconds<=0||seconds>61)throw Error('Invalid format.json');
const portrait=orientation==='portrait',W=portrait?1080:1920,H=portrait?1920:1080,F=30,N=Math.round(seconds*F);
const engine=path.resolve('si/engine');
const puppeteer=createRequire(path.join(engine,'package.json'))('puppeteer-core');
const {findChrome}=await import(pathToFileURL(path.join(engine,'chrome.mjs')));
const browser=await puppeteer.launch({executablePath:findChrome(),headless:true,args:['--hide-scrollbars','--window-position=-2400,-2400']});
for(const d of [qa,out])fs.mkdirSync(d,{recursive:true});
const write=(f,b)=>fs.writeFileSync(f,Buffer.from(b,'base64'));
try{
 const page=await browser.newPage();
 await page.setContent('<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'"><canvas></canvas>');
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const p of [new URL('vector.js',import.meta.url),new URL('pixel.js',import.meta.url),path.join(dir,'story.js')])await page.addScriptTag({content:fs.readFileSync(p,'utf8')});
 if(errors.length)throw Error(errors.join(' '));
 const notes=await page.evaluate(({W,H,seconds,F})=>{
   const c=document.querySelector('canvas');c.width=W;c.height=H;
   const g=c.getContext('2d',{alpha:false});
   if(typeof window.draw!=='function')throw Error('story.js must define window.draw');
   const low=document.createElement('canvas');low.width=W/6;low.height=H/6;
   const p=low.getContext('2d',{alpha:false});
   window.paint=t=>{p.reset();p.imageSmoothingEnabled=false;p.save();window.draw(p,t,low.width,low.height,seconds,window.V);p.restore();g.imageSmoothingEnabled=false;g.drawImage(low,0,0,W,H)};
   return window.notes||[];
 },{W,H,seconds,F});
 if(mode==='preview'){
   const cols=portrait?6:4,tw=portrait?270:480,th=portrait?480:270;
   const times=[];for(let i=0;i<seconds;i+=i<5?.5:1)times.push(i);
   times.push((N-1)/F);
   const meta=[];
   for(let i=0;i<times.length;i+=24){
     const ts=times.slice(i,i+24),rows=Math.ceil(ts.length/cols),name='qa_sheet_'+(meta.length+1)+'.jpg';
     const b=await page.evaluate(({ts,cols,rows,tw,th})=>{
       const sheet=document.createElement('canvas');sheet.width=cols*tw;sheet.height=rows*th;
       const g=sheet.getContext('2d'),c=document.querySelector('canvas');
       ts.forEach((t,i)=>{paint(t);g.drawImage(c,i%cols*tw,Math.floor(i/cols)*th,tw,th)});
       return sheet.toDataURL('image/jpeg',.94).split(',')[1];
     },{ts,cols,rows,tw,th});
     write(path.join(qa,name),b);meta.push({name,cols,rows,times:ts.map(x=>+x.toFixed(2))});
   }
   for(const f of fs.readdirSync(qa))if(/^qa_sheet_\d+\.jpg$/.test(f)&&!meta.some(m=>m.name===f))fs.unlinkSync(path.join(qa,f));
   fs.writeFileSync(path.join(qa,'sheets.json'),JSON.stringify(meta));
 }else if(mode==='render'){
   const samples=new Float32Array(Math.ceil(seconds*48000));
   for(const [t,hz,len=.22,vol=.1] of notes.slice(0,800)){
     if(![t,hz,len,vol].every(Number.isFinite)||t<0||hz<20||hz>12000||len<=0||len>8)throw Error('Invalid note');
     const start=Math.round(t*48000);
     for(let i=0;i<len*48000&&start+i<samples.length;i++){
       const u=i/48000,phase=Math.PI*2*hz*u;
       samples[start+i]+=Math.min(.22,Math.abs(vol))*Math.min(1,u*100)*(1-u/len)**2*(Math.sin(phase)+.17*Math.sin(phase*2));
     }
   }
   const pcm=path.join(qa,'sound.f32');fs.writeFileSync(pcm,Buffer.from(samples.buffer));
   const args=['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','png','-i','-','-f','f32le','-ar','48000','-ac','1','-i',pcm];
   if(voice)args.push('-i',path.join(dir,'voice','raw.wav'),'-filter_complex','[1:a]volume=0.35[s];[2:a][s]amix=inputs=2:duration=longest:normalize=0,asoftclip=type=hard:threshold=0.95[a]','-map','0:v','-map','[a]');
   else args.push('-map','0:v','-map','1:a','-af','asoftclip=type=hard:threshold=0.95');
   const temp=path.join(out,'part_vector.mp4');
   args.push('-c:v','libx264','-threads','4','-preset','fast','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',temp);
   const ff=spawn('ffmpeg',args,{stdio:['pipe','inherit','inherit']});
   let problem;ff.stdin.on('error',e=>problem=e);
   const closed=once(ff,'close');
   try{
     for(let i=0;i<N;i++){
       const b=await page.evaluate(t=>{paint(t);return document.querySelector('canvas').toDataURL().split(',')[1]},i/F);
       if(problem||ff.stdin.destroyed)throw problem||Error('ffmpeg stopped');
       if(!ff.stdin.write(Buffer.from(b,'base64')))await once(ff.stdin,'drain');
       if(i%15===0)console.log('frame '+i+'/'+N);
     }
     ff.stdin.end();if((await closed)[0]!==0)throw Error('ffmpeg failed');
     fs.renameSync(temp,path.join(out,slug+'.mp4'));
   }finally{if(ff.exitCode===null)ff.kill();fs.rmSync(pcm,{force:true})}
 }else throw Error('Use preview or render');
}finally{await browser.close()}



const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),crypto=require('node:crypto');
const home=__dirname,cs=path.resolve(home,'../..'),q=path.join(home,'qa','hybrid');
const read=f=>JSON.parse(fs.readFileSync(path.join(home,f),'utf8').replace(/^\uFEFF/,''));
const write=(f,val)=>fs.writeFileSync(path.join(home,f),JSON.stringify(val));
function stamp(){
 const files=fs.readdirSync(home).filter(f=>/\.(tsx?|jsx?|json|cjs)$/.test(f)).sort();
 const h=crypto.createHash('sha256');
 for(const f of [...files,'voice/voice.wav','voice/words.json','audio/cues.json','audio/mix.wav'])h.update(f).update(fs.readFileSync(path.join(home,f)));
 return h.digest('hex');
}
function exec(cmd,args){
 return new Promise((ok,bad)=>{
 const proc=spawn(cmd,args,{cwd:cs,windowsHide:true});let out='';
 for(const stream of [proc.stdout,proc.stderr])stream.on('data',s=>out=(out+s).slice(-14000));
 proc.on('error',bad);proc.on('close',code=>code?bad(Error(out.slice(-2400))):ok(out));
 });
}
async function preview(frames){
 const {bundle}=require('@remotion/bundler'),{selectComposition,renderStill,openBrowser}=require('@remotion/renderer');
 const serveUrl=await bundle({entryPoint:path.join(home,'index.ts'),publicDir:path.join(cs,'public')});
 const chromiumOptions={gl:process.env.STUDIO_GL==='swangle'?'swangle':'angle'};
 const puppeteerInstance=await openBrowser('chrome',{chromiumOptions});
 try{
 const opts={serveUrl,chromiumOptions,puppeteerInstance,timeoutInMilliseconds:120000};
 const composition=await selectComposition({...opts,id:'Short'});
 const bare=await selectComposition({...opts,id:'HybridSet'});await renderStill({...opts,composition:bare,frame:frames[0],output:path.join(q,'set.jpg'),imageFormat:'jpeg',scale:.5});const out=path.join(q,'still-%03d.jpg');
 for(let i=0;i<frames.length;i+=2)await Promise.all(frames.slice(i,i+2).map((frame,k)=>renderStill({...opts,composition,frame,output:out.replace('%03d',String(i+k).padStart(3,'0')),imageFormat:'jpeg',jpegQuality:93,scale:.5})));
 const wide=composition.width>composition.height,cols=wide?2:4;
 await exec('ffmpeg',['-v','error','-y','-i',out,'-vf','scale='+(wide?480:240)+':-2,tile='+cols+'x'+Math.ceil(frames.length/cols),'-frames:v','1','-q:v','2',path.join(q,'contact.jpg')]);
 }finally{await puppeteerInstance.close({silent:true})}
}
async function main(){
 fs.mkdirSync(q,{recursive:true});fs.mkdirSync(path.join(home,'audio'),{recursive:true});
 const seal=path.join(q,'pass.txt');
 if(process.argv.includes('--verify')){
 if(!fs.existsSync(seal)||fs.readFileSync(seal,'utf8')!==stamp())throw Error('Run node prepare.cjs and inspect qa/hybrid/contact.jpg after the last change');
 return;
 }
 const s=read('scene.json'),t=read('timing.json');
 const frames=[...new Set(s.shots.flatMap((o,i)=>[o.f,Math.floor((o.f+(s.shots[i+1]?.f??t.frames)-1)/2)]).concat(s.previews||[]))].sort((a,b)=>a-b);
 if(frames.some(f=>!Number.isInteger(f)||f<0||f>=t.frames))throw Error('Invalid preview or shot frame');
 write('flaw_meta.json',{shots:s.shots.map(o=>({a:o.f})),planned:s.planned||[],xfade:s.xfade||[]});
 write('audio/cues.json',s.cues||[]);
 const bundle=path.join(q,'measure.cjs');
 require('esbuild').buildSync({entryPoints:[path.join(home,'checks.ts')],bundle:true,platform:'node',outfile:bundle,logLevel:'error'});
 const args=['audio/sound.py','--voice',path.join(home,'voice/voice.wav'),'--cues',path.join(home,'audio/cues.json'),'--out',path.join(home,'audio/mix.wav')];
 if(process.env.SFX_LIB)args.push('--sfx-lib',process.env.SFX_LIB);
 if(s.music)args.push('--music',path.resolve(home,s.music));
 if(s.ambience)args.push('--ambience',path.resolve(home,s.ambience));
 const [checks]=await Promise.all([exec(process.execPath,[bundle]),exec('python',args)]);
 if(!checks.includes('RESULT: PASS'))throw Error(checks.slice(-2000));
 if(process.argv.includes('--check'))return console.log('Checks and audio passed');
 await preview(frames);
 fs.writeFileSync(seal,stamp());
 console.log('Checks and audio passed. Inspect qa/hybrid/contact.jpg at frames '+frames.join(','));
}
main().catch(e=>{console.error(e.message);process.exitCode=1})


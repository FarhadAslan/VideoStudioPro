import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import http from 'node:http'
import {spawn} from 'node:child_process'
import {protect} from './youtube.mjs'
const sha=s=>crypto.createHash('sha256').update(s).digest('hex')
const fail=message=>{throw Object.assign(Error(message),{safe:true})}
const wait=ms=>new Promise(r=>setTimeout(r,ms))
export function instagram({DATA,APP,VIDEOS,jobById,net=fetch,delay=wait,launch=url=>spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true,stdio:'ignore'}).on('error',()=>{})}){
 const file=path.join(DATA,'instagram.vault'),cfg=path.join(APP,'instagram.json')
 const base=fs.existsSync(cfg)?JSON.parse(fs.readFileSync(cfg)).service:''
 const configured=!!base&&/^https:\/\/[a-z0-9.-]+$/i.test(base)
 let user=fs.existsSync(file)?JSON.parse(protect(fs.readFileSync(file,'utf8'),true)):null
 let pending,listener,busy=false,stage='',warning=''
 const save=()=>{fs.writeFileSync(file+'.tmp',protect(JSON.stringify(user)));fs.renameSync(file+'.tmp',file)}
 const info=()=>({configured,busy,stage,warning,pending:!!pending&&pending.until>Date.now(),auto:!!listener,name:user?.name,id:user?.id,expired:user&&Date.now()>user.until,last:user?.last})
 async function request(url,opt={},timeout=25000,denied='Sorğu təsdiqlənmədi. Hesab növünü və icazələri yoxlayın.'){
  const r=await net(url,{...opt,signal:AbortSignal.timeout(timeout),redirect:'error'})
  const x=await r.json()
  if(!r.ok||x.error)fail(x.error?.code===190?'Giriş müddəti bitib. Hesabı yenidən qoşun.':denied)
  return x
 }
 const graph=(token,endpoint,body)=>request('https://graph.facebook.com/v27.0/'+endpoint,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token},body:body?new URLSearchParams(body):undefined})

 const end=()=>{pending=null;listener?.close();listener=null}
 // the sign-in service sends the browser back here with the code, so nobody types it. Only this computer can receive it,
 // and the state (known only to this sign-in) must match.
 const listen=id=>new Promise((resolve,reject)=>{
  const s=http.createServer(async(req,res)=>{
   const u=new URL(req.url,'http://127.0.0.1')
   if(req.headers.host!=='127.0.0.1:'+s.address().port||u.pathname!=='/instagram'||u.searchParams.get('state')!==id){res.writeHead(403);return res.end()}
   let text='Hesab qoşuldu'
   try{if((await action({op:'poll',pin:u.searchParams.get('pin')})).pending)text='Giriş hələ tamamlanmayıb'}catch(e){text=warning=e.safe?e.message:'Bağlantı alınmadı. Şəbəkəni yoxlayın.'}
   res.writeHead(200,{'Content-Type':'text/plain;charset=utf-8','Cache-Control':'no-store',Connection:'close'});res.end(text+' · Video Studio Pro pəncərəsinə qayıdın.')
  })
  s.on('error',reject);s.listen(0,'127.0.0.1',()=>{setTimeout(()=>s.close(),600000).unref();resolve(s)})
 })

 async function action(b){
  if(b.op==='status')return info()
  if(busy)fail('Əməliyyat davam edir.')
  busy=true
  try{
   if(b.op==='disconnect'){
    user=null;end();fs.rmSync(file,{force:true});stage=warning=''

   }else if(!configured)fail('Instagram giriş xidməti hələ aktiv deyil.')
   else if(b.op==='login'){
    const health=await request(base+'/health')
    if(!health.ready)fail('Giriş xidməti Meta açarının aktivləşməsini gözləyir.')
    end();pending={secret:crypto.randomBytes(32).toString('hex'),until:Date.now()+600000}
    warning=stage=''
    const id=sha(pending.secret)
    if(health.loopback)listener=await listen(id)
    launch(base+'/start?id='+id+(listener?'&port='+listener.address().port:''))
   }else if(b.op==='cancel')end()
   else if(b.op==='poll'){
    if(!pending||pending.until<Date.now())fail('Giriş vaxtı bitdi. Yenidən başlayın.')
    const x=await request(base+'/poll',{method:'POST',body:JSON.stringify({secret:pending.secret,pin:b.pin})},25000,'Kod təsdiqlənmədi. Əvvəlcə brauzerdə girişi tamamlayın, sonra orada göstərilən 6 rəqəmli kodu yazın.')
    if(!x.pending){
     end()
     const accounts=await graph(x.token,'me/assigned_instagram_accounts?fields=id,username')
     if(accounts.data?.length!==1)fail('Giriş zamanı yalnız bir peşəkar Instagram hesabı seçin.')
     const me=accounts.data[0]
     if(!me.username||!/^\d+$/.test(String(me.id)))fail('Peşəkar hesab tapılmadı.')
     user={name:me.username,id:String(me.id),token:x.token,until:x.never?Number.MAX_SAFE_INTEGER:Date.now()+1000*Math.min(5184000,Number(x.expires)||3600),service:base};save();warning=''
    }
   }else if(b.op==='publish'){
    const a=user,j=jobById(b.job)
    if(!a||a.service!==base||a.id!==b.id||a.until<Date.now()||b.confirm!==true)fail('Hesabı və paylaşımı təsdiqləyin.')
    if(!j||j.status!=='done'||j.video!==b.video||path.basename(j.video)!==j.video||!j.video.endsWith('.mp4'))fail('Hazır video seçin.')
    const f=path.join(VIDEOS,j.video),size=fs.statSync(f).size
    if(!size||size>99000000)fail('Bu versiyada video 99 MB-dan böyük ola bilməz.')
    if(typeof b.caption!=='string'||b.caption.length>2200)fail('Açıqlamanı 2200 simvola qədər qısaldın.')
    if(a.attempt===j.video)fail('Təkrar paylaşım dayandırıldı. Instagram profilini yoxlayın.')
    stage='Video ötürülür…';warning=''
     const c=await graph(a.token,a.id+'/media',{media_type:'REELS',upload_type:'resumable',caption:b.caption,share_to_feed:'false'})
     if(!/^\d+$/.test(c.id))fail('Video qəbul edilmədi.')
     const uri=new URL(c.uri||'https://rupload.facebook.com/ig-api-upload/v27.0/'+c.id)
     if(uri.origin!=='https://rupload.facebook.com'||!uri.pathname.startsWith('/ig-api-upload/'))fail('Meta ünvanı təsdiqlənmədi.')
     const upload=await request(uri.href,{method:'POST',headers:{Authorization:'OAuth '+a.token,offset:'0',file_size:String(size),'content-type':'application/octet-stream','content-length':String(size)},body:fs.createReadStream(f),duplex:'half'},300000)
     if(!upload.success)fail('Video ötürülmədi.')
     stage='Instagram videonu emal edir…'
     for(let i=0;i<6;i++){
      if(i)await delay(60000)
      const x=await graph(a.token,c.id+'?fields=status_code')
      if(x.status_code==='FINISHED'){
       stage='Reels paylaşılır…';a.attempt=j.video;save()
       const out=await graph(a.token,a.id+'/media_publish',{creation_id:c.id})
       if(!out.id)fail('Paylaşım təsdiqlənmədi.')
       a.last={video:j.video,id:String(out.id)};save();stage='Reels paylaşıldı.';break
      }
      if(i===5||['ERROR','EXPIRED'].includes(x.status_code))fail('Instagram videonu emal edə bilmədi. Paylaşılmadı.')
     }
   }else fail('Yanlış əməliyyat.')
  }catch(e){if(stage==='Reels paylaşılır…'){stage='';fail('Nəticə qeyri-müəyyəndir. Təkrar cəhddən əvvəl profili yoxlayın.')}stage='';throw e}
  finally{busy=false}
  return info()
 }
 return {action,async route(req,res,readBody,send){
  try{
   if(req.method==='GET')return send(res,200,info())
   if(req.method!=='POST'||!req.headers.origin||!req.headers['content-type']?.startsWith('application/json'))return send(res,403,{error:'Giriş məhduddur.'})
   return send(res,200,await action(await readBody(req)))
  }catch(e){send(res,400,{error:e.safe?e.message:'Bağlantı alınmadı. Şəbəkəni yoxlayın.'})}
 }}
}

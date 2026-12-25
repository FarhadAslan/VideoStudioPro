import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import http from 'node:http'
import {spawn} from 'node:child_process'
import {protect} from './youtube.mjs'
const fail=message=>{throw Object.assign(Error(message),{safe:true})}
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const API='https://open.tiktokapis.com/v2/post/publish/',CHUNK=32000000
// TikTok error code or fail_reason → what the user reads
const WHY={
 access_token_invalid:'Giriş müddəti bitib. Hesabı yenidən qoşun.',auth_removed:'TikTok icazəsi ləğv edilib. Hesabı yenidən qoşun.',
 scope_not_authorized:'Video paylaşma icazəsi verilməyib. Hesabı yenidən qoşun və icazəni açıq saxlayın.',
 reached_active_user_cap:'Bu gün üçün TikTok limiti dolub. Sabah yenidən cəhd edin.',
 spam_risk_too_many_posts:'TikTok-un gündəlik paylaşım limiti dolub. Daha sonra cəhd edin.',
 spam_risk_user_banned_from_posting:'TikTok bu hesabın paylaşımını məhdudlaşdırıb.',
 spam_risk:'TikTok paylaşımı spam riski kimi dayandırdı.',spam_risk_text:'TikTok açıqlama mətnini qəbul etmədi.',
 unaudited_client_can_only_post_to_private_accounts:'Proqram hələ TikTok yoxlamasından keçməyib. Hesabı müvəqqəti şəxsi edin və “Yalnız mən” seçin.',
 privacy_level_option_mismatch:'Bu görünürlük hesabınız üçün mümkün deyil. Başqasını seçin.',
 rate_limit_exceeded:'Çox sorğu göndərildi. Bir dəqiqə sonra yenidən cəhd edin.',
 duration_check_failed:'Videonun uzunluğu bu hesab üçün uyğun deyil.',file_format_check_failed:'TikTok video formatını qəbul etmədi.',
 frame_rate_check_failed:'TikTok videonun kadr sürətini qəbul etmədi.',picture_size_check_failed:'TikTok videonun ölçüsünü qəbul etmədi.'
}
export function tiktok({DATA,APP,VIDEOS,jobById,net=fetch,delay=wait,launch=url=>spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true,stdio:'ignore'}).on('error',()=>{})}){
 const file=path.join(DATA,'tiktok.vault'),cfg=path.join(APP,'instagram.json') // one sign-in service for both networks
 const base=fs.existsSync(cfg)?JSON.parse(fs.readFileSync(cfg)).service:''
 const configured=/^https:\/\/[a-z0-9.-]+$/i.test(base||'')
 let user=fs.existsSync(file)?JSON.parse(protect(fs.readFileSync(file,'utf8'),true)):null
 let pending,listener,busy=false,stage='',warning=''
 const save=()=>{fs.writeFileSync(file+'.tmp',protect(JSON.stringify(user)));fs.renameSync(file+'.tmp',file)}
 const info=()=>({configured,busy,stage,warning,pending:!!pending&&pending.until>Date.now(),name:user?.name,nick:user?.nick,id:user?.id,expired:user&&Date.now()>user.refreshUntil})
 async function request(url,opt={}){
  const r=await net(url,{...opt,signal:AbortSignal.timeout(25000),redirect:'error'}),x=await r.json(),code=x.error?.code??x.error
  if(!r.ok||code&&code!=='ok')throw Object.assign(Error(WHY[code]||'TikTok sorğunu qəbul etmədi. Bir az sonra yenidən cəhd edin.'),{safe:true,code})
  return x
 }
 const service=(op,body)=>request(base+'/tiktok/'+op,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 const keep=x=>{Object.assign(user,{access:x.access_token,until:Date.now()+1000*x.expires_in,refresh:x.refresh_token,refreshUntil:Date.now()+1000*x.refresh_expires_in})}
 const api=async(endpoint,body)=>{
  // TikTok replaces the refresh token on every refresh, so the new one is saved before it is used
  if(user.until<Date.now()+120000){
   try{keep(await service('token',{refresh:user.refresh}))}
   catch(e){if(e.code==='invalid_grant'){user.refreshUntil=0;save();fail(WHY.access_token_invalid)}throw e}
   save()
  }
  return (await request(API+endpoint,{method:'POST',headers:{Authorization:'Bearer '+user.access,'Content-Type':'application/json; charset=UTF-8'},body:JSON.stringify(body||{})})).data
 }
 const creator=async()=>{const c=await api('creator_info/query/');user.name=c.creator_username;user.nick=c.creator_nickname;return c}
 const end=()=>{pending=null;listener?.close();listener=null}

 // TikTok sends the browser back to this address. Only this computer can receive it, and the state must match.
 const listen=()=>new Promise((resolve,reject)=>{
  const s=http.createServer(async(req,res)=>{
   const u=new URL(req.url,'http://127.0.0.1'),q=u.searchParams
   if(busy||!pending||pending.until<Date.now()||req.headers.host!=='127.0.0.1:'+s.address().port||u.pathname!=='/tiktok/'||q.get('state')!==pending.state){res.writeHead(403);return res.end()}
   let text='Hesab qoşuldu'
   const p=pending;end();busy=true
   try{
    if(!q.get('code'))fail('Giriş ləğv edildi.')
    const x=await service('token',{code:q.get('code'),verifier:p.verifier,redirect:p.redirect})
    if(!String(x.scope).split(',').includes('video.publish'))fail(WHY.scope_not_authorized)
    const old=user
    user={id:x.open_id};keep(x)
    try{await creator()}catch(e){user=old;throw e}
    if(old?.id===user.id)user.attempt=old.attempt
    save();warning=''
   }catch(e){text=warning=e.safe?e.message:'Bağlantı alınmadı. Şəbəkəni yoxlayın.'}
   finally{busy=false}
   res.writeHead(200,{'Content-Type':'text/plain;charset=utf-8','Cache-Control':'no-store',Connection:'close'});res.end(text+' · Video Studio Pro pəncərəsinə qayıdın.')
  })
  s.on('error',reject);s.listen(0,'127.0.0.1',()=>{setTimeout(()=>s.close(),600000).unref();resolve(s)})
 })

 // the last post of this video may have gone out even if we never saw the answer, so ask TikTok before sending it again
 async function noRepeat(video){
  const a=user.attempt
  if(a?.video!==video)return
  if(a.done)fail('Bu video artıq bu hesabda paylaşılıb.')
  if(Date.now()-a.time>86400000)return
  const s=await api('status/fetch/',{publish_id:a.id})
  if(s.status==='PUBLISH_COMPLETE'){a.done=true;save();fail('Bu video artıq bu hesabda paylaşılıb.')}
  // an unfinished upload dies with its address after one hour
  if(s.status!=='FAILED'&&!(s.status==='PROCESSING_UPLOAD'&&Date.now()-a.time>3600000))fail('TikTok əvvəlki göndərişi hələ emal edir. Bir az sonra yoxlayın.')
 }

 async function publish(b){
  const j=jobById(b.job)
  if(!user||user.id!==b.id||b.confirm!==true)fail('Hesabı və paylaşımı təsdiqləyin.')
  if(!j||j.status!=='done'||j.video!==b.video||path.basename(j.video)!==j.video||!j.video.endsWith('.mp4'))fail('Hazır video seçin.')
  const f=path.join(VIDEOS,j.video),size=fs.statSync(f).size
  if(!size)fail('Hazır video seçin.')
  if(typeof b.title!=='string'||b.title.length>2200)fail('Açıqlamanı 2200 simvola qədər qısaldın.')
  stage='Hesab yoxlanılır…';warning=''
  const c=await creator()
  if(!c.privacy_level_options?.includes(b.privacy))fail('Videonu kimin görəcəyini seçin.')
  if(b.brand&&b.privacy==='SELF_ONLY')fail('Ödənişli əməkdaşlıq videosu “Yalnız mən” ola bilməz.')
  await noRepeat(j.video)
  stage='Video ötürülür…'
  const chunks=size<=64000000?1:Math.floor(size/CHUNK),chunk=chunks===1?size:CHUNK
  const out=await api('video/init/',{
   post_info:{title:b.title,privacy_level:b.privacy,disable_comment:!b.comment||!!c.comment_disabled,disable_duet:!b.duet||!!c.duet_disabled,disable_stitch:!b.stitch||!!c.stitch_disabled,brand_content_toggle:!!b.brand,brand_organic_toggle:!!b.organic,is_aigc:!!b.ai},
   source_info:{source:'FILE_UPLOAD',video_size:size,chunk_size:chunk,total_chunk_count:chunks}})
  const to=new URL(out.upload_url)
  if(to.protocol!=='https:'||!to.hostname.endsWith('.tiktokapis.com'))fail('TikTok ünvanı təsdiqlənmədi.')
  user.attempt={video:j.video,id:out.publish_id,time:Date.now()};save()
  for(let i=0;i<chunks;i++){
   const start=i*chunk,last=i===chunks-1?size-1:start+chunk-1
   const r=await net(to.href,{method:'PUT',headers:{'Content-Type':'video/mp4','Content-Length':String(last-start+1),'Content-Range':`bytes ${start}-${last}/${size}`},body:fs.createReadStream(f,{start,end:last}),duplex:'half',redirect:'error',signal:AbortSignal.timeout(1200000)})
   if(!r.ok)fail('Video ötürülmədi. Yenidən cəhd edin.')
  }
  stage='TikTok videonu emal edir…'
  for(let i=0;i<30;i++){
   await delay(10000)
   let s;try{s=await api('status/fetch/',{publish_id:out.publish_id})}catch{continue}
   if(s.status==='PUBLISH_COMPLETE'){user.attempt.done=true;save();stage='Video TikTok-da paylaşıldı. Profildə görünməsi bir neçə dəqiqə çəkə bilər.';return}
   if(s.status==='FAILED'){user.attempt=null;save();fail(WHY[s.fail_reason]||'TikTok videonu emal edə bilmədi. Paylaşılmadı.')}
  }
  stage='Video göndərildi, TikTok hələ emal edir. Bir neçə dəqiqə sonra profilə baxın.'
 }

 async function action(b){
  if(b.op==='status')return info()
  if(busy)fail('Əməliyyat davam edir.')
  busy=true
  try{
   if(b.op==='disconnect'){
    if(user)await service('revoke',{token:user.access}).catch(()=>{})
    user=null;end();fs.rmSync(file,{force:true});stage=warning=''
   }else if(b.op==='cancel')end()
   else if(!configured)fail('TikTok giriş xidməti hələ aktiv deyil.')
   else if(b.op==='login'){
    const health=await request(base+'/health')
    if(!health.tiktok)fail('TikTok girişi hələ aktiv deyil. Tezliklə açılacaq.')
    end();warning=stage='';listener=await listen()
    const verifier=crypto.randomBytes(32).toString('hex'),state=crypto.randomBytes(32).toString('hex'),redirect=`http://127.0.0.1:${listener.address().port}/tiktok/`
    pending={verifier,state,redirect,until:Date.now()+600000}
    // TikTok wants the challenge in hex, not base64url
    launch('https://www.tiktok.com/v2/auth/authorize/?'+new URLSearchParams({client_key:health.tiktok,scope:'user.info.basic,video.publish',response_type:'code',redirect_uri:redirect,state,code_challenge:crypto.createHash('sha256').update(verifier).digest('hex'),code_challenge_method:'S256'}))
   }else if(b.op==='creator'){
    if(!user)fail('Əvvəlcə hesabı qoşun.')
    const c=await creator()
    return {...info(),busy:false,creator:{privacy:c.privacy_level_options||[],comment:!c.comment_disabled,duet:!c.duet_disabled,stitch:!c.stitch_disabled,max:c.max_video_post_duration_sec}}
   }else if(b.op==='publish')await publish(b)
   else fail('Yanlış əməliyyat.')
  }catch(e){stage='';throw e}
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

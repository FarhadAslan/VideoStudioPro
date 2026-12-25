const app='2252948908901181',cfg='2217388802177668',origin='https://video-studio-reels.mrfarhadaslan.workers.dev';
const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none';frame-ancestors 'none'",'Content-Type':'text/plain; charset=utf-8'};
const out=(x,status=200)=>new Response(x,{status,headers});
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),v=>v.toString(16).padStart(2,'0')).join('');
const valid=s=>/^[a-f0-9]{64}$/.test(s||'');
const privacy=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Video Studio Pro – Privacy Policy</title><style>body{font:16px/1.6 system-ui,sans-serif;max-width:720px;margin:40px auto;padding:0 20px;color:#222}h1,h2{line-height:1.25}hr{margin:48px 0}</style>
<h1>Video Studio Pro – Privacy Policy</h1><p>Last updated: 25 December 2026 · <a href="#az">Azərbaycanca</a></p>
<p>Video Studio Pro is a Windows program that makes short videos and, only when you ask, publishes them to your own accounts. Contact: <a href="mailto:mrfarhadaslan@gmail.com">mrfarhadaslan@gmail.com</a>.</p>
<h2>Instagram</h2><ul>
<li>You sign in on Meta's own page. We never see your password.</li>
<li>With your permission we receive your Instagram account ID, username and an access token. They are used only to show which account is connected and to publish the Reel you choose, with the caption you write, after you confirm it.</li>
<li>The access token is stored encrypted on your computer. It passes through our sign-in service once and is not stored there.</li>
<li>The sign-in service keeps a random sign-in number for up to 10 minutes and a one-time code for up to 5 minutes. Our hosting provider, Cloudflare, may keep short-lived technical logs of requests.</li>
<li>Your video and caption go directly from your computer to Meta.</li></ul>
<h2>TikTok</h2><ul>
<li>You sign in on TikTok's own page. We never see your password.</li>
<li>With your permission we receive your TikTok account identifier, username, display name, posting options and access tokens. They are used only to show which account is connected and to post the video you choose, with the text and settings you choose, after you confirm it.</li>
<li>The tokens are stored encrypted on your computer. They pass through our sign-in service when you connect, when access is renewed and when you disconnect, and are not stored there.</li>
<li>Your video and its text go directly from your computer to TikTok.</li></ul>
<h2>YouTube</h2><p>If you connect a YouTube channel, the program uses Google's official sign-in to upload and manage videos you choose and, if you allow it, to show channel statistics. The access data is stored encrypted on your computer. Google's <a href="https://policies.google.com/privacy">Privacy Policy</a> applies.</p>
<h2>Program account</h2><p>To open the program you create an account. We store your username, a protected (hashed) form of your password, an identifier and the name of your computer, account status and the time you last used the program. This is kept with our database provider, Supabase, to manage access.</p>
<h2>Making videos</h2><p>Projects and videos are stored on your computer. The text and images needed to make a video are sent to the services you connect, such as Anthropic (Claude) and ElevenLabs, under their own privacy policies.</p>
<h2>What we do not do</h2><p>We do not sell your data, use it for advertising, or publish anything without your confirmation.</p>
<h2 id="delete">Deleting your data</h2><ul>
<li><b>Instagram:</b> in the program open Instagram Reels and press “Əlaqəni kəs” (Disconnect). This deletes the token, account ID and username from your computer. You can also remove Video Studio Pro in your Instagram or Meta business settings.</li>
<li><b>TikTok:</b> in the program open TikTok and press “Əlaqəni kəs” (Disconnect). This cancels the access and deletes the tokens and account details from your computer. You can also remove Video Studio Pro in the security settings of the TikTok app.</li>
<li><b>YouTube:</b> disconnect the channel in the program, or remove access at <a href="https://myaccount.google.com/permissions">myaccount.google.com/permissions</a>.</li>
<li><b>Program account:</b> write to <a href="mailto:mrfarhadaslan@gmail.com">mrfarhadaslan@gmail.com</a> with your username and ask for deletion. We delete it within 30 days.</li>
<li>Videos already published stay on Instagram, TikTok or YouTube until you delete them there.</li></ul>
<hr><div lang="az" id="az"><h1>Məxfilik siyasəti</h1><p>Video Studio Pro qısa videolar hazırlayan və yalnız sizin istəyinizlə onları öz hesablarınızda paylaşan Windows proqramıdır.</p><ul>
<li><b>Instagram:</b> Meta-nın öz səhifəsində daxil olursunuz, şifrənizi görmürük. Hesabın ID-si, istifadəçi adı və giriş açarı yalnız qoşulmuş hesabı göstərmək və təsdiqlədiyiniz Reels-i paylaşmaq üçündür. Giriş açarı kompüterinizdə şifrələnmiş saxlanılır, giriş xidmətimizdə saxlanılmır. Xidmət təsadüfi giriş nömrəsini 10 dəqiqəyə, birdəfəlik kodu 5 dəqiqəyə qədər saxlayır. Cloudflare qısamüddətli texniki qeydlər saxlaya bilər.</li>
<li><b>TikTok:</b> TikTok-un öz səhifəsində daxil olursunuz, şifrənizi görmürük. Hesabın identifikatoru, adı, paylaşım seçimləri və giriş açarları yalnız qoşulmuş hesabı göstərmək və təsdiqlədiyiniz videonu paylaşmaq üçündür. Açarlar kompüterinizdə şifrələnmiş saxlanılır, giriş xidmətimizdən yalnız keçir və orada saxlanılmır. Video birbaşa TikTok-a göndərilir.</li>
<li><b>YouTube:</b> Google-un rəsmi girişi istifadə olunur, giriş məlumatı kompüterinizdə şifrələnmiş saxlanılır.</li>
<li><b>Proqram hesabı:</b> istifadəçi adı, şifrənin qorunan forması, kompüterin identifikatoru və adı, hesabın vəziyyəti və son istifadə vaxtı Supabase-də saxlanılır.</li>
<li><b>Video hazırlanması:</b> layihələr kompüterinizdə qalır. Lazım olan mətn və şəkillər qoşduğunuz xidmətlərə (Claude, ElevenLabs) göndərilir.</li>
<li>Məlumatlarınızı satmırıq, reklam üçün istifadə etmirik və təsdiqiniz olmadan heç nə paylaşmırıq.</li>
<li><b>Məlumatların silinməsi:</b> Instagram və ya TikTok üçün proqramda “Əlaqəni kəs” basın. Proqram hesabını silmək üçün istifadəçi adınızla <a href="mailto:mrfarhadaslan@gmail.com">mrfarhadaslan@gmail.com</a> ünvanına yazın, 30 gün ərzində silirik. Paylaşılmış videoları Instagram, TikTok və ya YouTube-da özünüz silirsiniz.</li></ul></div></html>`;
export default {async fetch(req,env){try{
const u=new URL(req.url),p=u.pathname,q=u.searchParams,kv=env.LOGIN,ready=!!(kv&&env.IG_SECRET);
if(u.origin!==origin)return out('Invalid host',403);
if(p==='/'||p==='/health')return out(JSON.stringify({service:'Video Studio Pro',ready,loopback:true,tiktok:env.TT_KEY&&env.TT_SECRET?env.TT_KEY:null}));
if(p==='/privacy')return new Response(privacy,{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none';style-src 'unsafe-inline';frame-ancestors 'none'"}});
// TikTok site check: TT_VERIFY is the code from the name of the file TikTok gives
if(env.TT_VERIFY&&p==='/tiktok'+env.TT_VERIFY+'.txt')return out('tiktok-developers-site-verification='+env.TT_VERIFY);
// TikTok sends the browser straight to the program; only the steps that need the client secret happen here, nothing is stored
if((p==='/tiktok/token'||p==='/tiktok/revoke')&&req.method==='POST'&&Number(req.headers.get('content-length')||9999)<4096){
if(!env.TT_KEY||!env.TT_SECRET)return out('{}',503);
const b=await req.json(),body={client_key:env.TT_KEY,client_secret:env.TT_SECRET},text=(...v)=>v.every(s=>typeof s==='string'&&s);
if(p==='/tiktok/revoke'){if(!text(b.token))return out('{}',400);body.token=b.token}
else if(text(b.refresh))Object.assign(body,{grant_type:'refresh_token',refresh_token:b.refresh});
else if(text(b.code,b.verifier,b.redirect)&&/^http:\/\/127\.0\.0\.1:\d{4,5}\/tiktok\/$/.test(b.redirect))Object.assign(body,{grant_type:'authorization_code',code:b.code,code_verifier:b.verifier,redirect_uri:b.redirect});
else return out('{}',400);
const r=await fetch('https://open.tiktokapis.com/v2/oauth/'+(p==='/tiktok/revoke'?'revoke/':'token/'),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(body),redirect:'error'});
if(p==='/tiktok/revoke')return out('{}',r.ok?200:502);
const x=await r.json();
if(!x.access_token)return out(JSON.stringify({error:String(x.error||'server_error')}),400);
return out(JSON.stringify({access_token:x.access_token,expires_in:x.expires_in,refresh_token:x.refresh_token,refresh_expires_in:x.refresh_expires_in,open_id:x.open_id,scope:x.scope}));
}
if(!ready)return out('Setup pending',503);
if(p==='/start'&&req.method==='GET'&&valid(q.get('id'))){
const state=await hash(crypto.randomUUID()+crypto.randomUUID());
const port=q.get('port')||'';if(port&&!(/^\d{4,5}$/.test(port)&&+port>1023&&+port<65536))return out('{}',400);
await kv.put('s:'+state,q.get('id')+port,{expirationTtl:600});
const params=new URLSearchParams({client_id:app,config_id:cfg,display:'popup',override_default_response_type:'true',redirect_uri:origin+'/callback',response_type:'code',state,prompt:'login'});
return Response.redirect('https://www.facebook.com/dialog/oauth?'+params,302);
}
if(p==='/callback'&&req.method==='GET'&&valid(q.get('state'))){
const k='s:'+q.get('state'),saved=await kv.get(k)||'',id=saved.slice(0,64),port=saved.slice(64),code=q.get('code');
if(!valid(id)||!code)return out('Giriş tamamlanmadı. Video Studio Pro proqramından yenidən başlayın.',400);
await kv.delete(k);
const pin=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
await kv.put('c:'+await hash(id+pin),code,{expirationTtl:300});
// the code goes only to the program on the user's own computer
if(port)return new Response(null,{status:302,headers:{...headers,Location:`http://127.0.0.1:${port}/instagram?state=${id}&pin=${pin}`}});
return out('Video Studio Pro üçün təsdiq kodu '+pin+'. Bu kodu yalnız özünüz başladığınız giriş üçün proqrama daxil edin. Kod 5 dəqiqə qüvvədədir.');
}
if(p==='/poll'&&req.method==='POST'&&Number(req.headers.get('content-length'))<1024){
const {secret,pin}=await req.json();if(!valid(secret)||!/^\d{6}$/.test(pin))return out('{}',400);
const id=await hash(secret),limit='l:'+id,tries=Number(await kv.get(limit)||0);
if(tries>=5)return out('{}',429);
await kv.put(limit,String(tries+1),{expirationTtl:600});
const key='c:'+await hash(id+pin),code=await kv.get(key);if(!code)return out('{}',400);
await kv.delete(key);
const params=new URLSearchParams({client_id:app,client_secret:env.IG_SECRET,redirect_uri:origin+'/callback',code});
const x=await (await fetch('https://graph.facebook.com/v27.0/oauth/access_token?'+params,{redirect:'error'})).json();
if(!x.access_token)return out('{}',401);
return out(JSON.stringify({token:x.access_token,expires:x.expires_in||5184000,never:!x.expires_in}));
}
return out('{}',404);
}catch{return out('{}',500)}}};

const app='2252948908901181',cfg='2217388802177668',origin='https://video-studio-reels.mrfarhadaslan.workers.dev';
const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none';frame-ancestors 'none'",'Content-Type':'text/plain; charset=utf-8'};
const out=(x,status=200)=>new Response(x,{status,headers});
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),v=>v.toString(16).padStart(2,'0')).join('');
const valid=s=>/^[a-f0-9]{64}$/.test(s||'');
export default {async fetch(req,env){try{
const u=new URL(req.url),p=u.pathname,q=u.searchParams,kv=env.LOGIN,ready=!!(kv&&env.IG_SECRET);
if(u.origin!==origin)return out('Invalid host',403);
if(p==='/'||p==='/health')return out(JSON.stringify({service:'Video Studio Pro',ready,loopback:true}));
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
return out(JSON.stringify({token:x.access_token,expires:x.expires_in||5184000}));
}
return out('{}',404);
}catch{return out('{}',500)}}};

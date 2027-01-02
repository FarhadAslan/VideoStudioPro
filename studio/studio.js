'use strict';
const $=id=>document.getElementById(id);
const local='http://127.0.0.1:4780', here=location.origin===local;
const styles={hdr:'2D personaj, 3D dünya',yumurta:'Yumurta kafa',cartoon:'Kartun dünya',rubber:'Rubber Hose',a8:'A8-Studio Ghibli',siluet:'Siluet',poly:'Low Poly 3D',pixel:'Piksel dünyası',comic:'Hərəkətli komiks',vector:'Rəngli vektor',history:'Tarixi xəritələr',board:'Ağ lövhə'};
const image=id=>(here?'/img/style-':'https://farhadaslan.github.io/VideoStudioPro/img/')+id+'.jpg';
let style='hdr',orientation='portrait',duration='short',pending=false,target,awaitReply,waiting;
const drawn=()=>!['yumurta','cartoon','siluet'].includes(style);
const title=t=>$('msg').textContent=t;
function paint(){
 if(!drawn()&&duration==='demo') duration='short';
 $('duration').firstElementChild.hidden=!drawn();
 $('audioBox').hidden=!drawn(); $('voiceInfo').hidden=drawn();
 $('audio').disabled=duration==='demo'; if($('audio').disabled)$('audio').value='effects';
 $('chosen').textContent=styles[style];$('preview').src=image(style);
 $('size').textContent=orientation==='portrait'?'1080 × 1920':'1920 × 1080';
 for(const [id,v] of Object.entries({orientation,duration,styles:style}))for(const b of $(id).children)b.setAttribute('aria-pressed',String(b.dataset.v===v));
 count()
}
function count(){const v=$('topic').value;$('count').textContent=v.length+' / 6000';$('words').textContent=v.trim()?v.trim().split(/\s+/).length+' söz':''}
for(const [id,name] of Object.entries(styles)){
 const b=document.createElement('button'),im=new Image(),t=document.createElement('span');
 im.src=image(id);im.alt='';b.dataset.v=id;t.textContent=name;b.append(im,t);b.onclick=()=>{style=id;paint()};$('styles').append(b)
}
for(const id of ['orientation','duration'])for(const b of $(id).children)b.onclick=()=>{if(id==='orientation')orientation=b.dataset.v;else duration=b.dataset.v;paint()};
$('topic').oninput=count;
$('example').onclick=()=>{if($('topic').value&&!confirm('Mövzunu nümunə ilə əvəz edək?'))return;$('topic').value='Bakı küləyi bir kağız təyyarəni İçərişəhərdən dənizə qədər necə aparır? Hekayəni təyyarənin gözü ilə göstər.';count()};
const draft=()=>({version:1,topic:$('topic').value.trim(),style,orientation,language:$('language').value,length:duration,vectorAudio:$('audio').value,promptMode:$('promptMode').value,renderTarget:'local'});
function fill(d){
 if(d?.version!==1||typeof d.topic!=='string'||d.topic.length>6000||!Object.hasOwn(styles,d.style)||!['portrait','landscape'].includes(d.orientation)||!['demo','short','long'].includes(d.length)||!['azerbaijani','turkish','english','russian'].includes(d.language)||!['auto','balanced','exact'].includes(d.promptMode)||!['manual','effects'].includes(d.vectorAudio)||d.renderTarget!=='local')throw Error('Layihənin formatı dəstəklənmir.');
 style=d.style;orientation=d.orientation;duration=d.length;$('topic').value=d.topic;$('language').value=d.language;$('audio').value=d.vectorAudio;$('promptMode').value=d.promptMode;paint()
}
const empty=draft();
$('reset').onclick=()=>{if(confirm('Cari seçimlər və mətn sıfırlansın?')){fill(empty);title('')}};
$('save').onclick=async()=>{const a=document.createElement('a'),blob=new Blob([JSON.stringify(draft(),null,2)],{type:'application/json'});a.download='video-studio-'+style+'.json';
 if(window.showSaveFilePicker){try{const f=await showSaveFilePicker({suggestedName:a.download,types:[{description:'Video Studio Pro',accept:{'application/json':['.json']}}]});const w=await f.createWritable();await w.write(blob);await w.close();title('Layihə saxlanıldı.');return}catch(e){if(e.name==='AbortError')return;title('Faylı saxlamaq alınmadı.');return}}
 if(!confirm('Brauzerin yükləmə yeri USB olaraq seçilib?'))return;
 a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)};
$('open').onclick=()=>$('file').click();
$('file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>64000)throw Error();fill(JSON.parse(await f.text()));title('Layihə açıldı.')}catch{title('Video Studio Pro layihə faylını seç.')}finally{e.target.value=''}};
async function api(path,data){const r=await fetch('/bridge/'+path,{method:data?'POST':'GET',headers:{'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined,cache:'no-store'});return r.json()}
const errors={bad_credentials:'İstifadəçi adı və ya parol yanlışdır.',other_device:'Hesab başqa kompüterə bağlıdır.',pending:'Administratorun təsdiqi gözlənilir.',blocked:'Hesab bloklanıb.',net:'Giriş xidməti ilə əlaqə qurulmadı.',exists:'Hesab artıq mövcuddur.',limit:'Bir dəqiqə sonra yenidən yoxla.',bad_user:'İstifadəçi adını yoxla.',short_pass:'Parol ən azı 6 simvol olmalıdır.'};
let active=false;
function status(r){active=r.ok;$('account').textContent=active?'Studiyanı aç':'Daxil ol';if(here)$('guide').textContent=active?'Yerli studiyada seçimləri yoxlayıb videonun yaradılmasını təsdiqlə.':'Yerli mühərrik üçün Video Studio Pro istifadəçi hesabına daxil ol.'}
function connect(withDraft){
 if(here){pending=withDraft;if(!active){$('login').showModal();return}return launch()}
 const payload=withDraft?draft():null;
 target=window.open(local+'/','_blank');if(!target){title('Yerli studiya üçün yeni pəncərəyə icazə ver.');return}
 clearTimeout(waiting);awaitReply=payload||'login';title('Yerli studiya gözlənilir…');
 waiting=setTimeout(()=>{title('Bağlantı alınmadı. USB-də VEB-STUDIYA.cmd faylını işə sal. Layihəni JSON kimi də aça bilərsən.')},12000)
}
window.addEventListener('message',e=>{
 if(!here&&target&&e.origin===local&&e.source===target&&e.data==='vsp-ready'&&awaitReply){
   target.postMessage({kind:'vsp-draft',draft:awaitReply},local);return}
 if(!here&&e.origin===local&&target&&e.source===target&&e.data==='vsp-received'){clearTimeout(waiting);awaitReply=null;title('Yerli studiya ilə bağlantı quruldu.');return}
 if(here&&window.opener&&e.source===window.opener&&e.origin===window.publicStudio&&e.data?.kind==='vsp-draft'){
  if(e.data.draft!=='login')fill(e.data.draft);
  e.source.postMessage('vsp-received',e.origin);window.opener=null;
  title('Layihəni yoxla. Hazır olduqda studiyada davam et.');
  if(e.data.draft==='login'&&!active)$('login').showModal()
 }
});
$('account').onclick=()=>connect(false);$('local').onclick=()=>title(here?'Render bu kompüterdə aparılacaq.':'USB-də VEB-STUDIYA.cmd faylını aç, sonra studiyada davam et.');
$('send').onclick=()=>{if(draft().topic.length<3){title('Əvvəlcə mövzunu yaz.');$('topic').focus();return}connect(true)};
$('close').onclick=()=>$('login').close();
async function authenticate(register){
 const values={user:$('user').value.trim(),password:$('pw').value};if(!values.user||!values.password)return;
 $('submit').disabled=$('register').disabled=true;$('err').textContent='Gözlə…';
 try{let r=await api(register?'register':'login',values);$('pw').value='';
 if(!r.ok||register){$('err').textContent=r.ok?errors.pending:errors[r.error]||'Məlumatları yoxla.';return}
 status(r);$('login').close();$('err').textContent='';await launch()
 }catch{$('err').textContent=errors.net}finally{$('submit').disabled=$('register').disabled=false}
}
$('form').onsubmit=e=>{e.preventDefault();authenticate(false)};$('register').onclick=()=>authenticate(true);
async function launch(){
 $('send').disabled=$('account').disabled=true;
 try{for(let i=0;i<600;i++){
 const r=await api('status');if(!r.ok){status(r);return title(r.error==='engine'?'Mühərrik başlamadı. USB-də web-engine.log faylını yoxla.':'Yenidən daxil ol.')}
 if(r.ready){if(pending)sessionStorage.setItem('vspDraft',JSON.stringify(draft()));else sessionStorage.removeItem('vspDraft'); location.assign('/studio'+(pending?'#/new':'#/'));return}
 title('Mühərrik hazırlanır. USB-də ilk açılış bir neçə dəqiqə çəkə bilər…');await new Promise(r=>setTimeout(r,2500))}
 title('Mühərrik hələ hazır deyil. Bir az sonra yenidən yoxla.')
 }catch{title('Yerli xidmətlə əlaqə kəsildi.')}finally{$('send').disabled=$('account').disabled=false}
}
paint();
if(here){api('status').then(status).catch(()=>title(errors.net));fetch('/bridge/origin').then(r=>r.json()).then(r=>{window.publicStudio=r.origin;if(window.opener&&r.origin)window.opener.postMessage('vsp-ready',r.origin)})}

import json,sys,os,subprocess,io,re,base64
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageOps,ImageStat,ImageFilter
v,folder,op=sys.argv[1:]
p=Path(folder)
b=json.load(sys.stdin)
def run(*args):
 r=subprocess.run(args,capture_output=True,creationflags=0x08000000)
 if r.returncode:raise ValueError('Video oxunmadı')
 return r
def main():
 if op=='check':
  info=json.loads(run('ffprobe','-v','error','-show_streams','-show_format','-of','json',v).stdout)
  dur=float(info['format']['duration'])
  stream=next(s for s in info['streams'] if s['codec_type']=='video')
  log=run('ffmpeg','-nostdin','-xerror','-hide_banner','-i',v,'-vf','scale=320:-2,blackdetect=d=0.55:pix_th=0.10','-af','volumedetect','-f','null','-').stderr.decode(errors='replace')
  peak=re.search(r'max_volume: ([-0-9.inf]+)',log)
  silent=not peak or float(peak[1]) < -65
  black='black_start:' in log
  if dur<.5 or abs(dur-b['duration'])>max(1,dur*.06):raise ValueError('Müddət uyğun gəlmir')
  return dict(seconds=dur,silent=silent,black=black,vertical=stream['height']>stream['width'])
 if op=='captions':
  import textwrap
  length=float(b.get('seconds') or b['duration'])
  words=[]
  try:
   words=json.loads(Path(b['wordsFile']).read_text(encoding='utf-8-sig'))['words']
   words=[(float(i['start']),float(i['end']),i['word'].strip()) for i in words if i['word'].strip()]
   if not words or words[-1][1]>length+.5 or any(a<0 or e<a or (i and a<words[i-1][0]) for i,(a,e,t) in enumerate(words)):words=[]
  except (ValueError,KeyError,OSError,TypeError):words=[]
  source='timings'
  if not words:
   source='Whisper'
   from faster_whisper import WhisperModel
   import numpy as np
   model=WhisperModel(os.environ['YS_WHISPER'],device='cpu',compute_type='int8',local_files_only=True,cpu_threads=3)
   pcm=run('ffmpeg','-v','error','-i',v,'-vn','-ar','16000','-ac','1','-f','f32le','-').stdout
   seg,_=model.transcribe(np.frombuffer(pcm,dtype=np.float32),language=b['lang'],vad_filter=True,beam_size=3,word_timestamps=True)
   words=[(w.start,w.end,w.word.strip()) for s in seg for w in (s.words or []) if w.word.strip()]
  def stamp(t):
   ms=round(1000*t)
   return '%02d:%02d:%02d,%03d'%(ms//3600000,ms//60000%60,ms//1000%60,ms%1000)
  groups=[];line='';lim=31 if b.get('vertical') else 42
  for a,e,t in words:
   if line and (a-last>.65 or e-start>4 or len(textwrap.wrap(line+' '+t,lim))>2 or (last-start>1 and re.search(r'[?!.,…]$',line))):
    groups.append((start,last,line));line=''
   if not line:start=a
   line=(line+' '+t).strip();last=e
  if line:groups.append((start,last,line))
  out=[]
  for i,(a,e,t) in enumerate(groups):
   end=min(length,groups[i+1][0] if i+1<len(groups) else length,max(e+.1,a+.85))
   if end>a:out.append('%d\n%s --> %s\n%s'%(len(out)+1,stamp(a),stamp(end),textwrap.fill(t,lim)))
  return dict(srt='\n\n'.join(out),source=source)
 if op=='sheet':

  length=b['seconds']
  w,h=(204,360) if b['vertical'] else (352,198)
  cols=5 if b['vertical'] else 3
  sheet=Image.new('RGB',(w*cols,(h+24)*(15//cols)),'#171526')
  draw=ImageDraw.Draw(sheet)
  for i in range(15):
   t=round(length*(.06+.88*i/14),2)
   raw=run('ffmpeg','-v','error','-ss',str(t),'-i',v,'-frames:v','1','-vf','scale=400:-2','-f','image2pipe','-vcodec','png','-').stdout
   im=ImageOps.contain(Image.open(io.BytesIO(raw)).convert('RGB'),(w,h))
   x,y=i%cols*w,i//cols*(h+24)
   sheet.paste(im,(x,y))
   draw.text((x+8,y+h+2),str(i+1)+'    '+str(t)+'s',fill='white',font=ImageFont.truetype(str(Path(os.environ['WINDIR'])/'Fonts'/'arialbd.ttf'),16))
  sheet.save(p/'samples.jpg',quality=90)
  return dict(ok=True)

 if op=='shorts':
  # Compare detail in the central safe area, exposure, shadow clipping and motion blur.
  length=b['seconds'];candidates=[]
  for i in range(15):
   t=round(length*(.06+.88*i/14),2)
   raw=run('ffmpeg','-v','error','-ss',str(t),'-i',v,'-frames:v','1','-vf','scale=216:-2','-f','image2pipe','-vcodec','png','-').stdout
   im=Image.open(io.BytesIO(raw)).convert('L')
   w,h=im.size;mid=im.crop((w*.12,h*.18,w*.82,h*.76))
   detail=ImageStat.Stat(mid.filter(ImageFilter.FIND_EDGES)).mean[0]
   st=ImageStat.Stat(mid)
   score=st.stddev[0]+min(28,detail)*1.2-abs(st.mean[0]-135)*.32
   candidates.append((score,t,im.resize((10,16))))
  from PIL import ImageChops
  picks=[]
  for _ in range(3):
   def rank(x):
    return x[0]+min([min(25,ImageStat.Stat(ImageChops.difference(x[2],p0[2])).mean[0]) - max(0,1-abs(x[1]-p0[1])/length*5)*60 for p0 in picks] or [0])
   best=next((c for c in candidates if b.get('choices') and c[1]==round(length*(.06+.88*(b['choices'][_]-1)/14),2)),None) or max(candidates,key=rank);picks.append(best);candidates.remove(best)
  for i,(_,t,_) in enumerate(picks):
   run('ffmpeg','-v','error','-y','-ss',str(t),'-i',v,'-frames:v','1','-q:v','2',str(p/('short-%d.jpg'%i)))
  return dict(times=[x[1] for x in picks])

 def frame(t):
  data=run('ffmpeg','-nostdin','-v','error','-ss',str(t),'-i',v,'-frames:v','1','-vf','scale=960:-2','-f','image2pipe','-vcodec','png','-').stdout
  im=Image.open(io.BytesIO(data)).convert('RGB')
  thumb=im.convert('L').resize((160,90))
  return ImageStat.Stat(thumb).stddev[0]+.35*ImageStat.Stat(thumb.filter(ImageFilter.FIND_EDGES)).mean[0],im
 _,im=max((frame(b['seconds']*x) for x in [.14,.32,.51,.68,.84]),key=lambda x:x[0])
 size=(1280,720)
 if im.height>im.width:
  base=ImageOps.fit(im,size).filter(ImageFilter.GaussianBlur(24))
  im=ImageOps.contain(im,size);base.paste(im,((1280-im.width)//2,0));im=base
 else:im=ImageOps.fit(im,size)
 if b['thumb']!='frame':
  color=b['color']
  custom=b['thumb']=='design'
  if custom:
   photo=ImageOps.fit(im,(750,720),centering=(.5,.5))
   im=Image.new('RGB',size,'#17142c');im.paste(photo,(530,0))
  d=ImageDraw.Draw(im,'RGBA')
  if custom:
   d.polygon([(0,0),(640,0),(500,720),(0,720)],fill='#17142c')
   d.polygon([(640,0),(650,0),(510,720),(500,720)],fill=color)
  else:d.rectangle((0,480,1280,720),fill=(0,0,0,177))
  fontfile={'Arial':'arialbd.ttf','Georgia':'georgiab.ttf','Segoe UI':'segoeuib.ttf'}[b['font']]
  for n in range(88,17,-2):
   f=ImageFont.truetype(str(Path(os.environ['WINDIR'])/'Fonts'/fontfile),n)
   lines=['']
   for word in b['cover'][:85].split():
    if f.getlength((lines[-1]+' '+word).strip())>(448 if custom else 1160) and lines[-1]:lines.append('')
    lines[-1]=(lines[-1]+' '+word).strip()
   if len(lines)*(n+12)<(490 if custom else 196) and all(f.getlength(x)<(455 if custom else 1170) for x in lines):break
  y=(365 if custom else 590)-len(lines)*(n+12)//2
  d.rectangle((54,y-15,154,y-7),fill=color)
  for line in lines:
   d.text((52,y),line,font=f,fill='white',stroke_width=1,stroke_fill='#17142c');y+=n+12
 if b.get('logo'):
  logo=Image.open(io.BytesIO(base64.b64decode(b['logo']))).convert('RGBA')
  logo.thumbnail((160,100));im.paste(logo,(1080,32),logo)
 im.save(p/'cover.jpg',quality=89,optimize=True)
 return {'ok':True}
print(json.dumps(main(),ensure_ascii=False))



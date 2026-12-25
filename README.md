# Video Studio Pro

Mövzunu yazın, proqram ssenarini, səsi və videonu hazırlasın. Windows 10/11 (x64) üçün masaüstü proqramı.

## Yükləmə

Hazır proqram **[yükləmə səhifəsində](https://farhadaslan.github.io/VideoStudioPro/)** və [Releases](https://github.com/FarhadAslan/VideoStudioPro/releases/latest) bölməsindədir. İlk açılışda lazım olan hissələr (təxminən 1,5 GB) özü yüklənir.

## Nə lazımdır

- Claude hesabı (Claude Code)
- Səsləndirmə üçün ElevenLabs hesabı və ya öz səs faylınız
- Proqramın sahibi tərəfindən təsdiqlənmiş hesab

## Qovluqlar

| Qovluq | Nə üçündür |
|---|---|
| `app/` | Yerli server (`server.mjs`), YouTube və TikTok modulları, interfeys (`ui/`) |
| `desktop/` | Electron pəncərəsi, giriş, yeniləmə |
| `setup/` | Lazım olan hissələrin quraşdırılması |
| `skill/` | Video stilləri |
| `atlas/` | Tarixi xəritə məlumatı |
| `site/` | Yükləmə səhifəsinin mənbəyi (`gh-pages` budağında yayımlanır) |
| `admin/` | Hesabları idarə paneli (Vercel) |
| `supabase/` | Hesab bazasının sxemi |
| `instagram-server/` | Instagram və TikTok girişi üçün Cloudflare serveri, müraciət mətnləri |

## Yığmaq

```
npm install
node node_modules/electron/install.js
npm run dist
```

## Lisenziyalar

`skill/` və `atlas/` içindəki qovluqların öz `LICENSE`, `NOTICE` və `SOURCES` faylları var. Digər kodun bütün hüquqları müəllifə məxsusdur.

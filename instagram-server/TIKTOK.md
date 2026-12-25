# TikTok-u aktivləşdirmək

## 1. TikTok developer tətbiqi (developers.tiktok.com → Manage apps → Connect an app)
- App name: `Video Studio Pro` · Icon: `icon-1024.png` · Platform: **Desktop**
- Website: `https://farhadaslan.github.io/VideoStudioPro/`
- Terms of Service: `https://farhadaslan.github.io/VideoStudioPro/terms.html`
- Privacy Policy: `https://video-studio-reels.mrfarhadaslan.workers.dev/privacy`
- Description: `Video Studio Pro is a Windows program that turns a topic into a finished short video. Creators connect their own TikTok account, choose a video, set who can see it and post it after confirming.`
- Products: **Login Kit** və **Content Posting API** (Direct Post açıq)
- Redirect URI (Login Kit, Desktop): `http://127.0.0.1:*/tiktok/`
- Scopes: `user.info.basic`, `video.publish`

## 2. Ünvanların təsdiqi (URL prefix)
TikTok hər ünvan üçün `tiktok<KOD>.txt` faylı verir.
- `workers.dev` ünvanı: Cloudflare dəyişəni `TT_VERIFY` = fayl adındakı `<KOD>`.
- `github.io` ünvanı: fayl `site` qovluğuna qoyulur və `gh-pages` budağına göndərilir.

## 3. Cloudflare (`video-studio-reels` → Settings → Variables and Secrets)
- `TT_KEY` = Client key (Text) · `TT_SECRET` = Client secret (**Secret**)
- Sonra yeni `worker.js` yüklənir. Köhnəsi: `worker.evvelki-1c6425c1.js`.

## 4. Sınaq
Yoxlamadan əvvəl: ən çox 5 istifadəçi / 24 saat, TikTok hesabı şəxsi (private) olmalıdır, yalnız “Yalnız mən” işləyir.

## 5. Yoxlamaya göndərmək
App review üçün tam axını göstərən video (50 MB-a qədər): proqram → TikTok ilə qoşul → icazə → video seçimi →
görünürlük, icazələr, açıqlama → təsdiq → TikTok profilində video. Sonra ayrıca Content Posting API audit:
https://developers.tiktok.com/application/content-posting-api

## Vəziyyət (2026-12-25)
- Tətbiq yaradılıb: https://developers.tiktok.com/app/7723311086145816583
- Sınaq mühiti (Sandbox) `sinaq` hazırdır, öz ayrıca Client key və Client secret-i var: `/sandbox/7723303932394620935`
- Əsas forma (Production) demo videosuz yadda saxlanmır. Sonra "Import" ilə Sandbox-dan köçürüləcək.
- `TT_VERIFY` = `fl3Ys5rX9g3LaqMDh2AxP63wathi7Jt3`
- Təsdiq faylını `site` qovluğundan silmə.
- Hər iki ünvan (`github.io`, `workers.dev`) təsdiqlənib. `TT_VERIFY` dəyişənini silmə.
- Serverdə indi Sandbox açarları var. Yoxlamadan sonra Production açarları ilə əvəz olunmalıdır, `TT_SECRET` növü **Secret** seçilməlidir.

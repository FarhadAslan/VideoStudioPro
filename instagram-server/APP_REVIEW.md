# Meta App Review: hazır mətnlər

Tətbiq: Video Studio Pro (2252948908901181). Giriş üsulu: Unified login, konfiqurasiya 2217388802177668.
İcazələr: `instagram_basic`, `instagram_content_publish`. Başqa icazə istəmə, hər artıq icazə ayrıca əsaslandırma tələb edir.

## App settings → Temel (25.12.2026 dolduruldu)
- Privacy policy URL: `https://video-studio-reels.mrfarhadaslan.workers.dev/privacy`
- User data deletion (Data deletion instructions URL): `https://video-studio-reels.mrfarhadaslan.workers.dev/privacy#delete`
- App icon: `icon-1024.png`
- Category: Araçlar ve Verimlilik (Tools & Productivity)

## instagram_basic
> Video Studio Pro is a Windows desktop program for making short vertical videos. When a user connects their Instagram professional account, we use instagram_basic to read only the account ID and username. The username is shown in the program so the user can see which account is connected before publishing, and the ID is needed to publish to that account. We do not read media, followers or any other data.

## instagram_content_publish
> The user selects a finished video in Video Studio Pro, writes a caption, sees a preview and confirms. Only then we use instagram_content_publish to upload that one video from the user's computer and publish it as a Reel on their own connected Instagram professional account. Nothing is scheduled or published automatically. Without this permission the user would have to transfer and upload the file by hand.

## Reviewer instructions
> Video Studio Pro is a Windows 10/11 desktop program. Sign-in to Instagram opens in the default web browser.
> 1. Download and install the program: [DOWNLOAD LINK]
> 2. Open it and sign in with the program account: [TEST USER] / [TEST PASSWORD]. The first start downloads the required components (about 1.5 GB).
> 3. In the left menu open "Sosial Media Studio", then "Instagram Reels".
> 4. Click "Instagram ilə qoşul" (Connect with Instagram). The browser opens Meta's login. Sign in and select one Instagram professional account.
> 5. The browser shows "Hesab qoşuldu" (Account connected). The program shows the @username. This is the use of instagram_basic.
> 6. Under "Kitabxanadan video seçin" (Choose a video) select the sample video, write a caption and click "Reels paylaş" (Publish Reel), then confirm. This is the use of instagram_content_publish.
> 7. Wait until the program shows "Reels paylaşıldı" (Reel published) and open the Instagram profile to see the Reel.
> 8. "Əlaqəni kəs" (Disconnect) deletes the account data from the computer.

## Ekran videosu (hər icazə üçün; ingiliscə altyazı ilə)
1. Proqram → Sosial Media Studio → Instagram Reels, hesab hələ qoşulmayıb. Altyazı: "The user has not connected an account yet".
2. "Instagram ilə qoşul" düyməsi. Altyazı: "Connect with Instagram".
3. Meta girişi, hesabın seçilməsi və icazə pəncərəsi tam görünsün. Şifrə yazılan hissəni gizlət.
4. Proqramda @istifadəçi adı. Altyazı: "instagram_basic: show the connected account".
5. Video seçimi, açıqlama, önizləmə, "Reels paylaş" və təsdiq. Altyazı: "instagram_content_publish: publish the selected video".
6. "Reels paylaşıldı", sonra həmin Reels Instagram profilində.

## Göndərməzdən əvvəl
- [ ] Yoxlayıcı üçün quraşdırma faylı və yükləmə linki (TEST versiyasının quraşdırma faylı hələ yoxdur)
- [ ] Supabase-də `allowed` statuslu sınaq hesabı. Hesab bir kompüterə bağlanır: yoxlayıcı ikinci kompüterdən girsə, `device_id` təmizlənməlidir
- [ ] Kitabxanada hazır nümunə video
- [ ] Meta panelində "Become a Tech Provider" tamamlanıb (App Review göndərmək üçün panel bunu istəyir, 26.12.2026)
- [ ] Business Verification tamamlanıb
- [ ] Hər icazə ilə ən azı bir uğurlu sorğu (paylaşım sınağı bunu yaradır)

## Business Verification sənədləri (Meta qaydası, 26.12.2026)
- Biznes yerli orqanda qeydiyyatda olmalıdır. Sənədlərdən biri: qeydiyyat şəhadətnaməsi, lisenziya, rəsmi vergi sənədi və ya biznesin bank çıxarışı.
- Sənəddə biznesin rəsmi adı və ünvanı və ya telefonu olmalıdır, panelə yazılanla eyni.
- Azərbaycan dili siyahıda yoxdur: bürodan möhürlü ingiliscə tərcümə lazımdır (türkcə və rusca qəbul olunur).
- Panel: Meta Business Suite → Settings → Security Center → "Start verification".
- App Review: hər icazə üçün ekran videosu və son 30 gündə ən azı bir uğurlu sorğu. Qərar adətən bir həftə ərzində gəlir.
- "Yes, I'm a Tech Provider" seçimi geri qaytarılmır.

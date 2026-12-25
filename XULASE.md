# Video Studio — Söhbət Xülasəsi

## Proqram nədir
"Video Studio" — quraşdırıla bilən Windows Electron masaüstü tətbiqi (`D:\Video Studio Pro`). Köhnə lokal Node video-generatorunun (`D:\VideoStudio\VideoStudio`) üstündə qabıqdır. Claude Code CLI və stil skilləri vasitəsilə şaquli/üfüqi "story Shorts" videoları düzəldir. Bütün cavablar Azərbaycan dilində verilir.

## Bu söhbətdə görülən işlər

### 1. Bütöv yoxlama
İzolə edilmiş server (port 4848/4849) ilə 3 qatlı doğrulama aparıldı. Pullu video pipeline (Claude + ElevenLabs) işə salınmadı — istifadəçi qəsdən imtina etdi.

### 2. siluet-stili üçüncü stil kimi tam inteqrasiya
Mənbə: github.com/kodlaciz/siluet-stili. 16:9 qara siluet adamlar, isti işıq, "nə olsaydı" filmi.

- **server.mjs:** STYLES xəritəsi, prepareWork sinxronizasiyası, BUILDER/PLAN/REVIEWER promptları, freshStart, siluetGate (yalnız contact sheets + reviewer — clash/kontrol yoxdur), finish render 1920×1080, voice/polish/runJob branch-ləri, /api/styles və /api/jobs guard-ları əlavə olundu.
- **Tək səs adaptasiyası:** İstifadəçi "Tək səs (digərləri kimi)" seçdi. siluet bir ElevenLabs narration track-inə uyğunlaşdırıldı (voice.wav + Whisper words.json), per-line satir wav-ları və satirlar.json yoxdur.
- **UI (index.html):** STYLE_INFO-ya siluet əlavə olundu, wide 16:9 aspect-ratio tətbiq edildi.
- **Digər:** CLAUDE.md agent qaydaları, install.ps1 (step 6 siluet engine npm install), style-siluet.jpg thumbnail yaradıldı.

### 3. Login parol göstər düyməsi
login.html-də "Göstər/Gizlət" düyməsi əlavə olundu.

### 4. missing() düzəlişi
Problem: başqa kompüterdə köhnə runtime mövcud olduqda setup atlanırdı və siluet paketləri yüklənmirdi. Həlli: missing()-ə siluet engine node_modules yoxlaması əlavə olundu — indi setup düzgün işləyir.

### 5. Hesabdan çıxış
Ayarlar modalında "Hesabdan çıx" düyməsi (yalnız desktop app-da görünür, mövcud auth:logout ilə işləyir: session silinir, server dayanır, login ekranı açılır).

### 6. Token qənaəti və hekayə stili (2.2.0)
55 köhnə sessiya ölçüldü: 1784 çağırışda ~251M token kontekst təkrar oxunub. Xərc çıxışdan yox, "kontekst ölçüsü × çağırış sayı"ndan gəlir.
- Hər işə yalnız öz stilinin `CLAUDE.md` hissələri gedir (markerlər: `<!-- part:... -->`).
- Claude yalnız lazımi alətlərlə açılır (`--tools`), claude.ai connectorları (Gmail, Canva, Higgsfield... ~460 alət) bağlıdır (`--strict-mcp-config`).
- Kontekst ~200k-da sıxılır (əvvəl 360k-ya çatırdı). Arxa plan tapşırıqları, auto memory və bundled skillər söndürülüb.
- `CLAUDE.md`-yə "Token economy" qaydaları əlavə olundu: hər faylı bir dəfə oxumaq, grep/sed ilə hissə-hissə oxumaq, Edit istifadə etmək, düzəlişdən sonra yalnız dəyişən saniyələri render etmək.
- UI-ya "Video hekayə stili" seçimi əlavə olundu: `rick-clips-plan` (plan ilə) və ya `Özün edəcəm` (plansız).
- Edilməyənlər: 1 saatlıq cache (daha baha başa gəlir), ucuz model və ya aşağı effort (keyfiyyət itkisi olardı).

### 7. Təkrar yoxlamalar və təzə kadrlar (2.2.1)
- Dəyişiklikdən sonra yoxlayıcı yalnız dəyişən kadrlara baxır. `kare_fark.py` hər kadrı əvvəlki yoxlanmış kadrla piksel-piksel müqayisə edir. Açıq qalan qüsurların saniyələri də yoxlamaya düşür. Heç nə dəyişməyibsə yoxlayıcı işləmir. Ölçmələr və clash/checks əvvəlki kimi bütün videoda gedir.
- Düzəliş raundundan sonra kadrlar yenidən çəkilir. Əvvəl səhnə təsdiqində düzəlişdən əvvəlki kadrlar göstərilirdi (xəta idi).
- Test: render deterministikdir (eyni kadrlar arasında fərq 0). Bir dekorun lampası dəyişəndə yalnız o dekorun 2 kadrı tutuldu (61 kadrdan). Kartun stilində real test edilməyib. Orada fərq çox çıxsa, avtomatik tam yoxlamaya keçir.

## Versiyalar
- 2.1.6 — siluet stili
- 2.1.7 — parol göstər düyməsi
- 2.1.8 — missing() düzəlişi
- 2.1.9 — hesabdan çıxış
- 2.2.0 — token qənaəti + "Video hekayə stili" seçimi
- 2.2.1 — yoxlayıcı yalnız dəyişən kadrlara baxır, düzəlişdən sonra kadrlar yenilənir
- 2.2.2 — Videolar siyahısında işi silmək (🗑 + təsdiq; iş, jurnal, iş qovluğu; mp4 yalnız işarələnsə). Gedən iş silinmir.
- 2.2.3 — canlı token sayğacı (iş panelində: cəmi, keşdən oxu, keşə yazı, yeni giriş, çıxış, çağırış, kontekst; `job.tokens`, SSE `tokens`), kadr təsdiqində kadrları böyütmə (təkər, sürüşdürmə, iki klik, Esc)
- 2.2.4 — kadr təsdiqində hər kadrın üstündə nömrə və saniyə (#12 6,5s; kartunda hook kadrları H1…). Kadra basanda "#12 (6,5 san): " qeydə yazılır; düzəliş tapşırığı bu işarəni Claude-a izah edir. Vaxtlar `qa/sheets.json` → `job.sceneMeta`.
- 2.2.5 — xəta: araşdırmada kopyalanan kartun nümunəsi "səhnələr qurulub" sayılırdı, təzə qurma sessiyası atlanırdı (indi `storyBuilt` NOTES.md-də "## Build map" tələb edir; nümunə yalnız qurma addımında kopyalanır). Token sayğacında çıxış rəqəmi düzəldildi. Qeyd: bu söhbət də eyni 5 saatlıq limiti işlədir.
- 2.2.6 — kartun: "Nothing passes through anything" qaydası (layout-da məsafələr, checks.ts-də hər cüt üçün clear yoxlaması dövrlə, test render-də HIT scan); yoxlayıcı ilk növbədə iç-içə keçmələrə baxır.
- 2.2.7 — kadr təsdiqində istifadəçi qeyd yazanda: düzəliş → ölçmələr və checks (bütün video) → yenilənmiş kadrlar yenidən göstərilir; ayrıca yoxlayıcı (Claude) bu raundda işləmir, kadrları istifadəçi özü yoxlayır (`job.userFix`).
- 2.2.8 — hər mərhələ (səs effektləri, hər düzəliş dövrü, istifadəçi qeydləri) təzə sessiyada başlayır; titrəmə skanına hərəkət filtri (Piza videosunda 405 → 80 yanlış siqnal); yanlış "yoxlayıcı baxacaq" mətni düzəldildi.
- 2.2.9 — Remotion render-də kodun öz xətası (məs. "Could not find composition") artıq "qrafik kart işləmədi" kimi göstərilmir və prosessorla boşuna təkrar render olunmur; əsl xəta göstərilir.
- 2.2.10 — qrafik kart xətasında render avtomatik prosessora keçir, gedişatda və status qutusunda qırmızı xəbərdarlıq çıxır (ölçülüb: CPU ~6 dəfə yavaş, 90 kadr 70 s → 403 s); həmin işin qalan renderləri birbaşa prosessorla gedir.
- 2.3.0 — interfeys yenidən dizayn edildi: tünd qara-bənövşəyi tema (#0d0b14 fon, bənövşəyi qradiyent düymələr, şüşəvari kartlar, parıltı; qırmızı xəbərdarlıqlar qırmızı qalır; açıq tema çıxarıldı). Sol sidebar həmişə görünür (Yeni video, Ana səhifə, Ayarlar, Videolar qovluğu, videoların siyahısı). Proqram səhifələrə bölündü (hash marşrutları, brauzerin geri düyməsi işləyir): `#/` ana səhifə (statistika + son videolar), `#/new` yeni video forması (yalnız "Yeni video" ilə açılır), `#/job/<id>` iş səhifəsi (gedişat, kadr təsdiqi, video), `#/settings` ayarlar (əvvəl dialoq idi). Server dəyişməyib, yalnız `app/ui/index.html`.
- 2.3.1 — sidebardakı bütün videolar siyahısı çıxarıldı (100 videoda səliqəsiz olurdu). Bütün videolar Ana səhifədəki "Videolar" bölməsində kart kimi göstərilir: ən yeni əvvəldə, səhifədə 12 kart, səhifələnmə (‹ 1 2 ›, "1–12 / 14"). Kartda stil ikonu, status nişanı, tarix, 🗑 silmə (təsdiq dialoqu ilə, gedən işdə yoxdur), kliklə `#/job/<id>`. Filtr: Hamısı / Hazır / İşləyir / Səni gözləyir (/ Dayanıb, yalnız belə iş olanda); statistika kartları da filtr düyməsidir. Sidebarda yalnız "Aktiv işlər" qalır (işləyən və ya səni gözləyən işlər), belə iş yoxdursa gizlənir.

Hamısı build edildi, bu kompüterə quraşdırıldı, app yenidən açıldı. Son build: `dist/VideoStudioPro-Setup-2.3.1.exe`.

## Sınaqda (TEST nüsxəsi, əsas proqrama köçürülməyib)
- **20–30 / 50–60 saniyə seçimi** `D:\Video Studio Pro TEST`-də edilib (ayrı tətbiq "Video Studio Pro TEST", port 4848, ev `%LOCALAPPDATA%\VideoStudioTest`, versiya 2.4.0-test.1). Yeni video səhifəsində iki kart: 20–30 san (təxminən 40–70 dəq) və 50–60 san (təxminən 1,5–3,5 saat, qırmızı). Qısa videoda hədəf ≤30 san, 35 san-ə qədər güzəşt: ssenari söz limitindən uzundursa Claude-a qısaltmağa qaytarılır (AZ/TR: ən çox 72 söz, 35 san üçün 85), səs təsdiqində canlı söz sayğacı (yaşıl / sarı 30–35 / qırmızı >35, server >35-i qəbul etmir), səs qurmadan əvvəl ölçülür (34,4 san-dən uzunsa bir dəfə pauza kəsmə + temp ≤×1,15, yenə uzunsa səs mərhələsinə qayıdır), finalda mp4 ölçülür. Agentə `<!-- part:short -->` qaydaları, 4 skillə "Short mode" əlavəsi. Pulsuz yoxlanıb (sınaq skripti + saxta iş); real video hələ yaradılmayıb. İşləsə əsas proqrama köçürüləcək.
- 2.3.1-də PowerShell `package.json` təsvirinin hərflərini pozmuşdu: düzəldildi (növbəti build-də düzələcək).

## Vacib qaydalar
- Cavablar Azərbaycan dilində.
- `data/config.json` API açarlarını saxlayır — heç vaxt çap etmə və paylaşma.
- Pullu job-ları API ilə soruşmadan yaratma (Claude + ElevenLabs pula başa gəlir).
- Server adətən 4747-də işləyir — ikinci server açma.
- Skilldən nəsə silməzdən əvvəl istifadəçidən soruş; əlavələr sərbəstdir.

## Həll olunmamış (soruşmadan başlama)
- Supabase secret açarı istifadəçi tərəfindən ləğv/yenilənməli.
- Pullu video pipeline (Claude + ElevenLabs) heç vaxt uçdan-uca işlədilməyib — qəsdən test edilməyib.

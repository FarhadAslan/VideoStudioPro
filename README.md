# Video Studio Pro

Mövzu daxil et → şaquli (1080×1920) qısa video çıxsın. Windows üçün Electron masaüstü proqramı:
Claude Code CLI + ElevenLabs səsləndirmə + Remotion/three.js render mühərrikləri.

## Yükləmə

Hazır proqram **[Releases](https://github.com/FarhadAslan/VideoStudioPro/releases/latest)** bölməsindədir:

1. `VideoStudioPro-v1.1.0-win-x64.zip` faylını yüklə.
2. Arxivi istədiyin qovluğa aç.
3. `Video Studio Pro.exe` faylını işə sal.

> Proqram faylları (240 MB-lıq `.exe` daxil) GitHub-ın 100 MB fayl limitindən böyük olduğu üçün kodda deyil, Release-də zip kimi saxlanılır.

## Arxivin tərkibi

| Qovluq / fayl | Nə üçündür |
|---|---|
| `Video Studio Pro.exe` | Əsas proqram (Electron) |
| `resources/app/` | Studio serveri (`server.mjs`), interfeys (`ui/`), köməkçi skriptlər (`program/`) |
| `resources/skill/` | Video stilləri: `yumurta-stili`, `siluet-stili`, `cartoon-shorts-kit`, `rick-clips-plan` |
| `resources/setup/install.ps1` | Asılılıqların quraşdırılması |
| `first-short/` | Nümunə Remotion layihəsi və renderləri |

## Tələblər

- Windows 10/11 (x64)
- [Claude Code CLI](https://claude.com/claude-code)
- Node.js, Python, FFmpeg
- ElevenLabs API açarı (səsləndirmə üçün, proqramın ayarlarında daxil edilir)

## Lisenziya

Electron və Chromium lisenziyaları arxivdəki `LICENSE.electron.txt` və `LICENSES.chromium.html` fayllarındadır.

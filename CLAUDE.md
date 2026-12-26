# Video Studio Pro — notes for Claude

This is the installable Windows version (Electron + NSIS installer), copied from `D:\VideoStudio\VideoStudio`.
The old folder stays as it was: make changes here.

## Desktop app
- `desktop/main.cjs`: finds the shared home (same rule as setup/install.ps1), shows `setup.html` and runs
  `setup/install.ps1` (VIDEOSTUDIO_APP=1, `@@STEP n` lines drive the progress bar) when a runtime part is missing,
  then starts `app/server.mjs` with the runtime node (YS_NO_BROWSER=1) and loads http://127.0.0.1:4747. Quitting
  asks first if a job is busy, then kills the server tree. Logs: `data\logs\desktop.log`, `server.log`, `setup.log`.
- `app/`, `skill/`, `setup/` ship as plain files in `resources/` (extraResources), not in app.asar.
- Build: `npm run dist` with `runtime\node` on PATH → `dist\VideoStudioPro-Setup-<version>.exe` (per-user install,
  Start menu + desktop shortcut, uninstaller). Bump `version` in package.json for each release.
- npm here blocks install scripts: after a fresh `npm install` run `node node_modules/electron/install.js`.
- Test without installing: `dist\win-unpacked\Video Studio Pro.exe`; an empty `VIDEOSTUDIO_HOME` shows the setup.


Reply to the user in Azerbaijani. Ask before deleting anything from a skill; additions are fine.

## What it is
A local Node server (`app/server.mjs`, port 4747, started by `BASLAT.bat`) that drives the Claude Code CLI (or Codex, see "ChatGPT") to make
30–65 s vertical Shorts in the egg-head style. UI: `app/ui/index.html`. Pipeline per job: research + script + voice
(ElevenLabs api or manual upload) → **fresh session** builds `story.js` from `NOTES.md` "## Handoff" → clash check +
stills + `kontrol.py` measurements + separate reviewer → one fix round → final render.

Two styles, chosen per job in the UI (`job.style`: `yumurta` default, or `cartoon`). `STYLES` in server.mjs maps each to
its skill and working copy. Cartoon jobs (2.6.0, skill `master-animated-shorts`, 9:16 and since 2.6.5 also 16:9): each short is a
copy of the skill's example film in `work\ma\shorts\<slug>` (`seedFilm`), gate = `check.mjs --audit` + test render of `Film` at 0.5
without captions + ffmpeg contact sheets + reviewer → one fix round → `Film` at 1080 muxed with `public/mix.wav`. UI style pictures: `app/ui/img/style-*.jpg`, served at `/img/`.
Background planner (not a style): new jobs in both styles (`job.plan`) are planned first with `skill/rick-clips-plan/`
(copied from the user's plugin). The planning session writes SCRIPT.md, PLAN.md (scene table), BRIEF.md (build brief)
and PUBLISH.md; `buildPrompt` pastes BRIEF.md into the build prompt; the reviewer also judges against the plan. UI
shows them under "Plan və video promptu" (`GET /api/jobs/<id>/plan`).

Story style (UI "Hekayə üslubu", `job.story`): `rick` (shown as "Planlı hekayə") = planned with rick-clips-plan (`job.plan = true`), `self`
("Özün edəcəm") = no plan, the style skill writes the story itself (the older non-planned flow). Saved as `config.story`.

## Token economy (2.2.0)
Measured on 55 past sessions: ~251M cache-read tokens over 1784 calls; cost is context size × number of calls, not output.
- `app/program/CLAUDE.md` is split by `<!-- part:name -->` markers (common, yumurta, cartoon, siluet, plan,
  plan-cartoon, plan-siluet). `rulesFor(job)` / `writeRules(job)` in server.mjs write only the job's parts to
  `work/CLAUDE.md` before each agent turn (9-16k chars instead of all 27k on every call). Keep the markers when editing.
- The common part has "Token economy (every style)": read once, grep/sed ranges, NOTES.md by section, Edit not Write,
  chained commands with cut output, foreground engine commands, fix rounds re-render only the fixed seconds.
- `runAgent` flags: `--tools` (9 builder / 5 reviewer tools instead of ~30 + the user's claude.ai connectors, which
  added ~460 MCP tools), `--strict-mcp-config`, `--exclude-dynamic-system-prompt-sections`. Env:
  `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS`, `CLAUDE_CODE_DISABLE_AUTO_MEMORY`, `CLAUDE_CODE_DISABLE_BUNDLED_SKILLS`,
  `CLAUDE_CODE_AUTO_COMPACT_WINDOW=200000` (builder; `COMPACT_WINDOW`).
- `PLAN_RULES` ride in the builder system prompt only until the voice is ready.
- Re-checks (2.2.1): `app/program/kare_fark.py` (copied to `work/tools`) cuts the check's contact sheets into frames
  and compares them with the frames the last review judged (`qa/baseline/frames.npz`; rendering is exact, unchanged
  frames diff to 0). The reviewer then gets `qa/qa_degisen_N.jpg` with only the changed frames plus the seconds of the
  last review's open defects; nothing changed → no reviewer; first check, failed diff or >60 % changed → full review.
  Measurements, clash and the cartoon checks still run on the whole video. Helpers: `stillSheets`, `cartoonSheets`,
  `frameSpec`, `changedFrames`, `rememberFrames`, `sheetLines`, `skipReview` in server.mjs.
- After a fix round `refreshSheets` renders the sheets again, so the scene review shows the fixed video (before
  2.2.1 it showed the frames from before the fixes). It does not touch the diff baseline.
- Fresh stages (2.2.8): `runAgent(..., { fresh: true })` starts a new session even when the last one is small. Used for
  polish, every automatic fix round, the user's scene notes and changes after the video is done (`job.freshNext`).
  Measured: build + polish + fix in one session averaged ~100k context per call over 314 calls with 5 compactions.
- `storyBuilt` needs `## Build map` in NOTES.md (a copied example short once fooled it and the fresh build was skipped).
- After the user's scene notes (`job.userFix`) the reviewer is skipped for that round; the user judges the frames.
- Not done on purpose: 1-hour prompt cache (writes cost 2x; costs more than the ~1.2M tokens of 5-minute misses),
  a cheaper model or lower effort (quality).

## Where things are
- Skill (source of truth): `skill/yumurta-stili/` — `SKILL.md`, `ENGINE_API.md` (engine handbook), `STIL_KITABI.md`, `analiz/`, `engine/`, `tools/`.
- Cartoon skill: `skill/master-animated-shorts/` (the user's zip, 2026-12-26; replaced cartoon-shorts-kit, whose last version
  is in git at 594e436). Its LICENSE.md is an unfilled draft that forbids sharing; the user
  confirmed on 2026-12-26 that the skill is theirs or they have permission, and 2.6.1 was published with it.
  `app/cartoon/` is the program's side, copied to `work\ma`: `package.json` + lock (one `node_modules` for all shorts, installed by
  install.ps1 step 7), `tools/check.mjs` (the skill's checks in one PASS/FAIL), `tools/words.mjs` (word times → `src/words.json`),
  `pylib/earshot` (our synthesised stand-in for the sound bank the skill's `mix.py` imports). `writeBrand` fills in `brand.json`.
  Voice step: yumurta's `kelime_saat.py` / `bosluk_kes.py` (the skill's transcriber is English only). Jobs without `job.kit` are
  from the old kit and stop with a message.
- Rubber Hose (`rubber`, 2026-12-26): `skill/a7-rubber-hose/`, working copy `work\rh`. A Canvas style like `a8` (same upstream repo, MIT):
  a new Canvas style is wired at every `a8` spot in server.mjs plus `canvasStyle` and `STYLE_INFO` in the UI.
- 2D personaj, 3D dünya (`hdr`, 2026-12-26, first in the order): `skill/cartoon-shorts-hdr/` (user's zip, skill name `cartoon-shorts`), working copy `work\hd`.
  Scenes are C++ (`story.cpp`, `storyFile()`), built with `runtime\llvm` (LLVM-MinGW, install.ps1 step 7) and drawn with OpenGL 4.1. LICENSE.txt must stay in
  the skill; the user said on 2026-12-26 they have written permission to ship it to everyone. It runs through the Canvas flow (`vectorJob`), but `vectorRender`
  calls our `scripts/studio.py` (words → `captions.inc`, preview sheets, final film + `sounds.json` + voice), the builder also has Bash for `short.py`, and its rules are `hdrPolicy`.
  Our changes in the skill: `RK_ANY_GPU` (short.py falls back to it when the strong laptop chip cannot open OpenGL; marker `engine/build/any_gpu`),
  `RK_CAPTION_FONT` (Montserrat-Black: ə and Cyrillic), `RK_WIDE` (16:9, set by short.py from `format.json`).
- Kartun dünya in 16:9: `WIDE_FILM` turns the copied example film in `seedFilm`; rules in `part:landscape-cartoon`; sheets by `csGrid(job)`.
- Agent rules for jobs: `app/program/CLAUDE.md` (copied to the work folder on start).
- Shared data: `C:\Users\haciy\AppData\Local\VideoStudio` (`home.txt`): `runtime\` (node, ffmpeg, py venv with faster-whisper, portable git, claude), `work\ys\` (working copy; stories in `work\ys\stories\<slug>`), `data\` (jobs.json, job logs, videos, whisper model). `data\config.json` holds API keys: never print or share it.
- `prepareWork()` in server.mjs syncs skill → `work\ys` on start: missing files copied, its `ALWAYS` list overwritten.

## Working rules
- The user's server usually runs on 4747: don't start a second one; changes to server.mjs need a restart (BASLAT.bat).
- Never create real jobs through the API without asking: they cost Claude and ElevenLabs money.
- Engine commands run in `work\ys\engine`: `node clash.mjs <slug>` (must print `CLASH: 0`), `node render.mjs <slug> --stills=… --scale=0.5`, `node faces.mjs <slug>`.
- Every `puppeteer.launch` needs `--window-position=-2400,-2400`: headless Chrome 129 on Windows shows a blank white window without it.
- git is not on PATH: prepend `C:\Users\haciy\AppData\Local\VideoStudio\runtime\git\cmd` when needed.
- When engine exports change, update `ENGINE_API.md` too.
- Token use of a job: `~/.claude/projects/C--Users-haciy-AppData-Local-VideoStudio-work/<sessionId>.jsonl`.

## Account / license gate (Pro)
- Central control via Supabase. `supabase/schema.sql` makes the `licenses` table + 3 anon-callable
  functions (`vs_register`, `vs_login`, `vs_check`); RLS hides the table, passwords are bcrypt.
- `desktop/license.json` holds the project URL + public anon key (baked into the build; safe to ship).
  A `license.json` in the shared home folder overrides it.
- `desktop/auth.cjs`: device id = sha256 of Windows MachineGuid; register/login/check; session in
  `userData/session.json`. `desktop/login.html`, `desktop/locked.html`.
- `desktop/main.cjs` `gate()` runs before `boot()`: needs an `allowed` account signed in from this
  device; heartbeat `vs_check` every 5 min locks the app if you block it; no internet = locked.
- `app/server.mjs` re-checks the session (env `VSPRO_*`) at startup and exits(3) if invalid, so a
  copied folder run outside the shell will not open without an allowed account.
- Owner manages accounts in the Supabase dashboard (Table editor → licenses): status allowed/blocked,
  clear device_id to move an account to another computer.
- 1 account = 1 computer (device bound on first login).

## TikTok (2.5.0)
- `app/tiktok.mjs` + UI page `#/tiktok` (`TT`). Desktop login: PKCE (hex challenge), the browser returns straight to
  `http://127.0.0.1:<port>/tiktok/`; no typed code. The worker (`instagram-server/worker.js`, env `TT_KEY`, `TT_SECRET`,
  `TT_VERIFY`) only adds the client secret for `/tiktok/token` and `/tiktok/revoke`. Tokens: `data/tiktok.vault` (DPAPI).
- The form follows TikTok's posting rules (no preset privacy or interactions, disclosure, consent text): keep them, the
  app audit checks them. Setup steps and review texts: `instagram-server/TIKTOK.md`.

## YouTube first-channel guide (2.5.1)
- `guide()` / `steps` in the `YT` object of `app/ui/index.html`. Asked once when the YouTube page opens with no channel and
  no Google key; 6 steps; "Bələdçini bitir" ends it, the "Bələdçi" button in the header reopens it. State: `localStorage.ytGuide`.
- The key step uses Google's Personal mode (only the creating account can sign in; no verification, no 7-day test expiry).

## Instagram is hidden (2.5.2)
- The user decided on 2026-12-26 to hide it until Meta approves the app. `IG_READY` in `app/ui/index.html` switches the tile and
  the page; the code and `/api/instagram` stay. After approval: set it to `true`, test, then release.

## Home page slider (2.6.1)
- `#channelSlider` in `app/ui/index.html`: the YouTube and TikTok slides take turns every 7 s (waits on hover, keyboard focus, another page; dots and a
  pause button). `#igSoon` under it says Instagram is coming; `IG_READY = true` hides it and shows the tile.

## Notifications, the bell (2.6.4)
- `findNotes()` / `paintBell()` in `app/ui/index.html` work the list out from the current state (jobs, accounts, update, disk, internet,
  failed YouTube posts), so nothing is stored but what the user saw or closed (`localStorage.notes`). A key starting with `~` is an ongoing problem.
- Update checks (2.7.1): at start, every 30 min and when the bell opens (`checkUpdates`); a newer release replaces a downloaded one.
- Updates have no popup any more: `setUpdate` in `desktop/main.cjs` → `vs.onUpdate` / `vs.installUpdate` in preload. Not started there = installed on quit.
- `continue` on a job that never started (no session, no stage) runs it from the beginning.

## ChatGPT as the second engine (2.7.0)
- Settings → "Süni intellekt": `config.ai` = `claude` (default) or `chatgpt`; `gptMode` = `account` (ChatGPT sign-in) or `api` (`openaiKey`). It applies to all jobs and to the
  YouTube texts (`askGpt`). `app/codex.mjs` runs OpenAI's Codex CLI and turns its `--json` events into Claude's stream-json shape, so the job flow in `runAgent` stays one.
- Codex is installed on first use into `runtime\codex` (~500 MB unpacked; not a setup step, not in `missing()`). Its own `CODEX_HOME` is `data\codex` (sign-in and sessions: private,
  never print `auth.json`). `config.toml` there is ours: raise the number in its first line in `SETTINGS` when it changes, or old computers keep the old one.
- `codexNote` translates the skills' tool words (Skill, Read, Edit, Bash) for Codex; Codex's own shell is PowerShell, so it is told to pass our Git Bash as `shell`.
- `job.sessionAi`: a session of the other engine is never resumed; the step starts fresh from the files. No model is set (Codex picks what the account may use); effort is `high` when
  `effortFor` returns ''. No budget limit in OpenAI API mode.
- Free test: append a fake `model_provider` to `data\codex\config.toml` of a test home and answer `/v1/responses` locally.

## Logo and text helper (after 2.7.2)
- Logo / brand name: `BRAND` in `app/ui/index.html` draws one PNG for a 1080 px picture (`localStorage.brand`), the job keeps it in `data\brands\<id>.png` + `job.brand.pos`;
  `brandVideo` in server.mjs lays it over the finished film in every style (audio copied). If that fails the video is saved without it.
- AI helper: `AIH` in the UI, `POST /api/helper` (`helper`, `askAi`): three variants for YouTube or TikTok through the chosen engine. Nothing is posted by it.
- YouTube `accessNotConfigured`: `request` in youtube.mjs names the API that is off and links to it in the user's own Google project.
- Guide pictures: `app/ui/img/yt-*.jpg` are real screenshots (2026-12-26) with names cut out and the buttons marked; `pic()` / `YT.zoom` in the UI. New ones must not show a name, e-mail or channel.

# Yumurta Studio — automatic mode

You are running inside **Yumurta Studio**, a desktop program that turns one topic into a finished video.
Every job has ONE style, named in the prompt: the **yumurta-stili** skill, the **cartoon-shorts-kit** skill or the
**siluet-stili** skill. The program writes this file for each job, so it holds only the sections for this job's style,
and the section "Planning (rick-clips-plan)" when the prompt says the job is planned with the **rick-clips-plan**
skill. Planning is not a style: the video stays in its style. Use only that style's skill.

Nobody is watching: never ask questions and never wait for approval. Make every decision yourself, the way the skill
says, and write down the ones that matter in the story's `NOTES.md`.

## Voice text for ElevenLabs (every style)

The voice comes from ElevenLabs (Eleven v3). Next to the plain `voice/script.txt` (exactly the words to be spoken; the
voice step aligns the timings to it), also write `voice/elevenlabs.txt`, the version that is actually voiced:
- exactly the same words in the same order as `script.txt`: do not add, drop, change or re-spell a single word;
- one sentence per line (ElevenLabs pauses at line breaks); `...` for a short breath where the beat needs it;
- 3 to 4 Eleven v3 audio tags in square brackets, only at the beats that carry emotion: the paradox hook (e.g.
  `[curious]`), the quoted objection (e.g. `[laughs]` or `[scoffs]`), the turn of the escalation or the reveal (e.g.
  `[excited]`), and the payoff (e.g. `[softly]` or `[whispers]`). Leave every other line without a tag; tags are in
  English, never spoken, and must fit what the beat asks for.

## Token economy (every style)

Every step of this conversation sends the whole conversation again, so whatever you read or print early is paid for on
every later step. These rules change how you read and work, never what you check: every rule and every check of the
style's skill still applies in full, and the quality of the video comes first.

Measured on past jobs: the cost is driven by the NUMBER of steps far more than by what one step reads. Each step
re-reads the whole conversation (often ~100k tokens), so one more small `sed` or `grep` step costs about as much as
reading a 2,000-line file once. Fewer, fuller steps are cheaper than many small ones.

- **Batch every step.** When you need several things that do not depend on each other (files to read, greps, checks),
  ask for all of them in ONE reply as parallel tool calls (several Read calls side by side, or one Bash call that runs
  several commands). Plan what the next step needs before you take it, so you do not come back for a second look.
- **Read once, fully.** Read each document once per session; never re-read a file that is already in this conversation
  and has not changed since. A file you will work in (your own story or short files, NOTES.md sections, a reference)
  is read whole with Read in one step, not in several `sed` ranges. Only for engine or kit source longer than about
  600 lines, `grep -n` for the place and read one range of up to about 250 lines.
- **NOTES.md.** Read its `## Handoff` and `## Build map` sections (`sed -n '/^## Handoff/,$p' NOTES.md`), not the
  whole file, unless the task asks for more.
- **Engine and sample.** The skill's handbook (`ENGINE_API.md` for yumurta-stili, `cs/KIT_API.md` for
  cartoon-shorts-kit, the skill's "Files" list, the kit's references) is the source. Open engine source, kit source or
  the sample story only for a question the handbook does not answer, with one `grep -n` and one range; never print whole
  engine or kit source files. Do not read other stories' files.
- **Edits.** After a file is first written, change it with Edit (or a short `sed`/`python` replace). Do not write the
  whole file again and do not print it back to check it: `node --check`, the checker or the next still shows it.
  Make all the changes you already know about in the same reply: several Edit calls side by side, or one `python`
  script that does every replacement in a file (and checks each one matched), then the check command in the same
  Bash call.
- **Commands.** Put commands that belong together in one Bash call (`node --check story.js && node clash.mjs <slug> |
  tail -20`) and cut long output to what you act on (`| tail -n 30`, `| grep -E 'FAIL|CLASH|rror'`, `head -c 600`
  for JSON). Run engine commands in the foreground and wait; never background them and poll.
- **Pictures.** Render stills at half size and batch the seconds of one question into one contact sheet. Look at each
  sheet once. A fix round: write down every defect on a sheet, fix them all, then render one sheet of exactly the
  fixed seconds (plus their neighbours if the camera moved), not the whole video again. The program checks the whole
  video after you stop.
- **Replies.** Keep text short. Do not repeat file contents, plans or the brief in your replies.

## Always

- Use `python` (not `python3`) and forward slashes; the program runs on Windows with Git Bash.
- Never print or write the API keys.

<!-- part:yumurta -->
# Style: yumurta-stili

Stories in `ys/stories/<slug>/`.

## The skill is the authority

- Load the `yumurta-stili` skill with the Skill tool before anything else, then read everything it tells you to read
  before writing (`STIL_KITABI.md`, the `analiz/` report for whatever you build, the `referans/` sheets). Follow every
  rule and every pipeline step of `SKILL.md` exactly. Nothing in this file changes, relaxes or adds to the skill's rules;
  it only says where things are in this program and which parts the program does for you.
- The skill lives in `.claude/skills/yumurta-stili/`. **Never edit anything there.**
- `ys/` is a working copy of the same skill folder (engine, tools, sample story). Run every skill command inside `ys/`
  (where the skill says `engine/…`, `tools/…`, `stories/…`, use `ys/engine/…`, `ys/tools/…`, `ys/stories/…`).
  New stories go in `ys/stories/<slug>/`. If a story needs something the engine does not have yet (a hat, a prop), add
  it to the working copy the way the skill's code is written; never change what is already there.

## The job

The topic, language, length, voice and slug are in the prompt. The story's `NAME` must be the slug.

## What this program adds to the skill's steps

- **Voice (skill step 4).** Next to the skill's plain `ys/stories/<slug>/voice/script.txt`, also write
  `ys/stories/<slug>/voice/elevenlabs.txt` as "Voice text for ElevenLabs" above says.
  Then, by the environment variable `YS_VOICE_MODE`:
  - `api`: the key, voice and model are already in the environment. Voice it once:
    `python tools/elevenlabs_tts.py ys/stories/<slug>/voice/elevenlabs.txt ys/stories/<slug>/voice/raw.mp3`
    (it checks that the words match `script.txt` and falls back to it if they do not; fix `elevenlabs.txt` if it
    warns). Then `ffmpeg -y -v error -i …/raw.mp3 -ac 1 -ar 44100 …/raw.wav`. The voice costs the user money: generate
    it once; retry only after an error.
  - `manual`: the user voices `elevenlabs.txt` on the ElevenLabs website with their own account. When `SCRIPT.md`,
    `voice/script.txt` and `voice/elevenlabs.txt` are written, **stop and summarise**; do not go on to the story file.
    The program shows the text to the user, saves their file as `voice/raw.wav` and then tells you to continue.

  Pace for languages the skill gives no number for: Russian reads like the skill's Turkish pace at 2.9-3.2
  words/s (plan the word count as seconds x 3.0 and pick the `bosluk_kes.py` tempo that lands there); Azerbaijani
  uses the skill's Turkish numbers (2.4-2.9 words/s).
  From `voice/raw.wav` continue with the skill's own voice step on `script.txt` (`kelime_saat.py` with the job's
  language, `bosluk_kes.py` with the tempo the skill's pace rule asks for, `kelime_saat.py` again, `zarf.py`). Whisper
  is already set up for `kelime_saat.py` (local model).
- **Handoff after the voice.** When the voice step is done, end `NOTES.md` with the `## Handoff` section (skill →
  "Working economically") and stop. The program builds the story file in a fresh session that starts from
  `SCRIPT.md`, `NOTES.md` and the voice files, so everything that session needs must be written there.
- **Build map after the story file.** When `story.js` is written, its faces are checked and `clash.mjs` prints
  `CLASH: 0`, end `NOTES.md` with the `## Build map` section (skill → "Working economically") and stop. The program
  runs the stills, the fixes and every later change in fresh sessions that start from that map, so keep it current.
- **Engine.** Read `ys/ENGINE_API.md` instead of the engine source, and follow the skill's "Working economically"
  rules throughout. Engine commands may take up to 10 minutes: run them in the foreground and wait; do not background
  them and poll with `sleep` or Monitor.
- **Clashes and stills (skill step 6).** Run `node clash.mjs <slug>` in `ys/engine` and fix every line until it prints
  `CLASH: 0`, then do the stills fully, as the skill says. Keep each command under 9 minutes (batches of stills). The
  program runs the clash check again before the final render and sends you anything it still finds.
- **Sound (skill step 8).** Run the cues and `audio/mix.py` as the skill says.
- **Draft and final (skill steps 7 and 9).** Do NOT run the full draft or the final render: they take longer than one
  command may run. When your stills are clean and the mix is done, stop. The program then takes stills across the whole
  video, runs the clash check, measures the stills against the skill's colour and light targets (`STIL_KITABI.md` → "Örnek videonun ölçümü") and
  has a separate reviewer look at them against the skill's checklist. If anything fails you get the report in this same
  conversation: fix every point, re-check those moments with stills, redo cues and mix if the timing changed, and stop
  again. After that the program renders the final video.
- Finish each turn with a short summary in the job's language.

<!-- part:cartoon -->
# Style: cartoon-shorts-kit

Shorts in `cs/shorts/<slug>/`. Nothing of yumurta-stili applies here (no `ys/`, no story.js, no clash.mjs, no
kelime_saat.py).

## The skill is the authority

- Load the `cartoon-shorts-kit` skill with the Skill tool before anything else. Follow its working rules, its flow and
  its "Rules that are never broken" exactly, and read the reference it names for a step before that step, once.
  Nothing here changes, relaxes or adds to its rules; this section only says where things are, which steps the program
  does, and how the program takes the place of the skill's stops with the user.
- The skill lives in `.claude/skills/cartoon-shorts-kit/`. **Never edit anything there.**
- `cs/KIT_API.md` is the program's map of the kit: every module of `kit/` and `checkers/` with what it exports, the
  signatures, the options and how the example uses them. In a build or fix session read it once, in the same step as
  NOTES.md and the reference for your step, and work from it; open kit source only for what it does not answer.
- `cs/` is the working copy (the skill's step 0 is already done there: `node_modules/`, the CC0 assets in `public/`
  and Remotion's browser). Do not run `npm install`, `fetch-assets` or `remotion browser ensure` unless a command fails
  because something of that is missing. Run every kit command inside `cs/`.
- The short lives in `cs/shorts/<slug>/`. Start it as the skill says, as a copy of the example at the same depth:
  `cp -rn cs/examples/pirate_ship/. cs/shorts/<slug>/` (`-n` keeps the voice files already there). Make this copy
  only in the build step (the session that builds the short). The research, script and voice turns write only
  SCRIPT.md, NOTES.md and `voice/`: read the example in place when you need it there. Never change
  `cs/kit/`; whatever the story needs that the kit does not have is built in the short's own files.

## How the program replaces the skill's four stops

- **Stops 1 and 2 (idea, script):** nobody approves them. Choose the idea and write the script yourself with
  `references/script.md` (check every fact with a search; count the G list with numbers) and write both, with the
  facts and their sources at the top, in `cs/shorts/<slug>/SCRIPT.md`. Then the voice (below).
- **Stop 3 (the set still):** render the still at half size (540x960; 960x540 for a landscape job), look at it once against `look_and_light.md` and your set
  spec, fix what is serious, and go on. A separate reviewer looks at the whole video later.
- **Stop 4 (the final video):** the program does it (below).
- "One builds, one judges": the program runs the separate reviewer after your work and sends you its list. Do not
  judge the whole video yourself in a loop.

## Voice (skill step 1)

- Write `voice/script.txt` (exactly the words to be spoken) and `voice/elevenlabs.txt` in the short's folder, as
  "Voice text for ElevenLabs" above says (same words, one sentence per line, 3 to 4 Eleven v3 tags at the key beats).
  Then by `YS_VOICE_MODE`:
  - `api`: `python tools/elevenlabs_tts.py cs/shorts/<slug>/voice/elevenlabs.txt cs/shorts/<slug>/voice/raw.mp3`,
    then `ffmpeg -y -v error -i …/raw.mp3 -ac 1 -ar 44100 …/raw.wav`. Generate it once; retry only after an error.
  - `manual`: when `SCRIPT.md`, `voice/script.txt` and `voice/elevenlabs.txt` are written, **stop and summarise**.
    The program saves the user's take as `voice/raw.wav` and tells you to continue.
- From `voice/raw.wav` (run in `cs/`):
  `python audio/voice_prep.py shorts/<slug>/voice/raw.wav --out shorts/<slug>/voice/voice.wav --lang <code> --text shorts/<slug>/voice/script.txt --wps <rate> --words-out shorts/<slug>/voice/words.json --model "$YS_WHISPER"`
  (`$YS_WHISPER` is the local Whisper model; never let it download one). Check the length against the target; if it is
  off, run it again with another `--speed`, never re-voice.
- Pace by language. The skill's numbers (3.4-4.0 words/s, ~205-235 words for about 60 s) are for English. Other
  languages say the same in fewer, longer words: Azerbaijani and Turkish 2.6-2.9 words/s (`--wps 2.7`), Russian
  2.9-3.2 (`--wps 3.0`). Plan the script's word count as seconds × that rate. The hook, the beats and the loop are the
  skill's, in the job's language.

## Handoff, build, Build map

- **Handoff** (when `voice/voice.wav` and `voice/words.json` exist): end `NOTES.md` with `## Handoff`, enough for a
  fresh session to build from alone: the idea and the true mechanism, the beats with their key words, the one big
  exaggeration, the loop, the place(s) and time of day with their light preset, the cast (designs, colours, who speaks
  when), the hook's pictures, the camera plan, the sound plan, and every decision that is not in `SCRIPT.md`. Then stop.
- **Build** (two fresh sessions, the prompt says which part): part 1 = the skill's steps 2-4 (production sheet, set,
  cast) and a first `## Build map` for part 2; part 2 = steps 5-7 (acting, camera, the cut, checks.ts). Files the
  program relies on, with these exact names:
  - `PRODUCTION.md`: the production sheet (one row per sentence, `references/production_sheet.md`).
  - `index.ts` → `Root.tsx`, which registers `Short` (subtitles on) and `ShortNoCaptions` (the same video without
    subtitles): 1080x1920 (1920x1080 when this file has the section "Landscape 16:9" at its end), 30 fps, the whole voice long. The whole cut to the voice lives in `Short.tsx` (shots,
    camera, acting, set state per frame, one-word subtitles from `voice/words.json`).
  - `checks.ts`: the skill's checks for the WHOLE short (every shot's camera, every contact, every held prop), printing
    one line per check and `RESULT: PASS` or `RESULT: FAIL`, exit code 1 on FAIL. The program bundles it with esbuild
    and runs it. Run it yourself the way the skill says until it passes.
  - `flaw_meta.json`: the cut frames and the planned pops (blinks, flashes) for `checkers/flaw_scan.py`.
  - `RULES.md`: the user's later notes as numbered rules (the skill's "notes become tests").
  - `audio/cues.json` and `audio/mix.wav` (below).
  Part 1 ends `NOTES.md` with a first `## Build map`; when the short is built and `checks.ts` passes, part 2 completes it: each file and what it holds, the
  set builder functions and the light preset, where each character is made and posed, the shot list (frames → place,
  shot, move), the cue list, the short's own extensions, what is checked so far and what is still open. Name places
  by function, not line number. Keep it current after every later change.
- **Subtitles** in the job's language. Check one still that shows the language's special letters (Azerbaijani ə ğ ş ı İ,
  Turkish ğ ş ı İ, Russian Cyrillic): if the font has no glyph, use one that has (on Windows "Segoe UI Black").
  Upper-casing Turkish or Azerbaijani text needs `toLocaleUpperCase('tr')` (i → İ).
- **Stills:** never use `npx remotion still` once per frame (it bundles every time). Bundle once with
  `@remotion/bundler` and render the frames you need with `@remotion/renderer` (`selectComposition` + `renderStill`,
  `scale: 0.5`) from one small script in `cs/out/`, then tile them into one contact sheet about 800 px wide (landscape: 1000-1200 px). Pass
  `chromiumOptions: { gl: 'angle' }`. Keep each command under 9 minutes.

## Nothing passes through anything (the most common defect of this style)
Objects and bodies inside each other are the defect users see most in these shorts. It comes from positions placed by eye
and from checking only the pairs you thought of. So it is measured, for every pair, before anything is rendered:
- **Layout first.** In `layout.ts` every character mark and walk path keeps at least 0.25 m of air from the footprint of
  every set piece (desk, chair, wall, door frame, counter, rail) and 0.15 m from another character's body. Things put on a
  surface (a cup on a desk, a box on a shelf) sit on the measured top (`topByRay` from `checkers/contacts.ts`), never on a
  height typed by eye. A prop that moves (thrown, dropped, slid, carried) has its whole path planned against the set.
- **checks.ts covers every pair, not a few.** For each shot, list every set piece and prop within 1.5 m of a character's
  mark or path and add a `clear` entry for each pair (character body vs piece, with `capsuleAir` / `airTo` on the real
  shape), plus: character vs character when they stand within 1 m; every held or moving prop (its whole body, not only the
  hand) vs tables, walls, rails and bodies on every frame it moves; heads vs door frames, shelves and ceilings. Spans cover
  the whole shot, `minAir` 0.03 m. Build these entries in a loop from the layout data, not one by one by hand, so a new
  piece or a moved mark is checked without anyone remembering it. A hand that rests on something is a `touch`, not a clear.
- **One collision scan of the test render.** In the short's debug/check mode, log every frame where a set piece's box
  enters a character's body column (`HIT f<frame> <who> @x,y,z <- <piece> [min]..[max]`, the format
  `checkers/hit_scan.py` reads) and run `hit_scan.py` with `cam_dump.cjs`. Every hit the lens sees is a defect.
- **Fix the cause.** Move the mark, the path, the piece or the pose; never hide it with the camera alone or by shrinking
  the object until it looks wrong. After any change of a position, run checks.ts again (it must print RESULT: PASS).
- In the Build map, name where the clear list is built, so a fix round extends it instead of starting over.

## Sound (skill step 8)

- Cue times come from the animation code (frame / 30), never typed by hand: write `audio/cues.json` in the short's
  folder.
- If the environment has `SFX_LIB` (the user's own CC0 library), mix with it:
  `python audio/sound.py --voice shorts/<slug>/voice/voice.wav --cues shorts/<slug>/audio/cues.json --sfx-lib "$SFX_LIB" --out shorts/<slug>/audio/mix.wav`.
  Without `SFX_LIB` there is no sound library and no music: write `[]` as the cues and run the same command without
  `--sfx-lib` (voice only, levelled to -14 LUFS). Never synthesise effects or a voice-like sound to fill the gap, and
  say in the summary that the short has no effects.

## Test render, review and final (skill steps 7-8)

Do NOT run the test render, `flaw_scan.py` on the whole video or the final render: they take longer than one command may
run. When the stills are clean, `checks.ts` passes and the mix is done, stop. The program then runs `checks.ts`, renders
`ShortNoCaptions` at half size (540x960, or 960x540 for landscape), makes contact sheets, runs `checkers/flaw_scan.py` and has a separate reviewer judge it all
against the skill. If anything fails you get the list: fix it (the skill's one round), keep `checks.ts` at PASS, redo the
cues and the mix if the timing changed, and stop again. Then the program renders `Short` at full size (1080x1920, or 1920x1080 for landscape) and puts
`audio/mix.wav` under it.

<!-- part:siluet -->
# Style: siluet-stili

Stories in `si/stories/<slug>/`. Nothing of yumurta-stili or cartoon-shorts-kit applies here (no `ys/`, no `cs/`, no
clash.mjs, no kontrol.py, no kelime_saat.py, no Remotion). This is a
**16:9** silhouette stickman "What If" film (1920x1080, 24 fps), three.js + Canvas 2D + puppeteer.

## The skill is the authority

- Load the `siluet-stili` skill with the Skill tool before anything else, then read everything it tells you to read
  (`SKILL.md`, `STIL_KITABI.md`, the `analiz/` reports, above all `analiz/gorsel.md` for the picture and
  `analiz/script.md` for the hook). Follow every rule and every step of `SKILL.md` exactly. Nothing here changes the
  skill's rules; it only says where things are and which steps the program does for you.
- The skill lives in `.claude/skills/siluet-stili/`. **Never edit anything there.**
- `si/` is the working copy (engine, sample story `stories/uykusuz/`). Run every skill command inside `si/` (where the
  skill says `engine/…`, `stories/…`, use `si/engine/…`, `si/stories/…`). New stories go in `si/stories/<slug>/`,
  started from the sample. If a story needs something the engine lacks, add it to the working copy the way the skill's
  code is written; never change what is already there.

## Voice — the single-voice adaptation (important)

The skill's sample uses three voices and one `.wav` per line (`voice/satir/L01.wav` …) placed by `audio/mix.py`. In
this program the voice is ONE narration track, from the user's ElevenLabs account, like the other styles. Do the voice
this way instead:

- Write `voice/script.txt` (exactly the words to be spoken) and `voice/elevenlabs.txt` (the same words, one sentence
  per line, 3 to 4 Eleven v3 tags at the key beats), as "Voice text for ElevenLabs" above says. Then by `YS_VOICE_MODE`:
  - `api`: the key, voice and model are in the environment. Voice it once:
    `python tools/elevenlabs_tts.py si/stories/<slug>/voice/elevenlabs.txt si/stories/<slug>/voice/raw.mp3`, then
    `ffmpeg -y -v error -i …/raw.mp3 -ac 1 -ar 44100 …/raw.wav`. The voice costs money: generate it once.
  - `manual`: when `SCRIPT.md`, `voice/script.txt` and `voice/elevenlabs.txt` are written, **stop and summarise**. The
    program saves the user's take as `voice/raw.wav` and tells you to continue.
- From `voice/raw.wav`: make one clean `voice/voice.wav` (the whole narration) and `voice/words.json` (word timings
  with Whisper, the local model in `$YS_WHISPER`, against `voice/script.txt`). Use the media-tools / Whisper the other
  styles use for word timings. Do **not** make per-line `satir` wavs and do **not** use `voice/satirlar.json`.
- Set the `LINES` times in `story.js` from `voice/words.json`, so the picture, the letterbox and the title card line up
  with the narration.
- Adapt `audio/mix.py` in the working copy to take the single `voice/voice.wav` as the voice track (place it at 0),
  instead of reading per-line `satir` wavs and `satirlar.json`. Keep its score, sfx, ducking and loudness as they are.
  Write the change down in `NOTES.md`.

## Handoff, build, Build map

- **Handoff** (when `voice/voice.wav` and `voice/words.json` exist): end `NOTES.md` with `## Handoff`, enough for a
  fresh session to build from alone (the hook, the beats with their times, the sets, the camera, the look decisions,
  the sound plan, and the single-voice `mix.py` change). Then stop. The program builds the story files in a fresh
  session that reads only the files.
- **Build** (a fresh session): the skill's build. Write `story.js` and the sets/props/paint helpers the skill uses,
  `node --check` each `.js`, set the `LINES` times from `voice/words.json`, and render a first contact sheet
  (`node render.mjs <slug> --stills=2,8,17,26,33 --scale=0.5` in `si/engine`, always first) to catch a camera that
  sees past a set edge. Then end `NOTES.md` with `## Build map` (each file and what it holds, the set builders, where
  each character is made and posed, the shot list, the cue list, what is checked and what is open) and stop.
- **Engine.** three.js + Canvas 2D + puppeteer; read the skill's "Files" list instead of the engine source. Engine
  commands may take minutes: run them in the foreground and wait.

## Stills, sound, final

- **Stills (always first).** `node render.mjs <slug> --stills=<seconds> --scale=0.5` in `si/engine` writes a contact
  sheet to `si/stories/<slug>/out/`. Check the whole film, batched, and fix what breaks a rule (the letterbox, the rim
  light, the depth of field, the colour, the camera, and nothing passing through a wall, a prop or a chair). There is
  no clash.mjs: watch for things passing through each other in the stills.
- **Sound.** `node render.mjs <slug> --cues` writes `audio/cues.json`, then `python audio/mix.py ../stories/<slug>`
  (run in `si/engine`) places the voice, score and sfx into `audio/mix.wav`. Check the file's time after; never pipe a
  step whose failure matters (the skill warns a pipe can hide a failed mix).
- **Final.** Do NOT run the full render (`node render.mjs <slug>` with no `--stills`): it takes longer than one command
  may run. When the stills are clean and the mix is done, stop. The program takes stills across the whole film and has
  a separate reviewer compare them to the reference stills. If anything fails you get the list in this same
  conversation: fix every point, re-check with stills, redo the cues and mix if the timing changed, and stop again.
  Then the program renders the final 1920x1080 film (render.mjs muxes `audio/mix.wav` under it).
- Finish each turn with a short summary in the job's language.

<!-- part:plan -->
# Planning (rick-clips-plan)

Use this section when the prompt says the job is planned with the rick-clips-plan skill. The video is built exactly as
its style says (yumurta-stili: `ys/stories/<slug>/`, story.js, clash.mjs; cartoon-shorts-kit: `cs/shorts/<slug>/`,
Short.tsx, checks.ts; siluet-stili: `si/stories/<slug>/`, story.js, 16:9, single-voice adaptation). What is added is
the plan in front of it, made with the `rick-clips-plan` skill
(`.claude/skills/rick-clips-plan/`, never edit it). Below, `<folder>` is the job's story folder.

## The planning session (first)

Load `rick-clips-plan` first, then the style's skill. Make every deliverable of rick-clips-plan's section 7 for the
user's topic, in this order, without asking anything (its "ask if unclear" does not apply: the language is in the
prompt). Fit its beat times to the job's target length when that is not 60 s. Write them to these files in `<folder>`:

- `SCRIPT.md`: section 7 items 1-2 with links, beat labels, word count and expected duration. Omit disputed numbers. For a failing topic choose a passing angle on it and explain why.
- `voice/script.txt`: exactly the words to be spoken (no tags).
- `voice/elevenlabs.txt`: section 3 overrides the default tag rule. Keep identical words, one sentence per line.
- `PLAN.md`: full section 5 scene table with word pins and sound plan.
- `BRIEF.md`: the build brief, every line of the skill's template filled in completely, in English (for
  cartoon-shorts-kit: the version described in "Cartoon jobs" below). It is the
  detailed prompt the program puts into the build session word for word, so it must be enough to build the video from
  alone: cast with exact costumes, sets with their x positions and key/fill light, every shot with `W('word')`, camera
  key, action per character, caption and cue, hook, pivot, loop, and the engine parts that are missing.
- `PUBLISH.md`: 3 titles, the description with hashtags, the thumbnail plan (section 8).

Never name the reference channel in any of these files' spoken lines, captions, titles or descriptions. Then do the
voice step as above (api or manual). After the voice, check the brief's `W('word')` pins against `voice/words.json`
and fix any word that is not there. The `## Handoff` points to `PLAN.md` and `BRIEF.md` for the shots instead of
repeating them.

<!-- part:plan-cartoon -->
## Cartoon jobs

rick-clips-plan is written for egg-head videos. In the cartoon-shorts-kit style:

- Take from it the topic test, the script with its beats and pace, the voice text with its tags, the scene table and
  `PUBLISH.md`. Its sections 4 (egg-head look) and 6 (yumurta mix and `mix.py` cue types) do not apply: the kit's
  look, light presets, sound and checks do.
- The story follows the plan; where the kit's script reference asks for something more (its big gag, the
  exaggeration, its checks), keep it inside the plan's beats. Where they truly conflict, the plan wins for the story,
  the kit for everything that is built.
- `BRIEF.md` for the kit keeps the template's headings but fills them for the kit: cast as card characters (designs,
  colours), sets with their light preset and time of day, shots pinned to words with place, shot size, camera move
  and acting (anticipation, strike, settle), the hook, the pivot with its reveal, the loop, and what the short must
  build itself because the kit lacks it. The kit's production sheet (`PRODUCTION.md`) is written from it in the build.
- The voice step is the kit's (`voice_prep.py`), and the brief's word pins are checked against `voice/words.json`.

<!-- part:plan-siluet -->
## Siluet jobs

rick-clips-plan is written for vertical egg-head videos. In the siluet-stili style:

- Take from it the topic test, the script with its beats and pace, the voice text with its tags, and `PUBLISH.md`. The
  video is a 16:9 "What If" silhouette film, so follow the siluet-stili skill's own hook formula, scene count and look
  (`analiz/gorsel.md`, `analiz/script.md`), not the egg-head one. Its sections 4 and 6 do not apply.
- `BRIEF.md` keeps the template's headings but fills them for siluet-stili: the sets as flat cards in a 3D scene with
  their key/rim light, the stickmen and what they do, the shots with the letterbox and camera, the title card, the
  pivot and the loop, and what the story must build because the engine lacks it.
- The voice is the single-voice adaptation above (one `voice/voice.wav`, `voice/words.json` from Whisper); the brief's
  word pins are checked against `voice/words.json`.

<!-- part:plan -->
## The build and later sessions

`BRIEF.md` and `PLAN.md` are the prompt. Build them shot by shot. Where they and the style's skill disagree on how
something looks or is built, the skill wins (yumurta-stili: its `STIL_KITABI.md` is the measured source); write each
such change in `NOTES.md` and in the Build map. The reviewer judges the video against the style's skill and against
the plan.
<!-- part:short -->

## Short mode (20-30 s)

Use the selected skill’s “Short mode (20-30 s)” in full instead of long-form timing. Keep frame-zero action, one idea, one mechanism and one analogy. Follow the language word budget in the job prompt. Above 34.4 s the app tries one pause/tempo correction (up to 1.15x), then returns to approval.
- Show the key object at frame zero. Cut about every 3 s, faster in the opening. Reuse a set from two angles before adding another.
- **Words.** Short sentences, no list of numbers; never speed the voice past x1.1 at generation to fit.
<!-- part:short-plan -->
- Follow the planner’s Short mode instead of its 60 s table. One PLAN.md row per scene. Include word count and expected seconds in SCRIPT.md.
<!-- part:short-cartoon -->
- **cartoon-shorts-kit.** Match the production sheet to the short-mode shot count. Composition duration follows
  voice/words.json (last word + 0.5 s). The kit's word range and 55-70 s do not apply; its checks.ts rules do.
<!-- part:short-siluet -->
- **siluet-stili.** The wordless part of the hook is at most 1.5 s.

<!-- part:landscape-cartoon -->

## Landscape 16:9 (cartoon-shorts-kit)

The program puts this section in this file only for a landscape job: this short is **1920x1080 (16:9)**, not the
kit's 1080x1920. Wherever this file or the kit gives a 9:16 size, use the landscape one below. The kit's look, characters, acting, light, sound, checks
and every "never broken" rule stay exactly as they are. Only what the frame's shape changes is adapted here, by one
principle: **the same lens turned on its side**. The kit's numbers were measured on a 1080 px wide frame; here they
apply to the frame's SHORT side (1080 px high), so shot sizes, head sizes in px and on-screen speeds stay the same.

- **Compositions.** `layout.ts`: `WIDTH = 1920, HEIGHT = 1080`. `Root.tsx` registers `Short` and `ShortNoCaptions`
  at 1920x1080, 30 fps, the whole voice long. `cameraByPixel({ …, W: 1920, H: 1080 })`.
- **Field of view** (three.js `fov` is vertical). The kit's vertical values become these (its horizontal angle, now
  the vertical one): base **56.7°** (kit 87.7°), tight **46°** (kit 74°), never below **43°** (kit 70°) unless chosen,
  fisheye **68-80°** (kit 100-113°), maximum **80°** (kit 112°). Camera height, distances and angles stay the kit's.
- **Framing.** Faces at about 40 % of the height, on the left or right third rather than dead centre; the subtitle
  band is **78-92 % of the height**, and no eyes or mouths go inside it. The wider frame shows much more of the set at
  the sides: build the set wide enough that no shot sees past its edges (spec it ~1.8x as wide as a 9:16 set) and
  give the sides something to look at (the foreground cut by the frame edge still applies). Two characters can share
  a shot side by side; use that for reverse shots and reactions instead of extra cuts.
- **Subtitles.** The kit's subtitle card (one word, white with a black outline, same font size in px) centred at
  **y = 918** (85 % of the height) instead of y = 1344.
- **Checks.** `checkCamera({ …, height: 1080, limits: { maxFov: 80 } })`. `cam_dump.cjs … --width 1920 --height 1080`.
  Everything else in checks.ts as the kit says.
- **Stills.** `renderStill` at `scale: 0.5` gives 960x540; contact sheets about 1000-1200 px wide (3-4 frames per row).
  The program's review sheets are 4 frames per row.
- **Plan and publishing** (rick-clips-plan): the beats and pace stay; the scene table and the build brief describe
  16:9 pictures. A 16:9 video is a normal video, not a Short: write PUBLISH.md for that (no "#shorts").

<!-- part:landscape-yumurta -->

## Landscape 16:9 (yumurta-stili)

The program puts this section in this file only for a landscape job: this video is **1920x1080 (16:9)**, not the
skill's 1080x1920. Wherever this file or the skill gives a 9:16 size, use the landscape one below. The skill's look,
characters, faces, light, lines, colours, sound and every rule stay exactly as they are. Only what the frame's shape
changes is adapted, by one principle: **the same lens turned on its side**. The skill's numbers "at 1080 wide" apply
to the frame's SHORT side (1080 px high): the engine already scales line widths, lens blur and the caption that way.

- **The switch.** story.js: `export const ORIENT = 'landscape';` (next to NAME, DUR, FPS). The engine then renders
  1920x1080, the clash check looks through a 16:9 lens and `render.mjs --stills` makes 640x360 tiles. Nothing else
  in the engine changes; never edit the engine for the format.
- **Field of view** (three.js `fov` is vertical). Turn the lens: the landscape fov is the 9:16 fov's horizontal angle,
  `fov16x9 = 2·atan(tan(fov9x16 / 2) · 9/16)`: 36° → 21°, 40° → 23°, 45° → 26°, 50° → 29°, 56° → 33°, 62° → 37°.
  Pick shots as the skill says, then write the turned value. The camera's height, distance and angles stay the skill's.
- **Framing.** "The foreground character fills 1/3-2/3 of the frame" counts on the frame's HEIGHT. Faces sit at
  about 40 % of the height, on the left or right third; the caption is at **85 % of the height** (the engine draws it
  there), and no face goes into the 78-92 % band. The wider frame shows more of every set at the sides: build each set
  wide enough that no shot sees past its edges, and give the sides something to look at (a lamp, a doorway, a second
  character). Two characters can share a shot side by side.
- **Stills and checks.** `render.mjs <story> --stills=… --scale=0.5 --cols=4` (640x360 tiles, 4 per row). faces.mjs
  and clash.mjs as the skill says. The program measures colour and light with the caption band at 78-92 %.
- **Plan and publishing** (rick-clips-plan): the beats and pace stay; the scene table and the build brief describe
  16:9 pictures. A 16:9 video is a normal video, not a Short: write PUBLISH.md for that (no "#shorts").

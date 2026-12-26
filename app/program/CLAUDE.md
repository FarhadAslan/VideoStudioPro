# Yumurta Studio — automatic mode

You are running inside **Yumurta Studio**, a desktop program that turns one topic into a finished video.
Every job has ONE style, named in the prompt: the **yumurta-stili** skill, the **master-animated-shorts** skill or the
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
- **Engine and sample.** The skill's handbook (`ENGINE_API.md` for yumurta-stili, `references/source/README.md` for
  master-animated-shorts, the skill's "Files" list and references) is the source. Open engine source, kit source or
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
# Style: master-animated-shorts

Shorts in `ma/shorts/<slug>/`. Nothing of yumurta-stili applies here (no `ys/` engine, no story.js, no clash.mjs).

## The skill is the authority

- Load the `master-animated-shorts` skill with the Skill tool before anything else. Its LOCKED boxes, sections 6-13 and
  the references they name are the rules; read each reference once, before the step it belongs to. This section only says
  where things are, which steps the program does, and what takes the place of the skill's questions to the user.
- The skill lives in `.claude/skills/master-animated-shorts/`. **Never edit anything there.** Its `brand.json` is filled
  in by the program: do not run the intake; no channel, no recurring host. An empty field means the skill's default.
- The short is the folder `ma/shorts/<slug>/`: a copy of the skill's example film (`references/source/`), which the
  program puts there when the build starts, with `PRODUCTION_BRIEF.md` and `SETS.md` as empty templates. The packages
  are already installed in `ma/node_modules`: never run `npm install`. In the research, script and voice turns write
  only SCRIPT.md, NOTES.md and `voice/`.
- Run the film's tools in its folder: `node tools/stills.mjs <prefix> <frames>`, `python tools/sheet.py <prefix>`,
  `node ../../tools/check.mjs` (below). Never use `npx`; Remotion is `node ../../node_modules/@remotion/cli/remotion-cli.js`.
- Research references with WebSearch and WebFetch (there is no browser window); log the URLs and the details you matched.
  A photo texture plate needs an image source this environment lacks: use the detailed procedural textures with bump
  (`tex2.ts`, `tex3.ts`, your own), as the skill allows, and say so in the brief.

## Research, script and voice text

- Nobody approves the topic check, the hook or the script: choose, and write the topic check with its sources, the three
  hooks, the beat sheet and the script in `SCRIPT.md`. The skill's section 5 voice direction goes into
  `voice/elevenlabs.txt` as "Voice text for ElevenLabs" above says (same words, 3 to 4 tags at the key beats).
- Pace by language. The skill's 200-230 words per minute are for English. Other languages say the same in fewer, longer
  words: Azerbaijani and Turkish 2.6-2.9 words/s, Russian 2.9-3.2. Word count = seconds x that rate.

## Voice

- By `YS_VOICE_MODE`: `api`: `python tools/elevenlabs_tts.py <folder>/voice/elevenlabs.txt <folder>/voice/raw.mp3`, then
  `ffmpeg -y -v error -i …/raw.mp3 -ac 1 -ar 44100 …/raw.wav`. Generate it once; retry only after an error. `manual`: when
  `SCRIPT.md`, `voice/script.txt` and `voice/elevenlabs.txt` are written, **stop and summarise**; the program saves the
  user's take as `voice/raw.wav` and tells you to continue.
- The skill's own transcriber is English only and its ElevenLabs adapter is not used. The studio's tools do that step in
  every language: `ys/tools/kelime_saat.py` (word times, the script's spelling), `ys/tools/bosluk_kes.py` (pauses, tempo),
  with the exact commands in the prompt. Result: `voice/voice.wav` and `voice/words.json`. Never re-voice to fix the length.

## Handoff, build, Build map

- **Handoff** (when the voice is done): end `NOTES.md` with `## Handoff`, enough for a fresh session to build from alone:
  the mechanism, the beats with their key words, the sets with time of day and visible light source, the cast (body plan,
  costume, colours, hero marker), the hook's first frame, the camera plan, the sound plan, and every decision that is not
  in `SCRIPT.md`. Then stop.
- **Build** (two fresh sessions, the prompt says which part). Names the program relies on:
  - `src/index.ts` → `src/Root.tsx`, composition id `Film`, 1080x1920, 30 fps, as long as `DURATION` in `src/cues.ts`;
    the input props `noCaptions`, `noAudio` and `audit` keep working as in the example.
  - `src/words.json`: the voice's word times. After any change of the voice run `node ../../tools/words.mjs`.
  - `tools/cam_check.ts` and `tools/overlap_check.ts`: rewritten for this film's sets; both print `CLEAN` when they are.
  - `node ../../tools/check.mjs`: the word times, cam_check, overlap_check and facecheck; `--audit [from to]` adds the
    picture audit of those frames. It must print `RESULT: PASS`. A contact kept on purpose goes into
    `audit_keep.json` as `[{"id","what","from","to","why"}]` and into the brief; never use it to hide clipping.
  - `RULES.md`: the user's later notes as numbered rules.
  - `public/mix.wav` (below).
  Delete the example's story files you do not use (lighthouse, seakit, costume kits), so no import or check of them stays.
  `## Build map` in `NOTES.md`: each file and what it holds, every set's coordinates and walkable strip, the light of each
  shot, the cast and where each is posed, the shot list (words → set, shot, move), the cue list, what is checked and what
  is still open. Name places by function, not line number. Keep it current after every later change.
- **Captions** in the job's language, with the skill's size and place. Check one still (`CAPTIONS=1 node tools/stills.mjs`)
  that shows the language's special letters (Azerbaijani ə ğ ş ı İ, Turkish ğ ş ı İ, Russian Cyrillic).
- **Time per command.** Keep each command under 9 minutes: audit and stills in frame ranges, shot by shot.

## Sound (skill section 10)

- `earshot` is installed: the studio's own synthesised bank (`python -m earshot.forge.bank` lists the sounds). Everything
  in it is free to use. It has no recorded sounds and no other earshot tools: check a sound by its level and spectrum.
- Rewrite `tools/mix.py` for this film (its score, effects and beds are the example's). In the film's folder run
  `node tools/dump_cues.mjs`, `node tools/camspeed.mjs`, then `python tools/mix.py .` → `public/mix.wav`.

## Checks, review and final

Do NOT render the whole video: that takes longer than one command may run. When the stills are reviewed, the checks pass
and the mix is done, stop. The program then runs `check.mjs --audit` over every frame, renders the film without captions
at half size, makes contact sheets and has a separate reviewer judge it against the skill. If anything fails you get the
list: fix it, run the checks again, redo the cues and the mix if the timing changed, and stop. Then the program renders
the final 1080x1920 video with captions and puts `public/mix.wav` under it.

<!-- part:siluet -->
# Style: siluet-stili

Stories in `si/stories/<slug>/`. Nothing of yumurta-stili or master-animated-shorts applies here (no `ys/`, no `ma/`, no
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
its style says (yumurta-stili: `ys/stories/<slug>/`, story.js, clash.mjs; master-animated-shorts: `ma/shorts/<slug>/`,
`src/`, check.mjs; siluet-stili: `si/stories/<slug>/`, story.js, 16:9, single-voice adaptation). What is added is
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
  master-animated-shorts: the version described in "Cartoon jobs" below). It is the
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

rick-clips-plan is written for egg-head videos. In the master-animated-shorts style:

- Take from it the topic test, the script with its beats and pace, the voice text with its tags, the scene table and
  `PUBLISH.md`. Its sections 4 (egg-head look) and 6 (yumurta mix) do not apply.
- The story follows the plan; the skill's hook rules, story types and honesty note are kept inside the plan's beats.
  Where they truly conflict, the plan wins for the story, the skill for everything that is built.
- `BRIEF.md` keeps the template's headings but fills them for the skill: character cards on its body plan (costume,
  colours, hero marker, default and signature face), sets with their visible light source, time of day and five layers,
  shots pinned to words with camera start → end, focus, face and prop, the hook's first frame, the turn, the closer, and
  the hero objects that need real references. `PRODUCTION_BRIEF.md` is written from it in the build.
- The brief's word pins are checked against `voice/words.json`.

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
- **master-animated-shorts.** The skill has no short mode of its own: use its Type C (Weird Recipe) beats scaled to about
  25 s, one mechanism, 6-9 shots of 2.3-3 s in at most two sets, the turn at 50-70 %. The example film (14 s, six shots)
  shows the density. Every look, light, motion, audit and sound rule applies unchanged.
<!-- part:short-siluet -->
- **siluet-stili.** The wordless part of the hook is at most 1.5 s.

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

<!-- part:landscape-cartoon -->

## Landscape 16:9 (master-animated-shorts)

The program puts this section in this file only for a landscape job: this film is **1920x1080 (16:9)**. Wherever this
file or the skill says 1080x1920 or 9:16, use this instead. The look, characters, light, acting, sound and every other
rule stay as they are.

- **The switch is made.** The program turned the copied film: `src/Root.tsx`, the canvas, the captions and the speed lines
  in `src/Video.tsx` are 1920x1080. Keep those sizes. Every still and check then renders 16:9.
- **Lens.** `f` in `src/cues.ts` is the vertical field of view, so the same camera shows the same height and about three
  times the width. For a close, deep picture take the lens down: 64-72 becomes about 42-50, and 96-102 in small spaces
  becomes about 65-72. Camera height and angles stay the skill's.
- **Framing.** Sizes count on the frame's HEIGHT. Put a face on the left or right third, looking into the free side; two
  characters can share a shot. The wider frame shows more of each set: build it wide enough that no shot sees past its
  edge, and give both sides something worth seeing.
- **Captions** stay 66 px, one word at a time, with the top of the word at y 870 (about 80 % down). Keep faces and
  important in-world text out of 79-88 % of the height.
- **Plan and publishing:** describe 16:9 pictures. This is a normal video, not a Short: no "#shorts".

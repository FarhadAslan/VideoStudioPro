---
name: "rick-clips-plan"
description: "Plan a Ricks Clips-style egg-head YouTube Short: topic, hook, script, voice tags, timed scene plan and the build brief for yumurta-stili, plus title, description and thumbnail."
---

# Ricks Clips-style Short: planning and prompt writing

This skill is the PLANNING half. The video itself is coded and rendered with the `yumurta-stili` skill (three.js + Canvas 2D + puppeteer). This skill produces everything that goes into it: the idea, script, voice text, scene plan and a build brief that yumurta-stili can execute directly.

Reply to the user in their language (usually Azerbaijani). The script language is whatever the video will be in; ask if unclear. Prompts for video tools and build briefs are always written in English.

## 0. What the reference channel is (measured)

- Ricks Clips (@RicksClips3000): about 240K subscribers. Every video is a vertical Short of 55-67 s.
- Biggest hits are everyday engineering and psychology mysteries told as a story:
  - why railroads look the way they do (33.8M)
  - roller-coaster loop shape (15M)
  - the crash-landing instinct (13-14M)
  - the pink prison cell (11-12M)
- History oddities perform too (WWI fake tree, WWII toilet submarine, samurai, a prisoner who tunnelled into a bank).
- Formula: one surprising TRUE story with a physical or social mechanism, told in under a minute, ending on the reveal.
- Uploads: near-daily in bursts, every 2 days in slower periods, with occasional 1-2 week gaps. Times are set for a US audience. From Baku (UTC+4) the usual windows are ~05:40-06:00, ~11:30-12:10 and ~14:00-16:30. Upload time matters far less than the hook.

## 1. Topic selection

A good topic passes all of these:
- **Paradox in one sentence.** The result sounds impossible or backwards ("They paid for dead cobras and got MORE cobras", "He cut down a tree and put a fake one in its place").
- **A mechanism.** There is a cause the viewer can understand in one everyday analogy, not just a fun fact.
- **True and checkable.** Check every fact before writing. When sources disagree on a number, don't state the number ("hundreds", not "275").
- **Visual.** It can be shown with egg-head characters, props and 1-3 sets. Avoid topics that need real people's faces, gore or news footage.
- **Not barred.** No real-person likeness, current politics, medical advice, or anything graphic. Fables (e.g. "everyone gets one chicken") are fine.

When asked for ideas, give 5. For each idea give: the paradox line, the mechanism in one line, why it can trend, and the key visual.

## 2. Script

### Length and pace

| Language | Pace that reads like the channel | Words for 60 s |
|---|---|---|
| English | 3.6-3.8 words/s | 200-230 |
| Azerbaijani / Turkish | 2.4-2.9 words/s (longer words) | 145-170 |

Target 55-65 s finished. When a draft runs long, cut sentences, never speed the voice past ×1.1 at generation (yumurta-stili's `bosluk_kes.py` can then trim pauses and apply up to ~×1.3 tempo).

### Beat structure, with times for a 60 s Short

| Beat | Time | What happens |
|---|---|---|
| 1. Paradox hook | 0.0-4 s | The result first, the cause hidden. One or two short sentences. The image is already doing something with the key object in frame 0. |
| 2. Setup | 4-15 s | Where and who. In English it often opens with "You see,"; that line can also be saved for the pivot. Short declarative sentences. |
| 3. The plan / first move | 15-25 s | The protagonist acts. Concrete physical detail ("every crack in the bark painted exactly the same"). |
| 4. Objection | ~20-30 s | Someone laughs or doubts, as a quoted line ("And what do you get out of that?"). |
| 5. Escalation | 25-45 s | 2-3 steps where things get stranger or the stakes rise. Each step is one image. |
| 6. Pivot | ~45-50 s | "You see," ("Bakın," in AZ) + the reveal of the mechanism, ideally through an everyday analogy. The music drops out for 0.5 s here. |
| 7. Payoff | last 5-10 s | One line that lands the irony. No call to action, no "subscribe", no moral lecture. |
| 8. Loop | last 1-2 s | The last sentence is cut so that it flows into the first sentence ("And ever since..." → "the rich keep getting richer"; "All because..." → "he cut down a tree..."). |

### Sentence style

- Present tense storytelling ("So one night, he crawls out...").
- Short sentences, deadpan. One idea per sentence.
- Concrete numbers only when verified ("20 rounds", "6 metres underground").
- Dry jokes by understatement ("Best dinner in three days. Also the last one.").
- No filler openings ("Did you know", "In this video").

## 3. Voice text (ElevenLabs v3)

Always give the voice text SEPARATELY from the scene plan, as one clean block ready to paste.

- **Tags that fit the channel's dry narrator:** `[matter-of-fact]` `[casual]` `[deadpan]` `[curious]` `[serious tone]` `[slightly amused]` `[mischievously]` `[sarcastic]` `[resigned]` `[excited]` `[whispers]` `[rushed]` `[pause]`.
- **Tag placement:** one tag at the start of a sentence, where the tone changes. Don't tag every sentence.
- **Pauses:** at most 3 `[pause]` per Short, before the key lines: the deadpan punchline, the pivot ("You see") and the loop line. Each one adds ~0.5-0.8 s; the channel's pace is flowing, not dramatic.
- **Settings:** model v3, Stability "Natural", Similarity ~0.75, Style 0.3-0.4, Speed 1.0-1.1.
- Tags stay in English even when the text is Azerbaijani.
- After generating: measure the length. If it is over 68 s, cut sentences (name which ones to cut, least important first).

## 4. Visual style (summary; yumurta-stili's STIL_KITABI.md is the measured source)

- **Characters:**
  - Flat-white egg-shaped heads, wider than tall, not an ellipse.
  - Plum outline, about three times heavier underneath.
  - Eyes are the lower half of a dark disc under a lid line, 0.28 head-widths apart, with brows.
  - Tiny mouth, deadpan.
  - Pill bodies, stick legs, mitten hands.
  - Heads stay pure white. Only a pale lavender crescent shades them.
- **Identity by costume only:** hats, helmets, monocle, mustache, freckles, barrel, uniform. Keep every outfit identical across shots.
- **World:** saturated, chunky, toy-like 3D diorama with thin ink lines. Big walls carry a pattern.
- **Light:**
  - ONE visible key light per set (sun, moon, lamp, fire, window beam), warm against a cool fill.
  - Real cast shadows. Shadows are blue or violet, never brown. No pure black.
  - Lamps bloom; heads never do.
  - Night = navy/violet ambient + warm pools of light. Day = blue sky with white clouds + warm sun.
- **Camera:**
  - Never still: holds creep in ~0.25%/frame and truck sideways.
  - Scenes are joined by whip-pans or whip-zooms with motion blur.
  - At most 1-2 hard cuts per Short.
  - About a third of medium shots are framed past a blurred foreground object.
- **Characters act, then freeze:** no idle bobbing. They blink every 0.9-2.4 s. Expressions change with the beat. An action lands 2 frames before its word.

## 5. Scene plan

### Rhythm

- A new picture every 2-4 s: a cut, a whip or a clear change of camera move.
- That gives 14-20 scenes for 60 s.
- Hook: 3-4 pictures in the first 5 s, one per phrase of the first sentence. A single long shot of a standing character is not a hook.
- Sets: 3-6 per Short. Reuse sets with new camera angles rather than building many.
- Reveal: use an x-ray / cutaway / cross-section shot (the bark turns transparent, the ground cuts open, a chalkboard diagram).

### Scene table format (always use this)

| # | Time | Voice line (exact words) | Picture | Set | Camera | Key light | Caption word | SFX |
|---|---|---|---|---|---|---|---|---|

- **Time** is pinned to words, not guessed: "starts on 'crawl'". In code this becomes `W('crawl')`.
- **Picture** says what each character DOES with which object, plus their expression.
- **Camera** is one of: glide / push-in / truck / orbit / crane / whip-in / whip-pan / cut. Add the framing (close-up, medium, wide, aerial, POV).
- **Caption word:** the one word shown at that moment, the most meaningful word of the phrase.

### Captions

- One word at a time (two only for tiny words), lowercase as spoken.
- White heavy rounded font (Segoe UI Black / Montserrat Black; must have ə ğ ş for AZ), thick dark outline, soft shadow, pop-in 110%→100% over 4 frames.
- Placed at 70% of frame height. Faces sit at 35-60% height and are never covered.

### Loop rules

- The last frame matches the first frame's framing, set and light.
- No fade, no black frame, no end card.
- Music does not fade out; it cuts.
- The last voice line flows grammatically into the first.

## 6. Sound

- **Levels:**
  - Voice is the anchor.
  - Music ~17 dB under the voice (~-22 dB), ducked another 45% while the voice is active.
  - SFX ~11 dB under the voice.
  - Final loudnorm to -14 LUFS, TP -2.3.
- **Music:** quiet, curious (pizzicato, marimba, low-fi piano). It drops out for 0.5 s on the pivot word.
- **SFX:** one per visual event, pinned to words. Types yumurta-stili's `mix.py` knows: whoosh, rise, lock, shutters, wind, cut, simmer, boom, scrape, stir, pen, shimmer, lamps. Name anything else plainly (saw, coin shower, chalk scratch...).

## 7. Deliverables, in this order

1. **Topic card:** the paradox, the mechanism, facts with sources (links).
2. **Script:** plain text, with the beat labels shown separately.
3. **Voice text:** the tagged ElevenLabs block, settings, expected length, what to cut if long.
4. **Scene table** (format above).
5. **Build brief for yumurta-stili** (template below). This is the "prompt" when the user codes the video with Claude.
6. **Optional prompt for AI video tools** (Kling, Veo, Runway): ONE single English block containing the style, characters, every scene with its time and voice line, loop rules, captions, audio and a negative prompt. Give it only when asked, and always as one block, not split up.
7. **Title, description, thumbnail** (section 8).

### Build brief template (for yumurta-stili)

```
STORY: <name>  LANGUAGE: <en/az>  TARGET: <s>
VOICE: voice/voice.wav from the tagged text; run kelime_saat.py with <language>.
CAST (LOOK): <id>: hat, cloth, extras (mustache, monocle, freckles, barrel...), height
SETS (x = 0, 200, 300...): <set>: what is in it, key light (source, colour), fill colour, time of day
SHOTS: # | starts on W('word') | set | camera key {pos, look, fov, move, creep} | action per character (expr, arms, props) | caption | cue type
HOOK: frames 0-5 s = <3-4 pictures>
PIVOT: W('<You see/Bakın>') → music drop, reveal shot
LOOP: last frame = first frame framing; last line → first line
NEW ENGINE PARTS NEEDED: <hats/props/textures the engine lacks>
CHECK: stills per beat first (--stills --scale=0.5), then the draft, then the final
```

## 8. Title, description, thumbnail

- **Title:** 3 options, each under 60 characters, the paradox in plain words ("Everyone Got 1 Chicken. Only One Got Rich."). One option may carry an emoji. No clickbait the video does not pay off.
- **Description:**
  - 2-3 short lines that restate the paradox and tease the mechanism without giving away the reveal.
  - One line of context or a source if it is history.
  - Then 6-10 hashtags, starting with `#shorts`.
  - Never name the reference channel.
- **Thumbnail (1080×1920), rendered in the same engine, not drawn in another style:**
  - **Top:** two lines of heavy text. A white setup line plus a big accent line in gold `#F2B930` or red `#B42318`, both with thick dark outlines.
  - **Bottom:** a dark strip carrying the twist ("...AND GOT MORE", "...ONLY ONE GOT RICH") with one accent word.
  - **Middle:** the 1-3 key characters with clear contrasting expressions, plus the key object (cobra, tree, chicken).
  - Text never covers faces. Text and title tell the same paradox.

## 9. Final checklist before handing over

- [ ] The first sentence is a paradox and is on screen with an action at 0.0 s.
- [ ] Word count fits the target pace; the expected length is stated.
- [ ] There is an objection line, 2-3 escalation steps and the "You see"/"Bakın" pivot before the reveal.
- [ ] The voice text is a separate block with at most 3 `[pause]` tags.
- [ ] Every scene is pinned to a word and lasts 2-4 s, with 3-4 pictures in the first 5 s.
- [ ] Every set has one visible key light; warm and cool share each frame.
- [ ] The loop works in picture, voice and music.
- [ ] Facts are checked and sources listed.
- [ ] There is no CTA, no end card, and no reference-channel name anywhere.
## Short mode (20-30 s)

When the job asks for a 20-30 s video, the length rules above do not apply; everything else does. Aim for 25-28 s,
never past 30 s (35 s is the absolute limit). Beats: paradox hook 0-3 s, setup 3-8 s, the move and 1-2 escalation
steps 8-19 s, pivot ("You see" / "Bakın") 19-23 s, payoff 23-26 s, the loop line in the last 1-2 s; the objection is
one short quoted line or left out. 6-9 scenes, one or two sets, at most two or three characters. Word count = seconds x
the pace for the language (Azerbaijani / Turkish ~2.7 words/s, English ~3.6, Russian ~3.0), times 0.9 for pauses. The
video ends at most 0.6 s after the last word.

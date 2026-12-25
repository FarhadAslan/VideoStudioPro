---
name: ag-lovhe
description: Create original hand-drawn whiteboard explainers in Video Studio Pro when the selected style is Ağ lövhə. Claude Code authors the story and timed ink strokes locally for either 9:16 or 16:9.
---

# Ağ lövhə

Use the user's language and approved brief. Work only in the specified wb/stories/<slug> folder. Read format.json. Use Claude Code and the installed local drawing API. Never fetch media, call image, voice or video services, or install packages. The host handles preview, audio, user approval and export.

## Story
Start drawing immediately. Show the central question or object, then build the explanation one meaningful mark at a time. Use clear cause and effect, consistent symbols, readable diagrams, arrows with unmistakable directions, and a final hold of at least half a second. Present examples before abstractions. If a recording exists, match the beat order and timing in voice/script.txt and any supplied timings. Without a narrator use concise labels so the picture makes sense alone. Preserve explicit instructions and approved wording. For a script-only request write SCRIPT.md and voice/script.txt, then stop. Otherwise deliver timed SCRIPT.md and story.js.

## Composition and motion
- Warm white board, rounded dark marker outlines with restrained blue, gold or green accents. Make drawings original, slightly irregular and simple. Avoid photographs, emoji, a grid of slides, gradients on the board, long paragraphs or random decorations.
- Draw outlines before fills. Let the hand travel continuously from point to point. Group nearby strokes and short labels. Only one active pen. Use the hand for the main action. For secondary motion, such as flowing water or blinking eyes, set hand=false. Use a small pause before a new idea. Hold the completed diagram long enough to read. For longer videos use a deliberate pan or wipe to a fresh board between sections.
- Compose natively at 1080×1920 or 1920×1080. In portrait stack linked drawings and route arrows vertically. In landscape spread drawings across the width. Keep essential text inside x=8–92% and y=9–86%. Reserve room below and right for the moving hand. Avoid labels under the nib, hidden endpoints, accidental collisions and tiny type. Use 46–68 px labels, larger headings. Check Azerbaijani letters. Use short synchronized tones sparingly unless silence requested.

## Code contract
Plain browser JS, no imports. Every frame is drawn independently at 30 fps. All timings are absolute seconds, all coordinates are full-size pixels. Define window.draw. Do not use timers, randomness, DOM interaction or frame history. Use the built-in marker animation. Example syntax:

```js
window.notes = [[.1,392,.28,.06],[1.2,523,.35,.05]];
window.draw = (g,t,W,H,D,V) => {
 const {stroke,strokes,text,finish}=B.board(g,t,W,H);
 V.group(g,W/2,H/2,1,0,()=>{
   stroke('M-145 0 Q0 -90 145 0',0,.7,B.blue,9);
   stroke('M110 -49 L145 0 L88 4',.7,.92,B.blue,9);
   text('Hərəkət',0,90,60,440,.96,1.66,B.ink);
 });
 finish();
};
```

- B.board(g,t,W,H) clears the board once per frame. Call finish() once after all drawing to paint the moving marker. Never draw a second hand.
- stroke(svgD,start,end,color=B.ink,width=8,fill=null,hand=true). One continuous SVG path per call. End must exceed start. Split multiple move commands into strokes([svgD,...],start,end,color,width,hand) for proportional sequencing. Use closed contours for fills. Use B.ink, B.blue, B.red, B.green, B.gold or CSS colors.
- text(str,centerX,centerY,size,maxWidth,start,end,color,hand=true) reveals fitted handwritten text. Use one line per call. V.group(g,x,y,scale,rotationRadians,callback) transforms both ink and nib. V.ease(x) clamps to 0..1.
- window.notes is an array of [time,hz,duration,gain] with 20–12000 Hz, 0–8 s positive duration, gain 0–.22. Use [] for silence.
- Refer to wb/example.js only when needed. Do not reuse its subject unless requested.

## Review
Inspect all supplied frames against SCRIPT.md and the brief. Check reading order, correct spelling and facts, arrow direction, nib tracking, clear spacing and completed diagrams. Partially revealed lines and temporary hand overlap during drawing are expected. Preserve intact strokes and timing. Fix actual defects only and follow the host's response format.

---
name: rengli-vektor
description: Author original colorful vector films for Video Studio Pro vector jobs with Claude Code and a local Canvas renderer in portrait or landscape. Use only for the Rəngli vektor style.
---

# Rəngli vektor
Use the supplied topic, language, timing and mode. Only Claude Code authors the script and artwork. No remote media, generated images, external APIs, downloaded fonts, packages or generative services. Use the local drawing primitives in ve/vector.js. Work only in the assigned ve/stories/<slug> folder. Read format.json first. The host owns that file, review sheets, audio mixing and final rendering.

## Story and look
- Start with the subject in action. Show a clear chain of causes, then resolve the initial visual question. Use one strong shape to bridge adjacent scenes, for example a circle passing from a window to a planet. Adapt timing to the prompt. Avoid repeated layouts and slideshow motion.
- Build original silhouettes from layered curves, ellipses and rounded polygons. Use a dark indigo or cool shadow base, a dominant saturated hue, a warm accent and a pale highlight. Use restrained gradient ramps, reflected edges and contact shadows. Keep background contrast below the active subject. Use clean vector paths, no emoji, stock art, borrowed characters or traced designs.
- Stage near, middle and distant planes with separate parallax. Animate poses, anticipation, action, settle and secondary motion separately. Give eyes a gaze target, blinks and distinct reactions. Keep limbs connected. Maintain consistent scale, costume and direction between cuts. Use controlled pushes, holds and reveals. Show information visually before adding short readable labels.
- Landscape 1920×1080: distribute action across thirds, leave lead room, use side-by-side comparisons. Portrait 1080×1920: stack stages in depth, move labels above or below the action, follow the subject and recompose wide groups. Never crop a landscape master. Keep essential text inside x=8–92%, y=10–84%, clear of faces. Use Segoe UI with Azerbaijani glyphs. Fit labels with V.label. Check at phone size.
- Effects-only jobs must be understandable without a narrator. Use timed on-screen phrases when needed. With a recording follow the approved script in sequence, respect its actual duration and any supplied timings. Do not generate speech. For punctuating motion add short pitched notes or an original soft motif. Respect silence when requested.

## Files and local API
For a script-only request write SCRIPT.md plus voice/script.txt in plain UTF-8. Stop there. For build or revision, write SCRIPT.md with timed beats and story.js. Preserve approved words and the supplied creative constraints. No modules or imports. Example syntax:

```js
window.notes = [[0,392,.35,.07],[.14,523,.36,.05]]; // seconds, Hz, length <=8 s, gain <=.22
window.draw = (g,t,W,H,D,V) => {
  // g is CanvasRenderingContext2D. t and D are seconds. Draw the entire frame.
  g.fillStyle = '#1b1954';
  g.fillRect(0,0,W,H);
  V.circle(g,W*.5,H*(.65-.25*V.ease(t/2)),104,'#ffbd48');
};
```
30 fps. Each frame must be deterministic, independent of order. No Date, random, network or animation loops. Use finite nonnegative radii and balanced save/restore. V.ease(x) clamps to 0..1. V.group(g,x,y,scale,rotationRadians,callback), V.circle(g,x,y,r,fill), V.oval(g,x,y,rx,ry,fill), V.path(g,svgPath,fillOrNull,stroke,width), V.gradient(g,x0,y0,x1,y1,...colors), V.label(g,text,centerX,centerY,fontSize,maxWidth,color). For a complex example consult ve/example.js only when needed. Its subject and timing are illustrative.

## Check
The app compiles previews and handles export. In review inspect every provided sheet in order, check continuity, unintended occlusion, spelling, edge clearance and story progression against the prompt and SCRIPT.md. Change only verified defects in story.js. Never start another generation tool or edit shared files.

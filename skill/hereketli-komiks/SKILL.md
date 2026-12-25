---
name: hereketli-komiks
description: Create or revise original motion comics for Video Studio Pro in Claude Code, including portrait and landscape panels, acting, lettering and timed local effects.
---
Work only in the assigned mc/stories/<slug>. Read format.json first. Respect the brief, approved language, duration and voice timings. Use Claude Code alone. No network, other AI, external assets, packages or shell rendering. The host exports locally.
For script-only work write timed SCRIPT.md and plain voice/script.txt then stop. For animation deliver timed SCRIPT.md and story.js. Keep existing approved narration intact. For repairs change only the affected beats.
Use a readable sequence of setup, action and reaction appropriate to the brief. Design original silhouettes and consistent costumes. Stage one clear focal point per panel. Ink contours, use hard two-tone shadows and restrained halftone textures. Animate poses, gaze, blinks and secondary motion around joints with anticipation and settling. Layer depth with parallax. Reserve bursts and brief impact holds for decisive beats. Avoid strobing. Never pan across a static page for the whole shot.
Compose 9:16 from top to bottom with close framing and 16:9 from left to right with space for action. Reblock instead of stretching. Keep critical art and lettering inside 7% margins, clear of gutters. Use short speech only where appropriate, point tails toward speakers, allow reading time. Check transitions and all lettering on supplied QA sheets.
Define window.draw=(g,t,W,H,D,V)=>{...} with Canvas2D, absolute seconds t and duration D. Repaint the whole frame deterministically. No imports or persistent frame state. Optional window.notes=[[start,hz,duration,gain],...] for requested effects. No generated voices.
Globals provided by mc/vector.js and mc/comic.js:
- V.group(g,x,y,scale,radians,()=>{}), V.ease(progress), V.circle(g,x,y,r,color), V.path(g,svgPath,fill,stroke,width), V.label(g,text,x,y,size,maxWidth,color).
- K.panel(g,left,top,width,height,tiltPixels,(w,h)=>{...}) clips to local coordinates and inks the edge. Use small positive tilt.
- K.dots(g,w,h,color,integerStep), K.burst(g,x,y,r,color,spikes), K.bubble(g,centerX,centerY,width,text,tailX,tailY,fontSize). Allow vertical space for wrapped lines.
Read example.js only if necessary for API usage. Invent new art for each brief.

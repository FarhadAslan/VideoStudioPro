---
name: low-poly-dunya
description: Author original low-poly 3D animations for Video Studio Pro in 9:16 and 16:9 using Claude Code, local three.js and the Low Poly 3D dünya renderer. Use only when this style is selected.
---

# Low Poly 3D dünya

Read format.json in the assigned lp/stories/<slug> folder. Claude Code is the only authoring agent. Use local geometry and the installed engine only. No AI media tools, downloaded images, external models, APIs, web requests, packages or other agents. The host owns format.json, frame sampling, review, voice mix and export. Write files only in this job folder.

## Deliverables
For a script-only request write SCRIPT.md with timed actions and voice/script.txt in the selected language, then stop. Otherwise write the timed SCRIPT.md and plain browser story.js. Follow the approved brief, selected language and explicit timing. For a supplied recording use voice/script.txt in order, match available timestamps and actual duration. Never generate speech. Without narration make actions legible through staging, expression, reveals and sound cues. Follow the chosen story mode. Keep edits local to the requested action or observed defect.

## Art and direction
- Model the scene from actual 3D meshes. Use distinct silhouettes, faceted matte surfaces, bevels through simple profile changes, broad color planes and a restrained contrasting accent. Give objects purpose and scale. Keep foreground, action and distant silhouettes at different depths. Avoid a flat illustrated backdrop, stock assets or a camera moving around a static set.
- Establish the subject in motion immediately, show cause and effect, resolve the action and leave a readable end pose. Stage wider establishing views, medium actions and close reactions when the story benefits. Keep subject direction consistent through cuts. Use smooth camera arcs with gentle starts, a clear target and a stable horizon. Deliberate holds help important actions read.
- Build articulated subjects from related groups. Place pivots at shoulders, elbows, hips and knees, preserve proportions and move limbs on arcs. Plant feet during contact, synchronize stride with distance, use eye direction, blinks, brows and subtle head turns. Give moving objects believable weight, anticipation, acceleration, drag, follow-through and rest. Check intersections, occlusion, scale and contact shadows.
- Use the host sun and soft hemisphere light. Tune light position and color to the story, avoid blown highlights and muddy shadows. Use depth fog for distant layers. Keep important shadow casters in the light frustum. Distinguish time and mood through lighting. Reuse geometry, groups and materials. Use T.InstancedMesh for large repeated sets. Avoid per-frame construction and heavy post effects.
- Native landscape 1920×1080: balance thirds, lead room and lateral motion. Portrait 1080×1920: layer action in depth, reblock groups, adjust the dolly distance and vertical FOV, then follow the subject. Never crop or stretch a wide image. At distance d visible height is 2*d*tan(fov*pi/360), width is height*W/H. Check near and far extremes of motion. Keep key silhouettes within the central 86% unless intentionally entering or exiting. Place essential labels x=8–92%, y=10–84%, clear of faces. Use short, measured text with Segoe UI for Azerbaijani.

## Host contract
No imports or animation loop. The host loads poly.js and three.js r170, then story.js. Build once. Return a function that poses objects and the camera at absolute t seconds. The renderer samples at 30 fps, including out of order. No wall clock, state accumulation or nondeterministic randomness. Example of the interface only:

```js
window.notes = [[0,392,.32,.07],[.18,523,.42,.05]];
window.build = ({scene,group,box,tube,view,portrait,D}) => {
  const root=group(scene,0,0,0);
  box(root,0x46877c,0,-.2,0,8,.4,5);
  const top=tube(root,0xf7a43a,0,.8,0,.32,1,1.6,6);
  return t=>{
    top.rotation.y=t*1.4;
    view(3*Math.cos(t/D),4,portrait?13:9,0,.7,0,portrait?52:36);
  };
};
```

All helpers are fields of the single object passed to build.
- T is THREE. scene, camera, sun, hemi, W, H, D (seconds), portrait. Y is up. view(x,y,z,tx,ty,tz,verticalFovDegrees) sets camera and target. No renderer calls in story.js.
- group(parent,x,y,z). mesh(parent,geometry,color,x,y,z). box(parent,color,x,y,z,width,height,depth). tube(parent,color,x,y,z,topRadius,bottomRadius,height,segments=8). rock(parent,color,x,y,z,rx,ry,rz). face(parent,color,[x,y,z],[x,y,z],[x,y,z]). All add to parent and return the object. color accepts a hex number or material for mesh, box, tube and rock. mat(color) returns a shared material, clone before changing one object. ease(x) clamps to 0..1. Use const rand=rng(123) at setup.
- Optional window.overlay=(g,t,api)=>{} for requested titles or concise labels on the full-size Canvas after rendering. Use only for text or annotations. Use actual 3D surfaces for the action.
- window.notes is an array of [time,hz,duration,gain], 20–12000 Hz, positive duration up to 8s and gain 0–.22. Add restrained synchronized cues or original music when appropriate. Set [] for silence.
- Consult lp/example.js for a complex example only when necessary. Do not copy its topic, palette or timing into unrelated jobs.

## Review
Compare every provided tile to the brief, time plan and prior tile. Check clipping, continuity, face and prop visibility, geometry intersections, ground contact, camera jumps, shadow artifacts, spelling and scene readability. Preserve deliberate entries and cuts. Follow the host response format. Repair actual defects only. Keep 30 fps, antialiasing, native size, lighting and full frame sampling.

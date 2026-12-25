# KIT_API — map of the cartoon-shorts-kit code (written by the program, read-only)

Read this ONCE in a build or fix session instead of opening kit source. The signatures below are copied from the
source and are exact: do not grep the kit to confirm them. It lists every exported module of `cs/kit/`
and `cs/checkers/`, the signatures and how the example uses them. The skill (SKILL.md + references) stays the authority
for HOW things must look; this file only says WHERE things are and HOW to call them. Open kit source only for a detail
this file does not answer, with one `grep -n` and one range. Never change `cs/kit/` or `cs/checkers/`.

Imports from a short (`cs/shorts/<slug>/`, the same depth as the example): `../../kit/...`, `../../checkers/...`.
Units: world in metres (y up); characters in D = head width (1 D = `D_SCALE` m, the example uses 0.5).
Everything that moves is a PURE function of the frame F (30 fps): same F in → same pose/camera out.

## The example's file layout (copy it, then replace the theme) — `cs/examples/pirate_ship/`
| file | lines | holds |
|---|---|---|
| `index.ts` | 5 | `registerRoot(Root)` |
| `Root.tsx` | 16 | `<Composition>`s (the program needs `Short` and `ShortNoCaptions`, 1080x1920 — or 1920x1080 for a landscape job, see CLAUDE.md —, 30 fps, voice length) |
| `layout.ts` | 53 | WHERE and WHEN as plain numbers + pure functions, no three.js: `FPS, FRAMES, WIDTH, HEIGHT, D_SCALE, m2D`, marks, word timings (`CAPTAIN_WORDS` …), the camera `shipCam(F) → {pos, target, fov, roll}` |
| `cast.ts` | 35 | `CastMember { id, style: Style3, face: Face }` — data only |
| `acting.ts` | 84 | `xxxPose(F) → Pose3` per character, `POSES = [{pose, style}]`, `HAND_R`, walk ends |
| `world.ts` | 70 | `mountWorld(scene, gl)` → `{ load(), float(F), update(F, cam, {a}), siteLight(group, e), chars, ship }`; `chars` = group at the deck scaled to `D_SCALE` |
| `lights.ts` | 111 | presets per hour (`afternoon/night/dawn`): `mountLights(scene, gl)`, `L.load(urls)`, `L.blend(a, b, k)` → `e.character = { key: {dir,color,strength}, shadow, shadowStrength, shadowLength, lamps }` |
| `props.ts` | 60 | small world props (`mt(color, shine)`, `COL` palette, lantern, flag drawing) |
| `ship.ts` | 137 | the set: parametric hull with `Builder`, `Ropes`, `cloth` |
| `PirateShip.tsx` | 77 | THE SHOT (frame order below) + word-by-word `Captions` |
| `checks.ts` | 59 | camera + contact checks on every frame, no render; exit 1 on FAIL |
| `flaw_meta.json` | 3 | `{"planned": [[64,72],[225,229]]}` (also `"shots": [{"a": f}]`, `"xfade": [[a,b]]`) |

Frame order inside the shot component (`PirateShip.tsx` `Inner`), keep it:
1. `W.float(F)` (moving set) → 2. place the camera (`cam.position/up/lookAt`, `fov`, `near 0.05`, `far 2500`,
`updateProjectionMatrix`, `updateMatrixWorld`) → 3. `const e = W.update(F, cam, {a: hour})` (light, sky, sea, cloth)
→ 4. characters: camera and key-light direction expressed in the characters' group space, `env: Env = { cam, light,
shadow, shadowStrength, shadowLength }`; in `useLayoutEffect`: `buildCharacter(pose(F), style, env)` for each, add to
`W.chars`, `W.siteLight(W.chars, e)`, `invalidate()`; cleanup removes them and calls `disposeCharacter`.
Loading: `const [h] = useState(() => delayRender("…"))`; after `await W.load()`: `advance(now)`, then
`continueRender(h)` in the next animation frame. Canvas: `<ThreeCanvas width height shadows gl={{antialias:true}}>`.
Captions component: words `{t, f0, f1}` from `voice/words.json` (seconds × 30), current word highlighted.

## kit/character — the card characters
**skeleton.ts** — `V3`, `Foot { p: V3 /*ankle*/, heading /*rad, 0=+z*/, toe? }`
- `Pose3 { hips: V3 /*bottom of the bean*/, turn /*rad, 0 faces +z*/, lean?: [x,z], bend?: [x,z], head?: { turn, tilt, dx, dy, faceY, hatY, hatTilt, swing }, footR, footL: Foot, handR, handL: V3, coat?: -1..1, hook?: rad, rubber?: { R?: V3[], L?: V3[], fist?, r? }, elbowPoleR/L?, kneePoleR/L?: V3, face: Face }`
- `Face { eyes: "moon"|"line"|"chevron"|"O"|"arc"|"blank"|"ring"|"big", lid?, blink? 0..1, mouth: "smirk"|"line"|"wavy"|"teeth"|"o"|"laugh"|"smile"|"talk", mouthScale?, mouthTilt?, mouthX?, mouthOpen?, brows?: {ang, height}|null, eyesY?, talk?: MouthShape, patch?, markEye?, locks?: color, cigar?, look?: [x,y] (for "big" eyes) }`
- `DIM` (in D): `spineLen 1.28, chin 1.08, headR 0.5, headH 0.93, thigh 0.65, shin 0.65, upperArm 0.66, forearm 0.46, hand 0.08, foot 0.22, stroke 0.031` … (bean 0.73 D wide at the seat).
- `solvePose(pose, toCam: Vector3) → Joints` (two-bone IK; checks use it to get real hand/foot/head positions).
  `Joints` (all `THREE.Vector3`, in D, in the characters' group space): `chin, head, headAxis, front, right,
  shoulderR/L, elbowR/L, handR/L, hipR/L, kneeR/L, ankleR/L, toeR/L`, plus `spine(t 0..1) → { p, tan }`
  (how the example's checks.ts uses them: `examples/pirate_ship/checks.ts`, 59 lines).
  `ik2(root, target, l1, l2, pole)`, `local(hips, turn, right, up, front) → V3` (a point in the character's own frame).

**build.ts** — `buildCharacter(pose: Pose3, style: Style3, env: Env) → THREE.Group` (rebuilt every frame), `disposeCharacter(g)`, `gripOf(joints, hanging, width)`
- `Style3 { stripeA, stripeB, bandana, dots, skin, skinShade: [r,g,b], width?, clothes?: Layer[], hat?: Hat|null, hair?: Hair, mark?: Mark, seed?, hangings?: Hanging[], furCollar?, hook?, hairs?: n, coatTail?, earring?, size?, ponytail? }` (missing hat = polka-dot bandana; `null` = no hat; missing clothes = striped shirt)
- `Env { cam: V3, light: V3, ground?, shadow?, shadowStrength?, shadowLength? (>1 = low evening light), site?: SiteLight }` — cam and light in the characters' group space.
- Samples: `RED_PIRATE`, `BLUE_PIRATE`.

**paint.ts** — `Layer` (clothes on the torso; s = height in D from the hem, ang 0 = front):
`{t:"plain",color} | {t:"stripes",a,b} | {t:"band",s0,s1,color} | {t:"open",s0,s1,a0,a1,inner} | {t:"panel",s0,s1,a,color} | {t:"tail",ang,s0,s1,width,color} | {t:"buttons",ang,s0,s1,n,r,color} | {t:"ribs",s0,s1,n,color}`
- `Mark = {t:"scar"|"slash"|"patch"|"noEye"|"slashV", side: ±1} | {t:"mustache"} | {t:"stitched"}` (at most one).
- `SiteLight { color?, ambient?, lamps?: Lamp[], grate?: Grate, spot?: Spot }`, `Lamp { pos, color, strength, reach }`; `applySiteLight(obj, site)`.
- `paintMat({ light, color?, map?, shade?, bright?, rim?, sheen?, paint? })`, `inkMat(color = INK)`, `INK "#321D26"`, `HAND_INK`, textures `stripesTex`, `bandanaTex`, `clothesTex(layers, len)`, `faceTex(face, dx, dy, comp, skin, mark?)`.

**hats.ts** — `Hat = {t:"straw",color,band} | {t:"tricorn",color,trim}`; `Hair { color, theta /*rad from crown, front edge*/, amp?, spikes?, tufts?, vol?, fall?: {phi,width,length} }`; `makeHat`, `makeHair`.
**motion.ts** (all pure) — `clamp, smooth, ramp(f, a, b), mix, mix3`; `STEP_F = 10.6` frames per step;
- `stepWalk({ f0, origin: [x,z], heading, L /*stride D*/, width, steps, height, drop, splay?, close? }, f) → { hips, footR, footL, env, phi, forwardR }` — n steps, planted feet; `walk(WalkPlan, f)` is the 3-step version, `stations(origin, heading, L, width)` makes its stations.
- `blinkAt(f, [frames]) → blink 0..1` (4 f); `faceChange(a, b, q 0..1) → Face` (~10 f, eyes inside a blink, then mouth).
- `talk(f, words: {t, f0, f1}[]) → { shape, mouth: MouthShape, talking }` → use `face: { ...face, mouth: "talk", talk: r.mouth }`; `MOUTHS`.
**props3.ts** (hand props, painted like characters, base/grip at origin): `barrel(r, h, light)`, `mug`, `sword(sheath, grip, light)`, `pan`, `spyglass`, `spoon`, `hook(light, color)`, `goldRing`.
**loose_eyes.ts** — `makeLooseEyes({ open, size?, pupil?, … })` (eyes floating off the head, gag). **debug.ts** — `addSkeletonOverlay(g)`, `setSkeletonDebug(on)`.
**Character3.tsx** — r3f wrappers: `Character3 {pose, style, env}`, `SceneNode`, `Background`, `Camera3 {cam}`, `cameraByPixel({ fov, pitch, azimuth?, point, pix: [x,y], dpx /*px per D*/ }) → Cam3` (puts a world point on a given pixel at a given head size).

## kit — the world
**light.ts**
- `palette(white, steel, accent) → Palette` (one accent per video; sky/horizon/shadow derived).
- `mountLight(scene, gl, P, { sun?: [x,y,z], strength? 3.1, fill?, map? 4096, warm? "#ffd9a8", soft?, skyCol?, groundCol? }) → Light { sun, sky, sunDir, fit(cam, far?, ceiling?) /*every frame*/, follow, move(dir) /*before fit*/ }`
- `paintedSky(scene, P, sunDir, {halo?})`, `fog(scene, P, near = 14, far = 160)`, `contactShadow(parent, x, y, z, rx, rz, k = 0.55, P?)`, `worldMat(color, { shine? 0..1, map?, emissive?, e? })` (world material, no ink).
- HDRI: `Preset { hdr, light: {sun, strength, fill, warm, soft}, env, bg, blur, fog: [near,far], fogColor, shadow, satur }`; `await setSky(scene, gl, staticFile(pre.hdr), L.sunDir, pre)` (in delayRender); `await skyBlend(scene, gl, urls, {envCap?, envFrom?}) → { set(sideA, sideB, k) }` for a light change inside a set (`SkySide { url, sunDir, bg, tint? }`). Presets with their numbers: `examples/pirate_ship/lights.ts` and `references/look_and_light.md`.
**builder.ts** — `new Builder()` merges pieces into one mesh per material: `.box(w, h, d, mat, x, y, z, r = 0.02, rot)`, `.cyl(r, h, mat, x, y, z, rot, n = 16, rTop?)` (along Y; rot `[0,0,PI/2]` = X axis), `.ball(r, mat, x, y, z, scale)`, `.put(geometry, mat, pos, rot, scale)`, `.at(pos, rot, scale, () => { …sub-assembly… })`, `.done(shadow = true) → Group`.
**materials.ts** — `roundedBox(w, h, d, r)`, `texBase(staticFile("tex/"))`, `pbrSet(name, "1k") → {col, nor, rough, lum}` (files `<name>_{col,nor,rough}_1k.jpg` in `public/tex/`), `await texturesReady()`.
**painted_wood.ts** — `paintedWood({ base, width?, len?, metres?, grain?, variation?, seam?, edge?, nails?, knots?, vertical?, box?, rough?, relief?, seed? })`, `paintedMetal(color = "#6b7686", {rough?, metal?})`, `flatPaint(color, rough)`, `paintedStone({ base, metres?, cracks?, seed?, px?, rough? })`.
**ink.ts** — `inkOutline(root, { width? 0.014 m, min? 1.4 px, max? 5 px, filter? })` once after building (later additions are not inked; `userData.noInk` skips); `INK.color.set(...)` per time of day.
**rope.ts** — `new Ropes()`: `.rope(a, b, {sag?, r?})`, `.coil(c, R, n, r)`, `.ratlines(...)`, `.mesh(ropeMat(color))`; `catenary(a, b, sag, n)`; `ropeTime.value = t`.
**cloth.ts** — `cloth({ corners: [x,y][], drawing?: sailDrawing({...}), belly?, wind?, boltRope?, cutout?, droop? }) → mesh with .update(t, sun, sunCol, cam)`.
**sea.ts** — `new Sea(parent, WAVES?, {radius?})`; every frame `sea.update(t, cam, { sun, sunCol, ...SeaColors })`; `sea.height(x, z, t)` (float things on it), `floatHull(x, z, ry, L, B, t)`, `sea.foam = [{a, b, r, k}]`, `sea.wakes`, `sea.drift`.

## checkers (measure, never change anything; run without rendering)
**camera_check.ts** — `checkCamera({ frames, height? 1920, shot: F => ({ pos, target, fov, roll? }), cuts?: [F], sweeps?: [{f0, f1}], limits?: Partial<CameraLimits> }) → { lines, pass }`.
Defaults `CAMERA_DEFAULTS = { maxCuts 12, jumpMetres 3, jumpDegrees 20, stillPx 0.5, maxStillPct 8, maxRoll 18, maxRollStep 2, maxFov 112 }` (+ optional `wideFov, minWidePct, loop`). Reports NaN, CUTS, STILL, ROLL, FIELD, WIDE, LOOP, PACE. `screenMotion(a, b, height)` = px/f.
**contacts.ts** — shapes (signed distance, m): `plane(y0)`, `sphere(c, r)`, `lathe(base, top, radiusAt(h))`, `capsuleY(x, z, y0, y1, r)`; `airTo(surface, center, r)`, `capsuleAir(a, b)` (`{x, z, y0, y1, r}`); `topByRay(meshes, x, z, frame?, from?)` = measured top of a surface.
`checkContacts({ frames, touches?: [{ name, point: F => P3, radius?, surface, maxGap? 0.01, maxBite? 0.003, from?, to? }], feet?: [{ name, foot: F => P3, ground?, tol?, maxSlide?, minOnGround? }], clear?: [{ name, air: F => number, minAir?, from?, to? }] }) → { lines, pass }` — an empty spec FAILS. Build `clear` entries in a loop from layout data (CLAUDE.md "Nothing passes through anything").
`checks.ts` pattern (example): import poses + layout, `solvePose(pose(F), toCam)` for joints, print `r.lines`, then `RESULT: PASS|FAIL`, `process.exit(pass ? 0 : 1)`. Run in `cs/`: `npx esbuild shorts/<slug>/checks.ts --bundle --platform=node --outfile=out/<slug>_checks.cjs --log-level=error && node out/<slug>_checks.cjs | tail -n 40`.
**flaw_scan.py** — `python checkers/flaw_scan.py <video> <outdir> --meta shorts/<slug>/flaw_meta.json` → `flaws.json` + `flaw_XX.jpg`; exit 1 if events (the program runs it).
**hit_scan.py** — `python checkers/hit_scan.py <render.log> --cam cam.json [--min-run 3]`; log lines `HIT f<frame> <who> @x,y,z <- <piece> [minx,miny,minz]..[maxx,maxy,maxz]`.
**cam_dump.cjs** — `node checkers/cam_dump.cjs <camera module .cjs> --out cam.json`; the module exports `cameraAt(f) → { pos, look, fov }` (or `shotAt(f)` + `camAt(id, f)`) and `TOTAL`.

## audio (run in `cs/`)
- `python audio/voice_prep.py <raw> --out <voice.wav> --lang <code> --text <script.txt> --wps <rate> --words-out <words.json> --model "$YS_WHISPER" [--speed x]` (CLAUDE.md gives the exact line).
- `python audio/sound.py --voice <voice.wav> --cues <cues.json> --out <mix.wav> [--sfx-lib "$SFX_LIB"] [--music f] [--ambience f]` → 48 kHz stereo, -14 LUFS, -1 dBTP.
  cues.json: `[{"f": 43, "sfx": "whoosh fast"}, {"t": 1.43, "sfx": "<id or words>", "db": -9, "pan": 0, "seed": 0, "rate": 1, "max": 0.8}, {"f": 120, "file": "x.wav"}]` (db relative to the voice; ~-16 for footsteps).
- `python audio/sfxlib.py find <words> [--cat c] [--max-dur s]` searches `$SFX_LIB`.

## Stills (from CLAUDE.md, repeated here so nothing else needs opening)
Never `npx remotion still` per frame. One script in `cs/out/`: bundle once with `@remotion/bundler` (`bundle({ entryPoint })`),
`selectComposition`, then `renderStill({ composition, serveUrl, frame, output, scale: 0.5, chromiumOptions: { gl: "angle" } })`
for every frame you need, then tile them into one ~800 px wide contact sheet. Keep each command under 9 minutes.

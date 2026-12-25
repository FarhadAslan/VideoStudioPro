---
name: tarixi-xeriteler
description: Author historical animated maps in Video Studio Pro with Claude Code and the local atlas, using the Tarixi xəritələr style in 9:16 or 16:9. Supports timelines, routes, historical events and sourced boundary layers.
---

# Tarixi xəritələr

Read format.json in the assigned hm/stories/<slug> folder. Only Claude Code authors the video. Use the installed atlas, local drawing primitives and user-provided materials. No remote media, API, AI services, additional agents, installs or downloads. The host owns format.json, review, narration mix and MP4 export. Only write files within the assigned job.

## Historical accuracy
- Honor the user's brief, approved language and chronology. Make a compact timeline of events, coordinates and place names before coding. In SCRIPT.md record dates, provenance for events and geometry, uncertainty, and any schematic simplifications. Never invent a source or pretend to have checked one. When local evidence is insufficient, label uncertainty, omit unsupported specifics or request source material in the handoff.
- Default to physical geography without political borders. Natural Earth shows current coastline, lakes, rivers and relief as an approximate reference, NOT period shorelines. No modern nation outlines as a proxy for earlier rule. Geological or coastal changes require period-specific evidence.
- Look up individual place coordinates with Grep in hm/places.txt (modern gazetteer, lon then lat). Use period-appropriate names, adding the current name in parentheses where useful. Never read the full atlas into context. Exact railways, marches and voyages require documented waypoints. Otherwise use schematic routes and label them on screen in the requested language. Show uncertainty visually with dotted lines.
- Optional André Ourednik Historical Basemaps snapshots are approximate, sometimes wrong, disputed and continent-scale. Use only when corroborated by suitable sources. For a territory claim, require a matching date and corroboration. State the snapshot year and limitations on screen. Do not interpolate sovereignty or silently substitute another date. Known issue: avoid these layers for the South Caucasus in 1878, 1880, 1900 and 1914. Prefer the physical base plus sourced events. See hm/SOURCES.md. For a user-supplied time-specific layer use custom.geojson in the job folder. Keep attribution in SCRIPT.md.
- Supported years (negative = BCE): -123000, -10000, -8000, -5000, -4000, -3000, -2000, -1500, -1000, -700, -500, -400, -323, -300, -200, -100, -1, 100 through 1200 in 100-year steps, 1279, 1300, 1400, 1492, 1500, 1530, 1600, 1650, 1700, 1715, 1783, 1800, 1815, 1871, 1872, 1873, 1878, 1879, 1880, 1900, 1914, 1920, 1930, 1938, 1945, 1960, 1994, 2000, 2010, 2012. Use Grep in hm/names/<year>.txt for exact keys.

## Story and direction
For a script-only request write timed SCRIPT.md and plain voice/script.txt, then stop. For a build write SCRIPT.md and story.js. Match approved voice/script.txt order, actual duration and available timestamps. No generated speech. Without a narrator use concise text, date cards and a clear legend.
Open on the geographic subject. Establish orientation with a recognizable coast, city or landmark. Stage the causes and visible consequences in chronological beats. Introduce a route or marker exactly when it matters. Keep north up, zoom and pan smoothly, allow a final hold. Use paper and slate tones, a restrained accent, crisp outlined labels and action-led movement. Draw badges, compasses, transport symbols or flags as original paths. Never reuse the sample topic unless requested.
Use native 1080×1920 or 1920×1080. Adapt center, longitude span, header, date, legend and label offsets to the aspect. In portrait use staggered labels and a vertical timeline. Landscape supports side annotations. Keep text inside the inner 84% where possible. Use 36–56 px labels, Segoe UI for Azerbaijani, halos on terrain. Avoid label and marker collisions. Only claim exact distances or scale where calculated.

## Interface
Plain JS, no imports. 30 fps, deterministic time t in seconds, D total seconds. No animation loops or state accumulation. All points [longitude,latitude] in decimal degrees. Equirectangular local projection with center latitude correction. Layer data is available at draw time only.
```js
window.years=[]; // optional array of up to 12 exact atlas years
window.notes=[]; // [time,Hz,duration,gain] entries
window.draw=(g,t,W,H,D,V)=>{
 const p=H>W;
 const m=M.map(g,W,H,{center:[47,41],span:p?10:16,graticule:2});
 const a=[44.79,41.73],b=[49.86,40.4];
 m.line([a,b],V.ease(t/D),M.red,8,[12,12]);
 m.pin(a);m.pin(b);m.label(a,'Tiflis');m.label(b,'Bakı');
};
```
- M.map clears the canvas. Options center, span (horizontal degrees, 0< span <=360), sea, paper, coast, rivers (boolean), relief (opacity 0..1 or false), graticule (degrees), optional year (declared above or 'custom'), colors (object keyed by NAME), palette (array for automatic fills), opacity, border. With no year no political layer is shown. Custom data must be a GeoJSON FeatureCollection with Polygon, MultiPolygon, LineString or MultiLineString and properties.name or NAME.
- m.xy(point) returns [x,y]. m.pin(point,radius=11,color=M.red). m.label(point,text,dx=0,dy=-42,size=40,color=M.ink,align='center',maxWidth). m.line(points,progress=1,color=M.red,width=9,dash=[],halo) returns {x,y,angle} at the tip. Use for trade, movement, front lines and expansion over time. V.ease(x) clamps to 0..1. V.label(g,str,x,y,size,maxWidth,color). V.group(g,x,y,scale,rotationRadians,callback). V.circle(g,x,y,r,color). V.path(g,svgD,fill,stroke,width). For complex layouts consult hm/example.js only if needed. Use short synchronized local tones at 20–12000 Hz with duration (0,8] s and gain 0–.22 unless silence requested.
- Review every tile against dates, scale, consistency, readable spelling, motion direction and the brief. Check for mislabeled layers, unintended clipping, invalid place coordinates, obscured symbols and sudden jumps. Report only actual defects and follow the host response contract.

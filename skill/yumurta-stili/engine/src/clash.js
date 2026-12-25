// clash.js — finds things that pass through each other (run by clash.mjs, never in the render).
//
// 1. A character is a flat card that turns to face the camera. When a solid surface (a desk top, a desk's side, a
//    wall, a door casing, a door leaf) crosses the card's plane where the figure is drawn, the figure is cut in a
//    straight line: a body standing inside a desk, a head sliced by a door frame. The check traces rows and columns of
//    the figure's own drawing (its opaque pixels) through the scene and reports every solid surface they pass through.
//    Floors are skipped (a seated card may stand below the floor on purpose), and so is whatever the story lists in
//    `toon.mesh.userData.touch = [chairGroup, …]` for that frame (the chair a character sits on).
// 2. Pieces of furniture tagged `userData.solid = 'name'` (each one a Group, or a single Mesh) must not overlap each
//    other: a chair seat inside a desk's side, two desks in one place. Pieces that are meant to touch are listed in
//    `userData.touch` of either piece.
// Only what is on screen counts: a clash behind the camera or outside the frame is not reported.
import * as THREE from 'three';
import { OBB } from 'three/addons/math/OBB.js';

const SW = 48;                                     // the figure is read at 48 px across (≈ 3 cm per pixel at scale 1)
const FLOOR = .08;                                 // horizontal hits lower than this are the floor

export function makeChecker(scene, cam) {
  // the character cards: the visible twin of each invisible shadow caster (same geometry, layer 1)
  const cards = [];
  for (const c of scene.userData.shadowOnly || []) scene.traverse(o => { if (o.isMesh && o !== c && o.geometry === c.geometry && !cards.includes(o)) cards.push(o); });
  for (const c of cards) if (!c.geometry.boundingBox) c.geometry.computeBoundingBox();
  const sc = document.createElement('canvas'), sg = sc.getContext('2d', { willReadFrequently: true });
  const ray = new THREE.Raycaster(), box = new THREE.Box3(), tmp = new THREE.Box3(), v = new THREE.Vector3();

  const shown = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const onScreen = p => { v.copy(p).project(cam); return Math.abs(v.x) <= 1.02 && Math.abs(v.y) <= 1.02 && v.z > -1 && v.z < 1; };
  const r2 = n => Math.round(n * 100) / 100;
  const worldBox = (m, out) => { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); return out.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); };
  // a clash behind another solid thing (a desk's front panel in front of a seated man's knees) is not seen
  const look = new THREE.Raycaster();
  const hidden = (p, self, solids) => {
    const d = p.clone().sub(cam.position), len = d.length(); look.set(cam.position, d.divideScalar(len)); look.near = cam.near; look.far = len - .03;
    return look.intersectObjects(solids.map(s => s.m).filter(m => m !== self), false).length > 0;
  };
  const solidOf = o => { for (; o; o = o.parent) if (o.userData && o.userData.solid) return o; return null; };
  const touches = (list, o) => { if (!list || !list.length) return false; for (; o; o = o.parent) if (list.includes(o)) return true; return false; };
  const describe = m => {
    const s = solidOf(m); if (s) return s.userData.solid;
    if (m.name) return m.name;
    worldBox(m, tmp); const c = tmp.getCenter(new THREE.Vector3()), z = tmp.getSize(new THREE.Vector3());
    return `${(m.geometry.type || 'mesh').replace('Geometry', '').toLowerCase()} ${r2(z.x)}×${r2(z.y)}×${r2(z.z)} m at (${r2(c.x)}, ${r2(c.y)}, ${r2(c.z)})`;
  };

  // rows and columns of the figure's opaque pixels, as world segments
  function segments(card) {
    const img = card.material.map && card.material.map.image; if (!img || !img.width) return [];
    const SH = Math.round(SW * img.height / img.width);
    sc.width = SW; sc.height = SH; sg.clearRect(0, 0, SW, SH); sg.drawImage(img, 0, 0, SW, SH);
    const a = sg.getImageData(0, 0, SW, SH).data, op = (x, y) => a[(y * SW + x) * 4 + 3] > 140;
    const bb = card.geometry.boundingBox;
    const P = (u, w) => new THREE.Vector3(bb.min.x + u / SW * (bb.max.x - bb.min.x), bb.max.y - w / SH * (bb.max.y - bb.min.y), 0).applyMatrix4(card.matrixWorld);
    const out = [];
    for (let y = 1; y < SH; y += 2) for (let x = 0; x < SW;) {
      if (!op(x, y)) { x++; continue; } let e = x; while (e + 1 < SW && op(e + 1, y)) e++;
      if (e > x) out.push([P(x + .5, y + .5), P(e + .5, y + .5)]); x = e + 1;
    }
    for (let x = 1; x < SW; x += 2) for (let y = 0; y < SH;) {
      if (!op(x, y)) { y++; continue; } let e = y; while (e + 1 < SH && op(x, e + 1)) e++;
      if (e > y) out.push([P(x + .5, y + .5), P(x + .5, e + .5)]); y = e + 1;
    }
    return out;
  }

  return function check(t) {
    const found = [];
    // every solid, visible surface of the world layer
    const solids = [];
    scene.traverseVisible(o => {
      if (!o.isMesh || !(o.layers.mask & 1) || o.userData.shadowOnly || o.userData.noClash) return;
      const mt = Array.isArray(o.material) ? o.material[0] : o.material;
      if (!mt || mt.colorWrite === false || (mt.transparent && mt.opacity < .5)) return;
      solids.push({ m: o, b: worldBox(o, new THREE.Box3()) });
    });
    // 1. cards against the world
    cards.forEach((card, i) => {
      if (!shown(card)) return;
      const segs = segments(card); if (!segs.length) return;
      box.makeEmpty(); for (const [p, q] of segs) { box.expandByPoint(p); box.expandByPoint(q); } box.expandByScalar(.02);
      const near = solids.filter(s => s.b.intersectsBox(box)).map(s => s.m); if (!near.length) return;
      const allow = card.userData.touch, hits = new Map();
      const at = card.getWorldPosition(new THREE.Vector3());
      // a seated card is set below the floor, and a card that bends over a desk has a pitch: the seat under it and the
      // desk its hands rest on are flat surfaces it may cross
      const seated = at.y < -.05 || Math.abs(card.rotation.x) > .05;
      for (const [p, q] of segs) for (const [a, b] of [[p, q], [q, p]]) {
        const d = b.clone().sub(a), len = d.length(); if (len < 1e-4) continue;
        ray.set(a, d.divideScalar(len)); ray.near = 0; ray.far = len;
        for (const h of ray.intersectObjects(near, false)) {
          const flatHit = h.face && Math.abs(h.face.normal.clone().transformDirection(h.object.matrixWorld).y) > .8;
          if (flatHit && (h.point.y < FLOOR || seated)) continue;
          if (touches(allow, h.object) || !onScreen(h.point) || hidden(h.point, h.object, solids)) continue;
          const key = describe(h.object); if (!hits.has(key)) hits.set(key, h.point.clone());
        }
      }
      for (const [what, p] of hits) found.push({ t, kind: 'card', id: 'card' + i, who: `character ${i + 1} at (x ${r2(at.x)}, z ${r2(at.z)})`, what, at: [r2(p.x), r2(p.y), r2(p.z)] });
    });
    // 2. furniture against furniture. A piece is an object tagged userData.solid, or else a Group below the set's root
    //    that stands on the floor and is furniture-sized (under 3 m): a chair, a table, a cabinet, a door leaf built in
    //    a Group of its own. Each piece is tested mesh by mesh (as oriented boxes, so a turned chair is not inflated)
    //    against every other piece and against the loose solid meshes of the set (a desk built from loose boxes, a wall).
    //    Every box shrinks by 1 cm first, so things that only touch (a chair on the floor, a mug on a desk) do not
    //    count, and flat planes never do.
    const pieces = [], size = new THREE.Vector3();
    scene.traverseVisible(o => {
      if (o === scene || o.layers.mask === 2 || cards.includes(o)) return;
      if (o.userData && o.userData.solid) { pieces.push(o); return; }
      if (!o.isGroup || !o.parent || o.parent === scene || solidOf(o)) return;
      if (pieces.some(p => { for (let a = o.parent; a; a = a.parent) if (a === p) return true; return false; })) return;   // inside a piece already taken
      box.setFromObject(o); if (box.isEmpty()) return; box.getSize(size);
      if (Math.max(size.x, size.y, size.z) < 3 && box.min.y < FLOOR) pieces.push(o);
    });
    const pieceOf = m => { for (let a = m; a; a = a.parent) if (pieces.includes(a)) return a; return null; };
    const BOXY = /^(Box|Cylinder|Sphere|Capsule|Plane)Geometry$/;      // shapes whose bounding box is close to the shape itself (a curved tube's is not)
    const obbOf = m => {
      if (!BOXY.test(m.geometry.type)) return null;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      const sx = m.matrixWorld.elements, k = Math.hypot(sx[0], sx[1], sx[2]) || 1;   // shrink 1 cm in world units
      const b = m.geometry.boundingBox.clone().expandByScalar(-.01 / k);
      if (b.isEmpty() || b.max.x - b.min.x < 1e-4 || b.max.y - b.min.y < 1e-4 || b.max.z - b.min.z < 1e-4) return null;
      return new OBB().fromBox3(b).applyMatrix4(m.matrixWorld);
    };
    const meshesOf = o => { const l = []; o.traverseVisible(m => { if (m.isMesh && (m.layers.mask & 1) && !m.userData.shadowOnly && !m.userData.noClash && pieceOf(m) === o) { const b = obbOf(m); if (b) l.push({ m, b }); } }); return l; };
    const own = pieces.map(meshesOf);
    const loose = solids.filter(s => !pieceOf(s.m)).map(s => ({ m: s.m, b: obbOf(s.m) })).filter(s => s.b);
    const name = o => (o.userData && o.userData.solid) || o.name || (() => { box.setFromObject(o); const c = box.getCenter(new THREE.Vector3()); box.getSize(size); return `object ${r2(size.x)}×${r2(size.y)}×${r2(size.z)} m at (${r2(c.x)}, ${r2(c.y)}, ${r2(c.z)})`; })();
    const report = (A, Bname, hit) => { if (onScreen(hit)) found.push({ t, kind: 'overlap', id: A.uuid, who: name(A), what: Bname, at: [r2(hit.x), r2(hit.y), r2(hit.z)] }); };
    const meet = (a, b) => a.b.clampPoint(b.b.center, new THREE.Vector3());
    for (let i = 0; i < pieces.length; i++) {
      const A = pieces[i];
      for (let j = i + 1; j < pieces.length; j++) {
        const B = pieces[j];
        if (touches(A.userData.touch, B) || touches(B.userData.touch, A)) continue;
        let hit = null;
        for (const a of own[i]) { for (const b of own[j]) if (a.b.intersectsOBB(b.b)) { hit = meet(a, b); break; } if (hit) break; }
        if (hit) report(A, name(B), hit);
      }
      const seen = new Set();
      for (const a of own[i]) for (const s of loose) {
        if (seen.has(s.m) || touches(A.userData.touch, s.m) || !a.b.intersectsOBB(s.b)) continue;
        seen.add(s.m); report(A, describe(s.m), meet(a, s));
      }
    }
    return { t, found, tagged: pieces.filter(p => p.userData && p.userData.solid).length, pieces: pieces.length, cards: cards.filter(shown).length };
  };
}

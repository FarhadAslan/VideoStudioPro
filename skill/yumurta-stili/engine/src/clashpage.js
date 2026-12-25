// clashpage.js — loads a story the way main.js does (no post pass, no capture) and exposes window.check(t) for clash.mjs.
import * as THREE from 'three';
import { makeChecker } from './clash.js';

const q = new URLSearchParams(location.search);
const STORY = q.get('story') || 'is-odasi';
const base = `/stories/${STORY}/`;
const story = await import(base + 'story.js');
// the same frame shape as main.js: a landscape story (ORIENT = 'landscape') is checked through a 16:9 lens
const LAND = story.ORIENT === 'landscape' || q.get('orient') === 'landscape';
const W = LAND ? 960 : 540, H = LAND ? 540 : 960;
const glc = document.getElementById('gl'); glc.width = W; glc.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;

const words = await (await fetch(base + (story.WORDS || 'voice/words.json'))).json();
const env = await (await fetch(base + (story.ENV || 'voice/env.json'))).json().catch(() => []);
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(50, W / H, .1, 400);
const ctx = { THREE, scene, cam, renderer, W, H, words: words.words, env, fps: story.FPS || 30 };
await story.setup(ctx);
const chk = makeChecker(scene, cam);
window.check = t => { story.frame(t, ctx); scene.updateMatrixWorld(true); cam.updateMatrixWorld(); return chk(t); };
window.__meta = { DUR: story.DUR, FPS: story.FPS || 30, NAME: story.NAME || STORY };
window.__ready = true;

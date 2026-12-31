// RULE 13 TOWN - CAMERA PROOF SAMPLE (not an episode, not for upload)
// 13 shots / ~35 s. Shows the engine camera kit (src/core/camera.js) in the places the owner called out:
//   S01 crane down (wide) + dolly in              S08 orbit reveal at the night gate
//   S02 doorway push-in (past a foreground jamb)  S09 low-angle push (Mum / Wren)
//   S03 orbit reveal around Wren (warm key/cool rim) S10 push past a foreground pillar to the brass hatch
//   S04 high angle on Wren looking at the light   S11 high-angle snap reaction + eye-lead (Ping)
//   S05 lateral tracking shot (Mum walking)       S12 eye-level push on Wren (reaction)
//   S06 macro note -> room pullback (fridge)      S13 crane up + back (wide ending)
//   S07 true prop macro (yellow Rule 13 note, fov 30)
// Every shot is ONE smooth eased camera path built around its subject; no alternating side kick, no +-x arc.
// Staging rule learned from the first probe: Wren on Mum's hip sits FORWARD of Mum's arm (fwd 0.30) so she is
// never buried behind it, and every Wren shot frames her from her own side of Mum.
import * as THREE from 'three';
import { clamp, lerp, eio, eo, eob } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { CAM, makeCameraKit, eyeLead } from './core/camera.js';
import * as TW from './core/town.js';
import { Blocky, POSE, SKIN, naturalBlink, setIdleEnv } from './core/blocky.js';
import { mat } from './core/world.js';
import * as P from './props13.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const D2R = Math.PI / 180;
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.2) < 0.12 ? 1 : 0);
// natural per-actor blink (own period 2.6-4.6 s, own phase, occasional double-blink); k = actor index
const bio = (t, k = 0) => naturalBlink(t, k + 1);
const mix = (a, b, k) => a.clone().lerp(b, k);

const LOOK = {
  tess: { kid: true, skin: SKIN.fair, hair: 'ponytail', hairCol: '#2B1B12', top: 'jacket', shirt: '#E0A62A', shirt2: '#F3EAD8', sleeves: 'long', pants: '#2B3550', shoes: '#C8302E', extra: ['freckles'] },
  mum: { skin: SKIN.tan, hair: 'bun', hairCol: '#1B1410', top: 'jacket', shirt: '#2F6B4F', shirt2: '#E9DFC8', sleeves: 'long', pants: '#3A3F4A', shoes: '#E8E2D4', extra: ['blush'] },
  wren: { kid: true, skin: SKIN.fair, hair: 'fringe', hairCol: '#7A5630', top: 'tee', shirt: '#F3E6CC', shirt2: '#E7D6B4', sleeves: 'long', pants: '#EAD9BC', shoes: '#F3E6CC', extra: ['blush'] },
};
const HEIGHT = { tess: 1.32, mum: 1.74, wren: 0.84 };
const person = (k) => new Blocky({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, { height: HEIGHT[k] });

function mkGate(E, night) {
  const sc = new THREE.Scene();
  sc.background = new THREE.Color(night ? '#0B1224' : '#A9C8E8');
  sc.environment = E.envMap; sc.environmentIntensity = night ? 0.22 : 0.4;
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(44, 36), mat({ color: night ? '#2A3247' : '#8E9A8A', roughness: 0.95 }));
  gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; sc.add(gr);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 28), mat({ color: night ? '#46506A' : '#C4C2B8', roughness: 0.9 }));
  path.rotation.x = -Math.PI / 2; path.position.set(0, 0.012, 1); path.receiveShadow = true; sc.add(path);
  // school wall
  P.blk(15, 5.4, 0.7, night ? '#3D3A5C' : '#B56A4C', 0, 2.7, -5.4, sc, 0.05);
  P.blk(15.4, 0.35, 0.95, night ? '#1C2238' : '#E8DCC4', 0, 5.3, -5.4, sc, 0.05);
  P.blk(15.1, 0.55, 0.82, night ? '#2B3350' : '#7E8894', 0, 0.28, -5.35, sc, 0.04);
  // door (left)
  P.blk(1.7, 2.7, 0.16, night ? '#25324F' : '#2E5A52', -3.6, 1.36, -4.98, sc, 0.05);
  P.blk(1.95, 0.18, 0.3, '#E8DCC4', -3.6, 2.8, -4.95, sc, 0.03);
  // office window (right) - lit at night
  P.blk(3.0, 2.0, 0.14, '#E8DCC4', 3.2, 2.1, -4.97, sc, 0.04);
  const winM = night ? P.glow('#FFE0A8', 1.25) : new THREE.MeshStandardMaterial({ color: '#A8CCE6', roughness: 0.2, metalness: 0.2, emissive: '#3E5670', emissiveIntensity: 0.25 });
  P.blk(2.62, 1.62, 0.06, winM, 3.2, 2.1, -4.88, sc, 0.02);
  P.blk(0.08, 1.62, 0.1, '#E8DCC4', 3.2, 2.1, -4.84, sc); P.blk(2.62, 0.08, 0.1, '#E8DCC4', 3.2, 2.1, -4.84, sc);
  const sign = TW.sign3d(['RULE 13 TOWN SCHOOL'], { w: 4.0, h: 0.56, bg: night ? '#1F2A44' : '#22315A', fg: '#FFF3D6', font: '900 56px Inter' });
  sign.position.set(-0.2, 4.3, -4.9); sc.add(sign);
  const hatch = P.makeHatch(); hatch.position.set(1.05, 1.38, -4.82); hatch.scale.setScalar(1.15); hatch.visible = night; sc.add(hatch);
  const nb = TW.sign3d(['LOST PROPERTY', 'NOTES OFFICE  >'], { w: 2.4, h: 1.1, bg: '#F2EAD8', fg: '#22315A', font: '800 52px Inter' });
  nb.position.set(1.0, 1.9, -4.92); nb.visible = !night; sc.add(nb);
  [-4.7, 4.7].forEach((x) => {
    P.blk(0.55, 3.0, 0.55, night ? '#3A3F58' : '#D8CDB6', x, 1.5, -4.5, sc, 0.06);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), mat({ color: night ? '#2A2F46' : '#B8A98C', roughness: 0.6 }));
    cap.position.set(x, 3.2, -4.5); cap.castShadow = true; sc.add(cap);
  });
  if (night) {
    // gatehouse lamp
    P.blk(0.14, 3.6, 0.14, '#232838', 3.9, 1.8, -3.3, sc, 0.03);
    P.blk(0.5, 0.28, 0.5, P.glow('#FFE2A0', 2.0), 3.9, 3.72, -3.3, sc, 0.08);
    const pl = new THREE.PointLight('#FFD59A', 22, 13, 1.7); pl.position.set(3.5, 3.3, -2.6); sc.add(pl);
    // foreground brick pillar: the S10 push slides past it (lit brick, reads as an object not a black wall)
    P.blk(0.34, 2.9, 0.34, '#8A6A5A', 2.62, 1.45, -1.15, sc, 0.06);
    P.blk(0.46, 0.24, 0.46, '#A8846E', 2.62, 2.96, -1.15, sc, 0.05);
    const hl0 = new THREE.PointLight('#FFD9A8', 5.5, 6, 1.8); hl0.position.set(3.1, 2.6, -0.2); sc.add(hl0);
    const hl = new THREE.PointLight('#FFE2A0', 2.4, 4.5, 2); hl.position.set(1.05, 2.25, -4.4); sc.add(hl);
    // a low crate near the pillar so the foreground reads as a gatepost/crate pair
    P.blk(0.6, 0.6, 0.6, '#3E4A5C', 2.95, 0.3, -0.78, sc, 0.05);
  } else {
    // day: low wall + shrubs to give the crane move foreground parallax
    [-2.4, 2.4].forEach((x) => {
      P.blk(2.2, 0.75, 0.4, '#C8B89C', x, 0.38, 0.4, sc, 0.06);
      const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), mat({ color: '#4F8A55', roughness: 0.9 })); bush.position.set(x + 0.6, 0.9, 0.4); bush.castShadow = true; sc.add(bush);
    });
  }
  sc.add(new THREE.HemisphereLight(night ? '#3C4C86' : '#E6F0FA', night ? '#141826' : '#6A6454', night ? 0.55 : 1.05));
  const sun = new THREE.DirectionalLight(night ? '#9FB4E8' : '#FFF3DC', night ? 0.85 : 1.65);
  sun.position.set(night ? -5 : 6, night ? 7 : 10, night ? 2 : 8); sun.target.position.set(0, 1, -3); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -4, near: 0.5, far: 30 }); sun.shadow.bias = -0.0005; sun.shadow.camera.updateProjectionMatrix();
  sc.add(sun, sun.target);
  return { sc, hatch };
}

function mkKitchen(E) {
  const K = TW.room(E, { kind: 'kitchen', wall: '#CFE3B8', floor: '#C8925A', w: 9, depth: 7, h: 3.6 });
  const sc = K.scene;
  // fridge with the notes + magnet (right side, angled toward the room)
  const fridge = P.makeFridge(); fridge.position.set(2.9, 0, -3.15); fridge.rotation.y = -0.28; sc.add(fridge);
  const n1 = P.makeNote('sampleWhiteA', { header: 'NOTE FROM HOME', lines: ['Please excuse Tess', 'for being late.'], sign: 'mum' }, { w: 0.27, h: 0.19 });
  n1.position.set(-0.15, 1.25, 0.365); n1.rotation.z = 0.06; fridge.add(n1);
  const n2 = P.makeNote('sampleWhiteB', { header: 'NOTE FROM HOME', lines: ['Please excuse Tess', 'for a bad cold.'], sign: 'mum' }, { w: 0.27, h: 0.19 });
  n2.position.set(0.14, 1.23, 0.365); n2.rotation.z = -0.05; fridge.add(n2);
  const yellow = P.makeNote('sampleYellowC', { header: 'NOTE FROM HOME', lines: ['Please excuse ______', 'for Rule 13.'], sign: 'mum', yellow: true, scribble: true }, { w: 0.30, h: 0.21 });
  yellow.position.set(0.02, 0.99, 0.365); yellow.rotation.z = -0.035; fridge.add(yellow);
  const magnet = P.makeMagnet('#E23B2E', 1.2); magnet.position.set(0.02, 1.49, 0.375); fridge.add(magnet);
  fridge.updateMatrixWorld(true);
  const yellowW = V3(0.02, 0.99, 0.365).applyMatrix4(fridge.matrixWorld);
  // S02 foreground: the pantry doorway jamb the push-in slides past (left edge of the opening, camera starts right of it).
  P.blk(0.14, 2.6, 0.18, '#F2E6CE', 1.80, 1.3, 1.75, sc, 0.03);
  P.blk(0.95, 0.16, 0.2, '#F2E6CE', 2.24, 2.62, 1.75, sc, 0.03);
  P.blk(0.18, 2.6, 0.18, '#F2E6CE', 2.68, 1.3, 1.75, sc, 0.03);
  // pendant lamp over the table (S04 looks up at it)
  P.blk(0.03, 0.6, 0.03, '#2A2A2E', -0.5, 3.3, -2.7, sc, 0.01);
  const bulb = P.glow('#FFE9B8', 2.0); P.blk(0.34, 0.2, 0.34, bulb, -0.5, 2.95, -2.7, sc, 0.08);
  const pl = new THREE.PointLight('#FFD9A0', 6, 7, 1.8); pl.position.set(-0.5, 2.8, -2.7); sc.add(pl);
  return { sc, yellowW };
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.02);
  const cam = camera(36), kit = makeCameraKit(E, cam);

  const LOOKS = {
    day: { bloom: 0.08, bloomThreshold: 0.94, exposure: 1.02, aperture: 0.0010, maxblur: 0.008, vignette: 0.2, grain: 0.008 },
    room: { bloom: 0.10, bloomThreshold: 0.93, exposure: 1.03, aperture: 0.0010, maxblur: 0.008, vignette: 0.24, grain: 0.010 },
    night: { bloom: 0.12, bloomThreshold: 0.92, exposure: 1.05, aperture: 0.0009, maxblur: 0.007, vignette: 0.3, grain: 0.012 },
    macro: { bloom: 0.06, bloomThreshold: 0.95, exposure: 1.05, aperture: 0.0012, maxblur: 0.007, vignette: 0.2, grain: 0.008 },
  };

  // ---- sets + cast ----
  const G = mkGate(E, false), N = mkGate(E, true), K = mkKitchen(E);
  const dT = person('tess'); G.sc.add(dT.group);
  const kT = person('tess'), kM = person('mum'), kW = person('wren'); [kT, kM, kW].forEach((p) => K.sc.add(p.group));
  const gT = person('tess'), gM = person('mum'), gW = person('wren'); [gT, gM, gW].forEach((p) => N.sc.add(p.group));
  // location-aware idle: Mum rocks the carried child; Wren rides the rock; Tess at the cold night gate shivers/glances
  kM.idleMode = 'rock'; kW.idleMode = 'rock';
  gM.idleMode = 'rock'; gW.idleMode = 'rock'; gT.idleMode = 'cold';

  const put = (p, x, z, deg) => { p.at(x, 0, z).turn(deg); p.group.userData.deg = deg; return p; };
  // Wren on Mum's hip: SEATED ON MUM'S ARM. The rig's carrying arm is armR (the +x side, where POSE.hold puts the hand
  // at about (+0.40, 0.83, +0.36) in Mum's frame for the 1.74 m adult). Wren is 0.84 m; with legs 'sit' her lowest
  // point is her torso bottom, 0.27 above her origin, so origin y = 0.56 seats her bottom on that hand while the
  // upper arm runs up her back. Every hip shot therefore sets Mum's armR: POSE.hold (under Wren) and keeps armL
  // free (holds the notes, posts the letter). Never put POSE.forward on armR with Wren on the +x side: that arm
  // pokes straight through her (the "stuck to Mum's hand" bug).
  const hip = (w, m, side = 1, extraDeg = 0, fwd = 0.36, y = 0.56, lat = 0.38) => {
    const d = m.group.userData.deg || 0, th = d * D2R, rx = Math.cos(th), rz = -Math.sin(th), fx = Math.sin(th), fz = Math.cos(th);
    w.at(m.group.position.x + rx * side * lat + fx * fwd, y, m.group.position.z + rz * side * lat + fz * fwd).turn(d + extraDeg);
    w.group.userData.deg = d + extraDeg; w.set({ legs: 'sit' }); return w;
  };
  const face = (p) => V3(p.group.position.x, p.group.position.y + p.height * 0.83, p.group.position.z);
  const lookXZ = (p, x, z) => p.lookAt(x, z);

  // held props
  const stack = new THREE.Group();
  for (let i = 0; i < 4; i++) { const s = P.blk(0.26, 0.012, 0.19, '#FBF7EA', 0, i * 0.014, 0, stack, 0.004); s.rotation.y = 0.12 * i; }
  const folded = new THREE.Group();
  P.blk(0.26, 0.012, 0.17, '#FBF7EA', 0, 0, 0, folded, 0.004); P.blk(0.26, 0.01, 0.17, '#F7F1DF', 0, 0.013, 0, folded, 0.004);

  // =====================================================================================================
  // S01 - L0: crane down + dolly in on Tess at the day school gate (WIDE, crane)
  // =====================================================================================================
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'crane down + in: Tess at the day school gate, gate and school wall behind; wide opening', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      const gre = eio(clamp(lt / 0.6));
      put(dT, 0, -1.5, 8);
      dT.set({ mood: gre > 0.5 ? 'happy' : 'neutral', blink: bio(t, 0), talk: 0, armL: POSE.down, armR: [138 + 20 * Math.sin(lt * 7) * gre, 24], head: [0, 0, 0], look: [0, 0] });
      const mv = CAM.crane(face(dT), { id: 'S01', dur: d, az: 18, az1: 6, d: 7.8, d1: 4.3, h: 5.4, h1: 1.9, fov: 46, wide: true, aim: [0, -0.25, 0] });
      kit.shoot(G.sc, mv, lt / d, { ...LOOKS.day, keyWarm: 0.35, rimCool: 0.25 }, t, d);
      blit();
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.5 }); }

  // =====================================================================================================
  // S02 - L1: doorway push-in: slide past the pantry jamb toward Tess by the fridge
  // =====================================================================================================
  { const st = cut(1);
    add({ id: 'S02', at: st, note: 'doorway push-in: starts behind the pantry door jamb (left of frame) and pushes through the opening toward Tess at the fridge', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      const w2 = lt > d * 0.5;
      put(kT, 1.45, -2.6, 28); kT.set({ mood: w2 ? 'worried' : 'neutral', blink: bio(t, 0), talk: 0, armR: POSE.down, armL: POSE.down, head: [0, w2 ? 6 : 0, 0], look: [0.5, 0] });
      kM.at(-0.45, 0, -2.0).turn(30); kM.set({ mood: 'happy', blink: bio(t, 1), armL: POSE.down, armR: POSE.hold });
      hip(kW, kM, 1, -20); kW.set({ mood: w2 ? 'grin' : 'happy', blink: bio(t, 2), armL: POSE.down, armR: POSE.cheer });
      const mv = CAM.through(face(kT), { id: 'S02', dur: d, az: 6, d: 4.7, d1: 2.5, h: 1.42, h1: 1.24, fov: 38, aim: [0, -0.2, 0] });
      kit.shoot(K.sc, mv, lt / d, { ...LOOKS.room, keyWarm: 0.55, rimCool: 0.55 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S03 - L2: orbit reveal around Wren on Mum's hip (warm key / cool rim)
  // =====================================================================================================
  { const st = cut(2);
    add({ id: 'S03', at: st, note: 'orbit reveal: 36-degree arc around Wren on Mum hip (Wren in front of the arm, facing camera); warm key / cool rim', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      put(kM, -0.45, -2.55, 14); hip(kW, kM, 1, -16);
      put(kT, 1.45, -2.6, 28); lookXZ(kT, kW.group.position.x, kW.group.position.z);
      const l3 = lt > d * 0.45;
      kT.set({ mood: 'happy', blink: bio(t, 0), talk: 0, armL: POSE.down, armR: POSE.down });
      kM.set({ mood: 'happy', blink: bio(t, 1), armL: POSE.down, armR: POSE.hold });
      kW.set({ mood: l3 ? 'laugh' : 'happy', blink: bio(t, 2), talk: 0.3 * l3, armL: POSE.down, armR: l3 ? POSE.up : POSE.cheer, head: [0, 0, 0] });
      const mv = CAM.orbit(face(kW), { id: 'S03', dur: d, az0: -24, az1: 12, d: 3.1, h: 1.16, fov: 37, aim: [0, -0.08, 0] });
      kit.shoot(K.sc, mv, lt / d, { ...LOOKS.room, keyWarm: 0.8, rimCool: 0.9 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S04 - L3: high angle on Wren looking up at the pendant light
  // =====================================================================================================
  { const st = cut(3);
    add({ id: 'S04', at: st, note: 'high angle: camera above Wren on Mum hip; she tilts her head up at the lamp and laughs, Mum and Tess look up too; slow push from above', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      put(kM, -0.45, -2.55, 14); hip(kW, kM, 1, -16);
      put(kT, 1.45, -2.6, 28); lookXZ(kT, kW.group.position.x, kW.group.position.z);
      const up = eio(clamp(lt / 0.8));
      const m4 = up < 0.3 ? 'neutral' : up < 0.7 ? 'happy' : 'laugh';
      kT.set({ mood: 'happy', blink: bio(t, 0), armL: POSE.down, armR: POSE.down, head: [0, 22 * up, 0], look: [0, up] });
      kM.set({ mood: 'happy', blink: bio(t, 1), armL: POSE.down, armR: POSE.hold, head: [0, 20 * up, 0], look: [0, up * 0.8] });
      kW.set({ mood: m4, blink: bio(t, 2), talk: 0.3 * (m4 === 'laugh' ? 1 : 0), armL: POSE.down, armR: POSE.up, head: [0, 30 * up, 0], look: [0, up] });
      const mv = CAM.push(face(kW), { id: 'S04', dur: d, az: 14, az1: 4, d: 2.75, d1: 2.35, h: 3.15, h1: 2.95, fov: 37, aim: [0, -0.06, 0] });
      kit.shoot(K.sc, mv, lt / d, { ...LOOKS.room, keyWarm: 0.45, rimCool: 0.75 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S05 - L4: lateral tracking shot - Mum walks across the kitchen carrying the stack of blank notes, Wren on her hip (front side)
  // =====================================================================================================
  { const st = cut(4);
    add({ id: 'S05', at: st, note: 'lateral tracking: Mum walks left-to-right with the blank notes, Wren riding in front of her hip; camera tracks alongside with a slight arc', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      const k = eio(clamp(lt / d)), x = lerp(-2.2, -0.1, k);
      put(kM, x, -1.9, 90); hip(kW, kM, 1, 0);
      kM.hold('L', stack); kM.set({ mood: lt > d * 0.55 ? 'grin' : 'happy', blink: bio(t, 1), legs: 'walk', phase: lt * 10, armR: POSE.hold, armL: POSE.hold });
      kW.set({ mood: lt > d * 0.4 ? 'laugh' : 'happy', blink: bio(t, 2), armL: POSE.down, armR: POSE.cheer, head: [0, 0, 0] });
      put(kT, 1.45, -2.6, 28); lookXZ(kT, x, -1.9); kT.set({ mood: 'grin', blink: bio(t, 0), talk: 0, armL: POSE.down, armR: POSE.down });
      const a0 = V3(-2.2, 1.44, -1.9), a1 = V3(-0.1, 1.44, -1.9);
      const mv = CAM.track(a0, a1, { id: 'S05', dur: d, az: 66, arc: 14, d: 3.9, hRel: -0.06, fov: 38, aim: [0, -0.12, 0] });
      kit.shoot(K.sc, mv, lt / d, { ...LOOKS.room, keyWarm: 0.5, rimCool: 0.6 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S06 - L5: macro-to-room pullback: start on the yellow note by the magnet, hold, then pull back to the kitchen
  // =====================================================================================================
  { const st = cut(5);
    add({ id: 'S06', at: st, note: 'macro-to-town pullback: opens tight on the old yellow note under the magnet, holds, then pulls back to reveal Mum, Wren and Tess at the fridge', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      put(kM, -0.45, -2.55, 14); hip(kW, kM, 1, -16); kM.hold('L', null); kM.hold('R', null);
      put(kT, 1.45, -2.6, 28); lookXZ(kT, 2.6, -3.0);
      const m6 = lt > d * 0.62;
      kT.set({ mood: m6 ? 'worried' : 'neutral', blink: bio(t, 0), armL: POSE.down, armR: POSE.down, head: [0, 4, 0], look: [0.5, 0] });
      kM.set({ mood: 'neutral', blink: bio(t, 1), armL: POSE.down, armR: POSE.hold });
      kW.set({ mood: m6 ? 'worried' : 'neutral', blink: bio(t, 2), armL: POSE.down, armR: POSE.hold });
      const poseA = CAM.pose(K.yellowW, { az: -16, d: 1.15, h: 1.04, aim: [0, 0.03, 0] });
      const poseB = CAM.pose(V3(0.55, 1.3, -2.6), { az: -8, d: 5.6, h: 1.55, aim: [0, -0.1, 0] });
      const mv = CAM.pullback(poseA, poseB, { id: 'S06', dur: d, hold: 0.36, fov: 44, wide: true });
      kit.shoot(K.sc, mv, lt / d, { ...LOOKS.macro, keyWarm: 0.3, rimCool: 0.25 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S07 - L6: true prop macro on the yellow Rule 13 note (fov 30; slow push + slight arc, text stays whole)
  // =====================================================================================================
  { const st = cut(6);
    add({ id: 'S07', at: st, note: 'true prop macro: the old yellow note (Please excuse ____ for Rule 13) fills the frame, all text inside; slow push with a small arc', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      const mv = CAM.push(K.yellowW, { id: 'S07', dur: d, az: -24, az1: -10, d: 1.40, d1: 1.18, h: 1.03, h1: 1.05, fov: 30, macro: true, aim: [0, 0, 0] });
      kit.shoot(K.sc, mv, lt / d, { ...LOOKS.macro, keyWarm: 0.35, rimCool: 0.2 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S08 - L7: orbit reveal at the night school gate: Mum (Wren on hip) and Tess under the lamp
  // =====================================================================================================
  { const st = cut(7);
    add({ id: 'S08', at: st, note: 'orbit reveal: 30-degree sweep around the family at the night school gate; lit office window and brass hatch behind, both Tess and Mum in frame', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      put(gM, 0.35, -3.95, -8); hip(gW, gM, 1, 8); gM.hold('L', null);
      put(gT, -0.95, -3.0, 24);
      gT.set({ mood: 'worried', blink: bio(t, 0), armL: POSE.down, armR: POSE.down, head: [0, 0, 0] });
      gM.set({ mood: lt > d * 0.5 ? 'determined' : 'worried', blink: bio(t, 1), armL: POSE.down, armR: POSE.hold, legs: 'stand' });
      gW.set({ mood: lt > d * 0.6 ? 'sleepy' : 'neutral', blink: bio(t, 2), armL: POSE.down, armR: POSE.down });
      const mv = CAM.orbit(V3(-0.25, 1.25, -3.45), { id: 'S08', dur: d, az0: -10, az1: 20, d: 5.6, h: 1.45, fov: 43, wide: true, aim: [0, -0.1, 0] });
      kit.shoot(N.sc, mv, lt / d, { ...LOOKS.night, keyWarm: 0.35, rimCool: 0.8 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S09 - L8: low-angle push on Mum (Wren on hip) writing on her knee; Tess at the side
  // =====================================================================================================
  { const st = cut(8);
    add({ id: 'S09', at: st, note: 'low-angle push-in: Mum fills the frame from below with Wren on her hip; the lit school wall and brass hatch loom behind', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      put(gM, 0.35, -3.95, 4); hip(gW, gM, 1, -4); gM.hold('L', null);
      put(gT, -0.95, -3.05, 26); lookXZ(gT, 0.35, -3.95);
      gT.set({ mood: 'worried', blink: bio(t, 0), armL: POSE.down, armR: POSE.down });
      gM.set({ mood: lt > d * 0.5 ? 'determined' : 'worried', blink: bio(t, 1), armL: POSE.down, armR: POSE.hold, head: [-8, 0, 0], lean: 0 });
      gW.set({ mood: 'neutral', blink: bio(t, 2), armL: POSE.down, armR: POSE.cheer, head: [0, 4, 0] });
      const mv = CAM.push(face(gM), { id: 'S09', dur: d, az: 4, az1: 10, d: 4.4, d1: 2.9, angle: 'low', h1: 0.92, fov: 37, aim: [0, -0.22, 0] });
      kit.shoot(N.sc, mv, lt / d, { ...LOOKS.night, keyWarm: 1.0, rimCool: 1.1 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S10 - L9: push in past the foreground gate pillar as Mum posts the note through the brass slot
  // =====================================================================================================
  { const st = cut(9);
    add({ id: 'S10', at: st, note: 'through-object push-in: starts with the foreground brick pillar on the right third (never covering Mum) and slides past it toward Mum posting the folded note into the brass hatch', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      put(gM, 0.45, -3.95, 4); hip(gW, gM, 1, -4);
      put(gT, -0.95, -3.1, 22); lookXZ(gT, 1.05, -4.85);
      const post = eio(clamp((lt - 0.2) / 1.0));
      gT.set({ mood: 'worried', blink: bio(t, 0), armL: POSE.down, armR: POSE.down });
      gM.hold('L', folded);
      gM.set({ mood: post > 0.5 ? 'determined' : 'worried', blink: bio(t, 1), armL: [70 + 25 * post, 10 + 25 * post], armR: POSE.hold, head: [8, 0, 0], lean: 3 });
      gW.set({ mood: 'neutral', blink: bio(t, 2), armL: POSE.down, armR: POSE.cheer, head: [0, 0, 0] });
      const mv = CAM.through(face(gM), { id: 'S10', dur: d, az: 32, az1: 28, d: 4.6, d1: 2.05, h: 1.38, h1: 1.2, fov: 37, aim: [0, -0.14, 0] });
      kit.shoot(N.sc, mv, lt / d, { ...LOOKS.night, keyWarm: 0.55, rimCool: 0.9 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S11 - L10: "Ping." - high-angle snap reaction on Wren, eyes lead the head toward the hatch (eye-lead)
  // =====================================================================================================
  { const st = cut(10);
    add({ id: 'S11', at: st, note: 'high-angle reaction snap: Wren freezes on the Ping; her eyes go first and her head follows (eye-lead); camera pushes down on her from above', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      put(gM, 0.45, -3.95, 4); hip(gW, gM, 1, 4); gM.hold('L', folded);
      put(gT, -0.95, -3.1, 22); lookXZ(gT, 1.05, -4.85);
      gT.set({ mood: 'worried', blink: bio(t, 0), armL: POSE.down, armR: POSE.down });
      gM.set({ mood: 'worried', blink: bio(t, 1), armL: POSE.forward, armR: POSE.hold });
      const tTurn = 0.14, e = eyeLead(lt, tTurn, -52, { lead: 0.22 }), still = clamp((lt - tTurn) / 0.18);
      gW.set({ mood: still > 0.45 ? 'shock' : 'neutral', blink: bio(t, 2), talk: talk(t, 1 - still), armL: POSE.down, armR: POSE.up, head: e.head, look: e.look });
      const mv = CAM.push(face(gW), { id: 'S11', dur: d, az: -24, az1: -12, d: 3.05, d1: 2.75, h: 3.25, h1: 3.05, fov: 36, aim: [0, -0.06, 0] });
      kit.shoot(N.sc, mv, lt / d, { ...LOOKS.night, keyWarm: 0.6, rimCool: 1.2 }, t, d);
      blit();
    } }); cue(st, 'ding', { gain: 0.35 }); }

  // =====================================================================================================
  // S12 - L11: eye-level push on Wren - she looks at the light and laughs; Mum and Tess soften
  // =====================================================================================================
  { const st = cut(11), wLook = Wd('looked', 11), wLaugh = Wd('laughed', 11);
    add({ id: 'S12', at: st, note: 'eye-level push-in on Wren (from her side of Mum): still after the cough, then she looks up at the light and laughs; Mum and Tess react', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      put(gM, 0.45, -3.95, 4); hip(gW, gM, 1, 0); gM.hold('L', folded);
      put(gT, -0.95, -3.1, 22); lookXZ(gT, 0.1, -3.9);
      const up = eio(clamp((t - (wLook - 0.28)) / 0.55));
      const lk = eio(clamp((t - (wLaugh - 0.2)) / 0.4));
      gT.set({ mood: lk > 0.3 ? 'grin' : 'worried', blink: bio(t, 0), armL: POSE.down, armR: POSE.down, head: [0, 16 * up, 0], look: [0.5 * up, up] });
      gM.set({ mood: lk > 0.3 ? 'happy' : 'worried', blink: bio(t, 1), armL: POSE.forward, armR: POSE.hold, head: [0, 14 * up, 0] });
      gW.set({ mood: lk > 0.55 ? 'laugh' : up > 0.4 ? 'happy' : 'neutral', blink: bio(t, 2), talk: 0.35 * lk, armL: POSE.down, armR: POSE.cheer, head: [0, 26 * up, 0], look: [0, up] });
      const mv = CAM.push(face(gW), { id: 'S12', dur: d, az: 12, az1: 6, d: 3.3, d1: 2.55, h: 1.16, h1: 1.10, fov: 35, aim: [0, -0.08, 0] });
      kit.shoot(N.sc, mv, lt / d, { ...LOOKS.night, keyWarm: 0.55, rimCool: 0.9 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S13 - L12: crane up + back wide ending on the night school gate
  // =====================================================================================================
  { const st = cut(12);
    add({ id: 'S13', at: st, note: 'crane up + back: wide ending on the family at the night school gate, the lit office window and the hatch above them', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      put(gM, 0.45, -3.95, 4); hip(gW, gM, 1, 0); gM.hold('L', null);
      put(gT, -0.95, -3.1, 22); lookXZ(gT, 1.05, -4.85);
      gT.set({ mood: lt > d * 0.5 ? 'grin' : 'happy', blink: bio(t, 0), armL: POSE.down, armR: POSE.down, head: [0, 0, 0] });
      gM.set({ mood: 'happy', blink: bio(t, 1), armL: POSE.forward, armR: POSE.hold });
      gW.set({ mood: lt > d * 0.4 ? 'laugh' : 'grin', blink: bio(t, 2), armL: POSE.down, armR: POSE.cheer, head: [0, 0, 0] });
      const mv = CAM.craneUp(V3(-0.25, 1.25, -3.5), { id: 'S13', dur: d, az: 6, az1: 2, d: 5.2, d1: 7.6, h: 1.3, h1: 4.0, fov: 46, wide: true, aim: [0, 0.55, 0] });
      kit.shoot(N.sc, mv, lt / d, { ...LOOKS.night, keyWarm: 0.3, rimCool: 1.0 }, t, d);
      blit();
    } }); }

  return { shots: S, cues: CUES, camReport: () => kit.report() };
}

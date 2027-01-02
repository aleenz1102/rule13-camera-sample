// RULE 13 TOWN - CASE 06 REVIEW SAMPLE (not an episode, not for upload)
// 16 shots / ~34 s. Shows the Case 06 format tweaks on the room-swap-midnight rule:
//   * rule + trade in the first 5.5 s, frame 0 already shows the split room and midnight clock
//   * three fast examples in 5 lines (Jonah, the Smiths' dog, Priya in Year Nine), then "But me?" at ~16.5 s
//   * one look per character, faces change on every beat, three readable in-world text props per room
//   * keyword captions in one bottom layer (CAP.y 1530, subs: false), accent colour from script.json
//   * the turn is the rule read literally: Tess ties herself to what she leaves on her side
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
const bio = (t, k = 0) => naturalBlink(t, k + 1);
const GOLD = '#E8B84A';
const goldMat = () => new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.7, roughness: 0.28, emissive: '#5A3A08', emissiveIntensity: 0.4 });

const LOOKS = {
  tess: { kid: true, skin: SKIN.fair, hair: 'ponytail', hairCol: '#2B1B12', top: 'jacket', shirt: '#E0A62A', shirt2: '#FFF3D0', sleeves: 'long', pants: '#2B3550', shoes: '#C8302E', extra: ['freckles'] },
  wren: { kid: true, skin: SKIN.fair, hair: 'curly', hairCol: '#6B3F1E', top: 'hoodie', shirt: '#7D55B8', shirt2: '#F3E6FF', sleeves: 'long', pants: '#2B2040', shoes: '#F2C230', extra: ['blush'] },
  jonah: { kid: true, skin: SKIN.tan, hair: 'short', hairCol: '#2A1D16', hat: 'cap', hatCol: '#2F6FD6', top: 'tee', shirt: '#2FA6A0', shirt2: '#E9F6FF', sleeves: 'short', pants: '#2B3550', shoes: '#F2C230', extra: [] },
  maya: { kid: true, skin: SKIN.brown, hair: 'bun', hairCol: '#1B1410', top: 'hoodie', shirt: '#C8483F', shirt2: '#FFE7D6', sleeves: 'long', pants: '#2B2040', shoes: '#F3EAD8', extra: [] },
  priya: { kid: true, skin: SKIN.tan, hair: 'long', hairCol: '#1B1410', top: 'sweater', shirt: '#3F8F5C', shirt2: '#E8F5E4', sleeves: 'long', pants: '#2B3550', shoes: '#F3EAD8', extra: [] },
  dev: { kid: true, skin: SKIN.tan, hair: 'short', hairCol: '#1B1410', top: 'tee', shirt: '#3D6FA8', shirt2: '#E8F0FA', sleeves: 'short', pants: '#2B3550', shoes: '#E8E2D4', extra: [] },
};
const HEIGHT = { tess: 1.32, wren: 1.20, jonah: 1.26, maya: 1.28, priya: 1.38, dev: 1.24 };
const person = (k) => new Blocky({ ...LOOKS[k], extra: [...(LOOKS[k].extra || [])] }, { height: HEIGHT[k] });

// ---------------------------------------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------------------------------------
function makeLocket() {
  const g = new THREE.Group(), gold = goldMat();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.055, 28), gold); disc.rotation.x = Math.PI / 2; g.add(disc);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.112, 28), new THREE.MeshStandardMaterial({ color: '#8E2F3A', roughness: 0.45 })); face.position.z = 0.032; g.add(face);
  const heart = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshStandardMaterial({ color: '#FFE3B0', emissive: '#FFE3B0', emissiveIntensity: 0.45, roughness: 0.4 })); heart.position.set(0, 0.012, 0.036); heart.scale.set(1.15, 1, 0.35); g.add(heart);
  [-1, 1].forEach((s) => { const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), heart.material); lobe.position.set(s * 0.034, 0.038, 0.037); lobe.scale.set(1, 1, 0.35); g.add(lobe); });
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.016, 8, 16), gold); loop.position.y = 0.17; g.add(loop);
  const chain = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.008, 6, 28), gold); chain.position.y = 0.12; chain.rotation.x = 0.6; g.add(chain);
  return g;
}
function makeString() {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 8), new THREE.MeshStandardMaterial({ color: '#FF5238', emissive: '#FF3A20', emissiveIntensity: 1.0, roughness: 0.45 }));
  m.userData.setEnds = (a, b) => { const d = new THREE.Vector3().subVectors(b, a), len = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, len, 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  return m;
}
function makeController() {
  const g = new THREE.Group(), dark = new THREE.MeshStandardMaterial({ color: '#232838', roughness: 0.45, metalness: 0.2 });
  P.blk(0.40, 0.07, 0.20, dark, 0, 0, 0, g, 0.04);
  [-0.17, 0.17].forEach((x) => { const grip = P.blk(0.13, 0.09, 0.27, dark, x, -0.01, 0.03, g, 0.05); grip.rotation.z = x < 0 ? -0.35 : 0.35; });
  [[-0.11, '#FF5238'], [-0.04, '#FFD43B'], [0.06, '#4FC3F7'], [0.13, '#7ED957']].forEach(([x, c]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.7 })); b.position.set(x, 0.055, 0.02); g.add(b); });
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.07, 10), new THREE.MeshStandardMaterial({ color: '#11141E' })); stick.position.set(0.04, 0.075, -0.04); g.add(stick);
  return g;
}
function makeSocks() {
  const g = new THREE.Group(), white = '#F4F1E8', blue = '#2F6FD6';
  [-0.08, 0.08].forEach((x, i) => { P.blk(0.11, 0.30, 0.06, white, x, 0, 0, g, 0.03).rotation.z = i ? 0.2 : -0.15; P.blk(0.12, 0.07, 0.07, blue, x, 0.10, 0.005, g, 0.02).rotation.z = i ? 0.2 : -0.15; P.blk(0.11, 0.09, 0.14, white, x + (i ? 0.05 : -0.04), -0.17, 0.03, g, 0.03); });
  return g;
}
function makeScarfPiece() {
  const g = new THREE.Group();
  P.blk(0.16, 0.62, 0.05, '#3F8F5C', 0, 0, 0, g, 0.02);
  P.blk(0.18, 0.08, 0.06, '#E8F5E4', 0, 0.24, 0, g, 0.02); P.blk(0.18, 0.08, 0.06, '#E8F5E4', 0, -0.24, 0, g, 0.02);
  return g;
}
function makeDog() {
  const g = new THREE.Group(), brown = '#8B5E3C', dark = '#5E3E26', cream = '#E9D2AE';
  P.blk(0.95, 0.50, 0.44, brown, 0, 0.58, 0, g, 0.16);                         // body
  P.blk(0.50, 0.46, 0.46, brown, 0.58, 0.88, 0, g, 0.16);                      // head
  P.blk(0.26, 0.20, 0.30, cream, 0.86, 0.80, 0, g, 0.09);                      // snout
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), new THREE.MeshStandardMaterial({ color: '#1A1410', roughness: 0.35 })); nose.position.set(1.02, 0.86, 0); g.add(nose);
  [[-1], [1]].forEach(([s]) => { const ear = P.blk(0.16, 0.30, 0.10, dark, 0.48, 1.16, s * 0.18, g, 0.05); ear.rotation.z = s * 0.22; const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), new THREE.MeshStandardMaterial({ color: '#FFFFFF' })); eye.position.set(0.80, 0.98, s * 0.15); g.add(eye); const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), new THREE.MeshStandardMaterial({ color: '#111111' })); pupil.position.set(0.845, 0.98, s * 0.15); g.add(pupil); });
  [[-0.32, -0.15], [-0.32, 0.15], [0.34, -0.15], [0.34, 0.15]].forEach(([x, z]) => P.blk(0.20, 0.40, 0.20, dark, x, 0.20, z, g, 0.06));
  const tail = P.blk(0.12, 0.55, 0.12, dark, -0.52, 0.90, 0, g, 0.05); tail.rotation.z = -0.55;
  P.blk(0.20, 0.08, 0.46, '#B22A20', 0.30, 0.92, 0, g, 0.04);                   // collar
  return g;
}

// ---------------------------------------------------------------------------------------------------------
// Shared-room set: twin beds, centre carpet line, wall labels, midnight clock, rule plaque
// ---------------------------------------------------------------------------------------------------------
function addBed(sc, x, z, { blanket, frame = '#8A5A3A', pillow = '#F4EFE2', trim = '#F2C230' } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); sc.add(g);
  P.blk(1.95, 0.42, 2.65, frame, 0, 0.21, 0, g, 0.06);
  P.blk(1.86, 0.22, 2.52, '#F1ECE2', 0, 0.52, 0, g, 0.10);
  P.blk(1.96, 0.16, 1.72, blanket, 0, 0.70, 0.38, g, 0.10);
  P.blk(1.98, 0.055, 0.14, trim, 0, 0.785, -0.46, g, 0.03);
  P.blk(1.04, 0.18, 0.58, pillow, 0, 0.72, -0.88, g, 0.10);
  P.blk(2.08, 1.15, 0.16, frame, 0, 0.58, -1.32, g, 0.08);
  [-0.96, 0.96].forEach((px) => { P.blk(0.15, 1.48, 0.15, frame, px, 0.74, -1.30, g, 0.04); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), new THREE.MeshStandardMaterial({ color: trim, roughness: 0.45 })); cap.position.set(px, 1.55, -1.30); g.add(cap); });
  return g;
}
let roomN = 0;
function mkRoom(E, o = {}) {
  const n = ++roomN;
  const K = TW.room(E, { kind: 'bedroom', time: 'night', wall: o.wall || '#584A86', floor: o.floor || '#7A4E33', w: 8.8, depth: 7, h: 3.8 });
  K.bed.visible = false; K.desk.visible = false; if (K.poster) K.poster.visible = false;
  const sc = K.scene;
  const lineMat = P.glow(o.lineCol || '#FFD23F', 1.55);
  P.blk(0.11, 0.022, 9.8, lineMat, 0, 0.021, -2.3, sc, 0.006);
  addBed(sc, -2.35, -4.55, { blanket: o.blanketL || '#D99A2B', trim: o.trimL || '#F2C230' });
  addBed(sc, 2.35, -4.55, { blanket: o.blanketR || '#7D55B8', trim: o.trimR || '#B48CF0' });
  const clock = P.makeWallClock(); clock.position.set(0, 2.0, -6.84); clock.scale.setScalar(1.28); sc.add(clock);
  const plaque = P.textPanel('s06plaque' + n, [o.plaque || 'SWAP AT MIDNIGHT'], { w: 3.8, h: 0.44, bg: '#14182E', fg: '#FFD43B', font: '900 58px Inter', border: '#FFD43B', emissive: 0.45 });
  plaque.position.set(0, 3.50, -6.86); sc.add(plaque);
  let labL = null, labR = null;
  if (o.labL) { const l = P.textPanel('s06labL' + n, [o.labL], { w: 1.6, h: 0.52, bg: o.labLbg || '#F2C230', fg: '#1A1626', font: '900 106px Inter', emissive: 0.28 }); l.position.set(-2.35, 2.32, -6.86); sc.add(l); labL = l; }
  if (o.labR) { const r = P.textPanel('s06labR' + n, [o.labR], { w: 1.6, h: 0.52, bg: o.labRbg || '#B48CF0', fg: '#1A1626', font: '900 106px Inter', emissive: 0.28 }); r.position.set(2.35, 2.32, -6.86); sc.add(r); labR = r; }
  return { ...K, sc, clock, lineMat, plaque, labL, labR };
}

const BX_L = -2.35, BX_R = 2.35, BZ = -5.12;

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o);
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.02);
  const cam = camera(36), kit = makeCameraKit(E, cam);

  const LOOK = {
    room: { bloom: 0.08, bloomThreshold: 0.94, exposure: 1.02, aperture: 0.0010, maxblur: 0.008, vignette: 0.26, grain: 0.009 },
    example: { bloom: 0.08, bloomThreshold: 0.94, exposure: 1.04, aperture: 0.0010, maxblur: 0.008, vignette: 0.24, grain: 0.009 },
    macro: { bloom: 0.06, bloomThreshold: 0.95, exposure: 1.06, aperture: 0.0012, maxblur: 0.007, vignette: 0.2, grain: 0.008 },
    dark: { bloom: 0.10, bloomThreshold: 0.92, exposure: 1.0, aperture: 0.0010, maxblur: 0.008, vignette: 0.34, grain: 0.011 },
  };
  const face = (p) => V3(p.group.position.x, p.group.position.y + p.height * 0.83, p.group.position.z);
  const rest = (p, x, y = 0.02, z = BZ, mood = 'sleepy', head = [0, 10, 0]) => {
    p.at(x, y, z).turn(0); p.set({ mood, blink: bio(0, 0), talk: 0, legs: 'sit', armL: POSE.down, armR: POSE.down, head, look: [0, 0], tears: 0 }); return p;
  };
  const sitUp = (p, x, y = 0.04, z = BZ) => { p.at(x, y, z).turn(0); return p; };

  // ---- sets + cast ----
  const N = mkRoom(E, { wall: '#584A86', floor: '#7A4E33', blanketL: '#D99A2B', trimL: '#F2C230', blanketR: '#7D55B8', trimR: '#B48CF0', labL: 'TESS', labR: 'WREN', plaque: 'SWAP AT MIDNIGHT' });
  const J = mkRoom(E, { wall: '#2F6068', floor: '#855638', blanketL: '#3D7FCC', trimL: '#8FC2FF', blanketR: '#C8483F', trimR: '#FFB199', labL: 'JONAH', labLbg: '#7FC8FF', plaque: 'SWAP AT MIDNIGHT' });
  const D = mkRoom(E, { wall: '#6E4A5C', floor: '#7B5038', blanketL: '#8A7C6A', trimL: '#D8C6A8', blanketR: '#75604F', trimR: '#C7B299', plaque: 'NO CROSSING AFTER 12' });
  const Y = mkRoom(E, { wall: '#3A5A4C', floor: '#855638', blanketL: '#4C9A5B', trimL: '#A8E6B0', blanketR: '#2F5D8A', trimR: '#8FC2FF', labL: 'PRIYA', labR: 'DEV', labLbg: '#9BE3A8', labRbg: '#8FC2FF', plaque: 'SWAP AT MIDNIGHT' });

  const tess = person('tess'), wren = person('wren'); [tess, wren].forEach((p) => N.sc.add(p.group));
  const jonah = person('jonah'), maya = person('maya'); [jonah, maya].forEach((p) => J.sc.add(p.group));
  const priya = person('priya'), dev = person('dev'); [priya, dev].forEach((p) => Y.sc.add(p.group));

  // main-room props
  const locket = makeLocket(); locket.scale.setScalar(2.0); N.sc.add(locket);
  const string = makeString(); N.sc.add(string); string.visible = false;
  N.locket = locket; N.string = string;
  const handLocketA = makeLocket(), handLocketB = makeLocket(); // held in hand (normalised by Blocky.hold)
  // extra set dressing: Priya's scarf knotted on the post (piece hanging on the left post) + her two halves
  const postScarf = makeScarfPiece(); postScarf.scale.set(1.15, 1.35, 1); postScarf.position.set(-3.28, 1.18, -5.70); postScarf.rotation.z = 0.15; Y.sc.add(postScarf);
  const priyaScarf = makeScarfPiece(); const socks = makeSocks();
  // Jonah's controller (pillow) + Maya's controller (hand)
  const pillowPad = makeController(); pillowPad.scale.setScalar(1.35); J.sc.add(pillowPad); pillowPad.position.set(-1.66, 0.915, -5.34); pillowPad.rotation.y = -0.35;
  const mayaPad = makeController();
  // score board in Jonah/Maya's room (in-world text prop)
  const score = P.textPanel('s06score', ['HIGH SCORE', 'MAYA 9,999'], { w: 2.4, h: 1.05, bg: '#10182E', fg: ['#7FC8FF', '#FFD43B'], font: '900 96px Inter', border: '#FFD43B', emissive: 0.5 });
  score.position.set(2.35, 2.42, -6.80); J.sc.add(score);
  // Smiths' dog
  const dog = makeDog(); dog.scale.setScalar(1.15); D.sc.add(dog);
  // make sure all unused people are hidden in sets where they do not appear
  dev.visible = false;

  // =====================================================================================================
  // S01 - L0 rule: crane down on the shared room, midnight clock, glowing centre line, both sides labelled
  // =====================================================================================================
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'crane down + in (wide, fov 46): shared room at midnight, clock 12:00, centre line glowing, TESS / WREN labels; Tess sits up holding the locket, Wren asleep', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      N.clock.userData.set(0, 0); N.locket.visible = true; N.string.visible = false;
      N.locket.position.set(-1.85, 0.96, -4.72); N.locket.rotation.set(0, 0, 0);
      sitUp(tess, BX_L, 0.03); rest(wren, BX_R, -0.08, BZ, 'sleepy', [0, 12, 0]);
      tess.set({ mood: 'worried', blink: bio(t, 0), talk: talk(t), armL: POSE.down, armR: POSE.hold, head: [0, -4, 0], look: [0, 0] });
      wren.set({ mood: 'sleepy', blink: 0, talk: 0, armL: POSE.down, armR: POSE.down, head: [0, 12, 0] });
      const mv = CAM.crane(V3(0, 1.45, -4.85), { id: 'S01', dur: d, az: -4, az1: 3, d: 12.6, d1: 11.7, h: 2.8, h1: 1.6, fov: 50, wide: true, aim: [0, 0.5, 0] });
      kit.shoot(N.sc, mv, lt / d, { ...LOOK.macro, keyWarm: 0.55, rimCool: 0.65 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S02 - L1 trade: push on the glowing line, locket crosses from left to right as "belongs to the other one"
  // =====================================================================================================
  { const st = cut(1);
    add({ id: 'S02', at: st, note: 'high push on the centre line: the locket slides from Tess side to Wren side; glow line, labels and clock stay in frame', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      N.clock.userData.set(0, 0); N.string.visible = false; N.locket.visible = true;
      tess.set({ mood: 'worried', blink: bio(t, 0), talk: 0, armL: POSE.forward, armR: POSE.hold, legs: 'sit', head: [0, 8, 0] });
      rest(wren, BX_R, -0.08, BZ, 'sleepy', [0, 12, 0]);
      const k = eio(clamp((lt - d * 0.28) / (d * 0.42)));
      N.locket.position.set(lerp(-0.62, 0.62, k), 0.16 + 0.10 * Math.sin(Math.PI * k), -4.15);
      N.locket.rotation.set(0, k * 0.8, 0);
      const mv = CAM.push(V3(0, 0.6, -4.15), { id: 'S02', dur: d, az: 2, az1: -2, d: 12.2, d1: 11.0, h: 2.2, h1: 1.2, fov: 50, wide: true, aim: [-0.1, 0.4, 0] });
      kit.shoot(N.sc, mv, lt / d, { ...LOOK.macro, keyWarm: 0.45, rimCool: 0.7 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S03 - L2 Jonah: push in on Jonah asleep, his glowing controller under the pillow
  // =====================================================================================================
  { const st = cut(2);
    add({ id: 'S03', at: st, note: 'push-in on Jonah asleep with the controller on his pillow (in-world prop; JONAH / MAYA labels, clock 7:05)', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      J.clock.userData.set(7, 5); J.sc.visible = true;
      rest(jonah, BX_L, -0.10, BZ, 'sleepy', [0, 12, 0]); rest(maya, BX_R, -0.10, BZ, 'sleepy', [0, 12, 0]);
      jonah.set({ mood: 'sleepy', blink: 0, talk: 0, armL: POSE.down, armR: POSE.hold, head: [0, 12, 0] });
      const pulse = 0.9 + 0.25 * Math.sin(lt * 9);
      pillowPad.scale.setScalar(1.35 + 0.06 * pulse); pillowPad.rotation.y = -0.35 + 0.06 * Math.sin(lt * 3);
      const mv = CAM.push(V3(-2.35, 1.0, -5.12), { id: 'S03', dur: d, az: 8, az1: 5, d: 5.8, d1: 4.2, h: 2.1, h1: 1.4, fov: 42, aim: [0.35, -0.2, 0] });
      kit.shoot(J.sc, mv, lt / d, { ...LOOK.example, keyWarm: 0.5, rimCool: 0.75 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S04 - L3 Maya: orbit on Maya sitting up with the controller, HIGH SCORE board behind her
  // =====================================================================================================
  { const st = cut(3);
    add({ id: 'S04', at: st, note: 'orbit reveal on Maya (smug, controller up) with the in-world HIGH SCORE / MAYA 9,999 board; Jonah asleep left', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      J.clock.userData.set(7, 6);
      rest(jonah, BX_L, -0.10, BZ, 'sleepy', [0, 12, 0]);
      sitUp(maya, BX_R, 0.04); const up = eio(clamp(lt / 0.45));
      maya.hold('L', mayaPad);
      const k = eio(clamp(lt / d));
      if (lt > d * 0.15) maya.set({ mood: lt > d * 0.6 ? 'grin' : 'smug', blink: bio(t, 1), talk: talk(t), armL: [92 + 18 * up, 10], armR: [120 + 30 * k, 22], head: [-4, 6, -7], look: [-0.4, 0.2] });
      else maya.set({ mood: 'sleepy', blink: 0, talk: 0, armL: POSE.down, armR: POSE.down, head: [0, 10, 0] });
      const mv = CAM.orbit(V3(2.35, 1.1, -5.12), { id: 'S04', dur: d, az0: -3, az1: 6, d: 6.4, d1: 6.2, h: 1.45, h1: 1.2, fov: 42, aim: [0.2, -0.65, 0] });
      kit.shoot(J.sc, mv, lt / d, { ...LOOK.example, keyWarm: 0.7, rimCool: 0.6 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S05 - L4 Smiths' dog: low push on the dog stopping dead at the glowing line, clock 12:00
  // =====================================================================================================
  { const st = cut(4);
    add({ id: 'S05', at: st, note: 'low push-in on the blocky Smiths dog trembling at the glowing carpet line; NO CROSSING AFTER 12 plaque and clock 12:00', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      D.clock.userData.set(0, 0);
      const tr = Math.sin(lt * 38) * 0.012 * (1 - 0.4 * clamp(lt / d));
      dog.position.set(-0.42 + tr, 0, -3.95); dog.rotation.y = 0.06 * Math.sin(lt * 9);
      const mv = CAM.push(V3(-0.25, 0.6, -4.0), { id: 'S05', dur: d, az: 3, az1: -2, d: 11.6, d1: 10.2, h: 1.5, h1: 0.8, fov: 50, wide: true, aim: [0.15, 0.5, 0] });
      kit.shoot(D.sc, mv, lt / d, { ...LOOK.example, keyWarm: 0.42, rimCool: 0.95 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S06 - L5 Priya tying the scarf: push toward Priya at the bedpost, scarf knotted on the post
  // =====================================================================================================
  { const st = cut(5);
    add({ id: 'S06', at: st, note: 'push on Priya (Year Nine, green jumper) tying her scarf to the bedpost; postScarf prop, PRIYA / DEV labels, clock 11:59', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      Y.clock.userData.set(11, 59);
      rest(dev, BX_R, -0.10, BZ, 'sleepy', [0, 12, 0]);
      sitUp(priya, BX_L, 0.03); priya.turn(-22);
      const tie = eio(clamp(lt / (d * 0.7)));
      priya.set({ mood: lt > d * 0.6 ? 'worried' : 'determined', blink: bio(t, 2), talk: talk(t), armL: [88 + 28 * tie, 28], armR: [72 + 24 * tie, 8], legs: 'sit', head: [-6, 8, 0], look: [-0.6, 0.2] });
      postScarf.position.set(-3.28, 1.18 + 0.02 * Math.sin(lt * 11), -5.70);
      const mv = CAM.push(V3(-2.35, 1.05, -5.12), { id: 'S06', dur: d, az: 9, az1: 1, d: 5.8, d1: 4.6, h: 1.9, h1: 1.5, fov: 42, aim: [-0.15, -0.3, 0] });
      kit.shoot(Y.sc, mv, lt / d, { ...LOOK.example, keyWarm: 0.6, rimCool: 0.7 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S07 - L6/L7 Priya wakes holding half a scarf and her brother's socks: high orbit, shock face
  // =====================================================================================================
  { const st = cut(6);
    add({ id: 'S07', at: st, note: 'high-angle orbit on Priya sitting up with half the scarf (L) and her brother\'s socks (R), shock; clock 12:01', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      Y.clock.userData.set(0, 1);
      rest(dev, BX_R, -0.10, BZ, 'sleepy', [0, 12, 0]);
      sitUp(priya, BX_L, 0.04); priya.turn(0);
      priya.hold('L', priyaScarf); priya.hold('R', socks);
      priya.set({ mood: 'shock', blink: bio(t, 2), talk: talk(t), armL: [128 + 8 * Math.sin(lt * 7), 26], armR: [118, 20], legs: 'sit', head: [0, 8, 0], look: [0, 0.1] });
      const mv = CAM.orbit(V3(-2.35, 1.2, -5.12), { id: 'S07', dur: d, az0: -9, az1: 7, d: 5.8, d1: 5.2, h: 3.0, h1: 1.8, fov: 42, aim: [-0.25, -0.3, 0] });
      kit.shoot(Y.sc, mv, lt / d, { ...LOOK.example, keyWarm: 0.55, rimCool: 0.75 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S08 - L7 "But me?" : snap push on Tess in bed, worried, looking straight down the lens
  // =====================================================================================================
  { const st = cut(7);
    add({ id: 'S08', at: st, note: 'eye-level snap push on Tess in bed, worried, direct look; "But me?" plays on a held face', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      N.clock.userData.set(11, 59); N.string.visible = false; N.locket.visible = true;
      N.locket.position.set(-1.87, 0.98, -4.70);
      sitUp(tess, BX_L, 0.05); rest(wren, BX_R, -0.08, BZ, 'sleepy', [0, 12, 0]);
      const k = eio(clamp(lt / d));
      tess.set({ mood: k > 0.35 ? 'scared' : 'worried', blink: bio(t, 0), talk: talk(t), armL: POSE.down, armR: POSE.hold, legs: 'sit', head: [0, 0, 0], look: [0, 0.08] });
      const mv = CAM.push(V3(-2.35, 1.18, -5.12), { id: 'S08', dur: d, az: 7, az1: 2, d: 5.5, d1: 4.2, h: 2.0, h1: 1.4, fov: 40, aim: [0.1, -0.25, 0] });
      kit.shoot(N.sc, mv, lt / d, { ...LOOK.dark, keyWarm: 0.7, rimCool: 0.9 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S09 - L8 Tess + Wren: orbit reveal of the two sides, labels overhead, clock 11:58
  // =====================================================================================================
  { const st = cut(8);
    add({ id: 'S09', at: st, note: 'orbit reveal on the shared room: Tess awake holding the locket on TESS side, Wren asleep on WREN side; labels + clock 11:58', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      N.clock.userData.set(11, 58); N.string.visible = false; N.locket.visible = true;
      N.locket.position.set(-1.82, 0.99, -4.70); N.locket.rotation.set(0, 0, 0.1);
      sitUp(tess, BX_L, 0.04); rest(wren, BX_R, -0.08, BZ, 'sleepy', [0, 12, 0]);
      tess.set({ mood: 'worried', blink: bio(t, 0), talk: talk(t), armL: POSE.down, armR: POSE.hold, legs: 'sit', head: [0, -12, 0], look: [-0.6, 0] });
      const mv = CAM.orbit(V3(0, 1.4, -4.85), { id: 'S09', dur: d, az0: -7, az1: 7, d: 12.8, d1: 11.8, h: 2.1, h1: 1.6, fov: 50, wide: true, aim: [0.1, 0.5, 0] });
      kit.shoot(N.sc, mv, lt / d, { ...LOOK.room, keyWarm: 0.55, rimCool: 0.7 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S10 - L9 locket crosses: tracking shot alongside the locket as it floats from Tess side to Wren side
  // =====================================================================================================
  { const st = cut(9);
    add({ id: 'S10', at: st, note: 'lateral track following the locket across the room from Tess side to Wren side at midnight; clock 12:00, both beds in frame', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      N.clock.userData.set(0, 0); N.string.visible = false; N.locket.visible = true;
      rest(tess, BX_L, 0.03, BZ, 'sleepy', [0, 10, 0]); rest(wren, BX_R, -0.06, BZ, 'sleepy', [0, 12, 0]);
      const k = eio(clamp(lt / d));
      N.locket.position.set(lerp(-2.22, 2.22, k), 0.98 + 0.46 * Math.sin(Math.PI * k), -4.86);
      N.locket.rotation.set(0, k * 1.6, 0.22 * Math.sin(k * Math.PI * 2));
      const mv = CAM.track(V3(-1.95, 1.05, -5.0), V3(1.95, 1.05, -5.0), { id: 'S10', dur: d, az: -2, arc: 4, d: 21.4, hRel: 0.7, fov: 50, wide: true, aim: [-0.04, 0.2, 0] });
      kit.shoot(N.sc, mv, lt / d, { ...LOOK.macro, keyWarm: 0.7, rimCool: 0.7 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S11 - L10 Tess ties the string: push on Tess, determined, string from her wrist to the locket
  // =====================================================================================================
  { const st = cut(10);
    add({ id: 'S11', at: st, note: 'push on Tess tying the red string from her wrist to the locket; determined face, Wren asleep behind; clock 11:59', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      N.clock.userData.set(11, 59); N.locket.visible = true; N.string.visible = true;
      rest(wren, BX_R, -0.08, BZ, 'sleepy', [0, 12, 0]);
      sitUp(tess, BX_L, 0.05);
      const k = eio(clamp(lt / (d * 0.65)));
      N.locket.position.set(-1.86 + 0.05 * k, 0.99 + 0.06 * k, -4.68);
      N.locket.rotation.set(0.15, 0.15, 0.25 + 0.15 * Math.sin(lt * 4));
      const wrist = V3(-2.10, 1.02 + 0.02 * k, -4.82), lock = V3(-1.88, 1.02 + 0.06 * k, -4.72);
      N.string.userData.setEnds(wrist, lock);
      tess.set({ mood: k > 0.5 ? 'determined' : 'worried', blink: bio(t, 0), talk: talk(t), armL: [58 + 10 * k, 10], armR: [84 + 10 * k, -6], legs: 'sit', head: [0, 6, 0], look: [0.25, -0.3] });
      const mv = CAM.push(V3(-2.35, 1.15, -5.12), { id: 'S11', dur: d, az: -3, az1: 5, d: 5.8, d1: 5.2, h: 2.3, h1: 1.5, fov: 42, aim: [0.05, -0.3, 0] });
      kit.shoot(N.sc, mv, lt / d, { ...LOOK.room, keyWarm: 0.75, rimCool: 0.85 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S12 - L11 midnight swap: track Tess dragged across the line by the taut string; Wren sits up holding it
  // =====================================================================================================
  { const st = cut(11);
    add({ id: 'S12', at: st, note: 'lateral track: at midnight the swap drags Tess across the glowing line on the string; Wren sits up in bed holding the other end; clock 12:00', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      N.clock.userData.set(0, 0); N.locket.visible = true; N.string.visible = true;
      const k = eio(clamp(lt / (d * 0.86)));
      const tx = lerp(-0.95, 1.05, k), tz = -3.78;
      tess.at(tx, 0.04, tz).turn(-4);
      tess.set({ mood: 'shock', blink: bio(t, 0), talk: talk(t), armL: [52, 18], armR: [118 + 6 * Math.sin(lt * 15), 4], legs: 'sit', lean: 14, head: [0, -2, 0], look: [-0.2, 0.1] });
      // Wren sits up on her side, arm stretched across the room, holding the string
      sitUp(wren, BX_R, 0.06); wren.set({ mood: 'smug', blink: bio(t, 1), talk: 0, armL: [96, 12], armR: [50, 16], legs: 'sit', head: [0, -16, 0], look: [-0.7, 0] });
      N.locket.position.set(tx + 0.26, 1.01, tz - 0.06); N.locket.rotation.set(0.1, 0.2, 0.2);
      N.string.userData.setEnds(V3(tx + 0.10, 1.02, tz - 0.02), V3(1.92, 1.21, -4.82));
      const mv = CAM.track(V3(-0.62, 0.98, -3.78), V3(0.88, 0.98, -3.78), { id: 'S12', dur: d, az: 0, arc: 2, d: 13.6, hRel: 0.3, fov: 50, wide: true, aim: [0.05, 0.3, 0] });
      kit.shoot(N.sc, mv, lt / d, { ...LOOK.room, keyWarm: 0.65, rimCool: 0.85 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S13 - L12 Wren was already holding the other end: push on Wren, smug, string in one hand, locket in the other
  // =====================================================================================================
  { const st = cut(12);
    add({ id: 'S13', at: st, note: 'push on Wren (smug, sitting up on her side): left hand holds the taut string leading off-frame to Tess, right hand holds the locket', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      N.clock.userData.set(0, 0); N.locket.visible = false; N.string.visible = true;
      sitUp(wren, BX_R, 0.06); wren.hold('R', handLocketA);
      const k = eio(clamp(lt / d));
      wren.set({ mood: k > 0.45 ? 'grin' : 'smug', blink: bio(t, 1), talk: talk(t), armL: [100, 14], armR: [82, -6], legs: 'sit', head: [0, -10, -4], look: [0.5, 0] });
      N.string.userData.setEnds(V3(1.92, 1.21, -4.82), V3(-0.15, 1.00, -3.95));
      const mv = CAM.push(V3(2.35, 1.056, -5.12), { id: 'S13', dur: d, az: 16, az1: 8, d: 5.0, d1: 4.8, h: 2.2, h1: 1.5, fov: 41, aim: [0.2, -0.25, 0] });
      kit.shoot(N.sc, mv, lt / d, { ...LOOK.dark, keyWarm: 0.7, rimCool: 0.95 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S14 - L13 quote: tight orbit on Wren delivering "You left yourself on your side"; locket in her fist
  // =====================================================================================================
  { const st = cut(13);
    add({ id: 'S14', at: st, note: 'tight orbit on Wren delivering the quote, smug, locket held up in her right fist; string still taut in her left hand', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      N.clock.userData.set(0, 0); N.locket.visible = false; N.string.visible = true;
      sitUp(wren, BX_R, 0.06); wren.hold('R', handLocketA);
      const k = eio(clamp(lt / d));
      wren.set({ mood: 'smug', blink: bio(t, 1), talk: talk(t, 1), armL: [100, 14], armR: [96 + 8 * k, -4], legs: 'sit', head: [0, -8 - 4 * k, -6], look: [0.45, 0.05] });
      N.string.userData.setEnds(V3(1.92, 1.21, -4.82), V3(-0.15, 1.00, -3.95));
      const mv = CAM.orbit(V3(2.35, 1.15, -5.12), { id: 'S14', dur: d, az0: 18, az1: -3, d: 6.2, d1: 6.1, h: 2.0, h1: 1.4, fov: 40, aim: [0.4, -0.55, 0] });
      kit.shoot(N.sc, mv, lt / d, { ...LOOK.dark, keyWarm: 0.8, rimCool: 1.0 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S15 - L14 rule echo: crane up + back. Wren is now in Tess's bed (left) with the locket; Tess on the floor
  //             on Wren's side, holding the string; labels, line and clock 12:01 spell out "for good".
  // =====================================================================================================
  { const st = cut(14);
    add({ id: 'S15', at: st, note: 'crane up + back (wide, fov 46): Wren sits in TESS bed with the locket, Tess on the floor on the right side holding the string; clock 12:01; rule echo', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      N.clock.userData.set(0, 1); N.locket.visible = true; N.string.visible = true;
      // Wren in Tess's old bed (left), smug, locket on her lap; Tess on the floor by Wren's old bed (right)
      sitUp(wren, BX_L, 0.05); wren.hold('R', null);
      wren.set({ mood: 'grin', blink: bio(t, 1), talk: 0, armL: [74, 10], armR: [90, -12], legs: 'sit', head: [0, 8, -5], look: [0.4, 0] });
      const k = eio(clamp(lt / d));
      tess.at(1.28, 0.04, -3.72).turn(-14);
      tess.set({ mood: 'cry', blink: bio(t, 0), talk: 0, tears: 1, tearPh: (lt * 0.7) % 1, armL: [34, 20], armR: [78, 4], legs: 'sit', lean: 10, head: [0, 16, 0], look: [0.3, 0.2] });
      N.locket.position.set(-1.80, 0.99, -4.68); N.locket.rotation.set(0.1, 0.3, 0.15);
      N.string.userData.setEnds(V3(1.44, 0.95, -3.86), V3(-1.85, 1.16, -4.80));
      const mv = CAM.craneUp(V3(0, 1.3, -4.6), { id: 'S15', dur: d, az: 2, az1: -1, d: 12.2, d1: 13.6, h: 1.5, h1: 3.2, fov: 50, wide: true, aim: [-0.08, 0.1, 0] });
      kit.shoot(N.sc, mv, lt / d, { ...LOOK.room, keyWarm: 0.5, rimCool: 0.85 }, t, d);
      blit();
    } }); }

  // =====================================================================================================
  // S16 - L15 "For good.": slow push on Tess crying on the floor, string on her wrist leading out of frame
  // =====================================================================================================
  { const st = cut(15);
    add({ id: 'S16', at: st, note: 'slow push on Tess on the floor, crying, string still on her wrist leading off-frame to Wren; held face, no logo card', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      N.clock.userData.set(0, 1); N.locket.visible = true; N.string.visible = true;
      sitUp(wren, BX_L, 0.05); wren.set({ mood: 'smug', blink: bio(t, 1), talk: 0, armL: POSE.forward, armR: POSE.hold, legs: 'sit', head: [0, 8, 0] });
      tess.at(1.28, 0.04, -3.72).turn(-10);
      const k = eio(clamp(lt / d));
      tess.set({ mood: k > 0.3 ? 'cry' : 'scared', blink: bio(t, 0), talk: 0, tears: 1, tearPh: (lt * 0.8) % 1, armL: [34, 20], armR: [70, 4], legs: 'sit', lean: 8, head: [0, 6 + 6 * k, 0], look: [0.3, 0.25] });
      N.plaque.visible = false; N.clock.visible = false; if (N.labL) N.labL.visible = false; if (N.labR) N.labR.visible = false;
      N.locket.position.set(-1.80, 0.99, -4.68);
      N.string.userData.setEnds(V3(1.46, 0.95, -3.86), V3(-1.85, 1.16, -4.80));
      const mv = CAM.push(V3(1.28, 1.05, -3.86), { id: 'S16', dur: d, az: 16, az1: 2, d: 5.0, d1: 4.2, h: 1.7, h1: 1.2, fov: 42, aim: [0, -0.4, 0] });
      kit.shoot(N.sc, mv, lt / d, { ...LOOK.dark, keyWarm: 0.85, rimCool: 0.9 }, t, d);
      N.plaque.visible = true; N.clock.visible = true; if (N.labL) N.labL.visible = true; if (N.labR) N.labR.visible = true;
      blit();
    } }); }

  return { shots: S, cues: CUES, camReport: () => kit.report() };
}

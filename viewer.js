/* 3D PC viewer. All part geometry is in real millimetres.
   Axes: x = rear to front, y = up, z = motherboard towards the glass side.

   Every part is generated from its catalogue entry (see `size` in script.js).
   To use a real product model, add  model: 'models/file.glb'  to that entry:
   - metres, y up, turned to match the axes above
   - origin at the mount point that place() returns for that part
   - name a material "RGB" to follow the lighting colour, "Finish" to follow the case finish */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const MM = 0.01; // scene units per millimetre
const TAU = Math.PI * 2;

/* ---------- Materials (shared, so finish and lighting change without rebuilding) ---------- */
const std = o => new THREE.MeshStandardMaterial(o);
const M = {
  finish: std({ roughness: .5, metalness: .35 }),
  finishIn: std({ roughness: .62, metalness: .3 }),
  fanFrame: std({ roughness: .6 }),
  fanBlade: std({ roughness: .5, side: THREE.DoubleSide }),
  beige: std({ color: '#d9c3a0', roughness: .6 }),
  brown: std({ color: '#6a3a28', roughness: .55, side: THREE.DoubleSide }),
  cable: std({ roughness: .85 }),
  rgb: std({ roughness: .5 }),
  blade: new THREE.MeshPhysicalMaterial({ roughness: .35, side: THREE.DoubleSide, transparent: true, opacity: .82 }),
  black: std({ color: '#141618', roughness: .55, metalness: .25 }),
  shroud: std({ color: '#202326', roughness: .42, metalness: .55 }),
  gun: std({ color: '#3b4044', roughness: .36, metalness: .9 }),
  alu: std({ color: '#b9bec2', roughness: .32, metalness: 1 }),
  steel: std({ color: '#8d9397', roughness: .4, metalness: 1 }),
  copper: std({ color: '#c98a62', roughness: .28, metalness: 1 }),
  gold: std({ color: '#d9b25a', roughness: .3, metalness: 1 }),
  rubber: std({ color: '#0b0c0d', roughness: .9 }),
  gpuBlade: std({ color: '#1b1e20', roughness: .45, side: THREE.DoubleSide }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#0c1214', roughness: .03, transparent: true, opacity: .1, clearcoat: 1, depthWrite: false }),
  mirror: std({ color: '#050607', roughness: .08, metalness: .4 })
};
for (const m of Object.values(M)) m.userData.shared = true;

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const meshAlpha = canvasTexture(128, 128, (g, w) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, w);
  g.fillStyle = '#000';
  for (const [x, y] of [[32, 32], [96, 32], [0, 96], [64, 96], [128, 96]]) { g.beginPath(); g.arc(x, y, 22, 0, TAU); g.fill(); }
});
meshAlpha.colorSpace = THREE.NoColorSpace;
meshAlpha.wrapS = meshAlpha.wrapT = THREE.RepeatWrapping;
meshAlpha.repeat.set(1 / 7, 1 / 7); // uv is in mm, holes about 3 mm apart
M.mesh = std({ roughness: .5, metalness: .35, alphaMap: meshAlpha, transparent: true, side: THREE.DoubleSide, depthWrite: false });
const grain = canvasTexture(256, 512, (g, w, h) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(60,30,10,${.04 + (i * 37 % 11) / 70})`; g.fillRect(i * 71 % w, 0, 1 + i % 3, h); }
});
M.wood = std({ map: grain, roughness: .6 });
M.wood.userData.shared = true;
const finTex = canvasTexture(64, 64, (g, w) => {
  g.fillStyle = '#17191b'; g.fillRect(0, 0, w, w);
  g.fillStyle = '#4a5054'; for (let i = 0; i < 64; i += 16) g.fillRect(i, 0, 5, w);
});
finTex.wrapS = finTex.wrapT = THREE.RepeatWrapping;
finTex.repeat.set(50, 1);
M.fins = std({ map: finTex, roughness: .5, metalness: .7 });
M.mesh.userData.shared = M.fins.userData.shared = true;

/* ---------- Geometry helpers ---------- */
function add(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = !mat.transparent;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
/* Box from its lowest corner; r rounds the edges */
function box(parent, mat, [x, y, z], [w, h, d], r = 0) {
  const geo = r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d);
  return add(parent, geo, mat, x + w / 2, y + h / 2, z + d / 2);
}
function roundRect(x, y, w, h, r, Type = THREE.Shape) {
  const s = new Type();
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
const hole = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, TAU, true); return p; };
const slab = (shape, depth, bevel = 0) => new THREE.ExtrudeGeometry(shape, {
  depth: depth - bevel * 2, curveSegments: 32, bevelEnabled: !!bevel, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 2 });
/* Turn a flat shape: 'top' maps shape (a,b) to (x,z), 'end' maps it to (z,y) */
function face(mesh, dir) {
  if (dir === 'top') mesh.rotation.x = Math.PI / 2;
  if (dir === 'end') mesh.rotation.y = -Math.PI / 2;
  return mesh;
}
function tube(parent, mat, points, r, segments = 40) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  return add(parent, new THREE.TubeGeometry(curve, segments, r, 8), mat);
}
/* Row of sleeved wires; the row direction turns from a to b along the way */
function wires(parent, points, n, a, b, r = 1.8) {
  for (let i = 0; i < n; i++) {
    const k = (i - (n - 1) / 2) * r * 2.15;
    tube(parent, M.cable, points.map((p, j) => { const t = j / (points.length - 1); return p.map((v, c) => v + k * (a[c] * (1 - t) + b[c] * t)); }), r, 28);
  }
}
function plates(parent, mat, size, count, at) {
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(...size), mat, count), m = new THREE.Matrix4();
  for (let i = 0; i < count; i++) mesh.setMatrixAt(i, m.makeTranslation(...at(i)));
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
}
/* Printed text on a transparent plane */
function label(parent, lines, w, h, { color = '#d9dee0', align = 'left', bg = null, weight = 600 } = {}) {
  const map = canvasTexture(1024, Math.max(16, Math.round(1024 * h / w)), (g, W, H) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); }
    g.fillStyle = color; g.textBaseline = 'middle'; g.textAlign = align;
    const row = H / lines.length;
    lines.forEach((text, i) => {
      let size = row * .74;
      g.font = `${weight} ${size}px Archivo, Arial, sans-serif`;
      const wide = g.measureText(text).width;
      if (wide > W * .94) { size *= W * .94 / wide; g.font = `${weight} ${size}px Archivo, Arial, sans-serif`; }
      g.fillText(text, align === 'center' ? W / 2 : W * .03, row * (i + .54));
    });
  });
  const m = add(parent, new THREE.PlaneGeometry(w, h), std({ map, transparent: !bg, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.castShadow = false;
  return m;
}
const shortName = n => n.replace(/ \d+ GB$/, '').replace(/^(GeForce|Radeon|AMD|Intel) /, '');

/* ---------- Fans ---------- */
function bladeGeometry(r0, r1, n, depth, sweep, fill) {
  const pos = [], idx = [], U = 9, V = 6;
  for (let b = 0; b < n; b++) for (let u = 0; u <= U; u++) for (let v = 0; v <= V; v++) {
    const k = u / U, r = r0 + (r1 - r0) * k, t = v / V - .5;
    const a = b * TAU / n + sweep * k ** 1.4 + t * TAU / n * fill * (1 - .12 * k);
    pos.push(Math.cos(a) * r, Math.sin(a) * r, -t * depth * (1 - .3 * k) + Math.sin((t + .5) * Math.PI) * depth * .12);
    if (u < U && v < V) { const i = pos.length / 3 - 1; idx.push(i, i + V + 1, i + 1, i + 1, i + V + 1, i + V + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const fanFrame = roundRect(-60, -60, 120, 120, 9);
fanFrame.holes.push(hole(0, 0, 57), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => hole(x * 52.5, y * 52.5, 2.4)));
const G = {
  frame: slab(fanFrame, 25, .8), blades: bladeGeometry(18, 54, 9, 19, .55, .92),
  ring: new THREE.TorusGeometry(56.6, 1.7, 10, 72), hub: new THREE.CylinderGeometry(19, 19, 20, 40).rotateX(Math.PI / 2),
  cap: new THREE.CylinderGeometry(14, 14, .8, 40).rotateX(Math.PI / 2),
  gpuBlades: bladeGeometry(17, 46, 11, 11, .5, .95), gpuRing: new THREE.TorusGeometry(46.5, 1.2, 8, 72)
};
for (const g of Object.values(G)) g.userData.shared = true;
/* Case fan, centred, blowing along z. look: lit | plain | black | noctua */
const FAN = {
  lit: [M.fanFrame, M.blade, M.rgb], plain: [M.fanFrame, M.fanBlade, null],
  black: [M.black, M.gpuBlade, null], noctua: [M.beige, M.brown, null]
};
function fan(parent, x, y, z, dir, look = 'lit', size = 120) {
  const f = new THREE.Group(), [frame, blade, ring] = FAN[look];
  f.position.set(x, y, z);
  if (dir === 'x') f.rotation.y = Math.PI / 2;
  if (dir === 'y') f.rotation.x = Math.PI / 2;
  f.scale.set(size / 120, size / 120, 1);
  add(f, G.frame, frame, 0, 0, -11.7);
  add(f, G.blades, blade).castShadow = false;
  add(f, G.hub, look === 'noctua' ? M.brown : frame);
  for (const s of [-1, 1]) {
    if (ring) add(f, G.ring, ring, 0, 0, s * 11.4).castShadow = false;
    add(f, G.cap, look === 'noctua' ? M.beige : M.gun, 0, 0, s * 10.3);
  }
  for (let i = 0; i < 4; i++) { const s = add(f, new THREE.BoxGeometry(40, 3, 2), frame); s.position.set(Math.cos(i * TAU / 4) * 38, Math.sin(i * TAU / 4) * 38, -11); s.rotation.z = i * TAU / 4; }
  parent.add(f);
}

/* ---------- Where everything sits, per case ---------- */
function layout(c, board) {
  const [L, H, W] = c.size, psu = c.look.psu ?? 'bottom';
  const top = psu === 'back' ? 365 : psu === 'front' ? 274 : 435;
  const bz = psu === 'back' ? W - 180 : Math.min(60, Math.max(18, W - c.cooler - 12)), bx = 8;
  return { L, H, W, psu, top, bx, bz, boardY: top - (board.form === 'mATX' ? 244 : 305), cpu: [bx + 95, top - 85, bz + 8], slotY: top - 175 };
}
function place(key, l) {
  return {
    case: [0, 0, 0], glass: [0, 0, 0], cables: [0, 0, 0],
    board: [l.bx, l.boardY, l.bz], cpu: l.cpu, cooler: [l.cpu[0], l.cpu[1], l.cpu[2] + 5],
    ram: [l.bx + 169.5, l.top - 152, l.bz + 6], ssd: [l.bx + 72, l.slotY + 14, l.bz + 6],
    gpu: [l.bx, l.slotY, l.bz + 4],
    psu: { bottom: [6, 21, l.W - 160], back: [l.L - 330, 190, 5], front: [l.L - 156, 145, l.bz + 6] }[l.psu]
  }[key];
}
const EXPLODE = { glass: [0, 0, 760], board: [0, 0, 240], cpu: [0, 0, 330], ssd: [0, 0, 330], ram: [40, 0, 360], cooler: [0, 90, 470], gpu: [60, -60, 440], psu: [-40, 0, 330] };
const explodeOf = (k, l) => k === 'psu' && l.psu !== 'bottom' ? [330, l.psu === 'back' ? -150 : 0, 480] : EXPLODE[k];

/* ---------- Generated parts ---------- */
const build = {
  case(c, l) {
    const g = new THREE.Group(), { L, H, W } = l, { front, chin = 0, lower = 0, fans, slats = 10 } = c.look;
    const lit = where => fans.lit === 'all' || fans.lit === where ? 'lit' : 'plain';
    const cyl = (r, h) => new THREE.CylinderGeometry(r, r, h, 32);
    /* Panel with a mesh window: outer size a × b */
    const vented = (a, b, inset, dir, x, y, z, frame = M.finish, depth = 3) => {
      const s = roundRect(0, 0, a, b, 3), [i0, i1, j0, j1] = inset;
      s.holes.push(roundRect(i0, j0, a - i0 - i1, b - j0 - j1, 6, THREE.Path));
      face(add(g, slab(s, depth, .6), frame, x, y, z), dir);
      const m = face(add(g, new THREE.ShapeGeometry(roundRect(i0 - 1, j0 - 1, a - i0 - i1 + 2, b - j0 - j1 + 2, 6)), M.mesh, x, y, z), dir);
      m.position.add(dir === 'top' ? new THREE.Vector3(0, -1.5, 0) : new THREE.Vector3(1.5 - depth, 0, 0));
      m.castShadow = false;
    };
    box(g, M.finish, [0, 15, 0], [L, 3, W], 1);
    box(g, M.finish, [0, 15, 0], [L, H - 15, 3], 1);
    vented(L, W, [28, 55, 22, 14], 'top', 0, H, 0);
    /* Rear panel with real openings */
    const rs = fans.rear ?? 120, fanY = H - 62 - rs / 2, fanZ = W - rs / 2 - 11;
    const rear = roundRect(0, 15, W, H - 15, 2);
    rear.holes.push(hole(fanZ, fanY, rs / 2 - 5), roundRect(l.bz + 3, l.top - 168, 40, 158, 1, THREE.Path));
    if (l.psu === 'bottom') rear.holes.push(roundRect(W - 152, 26, 134, 78, 2, THREE.Path));
    face(add(g, slab(rear, 2), M.finish, 2, 0, 0), 'end');
    for (let i = 0; i < 4; i++) box(g, M.steel, [-1, l.slotY - 10 - i * 20.3, l.bz + 22], [1.5, 15, 100]);
    for (let i = 1; i < 4; i++) add(g, new THREE.TorusGeometry(i * 14, .8, 6, 48), M.steel, 0, fanY, fanZ).rotation.y = Math.PI / 2;
    for (const r of [0, Math.PI / 2]) { const s = add(g, new THREE.BoxGeometry(1.5, rs - 8, 1.5), M.steel, 0, fanY, fanZ); s.rotation.x = r; }
    if (fans.rear) fan(g, 16, fanY, fanZ, 'x', lit('rear'), rs);
    /* Tray, grommets and PSU cover */
    box(g, M.finishIn, [2, 15, l.bz - 12], [front === 'glass' ? L - 134 : L - 40, H - 20, 2]);
    for (const y of [l.top - 125, l.top - 225]) box(g, M.rubber, [l.bx + 254, y, l.bz - 11], [22, 80, 2.5], 1);
    if (l.psu === 'bottom') {
      const coverL = L - 52;
      box(g, M.finishIn, [2, 113, l.bz - 10], [coverL, 2, W - l.bz + 4], .8);
      box(g, M.finishIn, [2, 18, W - 8], [coverL, 96, 2], .8);
      for (let i = 0; i < (fans.floor ?? 0); i++) fan(g, 95 + i * 124, 128, W / 2 + 18, 'y', 'plain');
    }
    if (lower) box(g, M.finish, [1, 16, W], [L - (front === 'woodframe' ? 30 : 2), lower, 4], 1.2);
    /* Frame edges on the glass side */
    box(g, M.finish, [0, 15, W - 7], [L, 9, 7], 1.5);
    box(g, M.finish, [0, H - 9, W - 7], [L, 9, 7], 1.5);
    box(g, M.finish, [0, 15, W - 7], [9, H - 15, 7], 1.5);
    if (front !== 'glass') box(g, M.finish, [L - 12, 15, W - 7], [9, H - 15, 7], 1.5);
    /* Front */
    const fh = H - 15 - chin;
    if (front === 'glass') {
      const pane = box(g, M.glass, [L - 1, 22, l.bz - 4], [4, H - 28, W - l.bz + 4]); pane.castShadow = false; pane.renderOrder = 3;
      box(g, M.finish, [L - 5, 15, 0], [8, H - 15, l.bz - 4], 2);
      for (let i = 0; i < fans.side; i++) fan(g, L - 66, 15 + (H - 15) / 2 + (i - (fans.side - 1) / 2) * 122, l.bz - 14, 'z', lit('side'));
    } else if (front === 'slats') {
      vented(W, H - 15, [10, 10, 26, 14], 'end', L - 8, 15, 0);
      const pitch = (W - 18) / slats;
      for (let i = 0; i < slats; i++) box(g, M.wood, [L - 8, 40, 9 + pitch * (i + .22)], [11, H - 54, pitch * .56], 1.6);
      box(g, M.finish, [L - 9, H - 10, 0], [12, 10, W], 2);
      box(g, M.finish, [L - 9, 15, 0], [12, 22, W], 2);
      for (const z of [0, W - 7]) box(g, M.finish, [L - 9, 15, z], [12, H - 15, 7], 2);
    } else if (front === 'woodframe') {
      vented(W, H - 15, [12, 12, 14, 12], 'end', L + 3, 15, 0, M.wood, 28);
      for (let i = 0; i < 14; i++) box(g, M.finish, [L - 6, 30, 15 + (W - 30) / 14 * (i + .3)], [6, H - 44, (W - 30) / 14 * .42], 1);
      for (const x of [0]) box(g, M.wood, [x, H - 2, W - 5], [L - 24, 3.4, 9], 1);
    } else {
      vented(W, fh, [9, 9, 12, 10], 'end', L + 3, 15 + chin, 0);
      if (chin) box(g, M.finish, [L - 6, 15, 0], [9, chin, W], 2);
    }
    if (fans.front) {
      const [n, size] = fans.front, mid = 15 + chin + fh / 2;
      for (let i = 0; i < n; i++) fan(g, L - 27, mid + (i - (n - 1) / 2) * Math.min(size + 2, (fh - 4) / n), W / 2 + 2, 'x', lit('front'), Math.min(size, (fh - 6) / n));
    }
    /* Feet, power button and front ports */
    for (const x of [20, L - 62]) for (const z of [14, W - 34]) { box(g, M.finish, [x, 3, z], [42, 13, 20], 3); box(g, M.rubber, [x + 3, 0, z + 2], [36, 4, 16], 1); }
    add(g, cyl(7, 2.5), M.gun, L - 36, H + .6, W - 40);
    for (const z of [W - 74, W - 98]) box(g, M.mirror, [L - 39, H - .5, z], [6, 1, 14], .4);
    box(g, M.mirror, [L - 38, H - .5, W - 116], [4, 1, 9], .4);
    return g;
  },

  glass(c, l) {
    const g = new THREE.Group(), { front, lower = 0, panel } = c.look, len = l.L - (front === 'woodframe' ? 28 : 2);
    if (panel === 'mesh') {
      const m = add(g, new THREE.ShapeGeometry(roundRect(1, 16, len, l.H - 17, 5)), M.mesh.clone(), 0, 0, l.W + 2);
      m.userData.full = 1; m.renderOrder = 4; m.castShadow = false;
      return g;
    }
    const pane = box(g, M.glass.clone(), [1, 17 + lower, l.W], [len, l.H - 18 - lower, 4]);
    pane.userData.full = M.glass.opacity; pane.renderOrder = 4; pane.castShadow = false;
    return g;
  },

  board(b, l) {
    const g = new THREE.Group(), H = b.form === 'mATX' ? 244 : 305, pro = b.tier === 'high', s = H - 175;
    const metal = std({ color: b.look.sink, roughness: .4, metalness: .75 });
    const pcb = canvasTexture(1024, 1280, (c, w, h) => {
      c.fillStyle = '#0f1214'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#1b2225'; c.lineWidth = 2.5;
      let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      for (let i = 0; i < 90; i++) { let x = rnd() * w, y = rnd() * h; const n = 2 + rnd() * 5 | 0, dx = rnd() < .5 ? 90 : 0;
        for (let k = 0; k < n; k++) { c.beginPath(); c.moveTo(x + k * 7, y); c.lineTo(x + k * 7 + dx, y + 90 - dx * .2); c.lineTo(x + k * 7 + dx + 45, y + 190); c.stroke(); } }
      c.fillStyle = '#6f797d'; for (let i = 0; i < 260; i++) c.fillRect(rnd() * w, rnd() * h, 5 + rnd() * 5, 3);
    });
    add(g, new THREE.BoxGeometry(244, H, 1.6), std({ map: pcb, roughness: .55, metalness: .1 }), 122, H / 2, .8);
    const sink = (x, y, w, h, d, ribs, vertical) => {
      box(g, metal, [x, y, 2], [w, h, d], 2);
      for (let i = 1; i < ribs; i++) vertical ? box(g, M.black, [x + w * i / ribs, y + 3, d + 1], [1.4, h - 6, 1.3]) : box(g, M.black, [x + 3, y + h * i / ribs, d + 1], [w - 6, 1.4, 1.3]);
    };
    /* Rear ports and cover, power-stage heatsinks */
    box(g, M.steel, [-6, H - 164, 2], [8, 150, 34]);
    for (let i = 0; i < 6; i++) box(g, i < 2 ? M.gun : M.rubber, [-7.2, H - 156 + i * 23, 7], [2, 14, 7]);
    for (let i = 0; i < 6; i++) box(g, M.rubber, [-7.2, H - 156 + i * 23, 21], [2, 14, 7]);
    box(g, metal, [0, H - 166, 2], [33, 156, 38], 4);
    const name = label(g, [b.look.text], 96, 15); name.position.set(17, H - 88, 40.4); name.rotation.z = Math.PI / 2;
    if (pro) box(g, M.rgb, [30, H - 150, 36], [2.4, 84, 2.4], 1);
    sink(36, H - 142, 20, 118, pro ? 32 : 24, 9);
    sink(66, H - 27, pro ? 100 : 78, 20, pro ? 30 : 22, 9, true);
    /* Socket, memory slots, expansion slots */
    box(g, M.gun, [64, H - 118, 1.6], [62, 66, 4], 1.5);
    for (let i = 0; i < 4; i++) { box(g, M.black, [157 + i * 9.5, H - 156, 1.6], [6.4, 142, 6], .8); box(g, M.gun, [157.6 + i * 9.5, H - 17, 1.6], [5.2, 7, 10], 1); }
    const slot = (y, w, steel) => { box(g, steel ? M.alu : M.black, [44, y - 4.4, 1.6], [w, 8.8, 9], .8); box(g, M.rubber, [46, y - 1, 9.8], [w - 4, 2, 1]); };
    slot(s, 92, true);
    if (s > 100) { slot(s - 61, 26); slot(s - 102, 92); }
    /* Chipset and lower M.2 cover */
    box(g, metal, [168, 16, 2], [64, 62, 11], 4);
    box(g, M.black, [174, 22, 12.2], [52, 50, 1.4], 3);
    label(g, [b.look.text], 46, 10, { align: 'center' }).position.set(200, 47, 13.8);
    if (pro) box(g, M.rgb, [178, 27, 13], [44, 2, 1.4], .6);
    box(g, metal, [62, 10, 2], [94, 22, 8], 3);
    /* Small parts */
    const caps = [];
    for (let i = 0; i < 9; i++) caps.push([70 + i * 7.2, H - 36, 5.5]);
    for (let i = 0; i < 5; i++) caps.push([18, 14 + i * 9, 5.5]);
    const cap = new THREE.InstancedMesh(new THREE.CylinderGeometry(3, 3, 8, 20).rotateX(Math.PI / 2), M.steel, caps.length);
    caps.forEach((p, i) => cap.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...p)));
    cap.castShadow = true; g.add(cap);
    add(g, new THREE.CylinderGeometry(10, 10, 3.2, 36).rotateX(Math.PI / 2), M.alu, 146, s - 26, 3.4);
    box(g, M.black, [230, H - 150, 1.6], [10, 54, 11], .8);
    box(g, M.black, [36, H - 8, 1.6], [22, 7, 11], .8);
    for (let i = 0; i < 4; i++) box(g, M.black, [70 + i * 22, 1.5, 1.6], [14, 5, 8], .5);
    for (let i = 0; i < 3; i++) box(g, M.black, [231, 30 + i * 14, 1.6], [12, 10, 7], .6);
    return g;
  },

  cpu(c) {
    const g = new THREE.Group(), amd = c.socket === 'AM5', w = amd ? 40 : 37.5, h = amd ? 40 : 45;
    box(g, std({ color: amd ? '#1d3a2c' : '#1c3b45', roughness: .6 }), [-w / 2, -h / 2, -2], [w, h, 1.6], .4);
    box(g, M.alu, [-w / 2 + 3, -h / 2 + 3, -.6], [w - 6, h - 6, 3], 1.2);
    label(g, [amd ? 'AMD' : 'intel', ...shortName(c.name).split(/ (?=\S+$)/)], 26, 20, { color: '#3b4145', align: 'center' }).position.z = 2.6;
    return g;
  },

  ram(r) {
    const g = new THREE.Group(), { h, lit, color, brand } = r.look, t = h - (lit ? 11 : 5);
    const metal = std({ color, roughness: .42, metalness: .6 });
    for (const x of [0, 19]) {
      box(g, std({ color: '#12291f', roughness: .6 }), [x - .6, 4, -2], [1.2, 133, t]);
      box(g, M.gold, [x - .7, 6, -2], [1.4, 129, 4]);
      const s = new THREE.Shape([[0, 4], [t - 5, 4], [t, 14], [t, 58], [t - 3, 64], [t - 3, 78], [t, 84], [t, 126], [t - 5, 137], [0, 137]].map(p => new THREE.Vector2(...p)));
      face(add(g, slab(s, 7, .7), metal, x + 3.5, 0, 3), 'end');
      if (lit) box(g, M.rgb, [x - 2.6, 6, t - .5], [5.2, 129, 8.5], 2);
      for (const side of [-1, 1]) {
        const p = label(g, [`${brand}  ${r.gb} GB kit`], 84, 9);
        p.position.set(x + side * 3.7, 70, t / 2 + 3); p.rotation.set(0, side * Math.PI / 2, 0); p.rotateZ(Math.PI / 2);
      }
    }
    return g;
  },

  ssd(s) {
    const g = new THREE.Group();
    box(g, std({ color: '#101a24', roughness: .55 }), [0, 0, 0], [80, 22, .9]);
    for (const x of [10, 33, 56]) box(g, M.black, [x, 3.5, .9], [x === 10 ? 12 : 18, 15, 1.4], .3);
    box(g, M.gold, [0, 1.5, .1], [3, 19, .9]);
    const [, name, size] = s.name.match(/^(.*) (\d+ TB)$/);
    label(g, [name, size], 64, 17, { bg: '#15191b' }).position.set(42, 11, 2.5);
    add(g, new THREE.CylinderGeometry(3, 3, 1.6, 20).rotateX(Math.PI / 2), M.steel, 80, 11, 1.2);
    return g;
  },

  cooler(c, l) {
    const g = new THREE.Group(), k = c.look;
    const cyl = (r, h) => new THREE.CylinderGeometry(r, r, h, 64).rotateX(Math.PI / 2);
    if (c.air) {
      /* Two fin towers with a fan in between and one in front */
      const [w, h, d] = c.air, tall = h - 7, tw = (d - 52) / 2, x0 = -d / 2 - 7, fin = k.fin === 'alu' ? M.alu : M.black, pipe = k.fin === 'alu' ? M.steel : M.black;
      box(g, M.alu, [-24, -22, -3], [48, 44, 12], 1.5);
      for (const x of [x0, x0 + tw + 26]) {
        const mid = x + tw / 2;
        plates(g, fin, [tw, w, .6], Math.floor((tall - 48) / 2.2), i => [mid, 0, 42 + i * 2.2]);
        for (let i = 0; i < 6; i++) { const y = (i - 2.5) * w / 7.2, px = mid + (i % 2 ? 6 : -6); tube(g, pipe, [[px * .25, y * .5, 5], [px * .7, y * .7, 14], [px, y, 32], [px, y, tall - 30], [px, y, tall]], 3); }
        if (k.cover) box(g, M.black, [x - 1, -w / 2, tall - 4], [tw + 2, w, 5], 1.5);
      }
      if (k.cover) box(g, M.gun, [x0 + tw - 1, -w / 2 + 6, tall - 3], [28, w - 12, 3], 1);
      for (const x of [x0 + tw + 13, x0 + tw * 2 + 39]) fan(g, x, 0, tall - k.size / 2 - 3, 'x', k.fan, k.size);
      return g;
    }
    /* Pump */
    add(g, cyl(30, 8), M.copper, 0, 0, 0);
    if (k.pump === 'arctic') {
      box(g, M.fanFrame, [-37, -46, 4], [74, 92, 38], 7);
      box(g, M.black, [-33, -42, 41], [66, 84, 5], 5);
      fan(g, 0, 6, 47, 'z', 'plain', 58);
    } else {
      const r = k.pump === 'screen' ? 40 : 36;
      add(g, cyl(r, 40), M.fanFrame, 0, 0, 22);
      add(g, cyl(r - 2.5, 4), M.mirror, 0, 0, 43.4);
      add(g, new THREE.TorusGeometry(r - 1.4, 1.5, 10, 80), M.rgb, 0, 0, 43);
      if (k.pump === 'screen') {
        const t = label(g, ['CPU', '36°'], 44, 40, { align: 'center', color: '#ffffff' });
        t.position.z = 45.6; t.material.emissive.set('#ffffff'); t.material.emissiveMap = t.material.map; t.material.emissiveIntensity = .9;
      } else add(g, new THREE.TorusGeometry(17, .8, 6, 6), M.rgb, 0, 0, 45.4);
    }
    /* Radiator under the top panel */
    const [len, th] = c.rad, x0 = (l.psu === 'front' ? 5 : (l.L - len) / 2 - (len > 300 ? 8 : 0)) - l.cpu[0], y1 = l.H - 6 - l.cpu[1], z0 = l.W - 129 - l.cpu[2] - 5;
    box(g, M.fins, [x0 + 16, y1 - th + 2, z0 + 4], [len - 32, th - 4, 112]);
    for (const z of [z0, z0 + 116]) box(g, M.finish, [x0 + 8, y1 - th, z], [len - 16, th, 4], 1);
    for (const x of [x0, x0 + len - 20]) box(g, M.finish, [x, y1 - th, z0], [20, th, 120], 3);
    for (let i = 0; i < c.fans; i++) fan(g, x0 + len / 2 + (i - (c.fans - 1) / 2) * 120, y1 - th - 13, z0 + 60, 'y', k.fan);
    const ex = x0 + len - 9;
    for (const [dy, dz] of [[10, 44], [-10, 72]]) {
      add(g, new THREE.CylinderGeometry(6.5, 6.5, 14, 24).rotateZ(Math.PI / 2), M.steel, 41, dy, 20);
      add(g, new THREE.CylinderGeometry(6.5, 6.5, 14, 24), M.steel, ex, y1 - th - 5, z0 + dz);
      tube(g, M.cable, [[44, dy, 20], [66, dy - 2, 26], [ex - 62, dy + 4, z0 + dz - 14], [ex - 14, dy + 28, z0 + dz - 2], [ex, y1 - th - 45, z0 + dz], [ex, y1 - th - 9, z0 + dz]], 5.6, 64);
    }
    return g;
  },

  gpu(p) {
    const g = new THREE.Group(), [len, ht, th] = p.size, z0 = 7, y1 = 6, y0 = y1 - th, k = p.look;
    const body = std({ color: k.body, roughness: .45, metalness: .5 }), trim = std({ color: k.trim, roughness: .34, metalness: .8 });
    const accent = k.accent && std({ color: k.accent, roughness: .4 }), hub = std({ color: k.hub ?? '#2a2d30', roughness: .35, metalness: .7 });
    const spinner = (x, y, R, up) => {
      const f = new THREE.Group(), s = (R - 1.5) / 47.7;
      f.position.set(x, y, z0 + ht / 2); f.rotation.x = up ? -Math.PI / 2 : Math.PI / 2; f.scale.set(s, s, 1);
      add(f, G.gpuBlades, M.gpuBlade); add(f, G.gpuRing, M.gpuBlade);
      add(f, G.hub, M.black).scale.set(.95, .95, .6); add(f, G.cap, hub, 0, 0, 6);
      g.add(f);
    };
    /* Backplate with flow-through slots or a fourth fan, circuit board, contacts */
    const plate = roundRect(0, z0, len, ht, 5), backR = Math.min(46, ht / 2 - 14);
    if (k.backFan) plate.holes.push(hole(len - backR - 14, z0 + ht / 2, backR));
    else if (len > 225) for (let i = 0; i < 7; i++) plate.holes.push(roundRect(len - 20 - i * 9, z0 + 20, 4.5, ht - 40, 2, THREE.Path));
    face(add(g, slab(plate, 2.6, .6), trim, 0, y1, 0), 'top');
    if (k.backFan) spinner(len - backR - 14, y1 - 6, backR, true);
    box(g, M.black, [2, -.8, 6], [len * .66, 1.6, ht - 6]);
    box(g, M.gold, [45, -.8, -1], [89, 1.6, 8]);
    const title = label(g, [k.brand], 96, 15); title.rotation.x = -Math.PI / 2; title.position.set(66, y1 + .3, z0 + ht - 20);
    const finLen = k.backFan ? len - backR * 2 - 24 : len - 14;
    plates(g, M.alu, [.5, th - 20, ht - 9], Math.floor(finLen / 2.8), i => [8 + i * 2.8, y0 + 14 + (th - 20) / 2 - .5, z0 + ht / 2]);
    for (const z of [.3, .5, .7]) add(g, new THREE.CylinderGeometry(3, 3, finLen, 16).rotateZ(Math.PI / 2), M.copper, 7 + finLen / 2, y0 + 20, z0 + ht * z);
    /* Shroud with fan openings */
    const step = (len - 8) / p.fans, R = Math.min(ht / 2 - 7, step / 2 - 2.5);
    const shell = roundRect(0, z0, len, ht, 7), xs = [...Array(p.fans).keys()].map(i => 4 + step * (i + .5));
    xs.forEach(x => shell.holes.push(hole(x, z0 + ht / 2, R)));
    face(add(g, slab(shell, 14, 1.4), body, 0, y0 + 14, 0), 'top');
    xs.forEach(x => spinner(x, y0 + 6, R));
    if (accent) for (const x of xs) add(g, new THREE.TorusGeometry(R + 1, .7, 6, 72).rotateX(Math.PI / 2), accent, x, y0 - .1, z0 + ht / 2);
    if (k.corners) for (const x of [-.6, len - 25.4]) for (const z of [z0 - .6, z0 + ht - 21.4]) box(g, trim, [x, y0 - .8, z], [26, 16, 22], 3);
    /* Side facing the glass */
    const zf = z0 + ht - 3, mid = y0 + th * .5;
    const side = pts => add(g, slab(new THREE.Shape(pts.map(q => new THREE.Vector2(...q))), 3.4, .7), body, 0, 0, zf);
    if (k.side === 'flat') {
      side([[0, y0 + 9], [len, y0 + 9], [len, y0 + th * .62], [len * .72, y0 + th * .62], [len * .69, y0 + th * .74], [0, y0 + th * .74]]);
    } else if (k.side === 'solid') {
      side([[0, y0 + 9], [len, y0 + 9], [len, y1 - 3], [0, y1 - 3]]);
      box(g, trim, [4, y0 + 13, zf + 3], [len - 8, 1.6, 1], .4);
      box(g, trim, [4, y1 - 9, zf + 3], [len - 8, 1.6, 1], .4);
    } else {
      side([[0, y0 + 10], [len * .52, y0 + 10], [len * .52 - th * .5, y1 - 3], [0, y1 - 3]]);
      side([[len * .57, y0 + 10], [len, y0 + 10], [len, y1 - 3], [len * .86, y1 - 3], [len * .82, mid], [len * .54, mid]]);
    }
    if (accent) box(g, accent, [6, y0 + 11.5, zf + 2.9], [len * .46, 1.8, 1], .4);
    if (k.lit) box(g, M.rgb, [len * .58, y0 + 15, zf + 2.6], [len * .34, 2.4, 1.4], .6).castShadow = false;
    const textY = k.side === 'flat' ? y0 + th * .43 : mid;
    label(g, [p.tag], Math.min(128, len * .42), 12).position.set(10 + Math.min(128, len * .42) / 2, textY, zf + 3.7);
    label(g, [k.brand], Math.min(66, len * .24), 9, { align: 'center', color: '#aeb4b7' }).position.set(len * .8, k.side === 'solid' ? mid : y0 + th * .36, zf + 3.7);
    box(g, body, [len - 3, y0 + 10, z0 + 2], [3, th * .45, ht - 4], 1);
    /* Slot bracket with display outputs, power socket */
    box(g, M.steel, [-6, y0 + 4, z0 - 4], [1.2, th + 2, 112]);
    for (let i = 0; i < 4; i++) box(g, M.rubber, [-7, y1 - 13, z0 + 10 + i * 23], [2, 6, 17], .6);
    box(g, M.black, [len * .62 - 10, y1 - 14, zf - 6], [20, 9, 11], .8);
    return g;
  },

  psu(p, l) {
    const g = new THREE.Group(), flat = l.psu !== 'bottom', h = flat ? 150 : 86, d = flat ? 86 : 150;
    box(g, M.black, [0, 0, 0], [150, h, d], 2);
    box(g, M.gun, [14, h / 2 - 31, d - 1], [122, 62, 1.6], .7);
    label(g, [`${p.watts} W`], 70, 24).position.set(56, h / 2 + 8, d + 1);
    label(g, [p.tag], 90, 12, { color: '#a4adb0' }).position.set(66, h / 2 - 15, d + 1);
    if (!flat) { for (let i = 0; i < 9; i++) box(g, M.rubber, [-.6, 12 + i * 7, 14], [1, 3.4, 78]); box(g, M.rubber, [-1, 26, 104], [2, 24, 32], 1); }
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) box(g, M.rubber, flat ? [149.4, 12 + i * 26, 18 + r * 28] : [149.4, 18 + r * 28, 12 + i * 26], flat ? [1.4, 20, 12] : [1.4, 12, 20], .6);
    return g;
  },

  cables(p, l) {
    const g = new THREE.Group(), gx = l.bx + 265;
    const y = l.top - 123;
    wires(g, [[l.bx + 236, y, l.bz + 12], [l.bx + 238, y, l.bz + 25], [l.bx + 253, y, l.bz + 26], [gx, y, l.bz + 8], [gx, y, l.bz - 10]], 12, [0, 1, 0], [0, 1, 0]);
    const [len, ht] = p.size, x = l.bx + len * .62, z = l.bz + 4 + 7 + ht, yy = l.slotY - 3.5, far = Math.max(gx, x + 40);
    wires(g, [[x, yy, z], [x + 3, yy + 1, z + 9], [x + 20, yy + 16, z + 7], [far, yy + 34, z - 50], [gx + 8, yy + 34, l.bz + 24], [gx, yy + 30, l.bz - 10]], 6, [1, 0, 0], [0, 1, 0], 1.5);
    return g;
  }
};

/* ---------- Real product models (optional .glb files) ---------- */
const files = new Map();
function loadModel(url) {
  if (!files.has(url)) files.set(url, new GLTFLoader().loadAsync(url).then(f => f.scene));
  return files.get(url).then(scene => {
    const g = new THREE.Group(), copy = scene.clone(true);
    copy.scale.multiplyScalar(1000);
    copy.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = true;
      o.geometry.userData.shared = true;
      const swap = m => { m.userData.shared = true; return m.name === 'RGB' ? M.rgb : m.name === 'Finish' ? M.finish : m; };
      o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material);
    });
    g.add(copy);
    return g;
  });
}

function dispose(group) {
  group.traverse(o => {
    if (!o.isMesh) return;
    if (!o.geometry.userData.shared) o.geometry.dispose();
    for (const m of [o.material].flat()) if (!m.userData.shared) { m.map?.dispose(); m.dispose(); }
    if (o.isInstancedMesh) o.dispose();
  });
}

/* Photo-studio surroundings: soft boxes that show up as reflections */
function studio(renderer) {
  const s = new THREE.Scene();
  const panel = (w, h, power, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power * 1.02), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: '#3d484b', side: THREE.BackSide })));
  panel(14, 14, 5, 0, 15, 2); panel(5, 14, 7, 14, 5, 5); panel(5, 16, 4, -13, 4, 9); panel(12, 4, 2.5, 3, 7, 16); panel(10, 10, 2, 0, 4, -16);
  const pm = new THREE.PMREMGenerator(renderer), tex = pm.fromScene(s, .025).texture;
  pm.dispose();
  s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
  return tex;
}

/* ---------- Night sky around the PC: stars, a faint Milky Way and a planet to stand on ---------- */
function galaxy(scene) {
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const bell = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
  const sky = new THREE.Group(), tilt = new THREE.Euler(.5, 0, .62);
  /* Milky Way: soft clouds along the equator of a tilted sphere */
  const map = canvasTexture(2048, 1024, (g, w, h) => {
    g.fillStyle = '#020308'; g.fillRect(0, 0, w, h);
    const puff = (x, y, r, color, alpha) => {
      for (const o of [-w, 0, w]) { const p = g.createRadialGradient(x + o, y, 0, x + o, y, r); p.addColorStop(0, `rgba(${color},${alpha})`); p.addColorStop(1, `rgba(${color},0)`); g.fillStyle = p; g.fillRect(x + o - r, y - r, r * 2, r * 2); }
    };
    const tints = ['70,84,150', '88,70,150', '60,96,140', '120,96,120'];
    for (let i = 0; i < 260; i++) puff(rnd() * w, h / 2 + bell() * 120, 40 + rnd() * 130, tints[rnd() * 4 | 0], .05);
    for (let i = 0; i < 90; i++) puff(rnd() * w, h / 2 + bell() * 40, 20 + rnd() * 60, '2,3,8', .3);
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24), new THREE.MeshBasicMaterial({ map, side: THREE.BackSide, depthWrite: false, toneMapped: false }));
  dome.rotation.copy(tilt); dome.renderOrder = -3;
  sky.add(dome);
  /* Stars: most are faint, a few are bright, and more of them sit in the band */
  const N = 5200, pos = [], col = [], size = [], v = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    if (i < N * .5) { const a = rnd() * TAU; v.set(Math.cos(a), bell() * .3, Math.sin(a)).normalize().applyEuler(tilt); }
    else { const y = rnd() * 2 - 1, a = rnd() * TAU, r = Math.sqrt(1 - y * y); v.set(Math.cos(a) * r, y, Math.sin(a) * r); }
    v.multiplyScalar(280); pos.push(v.x, v.y, v.z);
    const bright = rnd() ** 7;
    size.push(1.1 + bright * 4.2);
    c.set(['#ffffff', '#cfdcff', '#aec4ff', '#ffe9cf', '#ffd2a8'][rnd() * 5 | 0]).multiplyScalar(.3 + bright * .7 + rnd() * .3);
    col.push(c.r, c.g, c.b);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute('size', new THREE.Float32BufferAttribute(size, 1));
  const stars = new THREE.Points(geo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ratio: { value: Math.min(devicePixelRatio, 2) } },
    vertexShader: 'attribute float size; attribute vec3 color; uniform float ratio; varying vec3 c; void main() { c = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = size * ratio; }',
    fragmentShader: 'varying vec3 c; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c * smoothstep(1., .1, d), 1.); }'
  }));
  stars.renderOrder = -2;
  sky.add(stars);
  scene.add(sky);
  /* Planet: nearly black ground, lit edge and a thin glowing atmosphere in the lighting colour */
  const R = 60, AIR = 61.4, glow = { value: new THREE.Color() };
  const varying = 'varying vec3 n; varying vec3 p; void main() { n = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
  const ground = new THREE.Mesh(new THREE.SphereGeometry(R, 160, 120), new THREE.ShaderMaterial({ uniforms: { glow }, vertexShader: varying,
    fragmentShader: `uniform vec3 glow; varying vec3 n; varying vec3 p; void main() {
      float edge = pow(1. - max(dot(normalize(n), normalize(cameraPosition - p)), 0.), 16.);
      float pool = exp(-dot(p.xz, p.xz) / 22.);
      gl_FragColor = vec4(vec3(.004, .005, .011) + glow * (edge * .55 + pool * .1), 1.);
      #include <colorspace_fragment>
    }` }));
  const air = new THREE.Mesh(new THREE.SphereGeometry(AIR, 160, 120), new THREE.ShaderMaterial({ uniforms: { glow }, vertexShader: varying, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    fragmentShader: `uniform vec3 glow; varying vec3 n; varying vec3 p; void main() {
      float k = clamp(abs(dot(normalize(n), normalize(cameraPosition - p))) / ${Math.sqrt(1 - (R / AIR) ** 2).toFixed(4)}, 0., 1.);
      gl_FragColor = vec4(glow * pow(k, 3.5) * .5, 1.);
      #include <colorspace_fragment>
    }` }));
  ground.position.y = air.position.y = -R - .03;
  ground.renderOrder = air.renderOrder = -1;
  scene.add(ground, air);
  return { follow: camera => sky.position.copy(camera.position), tint: c => glow.value.copy(c) };
}

/* ---------- Viewer ---------- */
const PARTS_3D = ['case', 'glass', 'board', 'cpu', 'ram', 'ssd', 'cooler', 'gpu', 'psu', 'cables'];
const ease = t => 1 - (1 - t) ** 3;

export async function createViewer(host, { onPick, still } = {}) {
  await Promise.race([document.fonts.load('600 40px Archivo'), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');

  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  scene.environmentIntensity = 1.7;
  const root = new THREE.Group();
  root.scale.setScalar(MM);
  scene.add(root);

  const key = new THREE.DirectionalLight('#fff6ec', 3.4);
  key.position.set(4.5, 9, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 25 });
  key.shadow.normalBias = .02; key.shadow.radius = 4;
  scene.add(key);
  const glow = [new THREE.PointLight(), new THREE.PointLight()];
  scene.add(...glow);
  const rim = new THREE.DirectionalLight(); // coloured edge light, keeps dark cases off the dark stage
  rim.position.set(-6, 5, -7);
  scene.add(rim);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .38 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  scene.add(floor);

  const camera = new THREE.PerspectiveCamera(26, 1, .5,  400);
  const space = still ? null : galaxy(scene);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: .08, enablePan: false, enableZoom: false, minPolarAngle: .25, maxPolarAngle: 1.56 });
  canvas.style.touchAction = 'pan-y'; // vertical swipes keep scrolling the page

  /* Only draw when something moves */
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const tweens = new Set();
  let frame = 0, lost = false;
  const invalidate = () => { if (!frame && !lost) frame = requestAnimationFrame(tick); };
  function tick(now) {
    frame = 0;
    for (const t of [...tweens]) {
      t.start ??= now + t.delay;
      const k = calm.matches ? 1 : Math.min(1, Math.max(0, (now - t.start) / t.ms));
      t.step(ease(k));
      if (k === 1) { tweens.delete(t); t.done?.(); }
    }
    const moving = controls.update();
    space?.follow(camera);
    renderer.render(scene, camera);
    if (moving || tweens.size) invalidate();
  }
  const tween = (ms, step, done, delay = 0) => { const t = { ms, step, done, delay }; tweens.add(t); invalidate(); return t; };
  controls.addEventListener('change', invalidate);

  const now = {}; // key -> { group, sig, home }
  let looking = null; // the part this step is about
  const HIDE = { cpu: ['cooler'], ssd: ['cooler'], board: ['cooler', 'gpu', 'cables'] };
  const inside = () => looking && !['case'].includes(looking);
  const glassGoal = () => open || exploded || inside() ? 0 : 1;
  const applyHidden = () => { for (const k of PARTS_3D) if (k !== 'glass') now[k].group.visible = !(k === 'cables' && exploded) && !(!exploded && HIDE[looking]?.includes(k)); };
  let parts, l, open = false, exploded = false, glassTween, camTween;
  const goal = k => {
    const h = now[k].home, e = exploded ? explodeOf(k, l) : k === 'psu' && looking === 'psu' ? (l.psu === 'back' ? [150, 0, 420] : [0, 0, 250]) : null;
    return new THREE.Vector3(...h).add(new THREE.Vector3(...(e ?? [0, 0, 0])));
  };
  function move(k, to, { from, ms = 550, delay = 0, done } = {}) {
    const p = now[k], a = from ?? p.group.position.clone();
    if (p.tween) tweens.delete(p.tween);
    p.group.position.copy(a);
    p.tween = tween(ms, t => p.group.position.lerpVectors(a, to, t), done, delay);
  }
  function glassTo(value, delay = 0) {
    const pane = now.glass.group, mat = pane.children[0].material;
    value *= pane.children[0].userData.full;
    const a = pane.visible ? mat.opacity : 0;
    if (glassTween) tweens.delete(glassTween);
    glassTween = tween(260, t => { mat.opacity = a + (value - a) * t; pane.visible = mat.opacity > .004; }, null, delay);
  }

  /* Camera */
  const FOOT = still || innerWidth <= 760 ? 0 : 110; // px at the bottom of the live view taken by buttons (on phones they sit below it)
  function frameFor(target, radius, dir) {
    if (!still && host.clientHeight) radius *= host.clientHeight / (host.clientHeight - FOOT);
    const v = camera.fov * Math.PI / 360, h = Math.atan(Math.tan(v) * camera.aspect);
    return { target, pos: target.clone().addScaledVector(dir.clone().normalize(), radius / Math.sin(Math.min(v, h))) };
  }
  function wholePC(dir = new THREE.Vector3(.62, .3, 1)) {
    const c = new THREE.Vector3(l.L / 2, l.H / 2 - 8, l.W / 2), r = Math.hypot(l.L, l.H, l.W) / 2 * .92;
    if (exploded) c.z += 230;
    return frameFor(c.multiplyScalar(MM), r * MM * (exploded ? 1.32 : 1), dir);
  }
  function fly(view, ms = 700) {
    if (camTween) tweens.delete(camTween);
    const p = camera.position.clone(), q = controls.target.clone();
    controls.minDistance = 1.2; controls.maxDistance = 45;
    camTween = tween(ms, t => { camera.position.lerpVectors(p, view.pos, t); controls.target.lerpVectors(q, view.target, t); });
  }
  const currentDir = () => camera.position.clone().sub(controls.target);
  controls.addEventListener('start', () => { if (camTween) tweens.delete(camTween); });

  function setLook(finish, light, inside) {
    const white = finish.id === 'white', on = light.id !== 'off', c = new THREE.Color(light.color);
    M.finish.color.set(white ? '#cfd3d1' : '#24282a'); M.finishIn.color.set(white ? '#b9bfbc' : '#1d2123');
    scene.environmentIntensity = white ? .8 : 1.7; key.intensity = white ? 2.1 : 3.4;
    M.mesh.color.copy(M.finish.color);
    M.finish.metalness = M.mesh.metalness = white ? .05 : .35; M.finishIn.metalness = white ? .05 : .3;
    M.fanFrame.color.set(white ? '#c9cecb' : '#15181a'); M.cable.color.set(white ? '#c4c9c6' : '#111315');
    M.fanBlade.color.copy(M.fanFrame.color); M.wood.color.set(white ? '#bf9a6c' : '#54341f');
    M.rgb.color.set(on ? light.color : '#6f777a'); if (on) M.rgb.color.multiplyScalar(.12);
    M.rgb.emissive.copy(c); M.rgb.emissiveIntensity = on ? 1.05 : 0;
    M.blade.color.set(white ? '#c3c8c6' : on ? '#4a5053' : '#3a4043');
    M.blade.emissive.copy(c); M.blade.emissiveIntensity = on ? .34 : 0;
    const spots = [[l.L * .42, l.top - 20, l.W - 45, 5], [l.L - 75, l.H * .55, l.W * .6, 5]];
    space?.tint(on ? c : new THREE.Color('#7f8fb8'));
    rim.color.copy(c).lerp(new THREE.Color('#ffffff'), .35); rim.intensity = 1.9;
    glow.forEach((g, i) => { const [x, y, z, power] = spots[i]; g.color.copy(c); g.intensity = on ? power * inside : 0; g.distance = 9; g.position.set(x, y, z).multiplyScalar(MM); });
  }

  /* Show a build: { gpu: item, cpu: item, ... }. Only parts that changed are replaced. */
  function show(next) {
    const first = !parts, newCase = first || parts.case.id !== next.case.id;
    parts = next;
    l = layout(next.case, next.board);
    setLook(next.finish, next.light, next.case.look.fans.lit ? 1 : next.cooler.look.lit || next.ram.look.lit ? .35 : 0);
    let changed = 0;
    for (const k of PARTS_3D) {
      const item = k === 'glass' ? next.case : k === 'cables' ? next.gpu : next[k];
      const sig = `${item.id}/${next.case.id}/${k === 'glass' ? next.finish.id : ''}`;
      if (now[k]?.sig === sig) continue;
      const old = now[k]?.group;
      const group = build[k](item, l);
      group.userData.key = k;
      root.add(group);
      const entry = now[k] = { group, sig, home: place(k, l) };
      const to = goal(k);
      const instant = still || first || k === 'case' || k === 'glass' || k === 'cables';
      if (instant) group.position.copy(to);
      else move(k, to, { from: to.clone().add(new THREE.Vector3(0, 0, 330)), delay: newCase ? changed * 60 : 160 });
      if (old) {
        if (instant || newCase) { root.remove(old); dispose(old); }
        else { const a = old.position.clone(), b = a.clone().add(new THREE.Vector3(0, 0, 420));
          tween(320, t => { old.position.lerpVectors(a, b, t); old.scale.setScalar(Math.max(.001, 1 - t ** 4)); }, () => { root.remove(old); dispose(old); }); }
      }
      if (!instant) changed++;
      if (item.model && k !== 'glass' && k !== 'cables') loadModel(item.model).then(real => {
        if (now[k] !== entry) return;
        real.position.copy(entry.group.position); real.userData.key = k;
        root.remove(entry.group); dispose(entry.group);
        root.add(real); entry.group = real;
        move(k, goal(k), { ms: 200 });
      }).catch(e => console.warn(`3D model for ${item.name} not loaded, using the generated one.`, e));
    }
    applyHidden();
    if (first || newCase) now.glass.group.visible = !!glassGoal();
    if (changed && glassGoal() && !still) {
      now.glass.group.visible = true; now.glass.group.children[0].material.opacity = 0;
      glassTo(1, newCase ? 950 : 720);
    }
    if (first || still) { const v = wholePC(); camera.position.copy(v.pos); controls.target.copy(v.target); }
    else if (newCase) fly(wholePC(currentDir()));
    else if (inside() && changed && !exploded) flyTo(looking);
    canvas.setAttribute('aria-label', `3D view of a ${next.finish.name.toLowerCase()} ${next.case.name} PC with ${next.gpu.name} and ${next.cooler.name}. Arrow keys turn it.`);
    invalidate();
  }

  /* Input: tap a part to look closer, arrows to turn, wheel zooms once you are using the viewer */
  const ray = new THREE.Raycaster(), at = new THREE.Vector2();
  let down;
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; controls.enableZoom = true; });
  canvas.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') controls.enableZoom = false; });
  canvas.addEventListener('click', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(at.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
    for (const h of ray.intersectObjects(root.children, true)) {
      if (h.object.material === M.glass || h.object.material === M.mesh) continue;
      let o = h.object; while (o && !o.userData.key) o = o.parent;
      if (!o || !o.visible || o.userData.key === 'glass' || o.userData.key === 'cables') continue;
      return onPick?.(o.userData.key);
    }
  });
  canvas.addEventListener('keydown', e => {
    const turn = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key];
    if (!turn) return;
    e.preventDefault();
    if (camTween) tweens.delete(camTween);
    const s = new THREE.Spherical().setFromVector3(currentDir());
    s.theta += turn[0]; s.phi = Math.min(controls.maxPolarAngle, Math.max(controls.minPolarAngle, s.phi + turn[1]));
    camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(s));
    invalidate();
  });
  function flyTo(k, ms) {
    root.updateWorldMatrix(true, true);
    const g = now[k].group, at = g.position.clone();
    g.position.copy(goal(k)); g.updateMatrixWorld(true); // aim at where it will be
    const s = new THREE.Box3().setFromObject(g).getBoundingSphere(new THREE.Sphere());
    g.position.copy(at);
    fly(frameFor(s.center, Math.max(.95, s.radius * (k === 'cooler' ? .95 : 1.25)), new THREE.Vector3(.4, .32, 1)), ms);
  }
  /* Point the camera at one part and clear what is in front of it; null shows the whole PC */
  function look(k) {
    looking = now[k] ? k : null;
    applyHidden();
    move('psu', goal('psu'), { ms: 700 });
    glassTo(glassGoal());
    if (inside() && !exploded) flyTo(k, 900); else fly(wholePC(k ? currentDir() : undefined), 900);
  }

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.setViewOffset(w, h, 0, FOOT * .22, w, h); // middle of the picture sits a little above centre, clear of the buttons
    camera.updateProjectionMatrix();
    invalidate();
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; scene.environment = studio(renderer); invalidate(); });

  return {
    canvas, show, look,
    /* Draw one build right away and return it as an image */
    picture(parts, w, h) {
      renderer.setPixelRatio(1); renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      show(parts); controls.update(); renderer.render(scene, camera);
      return canvas.toDataURL('image/webp', .9);
    },
    /* Call once the canvas is in the page */
    start() { resize(); new ResizeObserver(resize).observe(host); },
    setOpen(v) { open = v; glassTo(glassGoal()); },
    setExploded(v) {
      exploded = v;
      applyHidden();
      for (const k of Object.keys(EXPLODE)) if (k !== 'glass') move(k, goal(k), { ms: 800 });
      glassTo(glassGoal(), v ? 0 : 600);
      if (!v && inside()) flyTo(looking, 800); else fly(wholePC(currentDir()), 800);
    },
    /* One part on its own, turned to its best side */
    picturePart(k, parts, w, h) {
      renderer.setPixelRatio(1); renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      show(parts);
      floor.visible = false;
      for (const x of PARTS_3D) now[x].group.visible = x === k || (k === 'case' && x === 'glass');
      const g = now[k].group, turn = POSE[k] ?? [0, 0, 0];
      g.rotation.set(turn[0], turn[1], turn[2] ?? 0, 'ZYX');
      root.updateWorldMatrix(true, true);
      const box = new THREE.Box3().setFromObject(g), s = box.getBoundingSphere(new THREE.Sphere());
      const v = frameFor(s.center, s.radius * (k === 'case' ? .86 : .82), new THREE.Vector3(...(LOOK[k] ?? [.45, .35, 1])));
      camera.position.copy(v.pos); camera.lookAt(v.target);
      renderer.toneMappingExposure = parts.finish.id === 'white' && ['case', 'cooler'].includes(k) ? 1.1 : 1.9; // small pictures of dark parts need more light
      renderer.render(scene, camera);
      renderer.toneMappingExposure = 1;
      g.rotation.set(0, 0, 0); floor.visible = true;
      for (const x of PARTS_3D) now[x].group.visible = true;
      return canvas.toDataURL('image/webp', .88);
    }
  };
}

/* Pictures of whole builds and of single parts, for places that do not need a live 3D view.
   Finish and lighting are shared with the live viewer, so call its show() again after picturing another build. */
const POSE = { gpu: [-1.2, 0], ram: [0, -1.2, -Math.PI / 2] };
const LOOK = { gpu: [.3, .3, 1], cpu: [.2, .15, 1], board: [.3, .15, 1], ssd: [.2, .2, 1], case: [.62, .3, 1] };
export async function createStills() {
  const v = await createViewer(document.createElement('div'), { still: true });
  return {
    can: key => key in build,
    build: (parts, w, h) => v.picture(parts, w, h),
    part: (key, item, parts) => v.picturePart(key, { ...parts, [key]: item }, 312, 300)
  };
}

// Logo DINUSEC 3D di hero + ikon Learn, Research, Secure per tahap carousel.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, ExtrudeGeometry, Shape, Path,
  MeshStandardMaterial, MeshBasicMaterial, CylinderGeometry, SphereGeometry,
  HemisphereLight, DirectionalLight, PointLight, MathUtils,
} from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import markSvg from './mark.svg';
import learnSvg from './ikon/learn.svg';
import researchSvg from './ikon/research.svg';
import secureSvg from './ikon/secure.svg';

// geometri mark.svg
const VIEW = { x: 472, y: 410, w: 1004, h: 840 };
const DOT = { x: 998, y: 971, r: 46.5 };
const GAP = 64; // celah melingkar di sekeliling titik kuning
const TRACK_W = 20.5, RING_R = 21.7, RING_W = 16.6;
const TRACKS = [
  { ring: [542, 841.5], pts: [[571, 841.5], [744, 841.5], [845.5, 943], [980, 943]] },
  { ring: [626, 919.5], pts: [[655, 919.5], [744, 919.5], [820.5, 996], [980, 996]] },
];

const BODY_DEPTH = 48, LAYER_DEPTH = 14, DOT_DEPTH = 18, SEP = 5;
const BASE_ROT = { x: 0.07, y: -0.24 };
const PULSE_EVERY = 7, PULSE_TRAVEL = 0.9, PULSE_STAGGER = 0.16;

const pin = document.getElementById('heroPin');
const mark = pin && pin.querySelector('.mark');
const img = mark && mark.querySelector('img');
if (img && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  try { init(); } catch (e) { console.warn('hero3d dimatikan:', e); }
}

function init() {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  pin.prepend(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 10, 20000);

  // pivot + model
  const pivot = new Group();
  const content = new Group();
  content.scale.set(1, -1, 1);
  content.position.set(-(VIEW.x + VIEW.w / 2), VIEW.y + VIEW.h / 2, 0);
  // satu holder per tahap (0 logo, 1-3 ikon)
  const holders = [new Group()];
  holders[0].add(content);
  pivot.add(holders[0]);
  scene.add(pivot);

  const face = new MeshStandardMaterial({ color: '#f6f9ff', emissive: '#ffffff', emissiveIntensity: 0.32, roughness: 0.42, metalness: 0.04 });
  const side = new MeshStandardMaterial({ color: '#2457bd', roughness: 0.5, metalness: 0.12 });
  const dotFace = new MeshStandardMaterial({ color: '#FCBD3B', emissive: '#FCBD3B', emissiveIntensity: 0.18, roughness: 0.45 });
  const dotSide = new MeshStandardMaterial({ color: '#c98a12', emissive: '#FCBD3B', emissiveIntensity: 0.1, roughness: 0.45 });

  const extrude = (shapes, depth, bevel) => new ExtrudeGeometry(shapes, {
    depth, curveSegments: 28, bevelEnabled: true,
    bevelThickness: bevel, bevelSize: bevel * 0.6, bevelSegments: 3,
  });

  // badan
  const bodyShapes = new SVGLoader().parse(markSvg).paths
    .filter(p => p.userData.node.tagName === 'path' && p.userData.style.fill && p.userData.style.fill !== 'none')
    .flatMap(p => p.toShapes());
  const bodyGeo = extrude(bodyShapes, BODY_DEPTH, 5);
  bodyGeo.computeBoundingBox();
  const bodyFront = bodyGeo.boundingBox.max.z, bodyBack = bodyGeo.boundingBox.min.z;
  content.add(new Mesh(bodyGeo, [face, side]));

  // celah titik (depth saja)
  const hole = new Mesh(new CylinderGeometry(GAP, GAP, bodyFront - bodyBack + 2, 72), new MeshBasicMaterial({ colorWrite: false }));
  hole.rotation.x = Math.PI / 2;
  hole.position.set(DOT.x, DOT.y, (bodyFront + bodyBack) / 2);
  hole.renderOrder = -1;
  content.add(hole);

  // sirkuit
  const circuits = new Group();
  const paths = TRACKS.map(({ ring, pts }) => {
    const p = pts.map(q => q.slice());
    const last = p[p.length - 1];
    last[0] = DOT.x - Math.sqrt(GAP * GAP - (last[1] - DOT.y) ** 2);
    const ringShape = new Shape().absarc(ring[0], ring[1], RING_R + RING_W / 2, 0, Math.PI * 2, false);
    ringShape.holes.push(new Path().absarc(ring[0], ring[1], RING_R - RING_W / 2, 0, Math.PI * 2, true));
    circuits.add(new Mesh(extrude([strokeShape(p, TRACK_W), ringShape], LAYER_DEPTH, 3), [face, side]));
    return polyline([ring, ...p]);
  });
  content.add(circuits);

  const dot = new Group();
  const dotMesh = new Mesh(extrude([new Shape().absarc(0, 0, DOT.r, 0, Math.PI * 2, false)], DOT_DEPTH, 5), [dotFace, dotSide]);
  dot.position.set(DOT.x, DOT.y, 0);
  dot.add(dotMesh);
  content.add(dot);

  // sinyal
  const packets = paths.map(() => {
    const g = new Group();
    for (let k = 0; k < 6; k++) {
      const m = new Mesh(new SphereGeometry(15 - k * 1.8, 20, 12), new MeshBasicMaterial({
        color: '#FCBD3B', transparent: true, opacity: 1 - k * 0.16, depthWrite: false,
      }));
      g.add(m);
    }
    g.visible = false;
    content.add(g);
    return g;
  });

  // ikon tahap
  const dots = [dot];
  for (const svg of [learnSvg, researchSvg, secureSvg]) {
    const [, w, h] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg).map(Number);
    const k = Math.min(VIEW.w / w, VIEW.h / h) * 0.94; // muat di kotak yang sama dengan logo
    const data = new SVGLoader().parse(svg).paths;
    const shapes = data.filter(p => p.userData.node.tagName === 'path').map(p => {
      const [outer, ...holes] = p.subPaths;
      const sh = new Shape(outer.getPoints(10));
      sh.holes = holes.map(hp => new Path(hp.getPoints(10)));
      return sh;
    });
    const g = new Group();
    g.scale.set(k, -k, k);
    g.position.set(-w / 2 * k, h / 2 * k, 0);
    const geo = extrude(shapes, BODY_DEPTH / k, 3 / k);
    geo.computeBoundingBox();
    g.add(new Mesh(geo, [face, side]));
    const dg = new Group();
    for (const p of data.filter(p => p.userData.node.tagName === 'circle')) {
      const n = p.userData.node, r = +n.getAttribute('r') + 1.5 / k;
      const coin = new Mesh(extrude([new Shape().absarc(0, 0, r, 0, Math.PI * 2, false)], DOT_DEPTH / k, 4 / k), [dotFace, dotSide]);
      dg.position.set(+n.getAttribute('cx'), +n.getAttribute('cy'), geo.boundingBox.max.z + 2 / k);
      dg.add(coin);
    }
    g.add(dg); dots.push(dg);
    const holder = new Group();
    holder.add(g); holder.visible = false;
    holders.push(holder); pivot.add(holder);
  }
  const weight = [1, 0, 0, 0];

  scene.add(new HemisphereLight('#e4ecff', '#0b1d45', 1.5));
  const key = new DirectionalLight('#ffffff', 2.6);
  key.position.set(-500, 700, 1000);
  const rim = new DirectionalLight('#7aa2ff', 1.8);
  rim.position.set(700, -300, -500);
  const glow = new PointLight('#FCBD3B', 0, 340, 0);
  scene.add(key, rim, glow);

  // tata letak
  const view = { W: 1, H: 1, ih: 1, u: 1, ox: 0, oy: 0 };
  const offsetIn = el => { let x = 0, y = 0; for (let n = el; n && n !== pin; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return { x, y }; };
  function layout() {
    const W = pin.clientWidth, H = pin.clientHeight, w = img.offsetWidth, h = img.offsetHeight;
    if (!W || !H || !w || !h) return;
    const o = offsetIn(img);
    Object.assign(view, { W, H, ih: h, u: VIEW.h / h, ox: o.x + w / 2 - W / 2, oy: o.y + h / 2 - H / 2 });
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.position.set(0, 0, (H * view.u) / 2 / Math.tan(MathUtils.degToRad(camera.fov / 2)));
    camera.updateProjectionMatrix();
    kick();
  }
  const ro = new ResizeObserver(layout);
  ro.observe(pin); ro.observe(mark);

  // kursor
  const tilt = { x: 0, y: 0 }, aim = { x: 0, y: 0 };
  let mouse = false;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mouse = true;
    aim.y = (e.clientX / innerWidth - 0.5) * 0.6;
    aim.x = (e.clientY / innerHeight - 0.5) * 0.36;
  }, { passive: true });

  // loop
  let visible = true, raf = 0, last = 0, t = 0, flash = 0, lastArrive = -1, shown = false;
  let stage = 0, flashAt = -1;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; kick(); }).observe(pin);
  document.addEventListener('visibilitychange', kick);
  function kick() { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  const easeOut = x => 1 - (1 - x) ** 3;
  const easeOutBack = x => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
  const easeInOut = x => -(Math.cos(Math.PI * x) - 1) / 2;

  function frame(now) {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 1 / 20);
    last = now; t += dt;

    // masuk
    const a = MathUtils.clamp(t / 1.6, 0, 1), e = easeOut(a);
    // scroll
    const sp = parseFloat(pin.style.getPropertyValue('--p')) || 0;
    const m = easeInOut(MathUtils.clamp(sp / 0.3, 0, 1));
    const S2 = MathUtils.clamp(Math.min(view.H * 0.62, view.W * 0.37) / view.ih, 0.8, 1.7);
    pivot.position.x = MathUtils.lerp(view.ox, view.W * 0.22, m) * view.u;
    pivot.position.y = -MathUtils.lerp(view.oy, view.H * 0.02, m) * view.u;
    const sep = SEP * easeOutBack(MathUtils.clamp((t - 0.35) / 1.1, 0, 1)) * (1 + m * 0.8);
    circuits.position.z = bodyFront + 0.5 + sep;
    dot.position.z = bodyFront + 0.5 + sep * 1.4;
    packets.forEach(p => { p.position.z = bodyFront + LAYER_DEPTH + 10 + sep; });

    if (!mouse) { aim.y = Math.sin(t * 0.5) * 0.16; aim.x = Math.sin(t * 0.37) * 0.06; }
    const k = 1 - Math.exp(-dt * 4);
    tilt.x += (aim.x - tilt.x) * k; tilt.y += (aim.y - tilt.y) * k;
    pivot.rotation.set(BASE_ROT.x + tilt.x - m * 0.04, MathUtils.lerp(-1.05, BASE_ROT.y, e) + tilt.y + m * 0.3, 0);
    pivot.scale.setScalar(MathUtils.lerp(0.86, 1, e) * MathUtils.lerp(1, S2, m));
    pivot.position.z = -(bodyFront + SEP) / 2;

    // ganti model
    const sNow = +(pin.dataset.stage || 0);
    if (sNow !== stage) { stage = sNow; flashAt = t + 0.55; }
    const others = Math.max(...weight.filter((_, i) => i !== stage));
    holders.forEach((hd, i) => {
      const target = i === stage && others < 0.12 ? 1 : 0;
      weight[i] += (target - weight[i]) * (1 - Math.exp(-dt * (target ? 9 : 14)));
      if (Math.abs(target - weight[i]) < 0.002) weight[i] = target;
      const w = weight[i];
      hd.visible = w > 0.01;
      hd.scale.setScalar(Math.max(easeOut(w), 0.001));
      hd.rotation.y = (1 - w) * (target ? -1.25 : 1.25);
    });

    // sinyal
    const cycle = t < 1.2 ? -1 : Math.floor((t - 1.2) / PULSE_EVERY);
    const tp = t - 1.2 - cycle * PULSE_EVERY;
    paths.forEach((path, i) => {
      const u = cycle < 0 ? -1 : (tp - i * PULSE_STAGGER) / PULSE_TRAVEL;
      const g = packets[i];
      g.visible = u > 0 && u < 1;
      if (g.visible) g.children.forEach((m, j) => path.at(easeInOut(MathUtils.clamp(u - j * 0.035, 0, 1)), m.position));
      if (u >= 1 && lastArrive < cycle * 2 + i) { lastArrive = cycle * 2 + i; flash = 1; }
    });
    if (flashAt > 0 && t >= flashAt) { flashAt = -1; flash = 1; }
    flash *= Math.exp(-dt * 2.6);
    dotFace.emissiveIntensity = 0.18 + flash * 0.25;
    dotSide.emissiveIntensity = 0.1 + flash * 0.3;
    glow.intensity = 0.15 + flash * 1.1;
    const active = dots[stage];
    active.updateWorldMatrix(true, false);
    active.localToWorld(glow.position.set(0, 0, 60));
    dots.forEach(d => d.scale.setScalar(1 + flash * 0.1));

    renderer.render(scene, camera);
    if (!shown) { shown = true; pin.classList.add('is-3d'); }
    kick();
  }
  layout();
}

// garis jadi Shape
function strokeShape(pts, w) {
  const h = w / 2, n = pts.length, L = [], R = [];
  const norm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [-dy / l, dx / l]; };
  for (let i = 0; i < n; i++) {
    let o;
    if (i === 0) o = norm(pts[0], pts[1]).map(v => v * h);
    else if (i === n - 1) o = norm(pts[n - 2], pts[n - 1]).map(v => v * h);
    else {
      const a = norm(pts[i - 1], pts[i]), b = norm(pts[i], pts[i + 1]);
      const m = [a[0] + b[0], a[1] + b[1]], ml = Math.hypot(m[0], m[1]);
      const s = h / ((m[0] / ml) * a[0] + (m[1] / ml) * a[1]);
      o = [(m[0] / ml) * s, (m[1] / ml) * s];
    }
    L.push([pts[i][0] + o[0], pts[i][1] + o[1]]);
    R.push([pts[i][0] - o[0], pts[i][1] - o[1]]);
  }
  const s = new Shape();
  [...L, ...R.reverse()].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
}

// polyline 0..1
function polyline(pts) {
  const seg = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    seg.push(l); total += l;
  }
  return {
    at(u, out) {
      let d = u * total, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const f = seg[i] ? Math.min(d / seg[i], 1) : 0;
      return out.set(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f, 0);
    },
  };
}

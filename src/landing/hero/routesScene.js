// Hero scene: dotted routes from every direction converge on one glowing destination above a receding
// dotted horizon. Scroll flies the camera forward through the routes. Plain three.js + one small shader.
// Client-only; returns { dispose, setScroll }.
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Group, PerspectiveCamera,
  Points, Scene, ShaderMaterial, Vector3, WebGLRenderer,
} from "three";

const PALETTE = ["#ffffff", "#d3c4ef", "#b095e3", "#815fc4", "#ffb27a"].map((c) => new Color(c));

// Seeded random so the composition is the same on every visit (designed, not noisy).
function rng(seed) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

const vertex = /* glsl */ `
  attribute float aSize; attribute float aSeed; attribute vec3 aColor; attribute float aT;
  uniform float uTime; uniform float uPixelRatio; uniform float uProgress; uniform float uKind;
  varying vec3 vColor; varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = clamp(-mv.z / 30.0, 0.0, 1.0);
    float alpha = 0.55 + 0.45 * sin(uTime * (0.5 + aSeed * 1.5) + aSeed * 40.0);
    float size = aSize;
    if (uKind > 1.5) {                       // floor: fade toward the horizon
      alpha = 0.55 * (1.0 - depth) * (0.6 + 0.4 * sin(uTime * 0.8 + aSeed * 20.0));
    } else if (uKind > 0.5) {                // route: draw in, then pulses travel toward the destination
      float drawn = smoothstep(uProgress, uProgress - 0.05, aT);
      float head = smoothstep(0.06, 0.0, abs(uProgress - aT)) * step(uProgress, 0.999);
      float pulse = smoothstep(0.045, 0.0, abs(fract(uTime * 0.11 + aSeed) - aT));
      alpha = drawn * (0.35 + 0.65 * pulse) + head;
      size = aSize * (1.0 + 1.8 * pulse + 2.4 * head);
    }
    vColor = aColor; vAlpha = alpha;
    gl_PointSize = size * uPixelRatio * (9.0 / -mv.z);
  }
`;
const fragment = /* glsl */ `
  varying vec3 vColor; varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float glow = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, glow * glow * vAlpha);
  }
`;

function material(kind, pixelRatio) {
  return new ShaderMaterial({
    vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPixelRatio: { value: pixelRatio }, uProgress: { value: 0 }, uKind: { value: kind } },
  });
}

function geometry(cols) {
  const g = new BufferGeometry();
  const f = (a) => new Float32Array(a);
  g.setAttribute("position", new BufferAttribute(f(cols.pos), 3));
  g.setAttribute("aSize", new BufferAttribute(f(cols.size), 1));
  g.setAttribute("aSeed", new BufferAttribute(f(cols.seed), 1));
  g.setAttribute("aColor", new BufferAttribute(f(cols.color), 3));
  g.setAttribute("aT", new BufferAttribute(f(cols.t), 1));
  return g;
}
const cols = () => ({ pos: [], size: [], seed: [], color: [], t: [] });

function stars(rand, n) {
  const c = cols();
  for (let i = 0; i < n; i++) {
    c.pos.push((rand() - 0.5) * 40, (rand() - 0.2) * 22, -rand() * 30 - 2);
    c.size.push(0.5 + rand() * 1.6); c.seed.push(rand()); c.t.push(0);
    c.color.push(...PALETTE[Math.floor(rand() * 4)].toArray());
  }
  return c;
}

function floor(rand, step) {
  const c = cols();
  for (let x = -24; x <= 24; x += step) for (let z = -34; z <= 6; z += step) {
    c.pos.push(x, -3.4, z); c.size.push(1.1); c.seed.push(rand()); c.t.push(0);
    c.color.push(...PALETTE[2].toArray());
  }
  return c;
}

function routes(rand, dest, count, dots) {
  const c = cols();
  for (let r = 0; r < count; r++) {
    const a = (r / count) * Math.PI * 2 + rand() * 0.4;
    const radius = 9 + rand() * 6;
    const start = new Vector3(Math.cos(a) * radius, -3.3 + rand() * 1.2, -2 + Math.sin(a) * 6 - rand() * 4);
    const m1 = new Vector3(start.x * 0.6 + (rand() - 0.5) * 3, -2.8 + rand() * 1.5, start.z * 0.5 - 2);
    const m2 = new Vector3(dest.x + (rand() - 0.5) * 5, dest.y - 1.6 + rand() * 1.4, dest.z - 1 + rand() * 2);
    const curve = new CatmullRomCurve3([start, m1, m2, dest], false, "centripetal");
    const seed = rand();
    const color = PALETTE[r % 7 === 3 ? 4 : 1 + Math.floor(rand() * 3)];
    for (let i = 0; i < dots; i++) {
      const t = i / (dots - 1);
      c.pos.push(...curve.getPoint(t).toArray());
      c.size.push(0.9 + t * 0.7); c.seed.push(seed); c.t.push(t);
      c.color.push(...color.toArray());
    }
  }
  return c;
}

export function mountRoutesScene(canvas, { reducedMotion = false, small = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
  const pixelRatio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(55, 1, 0.1, 100);
  const group = new Group();
  scene.add(group);

  const rand = rng(20231);
  const dest = new Vector3(0, 2.1, -6);
  const mats = [material(0, pixelRatio), material(1, pixelRatio), material(2, pixelRatio), material(0, pixelRatio)];
  const geos = [
    geometry(stars(rand, small ? 600 : 1300)),
    geometry(routes(rand, dest, small ? 12 : 18, small ? 120 : 190)),
    geometry(floor(rand, small ? 1.6 : 1.1)),
    geometry({ pos: dest.toArray(), size: [34], seed: [0.5], color: [1, 1, 1], t: [0] }),
  ];
  geos.forEach((g, i) => group.add(new Points(g, mats[i])));

  const layout = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 768 ? 68 : 55;
    camera.updateProjectionMatrix();
  };
  const resize = new ResizeObserver(layout);
  resize.observe(canvas);
  layout();

  const pointer = { x: 0, y: 0 };
  const onPointer = (e) => { pointer.x = e.clientX / window.innerWidth - 0.5; pointer.y = e.clientY / window.innerHeight - 0.5; };
  window.addEventListener("pointermove", onPointer, { passive: true });

  let scroll = 0, smooth = 0, frame = 0, visible = true;
  const start = performance.now();
  const draw = (now) => {
    const time = (now - start) / 1000;
    const progress = reducedMotion ? 1 : Math.min(1, Math.max(0, (time - 0.2) / 2.8));
    mats[1].uniforms.uProgress.value = 1 - Math.pow(1 - progress, 3);
    for (const m of mats) m.uniforms.uTime.value = reducedMotion ? 0 : time;
    smooth += (scroll - smooth) * 0.08;
    camera.position.set(pointer.x * 1.2, 0.4 - pointer.y * 0.6, 8 - smooth * 9);
    camera.lookAt(0, 0.6 + smooth * 1.2, -8);
    group.rotation.y = reducedMotion ? 0 : Math.sin(time * 0.05) * 0.06;
    renderer.render(scene, camera);
  };
  const loop = (now) => {
    draw(now);
    frame = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
  };
  const resume = () => { if (!frame && visible && !document.hidden && !reducedMotion) frame = requestAnimationFrame(loop); };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; resume(); });
  io.observe(canvas);
  document.addEventListener("visibilitychange", resume);
  if (reducedMotion) requestAnimationFrame(draw); else frame = requestAnimationFrame(loop);

  return {
    setScroll(p) { scroll = p; if (reducedMotion) requestAnimationFrame(draw); },
    dispose() {
      cancelAnimationFrame(frame);
      io.disconnect(); resize.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", resume);
      [...geos, ...mats].forEach((o) => o.dispose());
      renderer.dispose();
    },
  };
}

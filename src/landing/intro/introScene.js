// Intro warp: thousands of light streaks rush at the camera, stretch with speed, then converge into one point.
// One LineSegments draw call; speed and convergence are uniforms driven by the GSAP timeline. Client-only.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, LineSegments, PerspectiveCamera, Scene, ShaderMaterial, WebGLRenderer } from "three";

const DEPTH = 120;
const COLORS = ["#ffffff", "#d3c4ef", "#b095e3", "#815fc4", "#6a2ee0", "#ffb27a"].map((c) => new Color(c));

const vertex = /* glsl */ `
  attribute vec3 aStart; attribute float aSeed; attribute float aEnd; attribute vec3 aColor;
  uniform float uTime; uniform float uSpeed; uniform float uConverge; uniform float uStretch;
  varying vec3 vColor; varying float vAlpha;
  void main() {
    float z = mod(aStart.z + uTime * (0.6 + aSeed * 0.8), ${DEPTH.toFixed(1)}) - ${DEPTH.toFixed(1)};
    z += aEnd * uStretch * (0.5 + aSeed);               // the tail end trails behind the head
    float near = clamp(1.0 + z / ${DEPTH.toFixed(1)}, 0.0, 1.0); // 0 far → 1 at the camera
    vec2 xy = aStart.xy * mix(1.0, 0.04 + 0.12 * (1.0 - near), uConverge);
    vec4 mv = modelViewMatrix * vec4(xy, z, 1.0);
    gl_Position = projectionMatrix * mv;
    vColor = aColor;
    vAlpha = smoothstep(0.0, 0.35, near) * (1.0 - aEnd * 0.85);
  }
`;
const fragment = /* glsl */ `
  uniform float uOpacity; varying vec3 vColor; varying float vAlpha;
  void main() { gl_FragColor = vec4(vColor, vAlpha * uOpacity); }
`;

export function mountIntroScene(canvas, { count = 1400 } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(72, 1, 0.1, 400);

  // Seeded so every visitor sees the same shot.
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const start = new Float32Array(count * 6), seeds = new Float32Array(count * 2), ends = new Float32Array(count * 2), colors = new Float32Array(count * 6);
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2;
    const r = 1.2 + Math.pow(rand(), 0.7) * 16;
    const z = -rand() * DEPTH;
    const c = COLORS[rand() < 0.07 ? 5 : Math.floor(rand() * 5)];
    const s = rand();
    for (let k = 0; k < 2; k++) {
      start.set([Math.cos(a) * r, Math.sin(a) * r * 0.62, z], (i * 2 + k) * 3);
      seeds[i * 2 + k] = s;
      ends[i * 2 + k] = k; // 0 = head, 1 = tail
      c.toArray(colors, (i * 2 + k) * 3);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(start, 3));
  g.setAttribute("aStart", new BufferAttribute(start, 3));
  g.setAttribute("aSeed", new BufferAttribute(seeds, 1));
  g.setAttribute("aEnd", new BufferAttribute(ends, 1));
  g.setAttribute("aColor", new BufferAttribute(colors, 3));
  const uniforms = { uTime: { value: 0 }, uSpeed: { value: 0 }, uConverge: { value: 0 }, uStretch: { value: 0.2 }, uOpacity: { value: 0 } };
  const m = new ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, transparent: true, depthWrite: false, blending: AdditiveBlending });
  const lines = new LineSegments(g, m);
  lines.frustumCulled = false;
  scene.add(lines);

  let baseFov = camera.fov;
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 92 : 72;
    baseFov = camera.fov;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener("resize", resize);

  // `state` is tweened by GSAP: speed (units/s), converge 0..1, opacity 0..1, and the camera:
  // yaw/pitch/roll (radians; yaw π/2 = side-on tracking shot), fov punch (degrees added), shake (handheld amount).
  const state = { speed: 4, converge: 0, opacity: 0, yaw: 0, pitch: 0, roll: 0, fov: 0, shake: 0 };
  camera.rotation.order = "YXZ";
  let travelled = 0, last = performance.now(), frame = 0;
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    travelled += dt * state.speed;
    uniforms.uTime.value = travelled;
    uniforms.uStretch.value = 0.3 + state.speed * 0.09;
    uniforms.uConverge.value = state.converge;
    uniforms.uOpacity.value = state.opacity;
    const t = now / 1000;
    const j = state.shake;
    camera.rotation.set(
      state.pitch + j * (Math.sin(t * 37) * 0.6 + Math.sin(t * 23) * 0.4) * 0.012,
      state.yaw + j * (Math.sin(t * 29) * 0.6 + Math.sin(t * 41) * 0.4) * 0.012,
      state.roll + j * Math.sin(t * 19) * 0.01,
    );
    if (camera.fov !== baseFov + state.fov) { camera.fov = baseFov + state.fov; camera.updateProjectionMatrix(); }
    renderer.render(scene, camera);
    frame = requestAnimationFrame(loop);
  };
  frame = requestAnimationFrame(loop);

  return {
    state,
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      g.dispose(); m.dispose(); renderer.dispose();
    },
  };
}

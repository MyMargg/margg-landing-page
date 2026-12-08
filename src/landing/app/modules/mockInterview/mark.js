/* MARK, the interviewer character (ported from ai-mock-interviews/frontend/mark.js). States: idle, greeting, speaking, listening, thinking, evaluating, happy. */
export const MARK_BARS = [0, 1, 2, 3, 4, 5, 6];

function markSvg(id, logo) {
  const u = (name) => `url(#${id}-${name})`;
  const bars = MARK_BARS.map((i) => `<rect class="mk-bar" x="${147 + i * 10}" y="160" width="6" height="24" rx="3"/>`).join("");
  return `
<svg viewBox="0 0 360 400" class="mk" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="${id}-shell" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#fff"/><stop offset=".55" stop-color="#f1ebfd"/><stop offset="1" stop-color="#b9a2e8"/></linearGradient>
    <linearGradient id="${id}-visor" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#35107f"/><stop offset="1" stop-color="#120428"/></linearGradient>
    <linearGradient id="${id}-joint" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7a4fd6"/><stop offset="1" stop-color="#3c0e90"/></linearGradient>
    <linearGradient id="${id}-accent" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffd27a"/><stop offset="1" stop-color="#f9a8d4"/></linearGradient>
    <radialGradient id="${id}-glow"><stop stop-color="#b9f1ff" stop-opacity=".75"/><stop offset="1" stop-color="#8fe3ff" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}-warm"><stop stop-color="#ffd27a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}-shadow"><stop stop-color="#090215" stop-opacity=".5"/><stop offset="1" stop-color="#090215" stop-opacity="0"/></radialGradient>
    <clipPath id="${id}-clip"><rect x="104" y="84" width="152" height="112" rx="50"/></clipPath>
  </defs>
  <ellipse class="mk-shadow" cx="180" cy="384" rx="92" ry="13" fill="${u("shadow")}"/>
  <g class="mk-body">
    <g class="mk-arm mk-arm-l">
      <path d="M112 262 C84 276 74 304 82 334" fill="none" stroke="${u("joint")}" stroke-width="20" stroke-linecap="round"/>
      <path d="M83 306 C80 320 80 328 83 338" fill="none" stroke="${u("shell")}" stroke-width="32" stroke-linecap="round"/>
      <circle cx="85" cy="352" r="15" fill="${u("joint")}"/>
    </g>
    <g class="mk-arm mk-arm-r">
      <path d="M246 264 Q270 276 280 302" fill="none" stroke="${u("joint")}" stroke-width="20" stroke-linecap="round"/>
      <g class="mk-forearm">
        <path d="M280 302 V318" stroke="${u("joint")}" stroke-width="20" stroke-linecap="round"/>
        <rect x="264" y="304" width="32" height="46" rx="16" fill="${u("shell")}"/>
        <circle cx="280" cy="356" r="15" fill="${u("joint")}"/>
      </g>
    </g>
    <g class="mk-torso"><path d="M118 262 Q122 240 152 238 H208 Q238 240 242 262 L236 324 Q230 364 180 366 Q130 364 124 324 Z" fill="${u("shell")}"/>
    <path d="M128 326 Q180 350 232 326 Q224 364 180 366 Q136 364 128 326" fill="#9a7fd6" opacity=".4"/></g>
    <g class="mk-shoulders"><circle cx="116" cy="264" r="18" fill="${u("shell")}"/><circle cx="244" cy="264" r="18" fill="${u("shell")}"/></g>
    <g class="mk-core">
    <circle class="mk-core-glow" cx="180" cy="294" r="40" fill="${u("warm")}"/>
    <circle cx="180" cy="294" r="23" fill="${u("visor")}"/>
    <image href="${logo}" x="163" y="277" width="34" height="34"/>
    </g>
    <g class="mk-name">
      <rect x="149" y="327" width="62" height="22" rx="11" fill="${u("visor")}"/>
      <text x="181" y="343" text-anchor="middle" fill="${u("accent")}" font-family="Lato, sans-serif" font-weight="900" font-size="14" letter-spacing="2">MARK</text>
    </g>
    <rect class="mk-neck" x="158" y="212" width="44" height="34" rx="12" fill="${u("joint")}"/>
    <g class="mk-head">
      <g class="mk-antenna">
        <path d="M180 58 V34" stroke="${u("joint")}" stroke-width="7" stroke-linecap="round"/>
        <circle class="mk-tip-glow" cx="180" cy="26" r="22" fill="${u("warm")}"/>
        <circle cx="180" cy="26" r="9" fill="${u("accent")}"/>
      </g>
      <rect class="mk-ear mk-ear-l" x="66" y="114" width="30" height="58" rx="15" fill="${u("joint")}"/>
      <rect class="mk-ear mk-ear-r" x="264" y="114" width="30" height="58" rx="15" fill="${u("joint")}"/>
      <rect x="80" y="54" width="200" height="170" rx="76" fill="${u("shell")}"/>
      <path d="M112 78 Q146 60 196 62" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".95"/>
      <rect x="104" y="84" width="152" height="112" rx="50" fill="${u("visor")}"/>
      <g class="mk-face" clip-path="${u("clip")}">
        <path d="M96 78 H214 L150 200 H96 Z" fill="#fff" opacity=".055"/>
        <g class="mk-eyes">
          <circle class="mk-eye-glow" cx="150" cy="130" r="32" fill="${u("glow")}"/><circle class="mk-eye-glow" cx="210" cy="130" r="32" fill="${u("glow")}"/>
          <g class="mk-eyes-open">
            <rect x="139" y="113" width="22" height="34" rx="11" fill="#c9f4ff"/><rect x="199" y="113" width="22" height="34" rx="11" fill="#c9f4ff"/>
            <circle cx="154" cy="122" r="4" fill="#fff"/><circle cx="214" cy="122" r="4" fill="#fff"/>
          </g>
          <g class="mk-eyes-happy" fill="none" stroke="#c9f4ff" stroke-width="9" stroke-linecap="round"><path d="M136 137 Q150 115 164 137"/><path d="M196 137 Q210 115 224 137"/></g>
        </g>
        <g class="mk-cheeks" fill="#f9a8d4"><ellipse cx="126" cy="155" rx="10" ry="6"/><ellipse cx="234" cy="155" rx="10" ry="6"/></g>
        <path class="mk-smile" d="M164 165 Q180 181 196 165" fill="none" stroke="#c9f4ff" stroke-width="6" stroke-linecap="round"/>
        <g class="mk-bars" fill="#c9f4ff">${bars}</g>
        <g class="mk-dots" fill="#ffd27a"><circle cx="162" cy="171" r="5"/><circle cx="180" cy="171" r="5"/><circle cx="198" cy="171" r="5"/></g>
        <rect class="mk-scan" x="104" y="84" width="152" height="5" fill="#ffd27a"/>
      </g>
    </g>
  </g>
</svg>`;
}

export class Mark {
  constructor(host, id, logo) {
    this.host = host;
    host.classList.add("mark");
    host.innerHTML = `<span class="mark-ring"></span><span class="mark-ring mark-ring-2"></span>${markSvg(id, logo)}`;
    this.rings = host.querySelectorAll(".mark-ring");
    this.bars = [...host.querySelectorAll(".mk-bar")];
    this.levelSource = null;
    this.frame = 0;
    this.smooth = MARK_BARS.map(() => 0);
    this.set("idle");
  }

  /** levelSource returns seven 0..1 numbers. Frames run only while something is making sound. */
  set(state, levelSource = null) {
    this.host.dataset.state = state;
    this.levelSource = levelSource;
    cancelAnimationFrame(this.frame);
    if (levelSource) {
      this.tick();
    } else {
      this.smooth.fill(0);
      this.paint();
    }
  }

  tick() {
    const levels = this.levelSource();
    this.smooth = this.smooth.map((old, i) => old + (levels[i] - old) * (levels[i] > old ? 0.55 : 0.22));
    this.paint();
    this.frame = requestAnimationFrame(() => this.tick());
  }

  paint() {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.bars.forEach((bar, i) => { bar.style.transform = `scaleY(${still ? 0.5 : 0.2 + this.smooth[i] * 0.95})`; });
    const peak = still ? 0 : Math.max(...this.smooth);
    this.rings.forEach((ring, i) => { ring.style.transform = `scale(${1 + peak * (i ? 0.2 : 0.1)})`; });
  }
}

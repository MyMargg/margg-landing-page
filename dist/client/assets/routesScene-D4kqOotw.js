import{W as B,S as G,P as K,G as _,V as x,a as I,b as V,A as j,B as H,c as d,C as O,d as k}from"./three.module-CxPiLHu9.js";const R=["#ffffff","#d3c4ef","#b095e3","#815fc4","#ffb27a"].map(e=>new k(e));function X(e){return()=>((e=e*16807%2147483647)-1)/2147483646}const Y=`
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
`,D=`
  varying vec3 vColor; varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float glow = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, glow * glow * vAlpha);
  }
`;function P(e,o){return new V({vertexShader:Y,fragmentShader:D,transparent:!0,depthWrite:!1,blending:j,uniforms:{uTime:{value:0},uPixelRatio:{value:o},uProgress:{value:0},uKind:{value:e}}})}function z(e){const o=new H,t=r=>new Float32Array(r);return o.setAttribute("position",new d(t(e.pos),3)),o.setAttribute("aSize",new d(t(e.size),1)),o.setAttribute("aSeed",new d(t(e.seed),1)),o.setAttribute("aColor",new d(t(e.color),3)),o.setAttribute("aT",new d(t(e.t),1)),o}const M=()=>({pos:[],size:[],seed:[],color:[],t:[]});function J(e,o){const t=M();for(let r=0;r<o;r++)t.pos.push((e()-.5)*40,(e()-.2)*22,-e()*30-2),t.size.push(.5+e()*1.6),t.seed.push(e()),t.t.push(0),t.color.push(...R[Math.floor(e()*4)].toArray());return t}function N(e,o){const t=M();for(let r=-24;r<=24;r+=o)for(let n=-34;n<=6;n+=o)t.pos.push(r,-3.4,n),t.size.push(1.1),t.seed.push(e()),t.t.push(0),t.color.push(...R[2].toArray());return t}function Q(e,o,t,r){const n=M();for(let u=0;u<t;u++){const i=u/t*Math.PI*2+e()*.4,m=9+e()*6,c=new x(Math.cos(i)*m,-3.3+e()*1.2,-2+Math.sin(i)*6-e()*4),v=new x(c.x*.6+(e()-.5)*3,-2.8+e()*1.5,c.z*.5-2),f=new x(o.x+(e()-.5)*5,o.y-1.6+e()*1.4,o.z-1+e()*2),w=new O([c,v,f,o],!1,"centripetal"),g=e(),A=R[u%7===3?4:1+Math.floor(e()*3)];for(let a=0;a<r;a++){const p=a/(r-1);n.pos.push(...w.getPoint(p).toArray()),n.size.push(.9+p*.7),n.seed.push(g),n.t.push(p),n.color.push(...A.toArray())}}return n}function Z(e,{reducedMotion:o=!1,small:t=!1}={}){const r=new B({canvas:e,antialias:!1,alpha:!0,powerPreference:"high-performance"}),n=Math.min(window.devicePixelRatio||1,t?1.5:1.75);r.setPixelRatio(n),r.setClearColor(0,0);const u=new G,i=new K(55,1,.1,100),m=new _;u.add(m);const c=X(20231),v=new x(0,2.1,-6),f=[P(0,n),P(1,n),P(2,n),P(0,n)],w=[z(J(c,t?600:1300)),z(Q(c,v,t?12:18,t?120:190)),z(N(c,t?1.6:1.1)),z({pos:v.toArray(),size:[34],seed:[.5],color:[1,1,1],t:[0]})];w.forEach((s,l)=>m.add(new I(s,f[l])));const g=()=>{const{clientWidth:s,clientHeight:l}=e;r.setSize(s,l,!1),i.aspect=s/l,i.fov=s<768?68:55,i.updateProjectionMatrix()},A=new ResizeObserver(g);A.observe(e),g();const a={x:0,y:0},p=s=>{a.x=s.clientX/window.innerWidth-.5,a.y=s.clientY/window.innerHeight-.5};window.addEventListener("pointermove",p,{passive:!0});let E=0,b=0,h=0,y=!0;const L=performance.now(),S=s=>{const l=(s-L)/1e3,q=o?1:Math.min(1,Math.max(0,(l-.2)/2.8));f[1].uniforms.uProgress.value=1-Math.pow(1-q,3);for(const W of f)W.uniforms.uTime.value=o?0:l;b+=(E-b)*.08,i.position.set(a.x*1.2,.4-a.y*.6,8-b*9),i.lookAt(0,.6+b*1.2,-8),m.rotation.y=o?0:Math.sin(l*.05)*.06,r.render(u,i)},C=s=>{S(s),h=y&&!document.hidden?requestAnimationFrame(C):0},T=()=>{!h&&y&&!document.hidden&&!o&&(h=requestAnimationFrame(C))},F=new IntersectionObserver(([s])=>{y=s.isIntersecting,T()});return F.observe(e),document.addEventListener("visibilitychange",T),o?requestAnimationFrame(S):h=requestAnimationFrame(C),{setScroll(s){E=s,o&&requestAnimationFrame(S)},dispose(){cancelAnimationFrame(h),F.disconnect(),A.disconnect(),window.removeEventListener("pointermove",p),document.removeEventListener("visibilitychange",T),[...w,...f].forEach(s=>s.dispose()),r.dispose()}}}export{Z as mountRoutesScene};

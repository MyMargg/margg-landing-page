import{W as O,S as T,P as j,B,c as v,b as R,A as W,L as k,d as $}from"./three.module-CxPiLHu9.js";const m=120,q=["#ffffff","#d3c4ef","#b095e3","#815fc4","#6a2ee0","#ffb27a"].map(u=>new $(u)),G=`
  attribute vec3 aStart; attribute float aSeed; attribute float aEnd; attribute vec3 aColor;
  uniform float uTime; uniform float uSpeed; uniform float uConverge; uniform float uStretch;
  varying vec3 vColor; varying float vAlpha;
  void main() {
    float z = mod(aStart.z + uTime * (0.6 + aSeed * 0.8), ${m.toFixed(1)}) - ${m.toFixed(1)};
    z += aEnd * uStretch * (0.5 + aSeed);               // the tail end trails behind the head
    float near = clamp(1.0 + z / ${m.toFixed(1)}, 0.0, 1.0); // 0 far → 1 at the camera
    vec2 xy = aStart.xy * mix(1.0, 0.04 + 0.12 * (1.0 - near), uConverge);
    vec4 mv = modelViewMatrix * vec4(xy, z, 1.0);
    gl_Position = projectionMatrix * mv;
    vColor = aColor;
    vAlpha = smoothstep(0.0, 0.35, near) * (1.0 - aEnd * 0.85);
  }
`,H=`
  uniform float uOpacity; varying vec3 vColor; varying float vAlpha;
  void main() { gl_FragColor = vec4(vColor, vAlpha * uOpacity); }
`;function _(u,{count:l=1400}={}){const c=new O({canvas:u,antialias:!0,alpha:!0,powerPreference:"high-performance"});c.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75)),c.setClearColor(0,0);const g=new T,t=new j(72,1,.1,400);let y=7;const s=()=>((y=y*16807%2147483647)-1)/2147483646,h=new Float32Array(l*6),A=new Float32Array(l*2),C=new Float32Array(l*2),b=new Float32Array(l*6);for(let e=0;e<l;e++){const o=s()*Math.PI*2,r=1.2+Math.pow(s(),.7)*16,f=-s()*m,E=q[s()<.07?5:Math.floor(s()*5)],L=s();for(let i=0;i<2;i++)h.set([Math.cos(o)*r,Math.sin(o)*r*.62,f],(e*2+i)*3),A[e*2+i]=L,C[e*2+i]=i,E.toArray(b,(e*2+i)*3)}const n=new B;n.setAttribute("position",new v(h,3)),n.setAttribute("aStart",new v(h,3)),n.setAttribute("aSeed",new v(A,1)),n.setAttribute("aEnd",new v(C,1)),n.setAttribute("aColor",new v(b,3));const d={uTime:{value:0},uSpeed:{value:0},uConverge:{value:0},uStretch:{value:.2},uOpacity:{value:0}},x=new R({vertexShader:G,fragmentShader:H,uniforms:d,transparent:!0,depthWrite:!1,blending:W}),M=new k(n,x);M.frustumCulled=!1,g.add(M);let p=t.fov;const w=()=>{const{clientWidth:e,clientHeight:o}=u;c.setSize(e,o,!1),t.aspect=e/o,t.fov=e<o?92:72,p=t.fov,t.updateProjectionMatrix()};w(),window.addEventListener("resize",w);const a={speed:4,converge:0,opacity:0,yaw:0,pitch:0,roll:0,fov:0,shake:0};t.rotation.order="YXZ";let F=0,z=performance.now(),S=0;const P=e=>{const o=Math.min(.05,(e-z)/1e3);z=e,F+=o*a.speed,d.uTime.value=F,d.uStretch.value=.3+a.speed*.09,d.uConverge.value=a.converge,d.uOpacity.value=a.opacity;const r=e/1e3,f=a.shake;t.rotation.set(a.pitch+f*(Math.sin(r*37)*.6+Math.sin(r*23)*.4)*.012,a.yaw+f*(Math.sin(r*29)*.6+Math.sin(r*41)*.4)*.012,a.roll+f*Math.sin(r*19)*.01),t.fov!==p+a.fov&&(t.fov=p+a.fov,t.updateProjectionMatrix()),c.render(g,t),S=requestAnimationFrame(P)};return S=requestAnimationFrame(P),{state:a,dispose(){cancelAnimationFrame(S),window.removeEventListener("resize",w),n.dispose(),x.dispose(),c.dispose()}}}export{_ as mountIntroScene};

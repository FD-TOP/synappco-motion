/* Accueil, « exigence » : à gauche les lignes arrivent mêlées et se resserrent (l'exigence), à droite elles s'ouvrent (l'innovation).
   La moitié liée au texte actif passe à l'orange ; des traits de lumière, un point à leur tête, filent le long des lignes. */
(() => {
  "use strict";
  const sec = document.querySelector(".fx"); if (!sec) return;
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches, cv = sec.querySelector("canvas"), it = [...sec.querySelectorAll(".fx__i")];
  let cur = 0, wait = 0, over = false, a = -1;
  const show = (n) => { wait = 0; cur = n; it.forEach((e, i) => e.classList.toggle("is-on", i === n)); if (RM) { a = n ? 1 : -1; draw(); } };
  it.forEach((e, i) => { e.addEventListener("pointerenter", (v) => { if (v.pointerType === "mouse") over = true; show(i); }); e.addEventListener("pointerleave", () => { over = false; wait = 0; }); });
  let draw = () => {};
  const g = cv.getContext("webgl", { alpha: true, antialias: true, preserveDrawingBuffer: RM }); if (!g) return;
  /* trois voiles de lignes qui se tordent comme un ruban ; q = position, rang de la ligne, voile, hasard */
  const VS = `attribute vec4 q;uniform vec2 res;uniform float t,a,dot;uniform mediump float pt;uniform vec3 m;varying vec4 col;
  void main(){
    float sp=.035+.05*fract(q.w*7.31),x=pt>.5?fract(t*sp-q.w*37.7):q.x,u=q.y,L=q.z,X=x*2.-1.,r=abs(X),ph=L*2.1;
    float side=smoothstep(-.25,.25,X),env=.13+.87*pow(smoothstep(0.,.95,r),1.15);
    float tw=X*(2.5+.45*L)+t*(.2+.05*L)+ph+u*mix(.95,.4,side);
    float y=(.1*sin(X*2.3-t*.26+ph*.35)+.035*sin(X*5.-t*.4+ph))*(.35+.65*r)+u*env*(.36-.035*L)*cos(tw)+(1.-side)*env*.045*sin(u*5.+X*6.5+t*.6);
    float z=u*sin(tw);
    vec2 P=vec2(x*res.x,(.5-y)*res.y),d=P-m.xy;float l=length(d)/(res.y*.45),G=exp(-l*l*2.)*m.z;P.y+=d.y*.45*G;
    gl_Position=vec4(P.x/res.x*2.-1.,1.-P.y/res.y*2.,0.,1.);
    float o=smoothstep(.15,.85,.5+a*X*1.3),front=smoothstep(-.9,.9,z),s=fract(x-t*sp+q.w*37.7);
    float ray=step(q.w,.13)*smoothstep(.8,1.,s)*(.3+.7*front);
    vec3 c=mix(vec3(.141,.141,.145),vec3(1.,.498,0.),o);
    float al=mix(.13,mix(.6,.82,o),front*front)*(1.-.4*u*u)*(1.-.18*L)+ray*mix(.4,.6,o);
    if(pt>.5)al=smoothstep(0.,.04,x)*smoothstep(1.,.96,x)*(.3+.7*front);
    gl_PointSize=dot*(.75+.6*front);col=vec4(c*al,al);
  }`;
  const FS = "precision mediump float;varying vec4 col;uniform mediump float pt;void main(){float k=pt>.5?1.-smoothstep(.36,.5,length(gl_PointCoord-.5)):1.;gl_FragColor=col*k;}";
  const pr = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.warn(g.getShaderInfoLog(o)); g.attachShader(pr, o); }
  g.bindAttribLocation(pr, 0, "q"); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return;
  g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  const U = {}; for (const k of ["res", "t", "a", "dot", "m", "pt"]) U[k] = g.getUniformLocation(pr, k);
  let w = 0, h = 0, r = 1, nl = 0, np = 0, T = 6, on = false, raf = 0, last = 0; const M = { x: 0, y: 0, tx: 0, ty: 0, z: 0, tz: 0 };
  const size = () => {
    w = cv.clientWidth; h = cv.clientHeight; r = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(w * r); cv.height = Math.round(h * r); g.viewport(0, 0, cv.width, cv.height);
    const N = w < 900 ? 54 : 104, S = w < 900 ? 110 : 240, v = [], pts = [], hz = (k) => Math.abs((Math.sin(k * 127.1 + 3.7) * 43758.5453) % 1);
    for (let L = 2; L >= 0; L--) for (let i = 0; i < N; i++) { const u = (i / (N - 1)) * 2 - 1, k = hz(L * 200 + i); for (let j = 0; j < S; j++) v.push(j / S, u, L, k, (j + 1) / S, u, L, k); if (k < 0.13) pts.push(0, u, L, k); }
    nl = v.length / 4; np = pts.length / 4; v.push(...pts);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); draw();
  };
  draw = () => { g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform2f(U.res, w, h); g.uniform1f(U.t, T); g.uniform1f(U.a, a); g.uniform1f(U.dot, 4 * r); g.uniform3f(U.m, M.x, M.y, M.z); g.uniform1f(U.pt, 0); g.drawArrays(g.LINES, 0, nl); g.uniform1f(U.pt, 1); g.drawArrays(g.POINTS, nl, np); };
  size(); new ResizeObserver(size).observe(cv); cv.addEventListener("webglcontextlost", () => { on = false; }); if (RM) return;
  cv.addEventListener("pointermove", (e) => { const b = cv.getBoundingClientRect(); M.tx = e.clientX - b.left; M.ty = e.clientY - b.top; if (M.z < 0.02) { M.x = M.tx; M.y = M.ty; } M.tz = 1; }); cv.addEventListener("pointerleave", () => { M.tz = 0; });
  const loop = (now) => { raf = 0; if (!on) return; const el = Math.max(0, (now - last) / 1000), dt = Math.min(0.1, el), k = 1 - Math.exp(-dt * 6); last = now; T += dt; if (!over && (wait += Math.min(2, el)) >= 5) show(1 - cur); a += ((cur ? 1 : -1) - a) * (1 - Math.exp(-dt * 2.4)); M.x += (M.tx - M.x) * k; M.y += (M.ty - M.y) * k; M.z += (M.tz - M.z) * (1 - Math.exp(-dt * 3)); draw(); raf = requestAnimationFrame(loop); };
  new IntersectionObserver((e) => { on = e[e.length - 1].isIntersecting; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }).observe(sec);
})();

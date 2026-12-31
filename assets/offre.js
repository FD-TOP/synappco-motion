/* Fiche de poste : le lien mail ouvre la rédaction d'un message. Dans un aperçu intégré (iframe), ce type de
   lien peut être bloqué : l'adresse est alors aussi copiée, et un message le dit. */
(() => {
  const n = document.querySelector(".of-p__n"); if (!n || window.parent === window) return;
  let t = 0;
  for (const a of document.querySelectorAll(".of-p [data-mail]")) a.addEventListener("click", () => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(a.dataset.mail).then(() => { n.textContent = "Adresse mail copiée."; clearTimeout(t); t = setTimeout(() => { n.textContent = ""; }, 5000); }, () => {});
  });
})();

/* Bas de fiche : la nappe de points de l'image WordPress, redessinée pour onduler vraiment (même dessin que
   la carte partenaire de la page Carrières).
   Là où la nappe se replie, les points se resserrent et deviennent dorés. L'image reste en secours. */
(() => {
  const of = document.querySelector(".of"), box = document.createElement("div"); if (!of) return; box.className = "of-v"; box.setAttribute("aria-hidden", "true"); of.prepend(box);
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches, cv = document.createElement("canvas"), g = cv.getContext("webgl", { alpha: true, antialias: false, preserveDrawingBuffer: RM }); if (!g) { box.remove(); return; }
  const VS = `attribute vec2 q;uniform vec2 res;uniform float t,dot;uniform vec3 m;varying vec4 col;
  void main(){
    float u=q.x,v=q.y,B=.60;
    float a=6.2*v+4.6*u+t*.62+.9*sin(2.4*u-t*.31),b=9.5*v-6.4*u-t*.78+.7*sin(1.7*u+t*.23);
    float am=.078+.022*sin(3.1*u+t*.37);
    float y=.45+B*v+am*sin(a)+.034*sin(b)+.03*sin(2.1*u-t*.45);
    float dy=B+am*6.2*cos(a)+.034*9.5*cos(b);
    float x=u+.022*sin(7.*v+3.*u+t*.5)+.012*cos(b);
    float f=1.-smoothstep(.0,.34,abs(dy)),top=smoothstep(.02,.42,v);
    vec2 p=vec2(x,y)*res.y,d=p-m.xy;float L=length(d)/(res.y*.17),G=exp(-L*L*1.6)*m.z;
    p+=d/max(length(d),1.)*res.y*.045*G;
    gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0.,1.);
    float k=max(f,G*.8);
    gl_PointSize=dot*(.55+.4*top+.62*k*top+.22*sin(a));
    col=vec4(mix(vec3(.86,.46,.13),vec3(1.,.74,.10),k),top*(.72+.28*k)*.76*smoothstep(.25,.7,p.y/res.y));
  }`;
  const FS = "precision mediump float;varying vec4 col;void main(){float a=col.a*(1.-smoothstep(.34,.5,length(gl_PointCoord-.5)));gl_FragColor=vec4(col.rgb*a,a);}";
  const pr = g.createProgram();
  for (const [k, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); g.attachShader(pr, o); }
  g.bindAttribLocation(pr, 0, "q"); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) { console.warn(g.getProgramInfoLog(pr)); return; }
  g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const U = {}; for (const k of ["res", "t", "dot", "m"]) U[k] = g.getUniformLocation(pr, k);
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  let n = 0, r = 1, T = 3, on = false, raf = 0, last = 0; const M = { x: 0, y: 0, tx: 0, ty: 0, z: 0, tz: 0 };
  const size = () => {
    r = Math.min(devicePixelRatio || 1, 1.5); const w = box.clientWidth, h = box.clientHeight; cv.width = Math.round(w * r); cv.height = Math.round(h * r); g.viewport(0, 0, cv.width, cv.height);
    const s = Math.max(5.6, Math.min(7.4, w / 190)) / h, pts = []; let j = 0; for (let v = 0; v <= 1.15; v += s / 0.6, j++) for (let u = -0.08 + (j % 2) * s / 2; u <= w / h + 0.08; u += s) pts.push(u, v);
    n = pts.length / 2; g.bufferData(g.ARRAY_BUFFER, new Float32Array(pts), g.STATIC_DRAW);
  };
  const draw = () => { g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform2f(U.res, cv.width, cv.height); g.uniform1f(U.t, T); g.uniform1f(U.dot, Math.max(3.1, Math.min(4.2, box.clientWidth / 330)) * r); g.uniform3f(U.m, M.x * r, M.y * r, M.z); g.drawArrays(g.POINTS, 0, n); };
  size(); draw(); box.append(cv); of.classList.add("is-live"); new ResizeObserver(() => { size(); draw(); }).observe(box);
  cv.addEventListener("webglcontextlost", () => { on = false; of.classList.remove("is-live"); cv.remove(); });
  if (RM) return;
  const loop = (now) => { raf = 0; if (!on) return; const dt = Math.min(50, now - last) / 1000, q = 1 - Math.exp(-dt * 9); last = now; T += dt; M.x += (M.tx - M.x) * q; M.y += (M.ty - M.y) * q; M.z += (M.tz - M.z) * (1 - Math.exp(-dt * 4)); draw(); raf = requestAnimationFrame(loop); };
  of.addEventListener("pointermove", (e) => { const b = box.getBoundingClientRect(); M.tx = e.clientX - b.left; M.ty = e.clientY - b.top; if (M.z < 0.02) { M.x = M.tx; M.y = M.ty; } M.tz = 1; });
  of.addEventListener("pointerleave", () => { M.tz = 0; });
  new IntersectionObserver(([e]) => { on = e.isIntersecting && cv.isConnected; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }).observe(box);
})();

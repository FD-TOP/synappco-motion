/* Page FAQ : point d'interrogation gravé en lignes, questions au survol, trait lumineux vers l'écran de réponse */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches, { min, max, sin, exp, PI, round } = Math, cl = (x) => max(0, min(1, x));
  const box = $(".fa__b"); if (!box) return;
  document.documentElement.classList.add("fa-js");
  const small = () => innerWidth < 900;
  const fit = (cv) => { const d = min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight, W = round(w * d), H = round(h * d), ch = cv.width !== W || cv.height !== H; if (ch) { cv.width = W; cv.height = H; } const g = cv.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return [g, w, h, ch]; };
  const loop = (el, f) => { let on = false, id = 0; const t = (n) => { id = 0; if (!on) return; f(n / 1000); if (!RM) id = requestAnimationFrame(t); }; new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !id) id = requestAnimationFrame(t); }).observe(el); if (RM) addEventListener("resize", () => f(9)); };

  /* ---- Haut de page : des lignes horizontales gonflent pour former le « ? » et ondulent sous le curseur ---- */
  const hero = $(".phero--fa"), cq = $(".fa-q"); let map = null, mw = 0, mh = 0, h0 = 0, mx = -999, my = -999, tx = -999, ty = -999, force = 0, ready = false;
  const SX = 5; let SY = 9;
  const plot = (W, H) => {
    SY = small() ? 7 : 9; mw = Math.ceil(W / SX) + 1; mh = Math.ceil(H / SY) + 1;
    const c = document.createElement("canvas"); c.width = W; c.height = H; const k = c.getContext("2d", { willReadFrequently: true }), s = small() ? H * 0.56 : H * 0.98;
    k.font = `700 ${s}px "Playfair Display", Georgia, serif`; k.textAlign = "center"; k.textBaseline = "alphabetic"; k.fillStyle = "#fff";
    const m = k.measureText("?"), top = small() ? 84 : 92, bot = small() ? H * 0.4 : H - 34, z = min(1.4, (bot - top) / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
    k.translate(W * (small() ? 0.68 : 0.76), top + m.actualBoundingBoxAscent * z); k.scale(z, z); k.fillText("?", 0, 0);
    const D = k.getImageData(0, 0, W, H).data; map = new Float32Array(mw * mh);
    /* moyenne autour de chaque point : le bord des lignes s'affine au lieu de couper net */
    for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) { let a = 0, n = 0; for (let y = -6; y <= 6; y += 3) for (let x = -9; x <= 9; x += 3) { const X = i * SX + x, Y = round((j + 0.5) * SY + y); n++; if (X >= 0 && Y >= 0 && X < W && Y < H) a += D[(Y * W + X) * 4 + 3]; } map[j * mw + i] = a / n / 255; }
  };
  hero.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; const r = hero.getBoundingClientRect(); if (mx < -900) { mx = e.clientX - r.left; my = e.clientY - r.top; } tx = e.clientX - r.left; ty = e.clientY - r.top; force = 1; });
  hero.addEventListener("pointerleave", () => { force = 0; });
  let fo = 0;
  const engrave = (t) => {
    const [g, W, H, ch] = fit(cq); if (!W || !ready) return; if (ch || !map) plot(W, H);
    if (!h0 && document.body.classList.contains("is-ready")) h0 = t;
    const u = RM ? 9 : h0 ? t - h0 : 0, sm = small(), x0 = sm ? 0 : W * 0.5;
    mx += (tx - mx) * 0.09; my += (ty - my) * 0.09; fo += (force - fo) * 0.06;
    const base = g.createLinearGradient(x0, 0, W, 0); base.addColorStop(0, "rgba(92,92,96,0)"); base.addColorStop(sm ? 0.3 : 0.22, "rgba(92,92,96,.9)"); base.addColorStop(1, "rgba(92,92,96,.9)");
    const thin = new Path2D(), fat = new Path2D(), jm = sm ? (H * 0.44 / SY) | 0 : mh;
    for (let j = 0; j < jm; j++) {
      const y0 = (j + 0.5) * SY, p = cl((u - 0.15 - j * 0.014) / 1.3), end = W * (1 - (1 - p) ** 3), up = [], dn = []; if (p <= 0) continue;
      const flush = () => { if (up.length > 1) { up.forEach((q, i) => i ? fat.lineTo(q[0], q[1]) : fat.moveTo(q[0], q[1])); for (let i = dn.length - 1; i >= 0; i--) fat.lineTo(dn[i][0], dn[i][1]); fat.closePath(); } up.length = dn.length = 0; };
      let first = true;
      for (let i = (x0 / SX) | 0; i < mw; i++) {
        const x = i * SX; if (x > end) break;
        const a = map[j * mw + i], dx = x - mx, dy = y0 - my, q = fo * exp(-(dx * dx + dy * dy) / 16000), y = y0 + sin(x * 0.012 + t * 0.9 + j * 0.16) * 1.6 + q * sin(Math.sqrt(dx * dx + dy * dy) * 0.055 - t * 5) * 11 - a * 3;
        if (first) { thin.moveTo(x, y); first = false; } else thin.lineTo(x, y);
        if (a > 0.03) { const e = a * SY * (0.33 + 0.11 * sin(x * 0.02 - t * 1.7 + y0 * 0.014)); up.push([x, y - e]); dn.push([x, y + e]); } else flush();
      }
      flush();
    }
    g.strokeStyle = base; g.lineWidth = 1; g.stroke(thin); g.fillStyle = "#FF7F00"; g.fill(fat);
  };
  document.fonts.load('700 200px "Playfair Display"', "?").catch(() => 0).then(() => { ready = true; map = null; if (RM) engrave(9); });
  loop(hero, engrave);

  /* ---- Questions ---- */
  const pan = $$(".fa__p"), tabs = $$(".fa__t button"), svg = $(".fa__l"), card = $(".fa__c"), cw = $("canvas", card), P = $$("path", svg); let act = null, T = 0, kick = 0;
  $$(".fa__a p").forEach((p) => { const w = p.textContent.trim().split(/ +/); p.textContent = ""; w.forEach((s, i) => { const e = document.createElement("span"); e.textContent = s; e.style.cssText = `display:inline-block;--i:${i}`; p.append(e, " "); }); });
  /* le trait souligne la question, rejoint l'écran, puis en fait le tour des deux côtés */
  const wire = (draw) => {
    if (small() || !act) return;
    const o = box.getBoundingClientRect(), a = act.getBoundingClientRect(), c = card.getBoundingClientRect(), r = 22, y = a.bottom - o.top - 0.5, x1 = a.right - o.left, X = c.left - o.left, R = c.right - o.left, H = c.height, m = max(r + 4, min(H - r - 4, y + (H / 2 - y) * 0.35)), k = (X - x1) / 2, h = H / 2;
    const l1 = `M0 ${y}H${x1}C${x1 + k} ${y} ${X - k} ${m} ${X} ${m}`, A = `V${r}A${r} ${r} 0 0 1 ${X + r} 0H${R - r}A${r} ${r} 0 0 1 ${R} ${r}V${h + 2}`, B = `V${H - r}A${r} ${r} 0 0 0 ${X + r} ${H}H${R - r}A${r} ${r} 0 0 0 ${R} ${H - r}V${h - 2}`;
    [l1, `M${X} ${m}${A}`, `M${X} ${m}${B}`, l1 + A, l1 + B].forEach((d, i) => P[i].setAttribute("d", d));
    if (draw) { svg.classList.remove("go"); void svg.getBoundingClientRect(); svg.classList.add("go"); }
  };
  const show = (it) => {
    if (it === act) return;
    if (act) { act.classList.remove("is-on"); $("button", act).setAttribute("aria-expanded", "false"); }
    act = it; if (!it) return;
    it.classList.add("is-on"); $("button", it).setAttribute("aria-expanded", "true"); kick = T; wire(true);
  };
  $$(".fa__i").forEach((it) => {
    const b = $("button", it); let id = 0;
    it.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") id = setTimeout(() => show(it), 70); });
    it.addEventListener("pointerleave", () => clearTimeout(id));
    b.addEventListener("focus", () => { if (b.matches(":focus-visible")) show(it); });
    b.addEventListener("click", (e) => { clearTimeout(id); show(small() && it === act && e.detail && !matchMedia("(hover:hover)").matches ? null : it); });
  });
  const tab = (k) => { tabs.forEach((b, i) => { b.classList.toggle("is-on", i === k); b.setAttribute("aria-pressed", i === k); }); pan.forEach((p, i) => p.classList.toggle("is-on", i === k)); pan[k].classList.add("is-in"); show($(".fa__i", pan[k])); if (window.ScrollTrigger) ScrollTrigger.refresh(); };
  /* un thème s'ouvre au survol ; le court délai évite d'en ouvrir un autre en ne faisant que passer */
  tabs.forEach((b, i) => {
    let id = 0; const go = () => { clearTimeout(id); if (!b.classList.contains("is-on")) tab(i); };
    b.addEventListener("click", go);
    b.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") id = setTimeout(go, 110); });
    b.addEventListener("pointerleave", () => clearTimeout(id));
  });
  pan[0].classList.add("is-on"); tabs[0].classList.add("is-on");
  if (RM) tab(0); else new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); tab(0); } }, { threshold: 0.25 }).observe(box);
  addEventListener("resize", () => wire(false));
  if (document.fonts.ready) document.fonts.ready.then(() => wire(false));

  /* ---- Écran : la nappe de points imprimée sur la couverture du livret, gros points en bas, fins vers le haut, d'un bord à l'autre ---- */
  let hv = 0, hov = 0, wx = 0;
  box.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; const r = card.getBoundingClientRect(); wx = e.clientX - r.left; hv = wx > 0 ? 1 : 0; });
  box.addEventListener("pointerleave", () => { hv = 0; });
  loop(card, (t) => {
    T = t; const [g, W, H] = fit(cw); if (!W) return; const d = t - kick, e = RM ? 0 : exp(-max(0, d - 0.35) * 1.4) * cl(d / 0.35), z = max(0.85, W / 487), sx = 8.6 * z, nx = Math.ceil(W / sx) + 4, R = 24, sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, ph = 0.55 * sin(t * 0.45);
    hov += (hv - hov) * 0.06; g.fillStyle = "#FF7F00";
    for (let i = -2; i < nx; i++) for (let row = 0; row < R; row++) {
      const v = row / (R - 1), w = 1 - v, x0 = (i + (row & 1) * 0.5) * sx, u = x0 / W, x = x0 + w * 16 * z * sin(u * 5.5 - t * 0.35);
      const low = 0.86 + (0.1 + 0.035 * e) * Math.cos(u * 9.4 + ph) - 0.13 * sm((u - 0.7) / 0.3) + 0.014 * sin(u * 11 - t * 1.1), th = 0.5 + 0.07 * sin(u * 7.5 + 1.2 - t * 0.5) - 0.06 * sm((u - 0.7) / 0.3);
      const near = hov * exp(-(((x - wx) / 70) ** 2)), glow = RM ? 0 : exp(-(((u - d * 0.95 + 0.2) / 0.13) ** 2)), y = H * (low - th * w ** 1.1) - near * 10 * w + 3 * w * z * sin(u * 16 - t * 1.6);
      const r = (0.4 + 2.75 * v ** 0.85 * (0.82 + 0.18 * sin(u * 8 - t * 0.9)) + 0.7 * glow * (0.4 + v) + 0.5 * near) * z; g.globalAlpha = min(1, 0.3 + 0.85 * v + 0.3 * glow + 0.2 * near); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  });

  /* ---- Bande du bas : le texte monte quand elle arrive à l'écran ---- */
  const band = $(".ctp--fa");
  if (band && !RM) { band.classList.add("ctp--anim"); new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); band.classList.add("is-in"); } }, { threshold: 0.3 }).observe(band); }

  /* ---- Le vent dans la photo : des nuages fins passent dans le ciel ----
     Un masque (rouge = ciel) laisse les personnages, les mâts et le paysage immobiles. */
  const eo = $(".eo__p");
  if (eo && !RM) {
    const cv = document.createElement("canvas"); cv.className = "eo__v"; const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    const FS = `precision highp float;varying vec2 v;uniform sampler2D P,M;uniform float t;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.31+p.y*3.17);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.1,-1.1,1.6)*p+7.3;a*=.5;}return s;}
void main(){
  vec2 x=v*vec2(1600.,750.);vec4 m=texture2D(M,v);vec3 c=texture2D(P,v).rgb;float sky=m.r,veg=m.g;
  if(sky>veg){
    /* petits nuages fixes de la photo : effacés, pour ne pas rester immobiles à côté des autres */
    float e=smoothstep(900.,925.,x.x)*smoothstep(1090.,1060.,x.x)*smoothstep(215.,230.,x.y)*smoothstep(318.,300.,x.y);
    vec3 l=vec3(0.),r=vec3(0.);for(int i=-2;i<3;i++){float y=v.y+float(i)*4./750.;l+=texture2D(P,vec2(885./1600.,y)).rgb;r+=texture2D(P,vec2(1105./1600.,y)).rgb;}
    vec3 b=mix(c,mix(l,r,clamp((x.x-885.)/220.,0.,1.))/5.,e);
    float k=x.y/330.;vec2 p=vec2(x.x-t*15.,x.y*(1.+k*.9));
    vec2 w=vec2(fb(p/vec2(300.,110.)+t*.012),fb(p/vec2(260.,90.)+4.7-t*.01))-.5;
    float d=fb(p/vec2(330.,74.)+w*1.5),f=fb(p/vec2(90.,22.)+w*2.5+vec2(t*.03,0.));
    float a=smoothstep(.41,.66,d*.8+f*.22)*(1.-smoothstep(.66,1.,k))*.9;
    vec2 q=(x-vec2(772.,335.))/vec2(620.,330.);float s=exp(-dot(q,q)*1.3);
    vec3 hi=mix(vec3(.86,.83,.80),vec3(1.,.83,.58),clamp(s+k*.45,0.,1.)),lo=mix(vec3(.50,.52,.56),vec3(.80,.50,.30),clamp(s+k*.4,0.,1.));
    vec3 o=mix(b,mix(hi,lo,smoothstep(.55,.95,d*.7+f*.3)*.5),a);
    gl_FragColor=vec4(o,1.)*sky;
  }else gl_FragColor=vec4(0.);
}`;
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pic = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
    const tex = (k, i) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); };
    const start = async () => {
      const put = async (a) => { const [p, m] = await Promise.all(a.map(pic)); tex(0, p); tex(1, m); };
      try { await put([eo.src, eo.src.replace("parc-eolien.jpg", "parc-masque.png")]); }
      catch { await new Promise((ok, no) => { const s = document.createElement("script"); s.src = "assets/vent-img.js"; s.onload = ok; s.onerror = no; document.head.append(s); }); await put(window.__ventImg); }
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}")); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
      gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
      const U = (k) => gl.getUniformLocation(pr, k); gl.uniform1i(U("P"), 0); gl.uniform1i(U("M"), 1); const ut = U("t");
      cv.width = small() ? 1100 : 1600; cv.height = round(cv.width * 0.46875); gl.viewport(0, 0, cv.width, cv.height); eo.after(cv);
      let t0 = 0; loop(band, (t) => { if (gl.isContextLost()) { cv.remove(); return; } t0 = t0 || t; gl.uniform1f(ut, 40 + t - t0); gl.drawArrays(gl.TRIANGLES, 0, 3); cv.classList.add("is-on"); });
    };
    if (gl) new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); start().catch(() => cv.remove()); } }, { rootMargin: "600px" }).observe(band);
  }
})();

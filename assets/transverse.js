/* Page Secteurs : « vision transverse ». Les quatre secteurs restent visibles autour du centre ;
   en orange, le savoir-faire circule de l'un à l'autre. Chaque étape de la liste a son propre trajet. */
(() => {
  "use strict";
  const tr = document.querySelector(".sk-tr"), box = tr && tr.querySelector(".sk-tr__v"), cv = box && box.querySelector("canvas"), g = cv && cv.getContext("2d");
  if (!g) return;
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches, bt = [...box.querySelectorAll("button")], cap = bt.map((b) => b.querySelector("small")), core = box.querySelector(".sk-tr__o"), verb = core.querySelector("em");
  const { sin, min, max, round, PI, hypot } = Math, cl = (x) => min(1, max(0, x)), ss = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
  /* fichier (dessin blanc en haut, partie orange en bas), puis centre de la partie orange */
  const IM = [["tv-auto", 0.528, 0.7], ["tv-aero", 0.463, 0.77], ["tv-rail", 0.53, 0.72], ["tv-energie", 0.7, 0.39]].map(([f, hx, hy]) => ({ f, hx, hy, lit: 0, w: 0, h: 0, x: 0, y: 0 }));
  /* étapes : verbe au centre, légende de chaque secteur, départs vers le centre et arrivées (en secondes) */
  const all = (t) => [0, 1, 2, 3].map(() => t), LOOP = [0, 1, 3, 2];
  const step = (k, s) => [
    { v: "Transférer", c: all(0).map((_, i) => i === s ? "partage son savoir-faire" : "en bénéficie"), in: { [s]: 0.5 }, out: Object.fromEntries([0, 1, 2, 3].filter((i) => i !== s).map((i) => [i, 1.5])) },
    { v: "Comprendre", c: all("mutations suivies"), in: { 0: 0.2, 1: 0.45, 3: 0.7, 2: 0.95 }, out: {}, lit: true },
    { v: "S'adapter", c: all("équipe vite intégrée"), in: {}, out: { 0: 0.3, 1: 0.9, 3: 1.5, 2: 2.1 } },
    { v: "Exceller", c: all("même exigence"), in: {}, out: {}, ring: true },
  ][k];
  let W = 0, H = 0, cx = 0, cy = 0, R = 0, t = 0, T = 0, cur = -1, src = -1, S = step(0, 0), wait = 0, M = 40;
  const load = () => IM.forEach((e) => { if (e.img) return; e.img = new Image(); e.img.onload = () => { e.ok = true; size(); if (RM) draw(); }; e.img.src = "assets/gen/" + e.f + ".jpg"; });
  const size = () => {
    const d = min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; if (!W) return;
    if (cv.width !== round(W * d) || cv.height !== round(H * d)) { cv.width = round(W * d); cv.height = round(H * d); } g.setTransform(d, 0, 0, d, 0, 0);
    const o = cv.getBoundingClientRect(), r = core.getBoundingClientRect(); cx = r.left - o.left + r.width / 2; cy = r.top - o.top + r.height / 2; R = r.width / 2; M = W < 500 ? 26 : 40;
    /* chaque dessin occupe la place libre de son bouton, côté centre : noms en haut pour la première rangée, en bas pour la seconde */
    IM.forEach((e, i) => { const a = bt[i].getBoundingClientRect(), b = bt[i].querySelector(i < 2 ? "small" : "b").getBoundingClientRect(), q = e.ok ? e.img.width / (e.img.height / 2) : 2, bw = a.width, bh = i < 2 ? a.bottom - b.bottom - 10 : b.top - a.top - 8; e.w = min(bw, bh * q); e.h = e.w / q; e.x = a.left - o.left + (bw - e.w) / 2; e.y = (i < 2 ? b.bottom + 10 : a.top) - o.top + (bh - e.h) / 2; });
  };
  const hot = (e) => [e.x + e.w * e.hx, e.y + e.h * e.hy];
  /* trajet courbe entre la partie orange d'un secteur et le bord du centre */
  const way = (i) => { const a = hot(IM[i]), l = hypot(a[0] - cx, a[1] - cy), b = [cx + (a[0] - cx) / l * (R + 3), cy + (a[1] - cy) / l * (R + 3)], up = i < 2 ? -1 : 1; return [a, [(a[0] * 0.4 + b[0] * 0.6), (a[1] + b[1]) / 2 + up * H * 0.05], b]; };
  const pt = (w, u) => { const v = 1 - u; return [v * v * w[0][0] + 2 * u * v * w[1][0] + u * u * w[2][0], v * v * w[0][1] + 2 * u * v * w[1][1] + u * u * w[2][1]]; };
  const line = (w, u1, col, lw, dash) => { g.strokeStyle = col; g.lineWidth = lw; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= 24; i++) { const p = pt(w, u1 * i / 24); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); g.setLineDash([]); };
  /* flux de points ; h = avancée du front, rev = du centre vers le secteur */
  const flow = (w, h, rev) => {
    if (h <= 0) return; g.fillStyle = "#FF7F00";
    for (let i = 0; i < M; i++) {
      const u = (i / M + t * 0.42) % 1; if (u > h) continue; const p = pt(w, rev ? 1 - u : u), n = sin(i * 91.7) * 3.6 * sin(u * PI), z = 1.5 + (i % 3) * 0.55;
      g.globalAlpha = 0.55 + 0.45 * sin(u * PI); g.beginPath(); g.arc(p[0] + n * 0.6, p[1] + n, z, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    if (h < 1) { const p = pt(w, rev ? 1 - h : h); g.fillStyle = "rgba(255,127,0,.3)"; g.beginPath(); g.arc(p[0], p[1], 10, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(p[0], p[1], 3.2, 0, 7); g.fill(); }
  };
  const draw = () => {
    if (!W) return; g.fillStyle = "#0b0b0c"; g.fillRect(0, 0, W, H);
    const gr = g.createRadialGradient(cx, cy, R * 0.5, cx, cy, W * 0.42); gr.addColorStop(0, "rgba(255,127,0,.22)"); gr.addColorStop(1, "rgba(255,127,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const DU = 0.95, ws = IM.map((_, i) => way(i)); let busy = 0;
    /* dessins : le blanc toujours lisible, l'orange s'allume quand le savoir-faire est là */
    IM.forEach((e, i) => {
      const goal = S.ring ? T > 0.25 + LOOP.indexOf(i) * 0.6 : S.lit || S.in[i] !== undefined ? T > 0 : S.out[i] !== undefined && T > S.out[i] + DU * 0.9;
      e.lit = RM ? 1 : e.lit + ((goal ? 1 : 0) - e.lit) * 0.07; if (!e.ok) return;
      const iw = e.img.width, ih = e.img.height / 2; g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.62 + 0.38 * e.lit; g.drawImage(e.img, 0, 0, iw, ih, e.x, e.y, e.w, e.h);
      if (e.lit > 0.01) { g.globalAlpha = e.lit * (0.86 + 0.14 * sin(t * 2.4 + i)); g.drawImage(e.img, 0, ih, iw, ih, e.x, e.y, e.w, e.h); }
      g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; bt[i].classList.toggle("is-on", e.lit > 0.5);
    });
    ws.forEach((w, i) => {
      if (!S.ring) line(w, 1, "rgba(255,255,255,.34)", 1.2, [2, 6]);
      if (S.in[i] !== undefined) { const h = RM ? 1 : ss((T - S.in[i]) / DU); flow(w, h, false); busy = max(busy, h); }
      if (S.out[i] !== undefined) flow(w, RM ? 1 : ss((T - S.out[i]) / DU), true);
    });
    /* exigence partagée : une même boucle relie les quatre secteurs */
    if (S.ring) {
      const E = IM, up = min(E[0].y + E[0].h * 0.5, cy - R - 16), dn = max(E[2].y + E[2].h * 0.6, cy + R + 16), xr = max(E[1].x + E[1].w * 0.9, E[3].x + E[3].w + 26), xl = E[0].x + E[0].w * 0.1, y1 = E[1].y + E[1].h + 4, y0 = E[0].y + E[0].h + 4, y2 = E[2].y - 2;
      const seg = (x0, a, x1, b, kx, ky) => [[x0, a], [(x0 + x1) / 2 + kx, (a + b) / 2 + ky], [x1, b]];
      [seg(E[0].x + E[0].w + 4, up, E[1].x - 4, up, 0, -14), seg(E[1].x + E[1].w * 0.9, y1, E[3].x + E[3].w + 6, E[3].y + E[3].h * 0.4, max(18, xr - E[3].x - E[3].w - 20), 0), seg(E[3].x - 6, dn, E[2].x + E[2].w + 4, dn, 0, 14), seg(xl, y2 + E[2].h * 0.55, xl, y0, -14, 0)]
        .forEach((w, k) => { const h = RM ? 1 : ss((T - 0.3 - k * 0.6) / 0.62); line(w, 1, "rgba(255,255,255,.34)", 1.2, [2, 6]); flow(w, h, false); });
    }
    core.style.setProperty("--p", (S.ring ? 1 : S.lit || S.in[src] !== undefined ? busy : 1).toFixed(3));
  };
  const show = (k, s) => { cur = k; src = s; S = step(k, s); T = 0; verb.textContent = S.v; cap.forEach((e, i) => { e.textContent = S.c[i]; }); size(); if (RM) draw(); };
  /* étape choisie dans la liste ; pour le transfert, le secteur de départ change à chaque passage */
  tr.addEventListener("sk-tr", (e) => { const k = e.detail; if (wait) { wait = 0; return; } if (k !== cur) show(k, k ? src : (src + 1) % 4); });
  const first = tr.querySelector(".sk-tr__b button");
  bt.forEach((b, i) => b.addEventListener("click", () => { wait = cur !== 0; first.click(); wait = 0; show(0, i); }));
  show(0, 0); draw(); new ResizeObserver(() => { size(); draw(); }).observe(cv); document.fonts && document.fonts.ready.then(() => { size(); draw(); });
  new IntersectionObserver((e, o) => { if (e[e.length - 1].isIntersecting) { load(); o.disconnect(); } }, { rootMargin: "900px" }).observe(cv);
  if (RM) return;
  let on = false, raf = 0, last = 0;
  const tick = (now) => { raf = 0; if (!on) return; const dt = max(0, min(0.05, (now - last) / 1000)); last = now; t += dt; T += dt; draw(); raf = requestAnimationFrame(tick); };
  new IntersectionObserver((e) => { const v = e[e.length - 1].isIntersecting; if (v && !on && T > 6) T = 0; on = v; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }).observe(cv);
})();

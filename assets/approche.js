/* Pourquoi SynAppco : trame de points à plat, comme le grand logo du pied de page
   innovation   : trois engrenages s'entraînent
   excellence   : les cercles de contrôle se calent, puis la pièce est validée
   dim. humaine : l'énergie part d'une personne et gagne les autres */
(() => {
  "use strict";
  const stage = document.querySelector(".ap__stage"); if (!stage) return;
  const area = stage.querySelector(".ap__v"), cv = stage.querySelector(".ap__cv"), items = [...stage.querySelectorAll(".ap__l li")], g = cv.getContext("2d");
  if (!g) return;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches, HOLD = 7.6, MORPH = 1.7, STILL = [1, 4.6, 3.1];
  const { sin, cos, min, max, hypot, atan2, abs, exp, PI } = Math, TAU = PI * 2, cl = (x) => min(1, max(0, x)), io = (x) => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10); };

  /* chaque forme renvoie la distance au bord (négatif : dedans) ; hue vaut 1 pour l'orange */
  let hue = 0;
  const PH = -0.72, PV = 0.82, G1 = [-0.27, 0.06, 0.5, 16], G2 = [G1[0] + 0.845 * cos(PH), G1[1] + 0.845 * sin(PH), 0.3125, 10], G3 = [G1[0] + 0.782 * cos(PV), G1[1] + 0.782 * sin(PV), 0.25, 8];
  const mesh = (a, f, n) => f + PI - (PI - G1[3] * (f - a)) / n;
  const gear = (x, y, q, a, hole) => { x -= q[0]; y -= q[1]; const r = hypot(x, y); if (r > q[2] + 0.12) return 1; const k = min(1, max(-1, cos(q[3] * (atan2(y, x) - a)) * 2.4)); return max(r - q[2] - 0.052 * k, hole - r); };
  const seg = (x, y, ax, ay, bx, by) => { const ux = bx - ax, uy = by - ay, h = cl(((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy)); return hypot(x - ax - ux * h, y - ay - uy * h); };
  const bust = (x, y, s) => { x /= s; y /= s; const h = hypot(x, y + 0.36) - 0.235, b = (hypot(x / 0.45, (y - 0.5) / 0.52) - 1) * 0.45; return min(h, max(b, y - 0.5)) * s; };
  let A = 0, B = 0, C = 0, E1 = 0, E2 = 0, CK = 0, PU = 0, WV = 0;
  const prep = (i, t) => {
    if (i === 0) { A = t * 0.42; B = mesh(A, PH, G2[3]); C = mesh(A, PV, G3[3]); }
    else if (i === 1) { const c = t % HOLD, e = 1 - (1 - cl(c / 2.9)) ** 4; E1 = -2.4 * (1 - e) + 0.06 * sin(t); E2 = 3.6 * (1 - e); CK = io((c - 2.1) / 0.9); PU = exp(-(((c - 3) / 0.22) ** 2)); }
    else { const c = t % HOLD; WV = c < 0.7 ? 0 : (c - 0.7) * 0.62; A = t; }
  };
  const F = [
    (x, y) => {
      const a = gear(x, y, G1, A, 0.25), h = hypot(x - G1[0], y - G1[1]) - 0.13, b = max(gear(x, y, G2, B, 0.13), 0.045 - a), c = max(gear(x, y, G3, C, 0.1), 0.045 - a), d = min(a, b, c, h);
      hue = d === b || d === h ? 1 : 0; return d;
    },
    (x, y) => {
      const r = hypot(x, y), a = atan2(y, x); let d = 1; hue = 0;
      if (r > 0.76) { const s = TAU / 24, k = (a + E1) / s, n = Math.round(k), l = n % 6 === 0 ? 0.78 : 0.83; d = max(abs(k - n) * s * r - 0.036, l - r, r - 0.95); }
      else if (r > 0.52) { const s = TAU / 4, k = a + E2 + PI / 4, f = k - Math.round(k / s) * s; d = max(abs(r - 0.645) - 0.05, (abs(f) - 0.6) * r); }
      const c = r - 0.43 - 0.04 * PU;
      if (c < d) {
        d = c; hue = 1;
        if (CK > 0) { const m = cl(CK / 0.36), n = cl((CK - 0.36) / 0.64); let v = seg(x, y, -0.2, 0.02, -0.2 + 0.14 * m, 0.02 + 0.15 * m); if (n > 0) v = min(v, seg(x, y, -0.06, 0.17, -0.06 + 0.27 * n, 0.17 - 0.31 * n)); if (0.052 - v > d) { d = 0.052 - v; } }
      }
      return d;
    },
    (x, y) => {
      const m = bust(x, y - 0.16 - 0.012 * sin(A * 1.6), 1.18), l = bust(x + 0.62, y - 0.29 - 0.012 * sin(A * 1.6 + 1.6), 0.9), r = bust(x - 0.62, y - 0.29 - 0.012 * sin(A * 1.6 + 3.1), 0.9), s = max(min(l, r), 0.07 - m), d = min(m, s);
      const q = hypot(x, y + 0.02); hue = d === m || (WV > q && WV < q + 2.9) ? 1 : 0; return d;
    }
  ];

  let W = 0, H = 0, S = 1, st = 8, X = [], N = 0, t = 0, cur = 0, prev = -1, m = 0, lt = [0, 0, 0], held = false, next = null, mx = -999, my = -999, tx = -999, ty = -999, ms = 0, mt = 0;
  const fit = () => {
    const r = area.getBoundingClientRect(), d = min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = max(2, Math.round(W * d)); cv.height = max(2, Math.round(H * d)); g.setTransform(d, 0, 0, d, 0, 0);
    S = min(H * 0.455, W * 0.47); st = min(8.2, max(4.7, S / 31)); const nx = Math.floor(W / st), ny = Math.floor(H / st), ox = (W - (nx - 1) * st) / 2, oy = (H - (ny - 1) * st) / 2; X = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = ox + i * st, y = oy + j * st, k = sin(i * 127.1 + j * 311.7) * 43758.5453, z = k - Math.floor(k), a = z * TAU * 3; X.push(x, y, z, cos(a), sin(a), cl(x / W * 5) * cl((W - x) / W * 8 + 0.3)); }
    N = X.length;
  };
  const L = [[], [], []], COL = ["#5d5d62", "#f3f0eb", "#ff7f00"];
  const sample = (i) => { const o = new Float32Array(N / 3); if (i < 0) return o; prep(i, lt[i]); const f = F[i], k = 1 / (st / S * 1.15); for (let n = 0, q = 0; n < N; n += 6, q += 2) { const d = f((X[n] - W / 2) / S, (X[n + 1] - H / 2) / S); o[q] = cl(0.55 - d * k); o[q + 1] = hue; } return o; };
  const draw = () => {
    g.clearRect(0, 0, W, H); L.forEach((l) => { l.length = 0; });
    const b = sample(cur), a = m < 1 ? sample(prev) : b, wave = cur === 2 && m >= 1 ? WV : 0;
    for (let n = 0, q = 0; n < N; n += 6, q += 2) {
      let x = X[n], y = X[n + 1], v = b[q], h = b[q + 1], w = 0; const z = X[n + 2];
      if (m < 1) { const u = cl(m * 1.75 - (x / W * 0.55 + z * 0.2)); w = sin(u * PI); if (u < 0.5) { v = a[q]; h = a[q + 1]; } v *= abs(u - 0.5) * 2 * 0.72 + 0.28; if (w > 0.55 && v > 0.05) h = 1; }
      /* souffle : les points quittent la trame, puis y reviennent */
      const dr = 0.5 + 0.5 * sin(x * 0.013 - t * 1.25 + 1.4 * sin(y * 0.011 + t * 0.5)); let r = st * (0.085 + 0.075 * dr) * X[n + 5], c = 0;
      if (wave) { const e = hypot(x - W / 2, y - H / 2) / S - wave; if (e < 0.02 && e > -0.3) { const p = (1 + e / 0.3) * exp(-wave * 0.55) * X[n + 5]; if (p > 0.12 && v < 0.3) { r += st * 0.26 * p; c = 2; } } }
      if (v > 0.04) { r = max(r, st * v * (0.385 + 0.055 * dr)); c = h ? 2 : 1; }
      if (w) { x += w * (26 + 46 * z) * X[n + 3] + w * 34; y += w * (26 + 46 * z) * X[n + 4]; }
      if (ms > 0.01) { const dx = x - mx, dy = y - my, k = exp(-(dx * dx + dy * dy) / 3600) * ms; if (k > 0.02) { const l = hypot(dx, dy) || 1; x += dx / l * k * 20; y += dy / l * k * 20; r *= 1 - 0.35 * k; } }
      if (r > 0.25) L[c].push(x, y, r);
    }
    L.forEach((l, c) => { g.fillStyle = COL[c]; g.beginPath(); for (let i = 0; i < l.length; i += 3) { g.moveTo(l[i] + l[i + 2], l[i + 1]); g.arc(l[i], l[i + 1], l[i + 2], 0, TAU); } g.fill(); });
  };

  const mark = (i) => items.forEach((li, n) => { li.classList.toggle("is-on", n === i); li.firstElementChild.setAttribute("aria-pressed", n === i); });
  const go = (i) => {
    mark(i); if (i === cur) { next = null; return; }
    if (m < 1 && !RM) { next = i; return; }
    prev = cur; cur = i; m = RM ? 1 : 0; lt[i] = RM ? STILL[i] : 0; next = null; if (RM) draw();
  };
  items.forEach((li, i) => {
    li.addEventListener("click", () => go(i));
    li.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { held = true; go(i); } });
    li.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") held = false; });
  });
  if (RM) { m = 1; lt = [...STILL]; items.forEach((li) => li.style.setProperty("--av", 1)); fit(); draw(); new ResizeObserver(() => { fit(); draw(); }).observe(area); return; }
  stage.classList.add("ap-js"); fit();
  new ResizeObserver(() => { fit(); draw(); }).observe(area);
  area.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; const r = area.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (ms < 0.02) { mx = tx; my = ty; } mt = 1; });
  area.addEventListener("pointerleave", () => { mt = 0; });
  let on = false, run = false, last = 0;
  const tick = (n) => {
    if (!on) { run = false; return; }
    const dt = min(0.1, max(0, (n - last) / 1000)); last = n; t += dt; if (m < 1) { m = min(1, m + dt / MORPH); if (prev >= 0) lt[prev] += dt; if (m > 0.35) lt[cur] += dt; } else lt[cur] += dt;
    const s = 1 - exp(-dt * 9); mx += (tx - mx) * s; my += (ty - my) * s; ms += (mt - ms) * (1 - exp(-dt * 5));
    const act = next === null ? cur : next; items[act].style.setProperty("--av", held ? 1 : next !== null ? 0 : min(1, lt[cur] / HOLD).toFixed(3));
    if (m >= 1 && next !== null) go(next); else if (lt[cur] >= HOLD) { if (!held) go((cur + 1) % 3); else if (cur && lt[cur] > HOLD * 2) lt[cur] -= HOLD; }
    draw(); requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) stage.classList.add("is-in"); if (on && !run) { run = true; last = performance.now(); requestAnimationFrame(tick); } }, { threshold: 0.12 }).observe(stage);
})();

/* Conclusion : deux disques de points se rapprochent et mêlent leurs trames */
(() => {
  "use strict";
  const box = document.querySelector(".fin"), cv = box && box.querySelector("canvas"), g = cv && cv.getContext("2d"); if (!g) return;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches, { sin, cos, min, max, hypot, exp, PI } = Math, cl = (x) => min(1, max(0, x));
  let W = 0, H = 0, st = 9, cx = 0, cy = 0, R = 1, t = 0, k = RM ? 1 : 0, mx = 0, my = 0, px = 0, py = 0, on = false, run = false, last = 0;
  const size = () => { const d = min(2, devicePixelRatio || 1); W = box.offsetWidth; H = box.offsetHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); if (innerWidth < 900) { const h = min(W * 0.64, 330); cx = W / 2; cy = h * 0.5; R = h * 0.35; st = 7; } else { R = min(H * 0.37, W * 0.125); cx = W - R * 1.95; cy = H / 2; st = 9; } };
  const draw = () => {
    g.clearRect(0, 0, W, H);
    const e = 1 - (1 - k) ** 4, far = (1 - e) * W * 0.5, a = t * 0.32 - 0.5, gap = R * (0.56 + 0.16 * sin(t * 0.7)), dx = cos(a) * gap, dy = sin(a) * gap * 0.55;
    const ax = cx - dx - far + px * 14, ay = cy - dy + py * 10, bx = cx + dx + far - px * 14, by = cy + dy - py * 10, L = [[], [], []], nx = Math.ceil(W / st), ny = Math.ceil(H / st), x0 = (W - (nx - 1) * st) / 2, y0 = (H - (ny - 1) * st) / 2;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = x0 + i * st, y = y0 + j * st, u = cl((R - hypot(x - ax, y - ay)) / (R * 0.5) + 0.06), v = cl((R - hypot(x - bx, y - by)) / (R * 0.5) + 0.06);
      const w = u > 0.06 && v > 0.06 ? (i + j) % 2 : u > v ? 1 : 0, p = w ? u : v;
      if (p > 0.02) L[w].push(x, y, st * (0.13 + 0.33 * Math.sqrt(p)));
      else { const q = cl((x - (innerWidth < 900 ? 0 : W * 0.5)) / (W * 0.25)) * (innerWidth < 900 ? cl((cy * 2 - y) / 50) : 1); if (q > 0.05) L[2].push(x, y, st * q * (0.09 + 0.06 * sin(x * 0.014 + y * 0.008 - t * 1.3))); }
    }
    L.forEach((l, c) => { g.fillStyle = ["#1c1c1d", "#fff", "#b85a00"][c]; g.beginPath(); for (let i = 0; i < l.length; i += 3) { g.moveTo(l[i] + l[i + 2], l[i + 1]); g.arc(l[i], l[i + 1], l[i + 2], 0, 2 * PI); } g.fill(); });
  };
  size(); draw(); new ResizeObserver(() => { size(); draw(); }).observe(box);
  if (RM) return;
  box.classList.add("is-fx");
  box.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; const r = box.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; });
  box.addEventListener("pointerleave", () => { mx = my = 0; });
  const tick = (n) => {
    if (!on) { run = false; return; }
    const dt = min(0.1, max(0, (n - last) / 1000)), s = 1 - exp(-dt * 4); last = n; t += dt; if (t > 0.5) k = min(1, k + dt / 2.2); px += (mx - px) * s; py += (my - py) * s; draw(); requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) box.classList.add("is-in"); if (on && !run && box.classList.contains("is-in")) { run = true; last = performance.now(); requestAnimationFrame(tick); } }, { threshold: 0.1 }).observe(box);
})();

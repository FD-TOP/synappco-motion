/* Page Expertises
   1. Pôles : les quatre photos ouvrent la section ; au défilement chacune zoome jusqu'au plein écran puis laisse place à son texte
   2. Expertises transversales : deux grandes cartes qui se retournent et s'élargissent l'une après l'autre
   3. Satisfaction : les deux moitiés de la photo se rejoignent sur la poignée de main */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches, { min, max, cos, abs, PI } = Math;
  const cl = (x) => max(0, min(1, x)), ez = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
  const px = $(".px"), tv = $(".tv"), st = $(".st"); if (!px) return;
  const near = (el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight * 1.2 && r.bottom > -innerHeight * 0.2; };
  const at = (el) => -el.getBoundingClientRect().top / innerHeight;
  let pin = false;

  /* ---- 1. Pôles ---- */
  const sc = $$(".px__sc", px), ph = sc.map((e) => $(".px__ph", e)), pa = sc.map((e) => $(".px__pa", e)), im = ph.map((e) => $("img,canvas", e)), it = $(".px__i", px), box = $(".px__pin", px), A = $$(".xa", px);
  const I0 = 0.1, T = 0.85, L = 1.4, s0 = (k) => I0 + k * L;
  const w = [3.4, 1, 1, 1]; let act = 0, held = false, last = 0, swap = 0;
  const poles = (now) => {
    const ea = 1 - Math.exp(-min(200, now - last) / 210); last = now;
    const y = at(px), W = box.clientWidth, H = box.clientHeight, pad = parseFloat(getComputedStyle(px).getPropertyValue("--side")) || 0, half = W * 0.45;
    const z = sc.map((_, k) => cl((y - s0(k)) / T)), u = z.map((v) => ez(v / 0.6)), v = z.map((q) => ez((q - 0.56) / 0.44));
    if (!held && z[0] === 0 && now - swap > 3200) { swap = now; act = (act + 1) % 4; }
    if (z[0] > 0) act = 0;
    const g = 10, l = W * 0.46, r = W - max(W * 0.045, W / 2 - 800 + W * 0.045) - 26, sum = w.reduce((a, b) => a + b, 0), un = (r - l - 3 * g) / sum; let x = l;
    sc.forEach((s, k) => {
      w[k] += ((k === act ? 3.4 : 1) - w[k]) * ea;
      const vw = w[k] * un, first = u[0] < 1; let a = [x, 100, vw, H - 134], show = true, m = 1; x += vw + g;
      if (k && !first) {
        const tw = min(210, W * 0.15), th = tw * 0.74; m = ez((y - s0(k - 1) - T * 0.9) / 0.16); show = m > 0;
        a = [half - 22 - tw * (0.5 + m / 2), H - 84 - th * (0.5 + m / 2), tw * m, th * m];
      }
      const b = [0, 0, W, H], c = [0, 0, half, H], q = a.map((n, i) => mix(mix(n, b[i], u[k]), c[i], v[k])), e = ph[k];
      e.style.cssText = `left:${q[0].toFixed(1)}px;top:${q[1].toFixed(1)}px;width:${q[2].toFixed(1)}px;height:${q[3].toFixed(1)}px;border-radius:${(14 * (1 - u[k])).toFixed(1)}px;z-index:${first ? (k ? 1 : 9) : 2 * k + 1};visibility:${show ? "visible" : "hidden"}`;
      im[k].style.scale = (1.02 + 0.16 * u[k] - 0.08 * v[k]).toFixed(4);
      e.classList.toggle("is-shut", first && k !== act); e.classList.toggle("is-tight", first && w[k] < 3.25); e.classList.toggle("is-mini", k > 0 && !first && u[k] < 0.05); e.classList.toggle("is-big", u[k] > 0.12);
      pa[k].style.cssText = `left:${half.toFixed(1)}px;z-index:${2 * k + 2};transform:translateX(${((1 - v[k]) * 100.5).toFixed(2)}%);visibility:${v[k] > 0 ? "visible" : "hidden"}`;
      s.classList.toggle("is-in", v[k] > 0.55);
    });
    it.style.transform = `translateX(${(-W * 0.46 * u[0]).toFixed(1)}px)`;
    const fil = $(".fil"); if (fil && y > -0.5 && y < s0(4)) { let d = -1; v.forEach((n, k) => { if (n > 0.9) d = k; }); u.forEach((n, k) => { if (n > 0.9 && v[k] < 0.9) d = 0; }); fil.classList.toggle("on-dark", d % 2 === 0 && d >= 0); }
  };
  ph.forEach((e, k) => { e.addEventListener("pointerenter", () => { held = true; act = k; }); e.addEventListener("pointerleave", () => { held = false; swap = performance.now(); }); });

  /* ---- Management agile : un écran d'ordinateur et son tableau Kanban, un curseur fait avancer les tâches jusqu'à la fin du sprint ---- */
  const ag = $(".agl"), gx = ag && ag.getContext("2d");
  const INK = "#242425", ORG = "#ff7f00", CW = 260, CH = 86, CX = [100, 402, 704], CYY = (i) => 134 + i * 96, STP = 1.7, IN = 1.3, FIN = 3, KCY = IN + 8 * STP + FIN;
  const TASK = [["Cadrage du besoin", "Prototype", "Tests et validation", "Planning du projet", "Modélisation"], ["Plan d'actions", "Audit interne", "Mise en production", "Suivi des risques", "Rituels d'équipe"]], TAG = [ORG, INK, "#c9c4ba", INK, ORG];
  const MV = [[3, 2], [0, 1], [4, 2], [1, 1], [0, 2], [2, 1], [1, 2], [2, 2]];
  const KST = (() => { let c = [[0, 1, 2], [3, 4], []]; const o = [c]; MV.forEach(([n, to]) => { c = c.map((l) => l.filter((x) => x !== n)); c[to].push(n); o.push(c); }); return o.map((s) => { const p = []; s.forEach((l, x) => l.forEach((n, i) => (p[n] = [CX[x], CYY(i), x]))); return { p, n: s.map((l) => l.length) }; }); })();
  const view = { x: 500, y: 320, z: 1, t: 0 }, ptr = { x: 0, y: 0, X: 0, Y: 0 }; let agT = null;
  const rr = (x, y, w, h, r, c) => { gx.beginPath(); gx.roundRect(x, y, w, h, r); gx.fillStyle = c; gx.fill(); };
  const txt = (s, x, y, f, c, al = "left") => { gx.font = f; gx.fillStyle = c; gx.textAlign = al; gx.textBaseline = "middle"; gx.fillText(s, x, y); };
  const who = (x, y, r, c) => { gx.save(); gx.beginPath(); gx.arc(x, y, r, 0, PI * 2); gx.fillStyle = c; gx.fill(); gx.clip(); gx.fillStyle = c === INK ? "#fff" : INK; gx.beginPath(); gx.arc(x, y - r * 0.2, r * 0.34, 0, PI * 2); gx.fill(); gx.beginPath(); gx.arc(x, y + r * 0.95, r * 0.62, 0, PI * 2); gx.fill(); gx.restore(); };
  const tick = (x, y, r, k) => { if (k <= 0) return; const s = k * (1 + 0.35 * Math.sin(PI * k)); gx.save(); gx.translate(x, y); gx.scale(s, s); gx.beginPath(); gx.arc(0, 0, r, 0, PI * 2); gx.fillStyle = ORG; gx.fill(); gx.lineWidth = r * 0.24; gx.lineCap = gx.lineJoin = "round"; gx.strokeStyle = "#fff"; gx.beginPath(); gx.moveTo(-r * 0.42, 0.02 * r); gx.lineTo(-r * 0.1, r * 0.34); gx.lineTo(r * 0.44, -r * 0.32); gx.stroke(); gx.restore(); };
  const card = (n, set, x, y, lift, s, ok) => {
    if (s < 0.01) return; gx.save(); gx.translate(x + CW / 2, y + CH / 2); gx.scale(s * (1 + 0.06 * lift), s * (1 + 0.06 * lift)); gx.rotate(0.05 * lift); gx.translate(-CW / 2, -CH / 2);
    gx.shadowColor = "rgba(36,36,37," + (0.16 + 0.16 * lift).toFixed(2) + ")"; gx.shadowBlur = (8 + 30 * lift) * view.k; gx.shadowOffsetY = (3 + 16 * lift) * view.k; rr(0, 0, CW, CH, 11, "#fff"); gx.shadowColor = "transparent"; gx.shadowBlur = gx.shadowOffsetY = 0;
    rr(16, 15, 44, 7, 4, TAG[n]); txt(TASK[set][n], 16, 42, "600 18px Montserrat, sans-serif", INK);
    rr(16, 63, 96, 6, 3, "#e3dfd8"); rr(16, 63, 96 * (ok > 0 ? mix(0.55, 1, min(1, ok)) : x > 300 ? 0.55 : 0.12), 6, 3, ok > 0 ? ORG : INK);
    who(CW - 28, CH - 25, 13, [ORG, INK, "#c9c4ba"][n % 3]); tick(CW - 26, 24, 12, ok); gx.restore();
  };
  const agile = (now) => {
    const b = ag.parentNode, W = b.clientWidth, H = b.clientHeight; if (W < 4 || b.style.visibility === "hidden") return;
    const d = min(2, devicePixelRatio || 1), pw = Math.round(W * d), hh = Math.round(H * d); if (ag.width !== pw || ag.height !== hh) { ag.width = pw; ag.height = hh; }
    const T = agT !== null ? agT : RM ? IN + 4 * STP : now / 1000, n = Math.floor(T / KCY), t = T - n * KCY, set = n % 2, q = (t - IN) / STP, i = max(0, min(7, Math.floor(q))), u = cl(q - i), A = KST[i], B = KST[i + 1], [mn, to] = MV[i];
    // curseur : il rejoint la carte, la prend, la dépose
    const grab = ez((u - 0.26) / 0.08) * (1 - ez((u - 0.74) / 0.1)), go = ez((u - 0.32) / 0.42), re = ez((u - 0.45) / 0.3), hx = 150, hy = 54;
    const fr = i ? [KST[i].p[MV[i - 1][0]][0] + hx, KST[i].p[MV[i - 1][0]][1] + hy] : [560, 560], P = A.p[mn], Q = B.p[mn], cp = [mix(P[0], Q[0], go), mix(P[1], Q[1], go) - 34 * Math.sin(PI * go)];
    const c0 = ez(u / 0.26), cur = q < 0 ? fr : u < 0.32 ? [mix(fr[0], P[0] + hx, c0), mix(fr[1], P[1] + hy, c0)] : [cp[0] + hx, cp[1] + hy];
    const end = t - IN - 8 * STP, prog = end > 0 ? 1 : (A.n[2] + (to === 2 ? ez((u - 0.76) / 0.2) : 0)) / 5, out = ez((end - 2.2) / 0.6);
    // caméra : plan large, puis suivi des cartes au milieu du sprint
    const large = W > H * 1.1, cl2 = large && q > 1.9 && q < 6.1, dt = min(0.2, max(0, now / 1000 - view.t)); view.t = now / 1000; const e = agT !== null || RM ? 1 : 1 - Math.exp(-dt * 2.4);
    view.z += ((cl2 ? 1.1 : 1) - view.z) * e; view.x += ((cl2 ? mix(500, cur[0], 0.22) : 500) - view.x) * e; view.y += ((cl2 ? mix(290, cur[1], 0.12) : large && H > 400 ? 300 : 365) - view.y) * e;
    ptr.X += (ptr.x - ptr.X) * 0.07; ptr.Y += (ptr.y - ptr.Y) * 0.07;
    const U = max(min(W * 0.82, H * 0.94), min(H * 0.3, W * 1.5)), k = (U / 1052) * view.z * d; view.k = k;
    gx.setTransform(1, 0, 0, 1, 0, 0); gx.fillStyle = ORG; gx.fillRect(0, 0, pw, hh);
    gx.setTransform(k, 0, 0, k, pw / 2 - (view.x + ptr.X * 14) * k, hh / 2 - (view.y + ptr.Y * 10) * k);
    // écran et pied
    gx.save(); gx.translate(500, 822); gx.scale(1, 0.1); const g = gx.createRadialGradient(0, 0, 40, 0, 0, 430); g.addColorStop(0, "rgba(90,40,0,.55)"); g.addColorStop(1, "rgba(90,40,0,0)"); gx.fillStyle = g; gx.fillRect(-440, -440, 880, 880); gx.restore();
    const m = gx.createLinearGradient(0, 676, 0, 810); m.addColorStop(0, "#8f8c87"); m.addColorStop(0.35, "#d9d6d0"); m.addColorStop(1, "#f1efeb");
    gx.beginPath(); gx.moveTo(424, 670); gx.lineTo(576, 670); gx.lineTo(590, 806); gx.lineTo(410, 806); gx.closePath(); gx.fillStyle = m; gx.fill(); rr(352, 804, 296, 14, 7, "#f1efeb"); rr(352, 812, 296, 6, 3, "#bdb9b2");
    gx.shadowColor = "rgba(90,40,0,.38)"; gx.shadowBlur = 60 * k; gx.shadowOffsetY = 26 * k; rr(-26, -26, 1052, 706, 30, "#1b1b1c"); gx.shadowColor = "transparent"; gx.shadowBlur = gx.shadowOffsetY = 0;
    gx.save(); gx.beginPath(); gx.roundRect(0, 0, 1000, 640, 10); gx.clip(); gx.fillStyle = "#f6f4f0"; gx.fillRect(0, 0, 1000, 640);
    // barre latérale
    gx.fillStyle = INK; gx.fillRect(0, 0, 66, 640); rr(14, 70, 38, 38, 10, ORG); [0, 1, 2].forEach((c) => rr(23 + c * 8, 80, 5, [18, 12, 15][c], 2, "#fff"));
    gx.strokeStyle = gx.fillStyle = "#a9a6a1"; gx.lineWidth = 2.6; gx.lineCap = gx.lineJoin = "round"; gx.beginPath(); gx.moveTo(23, 148); gx.lineTo(30, 139); gx.lineTo(36, 143); gx.lineTo(44, 131); gx.stroke(); gx.beginPath(); gx.roundRect(23, 178, 20, 18, 4); gx.moveTo(23, 185); gx.lineTo(43, 185); gx.stroke(); gx.beginPath(); gx.arc(33, 236, 9, 0, PI * 2); gx.moveTo(33, 231); gx.lineTo(33, 236); gx.lineTo(37, 239); gx.stroke();
    rr(24, 22, 18, 18, 5, "#fff"); rr(29, 27, 8, 8, 2, INK);
    // en-tête : avancement du sprint
    gx.fillStyle = "#fff"; gx.fillRect(66, 0, 934, 66); gx.fillStyle = "#e6e2db"; gx.fillRect(66, 65, 934, 1.5);
    txt(end > 0 && out < 0.5 ? "Sprint terminé" : "Sprint en cours", 92, 34, "700 23px Montserrat, sans-serif", INK);
    const pr = prog * (1 - out); rr(420, 29, 300, 10, 5, "#e6e2db"); if (pr > 0.02) rr(420, 29, 300 * pr, 10, 5, ORG); txt(Math.round(pr * 100) + " %", 736, 35, "600 17px Montserrat, sans-serif", INK);
    who(908, 33, 16, "#c9c4ba"); gx.lineWidth = 3; gx.strokeStyle = "#fff"; [[932, INK], [956, ORG]].forEach(([x, c]) => { gx.beginPath(); gx.arc(x, 33, 18, 0, PI * 2); gx.fillStyle = "#fff"; gx.fill(); who(x, 33, 16, c); });
    // colonnes
    ["À faire", "En cours", "Terminé"].forEach((s, c) => {
      const on = q >= 0 && end < 0 && c === to ? grab * go : 0; rr(CX[c] - 14, 82, CW + 28, 544, 14, "#e9e5de"); if (on > 0.02) { gx.lineWidth = 3 * on; gx.strokeStyle = ORG; gx.beginPath(); gx.roundRect(CX[c] - 12, 84, CW + 24, 540, 13); gx.stroke(); }
      txt(s, CX[c] + 2, 108, "700 17px Montserrat, sans-serif", INK); const v = end > 0 ? (out > 0.5 ? 0 : B.n[c]) : q < 0 ? KST[0].n[c] : (u > 0.76 ? B : A).n[c]; rr(CX[c] + CW - 34, 96, 34, 24, 12, "#fff"); txt(String(v), CX[c] + CW - 17, 109, "700 14px Montserrat, sans-serif", INK, "center");
    });
    // cartes
    const born = (x) => { const z = cl((t - 0.1 - x * 0.12) / 0.45); return z * (1 + 0.12 * Math.sin(PI * z)); };
    for (let x = 0; x < 5; x++) { if (x === mn && q >= 0 && end < 0) continue; const E = end > 0 ? KST[8].p[x] : [mix(A.p[x][0], B.p[x][0], re), mix(A.p[x][1], B.p[x][1], re), A.p[x][2]]; const p = q < 0 ? KST[0].p[x] : E, gone = end > 0 ? 1 - ez((end - 1.9 - x * 0.09) / 0.4) : 1, hop = end > 0 ? -12 * Math.sin(PI * cl((end - 0.15 - x * 0.1) / 0.4)) : 0; card(x, set, p[0], p[1] + hop, 0, born(x) * gone, p[2] === 2 ? 1 : 0); }
    if (q >= 0 && end < 0) card(mn, set, cp[0], cp[1], grab, 1, to === 2 ? ez((u - 0.78) / 0.2) : 0);
    // curseur
    const pc = end > 0 ? [mix(KST[8].p[2][0] + hx, 560, ez(end / 1)), mix(KST[8].p[2][1] + hy, 560, ez(end / 1))] : cur, cs = 1.25 * (1 - 0.14 * grab);
    gx.save(); gx.translate(pc[0], pc[1]); gx.scale(cs, cs); gx.beginPath(); [[0, 0], [0, 25], [6, 19.5], [10, 28.5], [14.5, 26.5], [10.6, 17.8], [18.5, 17.5]].forEach(([x, y], z) => gx[z ? "lineTo" : "moveTo"](x, y)); gx.closePath(); gx.lineWidth = 4; gx.strokeStyle = "#fff"; gx.lineJoin = "round"; gx.stroke(); gx.fillStyle = INK; gx.fill(); gx.restore();
    gx.restore();
  };
  if (ag) { ag.seek = (v) => (agT = v); const b = ag.parentNode; b.addEventListener("pointermove", (e) => { const q = b.getBoundingClientRect(); ptr.x = ((e.clientX - q.left) / q.width) * 2 - 1; ptr.y = ((e.clientY - q.top) / q.height) * 2 - 1; }); b.addEventListener("pointerleave", () => (ptr.x = ptr.y = 0)); }

  /* ---- Management de la qualité : un lot de pièces est contrôlé, la pièce non conforme est repérée, corrigée puis validée ---- */
  const ql = $(".qly"), qx = ql && ql.getContext("2d"), m1 = { x: 9, y: 9, on: 0, k: 0 }, GP = 0.25, GR = 0.112, TE = 12, CY = 11.8, BAD = [[0, -1], [1, 0], [-1, 1]];
  // engrenage de rayon 1 ; len(i) = hauteur de la dent i (1 : conforme)
  const gear = (len) => { const p = new Path2D(), st = (PI * 2) / TE; for (let i = 0; i < TE; i++) { const a = i * st - PI / 2, R = 0.78 + 0.22 * len(i); [[-0.3, 0.78], [-0.19, R], [0.19, R], [0.3, 0.78]].forEach(([o, q], n) => p[i || n ? "lineTo" : "moveTo"](q * cos(a + o * st), q * Math.sin(a + o * st))); } p.closePath(); return p; };
  const G1 = ql && gear(() => 1);
  const quality = (now) => {
    const b = ql.parentNode, W = b.clientWidth, H = b.clientHeight; if (W < 4 || b.style.visibility === "hidden") return;
    const d = min(1.5, devicePixelRatio || 1), pw = Math.round(W * d), hh = Math.round(H * d); if (ql.width !== pw || ql.height !== hh) { ql.width = pw; ql.height = hh; }
    const U = max(min(W, H * 0.92), H * 0.5), ax = W / U / 2, ay = H / U / 2, T = RM ? 3 : now / 1000, n = Math.floor(T / CY), t = T - n * CY, D = BAD[n % 3];
    const k = ez((t - 4) / 1.1) - ez((t - 8) / 1.1), Z = mix(1, 3.1, k), g = cl((t - 5.2) / 2) * PI * 2, sy = mix(-ay - 0.04, ay + 0.04, cl((t - 1.3) / 2.3)), swp = t > 1.3 && t < 3.6, spin = PI * ez((t - 9.2) / 1.5);
    const nx = Math.ceil(ax / GP), ny = Math.ceil(ay / GP), all = [];
    qx.setTransform(d * U, 0, 0, d * U, pw / 2, hh / 2); qx.fillStyle = "#242425"; qx.fillRect(-ax, -ay, 2 * ax, 2 * ay);
    qx.scale(Z, Z); qx.translate(-D[0] * GP * k, -D[1] * GP * k);
    m1.k += (m1.on - m1.k) * 0.1;
    for (let i = -nx; i <= nx; i++) for (let l = -ny; l <= ny; l++) {
      const x = i * GP, y = l * GP, e = Math.hypot(i, l) * 0.09, s = RM ? 1 : ez((t - e) / 0.6) * (1 - ez((t - 10.9 - e * 0.5) / 0.5)); if (s < 0.01) continue;
      const ho = m1.k * ez(1 - Math.hypot(x - m1.x, y - m1.y) / 0.32) * (1 - k);
      all.push({ x, y, s: s * GR * (1 + 0.1 * ho), a: ((i + l) & 1 ? -1 : 1) * (spin + (1 - ez((t - e) / 0.9)) * 1.6 + ho * 0.9), bad: i === D[0] && l === D[1] });
    }
    const pth = gear((i) => (i > 0 && i < 4 ? mix(i === 2 ? 0 : 0.35, 1, ez((g - (i * PI) / 6) / 0.35 + 0.5)) : 1));
    const put = (o, f) => { qx.save(); qx.translate(o.x, o.y); qx.rotate(o.a); qx.scale(o.s, o.s); f(o.bad ? pth : G1); qx.restore(); };
    // contours, puis matière révélée sous la ligne de contrôle
    qx.lineWidth = 0.035; qx.lineJoin = "round"; qx.strokeStyle = "#fff"; if (t < 3.7) all.forEach((o) => put(o, (p) => qx.stroke(p)));
    qx.save(); if (t < 3.6) { qx.beginPath(); qx.rect(-ax, -ay - 1, 2 * ax, sy + ay + 1); qx.clip(); }
    all.forEach((o) => put(o, (p) => {
      qx.fillStyle = o.bad ? "#ff7f00" : "#fff"; qx.fill(p);
      if (o.bad && g > 0) { qx.beginPath(); qx.moveTo(0, 0); qx.arc(0, 0, 1.3, -PI / 2, -PI / 2 + g); qx.closePath(); qx.clip(); qx.fillStyle = "#fff"; qx.fill(p); }
    }));
    qx.restore();
    // moyeu et validation
    all.forEach((o) => {
      const ok = o.bad ? cl((t - 7.3) / 0.45) : cl((t - 1.35 - (2.3 * (o.y + ay)) / (2 * ay)) / 0.35);
      qx.save(); qx.translate(o.x, o.y); qx.scale(o.s, o.s);
      qx.beginPath(); qx.arc(0, 0, 0.45, 0, PI * 2); qx.fillStyle = "#242425"; qx.fill(); if (t < 3.7 && sy < o.y + 0.05) { qx.lineWidth = 0.035; qx.strokeStyle = "#fff"; qx.stroke(); }
      if (ok > 0) { const u = min(1, ok / 0.4), v = cl((ok - 0.4) / 0.6); qx.lineWidth = 0.11; qx.lineCap = "round"; qx.lineJoin = "round"; qx.strokeStyle = "#ff7f00"; qx.beginPath(); qx.moveTo(-0.2, 0.01); qx.lineTo(-0.2 + 0.14 * u, 0.01 + 0.15 * u); if (v > 0) qx.lineTo(-0.06 + 0.27 * v, 0.16 - 0.31 * v); qx.stroke(); }
      if (o.bad && t > 5 && t < 8.2) {
        const w = ez((t - 5) / 0.3) * (1 - ez((t - 7.7) / 0.4)), e = g - PI / 2;
        qx.lineCap = "butt"; qx.lineWidth = 0.028 * w; qx.strokeStyle = qx.fillStyle = "#ff7f00"; qx.beginPath(); qx.arc(0, 0, 1.1, -PI / 2, e); qx.stroke();
        qx.beginPath(); qx.arc(1.1 * cos(e), 1.1 * Math.sin(e), 0.055 * w, 0, PI * 2); qx.fill();
      }
      qx.restore();
    });
    if (swp) { qx.fillStyle = "#ff7f00"; qx.fillRect(-ax, sy - 0.004, 2 * ax, 0.008); }
  };
  if (ql) { const b = ql.parentNode; b.addEventListener("pointermove", (e) => { const q = b.getBoundingClientRect(), U = max(min(q.width, q.height * 0.92), q.height * 0.5); m1.x = (e.clientX - q.left - q.width / 2) / U; m1.y = (e.clientY - q.top - q.height / 2) / U; m1.on = 1; }); b.addEventListener("pointerleave", () => (m1.on = 0)); }

  /* ---- 2. Transversales : deux cartes ; au défilement l'une se retourne en s'élargissant, puis passe la main à l'autre ---- */
  const TK = tv ? $$(".tv__k", tv) : [], TA = tv && $$(".xa", tv), TH = $(".tv__h"), GO = [0.88, 1.84], hv = TK.map(() => ({ x: 0, y: 0, on: 0, a: 0, b: 0 }));
  // le retournement suit uniquement le défilement, avec un léger amorti
  const sp = [0, 0, 0, 0].map(() => ({ x: 0, v: 0 })); let lt = 0;
  const trans = () => {
    const y = at(tv), fil = $(".fil"); if (fil) { const r = tv.getBoundingClientRect(), m = innerHeight / 2; fil.classList.toggle("on-dark", r.top < m && r.bottom > m); }
    if (!pin) return;
    const now = performance.now(), dt = min(0.4, (now - lt) / 1000); lt = now;
    const sa = ez((y - 0.14) / 0.64), to = [sa, ez((y - 1.1) / 0.64), sa * (1 - ez((y - 1.08) / 0.46)), ez((y - 1.3) / 0.46)];
    const wn = 14, n = max(1, Math.ceil(dt * 120)), h1 = dt / n; sp.forEach((q, i) => { for (let j = 0; j < n; j++) { q.v += (wn * wn * (to[i] - q.x) - 2 * wn * q.v) * h1; q.x += q.v * h1; } });
    const [a, b, f1, f2] = sp.map((q) => cl(q.x)), W = TH.parentNode.clientWidth, H = innerHeight, sd = max(W * 0.045, W / 2 - 800 + W * 0.045), r = W - sd - 26, g = 18, h = min(H - 134, 760), top = max(100, (H + 66 - h) / 2);
    const x0 = sd + TH.offsetWidth + W * 0.035, w0 = (r - x0 - g) / 2, big = (r - sd - g) * 0.66, sm = r - sd - g - big;
    TH.style.left = sd + "px"; TH.style.transform = `translateX(${(-(sd + TH.offsetWidth + 40) * ez(a * 1.5)).toFixed(1)}px)`;
    const w1 = mix(w0, mix(big, sm, b), a), x1 = mix(x0, sd, a), w2 = mix(w0, mix(sm, big, b), a), x2 = r - w2;
    [[x1, w1, 180 * f1, f1], [x2, w2, -180 * f2, f2]].forEach(([x, w, ry, p], k) => {
      const e = TK[k], F = e.firstElementChild, m = hv[k], up = (1 - ez((y + 0.85) / (0.72 + 0.16 * k))) * H * (0.16 + 0.2 * k); m.a += ((m.on ? m.x : 0) - m.a) * 0.09; m.b += ((m.on ? m.y : 0) - m.b) * 0.09;
      const mv = Math.sin(PI * p);
      e.style.cssText = `width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;transform:translate(${x.toFixed(1)}px,${(top + up).toFixed(1)}px);z-index:${mv > 0.02 ? 2 : 1}`;
      F.style.transform = `perspective(1900px) scale(${(1 - 0.07 * mv).toFixed(4)}) rotateX(${(-m.b * 5).toFixed(2)}deg) rotateY(${(ry + m.a * 6).toFixed(2)}deg)`;
      $(".tv__t", e).style.width = big.toFixed(1) + "px"; $("img", e).style.scale = (1.14 - 0.12 * cl((y + 0.8) / 2.4) + 0.02 * abs(m.a)).toFixed(4);
    });
  };
  const go = (k) => { const Y = tv.getBoundingClientRect().top + scrollY + GO[k] * innerHeight; window.__lenis ? __lenis.scrollTo(Y, { duration: 1.5 }) : scrollTo({ top: Y, behavior: "smooth" }); };
  if (!RM) TK.forEach((e, k) => {
    e.addEventListener("click", (v) => { if (v.target.closest("a")) return; if (pin) go(k); else { e.dataset.t = 1; e.classList.toggle("is-back"); } });
    e.addEventListener("focusin", () => { if (pin) { if (abs(at(tv) - GO[k]) > 0.3) go(k); } else e.classList.add("is-back"); });
    e.addEventListener("pointermove", (v) => { if (v.pointerType !== "mouse") return; const q = e.getBoundingClientRect(); hv[k].x = (v.clientX - q.left) / q.width - 0.5; hv[k].y = (v.clientY - q.top) / q.height - 0.5; hv[k].on = 1; });
    e.addEventListener("pointerleave", () => (hv[k].on = 0));
    // petits écrans : la carte se retourne une fois d'elle-même en arrivant au milieu de l'écran
    new IntersectionObserver((es, o) => es.forEach((n) => { if (n.isIntersecting && !pin) { o.disconnect(); setTimeout(() => { if (!e.dataset.t && !pin) e.classList.add("is-back"); }, 1100); } }), { threshold: 0.75 }).observe(e);
  });

  /* ---- 3. Carte et travelling ---- */
  const cards = st ? $$(".st__c", st) : [], cv = $(".cl"), sCI = $(".cl__i"), sCR = $(".cl__r"), sCW = $(".cl__ws"), sCE = $(".cl__e"), wd = $$(".cl__w"), hf = $$(".cl__ph"), hi = hf.map((e) => $("img", e));
  const stack = () => cards.forEach((c) => { const q = ez((innerHeight - c.getBoundingClientRect().top) / innerHeight), g = $("figure", c); $("img", c).style.scale = (1.3 - 0.3 * q).toFixed(4); g.style.clipPath = `inset(${(16 * (1 - q)).toFixed(1)}% ${(12 * (1 - q)).toFixed(1)}% round ${(20 * (1 - q)).toFixed(0)}px)`; });
  /* Réalités industrielles : le titre est une fenêtre sur la photo, on zoome à travers une lettre jusqu'au plein écran, puis la photo se range à droite et le texte arrive */
  const SM = $(".st__m"), SF = SM && $("figure", SM.parentNode), SI = SF && $("img", SF), SX = SM && $(".st__t", SM.parentNode), F1 = (n) => `500 ${n}px "Playfair Display", serif`, F2 = (n) => `italic 500 ${n}px "Playfair Display", serif`, L1 = "Une expertise ancrée dans les", L2 = "réalités industrielles";
  let zk = null; const ps = { x: 0, y: 0, a: 0, b: 0 };
  // point de passage : l'endroit le plus épais des lettres, pour que le zoom traverse la matière et non le vide
  const aim = () => {
    if (!SM) return; const n = 260, c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true }); g.font = F2(n); const w = Math.ceil(g.measureText(L2).width) + 40, h = n * 1.5 | 0; c.width = w; c.height = h; g.font = F2(n); g.fillText(L2, 20, n * 1.1);
    const D = g.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && D[(y * w + x) * 4 + 3] > 200; let best = 0, P = [w / 2, h / 2, 10];
    for (let y = 0; y < h; y += 4) for (let x = w * 0.3 | 0; x < w * 0.72; x += 3) { if (!on(x, y)) continue; let m = 1; while (m < 60 && on(x - m, y) && on(x + m, y) && on(x, y - m) && on(x, y + m) && on(x - m * 0.7 | 0, y - m * 0.7 | 0) && on(x + m * 0.7 | 0, y + m * 0.7 | 0) && on(x + m * 0.7 | 0, y - m * 0.7 | 0) && on(x - m * 0.7 | 0, y + m * 0.7 | 0)) m++; if (m > best) { best = m; P = [x, y, m]; } }
    zk = { x: (P[0] - 20) / n, y: (P[1] - n * 1.1) / n, r: P[2] / n, w: (w - 40) / n };
  };
  const stage = () => {
    if (!zk) aim(); const y = at(st), W = SM.clientWidth, H = SM.clientHeight; if (W < 4) return;
    const sd = max(W * 0.045, W / 2 - 800 + W * 0.045), r = W - sd - 26, h = min(H - 134, 760), top = max(100, (H + 66 - h) / 2), xl = W * 0.515;
    const p = cl((y - 0.1) / 0.95), e = ez((y - 1.2) / 0.6), k = cl((y - 1.1) / 1.1); ps.a += (ps.x - ps.a) * 0.07; ps.b += (ps.y - ps.b) * 0.07;
    // photo : fenêtre plein écran puis carte à droite ; le regard reste au centre de la fenêtre
    const B = [mix(0, xl, e), mix(0, top, e), mix(W, r, e), mix(H, top + h, e)], bw = B[2] - B[0], bh = B[3] - B[1], R = 0.5556, iw = max(mix(max(W, H / R) * (1.32 - 0.26 * ez(p)), max(W * 0.8, (h / R) * 1.12), e) * (1.05 - 0.05 * k), bw * 1.03, (bh / R) * 1.03), ih = iw * R;
    const cx = mix(W * 0.56, (xl + r) / 2, e), cy = mix(H * 0.5, top + h * 0.42, e), ix = max(B[2] - iw, min(B[0], cx - iw * 0.62 - ps.a * 26)), iy = max(B[3] - ih, min(B[1], cy - ih * 0.3 - ps.b * 16));
    SI.style.width = W + "px"; SI.style.transform = `translate(${ix.toFixed(1)}px,${iy.toFixed(1)}px) scale(${(iw / W).toFixed(4)})`;
    SF.style.clipPath = `inset(${B[1].toFixed(1)}px ${(W - B[2]).toFixed(1)}px ${(H - B[3]).toFixed(1)}px ${B[0].toFixed(1)}px round ${(16 * cl(e * 4)).toFixed(1)}px)`; SF.style.setProperty("--d", (0.34 * (1 - ez(p * 1.5))).toFixed(3));
    SX.style.left = sd + "px"; SX.style.width = (xl - sd - W * 0.05).toFixed(1) + "px"; SX.classList.toggle("is-in", y > 1.5);
    const fil = $(".fil"), q = st.getBoundingClientRect(); if (fil && q.top < H / 2 && q.bottom > H / 2) fil.classList.toggle("on-dark", y > 0.86 && e < 0.45);
    // masque : papier ivoire, première ligne pleine, seconde ligne découpée
    SM.style.visibility = p < 1 ? "visible" : "hidden"; if (p >= 1) return;
    const d = min(2, devicePixelRatio || 1), pw = Math.round(W * d), ph2 = Math.round(H * d), c = SM.getContext("2d"); if (SM.width !== pw || SM.height !== ph2) { SM.width = pw; SM.height = ph2; }
    const n = min((min(W * 0.86, 1560)) / zk.w, H * 0.3), n1 = n * 0.36, x0 = (W - n * zk.w) / 2, y0 = H * 0.5 + n * 0.42, tx = x0 + zk.x * n, ty = y0 + zk.y * n, sE = (Math.hypot(W, H) * 0.56) / (zk.r * n), u = p * p * (1.6 - 0.6 * p), s = Math.exp(Math.log(sE) * u) * (0.84 + 0.16 * ez((y + 0.75) / 0.75)), g = ez(p * 1.4), X = mix(tx, W / 2, g), Y = mix(ty, H / 2, g);
    c.setTransform(d, 0, 0, d, 0, 0); c.globalCompositeOperation = "source-over"; c.fillStyle = "#f2f0eb"; c.clearRect(0, 0, W, H); c.fillRect(0, 0, W, H);
    c.setTransform(d * s, 0, 0, d * s, d * (X - tx * s), d * (Y - ty * s)); c.textAlign = "left"; c.textBaseline = "alphabetic";
    if (s < 14) { c.font = F1(n1); c.fillStyle = "#242425"; c.fillText(L1, x0 + n * 0.03, y0 - n * 0.98); }
    c.globalCompositeOperation = "destination-out"; c.font = F2(n); c.fillStyle = "#000"; c.fillText(L2, x0, y0);
    if (p > 0.9) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = cl((p - 0.9) / 0.1); c.fillRect(0, 0, pw, ph2); c.globalAlpha = 1; }
  };
  if (SM && !RM) { SM.parentNode.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; ps.x = e.clientX / innerWidth - 0.5; ps.y = e.clientY / innerHeight - 0.5; }); document.fonts && Promise.all([document.fonts.load(F2(100), L2), document.fonts.load(F1(100), L1)]).then(aim); }
  /* Satisfaction : la photo est coupée en deux, client d'un côté, collaborateur de l'autre ; les moitiés se referment sur la poignée de main, puis la photo se range et le contenu arrive */
  const SP = 0.4;
  const meet = () => {
    const y = at(cv), W = $(".cl__pin", cv).clientWidth, H = innerHeight; if (W < 4) return;
    const sd = max(W * 0.045, W / 2 - 800 + W * 0.045), c = ez((y - 0.18) / 0.76), k = ez((y - 0.1) / 0.34), m = ez((y - 1.02) / 0.6), en = 1 - ez((y + 0.75) / 0.75);
    // rectangle de la photo réunie : au centre, puis à gauche
    const s0 = min(H * 0.8, W * 0.42), h1 = min(H - 134, 760), w1 = min(W * 0.4, h1 * 1.05, 640), top1 = max(100, (H + 66 - h1) / 2);
    const w = mix(s0, w1, m), h = mix(s0, h1, m), x = mix((W - s0) / 2, sd, m), yy = mix((H + 50 - s0) / 2, top1, m), a = w * SP;
    const q = max(w, h) * (1.16 - 0.14 * c), ox = (w - q) * 0.5, oy = (h - q) * 0.45, gl = (1 - c) * x + en * a, gr = (1 - c) * (W - x - w) + en * (w - a), dy = (1 - c) * H * 0.035, r = 18, ri = (r * (1 - ez((c - 0.8) / 0.2))).toFixed(1);
    [[x - gl, yy - dy, a + (c >= 1 ? 1 : 0), ox, `${c < 0.02 ? 0 : r}px ${ri}px ${ri}px ${c < 0.02 ? 0 : r}px`], [x + a + gr, yy + dy, w - a, ox - a, `${ri}px ${c < 0.02 ? 0 : r}px ${c < 0.02 ? 0 : r}px ${ri}px`]].forEach(([X, Y, bw, ix, rad], i) => {
      hf[i].style.cssText = `width:${bw.toFixed(1)}px;height:${h.toFixed(1)}px;border-radius:${rad};transform:translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;
      hi[i].style.cssText = `width:${q.toFixed(1)}px;height:${q.toFixed(1)}px;transform:translate(${ix.toFixed(1)}px,${oy.toFixed(1)}px)`;
    });
    sCI.style.width = min(W - s0 - W * 0.07, 860).toFixed(0) + "px"; sCI.style.visibility = k > 0.99 ? "hidden" : "visible"; [...sCI.children].forEach((e, i) => { const n = cl(k * 1.3 - i * 0.15); e.style.transform = `translateY(${(-60 * n).toFixed(1)}px)`; e.style.clipPath = n ? `inset(-10% -5% ${(110 * n).toFixed(1)}% -5%)` : ""; });
    sCR.style.left = (sd + w1 + W * 0.055).toFixed(0) + "px"; sCR.style.width = (W - sd * 2 - w1 - W * 0.055 - 20).toFixed(0) + "px";
    const p = cl((y - 1.4) / 0.62); sCW.style.setProperty("--p", p.toFixed(4)); wd.forEach((e, i) => e.classList.toggle("is-in", p > 0.04 + i * 0.25)); sCE.classList.toggle("is-in", y > 1.92);
  };

  const va = $(".vals");

  /* ---- Mise en place ---- */
  const setup = () => {
    pin = !RM && innerWidth >= 900 && innerHeight >= 540;
    document.documentElement.classList.toggle("xp-pin", pin); document.documentElement.classList.toggle("tv-flip", !RM);
    if (!pin) { [...ph, ...pa, it, ...cards, sCI, ...sCI.children, sCR, sCW, ...hf, ...hi, ...$$(".tv__h,.tv__k,.tv__f,.tv__t,.tv__v img")].forEach((e) => e.removeAttribute("style")); im.forEach((e) => (e.style.scale = "")); }
    if (!pin && SM) [SF, SI, SX].forEach((e) => e.removeAttribute("style")); if (pin) { cards.forEach((c) => ($("img", c).style.scale = "")); }
    const H = innerHeight, top = (e, c) => e.getBoundingClientRect().top - c.getBoundingClientRect().top;
    A.forEach((e, k) => (e.style.top = (pin ? (s0(k) + T + 0.06) * H + 90 : top(sc[k], px)) + "px"));
    TA && TA.forEach((e, k) => (e.style.top = (pin ? GO[k] * H + 90 : top(TK[k], tv) - 20) + "px"));
    window.ScrollTrigger && ScrollTrigger.refresh();
  };
  setup(); let rt = 0; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(setup, 120); }); addEventListener("load", setup);
  if (RM) { [...sc, ...wd].forEach((s) => s.classList.add("is-in")); const fix = () => { ag && agile(0); ql && quality(0);   }; fix(); addEventListener("resize", fix); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !pin) e.target.closest(".px__sc").classList.add("is-in"); }), { threshold: 0.15 });
  const watch = () => sc.forEach((s) => { const u = $("ul", s); io.unobserve(u); io.observe(u); }); watch();
  const iw = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !pin) e.target.classList.add("is-in"); }), { threshold: 0.6 }), ww = () => wd.forEach((e) => { iw.unobserve(e); iw.observe(e); }); ww(); addEventListener("resize", () => setTimeout(ww, 200));
  addEventListener("resize", () => setTimeout(watch, 200));
  const loop = (now) => { requestAnimationFrame(loop); if (pin && near(px)) poles(now); if (ag && near(ag.parentNode)) agile(now); if (ql && near(ql.parentNode)) quality(now); if (tv && near(tv)) trans(); else if (!near(px)) { const f = $(".fil.on-dark"); f && f.classList.remove("on-dark"); }   if (st && near(st)) (pin ? stage : stack)(); if (pin && near(cv)) meet(); const f2 = $(".fil"), h2 = innerHeight / 2; f2 && [cv, va].forEach((e) => { if (!e) return; const r = e.getBoundingClientRect(); if (r.top < h2 && r.bottom > h2) f2.classList.add("on-dark"); }); };
  requestAnimationFrame(loop);
})();

/* « Parlons de votre projet » : la photo s'ouvre jusqu'aux bords de l'écran en dézoomant, puis glisse doucement */
(() => {
  const box = document.querySelector(".ctp"); if (!box || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const bg = box.querySelector(".ctp__bg"), im = bg.querySelector("img"); let on = false;
  box.classList.add("ctp--anim");
  const loop = () => {
    if (!on) return; requestAnimationFrame(loop);
    const r = box.getBoundingClientRect(), H = innerHeight, x = Math.max(0, Math.min(1, (H - r.top) / (H * 0.8))), o = x * x * (3 - 2 * x), p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - H / 2) / H));
    bg.style.clipPath = o < 1 ? `inset(${(14 * (1 - o)).toFixed(2)}% ${(17 * (1 - o)).toFixed(2)}% round ${(22 * (1 - o)).toFixed(1)}px)` : "";
    im.style.transform = `translateY(${(-p * 7).toFixed(2)}%) scale(${(1.22 - 0.22 * o).toFixed(4)})`;
    if (o > 0.55) box.classList.add("is-in");
  };
  new IntersectionObserver((es) => { const v = es[es.length - 1].isIntersecting; if (v && !on) { on = true; loop(); } on = v; }).observe(box);
})();

/* ---- Fond des sections anthracite : une trame de points très fins, parcourue par un relief lent ; elle s'éclaire un peu sous le curseur ---- */
(() => {
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches, { sin, exp, min, max, round } = Math;
  const css = document.createElement("style");
  css.textContent = ":where(.tv__pin,.cl__pin,.vals){position:relative}.tv__pin,.cl__pin,.vals{isolation:isolate}.xbg{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}";
  document.head.append(css);
  document.querySelectorAll(".tv__pin,.cl__pin,.vals.dark").forEach((box, n) => {
    const c = document.createElement("canvas"); c.className = "xbg"; c.setAttribute("aria-hidden", "true"); box.append(c);
    const g = c.getContext("2d"), S = 18, tx0 = [...box.querySelectorAll("h2,.cl__i p,.cl__w,.cl__e p")]; let zs = [], fr = 0, on = false, run = false, mx = 0, my = 0, tx = 0, ty = 0, h = 0, hv = 0;
    const draw = (t) => {
      const W = c.clientWidth, H = c.clientHeight, d = min(devicePixelRatio || 1, 2); if (!W) return;
      if (c.width !== round(W * d) || c.height !== round(H * d)) { c.width = round(W * d); c.height = round(H * d); }
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); h += (hv - h) * 0.05; mx += (tx - mx) * 0.08; my += (ty - my) * 0.08;
      /* les points s'effacent autour des textes, pour que rien ne passe derrière une phrase */
      if (fr++ % 6 === 0) { const o = c.getBoundingClientRect(); zs = tx0.map((e) => { let a = 1; for (let q = e; q && q !== box; q = q.parentElement) a *= +getComputedStyle(q).opacity; const R = document.createRange(); R.selectNodeContents(e); const b = R.getBoundingClientRect(); return [b.left - o.left, b.top - o.top, b.right - o.left, b.bottom - o.top, a]; }).filter((z) => z[4] > 0.05 && z[2] > z[0]); }
      const lo = new Path2D(), mi = new Path2D(), hi = new Path2D(), k = n * 2.1;
      for (let j = 0; j * S < H + S; j++) for (let i = 0; i * S < W + S; i++) {
        const x = i * S + (j & 1) * S / 2, y = j * S;
        const a = sin(x * 0.0088 + y * 0.0056 - t * 0.4 + k) + sin(y * 0.0112 - x * 0.0046 + t * 0.29 + k * 1.7) + 0.7 * sin((x + y) * 0.0067 + t * 0.21);
        const v = max(0, (a + 1.1) / 3.6), m = h > 0.01 ? h * exp(-((x - mx) ** 2 + (y - my) ** 2) / 26000) : 0, f = zs.reduce((s, z) => { const dx = max(z[0] - x, 0, x - z[2]), dy = max(z[1] - y, 0, y - z[3]), u = min(1, max(0, (dx * dx + dy * dy) ** 0.5 - 8) / 70); return min(s, 1 - z[4] * (1 - u)); }, 1); if (f < 0.06) continue;
        const q = min(1, v * v * 1.25 + 0.55 * m) * f, r = (0.7 + 1.35 * q) * (0.4 + 0.6 * f);
        const p = q > 0.5 ? hi : q > 0.2 ? mi : lo, yy = y - 9 * v; p.moveTo(x + r, yy); p.arc(x, yy, r, 0, 7);
      }
      g.fillStyle = "rgba(255,255,255,.15)"; g.fill(lo); g.fillStyle = "rgba(255,127,0,.32)"; g.fill(mi); g.fillStyle = "rgba(255,127,0,.5)"; g.fill(hi);
    };
    if (RM) { new ResizeObserver(() => draw(4)).observe(c); return; }
    const tick = (now) => { if (!on) { run = false; return; } draw(now / 1000); requestAnimationFrame(tick); };
    box.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; const r = box.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (!hv) { mx = tx; my = ty; } hv = 1; });
    box.addEventListener("pointerleave", () => { hv = 0; });
    new IntersectionObserver((es) => { on = es[es.length - 1].isIntersecting; if (on && !run) { run = true; requestAnimationFrame(tick); } }).observe(box);
  });
})();

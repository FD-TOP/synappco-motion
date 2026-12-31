/* Pourquoi SynAppco : FAQ et vague de points de l'appel à contacter */
(() => {
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches, { sin, cos, min, max, abs, exp, PI } = Math;
  const cl = (x) => max(0, min(1, x)), dpr = () => min(2, devicePixelRatio || 1);
  const fit = (cv, g) => { const d = dpr(), W = cv.clientWidth, H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); return [W, H]; };
  const run = (el, f) => { let on = false, id = 0; const t = (n) => { if (!on) { id = 0; return; } f(n / 1000); id = requestAnimationFrame(t); }; new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !id) id = requestAnimationFrame(t); }).observe(el); };

  /* ---- FAQ : un cadran de bord ; les questions suivent l'arc de l'anneau, l'aiguille va vers la question ouverte ---- */
  const fq = document.querySelector(".fq"), pan = fq && fq.querySelector(".fq__in");
  if (pan) {
    const items = [...fq.querySelectorAll(".fq__l2 li")], btn = items.map((x) => x.querySelector("button")), dial = fq.querySelector(".fq__d"), go = fq.querySelector(".fq__go"), list = fq.querySelector(".fq__r"), cv = fq.querySelector(".fq__c"), g = cv.getContext("2d");
    const small = () => innerWidth < 900, TM = 10, { asin, atan2, sqrt, hypot } = Math, SP = PI * 2;
    let cur = 0, W = 0, H = 0, p = RM ? 1 : 0, an = -PI / 2, last = 0, used = 0, hold = false, mx = 0, my = 0, tx = 0, ty = 0, px = -1e4, py = -1e4, T0 = 0, key = "", pts = [], tg = [];
    const show = (k) => {
      cur = k; used = 0; T0 = last;
      items.forEach((x, j) => { x.classList.toggle("is-on", j === k); btn[j].setAttribute("aria-expanded", j === k); });
      if (small()) setTimeout(() => window.ScrollTrigger && ScrollTrigger.refresh(), 800);
      if (RM) setTimeout(() => draw(1), 60);
    };
    btn.forEach((b, k) => {
      b.addEventListener("click", () => show(small() && k === cur ? -1 : k));
      let id = 0;
      b.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && !small() && k !== cur) id = setTimeout(() => show(k), 140); });
      b.addEventListener("pointerleave", () => clearTimeout(id));
    });
    list.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hold = true; });
    list.addEventListener("pointerleave", () => { hold = false; });
    list.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) hold = true; });
    list.addEventListener("focusout", () => { hold = false; });
    pan.addEventListener("pointermove", (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; const r = pan.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; });
    pan.addEventListener("pointerleave", () => { px = py = -1e4; });
    const wrap = (a) => atan2(sin(a), cos(a)), dot = (x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); };
    /* silhouettes dans un cadre de 100 × 70, lues case par case pour en faire des points */
    const SIG = [[[184,17],[194,16],[210,16],[222,17],[234,19],[249,23],[261,27],[276,33],[282,36],[282,37],[282,38],[277,44],[274,49],[269,67],[264,83],[258,98],[251,112],[243,123],[236,131],[227,139],[218,146],[211,151],[208,151],[188,144],[179,140],[174,137],[168,131],[154,110],[150,102],[148,96],[146,90],[148,78],[148,64],[146,55],[144,48],[141,42],[138,39],[134,35],[128,31],[129,30],[135,28],[153,22],[170,18]],[[84,58],[85,59],[86,65],[88,72],[90,77],[92,80],[98,86],[106,91],[115,96],[128,101],[132,104],[136,109],[142,117],[154,139],[157,148],[157,156],[157,161],[153,186],[153,197],[155,204],[158,211],[162,217],[166,222],[167,224],[167,236],[165,248],[161,260],[158,268],[149,281],[140,291],[130,299],[115,309],[112,312],[108,317],[104,324],[102,332],[101,338],[103,348],[103,351],[100,349],[86,339],[76,330],[65,320],[58,311],[45,293],[35,274],[27,254],[21,232],[19,221],[18,210],[18,186],[20,168],[25,148],[28,138],[33,125],[37,116],[43,105],[54,89],[67,73],[76,64]],[[332,75],[333,75],[335,77],[348,94],[357,107],[363,119],[369,133],[373,145],[376,156],[379,170],[381,194],[380,207],[379,224],[376,239],[372,252],[368,264],[364,274],[356,289],[349,300],[339,313],[333,320],[322,331],[310,341],[299,349],[290,355],[278,361],[264,367],[252,371],[238,375],[221,378],[210,379],[194,379],[186,378],[166,376],[153,373],[151,372],[151,371],[160,366],[165,361],[170,354],[173,344],[174,338],[174,334],[171,323],[169,310],[168,302],[168,288],[168,278],[170,268],[173,260],[176,252],[182,241],[188,234],[190,233],[201,232],[207,231],[212,229],[218,226],[222,223],[227,218],[230,214],[233,208],[235,202],[236,196],[236,190],[236,184],[234,178],[232,172],[228,165],[227,163],[230,157],[234,151],[247,134],[252,128],[262,119],[277,108],[294,99],[316,90],[320,88],[327,82]]];
    const ONE = ["logo", "", "usine", "engrenages"], SEC = ["auto", "rail", "aero", "energie"];
    const plot = (nm, R) => {
      const cw = R * 1.16, n = max(34, min(66, Math.round(cw / 5.4))), m = Math.round(n * 0.7), st = cw / n, c = document.createElement("canvas"); c.width = n; c.height = m;
      const k = c.getContext("2d", { willReadFrequently: true }), W = "#fff", O = "#f70"; k.scale(n / 100, m / 70);
      const P = (d, f) => { k.fillStyle = f; k.fill(new Path2D(d), "evenodd"); }, cut = (fn) => { k.globalCompositeOperation = "destination-out"; fn(); k.globalCompositeOperation = "source-over"; };
      const C = (x, y, r, f) => { k.fillStyle = f; k.beginPath(); k.arc(x, y, r, 0, 7); k.fill(); };
      const gear = (x, y, r, z, a, f) => { k.fillStyle = f; k.beginPath(); for (let i = 0; i <= z * 24; i++) { const u = (i / (z * 24)) * SP, q = r * (1 + 0.13 * max(-1, min(1, cos(z * (u - a)) * 2.6))); k.lineTo(x + cos(u) * q, y + sin(u) * q); } k.fill(); };
      if (nm === "logo") { k.save(); k.translate(50, 35); k.scale(0.172, 0.172); k.translate(-199, -197); SIG.forEach((o) => { k.fillStyle = O; k.beginPath(); o.forEach((q) => k.lineTo(q[0], q[1])); k.fill(); }); k.restore(); }
      else if (nm === "auto") {
        P("M3,46C3,38 8,35 19,33L30,30C38,19 44,15 55,15C67,15 74,20 81,30C92,32 97,35 97,42V48Q97,52 92,52H8Q3,52 3,47Z", W);
        cut(() => { P("M36,30C41,22 46,19.5 53,19.5V30ZM57,19.5C65,19.5 69,22 74,30H57Z", W); C(24, 51, 12, W); C(76, 51, 12, W); });
        [24, 76].forEach((x) => { C(x, 51, 9.5, O); cut(() => C(x, 51, 3.6, W)); });
      } else if (nm === "rail") {
        P("M2,46C7,33 20,19 38,16H99V50H7Q0,50 2,46Z", W);
        cut(() => { P("M20,30L32,21H39V30ZM46,21H55V30H46ZM60,21H69V30H60ZM74,21H83V30H74ZM88,21H97V30H88Z", W); k.fillRect(8, 37, 92, 5); });
        k.fillStyle = O; k.fillRect(11, 37.6, 88, 3.8); k.fillRect(0, 56, 100, 3.6);
      } else if (nm === "aero") {
        C(50, 35, 33, W); cut(() => C(50, 35, 28.5, W));
        for (let i = 0; i < 12; i++) { k.save(); k.translate(50, 35); k.rotate((i / 12) * SP); P("M7,-2C14,-6 20,-6 26.5,-3.5L25.5,4C19,0 13,0 8,3Z", W); k.restore(); }
        cut(() => C(50, 35, 10, W)); C(50, 35, 7.6, O);
      } else if (nm === "energie") {
        C(50, 35, 33, W); cut(() => C(50, 35, 28.5, W)); P("M55,11L33,39H47L43,59L67,30H52.5Z", O);
      } else if (nm === "usine") {
        P("M6,62V32L26,20V32L46,20V32L66,20V32H72L74,6H85L88,62Z", W);
        cut(() => { [14, 32, 50].forEach((x) => k.fillRect(x - 1.5, 39, 13, 11)); k.fillRect(70, 47, 11, 15); });
        k.fillStyle = O; [14, 32, 50].forEach((x) => k.fillRect(x, 40.5, 10, 8)); k.fillRect(0, 64, 96, 3.4);
      } else { gear(36, 36, 24, 12, 0.1, W); cut(() => C(36, 36, 10, W)); gear(75, 25, 14.5, 8, 0.32, O); cut(() => C(75, 25, 5.5, W)); }
      const D = k.getImageData(0, 0, n, m).data, out = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const e = (j * n + i) * 4, a = D[e + 3] / 255; if (a > 0.22) out.push([(i + 0.5) * st - cw / 2, (j + 0.5) * st - (m * st) / 2, st * 0.4 * sqrt(a), D[e + 2] < 128 ? 1 : 0]); }
      return out;
    };
    const draw = (t) => {
      const dt = min(0.25, max(0, t - last)), ez = (v) => 1 - exp(-dt * v), step = min(1, max(0, t - last)); last = t;
      const o = pan.getBoundingClientRect(), d = dial.getBoundingClientRect(), R = d.width / 2, cx = d.left - o.left + R, cy = d.top - o.top + R, sm = small();
      if (!RM) {
        const to = cl((innerHeight * 0.92 - d.top) / (innerHeight * 0.55));
        p += (1 - (1 - to) ** 3 - p) * ez(3.6); tx += (mx - tx) * ez(3); ty += (my - ty) * ez(3);
        if (!hold && !sm && p > 0.9 && (used += step) >= TM) show((cur + 1) % items.length);
      }
      // les questions épousent l'arc
      const R2 = R + (list.offsetLeft - (cx + R)), arc = (y) => sqrt(max(0, R2 * R2 - min(R2 * 0.94, abs(y)) ** 2)) - R2;
      const sh = [], ys = btn.map((b, k) => { const q = b.getBoundingClientRect(), y = q.top + q.height / 2 - o.top - cy, z = items[k].getBoundingClientRect(), a = z.top - o.top - cy, e = z.bottom - o.top - cy; sh[k] = arc(a > 0 ? a : e < 0 ? e : 0); items[k].style.transform = sm ? "" : `translate3d(${sh[k] + (1 - p) * (120 + k * 50)}px,0,0)`; return y; });
      go.style.transform = sm ? "" : `translate3d(${sh[sh.length - 1] + (1 - p) * 320}px,0,0)`;
      const ang = sm ? items.map((_, k) => PI / 2 + (1.5 - k) * 0.42) : ys.map((y) => asin(max(-0.95, min(0.95, y / (R + 20)))));
      const goal = cur < 0 ? an : ang[cur];
      if (RM) an = goal; else an += wrap(goal - an) * ez(5);

      g.clearRect(0, 0, W, H);
      // graduations : elles s'allongent et s'allument près de la question ouverte
      const N = 180, n = N * p, white = [], hot = [];
      for (let i = 0; i < N; i++) {
        const a = -PI / 2 + (i / N) * SP; if (i > n) break;
        const near = exp(-((wrap(a - an) / 0.17) ** 2)), big = i % 15 === 0, m = (big ? 4 : 2) + Math.round(near * 5), c = cos(a), s = sin(a);
        for (let k = 0; k < m; k++) { const r = R - k * 6.5 + near * 9; (near > 0.12 ? hot : white).push(cx + c * r, cy + s * r, (big ? 1.5 : 1.15) + near * 1.5 - k * 0.09); }
      }
      // anneau du temps de lecture
      const M = 120, u = RM || sm ? 1 : used / TM, r1 = R * 0.79;
      for (let i = 0; i < M * p; i++) { const a = an + (i / M) * SP; (!sm && i / M < u ? hot : white).push(cx + cos(a) * r1, cy + sin(a) * r1, !sm && i / M < u ? 1.9 : 0.9); }
      g.fillStyle = "rgba(255,255,255,.62)"; g.beginPath(); for (let i = 0; i < white.length; i += 3) dot(white[i], white[i + 1], white[i + 2]); g.fill();
      g.fillStyle = "#FF7F00"; g.beginPath(); for (let i = 0; i < hot.length; i += 3) dot(hot[i], hot[i + 1], hot[i + 2]);
      // repères des questions et aiguille
      ang.forEach((a, k) => { const w = exp(-((wrap(a - an) / 0.12) ** 2)); dot(cx + cos(a) * (R + 20), cy + sin(a) * (R + 20), (3 + w * 4) * p); });
      if (!sm && cur >= 0) { const v = exp(-((wrap(goal - an) / 0.06) ** 2)) * p, x0 = cx + cos(goal) * (R + 20) + 14, x1 = list.offsetLeft + sh[cur] - 12, y = cy + sin(goal) * (R + 20); if (v > 0.05) for (let x = x0; x < x0 + (x1 - x0) * v; x += 8) dot(x, y, 1.4 + 1.1 * max(0, sin(x * 0.09 - t * 6))); }
      g.fill();
      // forme en points : elle change avec la question (et passe d'un secteur à l'autre)
      const q = max(0, cur), nm = q === 1 ? SEC[RM ? 0 : Math.floor((t - T0) / 2.5) % 4] : ONE[q];
      if (nm + R !== key) { const first = !pts.length; key = nm + R; tg = plot(nm, R); if (first || RM) pts = Array.from({ length: 2600 }, (_, i) => { const v = tg[Math.floor(i * tg.length / 2600)]; return [v[0], v[1], v[2], v[3], 3.5 + 5 * abs(sin(i * 12.9898))]; }); }
      const ox = cx + tx * 9, oy = cy + R * 0.2 + ty * 7 + (RM ? 0 : sin(t * 0.9) * R * 0.012), sp = 1 + (1 - p) * 1.6, L = pts.length, B = [[], []];
      pts.forEach((a, i) => {
        const b = tg[Math.floor(i * tg.length / L)], z = ez(a[4]);
        a[0] += (b[0] - a[0]) * z; a[1] += (b[1] - a[1]) * z; a[2] += (b[2] - a[2]) * z; a[3] += (b[3] - a[3]) * z;
        let x = ox + a[0] * sp, y = oy + a[1] * sp; const w = hypot(x - px, y - py), f = w < 70 ? (1 - w / 70) ** 2 * 26 / (w || 1) : 0;
        x += (x - px) * f; y += (y - py) * f;
        const u = RM ? 0 : exp(-((((a[0] + a[1] * 0.5) / R + 1.5 - ((t * 0.5) % 3)) / 0.09) ** 2));
        const rr = a[2] * p * (1 + u * 0.3); if (rr > 0.25) B[a[3] > 0.5 ? 1 : 0].push(x, y, rr);
      });
      B.forEach((b, i) => { g.fillStyle = i ? "#FF7F00" : "#fff"; g.beginPath(); for (let k = 0; k < b.length; k += 3) dot(b[k], b[k + 1], b[k + 2]); g.fill(); });
    };
    const size = () => { [W, H] = fit(cv, g); draw(RM ? 1 : last); };
    new ResizeObserver(size).observe(cv);
    if (!RM) run(pan, draw);
  }

  /* ---- vague : une nappe de points qui se plisse, comme sur le site d'origine ---- */
  const sec = document.querySelector(".ctw");
  if (sec) {
    const cv = sec.querySelector("canvas"), g = cv.getContext("2d");
    const ttl = sec.querySelector(".ctw__t"); let tr = 0, tb = 0, W = 0, H = 0, mx = -999, my = 0, hv = 0, ho = 0;
    const B = [[], [], [], [], []], C = ["rgba(255,127,0,.26)", "rgba(255,127,0,.46)", "rgba(255,127,0,.72)", "#FF8F1F", "#FFB357"];
    const draw = (t) => {
      g.clearRect(0, 0, W, H); ho += (hv - ho) * 0.06; B.forEach((b) => { b.length = 0; });
      const sm = W < 900, nx = Math.ceil(W / (sm ? 6 : 7)), ny = sm ? 34 : 54, h = min(H, 860), y0 = H - h * (sm ? 0.17 : 0.25);
      for (let i = 0; i <= nx; i++) {
        const u = i / nx, s = u * max(1, min(1.35, W / 1300)), pin = 0.08 + 0.92 * abs(sin(s * 5.6 + 0.5 + t * 0.09)) ** 1.25, c = h * (0.1 * sin(s * 6.4 - t * 0.32) + 0.045 * sin(s * 13 + t * 0.4)), hot = pin < 0.3 ? 1 - pin / 0.3 : 0;
        for (let j = 0; j < ny; j++) {
          const v = j / (ny - 1) - 0.5, x = u * W * 1.06 - W * 0.03 + 34 * sin(v * 5 + s * 4 + t * 0.22);
          let y = y0 + c + v * h * 0.62 * pin + h * 0.03 * sin(v * 8 + s * 9 - t * 0.7);
          if (ho > 0.01) { const d = exp(-(((x - mx) / 130) ** 2) - ((y - my) / 130) ** 2); y -= d * 26 * ho; }
          if (y > H || y < 0) continue;
          const f = cl((x - tr) / 160) + cl((y - tb) / 60); if (f <= 0.05) continue;
          const e = min(1, f) * (1 - abs(v) * 1.25) * 0.85 + hot * 0.9 + 0.22 * sin(s * 7 - t * 0.9 + v * 4), k = max(0, min(4, Math.floor(e * 3.1)));
          B[k].push(x, y);
        }
      }
      B.forEach((b, k) => { g.fillStyle = C[k]; const r = 1.1 + k * 0.28; for (let i = 0; i < b.length; i += 2) g.fillRect(b[i], b[i + 1], r, r); });
    };
    new ResizeObserver(() => { [W, H] = fit(cv, g); const a = sec.getBoundingClientRect(), q = document.createRange(); q.selectNodeContents(ttl); const c = q.getBoundingClientRect(); tr = c.right - a.left + 10; tb = c.bottom - a.top + 6; draw(RM ? 3 : performance.now() / 1000); }).observe(cv);
    if (!RM) { run(sec, draw); sec.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; hv = 1; }); sec.addEventListener("pointerleave", () => { hv = 0; }); }
  }
})();

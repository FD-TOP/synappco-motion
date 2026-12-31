/* Page Contact : trois colonnes dans un même bloc. Une surface de points très fins occupe le bas ;
   des ondes partent de la colonne choisie. */
(function () {
  "use strict";
  var root = document.querySelector(".tv3"); if (!root) return;
  var items = [].slice.call(root.querySelectorAll(".tv3__i")), cur = 0, W = [1, 0, 0], X = [0, 0, 0];
  var wait = 0, over = false, key = false; /* défilement automatique : 3,5 s par colonne, en pause au survol et au clavier */
  function show(n) { wait = 0; if (n === cur) return; cur = n; items.forEach(function (e, i) { e.classList.toggle("is-on", i === n); e.querySelector("button").setAttribute("aria-expanded", i === n); }); if (still) { W = [0, 0, 0]; W[n] = 1; setTimeout(draw, 60); } }
  var still = matchMedia("(prefers-reduced-motion:reduce)").matches, fine = matchMedia("(hover:hover)").matches;
  items.forEach(function (e, i) {
    var b = e.querySelector("button");
    b.addEventListener("click", function () { show(i); });
    b.addEventListener("focus", function () { if (b.matches(":focus-visible")) show(i); });
    if (fine) e.addEventListener("mouseenter", function () { show(i); });
  });
  root.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") over = true; });
  root.addEventListener("pointerleave", function () { over = false; wait = 0; });
  root.addEventListener("focusin", function (e) { key = e.target.matches(":focus-visible"); });
  root.addEventListener("focusout", function () { key = false; wait = 0; });
  var cv = root.querySelector("canvas"), g = cv.getContext("webgl", { alpha: true, antialias: false, preserveDrawingBuffer: still }), draw = function () {}; if (!g) return;
  var VS = "attribute vec2 q;uniform vec2 res;uniform float t,dot,hor;uniform vec3 sx,w;varying vec4 col;" +
    "float rip(float d,float k){return sin(d*17.-t*2.1)*exp(-d*1.15)*smoothstep(0.,.12,d+.05)*k;}" +
    "void main(){float z=q.y,p=1./(1.+z*2.6);vec2 g=vec2(q.x,z*1.9);" +
    "float a=rip(length(g-vec2(sx.x,.55)),w.x),b=rip(length(g-vec2(sx.y,.55)),w.y),c=rip(length(g-vec2(sx.z,.55)),w.z),h=a+b+c;" +
    "float swell=.016*sin(q.x*2.3+t*.35)+.012*sin(z*7.-t*.4+q.x);" +
    "float mid=res.x/res.y*.5,x=mid+(q.x-mid)*p*1.75;" +
    "float y=hor+(1.12-hor)*p-(h*.105+swell)*p*1.5;" +
    "gl_Position=vec4(x*res.y/res.x*2.-1.,1.-y*2.,0.,1.);" +
    "float k=smoothstep(.06,.5,h);" +
    "gl_PointSize=dot*(.62+1.25*p)*(1.+.55*k);" +
    "vec3 base=mix(vec3(.36,.36,.37),vec3(.80,.80,.80),smoothstep(-.5,.45,h)*.75+p*.2);" +
    "col=vec4(mix(base,vec3(1.,.498,0.),k),smoothstep(1.,.72,z));}";
  var FS = "precision mediump float;varying vec4 col;void main(){float a=col.a*(1.-smoothstep(.36,.5,length(gl_PointCoord-.5)));gl_FragColor=vec4(col.rgb*a,a);}";
  var pr = g.createProgram();
  [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]].forEach(function (s) { var o = g.createShader(s[0]); g.shaderSource(o, s[1]); g.compileShader(o); g.attachShader(pr, o); });
  g.bindAttribLocation(pr, 0, "q"); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) { console.warn(g.getProgramInfoLog(pr)); return; }
  g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  var U = {}; ["res", "t", "dot", "hor", "sx", "w"].forEach(function (k) { U[k] = g.getUniformLocation(pr, k); });
  var n = 0, r = 1, T = 4, raf = 0, last = 0, on = false, cw = 0, ch = 0, small = false;
  function size() {
    cw = root.clientWidth; ch = cv.clientHeight; cw = cv.clientWidth; small = innerWidth < 900; r = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(cw * r); cv.height = Math.round(ch * r); g.viewport(0, 0, cv.width, cv.height);
    var A = cw / ch, sp = 7.2 / ch, m = A / 2, half = m * 2.15, pts = [], rows = small ? 60 : 84;
    for (var j = 0; j < rows; j++) { var z = Math.pow(j / (rows - 1), 1.12), p = 1 / (1 + z * 2.6), lim = Math.min(half, m / (p * 1.75) + .1); for (var x = -Math.ceil(lim / sp) * sp; x <= lim; x += sp) pts.push(m + x + (j % 2) * sp / 2, z); }
    n = pts.length / 2; g.bufferData(g.ARRAY_BUFFER, new Float32Array(pts), g.STATIC_DRAW); draw();
  }
  draw = function () {
    var m = cw / ch / 2, p = 1 / (1 + .55 / 1.9 * 2.6) * 1.75; /* la source est placée sous le milieu de la colonne */
    items.forEach(function (e, i) { X[i] = m + ((small ? cw / 2 : e.offsetLeft + e.offsetWidth / 2) / ch - m) / p; });
    g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform2f(U.res, cv.width, cv.height); g.uniform1f(U.t, T); g.uniform1f(U.dot, 1.75 * r); g.uniform1f(U.hor, small ? .12 : .555);
    g.uniform3f(U.sx, X[0], X[1], X[2]); g.uniform3f(U.w, W[0], W[1], W[2]); g.drawArrays(g.POINTS, 0, n);
  };
  size(); new ResizeObserver(size).observe(cv);
  cv.addEventListener("webglcontextlost", function () { on = false; });
  if (still) return;
  function loop(now) { raf = 0; if (!on) return; var el = Math.max(0, (now - last) / 1000), dt = Math.min(.1, el); last = now; T += dt; if (!over && !key && (wait += Math.min(2, el)) >= 3.5) show((cur + 1) % 3); for (var i = 0; i < 3; i++) W[i] += ((i === cur ? 1 : 0) - W[i]) * (1 - Math.exp(-dt * 2.6)); draw(); raf = requestAnimationFrame(loop); }
  new IntersectionObserver(function (e) { on = e[e.length - 1].isIntersecting; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }).observe(root);
})();

/* Espaces candidats et client : deux brins de points s'enroulent et passent d'un panneau à l'autre sans coupure. */
(function () {
  "use strict";
  var box = document.querySelector(".spaces"); if (!box) return;
  var still = matchMedia("(prefers-reduced-motion:reduce)").matches, T = 2, raf = 0, last = 0, on = false, M = { x: 0, tx: 0, z: 0, tz: 0, c: null };
  var C = [].map.call(box.querySelectorAll(".space"), function (e) {
    var c = document.createElement("canvas"); c.className = "space__c"; c.setAttribute("aria-hidden", "true"); e.appendChild(c);
    return { e: e, c: c, g: c.getContext("2d"), ink: e.classList.contains("space--dark") ? "#FFFFFF" : "#242425", w: 0, h: 0, x: 0 };
  });
  function size() { var d = Math.min(devicePixelRatio || 1, 2); C.forEach(function (k) { k.w = k.c.clientWidth; k.h = k.c.clientHeight; k.x = k.e.offsetLeft; k.c.width = k.w * d; k.c.height = k.h * d; k.g.setTransform(d, 0, 0, d, 0, 0); }); if (!raf) draw(); }
  function draw() {
    var full = box.clientWidth, pulse = (T * 210) % (full + 700) - 350;
    C.forEach(function (k) {
      var g = k.g, ink = new Path2D(), or = new Path2D(), H = k.h, x, j, s;
      function at(X) { var m = k === M.c ? Math.exp(-Math.pow((X - k.x - M.x) / 95, 2)) * M.z : 0; return { a: H * (.25 + .05 * Math.sin(X * .006 + T * .5) + .1 * m), y: H * .47 + H * .035 * Math.sin(X * .0045 - T * .4), p: Math.exp(-Math.pow((X - pulse) / 70, 2)), m: m }; }
      function dot(P, x, y, r) { P.moveTo(x + r, y); P.arc(x, y, r, 0, 6.2832); }
      for (x = -4; x < k.w + 4; x += 4.6) {
        var X = x + k.x, o = at(X);
        for (s = 0; s < 2; s++) for (j = 0; j < 5; j++) {
          var th = X * .0125 - T * .85 + s * Math.PI + (j - 2) * .13, z = Math.sin(th);
          dot(s ? ink : or, x + (j % 2) * 2.3, o.y + Math.cos(th) * o.a, (1.12 + .62 * z) * (1 + .75 * o.p + .35 * o.m));
        }
      }
      for (x = 25 - (k.x % 25); x < k.w; x += 25) { /* barreaux */
        var XX = x + k.x, q = at(XX), t = XX * .0125 - T * .85, c = Math.cos(t);
        for (j = -4; j <= 4; j++) dot(j < 0 ? ink : or, x, q.y + c * q.a * j / 5.2, .8 + .35 * Math.sin(t) * j / 4 + .7 * q.p);
      }
      g.clearRect(0, 0, k.w, H); g.fillStyle = k.ink; g.fill(ink); g.fillStyle = "#FF7F00"; g.fill(or);
    });
  }
  function loop(now) { raf = 0; if (!on) return; var dt = Math.max(0, Math.min(.1, (now - last) / 1000)); last = now; T += dt; M.x += (M.tx - M.x) * (1 - Math.exp(-dt * 9)); M.z += (M.tz - M.z) * (1 - Math.exp(-dt * 4)); draw(); raf = requestAnimationFrame(loop); }
  new ResizeObserver(size).observe(box); size();
  if (still) return;
  C.forEach(function (k) {
    k.e.addEventListener("pointermove", function (e) { M.tx = e.clientX - k.e.getBoundingClientRect().left; if (M.c !== k) { M.c = k; M.x = M.tx; M.z = 0; } M.tz = 1; });
    k.e.addEventListener("pointerleave", function () { M.tz = 0; });
  });
  new IntersectionObserver(function (e) { on = e[e.length - 1].isIntersecting; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }).observe(box);
})();

/* Plan d'accès : zoom (boutons, double clic, pincement) et déplacement. Les plans sont tous centrés sur l'adresse,
   donc plus on zoome, plus on s'en rapproche. */
(function () {
  "use strict";
  var f = document.querySelector(".carte__f"); if (!f) return;
  var still = matchMedia("(prefers-reduced-motion:reduce)").matches, im = [].slice.call(f.querySelectorAll("img")), pin = f.querySelector("svg"), bt = document.querySelectorAll(".carte__z button");
  var L = im.map(function (e) { return +e.dataset.z; }), n = L.length, i = 0, z = L[0], x = 0, y = 0, raf = 0; /* x, y : décalage du centre, en pixels à l'échelle affichée */
  function load(k) { var e = im[k]; if (e && e.dataset.src) { e.onload = render; e.src = e.dataset.src; e.removeAttribute("data-src"); } }
  function ready(k) { return im[k].complete && im[k].naturalWidth > 0; }
  function base() { return Math.max(1, f.clientWidth / 2560, f.clientHeight / 1024); }
  function render() {
    var b = base(), k = 0; while (k < n - 1 && z > L[k] + 1e-3) k++;
    var s = b * Math.pow(2, z - L[z >= L[k] - 1e-3 ? k : k - 1]), mx = Math.max(0, 1280 * s - f.clientWidth / 2), my = Math.max(0, 512 * s - f.clientHeight / 2);
    x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y));
    var full = false; for (var j = n - 1; j >= 0; j--) {
      var o = j ? Math.max(0, Math.min(1, (z - L[j - 1]) / (L[j] - L[j - 1]) * 1.6)) : 1, on = !full && o > 0 && ready(j), t = b * Math.pow(2, z - L[j]);
      im[j].style.visibility = on ? "visible" : "hidden"; if (!on) continue;
      im[j].style.opacity = o; im[j].style.transform = "translate(" + -x + "px," + -y + "px) scale(" + t + ")";
      if (o === 1 && Math.abs(x) + f.clientWidth / 2 <= 1280 * t + 1 && Math.abs(y) + f.clientHeight / 2 <= 512 * t + 1) full = true;
    }
    pin.style.transform = "translate(" + -x + "px," + -y + "px)";
  }
  function set(v, px, py) { var q = Math.pow(2, v - z); x = (x + px) * q - px; y = (y + py) * q - py; z = v; render(); } /* px, py : point qui reste fixe */
  function go(k, px, py, home) { /* home : revient sur l'adresse en zoomant */
    k = Math.max(0, Math.min(n - 1, k)); i = k; load(k); load(k + 1); bt[0].disabled = k === n - 1; bt[1].disabled = k === 0; cancelAnimationFrame(raf);
    var a = z, d = L[k] - z, x0 = x, y0 = y, t0 = 0, ms = still ? 1 : 420 + 160 * Math.abs(d);
    raf = requestAnimationFrame(function step(t) { t0 = t0 || t; var u = Math.min(1, (t - t0) / ms), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; if (home) { var q = Math.pow(2, d * e) * (1 - e); z = u === 1 ? L[k] : a + d * e; x = x0 * q; y = y0 * q; render(); } else set(u === 1 ? L[k] : a + d * e, px || 0, py || 0); if (u < 1) raf = requestAnimationFrame(step); });
  }
  bt[0].addEventListener("click", function () { go(i + 1, 0, 0, true); }); bt[1].addEventListener("click", function () { go(i - 1); });
  function at(e) { var r = f.getBoundingClientRect(); return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]; }
  f.addEventListener("dblclick", function (e) { var p = at(e); go(i + 1, p[0], p[1]); });
  var P = {}, gap = 0;
  function two() { var k = Object.keys(P); return k.length === 2 ? [P[k[0]], P[k[1]]] : null; }
  f.addEventListener("pointerdown", function (e) { if (e.button) return; cancelAnimationFrame(raf); P[e.pointerId] = at(e); f.setPointerCapture(e.pointerId); f.classList.add("is-drag"); var t = two(); gap = t ? Math.hypot(t[0][0] - t[1][0], t[0][1] - t[1][1]) : 0; });
  f.addEventListener("pointermove", function (e) {
    var o = P[e.pointerId]; if (!o) return; var p = at(e), t; P[e.pointerId] = p; t = two();
    if (t && gap) { var g = Math.max(1, Math.hypot(t[0][0] - t[1][0], t[0][1] - t[1][1])), v = Math.max(L[0], Math.min(L[n - 1], z + Math.log(g / gap) / Math.LN2)); gap = g; for (var k = 0; k < n; k++) if (L[k] <= v + 2) load(k); set(v, (t[0][0] + t[1][0]) / 2, (t[0][1] + t[1][1]) / 2); }
    else { x -= p[0] - o[0]; y -= p[1] - o[1]; render(); }
  });
  function up(e) { if (!P[e.pointerId]) return; delete P[e.pointerId]; f.classList.remove("is-drag"); gap = 0; var b = 0; L.forEach(function (v, k) { if (Math.abs(v - z) < Math.abs(L[b] - z)) b = k; }); if (Math.abs(L[b] - z) > 1e-3) go(b); else { i = b; } }
  ["pointerup", "pointercancel"].forEach(function (k) { f.addEventListener(k, up); });
  var acc = 0; f.addEventListener("wheel", function (e) { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); e.stopPropagation(); acc += e.deltaY; if (Math.abs(acc) > 30) { var p = at(e), d = acc < 0 ? 1 : -1; acc = 0; if (Math.abs(z - L[i]) < .05) go(i + d, p[0], p[1]); } }, { passive: false });
  im[0].addEventListener("load", render); new ResizeObserver(render).observe(f); render();
  new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { load(1); o.disconnect(); } }).observe(f);
})();

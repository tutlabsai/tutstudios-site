(function () {
  var btn = document.querySelector(".cur");
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)");
  if (!btn || !fine || !fine.matches) return;
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var KEY = "tut-cs-cursor";
  var root = document.documentElement;
  var cv = null, cx = null, dpr = 1, raf = 0;
  var x = -100, y = -100, inside = false, sparks = [];

  function saved() { try { return localStorage.getItem(KEY) !== "normal"; } catch (e) { return true; } }
  function remember(v) { try { localStorage.setItem(KEY, v ? "sun" : "normal"); } catch (e) {} }

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(innerWidth * dpr);
    cv.height = Math.round(innerHeight * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    kick();
  }
  function make() {
    cv = document.createElement("canvas");
    cv.setAttribute("aria-hidden", "true");
    var st = cv.style;
    st.position = "fixed"; st.left = "0"; st.top = "0"; st.width = "100vw"; st.height = "100vh";
    st.pointerEvents = "none"; st.zIndex = "2147483000";
    document.body.appendChild(cv);
    cx = cv.getContext("2d");
    size();
  }
  function sun() {
    var g = cx.createRadialGradient(x, y, 0, x, y, 18);
    g.addColorStop(0, "rgba(255,247,214,1)");
    g.addColorStop(0.3, "rgba(238,216,162,1)");
    g.addColorStop(0.55, "rgba(232,190,90,.95)");
    g.addColorStop(0.78, "rgba(203,112,84,.35)");
    g.addColorStop(1, "rgba(232,190,90,0)");
    cx.fillStyle = g;
    cx.beginPath(); cx.arc(x, y, 18, 0, Math.PI * 2); cx.fill();
    cx.fillStyle = "#E8BE5A";
    cx.beginPath(); cx.arc(x, y, 5.5, 0, Math.PI * 2); cx.fill();
  }
  function frame() {
    raf = 0;
    cx.clearRect(0, 0, innerWidth, innerHeight);
    cx.globalCompositeOperation = "lighter";
    for (var i = sparks.length - 1; i >= 0; i--) {
      var p = sparks[i];
      p.life -= 1; p.x += p.vx; p.y += p.vy; p.vy -= 0.035; p.r *= 0.965;
      if (p.life <= 0 || p.r < 0.4) { sparks.splice(i, 1); continue; }
      var a = p.life / p.max;
      var g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      g.addColorStop(0, "rgba(255,214,120," + (0.85 * a) + ")");
      g.addColorStop(0.5, "rgba(203,112,84," + (0.55 * a) + ")");
      g.addColorStop(1, "rgba(193,80,46,0)");
      cx.fillStyle = g;
      cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, Math.PI * 2); cx.fill();
    }
    cx.globalCompositeOperation = "source-over";
    if (inside) sun();
    if (sparks.length) kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  function move(e) {
    var nx = e.clientX, ny = e.clientY;
    if (!calm && inside) {
      var d = Math.min(Math.hypot(nx - x, ny - y), 60), n = Math.min(4, 1 + Math.floor(d / 12));
      for (var i = 0; i < n && sparks.length < 90; i++) {
        var t = (i + 1) / n;
        sparks.push({ x: x + (nx - x) * t + (Math.random() - .5) * 4, y: y + (ny - y) * t + (Math.random() - .5) * 4,
          vx: (Math.random() - .5) * .6, vy: -Math.random() * .6, r: 7 + Math.random() * 6, life: 0, max: 0 });
        sparks[sparks.length - 1].life = sparks[sparks.length - 1].max = 22 + Math.random() * 14;
      }
    }
    x = nx; y = ny; inside = true; kick();
  }
  function leave() { inside = false; kick(); }

  function on() {
    if (!cv) make();
    cv.hidden = false;
    root.classList.add("sun-cursor");
    addEventListener("pointermove", move, { passive: true });
    document.addEventListener("mouseleave", leave);
    addEventListener("blur", leave);
    addEventListener("resize", size);
  }
  function off() {
    root.classList.remove("sun-cursor");
    removeEventListener("pointermove", move);
    document.removeEventListener("mouseleave", leave);
    removeEventListener("blur", leave);
    removeEventListener("resize", size);
    sparks = []; inside = false;
    if (cv) { cx.clearRect(0, 0, innerWidth, innerHeight); cv.hidden = true; }
  }
  function show(v) {
    btn.setAttribute("aria-pressed", v ? "true" : "false");
    var label = v ? btn.dataset.off : btn.dataset.on;
    btn.setAttribute("aria-label", label); btn.title = label;
    btn.classList.toggle("is-on", v);
  }
  var state = saved();
  btn.hidden = false;
  show(state);
  if (state) on();
  btn.addEventListener("click", function () {
    state = !state; remember(state); show(state);
    if (state) on(); else off();
  });
})();

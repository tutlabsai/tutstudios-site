(function () {
  var btn = document.querySelector(".mus");
  if (!btn || typeof Audio === "undefined") return;
  var KEY = "tut-cs-sound-2";
  var LEVEL = 0.25;
  var music = new Audio(new URL("music.mp3", document.currentScript ? document.currentScript.src : location.href).href);
  music.loop = true;
  music.preload = "auto";
  music.volume = 0;
  var on = false, fade = null;
  var EVENTS = ["pointerdown", "pointerup", "click", "keydown", "touchend", "touchstart", "wheel", "scroll"];

  function remember(v) { try { localStorage.setItem(KEY, v ? "on" : "off"); } catch (e) {} }
  function muted() { try { return localStorage.getItem(KEY) === "off"; } catch (e) { return false; } }
  function show() {
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.setAttribute("aria-label", on ? btn.dataset.off : btn.dataset.on);
    btn.title = on ? btn.dataset.off : btn.dataset.on;
    btn.classList.toggle("is-on", on);
  }
  function ramp(to, ms, done) {
    clearInterval(fade);
    var from = music.volume, steps = Math.max(1, Math.round(ms / 50)), i = 0;
    fade = setInterval(function () {
      i++;
      music.volume = Math.min(1, Math.max(0, from + (to - from) * (i / steps)));
      if (i >= steps) { clearInterval(fade); if (done) done(); }
    }, 50);
  }
  function unwatch() {
    EVENTS.forEach(function (n) { window.removeEventListener(n, onFirst, true); });
  }
  function start(blocked) {
    try { music.currentTime = 0; } catch (e) {}
    var p = music.play();
    function ok() { on = true; show(); unwatch(); ramp(LEVEL, 2000); }
    if (p && p.then) p.then(ok, function () { on = false; show(); if (blocked) blocked(); });
    else ok();
  }
  function stop() {
    on = false; show();
    ramp(0, 800, function () { music.pause(); music.currentTime = 0; });
  }
  function onFirst(ev) {
    if (on || muted()) { unwatch(); return; }
    if (ev.target && ev.target.closest && ev.target.closest(".mus")) return;
    start();
  }
  function watch() {
    EVENTS.forEach(function (n) { window.addEventListener(n, onFirst, { capture: true, passive: true }); });
  }

  btn.hidden = false;
  show();
  btn.addEventListener("click", function () {
    if (on) { unwatch(); stop(); remember(false); } else { start(); remember(true); }
  });
  if (!muted()) start(watch);
  document.addEventListener("visibilitychange", function () {
    if (!on) return;
    if (document.hidden) music.pause(); else { var p = music.play(); if (p && p.catch) p.catch(function () {}); }
  });
})();

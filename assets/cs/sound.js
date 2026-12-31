(function () {
  var btn = document.querySelector(".snd");
  if (!btn || typeof Audio === "undefined") return;
  var KEY = "tut-cs-sound";
  var LEVEL = 0.25;
  var music = new Audio(new URL("music.mp3", document.currentScript ? document.currentScript.src : location.href).href);
  music.loop = false;
  music.preload = "auto";
  music.volume = 0;
  var LIMIT = 30, FADE_AT = 27;
  var on = false, fade = null, ending = false;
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
    ending = false;
    try { music.currentTime = 0; } catch (e) {}
    var p = music.play();
    function ok() { on = true; show(); unwatch(); ramp(LEVEL, 2000); }
    if (p && p.then) p.then(ok, function () { on = false; show(); if (blocked) blocked(); });
    else ok();
  }
  function stop(ms) {
    on = false; show();
    ramp(0, ms || 800, function () { music.pause(); music.currentTime = 0; ending = false; });
  }
  function onFirst(ev) {
    if (on || muted()) { unwatch(); return; }
    if (ev.target && ev.target.closest && ev.target.closest(".snd")) return;
    start();
  }
  function watch() {
    EVENTS.forEach(function (n) { window.addEventListener(n, onFirst, { capture: true, passive: true }); });
  }

  music.addEventListener("timeupdate", function () {
    if (!on || ending) return;
    if (music.currentTime >= FADE_AT) { ending = true; stop((LIMIT - FADE_AT) * 1000); }
  });
  music.addEventListener("ended", function () { if (on) stop(200); });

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

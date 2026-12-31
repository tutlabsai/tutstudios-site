(function () {
  var btn = document.querySelector(".snd");
  if (!btn || typeof Audio === "undefined") return;
  var KEY = "tut-cs-sound";
  var LEVEL = 0.25;
  var music = new Audio(new URL("music.mp3", document.currentScript ? document.currentScript.src : location.href).href);
  music.loop = true;
  music.preload = "none";
  music.volume = 0;
  var on = false, fade = null;

  function remember(v) { try { localStorage.setItem(KEY, v ? "on" : "off"); } catch (e) {} }
  function wanted() { try { return localStorage.getItem(KEY) === "on"; } catch (e) { return false; } }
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
  function start() {
    on = true; show();
    var p = music.play();
    if (p && p.catch) p.catch(function () { on = false; show(); });
    ramp(LEVEL, 2500);
  }
  function stop() {
    on = false; show();
    ramp(0, 800, function () { music.pause(); });
  }
  btn.hidden = false;
  show();
  btn.addEventListener("click", function () {
    if (on) { stop(); remember(false); } else { start(); remember(true); }
  });
  if (wanted()) {
    var first = function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest(".snd")) return;
      document.removeEventListener("pointerdown", first, true);
      document.removeEventListener("keydown", first, true);
      if (!on) start();
    };
    document.addEventListener("pointerdown", first, true);
    document.addEventListener("keydown", first, true);
  }
  document.addEventListener("visibilitychange", function () {
    if (!on) return;
    if (document.hidden) music.pause(); else { var p = music.play(); if (p && p.catch) p.catch(function () {}); }
  });
})();

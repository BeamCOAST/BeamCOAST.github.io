/*
 * BeamCOAST animated background
 *
 * A few faint, slowly undulating "beam" lines with small particles drifting
 * along them. Deliberately subtle: low opacity, low frame rate, paused when
 * the tab is hidden, and a static frame for users who prefer reduced motion.
 */
(function () {
  "use strict";
  if (window.__bcBackground) return; // survive instant navigation
  window.__bcBackground = true;

  // Tuning knobs -----------------------------------------------------------
  var LINES = 6;              // number of beam lines
  var PARTICLES = 36;         // particles drifting along the lines
  var LINE_ALPHA = 0.2;       // line opacity (dark mode)
  var PARTICLE_ALPHA = 0.55;  // particle opacity (dark mode)
  var LIGHT_FACTOR = 0.5;     // opacity multiplier in light mode
  var SPEED = 0.00015;        // wave phase speed (radians per ms)
  var FPS = 30;
  var RGB_DARK = "63, 163, 230";  // lighter PETRA IV blue, visible on dark
  var RGB_LIGHT = "0, 123, 200";  // PETRA IV blue

  var canvas = document.createElement("canvas");
  canvas.id = "bc-background";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);

  var ctx = canvas.getContext("2d");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var width = 0, height = 0, dpr = 1;
  var lines = [], particles = [];

  function rand(min, max) { return min + Math.random() * (max - min); }

  function setup() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    lines = [];
    for (var i = 0; i < LINES; i++) {
      lines.push({
        base: height * (0.25 + 0.5 * (i + 0.5) / LINES) + rand(-20, 20),
        amp: rand(18, 55),
        freq: rand(0.0018, 0.0035),
        phase: rand(0, Math.PI * 2),
        drift: rand(0.6, 1.4) * (i % 2 ? 1 : -1)
      });
    }
    particles = [];
    for (var j = 0; j < PARTICLES; j++) {
      particles.push({
        line: j % LINES,
        x: rand(0, width),
        speed: rand(0.15, 0.45),
        size: rand(0.8, 2.0),
        offset: rand(-6, 6)
      });
    }
  }

  function yAt(line, x, t) {
    return line.base +
      line.amp * Math.sin(x * line.freq + line.phase + t * SPEED * line.drift) +
      line.amp * 0.35 * Math.sin(x * line.freq * 2.3 - t * SPEED * 0.6);
  }

  function draw(t) {
    var light = document.body.getAttribute("data-md-color-scheme") !== "slate";
    var k = light ? LIGHT_FACTOR : 1;
    var RGB = light ? RGB_LIGHT : RGB_DARK;
    ctx.clearRect(0, 0, width, height);

    ctx.lineWidth = 1;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      ctx.strokeStyle = "rgba(" + RGB + "," + (LINE_ALPHA * k) + ")";
      ctx.beginPath();
      for (var x = 0; x <= width + 20; x += 20) {
        var y = yAt(line, x, t);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(" + RGB + "," + (PARTICLE_ALPHA * k) + ")";
    for (var j = 0; j < particles.length; j++) {
      var p = particles[j];
      if (!reduceMotion.matches) {
        p.x += p.speed;
        if (p.x > width + 10) p.x = -10;
      }
      ctx.beginPath();
      ctx.arc(p.x, yAt(lines[p.line], p.x, t) + p.offset, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  var last = 0;
  function loop(now) {
    if (!document.hidden && now - last >= 1000 / FPS) {
      last = now;
      draw(now);
    }
    if (!reduceMotion.matches) requestAnimationFrame(loop);
  }

  function start() {
    setup();
    draw(0);
    if (!reduceMotion.matches) requestAnimationFrame(loop);
  }

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { setup(); draw(performance.now()); }, 150);
  });
  // Redraw immediately when the colour scheme is toggled (matters for reduced motion)
  new MutationObserver(function () { draw(performance.now()); })
    .observe(document.body, { attributes: true, attributeFilter: ["data-md-color-scheme"] });
  if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", start);

  start();
})();

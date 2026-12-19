/* Startup, camera composition and a deterministic 60 Hz simulation clock. */
(function (root) {
  'use strict';
  const app = root.BingoDawn, { clamp, lerp } = app.util;
  function resizeCanvas() {
    const s = app.state, rect = s.canvas.getBoundingClientRect();
    s.width = Math.max(1, rect.width);
     s.height = Math.max(1, rect.height);
     s.dpr = Math.min(2, root.devicePixelRatio || 1);
    s.canvas.width = Math.round(s.width * s.dpr);
     s.canvas.height = Math.round(s.height * s.dpr);
    s.ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
  }
  function drawStormSkyline(ctx, w, h, horizon) {
    const f = app.state.flight;
     if (f.altitude > app.state.cloudBase || app.state.stormProgress < .6) return;
    const alpha = clamp((app.state.stormProgress - .6) * .45, 0, .2);
     ctx.fillStyle = `rgba(40,48,58,${alpha})`;
     ctx.fillRect(0, 0, w, horizon + 30);
  }
  function drawScene() {
    const s = app.state, ctx = s.ctx, w = s.width, h = s.height, f = s.flight;
    const shakeX = (s.rng() - .5) * f.shake * 11, shakeY = (s.rng() - .5) * f.shake * 8;
    const horizon = h * (.39 + clamp(f.altitude / 12000, 0, .1));
    ctx.save();
     ctx.translate(shakeX, shakeY);
    app.terrain.drawTerrain(ctx, w, h, horizon);
     drawStormSkyline(ctx, w, h, horizon);
    app.aircraftRender.drawAircraft(ctx, w, h);
    if (app.career.missionFor(s.missionIndex).type === 'SERUM' && f.distance > .35) drawSerumRing(ctx, w, horizon);
    drawVignette(ctx, w, h);
     ctx.restore();
  }
  function drawSerumRing(ctx, w, horizon) {
    const s = app.state, f = s.flight;
    const near = clamp((1.8 - f.distance) / 1.8, 0, 1);
    const x = w * .78 + (90 - f.heading) * .45;
    const y = w > 900 ? horizon - 8 : horizon - 2;
    const radius = Math.max(34, Math.min(72, w * .045 + near * 10));
    ctx.save();
    ctx.strokeStyle = '#ffd16d'; ctx.lineWidth = 7;
    ctx.shadowColor = '#ffb84e'; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.ellipse(x, y, radius * 1.08, radius * .78, -.08, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#fff0ac'; ctx.lineWidth = 2; ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.ellipse(x, y, radius * .72, radius * .5, -.08, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fff1cb'; ctx.font = '900 11px Arial'; ctx.textAlign = 'center';
    ctx.fillText('SERUM DROP', x, y + radius + 19);
    ctx.restore();
  }
  function drawVignette(ctx, w, h) {
    const gradient = ctx.createRadialGradient(w * .5, h * .44, h * .18, w * .5, h * .45, h * .9);
    gradient.addColorStop(.48, '#251b1900');
     gradient.addColorStop(1, '#251b194d');
     ctx.fillStyle = gradient;
     ctx.fillRect(0, 0, w, h);
  }
  function simulationStep(dt) {
    app.controls.updateKeyboardInput();
     app.flightModel.stepFlight(dt, app.controls.input);
     app.sound.update();
  }
  function frame(timestamp) {
    const s = app.state;
     if (!s.running) return;
    if (!s.lastFrame) s.lastFrame = timestamp;
    const elapsed = Math.min(.1, Math.max(0, (timestamp - s.lastFrame) / 1000));
     s.lastFrame = timestamp;
    if (!s.paused) { s.accumulator += elapsed;
     let count = 0;
     while (s.accumulator >= app.flightModel.DT && count < 6) { simulationStep(app.flightModel.DT);
     s.accumulator -= app.flightModel.DT;
     count++;
     } }
    drawScene();
     app.gauges.updateGaugePanel();
    const toast = document.getElementById('toast');
    toast.innerHTML = s.flight.time < s.toastUntil ? `<div class="toast">${s.toastText}</div>` : '';
    s.frame++;
     root.requestAnimationFrame(frame);
  }
  function showRequestedScreen() {
    const params = new URLSearchParams(root.location.search), s = app.state;
    s.seed = params.get('seed') || 'bingo-dawn';
     s.rng = app.util.seededRandom(s.seed);
    app.career.ensureSavedCareer();
    const screen = params.get('screen');
    if (screen === 'career') { s.screen = 'career';
     s.modal = 'career';
     }
    else if (screen === 'storm') { app.resetFlight('storm');
     s.screen = 'flight';
     s.modal = null;
     s.flight.fuel = 16;
     s.flight.missionTime = 90;
     s.flight.distance = 1.25;
     s.stormProgress = .96;
     }
    else if (screen === 'landing') { app.resetFlight('landing');
     s.flight.bounce = 0;
     s.flight.result = app.landing.gradeTouchdown(s.flight, true);
     s.landingGrade = s.flight.result;
     s.screen = 'landing';
     s.modal = 'landing';
     }
    else { app.resetFlight();
     s.screen = 'flight';
     s.modal = null;
     s.missionIndex = 4;
     s.sortie = Math.max(s.sortie, 5);
     s.flight.fuel = 24;
     s.flight.altitude = 900;
     s.flight.y = 900;
     s.flight.speed = 88;
     s.flight.vsi = -450;
     s.stormProgress = .48;
     }
  }
  function boot() {
    const s = app.state;
     s.canvas = document.getElementById('flight-canvas');
     s.ctx = s.canvas.getContext('2d', { alpha: false });
    resizeCanvas();
     root.addEventListener('resize', resizeCanvas);
     app.controls.installInput();
     showRequestedScreen();
     app.render();
     root.requestAnimationFrame(frame);
  }
  app.main = { boot, resizeCanvas, drawScene, simulationStep, showRequestedScreen };
  boot();
})(window);

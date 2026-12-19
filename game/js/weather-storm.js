/* Seeded gusts, closing strips and the storm wall event. */
(function (root) {
  'use strict';
  const app = root.BingoDawn, { clamp, lerp } = app.util;
  function updateWeather(dt) {
    const s = app.state, f = s.flight;
    s.sceneTime += dt;
    const stage = clamp((s.sortie - 1) / 11, 0, 1);
    const pulse = Math.sin(s.sceneTime * (.7 + stage) + 1.3) * .55 + Math.sin(s.sceneTime * 2.3) * .2;
    s.wind = Math.round(13 + stage * 29 + pulse * 8);
    s.windDirection = (238 + Math.sin(s.sceneTime * .14) * 22 + 360) % 360;
    const stormScreen = s.stormProgress >= .9 || s.screen === 'storm';
    s.cloudBase = stormScreen ? 2100 : 3900 - stage * 1850;
    s.stormProgress = clamp(s.stormProgress + dt * (.0018 + stage * .0012), 0, 1);
    if (f.altitude < s.cloudBase && s.stormProgress > .83) f.shake = Math.max(f.shake, stormScreen ? .045 : .035);
    if (f.missionTime < 28 && !s.stormModalShown && !f.landed) {
      s.stormModalShown = true;
       s.modal = 'storm';
       s.screen = 'storm';
       app.render();
    }
  }
  function closeStripForStorm(stripNumber) {
    app.state.closingStrip = stripNumber;
    app.state.stormProgress = .96;
    app.toast('STRIP ' + stripNumber + ' LOST TO THE WALL', 3);
  }
  function chooseDivert() {
    const s = app.state, f = s.flight;
    s.modal = null;
     s.screen = 'flight';
    const diverted = s.closingStrip === 7 ? 3 : 7;
    f.distance = .9;
     f.heading = diverted === 3 ? 43 : 121;
     f.missionTime = 45;
    f.fuel = Math.max(0, f.fuel - 4);
     f.x += 28;
    app.toast('DIVERTING — PAN ' + diverted + ' IN SIGHT', 3);
    app.sound.playDecision();
  }
  function choosePush() {
    const s = app.state, f = s.flight;
    s.modal = null;
     s.screen = 'flight';
     f.throttle = Math.max(f.throttle, .94);
    f.missionTime = Math.max(f.missionTime, 19);
     f.heat += 9;
    s.stormProgress = Math.min(1, s.stormProgress + .09);
    app.toast('PUSH IT — SALT PAN 4, NOW', 3);
     app.sound.playDecision();
  }
  app.weather = { updateWeather, closeStripForStorm, chooseDivert, choosePush };
})(window);

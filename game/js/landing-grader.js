/* Landing quality is computed from sink, centreline, speed, gear and aircraft damage. */
(function (root) {
  'use strict';
  const app = root.BingoDawn, { clamp } = app.util;
  function gradeTouchdown(f, wasSuccessful) {
    const sink = Math.abs(Math.round(f.vsi)), centerline = Math.abs(Math.round(f.x)), speed = Math.round(f.speed);
    let points = 100;
    points -= clamp((sink - 140) / 19, 0, 38);
     points -= clamp(centerline / 5, 0, 24);
    points -= clamp(Math.abs(speed - 68) / 1.9, 0, 24);
     points -= f.damage * .27;
    if (!f.gear) points -= 65;
     if (f.stall) points -= 15;
    if (f.wrongStrip) points -= 32;
    if (app.career.missionFor(app.state.missionIndex).type === 'SERUM' && !f.serumDelivered) points -= 38;
    const grade = !wasSuccessful ? 'F' : points >= 91 ? 'S' : points >= 79 ? 'A' : points >= 63 ? 'B' : points >= 44 ? 'C' : 'D';
    const shockReduction = app.hasUpgrade('seat') ? 8 : 0;
    const gearReduction = app.hasUpgrade('gear') ? 9 : 0;
    const landingDamage = Math.max(0, (sink > 480 ? Math.round((sink - 400) / 20) : centerline > 72 ? 8 : 0) - shockReduction - gearReduction);
    return { grade, points: Math.round(points), sink, centerline, speed, damage: clamp(Math.round(f.damage + landingDamage), 0, 100), earnings: Math.max(35, Math.round(100 + points * 2.2 - landingDamage * 2)), wasSuccessful };
  }
  function finishLanding(wasSuccessful) {
    const s = app.state, f = s.flight;
     if (f.landingRecorded) return;
    f.landingRecorded = true;
     const result = gradeTouchdown(f, wasSuccessful);
     f.result = result;
     f.damage = result.damage;
    s.landingGrade = result;
     s.earnings += result.earnings;
     s.log.push({ grade: result.grade, title: app.career.missionFor(s.missionIndex).title });
    if (result.wasSuccessful && s.sortie < 12) s.sortie++;
    if (f.wrongStrip) app.toast('WRONG STRIP — REPORT LOGGED', 4);
    if (s.sortie >= 3 && !s.unlocked.includes(1)) s.unlocked.push(1);
     if (s.sortie >= 6 && !s.unlocked.includes(2)) s.unlocked.push(2);
     if (s.sortie >= 9 && !s.unlocked.includes(3)) s.unlocked.push(3);
    app.career.saveCareer();
     s.modal = 'landing';
     s.screen = 'landing';
     app.sound.playChime();
     app.render();
  }
  function debriefMarkup() {
    const r = app.state.landingGrade || { grade: 'A', sink: 180, centerline: 12, speed: 68, damage: 4, earnings: 180, wasSuccessful: true };
    const bars = [['TOUCHDOWN SINK', r.sink, 800, 'ft/min'], ['CENTRELINE', r.centerline, 120, 'ft'], ['STRIP SPEED', r.speed, 150, 'kt']];
    return `<div class="modal">
      <section class="board">
      <div class="board-kicker">DAWN POST • STRIP DEBRIEF</div>
      <h1 class="board-title">${r.wasSuccessful ? 'Landed at first light' : 'Aircraft written off'}</h1>
      <div class="grade-layout">
      <div class="grade-letter">${r.grade}</div>
      <p class="grade-summary">${r.grade === 'S' ? 'TEXTBOOK TOUCHDOWN' : r.grade === 'F' ? 'THE POST IS LOST' : r.grade + ' GRADE • ' + (app.state.flight.serumDelivered ? 'SERUM DELIVERED' : 'AIRFRAME BEAT UP')}</p>
      <div class="grade-bars">${bars.map(([name, value, max, unit]) => `<div class="grade-bar">
      <label>${name} <b>${value} ${unit}</b>
      </label>
      <div class="bar-track">
      <div class="bar-fill" style="width:${clamp(value / max * 100, 4, 100)}%">
      </div>
      </div>
      </div>`).join('')}</div>
      </div>
      <p class="board-copy">AIRFRAME DAMAGE <b>${r.damage}%</b> &nbsp; • &nbsp; SORTIE PAY <b>${r.earnings} CR</b> &nbsp; • &nbsp; SEASON PURSE <b>${app.state.earnings} CR</b>
      </p>
      <div class="board-card">
      <h3>NEXT REFIT PICKS</h3>
      <div class="refit-row">
      <span class="refit-tag">
      <b>130 CR</b>
      <br>AUXILIARY TANK</span>
      <span class="refit-tag">
      <b>145 CR</b>
      <br>REINFORCED GEAR</span>
      <span class="refit-tag">
      <b>155 CR</b>
      <br>STORM RADAR</span>
      </div>
      </div>
      <div class="board-actions">
      <button class="big-button" data-action="career">REFIT / NEXT SORTIE →</button>
      </div>
      </section>
      </div>`;
  }
  app.landing = { gradeTouchdown, finishLanding, debriefMarkup };
})(window);

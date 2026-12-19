/* Big intent labels, controls, help card and readable state banners. Skill: puzzle. */
(function (root) {
  'use strict';
  const app = root.BingoDawn;
  function helpMarkup() {
    return `<div class="modal">
      <section class="board help-board">
      <div class="board-kicker">PILOT CARD • MOTH 3 / MARK II</div>
      <h2 class="board-title">Fly the dawn</h2>
      <div class="board-copy">Hold a shallow descent into the flare pots. A steady centreline and gentle sink win the pan. Red fuel is bingo: divert while a strip is still open, or push through the wall at full power.</div>
      <div class="help-controls">
      <div>
      <b>W / S</b> Throttle</div>
      <div>
      <b>ARROWS</b> Pitch + bank</div>
      <div>
      <b>A / D</b> Rudder trim</div>
      <div>
      <b>MOUSE DRAG</b> Pitch + roll</div>
      <div>
      <b>F</b> Flaps</div>
      <div>
      <b>G</b> Landing gear</div>
      <div>
      <b>B / SPACE</b> Brakes on pan</div>
      <div>
      <b>P</b> Pause</div>
      <div>
      <b>M</b> Mute engine</div>
      <div>
      <b>R</b> Restart sortie</div>
      <div>
      <b>C</b> Career board</div>
      <div>
      <b>H</b> Close pilot card</div>
      </div>
      <div class="board-actions">
      <button class="big-button" data-action="help-close">BACK TO FLIGHT</button>
      </div>
      </section>
      </div>`;
  }
  function stormMarkup() {
    return `<div class="modal">
      <section class="board">
      <div class="board-kicker">STORM WALL • STRIP 7 CLOSING</div>
      <h2 class="board-title">Bingo call</h2>
      <p class="board-copy">Fuel in the red. The east strip is disappearing into the wall. Turn for the long safe pan, or burn what remains and beat the closing flare pots.</p>
      <div class="choice-row">
      <button class="choice" data-action="divert">
      <strong>DIVERT / PAN 3</strong>
      <span>Turn south. Land long on rough salt with reserve for the climb.</span>
      </button>
      <button class="choice" data-action="push">
      <strong>PUSH / PAN 4</strong>
      <span>Full power through the wall. The serum makes the strip before the storm.</span>
      </button>
      </div>
      </section>
      </div>`;
  }
  function pauseMarkup() { return `<div class="modal">
      <section class="board" style="max-width:500px;text-align:center">
      <div class="board-kicker">FLIGHT PAUSED</div>
      <h2 class="board-title">Hold position</h2>
      <button class="big-button" data-action="resume">RESUME / P</button>
      </section>
      </div>`;
       }
  function render() {
    const s = app.state, hud = document.getElementById('hud'), modal = document.getElementById('modal-root');
    hud.innerHTML = s.screen === 'flight' || s.screen === 'storm' || s.screen === 'landing' ? app.career.missionOverlay() + app.gauges.buildGaugePanel() : '';
    let content = '';
    if (s.modal === 'career' || s.screen === 'career') content = app.career.careerMarkup();
    else if (s.modal === 'landing' || s.screen === 'landing') content = app.landing.debriefMarkup();
    else if (s.modal === 'storm') content = stormMarkup();
    else if (s.help) content = helpMarkup();
    else if (s.paused) content = pauseMarkup();
    modal.innerHTML = content;
    const toast = document.getElementById('toast');
    toast.innerHTML = s.flight.time < s.toastUntil ? `<div class="toast">${s.toastText}</div>` : '';
    app.gauges.updateGaugePanel();
  }
  app.render = render;
  app.renderCareer = function renderCareer() { app.state.modal = 'career';
   app.state.screen = 'career';
   render();
   };
  app.hud = { render, helpMarkup, stormMarkup, pauseMarkup };
})(window);

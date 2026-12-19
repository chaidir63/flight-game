/* Seven lit analog instruments and the three dominant numeric readouts. Skill: game-ui-ux. */
(function (root) {
  'use strict';
  const app = root.BingoDawn;
  const specs = [
    ['SPD', 0, 180, 'kt', 'speed'], ['ALT', 0, 12000, 'ft', 'altitude'], ['HDG', 0, 360, 'deg', 'heading'],
    ['VSI', -2000, 2000, 'ft/m', 'vsi'], ['FUEL', 0, 100, '%', 'fuel'], ['HEAT', 0, 120, 'C', 'heat'], ['DAMAGE', 0, 100, '%', 'damage']
  ];
  function gaugeValue(key) {
    const f = app.state.flight;
    if (key === 'speed') return f.speed;
     if (key === 'altitude') return f.altitude;
     if (key === 'heading') return f.heading;
    if (key === 'vsi') return f.vsi;
     if (key === 'fuel') return f.fuel;
     if (key === 'heat') return f.heat;
     return f.damage;
  }
  function gaugeMarkup(spec) {
    const [label, min, max, unit, key] = spec;
    const n = label.replace(/[^A-Z]/g, '');
    return `<div class="gauge" data-gauge="${key}">
      <svg viewBox="0 0 100 78" role="img" aria-label="${label} needle gauge">
      <path class="gauge-arc" d="M14 63 A38 38 0 1 1 86 63"/>${Array.from({ length: 9 }, (_, i) => { const a = (-145 + i * 36.25) * Math.PI / 180, x1 = 50 + Math.cos(a) * 31, y1 = 48 + Math.sin(a) * 31, x2 = 50 + Math.cos(a) * 37, y2 = 48 + Math.sin(a) * 37; return `<line class="gauge-tick" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }).join('')}<line class="gauge-needle" data-needle="${key}" x1="50" y1="48" x2="50" y2="19"/>
      <circle class="gauge-hub" cx="50" cy="48" r="4"/>
      <text x="50" y="69" text-anchor="middle" fill="#829a8e" font-size="7" font-family="Arial">${n}</text>
      </svg>
      <div class="gauge-label">${label}</div>
      <div class="gauge-read" data-read="${key}">000 ${unit}</div>
      </div>`;
  }
  function buildGaugePanel() {
    return `<section class="bottom-panel">
      <div class="panel-heading">
      <strong>SEVEN-GAUGE FLIGHT PANEL</strong>
      <span>MOTH 3 / DAWN POST • ANALOG MARK II</span>
      </div>
      <div class="gauge-row">${specs.map(gaugeMarkup).join('')}</div>
      <div class="major-values">
      <div class="major">
      <small>ALT</small>
      <b data-major="altitude">0000</b>
      </div>
      <div class="major">
      <small>SPD</small>
      <b data-major="speed">000</b>
      </div>
      <div class="major">
      <small>HDG</small>
      <b data-major="heading">000°</b>
      </div>
      </div>
      </section>`;
  }
  function formatGauge(key, value) {
    if (key === 'speed') return `${Math.round(value)} kt`;
     if (key === 'altitude') return `${Math.round(value / 100) * 100} ft`;
    if (key === 'heading') return `${Math.round(value).toString().padStart(3, '0')}°`;
     if (key === 'vsi') return `${Math.round(value)} f/m`;
    if (key === 'fuel') return `${Math.round(value)} %`;
     if (key === 'heat') return `${Math.round(value)} °C`;
     return `${Math.round(value)} %`;
  }
  function drawNeedle(key, value, min, max) {
    const ratio = app.util.clamp((value - min) / (max - min), 0, 1), degrees = -145 + ratio * 290;
    const line = document.querySelector(`[data-needle="${key}"]`);
     if (line) line.setAttribute('transform', `rotate(${degrees} 50 48)`);
    const read = document.querySelector(`[data-read="${key}"]`);
     if (read) read.textContent = formatGauge(key, value);
    const card = document.querySelector(`[data-gauge="${key}"]`);
    if (card) { card.style.borderColor = ((key === 'fuel' && value < 18) || (key === 'heat' && value > 92) || (key === 'damage' && value > 60)) ? '#ff6650' : '';
     card.style.boxShadow = ((key === 'fuel' && value < 18) || (key === 'heat' && value > 92)) ? 'inset 0 0 15px #e8473038' : '';
     }
  }
  function updateGaugePanel() {
    const f = app.state.flight;
    specs.forEach(([label, min, max, unit, key]) => drawNeedle(key, gaugeValue(key), min, max));
    const values = { altitude: String(Math.round(f.altitude / 100) * 100).padStart(4, '0'), speed: String(Math.round(f.speed)).padStart(3, '0'), heading: `${String(Math.round(f.heading)).padStart(3, '0')}°` };
    Object.keys(values).forEach((key) => { const el = document.querySelector(`[data-major="${key}"]`); if (el) el.textContent = values[key]; });
  }
  app.gauges = { buildGaugePanel, updateGaugePanel, gaugeValue, specs };
})(window);

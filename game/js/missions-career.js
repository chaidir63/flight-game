/* Twelve-sortie escalation, strips, four aircraft, 18 refits, earnings and logbook. Skill: level-design. */
(function (root) {
  'use strict';
  const app = root.BingoDawn;
  const missions = [
    { title: 'POST FOR PAN 2', goal: 'Mail pouch • land on the marked strip', strip: 2, type: 'MAIL', fuel: 66, wind: 9 },
    { title: 'SERUM TO PAN 4', goal: 'Thread the ring, then land the serum', strip: 4, type: 'SERUM', fuel: 62, wind: 11 },
    { title: 'NIGHT FLARES', goal: 'Follow the flare pots to the dark strip', strip: 6, type: 'NIGHT', fuel: 56, wind: 15 },
    { title: 'STORM DIVERT', goal: 'Beat the wall; choose a safe strip', strip: 4, type: 'STORM', fuel: 48, wind: 21 },
    { title: 'SERUM TO PAN 4', goal: 'Push or divert before bingo', strip: 4, type: 'SERUM', fuel: 43, wind: 18 },
    { title: 'ROUGH STRIP MAIL', goal: 'Land short and keep the post dry', strip: 5, type: 'MAIL', fuel: 39, wind: 24 },
    { title: 'CLOUD GAP', goal: 'Drop the parcel through the ring below cloud', strip: 3, type: 'SERUM', fuel: 36, wind: 28 },
    { title: 'HEAVY CARGO', goal: 'Ox freight • short pan, heavy on the controls', strip: 7, type: 'CARGO', fuel: 34, wind: 31 },
    { title: 'LAST FLARE', goal: 'Night mail • only the pots are visible', strip: 8, type: 'NIGHT', fuel: 31, wind: 34 },
    { title: 'WALL RUNNER', goal: 'Storm scout • deliver before every strip closes', strip: 1, type: 'STORM', fuel: 28, wind: 38 },
    { title: 'SERUM AT FIRST LIGHT', goal: 'Thin fuel, crosswind and a low cloud deck', strip: 9, type: 'SERUM', fuel: 25, wind: 42 },
    { title: 'THE LAST POST', goal: 'Final heavy run • bring the whole Kalahari home', strip: 4, type: 'CARGO', fuel: 23, wind: 47 }
  ];
  const upgrades = [
    ['tank', 'AUXILIARY TANK', '20% more range', 130], ['tyres', 'ROUGH-FIELD TYRES', 'Tighter pan handling', 110], ['radar', 'STORM RADAR', 'Closing-strip warning', 155],
    ['gear', 'REINFORCED GEAR', 'Harder touchdown limits', 145], ['engine', 'COOLING JACKET', 'Less heat at full power', 125], ['flaps', 'SLOTTED FLAPS', 'More lift at low speed', 140],
    ['aux', 'BELLY TANK', '28% more range', 190], ['brakes', 'PAN BRAKES', 'Shorter rollout', 115], ['compass', 'GYRO COMPASS', 'Steadier heading', 105],
    ['pod', 'INSULATED SERUM POD', 'Protect the cold chain', 135], ['prop', 'WIDE CHORD PROP', 'More pull in climb', 160], ['glass', 'LAMINATED WINDSCREEN', 'Less storm buffeting', 120],
    ['struts', 'CROSSWIND STRUTS', 'Less gust swing', 145], ['flare', 'FLARE KIT', 'Night strip guidance', 95], ['radio', 'LONG WAVE SET', 'Bingo call arrives sooner', 125],
    ['filter', 'SAND FILTER', 'Protect engine in dust', 105], ['seat', 'SHOCK SEAT', 'Soften hard landings', 115], ['skin', 'PATCHED SKIN', 'Repair 18 damage', 90]
  ];
  const aircraftUnlocks = [0, 2, 5, 8];
  function missionFor(index) {
    return missions[Math.max(0, Math.min(missions.length - 1, index))];
  }
  function careerMarkup() {
    const s = app.state, current = Math.min(11, s.sortie - 1), active = missionFor(current);
    return `<div class="modal">
      <section class="board career-board">
      <div class="board-kicker">DAWN POST • KALAHARI AIR SERVICE</div>
      <h1 class="board-title">Season board</h1>
      <div class="board-copy">Twelve dawn sorties. Nine salt-pan strips. One storm wall closing the route. Choose your machine, spend the purse wisely, and bring the serum home.</div>
      <div class="career-grid">
      <div class="board-card">
      <h3>12-SORTIE ROUTE CHART / 9 STRIPS</h3>
      <div class="route-grid">${missions.map((m, i) => `<div class="route-dot ${i < current ? 'done' : ''} ${i === current ? 'current' : ''}" title="${m.title}">${String(i + 1).padStart(2, '0')}<small> / ${m.strip}</small>
      </div>`).join('')}</div>
      <p class="board-copy">
      <b>${active.title}</b> — ${active.goal}</p>
      </div>
      <div class="board-card">
      <h3>4 AIRCRAFT HANGAR</h3>
      <div class="hangar-row">${app.aircraft.map((plane, i) => { const open = i === 0 || s.sortie >= aircraftUnlocks[i]; return `<button class="hangar-tag ${open ? '' : 'locked'}" data-plane="${i}" ${open ? '' : 'disabled'}>${open ? '✦' : 'LOCK'} ${plane.name}<br>${plane.type}</button>`; }).join('')}</div>
      <p class="board-copy">CURRENT / ${app.aircraft[s.selectedPlane].name}</p>
      </div>
      <div class="board-card">
      <h3>18 REFITS / PURSE ${s.earnings} CR</h3>
      <div class="refit-row">${upgrades.map(([id, name, desc, cost]) => `<button class="refit-tag" data-upgrade="${id}" title="${desc}" ${s.earnings < cost || s.upgrades.includes(id) ? 'disabled' : ''}>
      <b>${s.upgrades.includes(id) ? '✓' : cost}</b>
      <br>${name}</button>`).join('')}</div>
      </div>
      </div>
      <div class="board-card season-log">
      <h3>SEASON LOGBOOK / ${s.log.length} STAMPS</h3>${s.log.length ? s.log.slice(-5).map((entry) => `<span class="stamp">${entry.grade} • ${entry.title}</span>`).join('') : `<span class="stamp">FIRST LIGHT • READY</span>
      <span class="stamp">SERUM SEALED</span>
      <span class="stamp">MOTH 3 SIGNED OUT</span>`}</div>
      <div class="board-actions">
      <button class="big-button" data-action="launch">FLY SORTIE ${String(s.sortie).padStart(2, '0')} →</button>
      <button class="big-button secondary" data-action="close-career">BACK TO FLIGHT</button>
      </div>
      </section>
      </div>`;
  }
  function missionOverlay() {
    const s = app.state, m = missionFor(s.missionIndex), f = s.flight, bingo = Math.max(0, Math.round(f.missionTime));
    const stormDecision = s.screen === 'storm' || (s.stormProgress >= .9 && f.fuel < 18);
    return `<div class="hud-top">
      <div class="eyebrow">SORTIE ${String(s.sortie).padStart(2, '0')} / 12 • KALAHARI SERUM RUN</div>
      <div class="mission-title">${m.title}</div>
      <div class="mission-sub">${m.type === 'SERUM' ? 'SERUM POD' : m.type === 'NIGHT' ? 'FLARE-POT LANDING' : m.type === 'CARGO' ? 'HEAVY CARGO' : m.type === 'STORM' ? 'STORM DIVERT' : 'MAIL RUN'} &nbsp;•&nbsp; ${m.goal.toUpperCase()}</div>
      </div>
      <div class="decision-row ${stormDecision ? 'storm-decision-row' : ''}">
      <button class="decision-chip" data-action="divert">
      <b>SAFE OPTION</b>DIVERT</button>
      <button class="decision-chip hot" data-action="push">
      <b>${f.fuel < 18 ? 'BINGO CALL' : 'RISK IT'}</b>PUSH</button>
      </div>
      <div class="flight-stats">
      <div class="stat-card">
      <small>RANGE</small>
      <strong>${f.distance.toFixed(1)}</strong>
      <em>nm</em>
      </div>
      <div class="stat-card">
      <small>STORM IN</small>
      <strong>${bingo}</strong>
      <em>sec</em>
      </div>
      <div class="stat-card">
      <small>STRIP</small>
      <strong>PAN ${m.strip}</strong>
      </div>
      </div>
      <div class="wind-card">CROSSWIND <strong>${s.wind} kt</strong>
      </div>
      <div class="control-hints">
      <span class="keyhint">
      <b>W/S</b> POWER</span>
      <span class="keyhint">
      <b>← →</b> BANK</span>
      <span class="keyhint">
      <b>↑ ↓</b> PITCH</span>
      <span class="keyhint">
      <b>F / G</b> FLAP / GEAR</span>
      <span class="keyhint">
      <b>H</b> HELP</span>
      </div>`;
  }
  function ensureSavedCareer() {
    try { const raw = localStorage.getItem('bingo-dawn-career');
     if (!raw) return;
     const saved = JSON.parse(raw);
     if (saved && saved.version === 1) { Object.assign(app.state, { sortie: Math.max(1, Math.min(12, saved.sortie || 1)), earnings: saved.earnings || 460, upgrades: Array.isArray(saved.upgrades) ? saved.upgrades : [], unlocked: Array.isArray(saved.unlocked) ? saved.unlocked : [0], log: Array.isArray(saved.log) ? saved.log : [] });
     } } catch (error) { /* A damaged save is an empty logbook. */ }
  }
  function saveCareer() {
    const s = app.state;
     try { localStorage.setItem('bingo-dawn-career', JSON.stringify({ version: 1, sortie: s.sortie, earnings: s.earnings, upgrades: s.upgrades, unlocked: s.unlocked, log: s.log }));
     } catch (error) { /* Play continues without browser storage. */ }
  }
  function buyUpgrade(id) {
    const item = upgrades.find((candidate) => candidate[0] === id), s = app.state;
    if (!item || s.upgrades.includes(id) || s.earnings < item[3]) return;
    s.earnings -= item[3];
     s.upgrades.push(id);
     if (id === 'skin') s.flight.damage = Math.max(0, s.flight.damage - 18);
    saveCareer();
     app.sound.playChime();
     app.renderCareer();
  }
  function chooseAircraft(index) {
    const s = app.state;
     if (!app.aircraft[index] || (index > 0 && s.sortie < aircraftUnlocks[index])) return;
    s.selectedPlane = index;
     s.flight.load = app.aircraft[index].load;
     app.renderCareer();
  }
  function launchSortie() {
    const s = app.state;
     s.missionIndex = Math.min(11, s.sortie - 1);
     app.resetFlight();
    const mission = missionFor(s.missionIndex);
     s.flight.fuel = mission.fuel + (app.hasUpgrade('tank') ? 20 : 0) + (app.hasUpgrade('aux') ? 28 : 0);
    s.wind = mission.wind;
     s.modal = null;
     s.screen = 'flight';
     s.stormProgress = .58 + s.sortie * .025;
     s.stormModalShown = false;
    s.flight.distance = 2.4;
     s.flight.serumDelivered = false;
     s.flight.ringMissed = false;
     s.flight.wrongStrip = false;
     s.flight.wrongStripCalled = false;
     s.flight.missionTime = 96 - s.sortie * 2;
  }
  function drawRouteChart(ctx, x, y, width, height, active) {
    const coords = [[.1,.7],[.23,.49],[.37,.65],[.49,.33],[.63,.49],[.74,.23],[.84,.53],[.67,.79],[.38,.88]];
    ctx.save();
     ctx.strokeStyle = '#c8ac78';
     ctx.lineWidth = 2;
     ctx.beginPath();
     coords.forEach(([u,v],i)=> i ? ctx.lineTo(x+u*width,y+v*height):ctx.moveTo(x+u*width,y+v*height));
     ctx.stroke();
    coords.forEach(([u,v],i)=>{ctx.fillStyle=i===active?'#ffe08e':'#e1bc7c';ctx.beginPath();ctx.arc(x+u*width,y+v*height,i===active?7:4,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff0cd';ctx.font='900 8px Arial';ctx.fillText(String(i+1),x+u*width+6,y+v*height-5);});
     ctx.restore();
  }
  app.career = { missions, upgrades, missionFor, careerMarkup, missionOverlay, ensureSavedCareer, saveCareer, buyUpgrade, chooseAircraft, launchSortie, drawRouteChart };
})(window);

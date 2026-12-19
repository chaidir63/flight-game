/* BINGO DAWN — shared flight state and deterministic utilities. */
(function (root) {
  'use strict';
  const app = root.BingoDawn = root.BingoDawn || {};
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1);
   return t * t * (3 - 2 * t);
   };
  function seededRandom(seedText) {
    let seed = 2166136261;
    for (let i = 0; i < seedText.length; i++) { seed ^= seedText.charCodeAt(i);
     seed = Math.imul(seed, 16777619);
     }
    return function random() { seed += 0x6D2B79F5;
     let t = seed;
     t = Math.imul(t ^ t >>> 15, t | 1);
     t ^= t + Math.imul(t ^ t >>> 7, t | 61);
     return ((t ^ t >>> 14) >>> 0) / 4294967296;
     };
  }
  const aircraft = [
    { name: 'MOTH 3', speed: 94, lift: 1, tank: 100, load: 1, color: '#e7d4a2', type: 'Bush monoplane' },
    { name: 'POST 6', speed: 112, lift: 1.05, tank: 116, load: 1.15, color: '#bfccbd', type: 'Courier twin' },
    { name: 'KITE 9', speed: 126, lift: .91, tank: 106, load: .86, color: '#d6a16e', type: 'Storm scout' },
    { name: 'OX 12', speed: 83, lift: 1.24, tank: 145, load: 1.7, color: '#c5bf9d', type: 'Heavy freighter' }
  ];
  const defaultFlight = () => ({ x: 0, y: 900, speed: 88, heading: 91, pitch: -2.5, bank: -8, vsi: -450, throttle: .72, fuel: 24, heat: 51, damage: 0, gear: true, flaps: 1, brake: false, stall: false, overspeed: false, crashed: false, landed: false, bounce: 0, shake: 0, prop: 0, distance: .82, missionTime: 90, serumDelivered: true, altitude: 900, result: null, time: 0 });
  app.util = { clamp, lerp, smooth, seededRandom };
  app.aircraft = aircraft;
  app.state = {
    canvas: null, ctx: null, width: 0, height: 0, dpr: 1, seed: 'bingo-dawn', rng: null,
    flight: defaultFlight(), screen: 'flight', modal: null, help: false, paused: false,
    missionIndex: 4, sortie: 4, wind: 18, windDirection: 240, cloudBase: 2600,
    stormProgress: .48, closingStrip: 7, selectedPlane: 0, unlocked: [0], upgrades: [],
    earnings: 460, log: [], toastUntil: 0, toastText: '', showCareerAfter: false,
    audioStarted: false, muted: false, accumulator: 0, lastFrame: 0, running: true,
    pointer: null, mouseLook: false, frame: 0, landingGrade: null, sceneTime: 0
  };
  app.resetFlight = function resetFlight(mode) {
    const f = defaultFlight();
    if (mode === 'storm') { f.y = 1700;
     f.altitude = f.y;
     f.fuel = 16;
     f.speed = 91;
     f.heading = 80;
     f.missionTime = 90;
     f.distance = 1.4;
     }
    if (mode === 'landing') { f.y = 42;
     f.altitude = f.y;
     f.speed = 63;
     f.vsi = -380;
     f.heading = 91;
     f.fuel = 22;
     f.distance = .12;
     }
    app.state.flight = f;
    app.state.screen = 'flight';
     app.state.modal = null;
     app.state.paused = false;
    app.state.stormProgress = mode === 'storm' ? .94 : .48;
  };
  app.toast = function showToast(message, duration) { app.state.toastText = message;
   app.state.toastUntil = app.state.flight.time + (duration || 2.6);
   };
  app.getUpgradeLevel = function getUpgradeLevel(id) { return app.state.upgrades.filter((item) => item === id).length;
   };
  app.hasUpgrade = function hasUpgrade(id) { return app.state.upgrades.includes(id);
   };
})(window);

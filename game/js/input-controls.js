/* Keyboard, pointer flight controls and accessible large screen actions. */
(function (root) {
  'use strict';
  const app = root.BingoDawn;
  const held = new Set();
  const input = { pitch: 0, roll: 0, yaw: 0, throttle: 0, pointerPitch: 0, pointerRoll: 0 };
  function clearInput() { input.pitch = 0;
   input.roll = 0;
   input.yaw = 0;
   input.throttle = 0;
   input.pointerPitch = 0;
   input.pointerRoll = 0;
   }
  function startSoundOnGesture() { if (!app.state.audioStarted) { app.state.audioStarted = true;
   app.sound.start();
   } }
  function toggleHelp() { app.state.help = !app.state.help;
   app.render();
   }
  function keyDown(event) {
    const key = event.key.toLowerCase();
     if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(key)) event.preventDefault();
    startSoundOnGesture();
     held.add(key);
    if (event.repeat) return;
    const s = app.state, f = s.flight;
    if (key === 'h' || key === '?') toggleHelp();
    if (key === 'p') { s.paused = !s.paused;
     app.toast(s.paused ? 'PAUSED — P TO RESUME' : 'RESUMED', 2);
     app.render();
     }
    if (key === 'm') { s.muted = !s.muted;
     app.sound.setMuted(s.muted);
     app.toast(s.muted ? 'RADIO SILENT' : 'AUDIO ON', 2);
     }
    if (key === 'r') { app.resetFlight();
     app.toast('SORTIE RESET', 2);
     }
    if (key === 'f') { f.flaps = f.flaps ? 0 : 1;
     app.toast(f.flaps ? 'FLAPS DOWN' : 'FLAPS UP', 1.4);
     }
    if (key === 'g') { f.gear = !f.gear;
     app.toast(f.gear ? 'GEAR DOWN' : 'GEAR UP', 1.4);
     }
    if (key === 'b' || key === ' ') f.brake = true;
    if (key === 'c' && s.screen === 'flight') { s.modal = 'career';
     s.screen = 'career';
     app.render();
     }
  }
  function keyUp(event) { const key = event.key.toLowerCase();
   held.delete(key);
   if (key === 'b' || key === ' ') app.state.flight.brake = false;
   }
  function updateKeyboardInput() {
    input.pitch = (held.has('arrowdown') ? 1 : 0) - (held.has('arrowup') ? 1 : 0);
    input.roll = (held.has('arrowright') ? 1 : 0) - (held.has('arrowleft') ? 1 : 0);
    input.yaw = (held.has('d') ? 1 : 0) - (held.has('a') ? 1 : 0);
    input.throttle = (held.has('w') || held.has('shift') ? 1 : 0) - (held.has('s') || held.has('control') ? 1 : 0);
    if (app.state.flight.brake) app.state.flight.speed = Math.max(0, app.state.flight.speed - .17);
  }
  function pointerDown(event) {
    startSoundOnGesture();
     const target = event.target.closest('[data-action],[data-plane],[data-upgrade]');
    if (target) { handleAction(target);
     return;
     }
    if (app.state.modal || app.state.help || app.state.paused) return;
    app.state.pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
     app.state.mouseLook = true;
    if (event.target.setPointerCapture) event.target.setPointerCapture(event.pointerId);
  }
  function pointerMove(event) {
    const p = app.state.pointer;
     if (!p || p.id !== event.pointerId) return;
    input.pointerRoll = Math.max(-.65, Math.min(.65, (event.clientX - p.x) / 180));
    input.pointerPitch = Math.max(-.45, Math.min(.45, (event.clientY - p.y) / 200));
  }
  function pointerUp(event) { if (app.state.pointer && app.state.pointer.id === event.pointerId) { app.state.pointer = null;
   app.state.mouseLook = false;
   input.pointerRoll = 0;
   input.pointerPitch = 0;
   } }
  function handleAction(target) {
    const action = target.dataset.action, s = app.state;
    if (target.dataset.plane !== undefined) { app.career.chooseAircraft(Number(target.dataset.plane));
     return;
     }
    if (target.dataset.upgrade) { app.career.buyUpgrade(target.dataset.upgrade);
     return;
     }
    if (action === 'divert') app.weather.chooseDivert();
     else if (action === 'push') app.weather.choosePush();
    else if (action === 'launch') app.career.launchSortie();
     else if (action === 'career') { s.modal = 'career';
     s.screen = 'career';
     }
    else if (action === 'close-career') { s.modal = null;
     s.screen = 'flight';
     }
    else if (action === 'help-close') { s.help = false;
     }
    else if (action === 'resume') { s.paused = false;
     }
    app.render();
  }
  function installInput() {
    window.addEventListener('keydown', keyDown, { passive: false });
     window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', () => { held.clear(); clearInput(); });
    const canvas = app.state.canvas;
     canvas.addEventListener('pointerdown', pointerDown);
     canvas.addEventListener('pointermove', pointerMove);
     canvas.addEventListener('pointerup', pointerUp);
     canvas.addEventListener('pointercancel', pointerUp);
    document.addEventListener('click', (event) => { const target = event.target.closest('[data-action],[data-plane],[data-upgrade]'); if (target) { startSoundOnGesture(); handleAction(target); } });
    document.addEventListener('visibilitychange', () => { if (document.hidden) app.state.paused = true; });
  }
  app.controls = { installInput, updateKeyboardInput, input, clearInput, startSoundOnGesture, toggleHelp };
})(window);

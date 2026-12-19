/* Fixed-step aircraft forces, workload and consequences. Skill: game-feel. */
(function (root) {
  'use strict';
  const app = root.BingoDawn, { clamp, lerp } = app.util;
  const DT = 1 / 60;
  function upgradeFactor(id, amount) { return app.hasUpgrade(id) ? amount : 0;
   }
  function stallBuffet(f) {
    f.stall = f.speed < 58 + f.load * 8 && f.y > 20;
    if (f.stall) { f.shake = Math.max(f.shake, .52);
     if (!f.stallWarned) { app.toast('STALL — NOSE DOWN, ADD POWER', 2);
     f.stallWarned = true;
     } }
    else f.stallWarned = false;
    if (f.speed > 160) { f.overspeed = true;
     f.shake = Math.max(f.shake, .2);
     }
    else f.overspeed = false;
  }
  function updateBingoFuel(dt) {
    const s = app.state, f = s.flight;
    const tankBonus = upgradeFactor('tank', 20) + upgradeFactor('aux', 28);
    const burn = (.035 + f.throttle * .095) * 4.5 * (1 + Math.max(0, f.heat - 70) / 130);
    f.fuel = clamp(f.fuel - burn * dt, 0, 100 + tankBonus);
    if (f.fuel < 12 && !f.bingoCalled) { f.bingoCalled = true;
     app.toast('BINGO FUEL — PICK A STRIP', 4);
     }
    if (f.fuel <= 0) { f.throttle = Math.min(f.throttle, .38);
     f.speed = Math.max(0, f.speed - 8 * dt);
     }
  }
  function applyControlForces(dt, input) {
    const s = app.state, f = s.flight, plane = app.aircraft[s.selectedPlane];
    const load = 1 + (s.sortie - 1) * .035 + (s.missionIndex === 8 ? .35 : 0);
    f.load = load;
    f.throttle = clamp(f.throttle + input.throttle * dt * .48, 0, 1);
    const cooling = app.hasUpgrade('engine') ? 20 : 0;
    const heatTarget = (f.throttle > .82 ? 54 + (f.throttle - .82) * 260 : 46 + f.throttle * 12) - cooling;
    f.heat = lerp(f.heat, heatTarget, dt * (f.throttle > .82 ? .2 : .08));
    f.heat += (f.throttle > .95 ? 2.7 : 0) * dt;
    const stallDrag = f.stall ? 33 : 0;
    const heatPenalty = f.heat > 92 ? (f.heat - 92) * .48 : 0;
    const propBoost = app.hasUpgrade('prop') ? 7 : 0;
    const targetSpeed = 30 + f.throttle * (plane.speed + propBoost) - stallDrag - heatPenalty - load * 5;
    f.speed = lerp(f.speed, targetSpeed, dt * (f.speed < targetSpeed ? 1.9 : 1.1));
    if (f.heat > 108 && !f.engineHurt) { f.engineHurt = true;
     f.damage = clamp(f.damage + 8, 0, 100);
     app.toast('ENGINE COOKING — EASE POWER', 3);
     }
    if (f.heat < 86) f.engineHurt = false;
    const rollInput = clamp(input.roll + input.pointerRoll, -1, 1);
    const rollRate = 76 / (1 + load * .2);
    f.bank = clamp(f.bank + rollInput * rollRate * dt - f.bank * dt * .28, -65, 65);
    f.heading = (f.heading + Math.sin(f.bank * Math.PI / 180) * (f.speed / 82) * dt * 47 + input.yaw * dt * 28 + 360) % 360;
    const pitchInput = clamp(input.pitch + input.pointerPitch, -1, 1);
    f.pitch = clamp(f.pitch + pitchInput * dt * 37 - f.pitch * dt * .08, -28, 24);
    const flapLift = f.flaps && app.hasUpgrade('flaps') ? 1.12 : 1;
    const lift = (f.speed - 45) * plane.lift * flapLift / 9.5;
    const climb = Math.sin(f.pitch * Math.PI / 180) * f.speed * .78;
    const powerClimb = Math.max(0, f.throttle - .56) * 14;
    const gustScale = app.hasUpgrade('struts') ? .62 : 1;
    const windLift = Math.sin(f.time * 1.7 + s.seed.length) * s.wind * .05 * gustScale;
    // The approach trim targets a gentle sink at hands-off throttle while retaining pitch authority.
    const verticalRate = lift + climb + powerClimb - 9.3 - (f.stall ? 590 / 60 : 0) + windLift;
    f.vsi = lerp(f.vsi, verticalRate * 60, dt * 1.4);
    if (f.speed < 60 && f.pitch > 5) f.vsi -= 12 * dt;
    const gearPenalty = f.gear ? 1 : 0;
    f.altitude = Math.max(0, f.altitude + f.vsi * dt / 60);
    f.y = f.altitude;
    f.distance = Math.max(0, f.distance - (f.speed / 3600) * dt);
    f.x += Math.sin((f.heading - 91) * Math.PI / 180) * f.speed * dt * .018;
    f.prop += dt * (16 + f.throttle * 66);
    f.shake = Math.max(f.shake * (1 - dt * 3.8), f.stall ? .42 : 0, f.overspeed ? .15 : 0);
    f.time += dt;
    f.missionTime = Math.max(0, f.missionTime - dt * (s.screen === 'flight' ? 1 : 0));
    if (gearPenalty && f.speed > 130) f.shake = Math.max(f.shake, .08);
    stallBuffet(f);
    updateBingoFuel(dt);
    app.weather.updateWeather(dt);
  }
  function applyGroundConsequences() {
    const f = app.state.flight;
    if (f.altitude > 4 || f.landed || f.crashed) return;
    f.altitude = 0;
     f.y = 0;
    if (!f.gear) { f.crashed = true;
     f.damage = clamp(f.damage + 72, 0, 100);
     app.toast('GEAR UP — STRIP STRIKE', 5);
     app.landing.finishLanding(false);
     return;
     }
    const sink = Math.abs(f.vsi), center = Math.abs(f.x), speed = f.speed;
    if (sink > 680 || speed > 118 || center > 100) {
      f.bounce = sink > 700 ? 1 : .45;
       f.damage = clamp(f.damage + Math.max(8, (sink - 350) / 16 + Math.abs(speed - 70) / 5), 0, 100);
      f.shake = .9;
       app.sound.playImpact();
      if (f.damage >= 100 || (speed > 145 && sink > 800)) { f.crashed = true;
       app.toast('WRECKED ON THE PAN', 5);
       app.landing.finishLanding(false);
       return;
       }
      if (!f.bounced) { f.bounced = true;
       f.altitude = 18;
       f.vsi = 280;
       app.toast('HARD LANDING — HOLD IT DOWN', 3);
       return;
       }
    }
    f.landed = true;
     app.sound.playImpact();
     app.landing.finishLanding(true);
  }
  function checkMissionApproach() {
    const s = app.state, f = s.flight, mission = app.career.missionFor(s.missionIndex);
    const headingError = Math.abs(((f.heading - 91 + 540) % 360) - 180);
    if (mission.type === 'SERUM' && !f.serumDelivered && f.distance < 1.65 && f.distance > 1.3) {
      if (headingError < 24 && f.altitude > 500 && f.altitude < 5000) {
        f.serumDelivered = true;
        app.toast('SERUM DROP — RING THREAD CLEAN', 3);
        app.sound.playChime();
      } else if (!f.ringMissed) {
        f.ringMissed = true;
        app.toast('RING MISSED — SERUM STILL ABOARD', 3);
      }
    }
    if (f.distance < .34 && headingError > 38 && !f.wrongStripCalled) {
      f.wrongStripCalled = true;
      f.wrongStrip = true;
      app.toast('WRONG STRIP — TURN FOR PAN ' + mission.strip, 3);
    }
  }
  function stepFlight(dt, input) {
    const s = app.state, f = s.flight;
    if (s.screen !== 'flight' || s.paused || f.landed || (s.modal && s.modal !== 'storm')) return;
    applyControlForces(dt, input);
    applyGroundConsequences();
    if (f.altitude < 240 && f.distance < .4 && !f.gearWarned && !f.gear) { f.gearWarned = true;
     app.toast('GEAR DOWN — G', 2);
     }
    if (f.distance <= 0 && f.altitude > 0) { f.altitude = Math.max(0, f.altitude - dt * 270);
     f.vsi = -370;
     }
    checkMissionApproach();
  }
  app.flightModel = { stepFlight, applyControlForces, updateBingoFuel, stallBuffet, DT };
})(window);

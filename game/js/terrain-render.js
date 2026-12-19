/* Painterly Kalahari salt pan, red dunes, river bend and storm horizon. */
(function (root) {
  'use strict';
  const app = root.BingoDawn, { clamp, lerp } = app.util;
  function path(ctx, points, fill, stroke, width) {
    ctx.beginPath();
     points.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.closePath();
     if (fill) { ctx.fillStyle = fill;
     ctx.fill();
     }
    if (stroke) { ctx.strokeStyle = stroke;
     ctx.lineWidth = width || 1;
     ctx.stroke();
     }
  }
  function drawDawnSky(ctx, w, h, horizon, storm) {
    const sky = ctx.createLinearGradient(0, 0, 0, horizon + 130);
    sky.addColorStop(0, '#596887');
     sky.addColorStop(.36, '#d77c75');
     sky.addColorStop(.72, '#ffb878');
     sky.addColorStop(1, '#f8dc9b');
    ctx.fillStyle = sky;
     ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w * .7, horizon - 32, 2, w * .7, horizon - 32, w * .58);
    glow.addColorStop(0, '#fff0bd99');
     glow.addColorStop(.36, '#ffc08640');
     glow.addColorStop(1, '#ffb98500');
    ctx.fillStyle = glow;
     ctx.fillRect(0, 0, w, horizon + 120);
    for (let i = 0; i < 6; i++) {
      const y = horizon - 155 + i * 24, x = ((i * 191 + app.state.seed.length * 13) % Math.max(w, 1)) - 80;
      ctx.fillStyle = `rgba(255,232,194,${.06 + i * .012})`;
      ctx.beginPath();
       ctx.ellipse(x, y, 110 + i * 24, 8 + i * 2, -.04, 0, Math.PI * 2);
       ctx.fill();
    }
    drawStormWall(ctx, w, horizon, storm);
  }
  function drawStormWall(ctx, w, horizon, amount) {
    const s = app.state;
    const drift = (s.sceneTime * 9) % 80;
    const wallX = w * (.97 - amount * .48);
    const top = horizon - (amount > .8 ? 270 : 175);
    const rim = amount > .8 ? '#a9b4b5' : '#7f9298';
    ctx.save();
    // Layered cloud bank made from overlapping blue-grey lobes.
    ctx.fillStyle = '#27323cdd';
    ctx.beginPath(); ctx.rect(wallX, top + 34, w - wallX + 20, horizon - top + 110); ctx.fill();
    for (let row = 0; row < 5; row++) {
      const y = top + 26 + row * 43;
      const offset = (row % 2) * 28;
      for (let i = -1; i < 10; i++) {
        const cx = wallX + offset + i * 53 + Math.sin(i * 1.8 + row) * 8 - drift * (row + 1) * .08;
        const cy = y + Math.sin(i * 1.3 + row) * 12;
        const rx = 52 + (i % 3) * 10, ry = 38 + (row % 2) * 9;
        const grad = ctx.createRadialGradient(cx - rx * .25, cy - ry * .35, 3, cx, cy, rx);
        grad.addColorStop(0, row < 2 ? '#53616b' : '#43505b');
        grad.addColorStop(.55, '#303c48'); grad.addColorStop(1, '#202a35');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, -.08, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = rim + (row < 2 ? 'aa' : '44'); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx - rx * .12, cy - ry * .18, rx * .68, Math.PI * 1.05, Math.PI * 1.72); ctx.stroke();
      }
    }
    // Rain curtain and dust haze at the base.
    const opacity = clamp(.22 + amount * .68, .22, .9);
    ctx.strokeStyle = `rgba(181, 205, 211, ${opacity})`; ctx.lineWidth = amount > .85 ? 2 : 1.3;
    for (let i = 0; i < 58; i++) {
      const x = wallX + ((i * 37 + drift * 2) % Math.max(70, w - wallX + 30));
      const y = horizon - 100 + (i % 8) * 12;
      const len = 24 + (i % 7) * 10;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 14, y + len); ctx.stroke();
    }
    const haze = ctx.createLinearGradient(wallX, horizon - 8, w, horizon + 95);
    haze.addColorStop(0, '#c1a58b33'); haze.addColorStop(.5, '#927a7044'); haze.addColorStop(1, '#4b4d5055');
    ctx.fillStyle = haze; ctx.fillRect(wallX - 20, horizon - 10, w - wallX + 30, 115);
    if (amount > .43) {
      ctx.fillStyle = '#fff0cb'; ctx.font = '900 11px Arial'; ctx.letterSpacing = '2px';
      ctx.fillText('STORM WALL  /  STRIPS CLOSING', clamp(wallX + 16, 20, w - 250), horizon - 120);
    }
    if (amount > .88) drawDivertMarker(ctx, w, horizon);
    ctx.restore();
  }
  function drawDivertMarker(ctx, w, horizon) {
    const x = w * .13, y = horizon + 92;
    ctx.save();
    ctx.fillStyle = '#e8d7ae'; ctx.strokeStyle = '#fff0bd'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 34, y + 28); ctx.lineTo(x + 34, y + 28); ctx.lineTo(x + 18, y); ctx.lineTo(x - 18, y); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1d292d'; ctx.font = '900 11px Arial'; ctx.textAlign = 'center'; ctx.fillText('DIVERT', x, y - 9);
    ctx.restore();
  }
  function drawDuneBands(ctx, w, h, horizon, heading, distance, rng) {
    const ground = ctx.createLinearGradient(0, horizon, 0, h);
    ground.addColorStop(0, '#d59a68');
    ground.addColorStop(.28, '#b75e3d');
    ground.addColorStop(.56, '#d38a50');
    ground.addColorStop(1, '#8f4332');
    ctx.fillStyle = ground;
    ctx.fillRect(0, horizon, w, h - horizon);

    // Foreground red dune ridge cuts diagonally across the lower approach.
    path(ctx, [[-40, h * .91], [w * .18, h * .79], [w * .43, h * .86], [w * .68, h * .72], [w + 30, h * .78], [w + 30, h + 20], [-40, h + 20]], '#843a32', '#e18b55', 2);
    path(ctx, [[-20, h * .92], [w * .18, h * .81], [w * .42, h * .88], [w * .67, h * .75], [w + 20, h * .81], [w + 20, h * .88], [w * .65, h * .82], [w * .4, h * .95], [w * .16, h * .87]], '#b9573c', null);

    // Broad dune backs and their cool shadow faces make the pan read as real relief.
    for (let i = 0; i < 7; i++) {
      const t = i / 7;
      const y = horizon + 28 + t * (h - horizon) * .74;
      const amplitude = 14 + t * 72;
      const shift = Math.sin(heading * .018 + i) * 34 + (distance * 24 % 52);
      ctx.beginPath();
      ctx.moveTo(0, y + amplitude);
      for (let x = 0; x <= w; x += 28) {
        const ridge = Math.sin(x * (.002 + t * .004) + shift) * amplitude * .5;
        const shoulder = Math.cos(x * .008 + i * 1.8) * amplitude * .16;
        ctx.lineTo(x, y + ridge + shoulder);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? '#e39b5c' : '#793c31';
      ctx.globalAlpha = .16 + t * .19;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.moveTo(0, y + amplitude * .2);
      for (let x = 0; x <= w; x += 36) {
        ctx.lineTo(x, y + Math.sin(x * (.002 + t * .004) + shift) * amplitude * .5 - amplitude * .2);
      }
      ctx.strokeStyle = '#f0b47766';
      ctx.lineWidth = 2 + t * 3;
      ctx.stroke();
    }

    const panX = w * .53 + Math.sin(heading * .025) * w * .1;
    const panY = horizon + (h - horizon) * .51;
    ctx.save();
    ctx.translate(panX, panY);
    ctx.rotate(-.08);
    ctx.fillStyle = '#f0dcae';
    ctx.beginPath();
    ctx.ellipse(0, 0, w * .27, h * .14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff2d2';
    ctx.beginPath();
    ctx.ellipse(-w * .025, -h * .012, w * .19, h * .08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e6c98d';
    ctx.beginPath();
    ctx.ellipse(w * .10, h * .025, w * .08, h * .035, -.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d2b77f';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 10]);
    ctx.beginPath();
    ctx.ellipse(0, 0, w * .23, h * .115, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Fine salt cracks break up the bright pan surface.
    ctx.save(); ctx.strokeStyle = '#bda87988'; ctx.lineWidth = 1;
    for (let i = 0; i < 18; i++) {
      const cx = panX - w * .25 + ((i * 83 + Math.round(distance * 140)) % Math.round(w * .5));
      const cy = panY - h * .06 + ((i * 47) % Math.round(h * .16));
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 18 + (i % 4) * 8, cy + 5); ctx.lineTo(cx + 27, cy + 15); ctx.stroke();
    }
    ctx.restore();
    drawRiverBend(ctx, w, horizon, panX);
    drawMesaLine(ctx, w, horizon);
    drawTrackLines(ctx, w, horizon, h, panX);
    drawAcaciaDots(ctx, w, horizon, h * .79, rng);
    drawStrip(ctx, w, horizon, h, panX, panY);
  }
  function drawMesaLine(ctx, w, horizon) {
    ctx.fillStyle = '#775047';
    ctx.beginPath();
    ctx.moveTo(0, horizon + 30);
    ctx.lineTo(w * .08, horizon + 12);
    ctx.lineTo(w * .12, horizon - 8);
    ctx.lineTo(w * .19, horizon - 8);
    ctx.lineTo(w * .23, horizon + 9);
    ctx.lineTo(w * .35, horizon + 13);
    ctx.lineTo(w * .41, horizon - 14);
    ctx.lineTo(w * .51, horizon - 14);
    ctx.lineTo(w * .56, horizon + 7);
    ctx.lineTo(w * .7, horizon + 12);
    ctx.lineTo(w * .76, horizon - 5);
    ctx.lineTo(w * .85, horizon - 5);
    ctx.lineTo(w * .91, horizon + 17);
    ctx.lineTo(w, horizon + 10);
    ctx.lineTo(w, horizon + 48);
    ctx.lineTo(0, horizon + 48);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d99a67';
    ctx.fillRect(w * .12, horizon - 8, w * .07, 3);
    ctx.fillRect(w * .41, horizon - 14, w * .1, 3);
  }
  function drawTrackLines(ctx, w, horizon, h, panX) {
    ctx.strokeStyle = '#76513c88';
    ctx.lineWidth = 2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(panX + side * 18, horizon + 35);
      ctx.bezierCurveTo(panX + side * 80, horizon + 115, panX + side * 110, horizon + 220, panX + side * 220, h);
      ctx.stroke();
    }
  }
  function drawRiverBend(ctx, w, horizon, panX) {
    ctx.save();
    ctx.globalAlpha = .7;
    ctx.strokeStyle = '#886849';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w * .02, horizon + 76);
    ctx.bezierCurveTo(w * .22, horizon + 20, panX - 185, horizon + 95, panX - 80, horizon + 165);
    ctx.bezierCurveTo(panX + 18, horizon + 232, panX - 22, horizon + 300, panX + 105, horizon + 355);
    ctx.stroke();
    ctx.strokeStyle = '#728a82';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.strokeStyle = '#c6ad83';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
  function drawAcaciaDots(ctx, w, horizon, lower, rng) {
    for (let i = 0; i < 38; i++) {
      const x = rng() * w;
      const y = horizon + rng() * (lower - horizon);
      const scale = .35 + (y - horizon) / Math.max(1, lower - horizon) * 2.1;
      ctx.fillStyle = '#362d24';
      ctx.beginPath();
      ctx.ellipse(x + 3 * scale, y + 3 * scale, 5 * scale, 1.8 * scale, -.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i % 3 ? '#514a33' : '#71603d';
      ctx.fillRect(x - .8 * scale, y, 1.6 * scale, 4 * scale);
      ctx.beginPath();
      ctx.ellipse(x, y - 1.5 * scale, 4.5 * scale, 2.2 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function drawStrip(ctx, w, horizon, h, x) {
    const f = app.state.flight;
    const distanceScale = clamp((2.4 - f.distance) * .35 + .55, .48, 1.15);
    const centerX = w * .72 + Math.sin((f.heading - 91) * .035) * w * .08;
    const farY = horizon + 38;
    const nearY = h * .78;
    const farHalf = 8 + distanceScale * 5;
    const nearHalf = w * (.16 + distanceScale * .04);
    const skew = (f.heading - 91) * .8;
    const leftFar = centerX - farHalf + skew;
    const rightFar = centerX + farHalf + skew;
    const leftNear = centerX - nearHalf + skew * .2;
    const rightNear = centerX + nearHalf + skew * .2;

    ctx.save();
    ctx.fillStyle = '#f5e7bf';
    ctx.beginPath();
    ctx.moveTo(leftFar, farY);
    ctx.lineTo(rightFar, farY);
    ctx.lineTo(rightNear, nearY);
    ctx.lineTo(leftNear, nearY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6a594b';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Perspective threshold bars and a broken centreline lie on the pan surface.
    ctx.strokeStyle = '#fffdf0';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const t = .055 + i * .025;
      const yy = farY + (nearY - farY) * t;
      const half = farHalf + (nearHalf - farHalf) * t;
      ctx.beginPath();
      ctx.moveTo(centerX - half * .74 + skew * (1 - t), yy);
      ctx.lineTo(centerX + half * .74 + skew * (1 - t), yy);
      ctx.stroke();
    }
    ctx.strokeStyle = '#b49565';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 12]);
    ctx.beginPath();
    ctx.moveTo(centerX + skew, farY + 10);
    ctx.lineTo(centerX + skew * .2, nearY - 8);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      const yy = farY + (nearY - farY) * t;
      const half = farHalf + (nearHalf - farHalf) * t;
      for (const side of [-1, 1]) {
        const fx = centerX + side * half + skew * (1 - t);
        const radius = 2 + t * 3;
        ctx.fillStyle = '#ff9c43';
        ctx.beginPath();
        ctx.ellipse(fx, yy, radius, radius * .65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffca6755';
        ctx.beginPath();
        ctx.ellipse(fx, yy, radius * 2.7, radius * 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#fff0c8';
    ctx.font = '900 12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('PAN ' + app.career.missionFor(app.state.missionIndex).strip, centerX, horizon + 27);
    ctx.restore();
  }
  function drawGroundDust(ctx, w, h) {
    const f = app.state.flight;
     if (!f.bounce && !f.landed && !f.crashed) return;
    const alpha = f.crashed ? .7 : .27;
     ctx.fillStyle = `rgba(222,170,113,${alpha})`;
    for (let i = 0; i < 7; i++) { const r = (10 + i * 18) * (1 + f.time % 1);
     ctx.beginPath();
     ctx.ellipse(w * .51 + Math.sin(i * 12) * r, h * .75 + Math.cos(i) * r * .22, r, r * .32, 0, 0, Math.PI * 2);
     ctx.fill();
     }
  }
  function drawTerrain(ctx, w, h, horizon) {
    const s = app.state, f = s.flight, rng = app.util.seededRandom(s.seed + ':terrain');
    drawDawnSky(ctx, w, h, horizon, s.stormProgress);
    drawDuneBands(ctx, w, h, horizon, f.heading, f.distance, rng);
    drawGroundDust(ctx, w, h);
  }
  app.terrain = { drawTerrain, drawDawnSky, drawStormWall, drawStrip, drawDuneBands };
})(window);

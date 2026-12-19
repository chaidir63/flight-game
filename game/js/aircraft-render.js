/* Side-profile chase aircraft with readable courier details. */
(function (root) {
  'use strict';
  const app = root.BingoDawn;

  function fillPoly(ctx, points, fill, stroke, width) {
    ctx.beginPath();
    points.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width || 1.5; ctx.stroke(); }
  }

  function drawPropBlur(ctx, x, y, radius, spin) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(spin);
    ctx.globalAlpha = .62;
    ctx.fillStyle = '#e8f0de';
    ctx.beginPath(); ctx.ellipse(0, 0, radius * .18, radius, 0, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(Math.PI / 3);
    ctx.fillStyle = '#fff0c0';
    ctx.beginPath(); ctx.ellipse(0, 0, radius * .12, radius * .86, 0, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(Math.PI / 3);
    ctx.fillStyle = '#b8d2c1';
    ctx.beginPath(); ctx.ellipse(0, 0, radius * .09, radius * .72, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#332d29'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawStrut(ctx, x1, y1, x2, y2) {
    ctx.strokeStyle = '#393c36'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = '#ead5a3'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1 - 1, y1); ctx.lineTo(x2 - 1, y2); ctx.stroke();
  }

  function drawAircraft(ctx, w, h) {
    const f = app.state.flight, plane = app.aircraft[app.state.selectedPlane];
    const x = w * .42 + f.bank * .65 + Math.sin(f.time * 1.8) * f.shake * 13;
    const y = h * .40 + f.pitch * 1.35 + Math.sin(f.time * 27) * f.shake * 4;
    const bank = f.bank * Math.PI / 180 * .035 - .018;
    const scale = Math.min(1.22, Math.max(.9, w / 1120));

    ctx.save();
    ctx.translate(x, y); ctx.rotate(bank); ctx.scale(scale, scale);
    ctx.shadowColor = '#291c1b88'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 14;

    // Tail fin and tailplane sit at the left rear of the side profile.
    fillPoly(ctx, [[-238, -10], [-222, -37], [-186, -54], [-177, -9], [-192, 3], [-225, 5]], '#725842', '#f1d9a5', 2);
    fillPoly(ctx, [[-230, -19], [-205, -35], [-160, -29], [-136, -16], [-166, -7], [-215, -7]], '#9a805c', '#f1d9a5', 2);
    fillPoly(ctx, [[-229, -13], [-203, -24], [-170, -20], [-153, -13], [-178, -9], [-214, -8]], '#d1b37d', null);

    // High wing is above the canopy and recedes toward the right in perspective.
    fillPoly(ctx, [[-137, -43], [-106, -69], [42, -78], [188, -55], [210, -39], [171, -31], [38, -49], [-76, -39]], '#7e6d50', '#f5dfad', 2);
    fillPoly(ctx, [[-113, -60], [-78, -69], [40, -74], [165, -54], [126, -48], [12, -58]], '#c4aa76', null);
    fillPoly(ctx, [[43, -77], [190, -55], [210, -40], [177, -37], [74, -57]], '#9b875f', null);
    drawStrut(ctx, -82, -35, -52, 20);
    drawStrut(ctx, 105, -42, 75, 20);

    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

    // Fixed gear legs and streamlined spats below the belly.
    ctx.strokeStyle = '#342f2a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-56, 20); ctx.lineTo(-76, 71); ctx.moveTo(69, 18); ctx.lineTo(88, 69); ctx.stroke();
    fillPoly(ctx, [[-91, 61], [-76, 56], [-63, 62], [-66, 81], [-82, 84], [-94, 76]], '#aa9874', '#f2dfb7', 2);
    fillPoly(ctx, [[73, 60], [88, 56], [103, 62], [106, 76], [92, 83], [76, 79]], '#aa9874', '#f2dfb7', 2);
    ctx.strokeStyle = '#3a332b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-83, 70); ctx.lineTo(95, 70); ctx.stroke();

    // Long tapered fuselage, lit top and shaded belly.
    const body = ctx.createLinearGradient(0, -27, 0, 31);
    body.addColorStop(0, '#f4d9a0'); body.addColorStop(.32, plane.color); body.addColorStop(.68, '#b16b48'); body.addColorStop(1, '#4e4038');
    fillPoly(ctx, [[-208, 8], [-187, -16], [-132, -27], [-55, -30], [54, -27], [155, -22], [203, -11], [220, 1], [204, 15], [151, 24], [42, 29], [-64, 31], [-145, 25], [-195, 18]], body, '#f9eac0', 2);
    fillPoly(ctx, [[-204, 10], [-145, 19], [-60, 23], [50, 22], [148, 17], [201, 9], [204, 15], [151, 24], [42, 29], [-64, 31], [-145, 25], [-195, 18]], '#563d36aa', null);
    ctx.strokeStyle = '#fff0c6'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-158, -12); ctx.lineTo(112, -17); ctx.stroke();

    // Glass canopy hump above the middle of the fuselage.
    fillPoly(ctx, [[-66, -28], [-48, -55], [-15, -69], [26, -68], [62, -49], [78, -25], [48, -21], [-4, -23]], '#263d45', '#f1dfb2', 2);
    fillPoly(ctx, [[-38, -52], [-13, -64], [20, -63], [45, -48], [4, -45]], '#719596', null);
    ctx.strokeStyle = '#d9e3ca'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(5, -65); ctx.lineTo(16, -27); ctx.stroke();

    // Registration on the rear fuselage.
    ctx.fillStyle = '#fff0c7'; ctx.font = '900 14px Arial'; ctx.textAlign = 'center'; ctx.fillText('VQ-BD3', -139, 7);

    // Serum pod under the belly.
    ctx.fillStyle = '#b96535'; ctx.strokeStyle = '#f6d79c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(11, 23, 65, 25, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f4d996'; ctx.fillRect(30, 26, 22, 16); ctx.fillStyle = '#a34432'; ctx.fillRect(36, 29, 11, 10);
    ctx.strokeStyle = '#f8e6b9'; ctx.beginPath(); ctx.moveTo(16, 20); ctx.lineTo(18, 49); ctx.moveTo(68, 20); ctx.lineTo(66, 47); ctx.stroke();

    // Engine cowling and nose propeller at the right.
    ctx.fillStyle = '#7c4a35'; ctx.strokeStyle = '#f0d5a0'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(203, 0, 27, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c48758'; ctx.beginPath(); ctx.ellipse(216, 0, 13, 18, 0, 0, Math.PI * 2); ctx.fill();
    drawPropBlur(ctx, 232, 0, 39, f.prop);

    // Navigation lamps: red tail, green nose.
    ctx.shadowColor = '#ff4a46'; ctx.shadowBlur = 15; ctx.fillStyle = '#ff5450'; ctx.beginPath(); ctx.arc(-218, 11, 6, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = '#6ff5c2'; ctx.fillStyle = '#70f4c1'; ctx.beginPath(); ctx.arc(226, 11, 6, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;

    if (f.crashed) { ctx.strokeStyle = '#342b27'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-28, -18); ctx.lineTo(30, 13); ctx.stroke(); }
    ctx.restore();
  }

  app.aircraftRender = { drawAircraft, drawPropBlur };
})(window);

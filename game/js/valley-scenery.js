/* Gobble Dash — valley-scenery.js
 * The golden-hour harvest valley, painted in parallax layers: sunset sky,
 * drifting clouds, far hills, a farm ridge with barn / silo / windmill,
 * a stage-dressed near field (corn rows, barnyard fences, pine trees),
 * the dirt track, and the Forest Gate the turkey is running for.
 */
'use strict';

var GobbleDash = window.GobbleDash || (window.GobbleDash = {});

GobbleDash.scenery = (function buildValleyScenery() {
  var W = 1280;
  var H = 800;
  var GROUND_Y = 640;

  function hash01(n) {
    var s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  function drawSkyGradient(ctx) {
    var sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, '#5d2a52');
    sky.addColorStop(0.34, '#b34a3a');
    sky.addColorStop(0.62, '#e07f35');
    sky.addColorStop(0.85, '#f6b95c');
    sky.addColorStop(1, '#fbd488');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, GROUND_Y + 4);
  }

  function drawSun(ctx, pulse) {
    var cx = 1052;
    var cy = 208;
    var glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 210 + pulse * 8);
    glow.addColorStop(0, 'rgba(255, 226, 140, 0.85)');
    glow.addColorStop(0.35, 'rgba(255, 190, 92, 0.35)');
    glow.addColorStop(1, 'rgba(255, 180, 80, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 260, cy - 260, 520, 520);
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe89a';
    ctx.beginPath();
    ctx.arc(cx, cy, 50, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCloud(ctx, x, y, scale, tint) {
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.arc(x, y, 26 * scale, 0, Math.PI * 2);
    ctx.arc(x + 30 * scale, y + 4 * scale, 20 * scale, 0, Math.PI * 2);
    ctx.arc(x - 30 * scale, y + 6 * scale, 18 * scale, 0, Math.PI * 2);
    ctx.arc(x + 4 * scale, y + 10 * scale, 22 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCloudLayer(ctx, scroll, timeSec) {
    var drift = scroll * 0.05 + timeSec * 4;
    for (var i = 0; i < 7; i++) {
      var span = 340;
      var baseX = i * span + hash01(i * 3 + 1) * 140;
      var x = W - ((baseX + drift) % (W + span)) + 60;
      var y = 52 + hash01(i * 7 + 2) * 130;
      var scale = 0.8 + hash01(i * 5 + 3) * 0.9;
      drawCloud(ctx, x, y, scale, i % 2 ? 'rgba(255,214,170,0.75)' : 'rgba(255,190,160,0.6)');
    }
  }

  function drawFarHills(ctx, scroll) {
    ctx.fillStyle = '#9c5a3c';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    var off = (scroll * 0.14) % 640;
    for (var x = -640; x <= W + 640; x += 640) {
      ctx.quadraticCurveTo(x - off + 160, 470, x - off + 320, 545);
      ctx.quadraticCurveTo(x - off + 480, 610, x - off + 640, 560);
    }
    ctx.lineTo(W, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }

  function drawBarnSilhouette(ctx, x, baseY, scale) {
    ctx.fillStyle = '#7e3b2e';
    ctx.fillRect(x, baseY - 86 * scale, 118 * scale, 86 * scale);
    ctx.beginPath();
    ctx.moveTo(x - 10 * scale, baseY - 86 * scale);
    ctx.lineTo(x + 59 * scale, baseY - 132 * scale);
    ctx.lineTo(x + 128 * scale, baseY - 86 * scale);
    ctx.closePath();
    ctx.fillStyle = '#653024';
    ctx.fill();
    ctx.fillStyle = '#f3d9ae';
    ctx.fillRect(x + 44 * scale, baseY - 52 * scale, 30 * scale, 52 * scale);
    ctx.strokeStyle = '#7e3b2e';
    ctx.lineWidth = 3 * scale;
    ctx.strokeRect(x + 44 * scale, baseY - 52 * scale, 30 * scale, 52 * scale);
    ctx.beginPath();
    ctx.moveTo(x + 44 * scale, baseY - 52 * scale);
    ctx.lineTo(x + 74 * scale, baseY);
    ctx.moveTo(x + 74 * scale, baseY - 52 * scale);
    ctx.lineTo(x + 44 * scale, baseY);
    ctx.stroke();
  }

  function drawSiloSilhouette(ctx, x, baseY, scale) {
    ctx.fillStyle = '#a89a8c';
    ctx.fillRect(x, baseY - 150 * scale, 44 * scale, 150 * scale);
    ctx.fillStyle = '#8d7d6f';
    ctx.beginPath();
    ctx.arc(x + 22 * scale, baseY - 150 * scale, 22 * scale, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (var i = 1; i < 5; i++) ctx.fillRect(x, baseY - 150 * scale + i * 30 * scale, 44 * scale, 3 * scale);
  }

  function drawWindmill(ctx, x, baseY, scale, timeSec) {
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 5 * scale;
    ctx.beginPath();
    ctx.moveTo(x - 16 * scale, baseY);
    ctx.lineTo(x, baseY - 120 * scale);
    ctx.lineTo(x + 16 * scale, baseY);
    ctx.stroke();
    ctx.save();
    ctx.translate(x, baseY - 120 * scale);
    ctx.rotate(timeSec * 0.7);
    ctx.fillStyle = '#e8dcc4';
    for (var i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(7 * scale, -8 * scale);
      ctx.lineTo(5 * scale, -46 * scale);
      ctx.lineTo(-5 * scale, -46 * scale);
      ctx.lineTo(-7 * scale, -8 * scale);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#5d4037';
    ctx.beginPath();
    ctx.arc(x, baseY - 120 * scale, 5 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFarmRidge(ctx, scroll, timeSec) {
    ctx.fillStyle = '#b06a38';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    var off = (scroll * 0.32) % 900;
    for (var x = -900; x <= W + 900; x += 900) {
      ctx.quadraticCurveTo(x - off + 220, 540, x - off + 450, 585);
      ctx.quadraticCurveTo(x - off + 680, 622, x - off + 900, 578);
    }
    ctx.lineTo(W, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    var span = 1500;
    var base = Math.floor((scroll * 0.32) / span);
    for (var k = base - 1; k <= base + 2; k++) {
      var x = k * span - scroll * 0.32 + 240;
      if (x < -320 || x > W + 320) continue;
      var ridgeY = 596 - hash01(k * 13 + 4) * 14;
      drawBarnSilhouette(ctx, x, ridgeY, 0.9);
      drawSiloSilhouette(ctx, x + 150, ridgeY, 0.9);
      drawWindmill(ctx, x + 330, ridgeY, 0.85, timeSec + k);
    }
  }

  function drawCornStalk(ctx, x, baseY, scale, sway) {
    ctx.strokeStyle = '#7a7d24';
    ctx.lineWidth = 4 * scale;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway, baseY - 40 * scale, x + sway * 1.6, baseY - 78 * scale);
    ctx.stroke();
    ctx.fillStyle = '#98a02c';
    for (var i = 0; i < 3; i++) {
      var ly = baseY - (18 + i * 22) * scale;
      ctx.beginPath();
      ctx.ellipse(x + sway * (i * 0.5) + (i % 2 ? 9 : -9) * scale, ly, 11 * scale, 4.5 * scale, (i % 2 ? -0.6 : 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.ellipse(x + sway * 1.6, baseY - 82 * scale, 5 * scale, 10 * scale, 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFenceRun(ctx, x, baseY, scale) {
    ctx.fillStyle = '#8a5a30';
    for (var i = 0; i < 4; i++) {
      var px = x + i * 44 * scale;
      ctx.fillRect(px, baseY - 52 * scale, 7 * scale, 52 * scale);
      ctx.beginPath();
      ctx.moveTo(px, baseY - 52 * scale);
      ctx.lineTo(px + 3.5 * scale, baseY - 58 * scale);
      ctx.lineTo(px + 7 * scale, baseY - 52 * scale);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillRect(x - 4 * scale, baseY - 44 * scale, 190 * scale, 6 * scale);
    ctx.fillRect(x - 4 * scale, baseY - 22 * scale, 190 * scale, 6 * scale);
  }

  function drawPineTree(ctx, x, baseY, scale) {
    ctx.fillStyle = '#5d4028';
    ctx.fillRect(x - 5 * scale, baseY - 26 * scale, 10 * scale, 26 * scale);
    var greens = ['#2e5d33', '#35703c', '#3f8147'];
    for (var i = 0; i < 3; i++) {
      var wTier = (64 - i * 14) * scale;
      var yTier = baseY - 20 * scale - i * 30 * scale;
      ctx.fillStyle = greens[i];
      ctx.beginPath();
      ctx.moveTo(x - wTier / 2, yTier);
      ctx.lineTo(x, yTier - 44 * scale);
      ctx.lineTo(x + wTier / 2, yTier);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawNearField(ctx, scroll, stageIndex, timeSec) {
    ctx.fillStyle = stageIndex === 2 ? '#6d5a26' : '#a8742f';
    ctx.fillRect(0, GROUND_Y - 26, W, 30);
    var span = 130;
    var base = Math.floor((scroll * 0.62) / span);
    for (var k = base - 1; k <= base + Math.ceil(W / span) + 2; k++) {
      var x = k * span - scroll * 0.62 + hash01(k * 3 + 8) * 50;
      var scale = 0.85 + hash01(k * 7 + 1) * 0.5;
      var sway = Math.sin(timeSec * 1.6 + k) * 3;
      if (stageIndex === 0) {
        drawCornStalk(ctx, x, GROUND_Y - 20, scale, sway);
        drawCornStalk(ctx, x + 42, GROUND_Y - 16, scale * 0.8, -sway);
      } else if (stageIndex === 1) {
        if (k % 3 === 0) drawFenceRun(ctx, x - 30, GROUND_Y - 14, 0.9);
        else drawCornStalk(ctx, x, GROUND_Y - 18, scale * 0.9, sway);
      } else {
        drawPineTree(ctx, x, GROUND_Y - 12, scale * (0.9 + (k % 3) * 0.16));
      }
    }
  }

  function drawGround(ctx, scroll) {
    var dirt = ctx.createLinearGradient(0, GROUND_Y, 0, H);
    dirt.addColorStop(0, '#8a5427');
    dirt.addColorStop(0.12, '#7c4a22');
    dirt.addColorStop(1, '#5d3517');
    ctx.fillStyle = dirt;
    ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    ctx.fillStyle = '#c98d4b';
    ctx.fillRect(0, GROUND_Y, W, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.13)';
    var stripeSpan = 190;
    var off = scroll % stripeSpan;
    for (var x = -off; x < W; x += stripeSpan) {
      ctx.beginPath();
      ctx.moveTo(x, H);
      ctx.lineTo(x + 60, GROUND_Y + 8);
      ctx.lineTo(x + 96, GROUND_Y + 8);
      ctx.lineTo(x + 130, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,220,160,0.20)';
    var pebbleSpan = 90;
    var base = Math.floor(scroll / pebbleSpan);
    for (var k = base - 1; k <= base + 18; k++) {
      var px = k * pebbleSpan - scroll + hash01(k * 11 + 5) * 50;
      var py = GROUND_Y + 26 + hash01(k * 13 + 6) * 120;
      ctx.beginPath();
      ctx.ellipse(px, py, 4 + hash01(k) * 6, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawForegroundGrass(ctx, scroll, timeSec) {
    ctx.fillStyle = 'rgba(46, 64, 20, 0.85)';
    var span = 46;
    var base = Math.floor((scroll * 1.35) / span);
    for (var k = base - 1; k <= base + 32; k++) {
      var x = k * span - scroll * 1.35 + hash01(k * 17 + 2) * 22;
      var hgt = 20 + hash01(k * 19 + 3) * 22;
      var sway = Math.sin(timeSec * 2.2 + k * 1.3) * 4;
      ctx.beginPath();
      ctx.moveTo(x - 5, H);
      ctx.quadraticCurveTo(x + sway, H - hgt * 0.6, x + sway * 1.8, H - hgt);
      ctx.quadraticCurveTo(x + sway + 3, H - hgt * 0.5, x + 6, H);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawForestGate(ctx, x, timeSec) {
    var baseY = GROUND_Y;
    var postW = 26;
    var gateH = 300;
    /* glowing forest beyond */
    var glow = ctx.createRadialGradient(x + 150, baseY - 130, 20, x + 150, baseY - 130, 300);
    glow.addColorStop(0, 'rgba(190, 255, 170, 0.5)');
    glow.addColorStop(1, 'rgba(190, 255, 170, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 160, baseY - 380, 640, 400);
    /* pines flanking the opening */
    drawPineTree(ctx, x - 58, baseY, 1.7);
    drawPineTree(ctx, x + 368, baseY, 1.85);
    drawPineTree(ctx, x - 120, baseY, 1.25);
    drawPineTree(ctx, x + 440, baseY, 1.3);
    /* posts and lintel */
    ctx.fillStyle = '#6e4520';
    ctx.fillRect(x, baseY - gateH, postW, gateH);
    ctx.fillRect(x + 300, baseY - gateH, postW, gateH);
    ctx.fillRect(x - 18, baseY - gateH - 30, 362, 32);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x, baseY - gateH, 6, gateH);
    ctx.fillRect(x + 300, baseY - gateH, 6, gateH);
    ctx.fillRect(x - 18, baseY - gateH - 30, 362, 7);
    /* vine curls */
    ctx.strokeStyle = '#3f8147';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 4, baseY - gateH + 4);
    ctx.quadraticCurveTo(x - 16, baseY - gateH - 44, x + 44, baseY - gateH - 26);
    ctx.quadraticCurveTo(x + 84, baseY - gateH - 10, x + 96, baseY - gateH - 34);
    ctx.stroke();
    ctx.fillStyle = '#57a047';
    var leafSpots = [[x + 30, baseY - gateH - 30], [x + 90, baseY - gateH - 22], [x + 320, baseY - gateH - 40], [x + 12, baseY - 120]];
    for (var i = 0; i < leafSpots.length; i++) {
      ctx.beginPath();
      ctx.ellipse(leafSpots[i][0], leafSpots[i][1], 10, 5, 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    /* hanging sign */
    ctx.strokeStyle = '#4a2f16';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 90, baseY - gateH + 2);
    ctx.lineTo(x + 104, baseY - gateH + 30);
    ctx.moveTo(x + 226, baseY - gateH + 2);
    ctx.lineTo(x + 212, baseY - gateH + 30);
    ctx.stroke();
    ctx.fillStyle = '#a9742f';
    roundRectPath(ctx, x + 66, baseY - gateH + 28, 184, 46, 8);
    ctx.fill();
    ctx.strokeStyle = '#6e4520';
    ctx.lineWidth = 3;
    roundRectPath(ctx, x + 66, baseY - gateH + 28, 184, 46, 8);
    ctx.stroke();
    ctx.fillStyle = '#fff3cf';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('FOREST →', x + 158, baseY - gateH + 46);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('turkeys welcome', x + 158, baseY - gateH + 64);
    /* light rays through the opening */
    ctx.fillStyle = 'rgba(255, 246, 190, ' + (0.10 + 0.03 * Math.sin(timeSec * 1.4)) + ')';
    ctx.beginPath();
    ctx.moveTo(x + 40, baseY - gateH + 20);
    ctx.lineTo(x + 290, baseY - gateH + 20);
    ctx.lineTo(x + 330, baseY);
    ctx.lineTo(x + 10, baseY);
    ctx.closePath();
    ctx.fill();
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawBackdrop(ctx, scroll, stageIndex, timeSec) {
    drawSkyGradient(ctx);
    drawSun(ctx, Math.sin(timeSec * 0.8));
    drawCloudLayer(ctx, scroll, timeSec);
    drawFarHills(ctx, scroll);
    drawFarmRidge(ctx, scroll, timeSec);
    drawNearField(ctx, scroll, stageIndex, timeSec);
    drawGround(ctx, scroll);
  }

  return {
    W: W,
    H: H,
    GROUND_Y: GROUND_Y,
    drawBackdrop: drawBackdrop,
    drawForegroundGrass: drawForegroundGrass,
    drawForestGate: drawForestGate,
    drawPineTree: drawPineTree,
    roundRectPath: roundRectPath
  };
})();

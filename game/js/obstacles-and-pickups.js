/* Gobble Dash — obstacles-and-pickups.js
 * Everything in the turkey's way and everything worth grabbing: hay bales,
 * crates, mud puddles, hurdle fences, the dreaded oven, flying carving
 * knives — and golden corn, the speed-boost snack of champions.
 */
'use strict';

var GobbleDash = window.GobbleDash || (window.GobbleDash = {});

GobbleDash.obstacles = (function buildObstaclesAndPickups() {

  function drawHayBale(ctx, x, groundY, t) {
    var cy = groundY - 31;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(x, groundY - 2, 40, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a83e';
    ctx.beginPath();
    ctx.arc(x, cy, 33, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b4832a';
    ctx.lineWidth = 3;
    for (var r = 26; r >= 7; r -= 6.4) {
      ctx.beginPath();
      ctx.arc(x, cy, r, t * 0.4, t * 0.4 + Math.PI * 1.55);
      ctx.stroke();
    }
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 34, cy - 12);
    ctx.lineTo(x + 34, cy - 12);
    ctx.moveTo(x - 34, cy + 14);
    ctx.lineTo(x + 34, cy + 14);
    ctx.stroke();
  }

  function drawCrate(ctx, x, groundY, t) {
    var w = 62;
    var h = 56;
    var top = groundY - h;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x - w / 2 + 4, groundY - 4, w, 6);
    ctx.fillStyle = '#a9742f';
    ctx.fillRect(x - w / 2, top, w, h);
    ctx.fillStyle = '#bd863a';
    ctx.fillRect(x - w / 2, top, w, 10);
    ctx.fillRect(x - w / 2, top + h - 10, w, 10);
    ctx.strokeStyle = '#6e4520';
    ctx.lineWidth = 4;
    ctx.strokeRect(x - w / 2 + 2, top + 2, w - 4, h - 4);
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + 3, top + 3);
    ctx.lineTo(x + w / 2 - 3, top + h - 3);
    ctx.moveTo(x + w / 2 - 3, top + 3);
    ctx.lineTo(x - w / 2 + 3, top + h - 3);
    ctx.stroke();
    ctx.fillStyle = '#5d3a1a';
    var nails = [[-w / 2 + 8, top + 8], [w / 2 - 8, top + 8], [-w / 2 + 8, top + h - 8], [w / 2 - 8, top + h - 8]];
    for (var i = 0; i < nails.length; i++) {
      ctx.beginPath();
      ctx.arc(x + nails[i][0], nails[i][1], 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPuddle(ctx, x, groundY, t) {
    ctx.fillStyle = '#5b7d99';
    ctx.beginPath();
    ctx.ellipse(x, groundY + 6, 58, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7fa3c0';
    ctx.beginPath();
    ctx.ellipse(x - 8, groundY + 5, 40, 5.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    var ripple = (t * 30) % 22;
    ctx.beginPath();
    ctx.ellipse(x + 14, groundY + 6, 6 + ripple, 1.6 + ripple * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawFenceHurdle(ctx, x, groundY, t) {
    ctx.fillStyle = '#8a5a30';
    ctx.fillRect(x - 44, groundY - 62, 9, 62);
    ctx.fillRect(x + 35, groundY - 62, 9, 62);
    ctx.fillStyle = '#9c6a36';
    ctx.fillRect(x - 50, groundY - 58, 100, 11);
    ctx.fillRect(x - 50, groundY - 34, 100, 11);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(x - 50, groundY - 27, 100, 3);
    ctx.fillStyle = '#e8e3d5';
    ctx.beginPath();
    ctx.moveTo(x - 50, groundY - 58);
    ctx.lineTo(x - 40, groundY - 58);
    ctx.lineTo(x - 50, groundY - 48);
    ctx.closePath();
    ctx.fill();
  }

  function drawOven(ctx, x, groundY, t) {
    var w = 86;
    var h = 96;
    var top = groundY - h;
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x - w / 2 + 5, groundY - 4, w, 7);
    ctx.fillStyle = '#2e2a33';
    GobbleDash.scenery.roundRectPath(ctx, x - w / 2, top + 14, w, h - 14, 7);
    ctx.fill();
    ctx.fillStyle = '#454050';
    ctx.fillRect(x - w / 2, top + 14, w, 12);
    /* chimney with a wisp of smoke */
    ctx.fillStyle = '#1f1c24';
    ctx.fillRect(x + 18, top - 12, 15, 28);
    ctx.fillStyle = 'rgba(230,230,230,0.5)';
    var puff = (t * 22) % 26;
    ctx.beginPath();
    ctx.arc(x + 26 + Math.sin(t * 2 + x) * 3, top - 20 - puff, 5 + puff * 0.32, 0, Math.PI * 2);
    ctx.fill();
    /* burners */
    ctx.fillStyle = '#17141c';
    ctx.beginPath();
    ctx.ellipse(x - 20, top + 20, 11, 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 16, top + 20, 13, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    /* fire window */
    var flicker = Math.sin(t * 11 + x) * 0.5 + 0.5;
    ctx.fillStyle = '#120d08';
    GobbleDash.scenery.roundRectPath(ctx, x - 27, top + 38, 54, 42, 5);
    ctx.fill();
    var fire = ctx.createLinearGradient(0, top + 80, 0, top + 40);
    fire.addColorStop(0, '#f2762e');
    fire.addColorStop(0.6, '#f7a83c');
    fire.addColorStop(1, '#ffd76a');
    ctx.fillStyle = fire;
    ctx.beginPath();
    ctx.moveTo(x - 20, top + 79);
    ctx.quadraticCurveTo(x - 14, top + 52 - flicker * 6, x - 6, top + 66);
    ctx.quadraticCurveTo(x - 1, top + 46 - flicker * 8, x + 6, top + 64);
    ctx.quadraticCurveTo(x + 12, top + 54 - flicker * 5, x + 19, top + 79);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0c0a10';
    ctx.lineWidth = 3;
    GobbleDash.scenery.roundRectPath(ctx, x - 27, top + 38, 54, 42, 5);
    ctx.stroke();
    /* a warning sign for comic dread */
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.moveTo(x, top + 30);
    ctx.lineTo(x + 8, top + 44);
    ctx.lineTo(x - 8, top + 44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7c2d1e';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', x, top + 41.5);
  }

  function drawCarvingKnife(ctx, x, y, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 9 + x * 0.05) * 0.06);
    /* blade */
    var blade = ctx.createLinearGradient(0, -9, 0, 9);
    blade.addColorStop(0, '#eef1f4');
    blade.addColorStop(0.55, '#c3cad1');
    blade.addColorStop(1, '#98a2ab');
    ctx.fillStyle = blade;
    ctx.beginPath();
    ctx.moveTo(-52, -8);
    ctx.lineTo(18, -8);
    ctx.quadraticCurveTo(46, -6, 52, 2);
    ctx.quadraticCurveTo(30, 9, 4, 8.6);
    ctx.lineTo(-52, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#79838c';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    /* handle */
    ctx.fillStyle = '#6e4520';
    GobbleDash.scenery.roundRectPath(ctx, -78, -6.4, 27, 12.8, 5);
    ctx.fill();
    ctx.fillStyle = '#d9d9d9';
    ctx.beginPath();
    ctx.arc(-70, 0, 2.1, 0, Math.PI * 2);
    ctx.arc(-60, 0, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCornCob(ctx, x, y, scale, t) {
    var bobY = y + Math.sin(t * 3.2 + x * 0.08) * 4;
    ctx.save();
    ctx.translate(x, bobY);
    ctx.rotate(Math.sin(t * 2.4 + x) * 0.14);
    var glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 26 * scale);
    glow.addColorStop(0, 'rgba(255, 214, 90, 0.5)');
    glow.addColorStop(1, 'rgba(255, 214, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-26 * scale, -26 * scale, 52 * scale, 52 * scale);
    ctx.fillStyle = '#7a9a2e';
    ctx.beginPath();
    ctx.ellipse(-9 * scale, 10 * scale, 10 * scale, 5 * scale, 0.7, 0, Math.PI * 2);
    ctx.ellipse(9 * scale, 10 * scale, 10 * scale, 5 * scale, -0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8.6 * scale, 15 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d19a26';
    ctx.lineWidth = 1.4 * scale;
    for (var r = -10; r <= 10; r += 5) {
      ctx.beginPath();
      ctx.moveTo(-8 * scale, r * scale);
      ctx.lineTo(8 * scale, r * scale);
      ctx.stroke();
    }
    for (var c = -1; c <= 1; c++) {
      ctx.beginPath();
      ctx.moveTo(c * 5 * scale, -14 * scale);
      ctx.lineTo(c * 5 * scale, 14 * scale);
      ctx.stroke();
    }
    ctx.restore();
  }

  var KINDS = {
    hayBale: { w: 70, h: 64, deadly: true, label: 'Hay bale' },
    crate: { w: 62, h: 56, deadly: true, label: 'Crate' },
    puddle: { w: 116, h: 12, deadly: false, label: 'Mud puddle' },
    fence: { w: 100, h: 62, deadly: true, label: 'Fence' },
    oven: { w: 86, h: 96, deadly: true, label: 'Oven' },
    knife: { w: 96, h: 20, deadly: true, flying: true, label: 'Carving knife' }
  };

  function drawObstacle(ctx, obstacle, groundY, timeSec) {
    switch (obstacle.kind) {
      case 'hayBale': drawHayBale(ctx, obstacle.x, groundY, timeSec); break;
      case 'crate': drawCrate(ctx, obstacle.x, groundY, timeSec); break;
      case 'puddle': drawPuddle(ctx, obstacle.x, groundY, timeSec); break;
      case 'fence': drawFenceHurdle(ctx, obstacle.x, groundY, timeSec); break;
      case 'oven': drawOven(ctx, obstacle.x, groundY, timeSec); break;
      case 'knife': drawCarvingKnife(ctx, obstacle.x, obstacle.y, timeSec); break;
    }
  }

  return {
    KINDS: KINDS,
    drawObstacle: drawObstacle,
    drawCornCob: drawCornCob
  };
})();

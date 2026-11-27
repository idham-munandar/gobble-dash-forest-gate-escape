/* Gobble Dash — characters.js
 * The two stars, drawn with canvas shapes: our turkey (fanned tail, flapping
 * wing, sprinting legs, very determined face) and Farmer Brown (straw hat,
 * overalls, one arm always reaching for dinner).
 */
'use strict';

var GobbleDash = window.GobbleDash || (window.GobbleDash = {});

GobbleDash.characters = (function buildCharacters() {

  function drawTurkeyLeg(ctx, hipX, hipY, stride, lift, color) {
    var footX = hipX + stride;
    var footY = hipY + 34 - lift;
    var kneeX = hipX + stride * 0.4;
    var kneeY = hipY + 16 - lift * 0.4;
    ctx.strokeStyle = color;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(footX, footY);
    ctx.stroke();
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(footX, footY);
    ctx.lineTo(footX + 9, footY);
    ctx.moveTo(footX, footY);
    ctx.lineTo(footX + 3, footY - 5);
    ctx.moveTo(footX, footY);
    ctx.lineTo(footX - 5, footY - 1);
    ctx.stroke();
  }

  function drawTailFan(ctx, x, y, fanSpread, flash) {
    var featherColors = ['#6e4520', '#8a5a2b', '#a9742f', '#8a5a2b', '#6e4520'];
    var tipColors = ['#e8b64c', '#d94f30', '#e8b64c', '#d94f30', '#e8b64c'];
    for (var i = 0; i < 5; i++) {
      var angle = -2.25 + i * 0.34 + fanSpread * 0.12;
      var len = 62 - Math.abs(i - 2) * 7;
      var fx = x + Math.cos(angle) * len;
      var fy = y + Math.sin(angle) * len;
      ctx.strokeStyle = flash ? '#ffffff' : featherColors[i];
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(fx, fy);
      ctx.stroke();
      ctx.fillStyle = flash ? '#ffffff' : tipColors[i];
      ctx.beginPath();
      ctx.arc(fx, fy, 7.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTurkey(ctx, o) {
    var duckDrop = o.ducking ? 16 : 0;
    var bodyY = o.feetY - 52 + duckDrop;
    var bodyX = o.x;
    var bob = o.airborne ? 0 : Math.abs(Math.sin(o.runPhase)) * 4;
    bodyY -= bob;
    var flash = false; /* invincibility blink is applied by the caller via globalAlpha */

    ctx.save();
    if (o.dizzy) {
      ctx.translate(bodyX, bodyY);
      ctx.rotate(Math.sin(o.timeSec * 2.4) * 0.08);
      ctx.translate(-bodyX, -bodyY);
    }

    /* legs */
    var legColor = '#e07f35';
    if (o.airborne) {
      drawTurkeyLeg(ctx, bodyX - 8, bodyY + 22, -20, 6, legColor);
      drawTurkeyLeg(ctx, bodyX + 12, bodyY + 22, -30, 12, legColor);
    } else if (o.ducking) {
      drawTurkeyLeg(ctx, bodyX - 10, bodyY + 24, 12, 20, legColor);
      drawTurkeyLeg(ctx, bodyX + 14, bodyY + 24, -8, 22, legColor);
    } else {
      var strideA = Math.sin(o.runPhase) * 24;
      var liftA = Math.max(0, Math.cos(o.runPhase)) * 12;
      var liftB = Math.max(0, -Math.cos(o.runPhase)) * 12;
      drawTurkeyLeg(ctx, bodyX - 8, bodyY + 22, strideA, liftA, legColor);
      drawTurkeyLeg(ctx, bodyX + 12, bodyY + 22, -strideA, liftB, legColor);
    }

    /* tail fan behind the body */
    drawTailFan(ctx, bodyX - 34, bodyY - 6, o.airborne ? 1 : 0.4, flash);

    /* body */
    ctx.fillStyle = flash ? '#ffffff' : '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(bodyX, bodyY, 46, 32, o.ducking ? 0.12 : -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = flash ? '#ffffff' : '#a9742f';
    ctx.beginPath();
    ctx.ellipse(bodyX + 8, bodyY - 6, 36, 24, -0.06, 0, Math.PI * 2);
    ctx.fill();
    /* breast */
    ctx.fillStyle = flash ? '#ffffff' : '#d9a05b';
    ctx.beginPath();
    ctx.ellipse(bodyX + 26, bodyY + 4, 20, 20, 0.2, 0, Math.PI * 2);
    ctx.fill();
    /* feather scallops */
    ctx.strokeStyle = flash ? '#ffffff' : 'rgba(90, 55, 20, 0.45)';
    ctx.lineWidth = 2.4;
    for (var r = 0; r < 3; r++) {
      ctx.beginPath();
      ctx.arc(bodyX - 8 + r * 4, bodyY - 12 + r * 11, 20 - r * 3, 0.35, Math.PI - 0.6);
      ctx.stroke();
    }

    /* wing — flaps hard while airborne */
    var flapAngle = o.airborne ? Math.sin(o.flapPhase * 16) * 0.85 - 0.3 : Math.sin(o.runPhase) * 0.18;
    ctx.save();
    ctx.translate(bodyX - 2, bodyY - 8);
    ctx.rotate(flapAngle);
    ctx.fillStyle = flash ? '#ffffff' : '#6e4520';
    ctx.beginPath();
    ctx.ellipse(-8, 8, 26, 13, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = flash ? '#ffffff' : '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(-6, 5, 18, 8.5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    /* neck and head */
    var headX = bodyX + 48;
    var headY = bodyY - 26 + (o.ducking ? 12 : 0);
    ctx.strokeStyle = flash ? '#ffffff' : '#7fa6b8';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bodyX + 30, bodyY - 8);
    ctx.quadraticCurveTo(bodyX + 44, bodyY - 16, headX - 4, headY + 6);
    ctx.stroke();
    ctx.fillStyle = flash ? '#ffffff' : '#8fb4c7';
    ctx.beginPath();
    ctx.arc(headX, headY, 15.5, 0, Math.PI * 2);
    ctx.fill();
    /* snood + wattle */
    ctx.fillStyle = flash ? '#ffffff' : '#d94f30';
    ctx.beginPath();
    ctx.ellipse(headX + 9, headY + 3, 4.6, 8.5, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(headX + 3, headY + 13, 5.4, 8, 0.1, 0, Math.PI * 2);
    ctx.fill();
    /* beak */
    ctx.fillStyle = flash ? '#ffffff' : '#f2a541';
    ctx.beginPath();
    ctx.moveTo(headX + 11, headY - 3);
    ctx.lineTo(headX + 27, headY + 1.5);
    ctx.lineTo(headX + 11, headY + 6);
    ctx.closePath();
    ctx.fill();
    /* determined eye + brow */
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(headX + 3, headY - 4, 5.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d130a';
    if (o.dizzy) {
      ctx.font = 'bold 10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('×', headX + 3, headY - 1);
    } else {
      ctx.beginPath();
      ctx.arc(headX + 4.6, headY - 4, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1d130a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(headX - 4, headY - 11);
      ctx.lineTo(headX + 10, headY - 8);
      ctx.stroke();
    }
    ctx.restore();
    return { headX: headX, headY: headY, bodyX: bodyX, bodyY: bodyY };
  }

  function drawFarmerLeg(ctx, hipX, hipY, stride, lift) {
    var footX = hipX + stride;
    var footY = hipY + 62 - lift;
    ctx.strokeStyle = '#2e4a7d';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(hipX + stride * 0.45, hipY + 30 - lift * 0.4);
    ctx.lineTo(footX, footY);
    ctx.stroke();
    ctx.fillStyle = '#4a2f16';
    ctx.beginPath();
    ctx.ellipse(footX + 4, footY + 2, 11, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFarmerBrown(ctx, o) {
    var feetY = o.feetY;
    var hipY = feetY - 62;
    var shoulderY = feetY - 128;
    var cx = o.x;
    var bob = Math.abs(Math.sin(o.runPhase)) * 3.4;
    hipY -= bob;
    shoulderY -= bob;

    /* pumping back arm */
    var backSwing = Math.sin(o.runPhase) * 16;
    ctx.strokeStyle = '#b33a2b';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 6, shoulderY + 8);
    ctx.lineTo(cx - 22, shoulderY + 34);
    ctx.lineTo(cx - 22 + backSwing * 0.4, shoulderY + 56);
    ctx.stroke();

    /* legs */
    var strideA = Math.sin(o.runPhase) * 26;
    drawFarmerLeg(ctx, cx - 8, hipY, strideA, Math.max(0, Math.cos(o.runPhase)) * 13);
    drawFarmerLeg(ctx, cx + 10, hipY, -strideA, Math.max(0, -Math.cos(o.runPhase)) * 13);

    /* torso: overalls over a plaid shirt */
    ctx.fillStyle = '#b33a2b';
    GobbleDash.scenery.roundRectPath(ctx, cx - 24, shoulderY, 50, 62, 9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    for (var p = -16; p <= 24; p += 13) {
      ctx.beginPath();
      ctx.moveTo(cx + p, shoulderY + 2);
      ctx.lineTo(cx + p, shoulderY + 60);
      ctx.stroke();
    }
    ctx.fillStyle = '#2e4a7d';
    GobbleDash.scenery.roundRectPath(ctx, cx - 20, shoulderY + 30, 42, 44, 6);
    ctx.fill();
    ctx.fillRect(cx - 20, shoulderY + 6, 9, 28);
    ctx.fillRect(cx + 13, shoulderY + 6, 9, 28);
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.arc(cx - 15.5, shoulderY + 34, 2.6, 0, Math.PI * 2);
    ctx.arc(cx + 17.5, shoulderY + 34, 2.6, 0, Math.PI * 2);
    ctx.fill();

    /* reaching front arm — the one that wants dinner */
    var reachX = cx + 26 + o.reach * 30;
    var reachY = shoulderY + 22 + Math.sin(o.timeSec * 6) * 3 - o.reach * 6;
    ctx.strokeStyle = '#b33a2b';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx + 16, shoulderY + 10);
    ctx.lineTo(cx + 30, shoulderY + 30);
    ctx.lineTo(reachX, reachY);
    ctx.stroke();
    ctx.fillStyle = '#eec39a';
    ctx.beginPath();
    ctx.arc(reachX + 4, reachY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#eec39a';
    ctx.lineWidth = 3;
    for (var f = -1; f <= 1; f++) {
      ctx.beginPath();
      ctx.moveTo(reachX + 9, reachY + f * 4);
      ctx.lineTo(reachX + 16, reachY + f * 5.5);
      ctx.stroke();
    }

    /* head with straw hat and a very hungry expression */
    var headX = cx + 4;
    var headY = shoulderY - 18;
    ctx.fillStyle = '#eec39a';
    ctx.beginPath();
    ctx.arc(headX, headY, 16.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a05b';
    ctx.beginPath();
    ctx.ellipse(headX + 15, headY + 4, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    /* eyes + angry brows + shouting mouth */
    ctx.fillStyle = '#1d130a';
    ctx.beginPath();
    ctx.arc(headX + 4, headY - 2, 2.3, 0, Math.PI * 2);
    ctx.arc(headX + 12, headY - 2, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1d130a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(headX + 0, headY - 8);
    ctx.lineTo(headX + 7, headY - 5.4);
    ctx.moveTo(headX + 15, headY - 8);
    ctx.lineTo(headX + 9, headY - 5.4);
    ctx.stroke();
    ctx.fillStyle = '#7c2d1e';
    ctx.beginPath();
    ctx.ellipse(headX + 8, headY + 8, 5, 3.6 + Math.abs(Math.sin(o.timeSec * 5)) * 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
    /* straw hat */
    ctx.fillStyle = '#e8c96a';
    ctx.beginPath();
    ctx.ellipse(headX, headY - 11, 27, 6.4, -0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dbb856';
    GobbleDash.scenery.roundRectPath(ctx, headX - 12, headY - 25, 25, 15, 5);
    ctx.fill();
    ctx.fillStyle = '#b33a2b';
    ctx.fillRect(headX - 12, headY - 14, 25, 4.4);
    return { handX: reachX + 10, handY: reachY, headX: headX, headY: headY };
  }

  function drawFeatherIcon(ctx, x, y, scale, filled) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.5);
    ctx.fillStyle = filled ? '#e8b64c' : 'rgba(70, 60, 55, 0.55)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 7 * scale, 15 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = filled ? '#d94f30' : 'rgba(70, 60, 55, 0.55)';
    ctx.beginPath();
    ctx.arc(0, -12 * scale, 4.4 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = filled ? '#8a5a2b' : 'rgba(70,60,55,0.6)';
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(0, 14 * scale);
    ctx.lineTo(0, -10 * scale);
    ctx.stroke();
    ctx.restore();
  }

  return {
    drawTurkey: drawTurkey,
    drawFarmerBrown: drawFarmerBrown,
    drawFeatherIcon: drawFeatherIcon
  };
})();

/* Gobble Dash — game.js
 * The conductor: game states (title, countdown, playing, victory, caught),
 * the turkey's physics, Farmer Brown's chase AI, obstacle and corn spawning,
 * collisions, scoring, the HUD, the end screens — and the staged demo poses
 * used to take the entry's screenshots (?shot=title|jump|gate|victory).
 */
'use strict';

var GobbleDash = window.GobbleDash || (window.GobbleDash = {});

(function runGobbleDash() {
  var SC = GobbleDash.scenery;
  var CH = GobbleDash.characters;
  var OB = GobbleDash.obstacles;
  var PA = GobbleDash.particles;
  var AU = GobbleDash.audio;

  var W = SC.W;
  var H = SC.H;
  var GROUND_Y = SC.GROUND_Y;
  var RUN_DISTANCE_M = 1500;
  var PX_PER_METER = 30;
  var TURKEY_X = 470;
  var CATCH_GAP_PX = 92;
  var MAX_GAP_PX = 430;

  var STAGES = [
    { name: 'STAGE 1 · CORNFIELD', short: 'Cornfield', until: 500, baseSpeed: 9.4, spawnEvery: 1.55 },
    { name: 'STAGE 2 · BARNYARD', short: 'Barnyard', until: 1000, baseSpeed: 10.6, spawnEvery: 1.32 },
    { name: 'STAGE 3 · FOREST EDGE', short: 'Forest Edge', until: 1500, baseSpeed: 11.9, spawnEvery: 1.14 }
  ];

  var canvas = document.getElementById('game-canvas');
  var ctx = canvas.getContext('2d');

  var shotMode = null;
  try {
    shotMode = new URLSearchParams(window.location.search).get('shot');
  } catch (err) {
    shotMode = null;
  }

  var state = 'title';
  var timeSec = 0;
  var lastTimestamp = 0;

  var turkey = null;
  var farmer = null;
  var runStats = null;
  var obstacles = [];
  var corns = [];
  var floaters = [];
  var particles = PA.createParticlePool();
  var bannerText = '';
  var bannerUntil = 0;
  var countdownEndsAt = 0;
  var surgeWarnAt = 0;
  var nextSurgeAt = 0;
  var endScreenAt = 0;

  function resetRun() {
    turkey = {
      feetY: GROUND_Y, vy: 0, airborne: false, ducking: false, jumpHeld: false,
      runPhase: 0, flapPhase: 0, invincibleUntil: 0, feathers: 3, inPuddleUntil: 0
    };
    farmer = { gapPx: 330, reach: 0.4, runPhase: 0, surging: false, surgeEndsAt: 0 };
    runStats = {
      distance: 0, scrollPx: 0, score: 0, corn: 0, nearMisses: 0,
      elapsed: 0, boostUntil: 0, spawnTimer: 1.1, stageIndex: 0, finished: false
    };
    obstacles = [];
    corns = [];
    floaters = [];
    particles = PA.createParticlePool();
    bannerText = '';
    bannerUntil = 0;
    surgeWarnAt = 0;
    nextSurgeAt = 9 + Math.random() * 5;
  }

  function stageFor(distance) {
    for (var i = 0; i < STAGES.length; i++) {
      if (distance < STAGES[i].until) return i;
    }
    return STAGES.length - 1;
  }

  function currentSpeed() {
    var stage = STAGES[runStats.stageIndex];
    var speed = stage.baseSpeed;
    if (timeSec < runStats.boostUntil) speed *= 1.38;
    if (timeSec < turkey.inPuddleUntil) speed *= 0.55;
    return speed;
  }

  function addFloater(x, y, text, color) {
    floaters.push({ x: x, y: y, text: text, color: color, born: timeSec, life: 0.95 });
  }

  function spawnObstacleAhead() {
    var stageIndex = runStats.stageIndex;
    var roll = Math.random();
    var kind;
    if (stageIndex === 0) {
      kind = roll < 0.34 ? 'hayBale' : roll < 0.58 ? 'crate' : roll < 0.78 ? 'puddle' : 'fence';
    } else if (stageIndex === 1) {
      kind = roll < 0.24 ? 'hayBale' : roll < 0.44 ? 'crate' : roll < 0.58 ? 'puddle' : roll < 0.78 ? 'fence' : roll < 0.92 ? 'oven' : 'knife';
    } else {
      kind = roll < 0.18 ? 'hayBale' : roll < 0.34 ? 'fence' : roll < 0.48 ? 'puddle' : roll < 0.66 ? 'oven' : roll < 0.84 ? 'knife' : 'crate';
    }
    var ob = { kind: kind, x: W + 130 + Math.random() * 120, passed: false, counted: false };
    if (kind === 'knife') ob.y = GROUND_Y - 96;
    obstacles.push(ob);
    if (Math.random() < 0.55) spawnCornArc();
  }

  function spawnCornArc() {
    var high = Math.random() < 0.5;
    var baseX = W + 320 + Math.random() * 260;
    var count = 3 + Math.floor(Math.random() * 3);
    for (var i = 0; i < count; i++) {
      var arcLift = high ? Math.sin((i / (count - 1)) * Math.PI) * 66 : 0;
      corns.push({
        x: baseX + i * 52,
        y: (high ? GROUND_Y - 96 - arcLift : GROUND_Y - 42),
        taken: false
      });
    }
  }

  function startCountdown() {
    resetRun();
    state = 'countdown';
    countdownEndsAt = timeSec + 2.4;
    AU.unlock();
    AU.startMusic();
  }

  function beginPlaying() {
    state = 'playing';
    bannerText = STAGES[0].name;
    bannerUntil = timeSec + 1.8;
  }

  function stumble(obstacle) {
    turkey.feathers -= 1;
    turkey.invincibleUntil = timeSec + 1.6;
    farmer.gapPx = Math.max(60, farmer.gapPx - 96);
    PA.spawnFeatherBurst(particles, TURKEY_X, turkey.feetY - 60);
    AU.playStumbleThud();
    addFloater(TURKEY_X + 30, turkey.feetY - 130, 'OUCH!', '#ffd9d0');
    if (turkey.feathers <= 0) {
      farmer.gapPx = CATCH_GAP_PX - 4;
    }
    obstacle.counted = true;
  }

  function collectCorn(corn) {
    corn.taken = true;
    runStats.corn += 1;
    runStats.score += 25;
    runStats.boostUntil = Math.min(timeSec + 2.4, runStats.boostUntil + 0.55);
    farmer.gapPx = Math.min(MAX_GAP_PX, farmer.gapPx + 7);
    PA.spawnCornSparkle(particles, corn.x, corn.y);
    AU.playCornDing();
    addFloater(corn.x, corn.y - 30, '+25', '#ffe89a');
  }

  function finishVictory() {
    state = 'victory';
    runStats.finished = true;
    endScreenAt = timeSec;
    PA.spawnConfettiStorm(particles, W);
    AU.stopMusic();
    AU.playVictoryJingle();
    AU.playGobble();
  }

  function finishCaught() {
    state = 'caught';
    runStats.finished = true;
    endScreenAt = timeSec;
    AU.stopMusic();
    AU.playCaughtSting();
  }

  function updateFarmer(dt) {
    var stage = STAGES[runStats.stageIndex];
    var restGap = 348 - runStats.stageIndex * 26;
    if (!farmer.surging && timeSec >= nextSurgeAt - 0.85 && surgeWarnAt === 0 && runStats.distance > 60) {
      surgeWarnAt = timeSec;
      AU.playFarmerAlarm();
      addFloater(TURKEY_X - farmer.gapPx + 60, GROUND_Y - 220, '!', '#ff5f45');
    }
    if (!farmer.surging && timeSec >= nextSurgeAt) {
      farmer.surging = true;
      farmer.surgeEndsAt = timeSec + 2.4;
      surgeWarnAt = 0;
    }
    if (farmer.surging) {
      farmer.gapPx -= 62 * dt;
      farmer.reach = Math.min(1, farmer.reach + dt * 1.6);
      if (timeSec >= farmer.surgeEndsAt) {
        farmer.surging = false;
        nextSurgeAt = timeSec + 10 + Math.random() * 6;
      }
    } else {
      farmer.gapPx += (restGap - farmer.gapPx) * 0.24 * dt;
      farmer.reach = 0.35 + 0.3 * Math.max(0, 1 - farmer.gapPx / MAX_GAP_PX);
    }
    if (timeSec < runStats.boostUntil) farmer.gapPx = Math.min(MAX_GAP_PX, farmer.gapPx + 16 * dt);
    farmer.gapPx = Math.max(46, Math.min(MAX_GAP_PX, farmer.gapPx));
    farmer.runPhase += dt * currentSpeed() * 1.55;
    void stage;
  }

  function turkeyHitRect() {
    var top = turkey.ducking && !turkey.airborne ? turkey.feetY - 56 : turkey.feetY - 92;
    return { left: TURKEY_X - 32, right: TURKEY_X + 42, top: top, bottom: turkey.feetY - 6 };
  }

  function checkCollisions() {
    var hit = turkeyHitRect();
    var i, ob, spec, oLeft, oRight, oTop, oBottom;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      spec = OB.KINDS[ob.kind];
      if (ob.kind === 'knife') {
        oLeft = ob.x - spec.w / 2; oRight = ob.x + spec.w / 2;
        oTop = ob.y - 10; oBottom = ob.y + 10;
      } else {
        oLeft = ob.x - spec.w * 0.39; oRight = ob.x + spec.w * 0.39;
        oTop = GROUND_Y - spec.h * 0.92; oBottom = GROUND_Y;
      }
      var overlap = hit.right > oLeft && hit.left < oRight && hit.bottom > oTop && hit.top < oBottom;
      if (overlap && !ob.counted) {
        if (ob.kind === 'puddle') {
          if (!turkey.airborne) {
            turkey.inPuddleUntil = timeSec + 0.85;
            PA.spawnPuddleSplash(particles, TURKEY_X + 10, GROUND_Y + 4);
            AU.playSplash();
            ob.counted = true;
          }
        } else if (timeSec >= turkey.invincibleUntil) {
          stumble(ob);
        } else {
          ob.counted = true;
        }
      }
      if (!ob.passed && ob.x < TURKEY_X - 70) {
        ob.passed = true;
        if (spec.deadly && !ob.counted) {
          runStats.nearMisses += 1;
          runStats.score += 15;
          addFloater(TURKEY_X + 16, turkey.feetY - 128, 'CLOSE! +15', '#c8f0b0');
        }
      }
    }
    for (i = 0; i < corns.length; i++) {
      var corn = corns[i];
      if (corn.taken) continue;
      var dx = corn.x - (TURKEY_X + 6);
      var dy = corn.y - (turkey.feetY - 52);
      if (dx * dx + dy * dy < 48 * 48) collectCorn(corn);
    }
  }

  function updatePlaying(dt) {
    runStats.elapsed += dt;
    var speed = currentSpeed();
    var movePx = speed * PX_PER_METER * dt;
    runStats.scrollPx += movePx;
    runStats.distance = Math.min(RUN_DISTANCE_M, runStats.scrollPx / PX_PER_METER);
    runStats.score += speed * dt * 2.2;

    var newStage = stageFor(runStats.distance);
    if (newStage !== runStats.stageIndex) {
      runStats.stageIndex = newStage;
      bannerText = STAGES[newStage].name;
      bannerUntil = timeSec + 1.9;
      AU.playStageFanfare();
    }

    /* turkey vertical physics */
    if (turkey.airborne) {
      turkey.vy += 2500 * dt;
      turkey.feetY += turkey.vy * dt;
      turkey.flapPhase += dt;
      if (turkey.feetY >= GROUND_Y) {
        turkey.feetY = GROUND_Y;
        turkey.airborne = false;
        turkey.vy = 0;
        PA.spawnDustPuff(particles, TURKEY_X - 6, GROUND_Y, 1);
      }
    } else {
      turkey.runPhase += dt * (6 + speed * 0.85);
      if (Math.random() < dt * 9) PA.spawnDustPuff(particles, TURKEY_X - 34, GROUND_Y, 0.7);
    }

    updateFarmer(dt);

    /* world motion */
    var i;
    for (i = obstacles.length - 1; i >= 0; i--) {
      obstacles[i].x -= movePx + (obstacles[i].kind === 'knife' ? 265 * dt : 0);
      if (obstacles[i].x < -160) obstacles.splice(i, 1);
    }
    for (i = corns.length - 1; i >= 0; i--) {
      corns[i].x -= movePx;
      if (corns[i].x < -60 || corns[i].taken) corns.splice(i, 1);
    }

    runStats.spawnTimer -= dt;
    if (runStats.spawnTimer <= 0 && runStats.distance < RUN_DISTANCE_M - 40) {
      spawnObstacleAhead();
      runStats.spawnTimer = STAGES[runStats.stageIndex].spawnEvery * (0.82 + Math.random() * 0.45);
    }

    checkCollisions();

    if (runStats.distance >= RUN_DISTANCE_M) finishVictory();
    else if (farmer.gapPx <= CATCH_GAP_PX && !turkey.airborne) finishCaught();
  }

  /* ---------------- drawing ---------------- */

  function panel(x, y, w, h) {
    ctx.fillStyle = 'rgba(43, 22, 10, 0.80)';
    SC.roundRectPath(ctx, x, y, w, h, 13);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 205, 110, 0.55)';
    ctx.lineWidth = 2;
    SC.roundRectPath(ctx, x, y, w, h, 13);
    ctx.stroke();
  }

  function drawGateIfNear() {
    var gateX = TURKEY_X + (RUN_DISTANCE_M - runStats.distance) * PX_PER_METER;
    if (gateX < W + 240) SC.drawForestGate(ctx, gateX, timeSec);
    return gateX;
  }

  function drawActors(gapPx, turkeyOpts, farmerReach) {
    var farmerX = TURKEY_X - gapPx;
    CH.drawFarmerBrown(ctx, {
      x: farmerX, feetY: GROUND_Y,
      runPhase: farmer ? farmer.runPhase : timeSec * 9.5,
      reach: farmerReach, timeSec: timeSec
    });
    if (turkeyOpts.flash) {
      ctx.save();
      ctx.globalAlpha = Math.floor(timeSec * 14) % 2 === 0 ? 0.35 : 0.85;
      CH.drawTurkey(ctx, turkeyOpts);
      ctx.restore();
    } else {
      CH.drawTurkey(ctx, turkeyOpts);
    }
  }

  function drawFloaters() {
    for (var i = 0; i < floaters.length; i++) {
      var f = floaters[i];
      var age = timeSec - f.born;
      if (age > f.life) continue;
      ctx.globalAlpha = 1 - age / f.life;
      ctx.fillStyle = f.color;
      ctx.font = 'bold 21px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(f.text, f.x, f.y - age * 44);
    }
    ctx.globalAlpha = 1;
  }

  function drawProgressBar() {
    var x = 425, y = 18, w = 430, h = 20;
    panel(x - 12, y - 8, w + 24, 58);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    SC.roundRectPath(ctx, x, y, w, h, 10);
    ctx.fill();
    var frac = runStats.distance / RUN_DISTANCE_M;
    if (frac > 0) {
      var grad = ctx.createLinearGradient(x, 0, x + w, 0);
      grad.addColorStop(0, '#7fae3f');
      grad.addColorStop(0.7, '#c9a83c');
      grad.addColorStop(1, '#f2c14e');
      ctx.fillStyle = grad;
      SC.roundRectPath(ctx, x, y, Math.max(14, w * frac), h, 10);
      ctx.fill();
    }
    /* stage ticks */
    ctx.fillStyle = 'rgba(43,22,10,0.65)';
    ctx.fillRect(x + w / 3, y, 3, h);
    ctx.fillRect(x + (2 * w) / 3, y, 3, h);
    /* gate flag at the end */
    ctx.strokeStyle = '#fff3cf';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x + w - 2, y - 5);
    ctx.lineTo(x + w - 2, y + h + 2);
    ctx.stroke();
    ctx.fillStyle = '#3f8147';
    ctx.beginPath();
    ctx.moveTo(x + w - 2, y - 5);
    ctx.lineTo(x + w + 13, y - 1);
    ctx.lineTo(x + w - 2, y + 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(Math.floor(runStats.distance) + ' m of 1,500 m', x + w / 2, y + 40);
  }

  function drawHUD() {
    /* score + corn, top-left */
    panel(16, 14, 218, 76);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 25px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('SCORE ' + Math.floor(runStats.score), 32, 48);
    OB.drawCornCob(ctx, 44, 70, 0.62, timeSec);
    ctx.fillStyle = '#fff3cf';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText('× ' + runStats.corn + ' corn', 62, 77);

    drawProgressBar();

    /* lives + stage + speed, top-right */
    panel(1052, 14, 212, 76);
    for (var i = 0; i < 3; i++) {
      CH.drawFeatherIcon(ctx, 1082 + i * 34, 40, 0.95, i < turkey.feathers);
    }
    ctx.fillStyle = '#fff3cf';
    ctx.font = 'bold 16.5px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(STAGES[runStats.stageIndex].short + ' · ' + currentSpeed().toFixed(1) + ' m/s', 1248, 76);

    /* farmer danger, bottom-left */
    panel(16, H - 62, 300, 46);
    ctx.fillStyle = '#fff3cf';
    ctx.font = 'bold 14.5px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('FARMER BROWN', 30, H - 34);
    var danger = 1 - farmer.gapPx / MAX_GAP_PX;
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    SC.roundRectPath(ctx, 168, H - 48, 132, 13, 6);
    ctx.fill();
    ctx.fillStyle = danger > 0.72 ? '#ff5f45' : danger > 0.45 ? '#f2a541' : '#7fae3f';
    SC.roundRectPath(ctx, 168, H - 48, Math.max(10, 132 * danger), 13, 6);
    ctx.fill();
    if (farmer.surging) {
      ctx.fillStyle = Math.floor(timeSec * 6) % 2 ? '#ff5f45' : '#ffd76a';
      ctx.font = 'bold 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('— FARMER SURGE! —', W / 2, 118);
    }
    ctx.fillStyle = 'rgba(255, 243, 207, 0.75)';
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('SPACE jump · ↓ duck · P pause · M sound', W - 18, H - 24);
  }

  function drawBanner() {
    if (timeSec > bannerUntil || !bannerText) return;
    var remain = bannerUntil - timeSec;
    ctx.globalAlpha = Math.min(1, remain / 0.4, (1.9 - remain) / 0.3 + 0.4);
    ctx.fillStyle = 'rgba(43, 22, 10, 0.72)';
    SC.roundRectPath(ctx, W / 2 - 250, 128, 500, 56, 14);
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 29px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(bannerText, W / 2, 166);
    ctx.globalAlpha = 1;
  }

  function drawPlayingScene() {
    SC.drawBackdrop(ctx, runStats.scrollPx, runStats.stageIndex, timeSec);
    drawGateIfNear();
    var i;
    for (i = 0; i < corns.length; i++) {
      if (!corns[i].taken) OB.drawCornCob(ctx, corns[i].x, corns[i].y, 0.95, timeSec);
    }
    for (i = 0; i < obstacles.length; i++) OB.drawObstacle(ctx, obstacles[i], GROUND_Y, timeSec);
    drawActors(farmer.gapPx, {
      x: TURKEY_X, feetY: turkey.feetY, runPhase: turkey.runPhase,
      airborne: turkey.airborne, ducking: turkey.ducking && !turkey.airborne,
      flapPhase: turkey.flapPhase, flash: timeSec < turkey.invincibleUntil,
      dizzy: false, timeSec: timeSec
    }, farmer.reach);
    PA.drawParticles(ctx, particles);
    SC.drawForegroundGrass(ctx, runStats.scrollPx, timeSec);
    drawHUD();
    drawBanner();
    drawFloaters();
  }

  function drawTitleScreen() {
    var scroll = timeSec * 34;
    SC.drawBackdrop(ctx, scroll, 0, timeSec);
    SC.drawForestGate(ctx, 1006, timeSec);
    /* a warm spotlight so the two stars stand out from the ridge */
    var glow = ctx.createRadialGradient(430, 570, 30, 430, 570, 330);
    glow.addColorStop(0, 'rgba(255, 224, 150, 0.42)');
    glow.addColorStop(1, 'rgba(255, 224, 150, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(60, 220, 760, 420);
    var phase = timeSec * 9.5;
    CH.drawFarmerBrown(ctx, { x: 250, feetY: GROUND_Y, runPhase: phase, reach: 0.85, timeSec: timeSec });
    CH.drawTurkey(ctx, {
      x: 560, feetY: GROUND_Y, runPhase: phase, airborne: false, ducking: false,
      flapPhase: 0, flash: false, dizzy: false, timeSec: timeSec
    });
    SC.drawForegroundGrass(ctx, scroll, timeSec);

    ctx.fillStyle = 'rgba(38, 16, 6, 0.30)';
    ctx.fillRect(0, 0, W, H);
    /* title */
    ctx.textAlign = 'center';
    ctx.font = 'bold 104px Georgia, serif';
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#4a2408';
    ctx.strokeText('GOBBLE DASH', W / 2, 158);
    var titleGrad = ctx.createLinearGradient(0, 70, 0, 165);
    titleGrad.addColorStop(0, '#ffe89a');
    titleGrad.addColorStop(0.55, '#f7b733');
    titleGrad.addColorStop(1, '#e07f35');
    ctx.fillStyle = titleGrad;
    ctx.fillText('GOBBLE DASH', W / 2, 158);
    ctx.fillStyle = '#fff3cf';
    ctx.font = 'bold 27px Georgia, serif';
    ctx.fillText('—  F O R E S T   G A T E   E S C A P E  —', W / 2, 204);

    if (shotMode || Math.floor(timeSec * 1.6) % 2 === 0) {
      ctx.font = 'bold 30px Georgia, serif';
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#4a2408';
      ctx.strokeText('PRESS SPACE OR CLICK TO RUN!', W / 2, 264);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('PRESS SPACE OR CLICK TO RUN!', W / 2, 264);
    }

    panel(W / 2 - 368, 646, 736, 104);
    ctx.fillStyle = '#ffe9bd';
    ctx.font = '19.5px Georgia, serif';
    ctx.fillText('Thanksgiving is coming: the oven is hot, the carving knife is sharp —', W / 2, 678);
    ctx.fillText('and you are the turkey. Sprint 1,500 m to the Forest Gate and stay off the menu!', W / 2, 704);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 17.5px Georgia, serif';
    ctx.fillText('SPACE / ↑ jump · ↓ duck · corn = speed · 3 feathers = 3 chances', W / 2, 732);
  }

  function drawCountdownOverlay() {
    var remain = countdownEndsAt - timeSec;
    var label = remain > 1.8 ? '3' : remain > 1.2 ? '2' : remain > 0.6 ? '1' : 'GO!';
    ctx.fillStyle = 'rgba(38, 16, 6, 0.25)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.font = 'bold 150px Georgia, serif';
    ctx.lineWidth = 16;
    ctx.strokeStyle = '#4a2408';
    ctx.strokeText(label, W / 2, 330);
    ctx.fillStyle = label === 'GO!' ? '#9ed07a' : '#ffd76a';
    ctx.fillText(label, W / 2, 330);
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillStyle = '#fff3cf';
    ctx.fillText('Farmer Brown is right behind you…', W / 2, 392);
  }

  function formatClock(totalSec) {
    var m = Math.floor(totalSec / 60);
    var s = Math.floor(totalSec % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function drawEndButton(label, cx, cy) {
    var w = 330, h = 62;
    var rect = { x: cx - w / 2, y: cy - h / 2, w: w, h: h };
    ctx.fillStyle = '#c33f27';
    SC.roundRectPath(ctx, rect.x, rect.y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = '#fff3cf';
    ctx.lineWidth = 3.4;
    SC.roundRectPath(ctx, rect.x, rect.y, w, h, 14);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 25px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, cy + 9);
    return rect;
  }

  var restartRect = null;

  function drawStatsLine(items, y) {
    ctx.font = 'bold 21px Georgia, serif';
    ctx.textAlign = 'center';
    var totalW = 0;
    var widths = [];
    for (var i = 0; i < items.length; i++) {
      var w = ctx.measureText(items[i]).width + 44;
      widths.push(w);
      totalW += w;
    }
    var x = W / 2 - totalW / 2;
    ctx.fillStyle = '#fff3cf';
    for (var j = 0; j < items.length; j++) {
      ctx.fillText(items[j], x + widths[j] / 2, y);
      x += widths[j];
    }
  }

  function drawVictoryScreen() {
    SC.drawBackdrop(ctx, RUN_DISTANCE_M * PX_PER_METER, 2, timeSec);
    SC.drawForestGate(ctx, 668, timeSec);
    CH.drawFarmerBrown(ctx, { x: 128, feetY: GROUND_Y, runPhase: 0.6, reach: 0.08, timeSec: timeSec });
    var hop = Math.abs(Math.sin(timeSec * 5.2)) * 30;
    CH.drawTurkey(ctx, {
      x: 872, feetY: GROUND_Y - hop, runPhase: 0, airborne: hop > 6, ducking: false,
      flapPhase: timeSec, flash: false, dizzy: false, timeSec: timeSec
    });
    PA.drawParticles(ctx, particles);
    SC.drawForegroundGrass(ctx, RUN_DISTANCE_M * PX_PER_METER, timeSec);

    ctx.textAlign = 'center';
    ctx.font = 'bold 84px Georgia, serif';
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#1e4018';
    ctx.strokeText('YOU ESCAPED!', W / 2, 132);
    ctx.fillStyle = '#7fae3f';
    ctx.fillText('YOU ESCAPED!', W / 2, 132);
    ctx.fillStyle = '#fff3cf';
    ctx.font = '22px Georgia, serif';
    ctx.fillText('Through the Forest Gate and free as a bird!', W / 2, 178);
    ctx.fillText('Farmer Brown is having vegetables for Thanksgiving this year.', W / 2, 208);
    drawStatsLine([
      'Time ' + formatClock(runStats.elapsed),
      'Corn ' + runStats.corn,
      'Near misses ' + runStats.nearMisses,
      'SCORE ' + Math.floor(runStats.score)
    ], 262);
    restartRect = drawEndButton('↻  RUN IT AGAIN  (R)', W / 2, 330);
  }

  function drawCookingPot(ctx, x, groundY) {
    ctx.fillStyle = '#3a3f46';
    ctx.beginPath();
    ctx.moveTo(x - 52, groundY - 58);
    ctx.lineTo(x + 52, groundY - 58);
    ctx.lineTo(x + 40, groundY);
    ctx.lineTo(x - 40, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#565e66';
    ctx.fillRect(x - 58, groundY - 68, 116, 13);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 3;
    for (var i = 0; i < 3; i++) {
      var sx = x - 24 + i * 24;
      var sway = Math.sin(timeSec * 2.2 + i * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(sx, groundY - 76);
      ctx.quadraticCurveTo(sx + sway, groundY - 96, sx, groundY - 116);
      ctx.stroke();
    }
  }

  function drawCaughtScreen() {
    SC.drawBackdrop(ctx, runStats.scrollPx, runStats.stageIndex, timeSec);
    ctx.fillStyle = 'rgba(46, 12, 34, 0.34)';
    ctx.fillRect(0, 0, W, H);
    CH.drawFarmerBrown(ctx, { x: 430, feetY: GROUND_Y, runPhase: 0.4, reach: 1, timeSec: timeSec });
    OB.drawObstacle(ctx, { kind: 'knife', x: 540, y: GROUND_Y - 168 }, GROUND_Y, timeSec);
    drawCookingPot(ctx, 856, GROUND_Y);
    CH.drawTurkey(ctx, {
      x: 736, feetY: GROUND_Y, runPhase: 0, airborne: false, ducking: false,
      flapPhase: 0, flash: false, dizzy: true, timeSec: timeSec
    });
    SC.drawForegroundGrass(ctx, runStats.scrollPx, timeSec);

    ctx.textAlign = 'center';
    ctx.font = 'bold 88px Georgia, serif';
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#4a0f08';
    ctx.strokeText('CAUGHT!', W / 2, 138);
    ctx.fillStyle = '#e0583a';
    ctx.fillText('CAUGHT!', W / 2, 138);
    ctx.fillStyle = '#fff3cf';
    ctx.font = '22px Georgia, serif';
    ctx.fillText('Farmer Brown finally caught his Thanksgiving turkey…', W / 2, 184);
    ctx.fillText('The oven is already warm. Gobble gobble.', W / 2, 214);
    drawStatsLine([
      'Reached ' + Math.floor(runStats.distance) + ' m of 1,500 m',
      'Corn ' + runStats.corn,
      'SCORE ' + Math.floor(runStats.score)
    ], 268);
    restartRect = drawEndButton('↻  TRY AGAIN  (R)', W / 2, 336);
  }

  function drawPausedVeil() {
    ctx.fillStyle = 'rgba(30, 12, 4, 0.45)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff3cf';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', W / 2, 380);
    ctx.font = '20px Georgia, serif';
    ctx.fillText('Press P to keep running', W / 2, 420);
  }

  function draw() {
    if (state === 'title') drawTitleScreen();
    else if (state === 'victory') drawVictoryScreen();
    else if (state === 'caught') drawCaughtScreen();
    else {
      drawPlayingScene();
      if (state === 'countdown') drawCountdownOverlay();
      if (paused) drawPausedVeil();
    }
  }

  /* ---------------- input ---------------- */

  var paused = false;

  function pressJump() {
    if (turkey.airborne || state !== 'playing') return;
    turkey.vy = -1035;
    turkey.airborne = true;
    turkey.jumpHeld = true;
    turkey.ducking = false;
    AU.playJumpBlip();
  }

  function startFromGesture() {
    AU.unlock();
    if (state === 'title') startCountdown();
    else if (state === 'victory' || state === 'caught') startCountdown();
    else if (state === 'playing') pressJump();
  }

  document.addEventListener('keydown', function (ev) {
    if (ev.repeat) {
      if (ev.code === 'Space') ev.preventDefault();
      return;
    }
    switch (ev.code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        ev.preventDefault();
        startFromGesture();
        break;
      case 'ArrowDown':
      case 'KeyS':
        if (state === 'playing' && !turkey.airborne) {
          if (!turkey.ducking) AU.playDuckSwish();
          turkey.ducking = true;
        }
        break;
      case 'KeyR':
        if (state === 'victory' || state === 'caught' || state === 'playing') startCountdown();
        break;
      case 'KeyP':
        if (state === 'playing') paused = !paused;
        break;
      case 'KeyM':
        AU.toggleMute();
        break;
      case 'Enter':
        startFromGesture();
        break;
    }
  });

  document.addEventListener('keyup', function (ev) {
    if (ev.code === 'ArrowDown' || ev.code === 'KeyS') turkey.ducking = false;
    if ((ev.code === 'Space' || ev.code === 'ArrowUp' || ev.code === 'KeyW') && turkey) {
      turkey.jumpHeld = false;
      if (turkey.airborne && turkey.vy < -360) turkey.vy = -360;
    }
  });

  canvas.addEventListener('pointerdown', function () {
    startFromGesture();
  });

  /* ---------------- staged poses for the entry screenshots ---------------- */

  function poseShotScene(name) {
    resetRun();
    if (name === 'title') {
      state = 'title';
      return;
    }
    if (name === 'jump') {
      state = 'playing';
      runStats.distance = 642;
      runStats.scrollPx = 642 * PX_PER_METER;
      runStats.stageIndex = 1;
      runStats.score = 812;
      runStats.corn = 14;
      runStats.nearMisses = 9;
      runStats.elapsed = 64;
      turkey.feathers = 2;
      turkey.airborne = true;
      turkey.feetY = GROUND_Y - 158;
      turkey.flapPhase = 0.7;
      turkey.runPhase = 2.1;
      farmer.gapPx = 208;
      farmer.reach = 0.95;
      farmer.runPhase = 1.4;
      obstacles = [
        { kind: 'oven', x: 478, passed: false, counted: false },
        { kind: 'fence', x: 992, passed: false, counted: false },
        { kind: 'knife', x: 1136, y: GROUND_Y - 96, passed: false, counted: false }
      ];
      corns = [
        { x: 636, y: GROUND_Y - 196, taken: false },
        { x: 694, y: GROUND_Y - 224, taken: false },
        { x: 752, y: GROUND_Y - 196, taken: false },
        { x: 236, y: GROUND_Y - 42, taken: false }
      ];
      PA.spawnCornSparkle(particles, 694, GROUND_Y - 224);
      addFloater(694, GROUND_Y - 262, '+25', '#ffe89a');
      return;
    }
    if (name === 'gate') {
      state = 'playing';
      runStats.distance = 1486;
      runStats.scrollPx = 1486 * PX_PER_METER;
      runStats.stageIndex = 2;
      runStats.score = 2215;
      runStats.corn = 26;
      runStats.nearMisses = 31;
      runStats.elapsed = 137;
      turkey.runPhase = 1.3;
      farmer.gapPx = 238;
      farmer.reach = 0.8;
      farmer.runPhase = 0.7;
      obstacles = [{ kind: 'hayBale', x: 128, passed: true, counted: true }];
      corns = [
        { x: 600, y: GROUND_Y - 42, taken: false },
        { x: 654, y: GROUND_Y - 42, taken: false }
      ];
      bannerText = 'THE FOREST GATE!';
      bannerUntil = 1e9;
      return;
    }
    if (name === 'victory') {
      state = 'victory';
      runStats.distance = 1500;
      runStats.scrollPx = 1500 * PX_PER_METER;
      runStats.stageIndex = 2;
      runStats.score = 2840;
      runStats.corn = 26;
      runStats.nearMisses = 31;
      runStats.elapsed = 161;
      runStats.finished = true;
      PA.spawnConfettiStorm(particles, W);
      for (var i = 0; i < particles.items.length; i++) {
        var p = particles.items[i];
        p.y = Math.random() * 560 - 30;
        p.age = Math.random() * p.life * 0.55;
      }
      return;
    }
    if (name === 'caught') {
      state = 'caught';
      runStats.distance = 1187;
      runStats.scrollPx = 1187 * PX_PER_METER;
      runStats.stageIndex = 2;
      runStats.score = 1960;
      runStats.corn = 19;
      runStats.nearMisses = 22;
      runStats.elapsed = 118;
      runStats.finished = true;
      return;
    }
    state = 'title';
  }

  /* ---------------- main loop ---------------- */

  function frameLoop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    var dt = Math.min(0.033, (timestamp - lastTimestamp) / 1000);
    lastTimestamp = timestamp;
    timeSec += dt;

    if (!shotMode) {
      if (state === 'countdown') {
        turkey.runPhase += dt * 9.5;
        farmer.runPhase += dt * 9.5;
        if (timeSec >= countdownEndsAt) beginPlaying();
      } else if (state === 'playing' && !paused) {
        updatePlaying(dt);
      } else if (state === 'victory') {
        PA.updateParticles(particles, dt);
        if (Math.random() < dt * 1.4 && timeSec - endScreenAt < 2.4) PA.spawnConfettiStorm(particles, W);
      } else if (state === 'caught' || state === 'title') {
        PA.updateParticles(particles, dt);
      }
      /* age out floaters */
      for (var i = floaters.length - 1; i >= 0; i--) {
        if (timeSec - floaters[i].born > floaters[i].life) floaters.splice(i, 1);
      }
      if (state === 'playing') PA.updateParticles(particles, dt);
    }

    draw();
    window.requestAnimationFrame(frameLoop);
  }

  resetRun();
  if (shotMode) poseShotScene(shotMode);
  window.requestAnimationFrame(frameLoop);
})();

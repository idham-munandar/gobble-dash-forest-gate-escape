/* Gobble Dash — particles.js
 * Little bursts of life: dust at the turkey's heels, feathers when it
 * stumbles, sparkles when corn is grabbed, splashes in the puddles and
 * a confetti storm for the victory screen.
 */
'use strict';

var GobbleDash = window.GobbleDash || (window.GobbleDash = {});

GobbleDash.particles = (function buildParticleSystem() {
  var MAX_PARTICLES = 420;
  var CONFETTI_COLORS = ['#d94f30', '#f2c14e', '#3f8147', '#7fa6b8', '#f6b95c', '#fff3cf'];

  function createParticlePool() {
    return { items: [] };
  }

  function push(pool, p) {
    if (pool.items.length >= MAX_PARTICLES) pool.items.shift();
    pool.items.push(p);
  }

  function spawnDustPuff(pool, x, y, strength) {
    for (var i = 0; i < 3; i++) {
      push(pool, {
        kind: 'dust', x: x + (Math.random() - 0.5) * 14, y: y - Math.random() * 5,
        vx: -30 - Math.random() * 50 * strength, vy: -12 - Math.random() * 22,
        life: 0.45 + Math.random() * 0.3, age: 0, size: 4 + Math.random() * 6, spin: 0
      });
    }
  }

  function spawnFeatherBurst(pool, x, y) {
    for (var i = 0; i < 9; i++) {
      push(pool, {
        kind: 'feather', x: x, y: y,
        vx: (Math.random() - 0.5) * 260, vy: -60 - Math.random() * 170,
        life: 0.9 + Math.random() * 0.5, age: 0, size: 6 + Math.random() * 6,
        spin: Math.random() * Math.PI * 2, spinRate: (Math.random() - 0.5) * 9
      });
    }
  }

  function spawnCornSparkle(pool, x, y) {
    for (var i = 0; i < 10; i++) {
      var angle = (i / 10) * Math.PI * 2;
      push(pool, {
        kind: 'sparkle', x: x, y: y,
        vx: Math.cos(angle) * (40 + Math.random() * 60), vy: Math.sin(angle) * (40 + Math.random() * 60) - 24,
        life: 0.42, age: 0, size: 2.6 + Math.random() * 2.6, spin: angle
      });
    }
  }

  function spawnPuddleSplash(pool, x, y) {
    for (var i = 0; i < 8; i++) {
      push(pool, {
        kind: 'splash', x: x + (Math.random() - 0.5) * 30, y: y,
        vx: (Math.random() - 0.5) * 90, vy: -70 - Math.random() * 90,
        life: 0.4 + Math.random() * 0.2, age: 0, size: 2.4 + Math.random() * 2.4, spin: 0
      });
    }
  }

  function spawnConfettiStorm(pool, width) {
    for (var i = 0; i < 110; i++) {
      push(pool, {
        kind: 'confetti', x: Math.random() * width, y: -20 - Math.random() * 320,
        vx: (Math.random() - 0.5) * 30, vy: 55 + Math.random() * 85,
        life: 3.6 + Math.random() * 1.6, age: 0, size: 5 + Math.random() * 6,
        spin: Math.random() * Math.PI, spinRate: (Math.random() - 0.5) * 7,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length]
      });
    }
  }

  function updateParticles(pool, dt) {
    var items = pool.items;
    for (var i = items.length - 1; i >= 0; i--) {
      var p = items[i];
      p.age += dt;
      if (p.age >= p.life) {
        items.splice(i, 1);
        continue;
      }
      if (p.kind === 'feather') p.vy += 300 * dt;
      if (p.kind === 'splash') p.vy += 620 * dt;
      if (p.kind === 'sparkle') { p.vx *= 0.92; p.vy *= 0.92; }
      if (p.kind === 'confetti') p.vx += Math.sin((p.age + p.spin) * 3.4) * 22 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.spin += (p.spinRate || 0) * dt;
    }
  }

  function drawParticles(ctx, pool) {
    var items = pool.items;
    for (var i = 0; i < items.length; i++) {
      var p = items[i];
      var fade = 1 - p.age / p.life;
      if (p.kind === 'dust') {
        ctx.fillStyle = 'rgba(214, 178, 128, ' + (0.5 * fade) + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1.6 - fade * 0.6), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'feather') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.spin);
        ctx.fillStyle = 'rgba(232, 182, 76, ' + fade + ')';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.55, p.size, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(217, 79, 48, ' + fade + ')';
        ctx.beginPath();
        ctx.arc(0, -p.size * 0.8, p.size * 0.34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === 'sparkle') {
        ctx.fillStyle = 'rgba(255, 222, 110, ' + fade + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * fade + 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'splash') {
        ctx.fillStyle = 'rgba(150, 190, 225, ' + (0.85 * fade) + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'confetti') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.spin);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.min(1, fade * 1.6);
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
        ctx.globalAlpha = 1;
      }
    }
  }

  return {
    createParticlePool: createParticlePool,
    spawnDustPuff: spawnDustPuff,
    spawnFeatherBurst: spawnFeatherBurst,
    spawnCornSparkle: spawnCornSparkle,
    spawnPuddleSplash: spawnPuddleSplash,
    spawnConfettiStorm: spawnConfettiStorm,
    updateParticles: updateParticles,
    drawParticles: drawParticles
  };
})();

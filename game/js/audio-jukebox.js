/* Gobble Dash — audio-jukebox.js
 * Every sound is synthesized with WebAudio: a plucky barnyard loop for music
 * and short blips for jumps, corn, stumbles and the end-of-run jingles.
 * No audio files are loaded, so the game plays fully offline.
 */
'use strict';

var GobbleDash = window.GobbleDash || (window.GobbleDash = {});

GobbleDash.audio = (function buildAudioJukebox() {
  var context = null;
  var masterGain = null;
  var musicTimer = null;
  var musicStep = 0;
  var muted = false;

  function ensureContext() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return true;
    }
    var AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return false;
    context = new AudioCtor();
    masterGain = context.createGain();
    masterGain.gain.value = muted ? 0 : 0.5;
    masterGain.connect(context.destination);
    return true;
  }

  function tone(freq, startOffset, duration, type, volume, slideTo) {
    if (!ensureContext()) return;
    var t0 = context.currentTime + startOffset;
    var osc = context.createOscillator();
    var gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  function noiseBurst(startOffset, duration, volume, filterFreq) {
    if (!ensureContext()) return;
    var t0 = context.currentTime + startOffset;
    var length = Math.max(1, Math.floor(context.sampleRate * duration));
    var buffer = context.createBuffer(1, length, context.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    var source = context.createBufferSource();
    source.buffer = buffer;
    var filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    var gain = context.createGain();
    gain.gain.value = volume;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    source.start(t0);
  }

  /* A bouncy two-bar loop: bass on the beats, a pentatonic melody on top. */
  var BASS_LINE = [110, 0, 110, 0, 131.85, 0, 110, 0, 98, 0, 98, 0, 146.83, 0, 164.81, 0];
  var MELODY_LINE = [440, 0, 523.25, 659.25, 0, 587.33, 523.25, 0, 440, 0, 392, 440, 523.25, 0, 0, 0];

  function scheduleMusicStep() {
    if (!context) return;
    var step = musicStep % 16;
    var bass = BASS_LINE[step];
    var melody = MELODY_LINE[step];
    if (bass) tone(bass, 0, 0.16, 'triangle', 0.16);
    if (melody) tone(melody, 0, 0.14, 'square', 0.045);
    if (step % 4 === 2) noiseBurst(0, 0.03, 0.03, 6000);
    musicStep++;
  }

  function startMusic() {
    if (!ensureContext() || musicTimer !== null) return;
    musicStep = 0;
    scheduleMusicStep();
    musicTimer = window.setInterval(scheduleMusicStep, 150);
  }

  function stopMusic() {
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function playJumpBlip() { tone(280, 0, 0.16, 'square', 0.08, 640); }
  function playDuckSwish() { noiseBurst(0, 0.09, 0.06, 1200); }
  function playCornDing() { tone(880, 0, 0.09, 'sine', 0.12); tone(1318, 0.05, 0.12, 'sine', 0.1); }
  function playBoostWhoosh() { noiseBurst(0, 0.22, 0.1, 900); tone(196, 0, 0.22, 'sawtooth', 0.04, 392); }
  function playStumbleThud() { noiseBurst(0, 0.14, 0.16, 500); tone(90, 0, 0.18, 'sine', 0.18, 55); }
  function playSplash() { noiseBurst(0, 0.2, 0.1, 800); tone(300, 0, 0.15, 'sine', 0.05, 120); }
  function playFarmerAlarm() { tone(740, 0, 0.1, 'square', 0.07); tone(740, 0.14, 0.1, 'square', 0.07); }
  function playStageFanfare() {
    var notes = [523.25, 659.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i++) tone(notes[i], i * 0.09, 0.16, 'triangle', 0.12);
  }
  function playVictoryJingle() {
    var notes = [392, 523.25, 659.25, 783.99, 659.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i++) tone(notes[i], i * 0.11, 0.2, 'triangle', 0.13);
    noiseBurst(0.2, 0.3, 0.05, 7000);
  }
  function playCaughtSting() {
    var notes = [392, 370, 349, 311];
    for (var i = 0; i < notes.length; i++) tone(notes[i], i * 0.16, 0.22, 'sawtooth', 0.06);
  }
  function playGobble() {
    for (var i = 0; i < 5; i++) tone(300 + Math.random() * 120, i * 0.06, 0.06, 'square', 0.06, 180);
  }

  function toggleMute() {
    muted = !muted;
    if (masterGain && context) masterGain.gain.setValueAtTime(muted ? 0 : 0.5, context.currentTime);
    return muted;
  }

  return {
    unlock: ensureContext,
    startMusic: startMusic,
    stopMusic: stopMusic,
    playJumpBlip: playJumpBlip,
    playDuckSwish: playDuckSwish,
    playCornDing: playCornDing,
    playBoostWhoosh: playBoostWhoosh,
    playStumbleThud: playStumbleThud,
    playSplash: playSplash,
    playFarmerAlarm: playFarmerAlarm,
    playStageFanfare: playStageFanfare,
    playVictoryJingle: playVictoryJingle,
    playCaughtSting: playCaughtSting,
    playGobble: playGobble,
    toggleMute: toggleMute,
    isMuted: function () { return muted; }
  };
})();

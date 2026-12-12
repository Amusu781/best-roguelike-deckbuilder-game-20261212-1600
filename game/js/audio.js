// audio.js — tiny WebAudio synth; no audio files. M toggles mute.
(function () {
  let ctx = null;
  TL.muted = false;
  function ac() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, gain, slide) {
    if (TL.muted) return;
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), c.currentTime + dur);
    g.gain.setValueAtTime(gain || 0.08, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur);
  }
  TL.sfx = function (name) {
    if (name === 'play') tone(520, 0.12, 'triangle', 0.07, 240);
    else if (name === 'hit') { tone(160, 0.16, 'square', 0.06, -90); tone(90, 0.2, 'sine', 0.1, -40); }
    else if (name === 'block') tone(300, 0.14, 'sine', 0.08, -80);
    else if (name === 'hurt') tone(220, 0.22, 'sawtooth', 0.05, -140);
    else if (name === 'coin') { tone(880, 0.1, 'sine', 0.06); setTimeout(() => tone(1320, 0.14, 'sine', 0.06), 70); }
    else if (name === 'tide') tone(240, 0.35, 'sine', 0.05, 320);
    else if (name === 'win') [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.08), i * 130));
    else if (name === 'lose') [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.08), i * 160));
    else if (name === 'click') tone(700, 0.06, 'triangle', 0.04);
  };
})();

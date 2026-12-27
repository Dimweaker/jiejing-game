// A strike excites a few decaying, inharmonic modes. Filtered noise supplies friction.
(() => {
  'use strict';
  let ctx, bus, noise, muted = false, lastStep = -Infinity;

  function prepare() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    if (!ctx || ctx.state === 'closed') {
      ctx = new Audio();
      const n = Math.ceil(ctx.sampleRate * 0.7);
      noise = ctx.createBuffer(1, n, ctx.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < n; i++) samples[i] = Math.random() * 2 - 1;
      lastStep = -Infinity;
      bus = null;
    }
    if (!bus) {
      bus = ctx.createGain();
      bus.gain.value = 0.46;
      bus.connect(ctx.destination);
    }
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
      ctx.resume().catch(() => {});
    }
    return true;
  }

  function play(name) {
    if (muted) return;
    try {
      if (!prepare()) return;
      const now = ctx.currentTime;
      if (name === 'step') {
        if (now - lastStep < 0.048) return;
        lastStep = now;
      }
      function hit(src, node, delay, attack, decay, level) {
        const t = now + delay, g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(level, t + attack);
        g.gain.exponentialRampToValueAtTime(0.00006, t + attack + decay);
        node.connect(g);
        g.connect(bus);
        src.start(t);
        src.stop(t + attack + decay + 0.005);
      }
      function mode(hz, level, decay, end = hz, attack = 0.003) {
        const o = ctx.createOscillator();
        o.frequency.setValueAtTime(hz, now);
        if (end !== hz) o.frequency.exponentialRampToValueAtTime(end, now + decay * 0.3);
        hit(o, o, 0, attack, decay, level);
      }
      function rub(hz, end, level, delay, attack, decay) {
        const s = ctx.createBufferSource(), b = ctx.createBiquadFilter();
        s.buffer = noise;
        b.type = 'bandpass';
        b.Q.value = 0.8;
        b.frequency.setValueAtTime(hz, now + delay);
        b.frequency.exponentialRampToValueAtTime(end, now + delay + attack + decay * 0.4);
        s.connect(b);
        hit(s, b, delay, attack, decay, level);
      }
      switch (name) {
        case 'step': {
          const r = 0.97 + Math.random() * 0.06;
          mode(315*r, 0.17, 0.114);
          mode(812*r, 0.048, 0.062);
          mode(498*r, 0.087, 0.19, 745*r, 0.009);
          rub(1590, 865, 0.12, 0, 0.001, 0.055);
          break;
        }
        case 'undo':
          mode(464, 0.12, 0.175, 282);
          rub(1180, 570, 0.13, 0, 0.014, 0.12);
          break;
        case 'reset':
          rub(1630, 480, 0.2, 0, 0.004, 0.21);
          mode(199, 0.19, 0.22, 152);
          mode(505, 0.075, 0.105);
          break;
        case 'hint':
          mode(735, 0.105, 0.56, 745, 0.007);
          mode(1712, 0.025, 0.24);
          rub(2300, 1190, 0.055, 0, 0.003, 0.09);
          break;
        case 'win':
          // One struck stone with a gentle beat between its two strongest modes.
          mode(449, 0.142, 2.8, 449, 0.012);
          mode(450.6, 0.057, 2.15, 450.6, 0.018);
          mode(1187, 0.045, 1.52, 1187, 0.007);
          mode(2116, 0.015, 0.64);
          mode(232, 0.09, 0.35);
          rub(1370, 760, 0.095, 0, 0.006, 0.24);
          break;
        case 'open':
          rub(480, 1940, 0.132, 0, 0.047, 0.29);
          rub(920, 510, 0.09, 0.076, 0.033, 0.23);
          break;
        case 'close':
          rub(1810, 460, 0.129, 0, 0.015, 0.205);
          mode(249, 0.065, 0.096);
          break;
        case 'level':
          rub(400, 1470, 0.12, 0, 0.092, 0.365);
          rub(1610, 380, 0.112, 0.116, 0.061, 0.395);
          break;
      }
    } catch (_) { /* A browser may disallow sound. Play remains available. */ }
  }

  function mute(value) {
    muted = !!value;
    if (muted && bus) {
      const old = bus;
      bus = null;
      old.gain.setTargetAtTime(0, ctx.currentTime, 0.004);
      setTimeout(() => old.disconnect(), 50);
    }
  }
  window.SFX = { play, mute };
})();

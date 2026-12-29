// Web Audio API Retro Arcade Synthesizer for high-energy interactive feedback
const MUTE_STORAGE_KEY = 'portfolio_sfx_muted';

const readInitialMuteState = () => {
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
};

let isMuted = typeof window !== 'undefined' ? readInitialMuteState() : false;

// Lazily initialized shared AudioContext — avoid creating one per sound call
let _audioCtx = null;
const getCtx = () => {
  if (!_audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    _audioCtx = new AudioContextClass();
  }
  if (_audioCtx.state === 'suspended') {
    _audioCtx.resume().catch(() => {});
  }
  return _audioCtx;
};

export const toggleMute = () => {
  isMuted = !isMuted;
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, String(isMuted));
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return isMuted;
};

export const getMuteState = () => {
  return isMuted;
};

export const playSound = (type) => {
  if (isMuted) return;

  try {
    const ctx = getCtx();
    if (!ctx) return;

    const now = ctx.currentTime;

    if (type === 'hover') {
      // Soft high-frequency retro beep
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(1000, now + 0.08);

      gain.gain.setValueAtTime(0.02, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'click') {
      // Retro laser beam shoot sound
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(500, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.2);

      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === 'collapse') {
      // Rumble explosion sound for gravity collapse
      const osc = ctx.createOscillator();
      const noiseGain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(100, now);
      osc.frequency.linearRampToValueAtTime(30, now + 0.6);

      noiseGain.gain.setValueAtTime(0.12, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      osc.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.6);

      // Second high-pitch glitch layer on top
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(300, now);
      osc2.frequency.setValueAtTime(50, now + 0.1);
      osc2.frequency.setValueAtTime(800, now + 0.2);
      osc2.frequency.setValueAtTime(100, now + 0.3);

      gain2.gain.setValueAtTime(0.03, now);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc2.connect(gain2);
      gain2.connect(ctx.destination);

      osc2.start(now);
      osc2.stop(now + 0.4);
    } else if (type === 'restore') {
      // Super power-up ascending chime
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(700, now + 0.4);

      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.4);

      // Harmony note using the same shared context
      const osc3 = ctx.createOscillator();
      const gain3 = ctx.createGain();
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(350, now + 0.08);
      osc3.frequency.exponentialRampToValueAtTime(1050, now + 0.38);

      gain3.gain.setValueAtTime(0, now);
      gain3.gain.setValueAtTime(0.04, now + 0.08);
      gain3.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

      osc3.connect(gain3);
      gain3.connect(ctx.destination);

      osc3.start(now + 0.08);
      osc3.stop(now + 0.4);
    } else if (type === 'domain') {
      // Deep sub-bass sweep + rising pitch distortion + resonant metal ring
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(65, now);
      osc.frequency.linearRampToValueAtTime(25, now + 0.5);
      osc.frequency.exponentialRampToValueAtTime(320, now + 1.2);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.2);

      // Resonant high-freq bell ring
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880, now + 0.35);
      osc2.frequency.exponentialRampToValueAtTime(110, now + 1.2);

      gain2.gain.setValueAtTime(0, now);
      gain2.gain.setValueAtTime(0.07, now + 0.35);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.35);
      osc2.stop(now + 1.2);
    }
  } catch (e) {
    console.warn('Web Audio API is not permitted or supported in this browser state:', e);
  }
};

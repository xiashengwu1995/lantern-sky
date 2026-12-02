// All sounds are made here with an oscillator — no audio files, no network.
// The context starts on the first gesture, so the title screen stays silent
// until the player chooses to play.

export function createAudio() {
  let context = null;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }

  function tone(freq, seconds, type, volume, slideTo) {
    const ctx = ensure();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + seconds);
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + seconds);
    } catch {
      // Sound is garnish: a failure here never stops the game.
    }
  }

  return {
    unlock() {
      ensure();
    },
    collect(golden) {
      tone(golden ? 880 : 660, 0.12, 'sine', 0.12, golden ? 1320 : 990);
    },
    hit() {
      tone(160, 0.3, 'sawtooth', 0.16, 60);
    },
    wave() {
      tone(523, 0.12, 'triangle', 0.1);
      window.setTimeout(() => tone(784, 0.16, 'triangle', 0.1), 110);
    },
    over() {
      tone(392, 0.25, 'triangle', 0.12, 262);
      window.setTimeout(() => tone(262, 0.4, 'triangle', 0.12, 175), 220);
    },
  };
}

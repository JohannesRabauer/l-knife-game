// Alle Sounds werden synthetisch per Web Audio API erzeugt - keine externen
// Audiodateien nötig.
export default class SoundSystem {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicStarted = false;
    this.musicVolume = 0.05;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.musicGain) {
      this.musicGain.gain.value = muted ? 0 : this.musicVolume;
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  playTone({ freq = 440, duration = 0.15, type = 'sine', volume = 0.2, freqEnd = null, delay = 0 }) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    const startTime = ctx.currentTime + delay;
    osc.frequency.setValueAtTime(freq, startTime);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), startTime + duration);
    }
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  playAttack() {
    this.playTone({ freq: 520, freqEnd: 300, duration: 0.12, type: 'triangle', volume: 0.18 });
  }

  playHit() {
    this.playTone({ freq: 180, freqEnd: 90, duration: 0.15, type: 'sawtooth', volume: 0.2 });
  }

  playPlayerHurt() {
    this.playTone({ freq: 260, freqEnd: 140, duration: 0.2, type: 'square', volume: 0.22 });
  }

  playPickup() {
    this.playTone({ freq: 500, freqEnd: 900, duration: 0.18, type: 'sine', volume: 0.2 });
    this.playTone({ freq: 700, freqEnd: 1100, duration: 0.18, type: 'sine', volume: 0.15, delay: 0.06 });
  }

  playSleep() {
    this.playTone({ freq: 400, freqEnd: 180, duration: 0.6, type: 'sine', volume: 0.15 });
  }

  playDawn() {
    this.playTone({ freq: 500, freqEnd: 720, duration: 0.35, type: 'sine', volume: 0.2 });
    this.playTone({ freq: 650, freqEnd: 880, duration: 0.4, type: 'sine', volume: 0.15, delay: 0.12 });
  }

  playMonsterDeath() {
    this.playTone({ freq: 300, freqEnd: 700, duration: 0.2, type: 'sine', volume: 0.18 });
  }

  startMusic() {
    if (this.musicStarted) return;
    this.musicStarted = true;
    const ctx = this.ensureContext();
    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = this.muted ? 0 : this.musicVolume;
    this.musicGain.connect(ctx.destination);

    const notes = [261.6, 329.6, 392.0, 329.6, 293.7, 349.2, 392.0, 440.0];
    let i = 0;
    this.musicTimer = setInterval(() => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = notes[i % notes.length];
      g.gain.setValueAtTime(0.001, ctx.currentTime);
      g.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.4);
      g.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 1.6);
      osc.connect(g);
      g.connect(this.musicGain);
      osc.start();
      osc.stop(ctx.currentTime + 1.7);
      i++;
    }, 1500);
  }

  stopMusic() {
    if (this.musicTimer) clearInterval(this.musicTimer);
    this.musicStarted = false;
  }
}

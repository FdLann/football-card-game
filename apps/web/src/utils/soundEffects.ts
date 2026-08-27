/**
 * Web Audio API Sound Effects Synthesizer & Stadium Audio Utility
 * Zero-dependency, lightweight, high-performance audio engine for sports & gacha effects.
 */

class SoundEffectsEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private stadiumGainNode: GainNode | null = null;
  private stadiumSource: AudioBufferSourceNode | null = null;

  constructor() {
    // Load mute preference from localStorage if available
    const saved = localStorage.getItem('game_sfx_muted');
    if (saved !== null) {
      this.isMuted = saved === 'true';
    }
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxClass) {
        this.ctx = new AudioCtxClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public setIsMuted(muted: boolean): boolean {
    this.isMuted = muted;
    localStorage.setItem('game_sfx_muted', String(muted));
    if (muted) {
      this.stopStadiumAmbient();
    }
    return this.isMuted;
  }

  public toggleMute(): boolean {
    return this.setIsMuted(!this.isMuted);
  }

  /**
   * 🔊 Referee Whistle SFX
   * High-pitch dual-tone whistle with pulse oscillation
   */
  public playWhistle(longBlow: boolean = false) {
    if (this.isMuted) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = longBlow ? 1.2 : 0.45;

    // Oscillators for dual-frequency whistle tone
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(2400, now);
    osc2.frequency.setValueAtTime(2800, now);

    // Pulse modulation for trill effect
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(30, now); // 30Hz trill
    lfoGain.gain.setValueAtTime(150, now);
    lfo.connect(osc1.frequency);
    lfo.start(now);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.3, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration);
    osc2.stop(now + duration);
    lfo.stop(now + duration);
  }

  /**
   * ⚽ Goal Explosion & Crowd Cheer SFX
   * Filtered noise burst simulating stadium crowd cheering
   */
  public playGoalCheer() {
    if (this.isMuted) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 2.5;

    // Create 2.5s noise buffer
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    // Bandpass filter for crowd roar acoustics
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(600, now);
    filter.Q.setValueAtTime(1.5, now);
    filter.frequency.exponentialRampToValueAtTime(1200, now + 0.8);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.4, now + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + duration);
  }

  /**
   * 🎴 Gacha Pack Opening & Legendary Card Reveal Fanfare SFX
   * Arpeggiated sparkle notes (C5, E5, G5, C6) + shimmer
   */
  public playPackReveal() {
    if (this.isMuted) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0.01, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.25, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.6);
    });
  }

  /**
   * 🖱️ Crisp UI Button Click SFX
   */
  public playClick() {
    if (this.isMuted) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.04);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.04);
  }

  /**
   * 🏟️ Stadium Ambient Crowd Hum
   * Continuous background atmosphere during match playback
   */
  public startStadiumAmbient() {
    if (this.isMuted) return;
    const ctx = this.getAudioContext();
    if (!ctx || this.stadiumSource) return;

    const duration = 5;
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    this.stadiumSource = ctx.createBufferSource();
    this.stadiumSource.buffer = buffer;
    this.stadiumSource.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, ctx.currentTime);

    this.stadiumGainNode = ctx.createGain();
    this.stadiumGainNode.gain.setValueAtTime(0.001, ctx.currentTime);
    this.stadiumGainNode.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 1);

    this.stadiumSource.connect(filter);
    filter.connect(this.stadiumGainNode);
    this.stadiumGainNode.connect(ctx.destination);

    this.stadiumSource.start();
  }

  public stopStadiumAmbient() {
    if (this.stadiumGainNode && this.ctx) {
      try {
        this.stadiumGainNode.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);
      } catch (e) {}
    }
    setTimeout(() => {
      if (this.stadiumSource) {
        try {
          this.stadiumSource.stop();
          this.stadiumSource.disconnect();
        } catch (e) {}
        this.stadiumSource = null;
        this.stadiumGainNode = null;
      }
    }, 500);
  }
}

export const soundFx = new SoundEffectsEngine();

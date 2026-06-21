export class AudioManager {
  private ctx: AudioContext | null = null;
  private isEnabled = false;

  public init() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
      this.isEnabled = true;
    }
    
    // Resume context if suspended (browser auto-play policy)
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public playStartSound() {
    if (!this.isEnabled || !this.ctx) return;
    this.playTone(440, 'sine', 0.1, 0.5); // A4
    setTimeout(() => this.playTone(880, 'sine', 0.1, 0.8), 100); // A5
  }

  public playPointSound() {
    if (!this.isEnabled || !this.ctx) return;
    this.playTone(880, 'sine', 0.05, 0.2);
    setTimeout(() => this.playTone(1760, 'sine', 0.05, 0.3), 50);
  }

  public playCrashSound() {
    if (!this.isEnabled || !this.ctx) return;
    // Noise burst for crash
    this.playTone(150, 'sawtooth', 0.3, 0.5, 50);
  }

  private playTone(freq: number, type: OscillatorType, duration: number, vol: number, targetFreq?: number) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    if (targetFreq) {
      osc.frequency.exponentialRampToValueAtTime(targetFreq, this.ctx.currentTime + duration);
    }

    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }
}

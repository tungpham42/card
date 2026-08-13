class SoundManager {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext {
    if (!this.ctx) {
      this.ctx = new (
        window.AudioContext || (window as any).webkitAudioContext
      )();
    }
    return this.ctx;
  }

  private playTone(
    frequency: number,
    duration: number,
    type: OscillatorType = "sine",
    volume = 0.2,
  ) {
    try {
      const ctx = this.getContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
      gainNode.gain.setValueAtTime(volume, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + duration,
      );
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      oscillator.start();
      oscillator.stop(ctx.currentTime + duration);
    } catch (e) {
      console.error("Audio error:", e);
    }
  }

  playCardMove() {
    this.playTone(600, 0.1, "sine", 0.2);
  }

  playDeal() {
    this.playTone(800, 0.05, "triangle", 0.15);
  }

  playWin() {
    this.playTone(523, 0.2);
    setTimeout(() => this.playTone(659, 0.2), 100);
    setTimeout(() => this.playTone(784, 0.3), 200);
  }
}

export const soundManager = new SoundManager();

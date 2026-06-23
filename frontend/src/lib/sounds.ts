"use client";

class SoundSynthesizer {
  private ctx: AudioContext | null = null;
  public isMuted = false;

  private init() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  private playTone(freq: number, type: OscillatorType, duration: number, vol = 0.1) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playHoverTick() {
    this.playTone(800, "sine", 0.05, 0.02);
  }

  playCardSelect() {
    this.playTone(400, "sine", 0.1, 0.05);
    setTimeout(() => this.playTone(600, "sine", 0.1, 0.05), 50);
  }

  playOkay() {
    this.playTone(523.25, "sine", 0.1, 0.1); // C5
    setTimeout(() => this.playTone(659.25, "sine", 0.1, 0.1), 100); // E5
    setTimeout(() => this.playTone(783.99, "sine", 0.3, 0.1), 200); // G5
  }

  playOops() {
    this.playTone(300, "sawtooth", 0.2, 0.1);
    setTimeout(() => this.playTone(250, "sawtooth", 0.3, 0.1), 150);
  }

  playVictory() {
    this.playTone(440, "square", 0.1, 0.1); // A4
    setTimeout(() => this.playTone(554.37, "square", 0.1, 0.1), 150); // C#5
    setTimeout(() => this.playTone(659.25, "square", 0.4, 0.1), 300); // E5
  }
  private bgmInterval: NodeJS.Timeout | null = null;
  private bgmStep = 0;
  public isBgmPlaying = false;

  toggleBGM() {
    if (this.isBgmPlaying) {
      if (this.bgmInterval) clearInterval(this.bgmInterval);
      this.isBgmPlaying = false;
    } else {
      this.isBgmPlaying = true;
      const notes = [261.63, 293.66, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66]; // C4 D4 E4 G4 A4
      this.bgmInterval = setInterval(() => {
        if (!this.isMuted) {
          this.playTone(notes[this.bgmStep % notes.length], "sine", 0.3, 0.03); // Soft melody
          if (this.bgmStep % 4 === 0) {
            this.playTone(notes[0] / 2, "triangle", 0.6, 0.02); // Bass note
          }
          this.bgmStep++;
        }
      }, 500); // 120 BPM
    }
  }
}
// Singleton instance
export const sounds = new SoundSynthesizer();

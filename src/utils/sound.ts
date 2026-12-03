/**
 * Gentle synthesized Web Audio effects (chimes, soft pops, sparkles).
 * Respects mute toggle and never auto-plays anything without user gesture.
 */

class SoundEngine {
  private ctx: AudioContext | null = null
  private muted = false

  setMuted(muted: boolean) {
    this.muted = muted
  }

  isMuted(): boolean {
    return this.muted
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    if (!this.ctx) {
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    return this.ctx
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.06, delay = 0) {
    const ctx = this.getContext()
    if (!ctx) return

    const start = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(freq, start)

    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(start)
    osc.stop(start + duration + 0.02)
  }

  playSoftTap() {
    this.playTone(587.33, 0.12, 'sine', 0.04)
  }

  playHeartPop() {
    this.playTone(659.25, 0.14, 'triangle', 0.05)
    this.playTone(880, 0.18, 'sine', 0.04, 0.05)
  }

  playLockedBump() {
    this.playTone(311.13, 0.12, 'sine', 0.04)
    this.playTone(261.63, 0.16, 'sine', 0.04, 0.09)
  }

  playOpenGift() {
    this.playTone(523.25, 0.22, 'sine', 0.05, 0)
    this.playTone(659.25, 0.25, 'sine', 0.05, 0.08)
    this.playTone(783.99, 0.32, 'sine', 0.05, 0.16)
  }

  playWinSparkle() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51]
    notes.forEach((n, i) => {
      this.playTone(n, 0.38, 'sine', 0.05, i * 0.08)
    })
  }
}

export const soundEngine = new SoundEngine()

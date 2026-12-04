/**
 * Optional cozy crackling fireplace ambient audio synthesized via Web Audio API.
 * Strictly user-initiated (never auto-plays) and completely independent from music playback.
 */
class FireplaceAudioController {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private rumbleSource: AudioBufferSourceNode | null = null
  private crackleTimer: number | null = null
  private active = false
  private volume = 0.35

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    if (!this.ctx) {
      this.ctx = new AudioCtx()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = 0.0001
      this.masterGain.connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    return this.ctx
  }

  private scheduleCrackle = () => {
    if (!this.active || !this.ctx || !this.masterGain) return

    const ctx = this.ctx
    const now = ctx.currentTime
    const len = Math.floor(ctx.sampleRate * 0.035)
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, 2.8)
      data[i] = (Math.random() * 2 - 1) * env
    }

    const src = ctx.createBufferSource()
    src.buffer = buf

    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 1400 + Math.random() * 2600
    bp.Q.value = 2.2

    const popGain = ctx.createGain()
    popGain.gain.value = 0.08 + Math.random() * 0.16

    src.connect(bp)
    bp.connect(popGain)
    popGain.connect(this.masterGain)
    src.start(now)

    const nextDelay = 160 + Math.random() * 520
    this.crackleTimer = window.setTimeout(this.scheduleCrackle, nextDelay)
  }

  start(initialVolume = this.volume) {
    const ctx = this.ensureContext()
    if (!ctx || !this.masterGain) return
    this.volume = initialVolume

    if (!this.active) {
      this.active = true

      // Warm brown-noise hearth rumble buffer (2.5s seamless loop)
      const length = Math.floor(ctx.sampleRate * 2.5)
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
      const channel = buffer.getChannelData(0)
      let lastOut = 0
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1
        channel[i] = (lastOut + 0.02 * white) / 1.02
        lastOut = channel[i]
        channel[i] *= 2.8
      }

      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.loop = true

      const lowpass = ctx.createBiquadFilter()
      lowpass.type = 'lowpass'
      lowpass.frequency.value = 240

      source.connect(lowpass)
      lowpass.connect(this.masterGain)
      source.start()
      this.rumbleSource = source

      this.scheduleCrackle()
    }

    this.setVolume(initialVolume)
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol))
    if (this.ctx && this.masterGain && this.active) {
      this.masterGain.gain.setTargetAtTime(0.001 + this.volume * 0.28, this.ctx.currentTime, 0.08)
    }
  }

  stop() {
    this.active = false
    if (this.crackleTimer !== null) {
      window.clearTimeout(this.crackleTimer)
      this.crackleTimer = null
    }
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08)
    }
    const oldSource = this.rumbleSource
    this.rumbleSource = null
    if (oldSource) {
      window.setTimeout(() => {
        try {
          oldSource.stop()
          oldSource.disconnect()
        } catch {
          // Ignore already-stopped buffer
        }
      }, 150)
    }
  }

  isPlaying() {
    return this.active
  }
}

export const fireplaceAudio = new FireplaceAudioController()

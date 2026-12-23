// Rich procedural architectural ambient soundscape using the Web Audio API
// Combines warm evolving D-Lydian chord pads, delicate stereo felt-harp motifs,
// gentle breeze air texture, stereo delay, and a procedural atrium convolution reverb.

const CHORD_PROGRESSION: number[][] = [
  // Dmaj9 (Serene warm opening)
  [146.83, 220.0, 293.66, 329.63, 369.99, 440.0],
  // Bm9 (Reflective depth)
  [123.47, 185.0, 246.94, 293.66, 329.63, 440.0],
  // Gmaj9 (Expansive horizon)
  [98.0, 196.0, 246.94, 293.66, 369.99, 440.0],
  // A6add9 (Gentle uplift)
  [110.0, 164.81, 220.0, 277.18, 329.63, 493.88],
];

const MELODY_SCALES: number[][] = [
  // Upper crystalline felt-harp palette synced to each chord
  [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66],
  [587.33, 659.25, 739.99, 880.0, 1108.73],
  [587.33, 739.99, 880.0, 987.77, 1174.66],
  [554.37, 659.25, 739.99, 880.0, 987.77],
];

class AmbientSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private padBus: GainNode | null = null;
  private harpBus: GainNode | null = null;
  private persistentNodes: AudioNode[] = [];
  private stoppableSources: Array<{ stop: () => void; disconnect: () => void }> = [];
  private chordTimer: number | null = null;
  private harpTimer: number | null = null;
  private stepIdx = 0;
  private lastNoteIdx = 2;
  private isPlaying = false;

  getPlaying(): boolean {
    return this.isPlaying;
  }

  toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    return this.start();
  }

  private buildImpulseResponse(ctx: AudioContext, durationSec = 3.2, decay = 2.6): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        const white = Math.random() * 2 - 1;
        // Soft low-passed tail for warm sandstone/timber hall acoustics
        lp = lp * 0.72 + white * 0.28;
        data[i] = lp * env;
      }
    }
    return buffer;
  }

  private buildBreezeBuffer(ctx: AudioContext, durationSec = 6): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2) * 0.14;
      }
    }
    return buffer;
  }

  private triggerPadChord(chordIdx: number) {
    if (!this.isPlaying || !this.ctx || !this.padBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const freqs = CHORD_PROGRESSION[chordIdx % CHORD_PROGRESSION.length];
    const holdSec = 7.6;

    freqs.forEach((freq, idx) => {
      if (!this.padBus) return;
      const osc = ctx.createOscillator();
      const subOsc = ctx.createOscillator();
      const gain = ctx.createGain();
      const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

      osc.type = idx < 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 2.5) * 4.5, now);

      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(freq * 1.0018, now);

      const peak = idx === 0 ? 0.14 : 0.075 / (1 + idx * 0.25);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 2.4);
      gain.gain.linearRampToValueAtTime(peak * 0.85, now + holdSec - 2.2);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + holdSec + 1.4);

      if (panner) {
        panner.pan.setValueAtTime((idx % 2 === 0 ? -1 : 1) * Math.min(0.45, idx * 0.1), now);
        osc.connect(gain);
        subOsc.connect(gain);
        gain.connect(panner);
        panner.connect(this.padBus);
      } else {
        osc.connect(gain);
        subOsc.connect(gain);
        gain.connect(this.padBus);
      }

      osc.start(now);
      subOsc.start(now);
      osc.stop(now + holdSec + 1.6);
      subOsc.stop(now + holdSec + 1.6);
    });
  }

  private triggerHarpPluck() {
    if (!this.isPlaying || !this.ctx || !this.harpBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const scale = MELODY_SCALES[this.stepIdx % MELODY_SCALES.length];

    // Gentle stepwise contour across scale degrees
    const stepChoices = [-1, 1, 2, -2, 0];
    const delta = stepChoices[Math.floor(Math.random() * stepChoices.length)];
    const idx = Math.max(0, Math.min(scale.length - 1, this.lastNoteIdx + delta));
    this.lastNoteIdx = idx;
    const freq = scale[idx];

    const fund = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const noteGain = ctx.createGain();
    const toneFilter = ctx.createBiquadFilter();
    const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

    fund.type = 'sine';
    fund.frequency.setValueAtTime(freq, now);

    // Subtle soft octave harmonic shimmer like a felt damper key
    harm.type = 'sine';
    harm.frequency.setValueAtTime(freq * 2, now);
    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.18, now);

    toneFilter.type = 'lowpass';
    toneFilter.frequency.setValueAtTime(2200, now);
    toneFilter.frequency.exponentialRampToValueAtTime(750, now + 2.4);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.095, now + 0.025);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

    fund.connect(toneFilter);
    harm.connect(harmGain);
    harmGain.connect(toneFilter);
    toneFilter.connect(noteGain);

    if (panner) {
      panner.pan.setValueAtTime((Math.random() - 0.5) * 0.72, now);
      noteGain.connect(panner);
      panner.connect(this.harpBus);
    } else {
      noteGain.connect(this.harpBus);
    }

    fund.start(now);
    harm.start(now);
    fund.stop(now + 3.6);
    harm.stop(now + 3.6);
  }

  start(): boolean {
    if (this.isPlaying) return true;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, now);
    compressor.ratio.setValueAtTime(3, now);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.24, now + 2.2);

    // Warm convolution reverb + stereo delay
    const reverb = ctx.createConvolver();
    reverb.buffer = this.buildImpulseResponse(ctx);
    const reverbWet = ctx.createGain();
    reverbWet.gain.setValueAtTime(0.48, now);

    const delay = ctx.createDelay(1.2);
    delay.delayTime.setValueAtTime(0.48, now);
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.setValueAtTime(0.32, now);
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.setValueAtTime(1400, now);
    delay.connect(delayFilter);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(delay);
    delayFilter.connect(reverb);

    // Breathing warm LPF bus for sustained chord pads
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(580, now);
    padFilter.Q.setValueAtTime(0.7, now);

    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.frequency.setValueAtTime(0.075, now);
    lfoDepth.gain.setValueAtTime(210, now);
    lfo.connect(lfoDepth);
    lfoDepth.connect(padFilter.frequency);
    lfo.start(now);

    const padBus = ctx.createGain();
    padBus.gain.setValueAtTime(0.72, now);
    padBus.connect(padFilter);
    padFilter.connect(compressor);
    padFilter.connect(reverb);

    const harpBus = ctx.createGain();
    harpBus.gain.setValueAtTime(0.85, now);
    harpBus.connect(compressor);
    harpBus.connect(delay);
    harpBus.connect(reverb);

    // Subtle open-air breeze bed
    const breeze = ctx.createBufferSource();
    breeze.buffer = this.buildBreezeBuffer(ctx);
    breeze.loop = true;
    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = 'bandpass';
    breezeFilter.frequency.setValueAtTime(420, now);
    breezeFilter.Q.setValueAtTime(0.65, now);
    const breezeGain = ctx.createGain();
    breezeGain.gain.setValueAtTime(0.04, now);
    breeze.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(compressor);
    breeze.start(now);

    reverb.connect(reverbWet);
    reverbWet.connect(compressor);
    compressor.connect(master);
    master.connect(ctx.destination);

    this.masterGain = master;
    this.reverbNode = reverb;
    this.padBus = padBus;
    this.harpBus = harpBus;
    this.persistentNodes = [compressor, padFilter, lfoDepth, reverbWet, delay, delayFilter, delayFeedback, breezeFilter, breezeGain];
    this.stoppableSources = [lfo, breeze];
    this.isPlaying = true;
    this.stepIdx = 0;

    // Begin first lush chord immediately + first soft harp note shortly after
    this.triggerPadChord(0);
    window.setTimeout(() => this.triggerHarpPluck(), 750);

    this.chordTimer = window.setInterval(() => {
      if (!this.isPlaying) return;
      this.stepIdx = (this.stepIdx + 1) % CHORD_PROGRESSION.length;
      this.triggerPadChord(this.stepIdx);
    }, 7200);

    this.harpTimer = window.setInterval(() => {
      if (!this.isPlaying) return;
      // Organic breathing rhythm (85% chance each pulse)
      if (Math.random() < 0.85) {
        this.triggerHarpPluck();
      }
    }, 2350);

    return true;
  }

  stop() {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    if (this.chordTimer !== null) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.harpTimer !== null) {
      window.clearInterval(this.harpTimer);
      this.harpTimer = null;
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.001), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    const sources = [...this.stoppableSources];
    const nodes = [...this.persistentNodes];
    const master = this.masterGain;
    const rev = this.reverbNode;

    window.setTimeout(() => {
      sources.forEach((src) => {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // ignore
        }
      });
      nodes.forEach((n) => {
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      });
      try {
        master.disconnect();
        rev?.disconnect();
      } catch {
        // ignore
      }
    }, 720);

    this.stoppableSources = [];
    this.persistentNodes = [];
    this.masterGain = null;
    this.reverbNode = null;
    this.padBus = null;
    this.harpBus = null;
    this.isPlaying = false;
  }
}

export const ambientAudio = new AmbientSoundscape();

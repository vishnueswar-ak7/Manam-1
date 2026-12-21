import type { SoundId } from "./types";

interface ActiveTrack {
  gain: GainNode;
  stop: () => void;
}

/**
 * Pure Web Audio API ambient sound synthesizer.
 * AudioContext is created lazily only when triggered by a user action.
 */
export class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private active: ActiveTrack | null = null;
  private timers = new Set<number>();
  private volume = 0.5;
  private muted = false;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private schedule(fn: () => void, ms: number): number {
    const id = window.setTimeout(() => {
      this.timers.delete(id);
      fn();
    }, ms);
    this.timers.add(id);
    return id;
  }

  private clearAllTimers() {
    for (const id of this.timers) {
      window.clearTimeout(id);
    }
    this.timers.clear();
  }

  private createNoiseBuffer(ctx: AudioContext, type: "white" | "pink" | "brown"): AudioBuffer {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (type === "white") {
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    } else if (type === "pink") {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }
    } else {
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.2;
      }
    }
    return buffer;
  }

  private createSimpleReverb(ctx: AudioContext, duration = 2.5): ConvolverNode {
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.2);
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  private buildTrack(ctx: AudioContext, dest: AudioNode, track: SoundId): ActiveTrack {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.connect(dest);

    const stopFns: Array<() => void> = [];

    if (track === "white") {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, "white");
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 3200;
      const level = ctx.createGain();
      level.gain.value = 0.25;
      src.connect(filter).connect(level).connect(gain);
      src.start();
      stopFns.push(() => src.stop());
    } else if (track === "rain") {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, "pink");
      src.loop = true;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 350;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 2600;
      const level = ctx.createGain();
      level.gain.value = 0.65;
      src.connect(hp).connect(lp).connect(level).connect(gain);
      src.start();
      stopFns.push(() => src.stop());
    } else if (track === "ocean") {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, "brown");
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 600;
      const waveGain = ctx.createGain();
      waveGain.gain.value = 0.35;
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.11;
      const lfoAmp = ctx.createGain();
      lfoAmp.gain.value = 0.25;
      lfo.connect(lfoAmp).connect(waveGain.gain);
      src.connect(lp).connect(waveGain).connect(gain);
      src.start();
      lfo.start();
      stopFns.push(() => {
        src.stop();
        lfo.stop();
      });
    } else if (track === "forest") {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, "pink");
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 850;
      bp.Q.value = 0.8;
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.15;
      const lfoAmp = ctx.createGain();
      lfoAmp.gain.value = 280;
      lfo.connect(lfoAmp).connect(bp.frequency);
      const level = ctx.createGain();
      level.gain.value = 0.4;
      src.connect(bp).connect(level).connect(gain);
      src.start();
      lfo.start();
      stopFns.push(() => {
        src.stop();
        lfo.stop();
      });
    } else if (track === "piano") {
      const reverb = this.createSimpleReverb(ctx, 2.8);
      const wet = ctx.createGain();
      wet.gain.value = 0.55;
      reverb.connect(wet).connect(gain);
      const dry = ctx.createGain();
      dry.gain.value = 0.35;
      dry.connect(gain);

      const chords = [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0],  // Am7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 392.0],  // G
      ];
      let idx = 0;
      let stopped = false;

      const playChord = () => {
        if (stopped || !this.ctx) return;
        const notes = chords[idx % chords.length];
        idx++;
        const now = ctx.currentTime;
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          osc.type = "triangle";
          osc.frequency.value = freq;
          const noteGain = ctx.createGain();
          const start = now + i * 0.18;
          noteGain.gain.setValueAtTime(0, start);
          noteGain.gain.linearRampToValueAtTime(0.14, start + 0.08);
          noteGain.gain.exponentialRampToValueAtTime(0.001, start + 3.6);
          osc.connect(noteGain);
          noteGain.connect(dry);
          noteGain.connect(reverb);
          osc.start(start);
          osc.stop(start + 3.8);
        });
        this.schedule(playChord, 4200);
      };
      playChord();
      stopFns.push(() => {
        stopped = true;
      });
    } else if (track === "bowls") {
      const reverb = this.createSimpleReverb(ctx, 3.2);
      const wet = ctx.createGain();
      wet.gain.value = 0.6;
      reverb.connect(wet).connect(gain);

      const freqs = [174, 261, 348, 522];
      let stopped = false;
      let step = 0;

      const strike = () => {
        if (stopped || !this.ctx) return;
        const now = ctx.currentTime;
        const base = freqs[step % freqs.length];
        step++;
        [1, 2.71].forEach((ratio, i) => {
          const osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.value = base * ratio;
          const g = ctx.createGain();
          const peak = i === 0 ? 0.18 : 0.06;
          g.gain.setValueAtTime(0, now);
          g.gain.linearRampToValueAtTime(peak, now + 0.12);
          g.gain.exponentialRampToValueAtTime(0.0008, now + 5.5);
          osc.connect(g);
          g.connect(gain);
          g.connect(reverb);
          osc.start(now);
          osc.stop(now + 5.7);
        });
        this.schedule(strike, 6200);
      };
      strike();
      stopFns.push(() => {
        stopped = true;
      });
    }

    return {
      gain,
      stop: () => {
        stopFns.forEach((fn) => {
          try {
            fn();
          } catch {
            // Node may already be stopped
          }
        });
        try {
          gain.disconnect();
        } catch {
          // Ignore disconnect errors
        }
      },
    };
  }

  public play(track: SoundId) {
    const ctx = this.ensureContext();
    if (!this.masterGain) return;

    // Crossfade out previous track if active
    const prev = this.active;
    if (prev) {
      const now = ctx.currentTime;
      prev.gain.gain.cancelScheduledValues(now);
      prev.gain.gain.setValueAtTime(prev.gain.gain.value, now);
      prev.gain.gain.linearRampToValueAtTime(0, now + 0.6);
      this.schedule(() => prev.stop(), 650);
    }

    const next = this.buildTrack(ctx, this.masterGain, track);
    const now = ctx.currentTime;
    next.gain.gain.linearRampToValueAtTime(1, now + 0.6);
    this.active = next;
  }

  public stop(fadeMs = 500) {
    if (!this.ctx || !this.active) return;
    const prev = this.active;
    this.active = null;
    const now = this.ctx.currentTime;
    prev.gain.gain.cancelScheduledValues(now);
    prev.gain.gain.setValueAtTime(prev.gain.gain.value, now);
    if (fadeMs > 0) {
      prev.gain.gain.linearRampToValueAtTime(0, now + fadeMs / 1000);
      this.schedule(() => prev.stop(), fadeMs + 50);
    } else {
      prev.stop();
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.masterGain && !this.muted) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.volume, now, 0.05);
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, now, 0.05);
    }
  }

  /** Plays a soft singing-bowl chime; respects mute setting. */
  public playCompletionChime() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.value = Math.max(0.2, this.volume * 0.5);
    out.connect(ctx.destination);

    [528, 1056].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const g = ctx.createGain();
      const peak = i === 0 ? 0.35 : 0.1;
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 3.2);
      osc.connect(g).connect(out);
      osc.start(now);
      osc.stop(now + 3.4);
    });
    this.schedule(() => {
      try {
        out.disconnect();
      } catch {
        // Ignore
      }
    }, 3600);
  }

  public dispose() {
    this.clearAllTimers();
    if (this.active) {
      this.active.stop();
      this.active = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

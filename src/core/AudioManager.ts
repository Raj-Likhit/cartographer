/**
 * AudioManager — Web Audio API wrapper with 3D spatialization.
 *
 * IMPORTANT: The AudioContext is created and resumed ONLY after a user gesture
 * (the "Enter the Fog" button click). This satisfies browser autoplay policies.
 *
 * Sounds are registered by string ID and can be played with optional
 * 3D positioning via PannerNode (HRTF).
 */
import * as THREE from 'three';

export interface SoundDef {
  url?: string;
  generated?: GeneratedSoundKind;
  loop?: boolean;
  volume?: number;
  spatial?: boolean;  // true = 3D positional audio
  refDistance?: number;
  maxDistance?: number;
}

export type GeneratedSoundKind =
  | 'phantom_footsteps'
  | 'animal_rustle'
  | 'whisper'
  | 'void_ambience'
  | 'composure_break';

interface ActiveSound {
  source: AudioBufferSourceNode;
  gain: GainNode;
  panner?: PannerNode;
}

export class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private active = new Map<string, ActiveSound>();
  private defs = new Map<string, SoundDef>();

  /** Call this during setup to register sounds (before init) */
  register(id: string, def: SoundDef): void {
    this.defs.set(id, def);
  }

  /**
   * Initialize the audio context. MUST be called from a user gesture handler.
   * Loads all registered sound buffers.
   */
  async init(): Promise<void> {
    this.ctx = new AudioContext();
    this.masterGain = this.ctx.createGain();
    this.masterGain.connect(this.ctx.destination);

    // Load all registered sounds
    const loadPromises: Promise<void>[] = [];
    for (const [id, def] of this.defs) {
      if (def.generated) {
        const buffer = this.generateSound(def.generated);
        this.buffers.set(id, buffer);
      } else if (def.url) {
        loadPromises.push(this.loadSound(id, def.url));
      }
    }
    await Promise.allSettled(loadPromises);
  }

  private async loadSound(id: string, url: string): Promise<void> {
    if (!this.ctx) return;
    try {
      const res = await fetch(url);
      const arrayBuf = await res.arrayBuffer();
      const audioBuf = await this.ctx.decodeAudioData(arrayBuf);
      this.buffers.set(id, audioBuf);
    } catch {
      console.warn(`AudioManager: failed to load "${id}" from ${url}`);
    }
  }

  private generateSound(kind: GeneratedSoundKind): AudioBuffer {
    if (!this.ctx) throw new Error('Audio context is not initialized');

    const rate = this.ctx.sampleRate;
    const duration = kind === 'void_ambience' ? 8 : kind === 'composure_break' ? 2.4 : 1.8;
    const buffer = this.ctx.createBuffer(1, Math.floor(rate * duration), rate);
    const data = buffer.getChannelData(0);
    let lastNoise = 0;

    for (let i = 0; i < data.length; i++) {
      const t = i / rate;
      const white = Math.random() * 2 - 1;
      lastNoise += (white - lastNoise) * 0.035;
      const fadeIn = Math.min(1, t / 0.08);
      const fadeOut = Math.min(1, (duration - t) / 0.18);
      const env = Math.max(0, Math.min(fadeIn, fadeOut));

      if (kind === 'void_ambience') {
        const lowPulse = Math.sin(t * Math.PI * 2 * 0.19) * 0.08;
        const uneasyTone = Math.sin(t * Math.PI * 2 * 43.2) * 0.035;
        data[i] = (lastNoise * 0.16 + lowPulse + uneasyTone) * env;
      } else if (kind === 'phantom_footsteps') {
        const stepA = Math.exp(-Math.pow((t - 0.24) / 0.055, 2));
        const stepB = Math.exp(-Math.pow((t - 0.78) / 0.065, 2));
        data[i] = lastNoise * (stepA + stepB) * 0.95 * env;
      } else if (kind === 'animal_rustle') {
        const scratch = Math.sin(t * Math.PI * 2 * (31 + Math.sin(t * 18) * 16));
        const burst = Math.exp(-Math.pow((t - 0.35) / 0.2, 2));
        data[i] = (lastNoise * 0.75 + scratch * 0.12) * burst * env;
      } else if (kind === 'whisper') {
        const formant = Math.sin(t * Math.PI * 2 * 210) * 0.13 + Math.sin(t * Math.PI * 2 * 317) * 0.08;
        const tremor = 0.55 + Math.sin(t * 31) * 0.45;
        data[i] = (lastNoise * 0.34 + formant) * tremor * env * 0.38;
      } else {
        const hit = Math.exp(-t * 3.8);
        const tone = Math.sin(t * Math.PI * 2 * (72 - t * 24));
        data[i] = (lastNoise * 0.7 + tone * 0.8) * hit * env;
      }
    }

    return buffer;
  }

  /**
   * Play a registered sound.
   * @param position — world position for 3D spatial sounds
   */
  play(
    id: string,
    options?: { position?: THREE.Vector3; volume?: number; loop?: boolean }
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const buffer = this.buffers.get(id);
    const def = this.defs.get(id);
    if (!buffer || !def) return;

    // Stop existing instance if replaying
    this.stop(id);

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = options?.loop ?? def.loop ?? false;

    const gain = this.ctx.createGain();
    gain.gain.value = options?.volume ?? def.volume ?? 1.0;

    let panner: PannerNode | undefined;

    if (def.spatial && options?.position) {
      panner = this.ctx.createPanner();
      panner.panningModel = 'HRTF';
      panner.distanceModel = 'inverse';
      panner.refDistance = def.refDistance ?? 4;
      panner.maxDistance = def.maxDistance ?? 40;
      panner.setPosition(
        options.position.x,
        options.position.y,
        options.position.z
      );
      source.connect(gain).connect(panner).connect(this.masterGain);
    } else {
      source.connect(gain).connect(this.masterGain);
    }

    source.start();
    this.active.set(id, { source, gain, panner });

    source.onended = () => {
      this.active.delete(id);
    };
  }

  stop(id: string): void {
    const s = this.active.get(id);
    if (s) {
      try { s.source.stop(); } catch { /* already stopped */ }
      this.active.delete(id);
    }
  }

  stopAll(): void {
    for (const id of this.active.keys()) this.stop(id);
  }

  /** Update the listener position (call each frame with camera pos/forward) */
  setListenerPosition(pos: THREE.Vector3, forward: THREE.Vector3): void {
    if (!this.ctx) return;
    const l = this.ctx.listener;
    if (l.positionX) {
      l.positionX.value = pos.x;
      l.positionY.value = pos.y;
      l.positionZ.value = pos.z;
      l.forwardX.value = forward.x;
      l.forwardY.value = forward.y;
      l.forwardZ.value = forward.z;
      l.upX.value = 0;
      l.upY.value = 1;
      l.upZ.value = 0;
    }
  }

  /** Update the position of a currently playing spatial sound */
  updateSoundPosition(id: string, pos: THREE.Vector3): void {
    const s = this.active.get(id);
    if (s?.panner) {
      s.panner.setPosition(pos.x, pos.y, pos.z);
    }
  }

  setMasterVolume(v: number): void {
    if (this.masterGain) this.masterGain.gain.value = v;
  }

  isPlaying(id: string): boolean {
    return this.active.has(id);
  }
}

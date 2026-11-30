const BGM_TRACK_URL =
  '/assets/aistudio/One_Piece_OST_Overtaken_EPIC_VERSION__Drums_of_Liberation___1__e8924ce3.mp3';
const BGM_STORAGE_KEY = 'bloxy_bgm_enabled_v1';

// Web Audio API Synthesizer & Background Music Engine for Bloxy Desk
class SoundEngine {
  private ctx: AudioContext | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private bgmListeners: Set<() => void> = new Set();
  private unlockBound = false;
  private bgmInitialized = false;
  public enabled: boolean = true;
  public bgmEnabled: boolean = true;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(BGM_STORAGE_KEY);
        if (stored === 'false') {
          this.bgmEnabled = false;
        }
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  private notifyBgmListeners() {
    this.bgmListeners.forEach((cb) => cb());
  }

  public subscribeBgm(listener: () => void): () => void {
    this.bgmListeners.add(listener);
    return () => {
      this.bgmListeners.delete(listener);
    };
  }

  private ensureBgmAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.bgmAudio) {
      const audio = new Audio(BGM_TRACK_URL);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.28;
      audio.addEventListener('play', () => this.notifyBgmListeners());
      audio.addEventListener('pause', () => this.notifyBgmListeners());
      this.bgmAudio = audio;
    }
    return this.bgmAudio;
  }

  private bindAutoplayUnlock() {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;

    const unlock = () => {
      if (this.enabled && this.bgmEnabled) {
        const audio = this.ensureBgmAudio();
        if (audio && audio.paused) {
          audio.play().catch(() => {
            // Still blocked; keep waiting for a valid gesture
          });
        }
      }
      if (this.bgmAudio && !this.bgmAudio.paused) {
        cleanup();
      } else if (!this.bgmEnabled || !this.enabled) {
        cleanup();
      }
    };

    const cleanup = () => {
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
      window.removeEventListener('touchstart', unlock, true);
      this.unlockBound = false;
    };

    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
    window.addEventListener('touchstart', unlock, true);
  }

  public initBgm() {
    if (this.bgmInitialized) return;
    this.bgmInitialized = true;

    const audio = this.ensureBgmAudio();
    if (!audio) return;

    if (this.enabled && this.bgmEnabled) {
      audio.play().catch(() => {
        this.bindAutoplayUnlock();
      });
    }
  }

  public isBgmPlaying(): boolean {
    return Boolean(this.bgmAudio && !this.bgmAudio.paused && !this.bgmAudio.ended);
  }

  public toggleBgm(): boolean {
    if (!this.bgmEnabled || !this.enabled) {
      this.enabled = true;
      this.bgmEnabled = true;
      try {
        localStorage.setItem(BGM_STORAGE_KEY, 'true');
      } catch {}
      const audio = this.ensureBgmAudio();
      if (audio) {
        audio.play().catch(() => {
          this.bindAutoplayUnlock();
        });
      }
    } else {
      this.bgmEnabled = false;
      try {
        localStorage.setItem(BGM_STORAGE_KEY, 'false');
      } catch {}
      if (this.bgmAudio && !this.bgmAudio.paused) {
        this.bgmAudio.pause();
      }
    }
    this.notifyBgmListeners();
    return this.bgmEnabled;
  }

  public setMuted(muted: boolean) {
    this.enabled = !muted;
    const audio = this.ensureBgmAudio();
    if (muted) {
      if (audio && !audio.paused) {
        audio.pause();
      }
    } else if (this.bgmEnabled && audio) {
      audio.play().catch(() => {
        this.bindAutoplayUnlock();
      });
    }
    this.notifyBgmListeners();
  }

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) {
        this.ctx = new AudioCtxClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public playClick() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.05);
    } catch {
      // Ignore audio context errors silently
    }
  }

  public playSwordClash() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(800, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, this.ctx.currentTime + 0.18);

      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.18);
    } catch {}
  }

  public playGachaRoll() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch {}
  }

  public playFanfare() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        const startTime = this.ctx.currentTime + idx * 0.09;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.12, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.25);
      });
    } catch {}
  }

  public playLevelUp() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        const startTime = this.ctx.currentTime + idx * 0.08;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.1, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.3);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.3);
      });
    } catch {}
  }
}

export const sounds = new SoundEngine();

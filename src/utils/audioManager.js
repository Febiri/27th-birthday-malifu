import { BIRTHDAY_CONFIG } from '../config/content';

/**
 * Unified Web Audio + HTML5 Audio engine.
 * Supports:
 *  - iOS-safe GainNode smooth fades
 *  - Live AnalyserNode waveform data for Step 5
 *  - Direct Studio-recorded Blob playback (so the creator can record & test prayers live!)
 *  - Gentle Web Audio synth fallback while placeholder MP3s (< 1.5s) are in place
 */
class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;

    this.songAudio = null;
    this.songGain = null;
    this.songSource = null;
    this.songPlaying = false;
    this.songSynthTimer = null;

    this.prayerAudio = null;
    this.prayerGain = null;
    this.prayerAnalyser = null;
    this.prayerSource = null;
    this.prayerPlaying = false;
    this.prayerCustomUrl = null;
    this.prayerSynthActive = false;
    this.prayerSynthInterval = null;
    this.prayerSynthStart = 0;
    this.prayerSynthOffset = 0;
    this.prayerSynthDuration = 12;
    this.prayerEndedCallbacks = new Set();
    this.prayerTimeCallbacks = new Set();
    this.prayerTimePoll = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [587.33, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.16, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.38);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.42);
    });
  }

  playWrongBuzz() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(135, now + 0.28);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  playCandleBlow() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * 0.28);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(950, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.25);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.26);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start();
  }

  playUnlockSparkle() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 987.77];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.001, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.11, now + i * 0.06 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.85);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.9);
    });
  }

  async startBirthdaySong(targetGain = 0.72) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.stopSongSynth();

    if (!this.songAudio) {
      this.songAudio = new Audio(BIRTHDAY_CONFIG.audio.birthdaySongPath);
      this.songAudio.loop = true;
      this.songAudio.preload = 'auto';
      this.songAudio.crossOrigin = 'anonymous';
      this.songGain = ctx.createGain();
      this.songGain.gain.setValueAtTime(0.001, ctx.currentTime);
      this.songSource = ctx.createMediaElementSource(this.songAudio);
      this.songSource.connect(this.songGain);
      this.songGain.connect(this.masterGain);
    }

    try {
      this.songGain.gain.cancelScheduledValues(ctx.currentTime);
      this.songGain.gain.setValueAtTime(0.001, ctx.currentTime);
      await this.songAudio.play();
      if (Number.isFinite(this.songAudio.duration) && this.songAudio.duration < 1.5) {
        this.songAudio.pause();
        this.startSongSynth(targetGain);
        return;
      }
      this.songGain.gain.linearRampToValueAtTime(targetGain, ctx.currentTime + 1.4);
      this.songPlaying = true;
    } catch {
      this.startSongSynth(targetGain);
    }
  }

  fadeBirthdaySong(toVolume = 0, durationSeconds = 2, stopAfter = true) {
    const ctx = this.ctx;
    if (!ctx) return;

    if (this.songGain) {
      const now = ctx.currentTime;
      const current = Math.max(0.001, this.songGain.gain.value);
      this.songGain.gain.cancelScheduledValues(now);
      this.songGain.gain.setValueAtTime(current, now);
      this.songGain.gain.linearRampToValueAtTime(
        Math.max(0.0001, toVolume),
        now + durationSeconds
      );
    }

    if (stopAfter && toVolume <= 0.01) {
      window.setTimeout(() => {
        if (this.songAudio && !this.songAudio.paused) {
          this.songAudio.pause();
          this.songAudio.currentTime = 0;
        }
        this.stopSongSynth();
        this.songPlaying = false;
      }, durationSeconds * 1000 + 80);
    }
  }

  startSongSynth(volume = 0.5) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.stopSongSynth();
    this.songPlaying = true;
    if (!this.songGain) {
      this.songGain = ctx.createGain();
      this.songGain.connect(this.masterGain);
    }
    this.songGain.gain.setValueAtTime(volume * 0.4, ctx.currentTime);

    const melody = [
      [261.63, 0.35], [261.63, 0.25], [293.66, 0.55], [261.63, 0.55], [349.23, 0.55], [329.63, 0.95],
      [261.63, 0.35], [261.63, 0.25], [293.66, 0.55], [261.63, 0.55], [392.0, 0.55], [349.23, 0.95],
      [261.63, 0.35], [261.63, 0.25], [523.25, 0.55], [440.0, 0.55], [349.23, 0.55], [329.63, 0.55], [293.66, 0.85],
      [466.16, 0.35], [466.16, 0.25], [440.0, 0.55], [349.23, 0.55], [392.0, 0.55], [349.23, 1.1],
    ];

    let step = 0;
    const playNext = () => {
      if (!this.songPlaying || !this.ctx) return;
      const [freq, dur] = melody[step % melody.length];
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.22, now + 0.03);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.9);
      osc.connect(noteGain);
      noteGain.connect(this.songGain);
      osc.start(now);
      osc.stop(now + dur);
      step += 1;
      this.songSynthTimer = window.setTimeout(playNext, dur * 1000);
    };

    playNext();
  }

  stopSongSynth() {
    if (this.songSynthTimer) {
      window.clearTimeout(this.songSynthTimer);
      this.songSynthTimer = null;
    }
  }

  initPrayerPlayer() {
    const ctx = this.ensureContext();
    if (!ctx) return null;

    if (!this.prayerAnalyser) {
      this.prayerAnalyser = ctx.createAnalyser();
      this.prayerAnalyser.fftSize = 128;
      this.prayerAnalyser.smoothingTimeConstant = 0.84;
    }

    if (!this.prayerAudio) {
      this.prayerAudio = new Audio(
        this.prayerCustomUrl || BIRTHDAY_CONFIG.audio.prayerVoiceNotePath
      );
      this.prayerAudio.preload = 'auto';
      this.prayerAudio.crossOrigin = 'anonymous';

      this.prayerGain = ctx.createGain();
      this.prayerGain.gain.setValueAtTime(0.95, ctx.currentTime);
      this.prayerSource = ctx.createMediaElementSource(this.prayerAudio);
      this.prayerSource.connect(this.prayerGain);
      this.prayerGain.connect(this.prayerAnalyser);
      this.prayerAnalyser.connect(this.masterGain);

      this.prayerAudio.addEventListener('ended', () => {
        this.prayerPlaying = false;
        this.stopPrayerPolling();
        this.prayerEndedCallbacks.forEach((cb) => cb());
      });
    }

    return this.prayerAnalyser;
  }

  /**
   * Load a freshly recorded Blob URL from Creator Studio directly into the player.
   */
  setCustomPrayerUrl(blobUrl) {
    this.pausePrayer();
    this.stopPrayerSynthNodes();
    this.prayerSynthActive = false;
    this.prayerSynthOffset = 0;

    if (this.prayerCustomUrl && this.prayerCustomUrl !== blobUrl) {
      URL.revokeObjectURL(this.prayerCustomUrl);
    }
    this.prayerCustomUrl = blobUrl;

    this.initPrayerPlayer();
    if (this.prayerAudio) {
      this.prayerAudio.src = blobUrl;
      this.prayerAudio.load();
    }
    this.emitPrayerTime();
  }

  async togglePrayerPlayback() {
    const ctx = this.ensureContext();
    if (!ctx) return { playing: false, usingFallback: false };
    this.initPrayerPlayer();

    if (this.prayerPlaying) {
      this.pausePrayer();
      return { playing: false, usingFallback: this.prayerSynthActive };
    }

    if (!this.prayerSynthActive) {
      try {
        await this.prayerAudio.play();
        const dur = this.prayerAudio.duration;
        const isPlaceholderSilent = Number.isFinite(dur) && dur < 1.5;
        if (this.prayerCustomUrl || !isPlaceholderSilent) {
          this.prayerPlaying = true;
          this.startPrayerPolling();
          return { playing: true, usingFallback: false };
        }
        this.prayerAudio.pause();
        this.prayerAudio.currentTime = 0;
      } catch {
        // Fall through to gentle ambient prayer synth
      }
    }

    this.startPrayerSynth();
    return { playing: true, usingFallback: true };
  }

  pausePrayer() {
    if (this.prayerAudio && !this.prayerAudio.paused) {
      this.prayerAudio.pause();
    }
    if (this.prayerSynthActive) {
      this.prayerSynthOffset = this.getPrayerCurrentTime();
      this.stopPrayerSynthNodes();
    }
    this.prayerPlaying = false;
    this.stopPrayerPolling();
  }

  seekPrayer(seconds) {
    if (this.prayerSynthActive) {
      this.prayerSynthOffset = Math.max(
        0,
        Math.min(this.prayerSynthDuration, seconds)
      );
      this.prayerSynthStart = performance.now();
      this.emitPrayerTime();
      return;
    }
    if (this.prayerAudio && Number.isFinite(this.prayerAudio.duration)) {
      this.prayerAudio.currentTime = Math.max(
        0,
        Math.min(this.prayerAudio.duration, seconds)
      );
      this.emitPrayerTime();
    }
  }

  getPrayerCurrentTime() {
    if (this.prayerSynthActive) {
      if (!this.prayerPlaying) return this.prayerSynthOffset;
      const elapsed = (performance.now() - this.prayerSynthStart) / 1000;
      return Math.min(this.prayerSynthDuration, this.prayerSynthOffset + elapsed);
    }
    return this.prayerAudio ? this.prayerAudio.currentTime || 0 : 0;
  }

  getPrayerDuration() {
    if (this.prayerSynthActive) return this.prayerSynthDuration;
    if (this.prayerAudio && Number.isFinite(this.prayerAudio.duration)) {
      return this.prayerAudio.duration;
    }
    return 0;
  }

  startPrayerSynth() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.prayerSynthActive = true;
    this.prayerPlaying = true;
    if (this.prayerSynthOffset >= this.prayerSynthDuration) {
      this.prayerSynthOffset = 0;
    }
    this.prayerSynthStart = performance.now();

    const triggerPad = () => {
      if (!this.prayerPlaying || !this.ctx || !this.prayerAnalyser) return;
      const now = this.ctx.currentTime;
      const notes = [220, 277.18, 329.63, 440];
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.055, now + 0.7);
        g.gain.linearRampToValueAtTime(0.001, now + 2.7);
        osc.connect(g);
        g.connect(this.prayerGain);
        osc.start(now);
        osc.stop(now + 2.8);
      });
    };

    triggerPad();
    this.prayerSynthInterval = window.setInterval(triggerPad, 2400);
    this.startPrayerPolling();
  }

  stopPrayerSynthNodes() {
    if (this.prayerSynthInterval) {
      window.clearInterval(this.prayerSynthInterval);
      this.prayerSynthInterval = null;
    }
  }

  startPrayerPolling() {
    this.stopPrayerPolling();
    this.prayerTimePoll = window.setInterval(() => {
      this.emitPrayerTime();
      if (
        this.prayerSynthActive &&
        this.getPrayerCurrentTime() >= this.prayerSynthDuration
      ) {
        this.prayerPlaying = false;
        this.prayerSynthOffset = this.prayerSynthDuration;
        this.stopPrayerSynthNodes();
        this.stopPrayerPolling();
        this.prayerEndedCallbacks.forEach((cb) => cb());
      }
    }, 120);
  }

  stopPrayerPolling() {
    if (this.prayerTimePoll) {
      window.clearInterval(this.prayerTimePoll);
      this.prayerTimePoll = null;
    }
  }

  emitPrayerTime() {
    const current = this.getPrayerCurrentTime();
    const duration = this.getPrayerDuration();
    this.prayerTimeCallbacks.forEach((cb) => cb(current, duration));
  }

  onPrayerTime(cb) {
    this.prayerTimeCallbacks.add(cb);
    return () => this.prayerTimeCallbacks.delete(cb);
  }

  onPrayerEnded(cb) {
    this.prayerEndedCallbacks.add(cb);
    return () => this.prayerEndedCallbacks.delete(cb);
  }

  stopAll() {
    this.fadeBirthdaySong(0, 0.4, true);
    this.pausePrayer();
  }
}

export const audioManager = new AudioManager();

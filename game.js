(() => {
  "use strict";

  const WIDTH = 960;
  const HEIGHT = 600;
  const WALL_MARGIN = 34;
  const DASH_DURATION = 0.2;
  const DASH_COOLDOWN = 1.35;

  // DOM Elements
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const hudLevel = document.getElementById("hud-level");
  const hudGems = document.getElementById("hud-gems");
  const hudTotalRelics = document.getElementById("hud-total-relics");
  const hudScore = document.getElementById("hud-score");
  const hudScoreDelta = document.getElementById("hud-score-delta");
  const hudBestScore = document.getElementById("hud-best-score");
  const menuBestScore = document.getElementById("menu-best-score");
  const btnClearBest = document.getElementById("btn-clear-best");
  const hudTimer = document.getElementById("hud-timer");
  const hudDashPill = document.getElementById("hud-dash-pill");
  const hudDashState = document.getElementById("hud-dash-state");
  const hudDashFill = document.getElementById("hud-dash-fill");
  const hudSneakPill = document.getElementById("hud-sneak-pill");
  const hudSneakState = document.getElementById("hud-sneak-state");
  const hudDragonState = document.getElementById("hud-dragon-state");
  const hudWakeFill = document.getElementById("hud-wake-fill");
  const hudHint = document.getElementById("hud-hint");

  const overlayStart = document.getElementById("overlay-start");
  const overlayInstructions = document.getElementById("overlay-instructions");
  const overlayPause = document.getElementById("overlay-pause");
  const overlayConfirmRestart = document.getElementById("overlay-confirm-restart");
  const overlayLevel = document.getElementById("overlay-level");
  const overlayEnd = document.getElementById("overlay-end");

  const confirmRestartText = document.getElementById("confirm-restart-text");
  const levelBonusBox = document.getElementById("level-bonus-box");
  const levelSummary = document.getElementById("level-summary");
  const pauseChamber = document.getElementById("pause-chamber");
  const pauseDepth = document.getElementById("pause-depth");
  const pauseScore = document.getElementById("pause-score");
  const pauseTime = document.getElementById("pause-time");
  const endEyebrow = document.getElementById("end-eyebrow");
  const endHeading = document.getElementById("end-heading");
  const endChamber = document.getElementById("end-chamber");
  const endLevel = document.getElementById("end-level");
  const endScore = document.getElementById("end-score");
  const endRelics = document.getElementById("end-relics");
  const endTime = document.getElementById("end-time");
  const endLevelsList = document.getElementById("end-levels-list");
  const victoryConfetti = document.getElementById("victory-confetti");
  const endBonusBox = document.getElementById("end-bonus-box");
  const endSummary = document.getElementById("end-summary");

  const btnStart = document.getElementById("btn-start");
  const btnInstructions = document.getElementById("btn-instructions");
  const btnInstructionsBack = document.getElementById("btn-instructions-back");
  const btnPause = document.getElementById("btn-pause");
  const btnRestartHud = document.getElementById("btn-restart-hud");
  const btnMusic = document.getElementById("btn-music");
  const btnMute = document.getElementById("btn-mute");
  const volumeSlider = document.getElementById("volume-slider");
  const btnResume = document.getElementById("btn-resume");
  const btnRestartPause = document.getElementById("btn-restart-pause");
  const btnMainMenu = document.getElementById("btn-main-menu");
  const btnConfirmRestart = document.getElementById("btn-confirm-restart");
  const btnConfirmCancel = document.getElementById("btn-confirm-cancel");
  const btnNextLevel = document.getElementById("btn-next-level");
  const btnPlayAgain = document.getElementById("btn-play-again");
  const btnEndMainMenu = document.getElementById("btn-end-main-menu");

  const touchControls = document.getElementById("touch-controls");
  const touchJoystick = document.getElementById("touch-joystick");
  const touchJoystickKnob = document.getElementById("touch-joystick-knob");
  const touchSneakBtn = document.getElementById("touch-sneak");
  const touchSneakBadge = document.getElementById("touch-sneak-badge");
  const touchDashBtn = document.getElementById("touch-dash");
  const touchDashBadge = document.getElementById("touch-dash-badge");

  // ---------------------------------------------------------------------------
  // Procedural Web Audio Synthesizer & 5-Level Music Sequencer
  // ---------------------------------------------------------------------------
  const MUSIC_THEMES = [
    {
      // Level 1: The Whispering Hollow (mysterious Dorian harp motif)
      stepDur: 0.46,
      wave: "triangle",
      bassWave: "sine",
      melody: [293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63],
      bass: [146.83, 0, 130.81, 0, 116.54, 0, 130.81, 0],
    },
    {
      // Level 2: The Crystal Abyss (shimmering crystalline minor chimes)
      stepDur: 0.42,
      wave: "sine",
      bassWave: "triangle",
      melody: [329.63, 392.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0],
      bass: [164.81, 0, 146.83, 0, 130.81, 0, 123.47, 0],
    },
    {
      // Level 3: The Hoard Sanctum (gilded Phrygian treasure vault)
      stepDur: 0.39,
      wave: "triangle",
      bassWave: "triangle",
      melody: [220.0, 233.08, 293.66, 349.23, 329.63, 293.66, 277.18, 220.0],
      bass: [110.0, 0, 146.83, 0, 130.81, 0, 110.0, 0],
    },
    {
      // Level 4: Dragon's Shadow (tense creeping stealth ostinato)
      stepDur: 0.35,
      wave: "triangle",
      bassWave: "sawtooth",
      melody: [261.63, 277.18, 392.0, 349.23, 311.13, 293.66, 196.0, 261.63],
      bass: [130.81, 0, 98.0, 0, 116.54, 0, 98.0, 0],
    },
    {
      // Level 5: Inferno Chamber (urgent dramatic volcanic sanctum)
      stepDur: 0.3,
      wave: "sawtooth",
      bassWave: "triangle",
      melody: [293.66, 440.0, 466.16, 554.37, 587.33, 466.16, 440.0, 349.23],
      bass: [146.83, 146.83, 116.54, 0, 138.59, 0, 110.0, 110.0],
    },
  ];

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.outputNode = null;
      this.ambienceGain = null;
      this.ambienceNodes = null;
      this.ambienceActive = false;
      this.ambienceLevel = 0;
      this.musicEnabled = true;
      this.musicActive = false;
      this.musicLevel = 0;
      this.musicStep = 0;
      this.musicTimer = 0;
      this.dripTimer = 2.4;
      this.lastPlayed = new Map();
      this.volume = 0.75;
      this.muted = false;
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

        if (typeof this.ctx.createDynamicsCompressor === "function") {
          const comp = this.ctx.createDynamicsCompressor();
          comp.threshold.setValueAtTime(-16, this.ctx.currentTime);
          comp.knee.setValueAtTime(18, this.ctx.currentTime);
          comp.ratio.setValueAtTime(6, this.ctx.currentTime);
          comp.attack.setValueAtTime(0.005, this.ctx.currentTime);
          comp.release.setValueAtTime(0.15, this.ctx.currentTime);
          this.masterGain.connect(comp);
          comp.connect(this.ctx.destination);
        } else {
          this.masterGain.connect(this.ctx.destination);
        }
        this.musicGain.connect(this.masterGain);
        this.outputNode = this.masterGain;
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => { });
      }
      return this.ctx;
    }

    canPlay(channel, minGapSec = 0.08) {
      if (this.muted) return false;
      const nowSec = performance.now() / 1000;
      const prev = this.lastPlayed.get(channel) ?? -Infinity;
      if (nowSec - prev < minGapSec) return false;
      this.lastPlayed.set(channel, nowSec);
      return true;
    }

    startAmbienceNodes() {
      const ac = this.ensureContext();
      if (!ac || this.ambienceNodes) return;

      const filter = ac.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(210, ac.currentTime);

      const ambGain = ac.createGain();
      ambGain.gain.setValueAtTime(0.0001, ac.currentTime);

      const baseFreq = Math.max(42, 58 - this.ambienceLevel * 3.5);
      const oscA = ac.createOscillator();
      oscA.type = "sine";
      oscA.frequency.setValueAtTime(baseFreq, ac.currentTime);

      const oscB = ac.createOscillator();
      oscB.type = "triangle";
      oscB.frequency.setValueAtTime(baseFreq * 1.498, ac.currentTime);

      const oscBGain = ac.createGain();
      oscBGain.gain.setValueAtTime(0.35, ac.currentTime);

      const lfo = ac.createOscillator();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(0.14, ac.currentTime);
      const lfoGain = ac.createGain();
      lfoGain.gain.setValueAtTime(45, ac.currentTime);

      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      oscA.connect(filter);
      oscB.connect(oscBGain);
      oscBGain.connect(filter);
      filter.connect(ambGain);
      ambGain.connect(this.outputNode || ac.destination);

      oscA.start();
      oscB.start();
      lfo.start();

      this.ambienceGain = ambGain;
      this.ambienceNodes = { oscA, oscB, lfo, filter };
    }

    setAmbienceActive(active, levelIndex = this.ambienceLevel) {
      this.ambienceActive = active;
      this.ambienceLevel = levelIndex;
      if (this.muted || !active) {
        if (this.ctx && this.ambienceGain) {
          const now = this.ctx.currentTime;
          this.ambienceGain.gain.cancelScheduledValues(now);
          this.ambienceGain.gain.setTargetAtTime(0.0001, now, 0.18);
        }
        return;
      }

      const ac = this.ensureContext();
      if (!ac) return;
      this.startAmbienceNodes();
      if (this.ambienceNodes && this.ambienceGain) {
        const now = ac.currentTime;
        const baseFreq = Math.max(42, 58 - levelIndex * 3.5);
        this.ambienceNodes.oscA.frequency.setTargetAtTime(baseFreq, now, 0.35);
        this.ambienceNodes.oscB.frequency.setTargetAtTime(baseFreq * 1.498, now, 0.35);
        this.ambienceGain.gain.cancelScheduledValues(now);
        this.ambienceGain.gain.setTargetAtTime(0.042, now, 0.45);
      }
    }

    duckAmbience(durationSec = 0.8) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      if (this.ambienceGain && this.ambienceActive) {
        this.ambienceGain.gain.cancelScheduledValues(now);
        this.ambienceGain.gain.setTargetAtTime(0.01, now, 0.05);
        this.ambienceGain.gain.setTargetAtTime(0.042, now + durationSec, 0.35);
      }
      if (this.musicGain && this.musicActive && this.musicEnabled) {
        this.musicGain.gain.cancelScheduledValues(now);
        this.musicGain.gain.setTargetAtTime(0.14, now, 0.05);
        this.musicGain.gain.setTargetAtTime(0.55, now + durationSec, 0.35);
      }
    }

    setMusicActive(active, levelIndex = this.musicLevel, resetPhrase = false) {
      const levelChanged = levelIndex !== this.musicLevel;
      this.musicActive = active;
      this.musicLevel = levelIndex;
      if (resetPhrase || levelChanged) {
        this.musicStep = 0;
        this.musicTimer = 0.08;
      }

      if (this.muted || !this.musicEnabled || !active) {
        if (this.ctx && this.musicGain) {
          const now = this.ctx.currentTime;
          this.musicGain.gain.cancelScheduledValues(now);
          this.musicGain.gain.setTargetAtTime(0.0001, now, 0.12);
        }
        return;
      }

      const ac = this.ensureContext();
      if (ac && this.musicGain) {
        const now = ac.currentTime;
        this.musicGain.gain.cancelScheduledValues(now);
        this.musicGain.gain.setTargetAtTime(0.55, now, 0.28);
      }
    }

    setAudioActive(active, levelIndex = this.ambienceLevel, resetMusic = false) {
      this.setAmbienceActive(active, levelIndex);
      this.setMusicActive(active, levelIndex, resetMusic);
    }

    tickMusic(dt) {
      if (!this.musicActive || !this.musicEnabled || this.muted) return;
      const theme = MUSIC_THEMES[this.musicLevel % MUSIC_THEMES.length];
      this.musicTimer -= dt;
      if (this.musicTimer <= 0) {
        this.musicTimer += theme.stepDur;
        const idx = this.musicStep % theme.melody.length;
        const note = theme.melody[idx];
        const bass = theme.bass[idx];
        if (note > 0) {
          this.playTone(note, theme.stepDur * 0.92, theme.wave, 0.048, null, 0, this.musicGain);
        }
        if (bass > 0) {
          this.playTone(bass, theme.stepDur * 1.45, theme.bassWave, 0.036, null, 0, this.musicGain);
        }
        this.musicStep = (this.musicStep + 1) % theme.melody.length;
      }
    }

    tickAmbience(dt) {
      if (!this.ambienceActive || this.muted) return;
      this.dripTimer -= dt;
      if (this.dripTimer <= 0) {
        this.dripTimer = 3.2 + Math.random() * 3.4;
        if (this.canPlay("drip", 2.5)) {
          const pitch = 740 + Math.random() * 440;
          this.playTone(pitch, 0.11, "sine", 0.022, pitch * 1.38);
        }
      }
    }

    setVolume(value) {
      this.volume = Math.max(0, Math.min(1, value));
      if (this.ctx && this.masterGain && !this.muted) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(Math.max(0.0001, this.volume), now, 0.03);
      }
      return this.volume;
    }

    toggleMusic() {
      this.musicEnabled = !this.musicEnabled;
      if (!this.musicEnabled) {
        this.setMusicActive(false, this.musicLevel, false);
      } else if (!this.muted && state.mode === "playing") {
        this.ensureContext();
        this.setMusicActive(true, state.levelIndex, false);
      }
      return this.musicEnabled;
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(this.muted ? 0.0001 : Math.max(0.0001, this.volume), now, 0.04);
      }
      if (this.muted) {
        this.setAudioActive(false, this.ambienceLevel, false);
      } else {
        this.ensureContext();
        if (state.mode === "playing") {
          this.setAudioActive(true, state.levelIndex, false);
        }
      }
      return this.muted;
    }

    playTone(freq, duration, type = "sine", volume = 0.1, slideTo = null, delay = 0, targetNode = null) {
      const ac = this.ensureContext();
      if (!ac) return;
      const now = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(targetNode || this.outputNode || ac.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playStep(loud = false) {
      if (!this.canPlay("step", 0.18)) return;
      this.playTone(loud ? 170 : 105, loud ? 0.09 : 0.05, "triangle", loud ? 0.08 : 0.028, 55);
    }

    playTrap(kind) {
      if (!this.canPlay("trap", 0.22)) return;
      if (kind === "puddle") {
        this.playTone(320, 0.12, "sine", 0.075, 590, 0);
        this.playTone(480, 0.1, "sine", 0.045, 290, 0.05);
      } else {
        this.playTone(230, 0.07, "square", 0.06, 90, 0);
        this.playTone(155, 0.08, "triangle", 0.065, 65, 0.03);
      }
    }

    playDash() {
      if (!this.canPlay("dash", 0.25)) return;
      this.playTone(280, 0.16, "sine", 0.08, 95);
      this.playTone(410, 0.11, "triangle", 0.035, 160, 0.02);
    }

    playGem() {
      if (!this.canPlay("gem", 0.1)) return;
      this.playTone(587.33, 0.14, "sine", 0.1, null, 0);
      this.playTone(880.0, 0.18, "triangle", 0.09, null, 0.055);
      this.playTone(1174.66, 0.24, "sine", 0.085, null, 0.11);
      this.playTone(1760.0, 0.22, "sine", 0.045, null, 0.16);
    }

    playUnlock() {
      if (!this.canPlay("unlock", 0.4)) return;
      this.duckAmbience(0.6);
      this.playTone(392.0, 0.22, "triangle", 0.1, null, 0);
      this.playTone(523.25, 0.24, "triangle", 0.1, null, 0.09);
      this.playTone(783.99, 0.38, "sine", 0.11, null, 0.18);
    }

    playStir() {
      if (!this.canPlay("stir", 1.2)) return;
      this.playTone(88, 0.42, "sawtooth", 0.055, 64, 0);
      this.playTone(124, 0.3, "triangle", 0.04, 82, 0.06);
    }

    playSnore() {
      if (!this.canPlay("snore", 2.2)) return;
      this.playTone(74, 0.55, "sawtooth", 0.038, 52);
    }

    playRoar() {
      if (!this.canPlay("roar", 0.8)) return;
      this.duckAmbience(1.1);
      this.playTone(145, 0.68, "sawtooth", 0.15, 44, 0);
      this.playTone(96, 0.74, "square", 0.09, 36, 0.05);
      this.playTone(210, 0.35, "sawtooth", 0.06, 72, 0.08);
    }

    playFire() {
      if (!this.canPlay("fire", 0.35)) return;
      this.playTone(230, 0.24, "sawtooth", 0.08, 72);
    }

    playPause(isPaused) {
      if (!this.canPlay("ui", 0.12)) return;
      this.playTone(isPaused ? 440 : 340, 0.09, "sine", 0.055, isPaused ? 310 : 510);
    }

    playWin() {
      if (!this.canPlay("end", 0.6)) return;
      this.duckAmbience(1.4);
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.34, "triangle", 0.1, null, idx * 0.095);
        this.playTone(n * 0.5, 0.34, "sine", 0.045, null, idx * 0.095);
      });
    }

    playDefeat() {
      if (!this.canPlay("end", 0.6)) return;
      this.duckAmbience(1.2);
      this.playTone(210, 0.28, "sawtooth", 0.11, 125, 0);
      this.playTone(145, 0.46, "sawtooth", 0.11, 54, 0.18);
      this.playTone(92, 0.52, "triangle", 0.07, 42, 0.22);
    }
  }

  const sfx = new SoundEngine();

  // ---------------------------------------------------------------------------
  // Level Definitions
  // ---------------------------------------------------------------------------
  const LEVELS = [
    {
      name: "The Whispering Hollow",
      hint: "Collect all 4 relics to unseal the Runic Gate. Hold Shift near bones or the Wyrm.",
      playerStart: { x: 96, y: 500 },
      dragon: {
        x: 485,
        y: 295,
        radius: 56,
        listenRadius: 215,
        stirPeriod: 9.5,
        stirDuration: 2.6,
        facing: Math.PI * 0.85,
      },
      exit: { x: 874, y: 96, radius: 28 },
      walls: [],
      pillars: [
        { x: 240, y: 185, r: 34 },
        { x: 265, y: 420, r: 32 },
        { x: 485, y: 118, r: 30 },
        { x: 695, y: 235, r: 36 },
        { x: 680, y: 445, r: 34 },
      ],
      noiseTraps: [
        { x: 195, y: 315, r: 28, kind: "bones" },
        { x: 375, y: 220, r: 30, kind: "puddle" },
        { x: 585, y: 392, r: 30, kind: "bones" },
        { x: 760, y: 325, r: 28, kind: "puddle" },
      ],
      gems: [
        { x: 115, y: 105, value: 100, color: "#46e0c2" },
        { x: 485, y: 500, value: 150, color: "#ffd25a" },
        { x: 610, y: 170, value: 200, color: "#ff6b8b" },
        { x: 850, y: 495, value: 150, color: "#78a6ff" },
      ],
      crystals: [
        { x: 74, y: 230, color: "#46e0c2", size: 15 },
        { x: 350, y: 66, color: "#78a6ff", size: 14 },
        { x: 896, y: 245, color: "#46e0c2", size: 16 },
        { x: 380, y: 542, color: "#c58bff", size: 14 },
        { x: 165, y: 58, color: "#46e0c2", size: 13 },
        { x: 645, y: 64, color: "#78a6ff", size: 15 },
        { x: 62, y: 395, color: "#c58bff", size: 13 },
        { x: 902, y: 410, color: "#78a6ff", size: 14 },
        { x: 745, y: 546, color: "#46e0c2", size: 15 },
      ],
    },
    {
      name: "The Crystal Abyss",
      hint: "Rock ridges block dragonfire. Watch the Wyrm's amber eyes when it stirs!",
      playerStart: { x: 96, y: 300 },
      dragon: {
        x: 510,
        y: 300,
        radius: 60,
        listenRadius: 235,
        stirPeriod: 8.2,
        stirDuration: 2.8,
        facing: Math.PI,
      },
      exit: { x: 874, y: 300, radius: 28 },
      walls: [
        { x: 245, y: 34, w: 32, h: 175 },
        { x: 245, y: 391, w: 32, h: 175 },
        { x: 715, y: 175, w: 32, h: 250 },
      ],
      pillars: [
        { x: 390, y: 165, r: 30 },
        { x: 390, y: 435, r: 30 },
        { x: 615, y: 145, r: 28 },
        { x: 615, y: 455, r: 28 },
      ],
      noiseTraps: [
        { x: 180, y: 215, r: 27, kind: "puddle" },
        { x: 345, y: 300, r: 30, kind: "bones" },
        { x: 510, y: 450, r: 28, kind: "bones" },
        { x: 790, y: 115, r: 28, kind: "puddle" },
        { x: 790, y: 485, r: 28, kind: "bones" },
      ],
      gems: [
        { x: 118, y: 98, value: 150, color: "#46e0c2" },
        { x: 118, y: 502, value: 150, color: "#78a6ff" },
        { x: 470, y: 92, value: 200, color: "#ffd25a" },
        { x: 470, y: 508, value: 200, color: "#ff6b8b" },
        { x: 632, y: 300, value: 300, color: "#ff9248" },
      ],
      crystals: [
        { x: 262, y: 120, color: "#78a6ff", size: 16 },
        { x: 262, y: 480, color: "#46e0c2", size: 16 },
        { x: 730, y: 300, color: "#c58bff", size: 18 },
        { x: 892, y: 120, color: "#46e0c2", size: 14 },
      ],
      hazards: [
        { ax: 185, ay: 115, bx: 185, by: 485, r: 14, speed: 0.98, phase: 0.0 },
        { ax: 805, ay: 135, bx: 805, by: 465, r: 14, speed: 1.05, phase: 2.2 },
      ],
    },
    {
      name: "The Hoard Sanctum",
      hint: "Three vault sentinels guard the inner hoard. Use cover and sneak past the Wyrm.",
      playerStart: { x: 96, y: 96 },
      dragon: {
        x: 485,
        y: 305,
        radius: 64,
        listenRadius: 250,
        stirPeriod: 7.0,
        stirDuration: 3.0,
        facing: -Math.PI * 0.72,
      },
      exit: { x: 874, y: 504, radius: 28 },
      walls: [
        { x: 210, y: 195, w: 120, h: 30 },
        { x: 625, y: 375, w: 120, h: 30 },
      ],
      pillars: [
        { x: 185, y: 448, r: 32 },
        { x: 410, y: 125, r: 28 },
        { x: 755, y: 155, r: 34 },
        { x: 545, y: 475, r: 30 },
      ],
      noiseTraps: [
        { x: 285, y: 112, r: 28, kind: "bones" },
        { x: 310, y: 325, r: 32, kind: "puddle" },
        { x: 485, y: 180, r: 28, kind: "bones" },
        { x: 655, y: 245, r: 32, kind: "bones" },
        { x: 415, y: 465, r: 30, kind: "puddle" },
        { x: 765, y: 425, r: 28, kind: "bones" },
      ],
      gems: [
        { x: 108, y: 504, value: 200, color: "#78a6ff" },
        { x: 382, y: 295, value: 300, color: "#ffd25a" },
        { x: 595, y: 280, value: 300, color: "#ff6b8b" },
        { x: 850, y: 105, value: 250, color: "#46e0c2" },
        { x: 485, y: 528, value: 250, color: "#c58bff" },
      ],
      crystals: [
        { x: 270, y: 210, color: "#ff9248", size: 15 },
        { x: 685, y: 390, color: "#46e0c2", size: 15 },
        { x: 896, y: 310, color: "#c58bff", size: 17 },
        { x: 70, y: 330, color: "#78a6ff", size: 14 },
      ],
      hazards: [
        { ax: 155, ay: 220, bx: 155, by: 380, r: 14, speed: 1.12, phase: 0.3 },
        { ax: 325, ay: 78, bx: 665, by: 78, r: 14, speed: 1.18, phase: 1.5 },
        { ax: 785, ay: 235, bx: 785, by: 435, r: 14, speed: 1.16, phase: 2.6 },
      ],
    },
    {
      name: "Dragon's Shadow",
      hint: "Four shadow sentinels stalk these obsidian halls. Use the bridges and sneak past the Wyrm.",
      playerStart: { x: 86, y: 510 },
      dragon: {
        x: 480,
        y: 300,
        radius: 66,
        listenRadius: 265,
        stirPeriod: 6.0,
        stirDuration: 3.1,
        facing: Math.PI * 0.75,
      },
      exit: { x: 874, y: 92, radius: 28 },
      walls: [
        { x: 205, y: 34, w: 30, h: 195 },
        { x: 205, y: 375, w: 30, h: 191 },
        { x: 725, y: 34, w: 30, h: 195 },
        { x: 725, y: 375, w: 30, h: 191 },
        { x: 355, y: 150, w: 250, h: 28 },
        { x: 355, y: 422, w: 250, h: 28 },
      ],
      pillars: [
        { x: 295, y: 105, r: 26 },
        { x: 295, y: 495, r: 26 },
        { x: 665, y: 105, r: 26 },
        { x: 665, y: 495, r: 26 },
      ],
      noiseTraps: [
        { x: 120, y: 295, r: 28, kind: "bones" },
        { x: 295, y: 300, r: 30, kind: "puddle" },
        { x: 480, y: 92, r: 28, kind: "bones" },
        { x: 480, y: 508, r: 28, kind: "puddle" },
        { x: 665, y: 300, r: 30, kind: "bones" },
        { x: 835, y: 300, r: 28, kind: "puddle" },
      ],
      gems: [
        { x: 105, y: 95, value: 250, color: "#c58bff" },
        { x: 480, y: 92, value: 300, color: "#46e0c2" },
        { x: 480, y: 508, value: 300, color: "#78a6ff" },
        { x: 382, y: 300, value: 350, color: "#ffd25a" },
        { x: 578, y: 300, value: 350, color: "#ff6b8b" },
        { x: 865, y: 505, value: 250, color: "#ff9248" },
      ],
      crystals: [
        { x: 64, y: 195, color: "#c58bff", size: 16 },
        { x: 220, y: 130, color: "#78a6ff", size: 14 },
        { x: 480, y: 164, color: "#c58bff", size: 15 },
        { x: 480, y: 436, color: "#46e0c2", size: 15 },
        { x: 740, y: 470, color: "#c58bff", size: 14 },
        { x: 896, y: 405, color: "#78a6ff", size: 16 },
      ],
      hazards: [
        { ax: 135, ay: 145, bx: 135, by: 455, r: 14, speed: 1.26, phase: 0.0 },
        { ax: 345, ay: 92, bx: 615, by: 92, r: 14, speed: 1.34, phase: 1.1 },
        { ax: 345, ay: 508, bx: 615, by: 508, r: 14, speed: 1.34, phase: 2.7 },
        { ax: 825, ay: 145, bx: 825, by: 455, r: 14, speed: 1.3, phase: 0.8 },
      ],
    },
    {
      name: "Inferno Chamber",
      hint: "Final Chamber! Slip past 5 inferno sentinels and claim the Wyrm's core hoard.",
      playerStart: { x: 84, y: 300 },
      dragon: {
        x: 485,
        y: 300,
        radius: 68,
        listenRadius: 280,
        stirPeriod: 5.0,
        stirDuration: 3.2,
        facing: Math.PI,
      },
      exit: { x: 876, y: 300, radius: 28 },
      walls: [
        { x: 185, y: 120, w: 28, h: 145 },
        { x: 185, y: 335, w: 28, h: 145 },
        { x: 755, y: 120, w: 28, h: 145 },
        { x: 755, y: 335, w: 28, h: 145 },
      ],
      pillars: [
        { x: 325, y: 130, r: 28 },
        { x: 325, y: 470, r: 28 },
        { x: 485, y: 105, r: 26 },
        { x: 485, y: 495, r: 26 },
        { x: 645, y: 130, r: 28 },
        { x: 645, y: 470, r: 28 },
      ],
      noiseTraps: [
        { x: 268, y: 300, r: 28, kind: "bones" },
        { x: 345, y: 225, r: 26, kind: "bones" },
        { x: 345, y: 375, r: 26, kind: "bones" },
        { x: 485, y: 185, r: 26, kind: "bones" },
        { x: 485, y: 415, r: 26, kind: "bones" },
        { x: 625, y: 225, r: 26, kind: "bones" },
        { x: 625, y: 375, r: 26, kind: "bones" },
      ],
      gems: [
        { x: 112, y: 90, value: 300, color: "#ff9248" },
        { x: 112, y: 510, value: 300, color: "#ffd25a" },
        { x: 485, y: 58, value: 350, color: "#ff6b8b" },
        { x: 485, y: 542, value: 350, color: "#c58bff" },
        { x: 695, y: 300, value: 400, color: "#46e0c2" },
        { x: 855, y: 92, value: 350, color: "#78a6ff" },
      ],
      crystals: [
        { x: 70, y: 195, color: "#ff6b2e", size: 16 },
        { x: 70, y: 405, color: "#ffd25a", size: 16 },
        { x: 200, y: 200, color: "#ff9248", size: 15 },
        { x: 770, y: 400, color: "#ff9248", size: 15 },
        { x: 896, y: 190, color: "#ff6b2e", size: 16 },
        { x: 896, y: 410, color: "#ffd25a", size: 16 },
      ],
      hazards: [
        { ax: 135, ay: 135, bx: 135, by: 465, r: 14, speed: 1.48, phase: 0.0 },
        { ax: 265, ay: 185, bx: 265, by: 415, r: 14, speed: 1.55, phase: 1.6 },
        { ax: 380, ay: 185, bx: 590, by: 185, r: 14, speed: 1.6, phase: 0.7 },
        { ax: 380, ay: 415, bx: 590, by: 415, r: 14, speed: 1.6, phase: 2.3 },
        { ax: 825, ay: 130, bx: 825, by: 470, r: 14, speed: 1.52, phase: 1.1 },
      ],
    },
  ];

  // ---------------------------------------------------------------------------
  // Per-Level Lighting Profiles & Decorative Wall Torches (Levels 1-5)
  // ---------------------------------------------------------------------------
  const LEVEL_LIGHTING = [
    {
      // Level 1: The Whispering Hollow (cool misty teal & warm lantern)
      lanternRadius: 430,
      lanternCore: "rgba(255, 212, 130, 0.14)",
      midShade: "rgba(7, 12, 22, 0.22)",
      edgeShade: "rgba(3, 6, 12, 0.62)",
      dragonColor: "255, 115, 50",
      torchColor: "255, 165, 72",
      torches: [
        { x: 42, y: 455 },
        { x: 42, y: 120 },
        { x: 918, y: 165 },
        { x: 918, y: 480 },
      ],
    },
    {
      // Level 2: The Crystal Abyss (deep sapphire bioluminescence)
      lanternRadius: 410,
      lanternCore: "rgba(180, 225, 255, 0.13)",
      midShade: "rgba(5, 10, 24, 0.28)",
      edgeShade: "rgba(2, 5, 16, 0.68)",
      dragonColor: "255, 95, 45",
      torchColor: "110, 195, 255",
      torches: [
        { x: 42, y: 185 },
        { x: 42, y: 415 },
        { x: 918, y: 185 },
        { x: 918, y: 415 },
      ],
    },
    {
      // Level 3: The Hoard Sanctum (gilded amber vault glow)
      lanternRadius: 405,
      lanternCore: "rgba(255, 200, 100, 0.15)",
      midShade: "rgba(12, 9, 14, 0.26)",
      edgeShade: "rgba(6, 4, 9, 0.66)",
      dragonColor: "255, 130, 45",
      torchColor: "255, 185, 75",
      torches: [
        { x: 160, y: 42 },
        { x: 640, y: 42 },
        { x: 310, y: 558 },
        { x: 785, y: 558 },
      ],
    },
    {
      // Level 4: Dragon's Shadow (deep violet-obsidian twilight, tighter lantern)
      lanternRadius: 360,
      lanternCore: "rgba(220, 185, 255, 0.13)",
      midShade: "rgba(10, 6, 22, 0.34)",
      edgeShade: "rgba(3, 2, 10, 0.76)",
      dragonColor: "215, 75, 195",
      torchColor: "185, 115, 255",
      torches: [
        { x: 42, y: 465 },
        { x: 480, y: 42 },
        { x: 480, y: 558 },
        { x: 918, y: 135 },
      ],
    },
    {
      // Level 5: Inferno Chamber (volcanic crimson heat & blazing braziers)
      lanternRadius: 385,
      lanternCore: "rgba(255, 165, 85, 0.16)",
      midShade: "rgba(22, 7, 7, 0.28)",
      edgeShade: "rgba(10, 2, 3, 0.70)",
      dragonColor: "255, 75, 25",
      torchColor: "255, 110, 35",
      torches: [
        { x: 42, y: 145 },
        { x: 42, y: 455 },
        { x: 325, y: 42 },
        { x: 645, y: 42 },
        { x: 325, y: 558 },
        { x: 918, y: 455 },
      ],
    },
  ];

  // ---------------------------------------------------------------------------
  // Pre-rendered Cavern Floor Texture (for fast 60 FPS rendering)
  // ---------------------------------------------------------------------------
  const floorCanvas = document.createElement("canvas");
  floorCanvas.width = WIDTH;
  floorCanvas.height = HEIGHT;
  const floorCtx = floorCanvas.getContext("2d");

  function buildFloorTexture() {
    floorCtx.fillStyle = "#121520";
    floorCtx.fillRect(0, 0, WIDTH, HEIGHT);

    // Subtle stone flagstones / mottled cave floor
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 420; i++) {
      const x = rand() * WIDTH;
      const y = rand() * HEIGHT;
      const r = 10 + rand() * 38;
      const shade = rand() > 0.5 ? "rgba(255,255,255,0.018)" : "rgba(0,0,0,0.14)";
      floorCtx.fillStyle = shade;
      floorCtx.beginPath();
      floorCtx.ellipse(x, y, r, r * (0.55 + rand() * 0.45), rand() * Math.PI, 0, Math.PI * 2);
      floorCtx.fill();
    }

    // Subtle floor cracks
    floorCtx.strokeStyle = "rgba(0, 0, 0, 0.26)";
    floorCtx.lineWidth = 1.2;
    for (let i = 0; i < 55; i++) {
      let cx = rand() * WIDTH;
      let cy = rand() * HEIGHT;
      floorCtx.beginPath();
      floorCtx.moveTo(cx, cy);
      for (let seg = 0; seg < 4; seg++) {
        cx += (rand() - 0.5) * 44;
        cy += (rand() - 0.5) * 44;
        floorCtx.lineTo(cx, cy);
      }
      floorCtx.stroke();
    }
  }
  buildFloorTexture();

  // Dedicated rich stone cavern floor for Level 1 (The Whispering Hollow)
  const floorCanvasL1 = document.createElement("canvas");
  floorCanvasL1.width = WIDTH;
  floorCanvasL1.height = HEIGHT;
  const floorCtxL1 = floorCanvasL1.getContext("2d");

  function buildLevel1FloorTexture() {
    const bgGrad = floorCtxL1.createRadialGradient(WIDTH * 0.5, HEIGHT * 0.5, 90, WIDTH * 0.5, HEIGHT * 0.5, WIDTH * 0.62);
    bgGrad.addColorStop(0, "#171c2b");
    bgGrad.addColorStop(0.65, "#111521");
    bgGrad.addColorStop(1, "#0a0c14");
    floorCtxL1.fillStyle = bgGrad;
    floorCtxL1.fillRect(0, 0, WIDTH, HEIGHT);

    let seed = 8843;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Irregular subterranean flagstone slabs
    for (let i = 0; i < 160; i++) {
      const sx = WALL_MARGIN + rand() * (WIDTH - WALL_MARGIN * 2);
      const sy = WALL_MARGIN + rand() * (HEIGHT - WALL_MARGIN * 2);
      const sw = 26 + rand() * 44;
      const sh = 18 + rand() * 34;
      const rot = (rand() - 0.5) * 0.5;
      floorCtxL1.save();
      floorCtxL1.translate(sx, sy);
      floorCtxL1.rotate(rot);
      floorCtxL1.fillStyle = rand() > 0.48 ? "rgba(255, 255, 255, 0.024)" : "rgba(0, 0, 0, 0.16)";
      floorCtxL1.strokeStyle = "rgba(0, 0, 0, 0.24)";
      floorCtxL1.lineWidth = 1;
      roundedRectPath(floorCtxL1, -sw / 2, -sh / 2, sw, sh, 6);
      floorCtxL1.fill();
      floorCtxL1.stroke();
      floorCtxL1.restore();
    }

    // Damp cave moss & mineral mottling near cavern edges
    for (let i = 0; i < 260; i++) {
      const x = rand() * WIDTH;
      const y = rand() * HEIGHT;
      const r = 8 + rand() * 28;
      const nearEdge = x < 140 || x > WIDTH - 140 || y < 110 || y > HEIGHT - 110;
      floorCtxL1.fillStyle = nearEdge && rand() > 0.45
        ? "rgba(45, 110, 95, 0.045)"
        : rand() > 0.5
          ? "rgba(130, 155, 200, 0.022)"
          : "rgba(0, 0, 0, 0.18)";
      floorCtxL1.beginPath();
      floorCtxL1.ellipse(x, y, r, r * (0.5 + rand() * 0.45), rand() * Math.PI, 0, Math.PI * 2);
      floorCtxL1.fill();
    }

    // Fine mineral flecks & pebbles
    for (let i = 0; i < 240; i++) {
      const x = WALL_MARGIN + rand() * (WIDTH - WALL_MARGIN * 2);
      const y = WALL_MARGIN + rand() * (HEIGHT - WALL_MARGIN * 2);
      floorCtxL1.fillStyle = rand() > 0.72 ? "rgba(180, 210, 240, 0.08)" : "rgba(10, 12, 18, 0.36)";
      floorCtxL1.beginPath();
      floorCtxL1.arc(x, y, 0.9 + rand() * 1.9, 0, Math.PI * 2);
      floorCtxL1.fill();
    }

    // Deep branching stone fissures
    floorCtxL1.strokeStyle = "rgba(4, 6, 10, 0.42)";
    floorCtxL1.lineWidth = 1.3;
    for (let i = 0; i < 64; i++) {
      let cx = rand() * WIDTH;
      let cy = rand() * HEIGHT;
      floorCtxL1.beginPath();
      floorCtxL1.moveTo(cx, cy);
      for (let seg = 0; seg < 4; seg++) {
        cx += (rand() - 0.5) * 46;
        cy += (rand() - 0.5) * 46;
        floorCtxL1.lineTo(cx, cy);
      }
      floorCtxL1.stroke();
    }

    // Subtle carved stone ring around the central dragon hollow
    floorCtxL1.strokeStyle = "rgba(215, 165, 85, 0.08)";
    floorCtxL1.lineWidth = 2;
    floorCtxL1.beginPath();
    floorCtxL1.arc(485, 295, 128, 0, Math.PI * 2);
    floorCtxL1.stroke();
  }
  buildLevel1FloorTexture();

  // Themed pre-rendered floors for Level 4 (Dragon's Shadow) and Level 5 (Inferno Chamber)
  function buildThemedFloorCanvas(theme) {
    const off = document.createElement("canvas");
    off.width = WIDTH;
    off.height = HEIGHT;
    const fctx = off.getContext("2d");

    const bgGrad = fctx.createRadialGradient(WIDTH * 0.5, HEIGHT * 0.5, 80, WIDTH * 0.5, HEIGHT * 0.5, WIDTH * 0.62);
    bgGrad.addColorStop(0, theme.centerColor);
    bgGrad.addColorStop(0.65, theme.midColor);
    bgGrad.addColorStop(1, theme.edgeColor);
    fctx.fillStyle = bgGrad;
    fctx.fillRect(0, 0, WIDTH, HEIGHT);

    let seed = theme.seed;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 360; i++) {
      const x = rand() * WIDTH;
      const y = rand() * HEIGHT;
      const r = 10 + rand() * 36;
      fctx.fillStyle = rand() > 0.5 ? theme.patchLight : theme.patchDark;
      fctx.beginPath();
      fctx.ellipse(x, y, r, r * (0.55 + rand() * 0.4), rand() * Math.PI, 0, Math.PI * 2);
      fctx.fill();
    }

    fctx.strokeStyle = theme.crackColor;
    fctx.lineWidth = theme.crackWidth;
    for (let i = 0; i < 58; i++) {
      let cx = rand() * WIDTH;
      let cy = rand() * HEIGHT;
      fctx.beginPath();
      fctx.moveTo(cx, cy);
      for (let seg = 0; seg < 4; seg++) {
        cx += (rand() - 0.5) * 48;
        cy += (rand() - 0.5) * 48;
        fctx.lineTo(cx, cy);
      }
      fctx.stroke();
    }

    if (theme.ringColor) {
      fctx.strokeStyle = theme.ringColor;
      fctx.lineWidth = 2;
      fctx.beginPath();
      fctx.arc(WIDTH * 0.5, HEIGHT * 0.5, 136, 0, Math.PI * 2);
      fctx.stroke();
    }
    return off;
  }

  const floorCanvasL4 = buildThemedFloorCanvas({
    seed: 6197,
    centerColor: "#171326",
    midColor: "#100d1b",
    edgeColor: "#08060f",
    patchLight: "rgba(155, 120, 230, 0.025)",
    patchDark: "rgba(0, 0, 0, 0.22)",
    crackColor: "rgba(110, 75, 185, 0.22)",
    crackWidth: 1.3,
    ringColor: "rgba(175, 130, 255, 0.08)",
  });

  const floorCanvasL5 = buildThemedFloorCanvas({
    seed: 9371,
    centerColor: "#241211",
    midColor: "#180b0b",
    edgeColor: "#0c0506",
    patchLight: "rgba(255, 115, 50, 0.03)",
    patchDark: "rgba(0, 0, 0, 0.25)",
    crackColor: "rgba(255, 92, 32, 0.3)",
    crackWidth: 1.6,
    ringColor: "rgba(255, 120, 45, 0.14)",
  });

  // ---------------------------------------------------------------------------
  // Game State
  // ---------------------------------------------------------------------------
  const input = {
    keys: new Set(),
    touchSneak: false,
    joyX: 0,
    joyY: 0,
    joyPointerId: null,
  };

  const BEST_SCORE_STORAGE_KEY = "dragon_cave_best_score_v1";

  function loadBestScore() {
    try {
      if (typeof localStorage === "undefined") return 0;
      const raw = localStorage.getItem(BEST_SCORE_STORAGE_KEY);
      const parsed = Number(raw);
      return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
    } catch (_) {
      return 0;
    }
  }

  function saveBestScore(value) {
    try {
      if (typeof localStorage === "undefined") return;
      const safeVal = Math.max(0, Math.floor(Number(value) || 0));
      localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(safeVal));
    } catch (_) {
      // Ignore storage quota or private-mode restrictions
    }
  }

  function clearBestScore() {
    state.bestScore = 0;
    state.newRecordThisRun = false;
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem(BEST_SCORE_STORAGE_KEY);
      }
    } catch (_) {
      // Ignore storage errors
    }
    updateHud();
  }

  const state = {
    mode: "start", // "start" | "playing" | "paused" | "levelComplete" | "gameover" | "victory"
    levelIndex: 0,
    score: 0,
    bestScore: loadBestScore(),
    newRecordThisRun: false,
    displayScore: 0,
    scoreBumpTimer: 0,
    scoreDeltaTimer: 0,
    lastScoreDelta: 0,
    totalRelicsCollected: 0,
    levelStartScore: 0,
    levelStartRelics: 0,
    levelStartTime: 0,
    confirmReturnMode: "playing",
    lastStealthBonus: 0,
    elapsedTime: 0,
    time: 0,
    cameraShake: 0,
    player: null,
    dragon: null,
    level: null,
    gems: [],
    hazards: [],
    fireballs: [],
    particles: [],
    floatingTexts: [],
    noiseRings: [],
    zzzTimers: 0,
    ambientDust: [],
    bannerText: "",
    bannerTimer: 0,
  };

  // Seed ambient cavern dust motes
  for (let i = 0; i < 42; i++) {
    state.ambientDust.push({
      x: Math.random() * WIDTH,
      y: Math.random() * HEIGHT,
      vx: (Math.random() - 0.5) * 10,
      vy: -4 - Math.random() * 10,
      size: 1 + Math.random() * 2,
      alpha: 0.15 + Math.random() * 0.35,
    });
  }

  function roundedRectPath(context, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    context.beginPath();
    context.moveTo(x + rad, y);
    context.lineTo(x + w - rad, y);
    context.quadraticCurveTo(x + w, y, x + w, y + rad);
    context.lineTo(x + w, y + h - rad);
    context.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    context.lineTo(x + rad, y + h);
    context.quadraticCurveTo(x, y + h, x, y + h - rad);
    context.lineTo(x, y + rad);
    context.quadraticCurveTo(x, y, x + rad, y);
    context.closePath();
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = WIDTH * dpr;
    canvas.height = HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function showOverlay(target) {
    [overlayStart, overlayInstructions, overlayPause, overlayConfirmRestart, overlayLevel, overlayEnd].forEach((el) => {
      if (el) el.classList.toggle("visible", el === target);
    });
    if (document.body && document.body.classList) {
      document.body.classList.toggle("is-playing", state.mode === "playing");
    }
    const canPauseOrRestart = state.mode === "playing" || state.mode === "paused";
    if (btnPause) btnPause.disabled = !canPauseOrRestart;
    if (btnRestartHud) btnRestartHud.disabled = !canPauseOrRestart;
  }

  function showBanner(text, duration = 2.2) {
    state.bannerText = text;
    state.bannerTimer = duration;
  }

  function loadLevel(index) {
    state.levelIndex = index;
    const def = LEVELS[index];
    state.level = def;

    state.player = {
      x: def.playerStart.x,
      y: def.playerStart.y,
      r: 14,
      angle: 0,
      stepTimer: 0,
      dashTimer: 0,
      dashCooldown: 0,
      dashDirX: 1,
      dashDirY: 0,
      dashTrail: [],
      dashTrailTimer: 0,
      sneaking: false,
      sneakBlend: 0,
      moving: false,
    };

    state.dragon = {
      x: def.dragon.x,
      y: def.dragon.y,
      r: def.dragon.radius,
      listenRadius: def.dragon.listenRadius,
      stirPeriod: def.dragon.stirPeriod,
      stirDuration: def.dragon.stirDuration,
      facing: def.dragon.facing,
      wake: 0,
      state: "sleeping", // "sleeping" | "stirring" | "awake"
      stirTimer: def.dragon.stirPeriod * 0.65,
      snoreTimer: 1.8,
      fireCooldown: 0.9,
      calmTimer: 0,
      breathCharge: 0,
      breathPhase: 0,
      tailPhase: 0,
      eyeOpen: 0,
      wingFlare: 0,
      wakeProgress: 0,
      goldPoints: Array.from({ length: 24 }, (_, idx) => {
        const a = (idx / 24) * Math.PI * 2 + (idx % 3) * 0.18;
        const dist = def.dragon.radius * (0.55 + ((idx * 17) % 10) * 0.065);
        return {
          x: def.dragon.x + Math.cos(a) * dist,
          y: def.dragon.y + Math.sin(a) * dist * 0.78,
          r: 5 + (idx % 4) * 2,
        };
      }),
    };

    state.gems = def.gems.map((g) => ({
      ...g,
      collected: false,
      collectAnim: 0,
      bobOffset: Math.random() * Math.PI * 2,
    }));
    state.hazards = (def.hazards || []).map((h) => {
      const u = 0.5 - 0.5 * Math.cos(h.phase);
      return {
        ...h,
        x: h.ax + (h.bx - h.ax) * u,
        y: h.ay + (h.by - h.ay) * u,
        spin: h.phase,
      };
    });
    state.fireballs = [];
    state.particles = [];
    state.floatingTexts = [];
    state.noiseRings = [];
    state.cameraShake = 0;
    renderVictoryCelebration(false);

    hudHint.innerHTML = def.hint;
    showBanner(`Depth ${index + 1}: ${def.name}`, 2.6);
    updateHud();
  }

  function resetScoreTrackers(baseScore = 0, baseRelics = 0) {
    state.score = baseScore;
    state.displayScore = baseScore;
    state.scoreBumpTimer = 0;
    state.scoreDeltaTimer = 0;
    state.lastScoreDelta = 0;
    state.totalRelicsCollected = baseRelics;
  }

  function startGame() {
    sfx.ensureContext();
    resetScoreTrackers(0, 0);
    state.bestScore = Math.max(state.bestScore, loadBestScore());
    state.newRecordThisRun = false;
    state.levelStartScore = 0;
    state.levelStartRelics = 0;
    state.levelStartTime = 0;
    state.lastStealthBonus = 0;
    state.elapsedTime = 0;
    loadLevel(0);
    state.mode = "playing";
    sfx.setAudioActive(true, 0, true);
    btnPause.textContent = "Pause";
    showOverlay(null);
  }

  function resetJoystick() {
    input.joyX = 0;
    input.joyY = 0;
    input.joyPointerId = null;
    if (touchJoystick) touchJoystick.classList.remove("active");
    if (touchJoystickKnob && touchJoystickKnob.style) {
      touchJoystickKnob.style.transform = "translate(0px, 0px)";
    }
  }

  function clearActiveInputs() {
    input.keys.clear();
    resetJoystick();
    input.touchSneak = false;
    if (touchSneakBtn) {
      touchSneakBtn.classList.remove("active");
      if (typeof touchSneakBtn.setAttribute === "function") {
        touchSneakBtn.setAttribute("aria-pressed", "false");
      }
    }
    if (touchSneakBadge) touchSneakBadge.textContent = "OFF";
  }

  function pauseGame() {
    if (state.mode === "playing") {
      state.mode = "paused";
      clearActiveInputs();
      sfx.playPause(true);
      sfx.setAudioActive(false);
      btnPause.textContent = "Resume";
      if (pauseChamber && state.level) pauseChamber.textContent = `Chamber: ${state.level.name}`;
      if (pauseDepth) pauseDepth.textContent = `${state.levelIndex + 1} / ${LEVELS.length}`;
      if (pauseScore) pauseScore.textContent = `${state.score}`;
      if (pauseTime) pauseTime.textContent = formatTime(state.elapsedTime);
      showOverlay(overlayPause);
    } else if (state.mode === "paused") {
      state.mode = "playing";
      sfx.playPause(false);
      sfx.setAudioActive(true, state.levelIndex, false);
      btnPause.textContent = "Pause";
      showOverlay(null);
    }
  }

  function openRestartConfirm() {
    if (state.mode !== "playing" && state.mode !== "paused") return;
    state.confirmReturnMode = state.mode;
    state.mode = "confirmRestart";
    clearActiveInputs();
    sfx.setAudioActive(false);
    if (confirmRestartText && state.level) {
      confirmRestartText.textContent = `Restart Depth ${state.levelIndex + 1} (${state.level.name})? Your position, chamber timer, relics, and obstacles will reset.`;
    }
    showOverlay(overlayConfirmRestart);
  }

  function cancelRestartConfirm() {
    if (state.mode !== "confirmRestart") return;
    state.mode = state.confirmReturnMode === "paused" ? "paused" : "playing";
    if (state.mode === "playing") sfx.setAudioActive(true, state.levelIndex, false);
    btnPause.textContent = state.mode === "paused" ? "Resume" : "Pause";
    showOverlay(state.mode === "paused" ? overlayPause : null);
  }

  function restartCurrentLevel() {
    sfx.ensureContext();
    clearActiveInputs();
    state.newRecordThisRun = false;
    resetScoreTrackers(state.levelStartScore, state.levelStartRelics);
    state.elapsedTime = state.levelStartTime;
    loadLevel(state.levelIndex);
    state.mode = "playing";
    sfx.setAudioActive(true, state.levelIndex, true);
    btnPause.textContent = "Pause";
    showOverlay(null);
  }

  function returnToMainMenu() {
    clearActiveInputs();
    state.mode = "start";
    state.newRecordThisRun = false;
    sfx.setAudioActive(false, 0, true);
    resetScoreTrackers(0, 0);
    state.levelStartScore = 0;
    state.levelStartRelics = 0;
    state.levelStartTime = 0;
    state.lastStealthBonus = 0;
    state.elapsedTime = 0;
    loadLevel(0);
    btnPause.textContent = "Pause";
    showOverlay(overlayStart);
  }

  function openInstructions() {
    if (state.mode !== "start") return;
    state.mode = "instructions";
    showOverlay(overlayInstructions);
  }

  function closeInstructions() {
    if (state.mode !== "instructions") return;
    state.mode = "start";
    showOverlay(overlayStart);
  }

  function triggerDash() {
    if (state.mode !== "playing") return;
    const p = state.player;
    if (p.dashCooldown > 0 || p.dashTimer > 0) return;

    const dir = getMoveVector();
    const dx = dir.x !== 0 || dir.y !== 0 ? dir.x : Math.cos(p.angle);
    const dy = dir.x !== 0 || dir.y !== 0 ? dir.y : Math.sin(p.angle);
    const len = Math.hypot(dx, dy) || 1;

    p.dashDirX = dx / len;
    p.dashDirY = dy / len;
    p.dashTimer = DASH_DURATION;
    p.dashCooldown = DASH_COOLDOWN;
    p.dashTrail.push({ x: p.x, y: p.y, angle: p.angle, life: 0.24, maxLife: 0.24 });
    p.dashTrailTimer = 0.022;

    sfx.playDash();
    emitNoiseRing(p.x, p.y, 130, "rgba(255, 195, 110, 0.55)", 14);
    spawnParticles(p.x, p.y, "#7be8ff", 9, 95, "sparkle");
    spawnParticles(p.x, p.y, "#ffe08a", 6, 70, "dot");
    updateHud();
  }

  // ---------------------------------------------------------------------------
  // Input Handling
  // ---------------------------------------------------------------------------
  window.addEventListener("keydown", (e) => {
    const code = e.code;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
      e.preventDefault();
    }
    input.keys.add(code);

    if (e.repeat && ["Space", "KeyP", "Escape", "KeyR", "KeyM", "KeyH", "Enter"].includes(code)) {
      return;
    }

    if (code === "Space") {
      if (state.mode === "start") {
        startGame();
      } else {
        triggerDash();
      }
    } else if (code === "KeyP" || code === "Escape") {
      if (state.mode === "instructions" && code === "Escape") {
        closeInstructions();
      } else if (state.mode === "confirmRestart" && code === "Escape") {
        cancelRestartConfirm();
      } else if (state.mode === "playing" || state.mode === "paused") {
        pauseGame();
      }
    } else if (code === "KeyH") {
      if (state.mode === "start") openInstructions();
      else if (state.mode === "instructions") closeInstructions();
    } else if (code === "KeyR") {
      if (state.mode === "playing" || state.mode === "paused") {
        openRestartConfirm();
      } else if (state.mode === "gameover") {
        restartCurrentLevel();
      } else if (state.mode === "victory") {
        startGame();
      }
    } else if (code === "KeyM") {
      toggleMuteUI();
    } else if (code === "Enter") {
      if (state.mode === "start") startGame();
      else if (state.mode === "confirmRestart") restartCurrentLevel();
      else if (state.mode === "levelComplete") advanceLevel();
      else if (state.mode === "gameover") restartCurrentLevel();
      else if (state.mode === "victory") startGame();
    }
  });

  window.addEventListener("keyup", (e) => {
    input.keys.delete(e.code);
  });

  window.addEventListener("blur", clearActiveInputs);

  function toggleMusicUI() {
    const enabled = sfx.toggleMusic();
    if (btnMusic) {
      btnMusic.textContent = enabled ? "Music: ON" : "Music: OFF";
      btnMusic.classList.toggle("muted", !enabled);
      if (typeof btnMusic.setAttribute === "function") {
        btnMusic.setAttribute("aria-pressed", String(!enabled));
      }
    }
  }

  function toggleMuteUI() {
    const muted = sfx.toggleMute();
    btnMute.textContent = muted ? "Sound: OFF" : "Sound: ON";
    btnMute.classList.toggle("muted", muted);
    if (typeof btnMute.setAttribute === "function") {
      btnMute.setAttribute("aria-pressed", String(muted));
    }
  }

  function advanceLevel() {
    if (state.levelIndex + 1 < LEVELS.length) {
      state.levelStartScore = state.score;
      state.levelStartRelics = state.totalRelicsCollected;
      state.levelStartTime = state.elapsedTime;
      loadLevel(state.levelIndex + 1);
      state.mode = "playing";
      sfx.setAudioActive(true, state.levelIndex, true);
      btnPause.textContent = "Pause";
      showOverlay(null);
    }
  }

  btnStart.addEventListener("click", startGame);
  if (btnClearBest) btnClearBest.addEventListener("click", clearBestScore);
  if (btnInstructions) btnInstructions.addEventListener("click", openInstructions);
  if (btnInstructionsBack) btnInstructionsBack.addEventListener("click", closeInstructions);
  btnPause.addEventListener("click", pauseGame);
  btnRestartHud.addEventListener("click", openRestartConfirm);
  if (btnMusic) btnMusic.addEventListener("click", toggleMusicUI);
  btnMute.addEventListener("click", toggleMuteUI);
  if (volumeSlider) {
    volumeSlider.addEventListener("input", (e) => {
      const val = Number(e.target.value);
      sfx.setVolume(Number.isFinite(val) ? val / 100 : 0.75);
    });
  }
  btnResume.addEventListener("click", pauseGame);
  btnRestartPause.addEventListener("click", openRestartConfirm);
  btnMainMenu.addEventListener("click", returnToMainMenu);
  btnConfirmRestart.addEventListener("click", restartCurrentLevel);
  btnConfirmCancel.addEventListener("click", cancelRestartConfirm);
  btnNextLevel.addEventListener("click", advanceLevel);
  btnPlayAgain.addEventListener("click", () => {
    if (state.mode === "gameover") restartCurrentLevel();
    else startGame();
  });
  btnEndMainMenu.addEventListener("click", returnToMainMenu);

  // Touch / Virtual Joystick & Mobile Controls
  function updateJoystickFromClient(clientX, clientY) {
    if (!touchJoystick || typeof touchJoystick.getBoundingClientRect !== "function") return;
    const rect = touchJoystick.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const maxRadius = Math.max(24, rect.width * 0.36);
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(dist, maxRadius);
    const nx = dist > 0 ? dx / dist : 0;
    const ny = dist > 0 ? dy / dist : 0;

    if (touchJoystickKnob && touchJoystickKnob.style) {
      touchJoystickKnob.style.transform = `translate(${(nx * clampedDist).toFixed(1)}px, ${(ny * clampedDist).toFixed(1)}px)`;
    }

    const norm = clampedDist / maxRadius;
    const deadzone = 0.12;
    if (norm <= deadzone) {
      input.joyX = 0;
      input.joyY = 0;
    } else {
      const scaled = (norm - deadzone) / (1 - deadzone);
      input.joyX = nx * scaled;
      input.joyY = ny * scaled;
    }
  }

  if (touchJoystick) {
    touchJoystick.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      sfx.ensureContext();
      input.joyPointerId = e.pointerId;
      if (typeof touchJoystick.setPointerCapture === "function") {
        try {
          touchJoystick.setPointerCapture(e.pointerId);
        } catch (_) {
          // Ignore capture failures on synthetic/headless events
        }
      }
      touchJoystick.classList.add("active");
      updateJoystickFromClient(e.clientX, e.clientY);
    });

    const handleJoyMove = (e) => {
      if (input.joyPointerId === null || e.pointerId !== input.joyPointerId) return;
      e.preventDefault();
      updateJoystickFromClient(e.clientX, e.clientY);
    };

    const handleJoyEnd = (e) => {
      if (input.joyPointerId === null || e.pointerId !== input.joyPointerId) return;
      e.preventDefault();
      resetJoystick();
    };

    touchJoystick.addEventListener("pointermove", handleJoyMove);
    touchJoystick.addEventListener("pointerup", handleJoyEnd);
    touchJoystick.addEventListener("pointercancel", handleJoyEnd);
    window.addEventListener("pointermove", handleJoyMove);
    window.addEventListener("pointerup", handleJoyEnd);
    window.addEventListener("pointercancel", handleJoyEnd);
  }

  if (touchSneakBtn) {
    touchSneakBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      sfx.ensureContext();
      input.touchSneak = !input.touchSneak;
      updateHud();
    });
  }

  if (touchDashBtn) {
    touchDashBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      sfx.ensureContext();
      triggerDash();
    });
  }

  // Prevent accidental page scrolling or bounce gestures on touch devices during gameplay
  [touchControls, touchJoystick, touchSneakBtn, touchDashBtn, canvas].forEach((el) => {
    if (!el) return;
    el.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });
    el.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });
  });

  if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
    document.addEventListener(
      "touchmove",
      (e) => {
        if (state.mode === "playing" && e.target !== volumeSlider) {
          e.preventDefault();
        }
      },
      { passive: false }
    );
  }

  function getMoveVector() {
    let x = 0;
    let y = 0;
    if (input.keys.has("KeyW") || input.keys.has("ArrowUp")) y -= 1;
    if (input.keys.has("KeyS") || input.keys.has("ArrowDown")) y += 1;
    if (input.keys.has("KeyA") || input.keys.has("ArrowLeft")) x -= 1;
    if (input.keys.has("KeyD") || input.keys.has("ArrowRight")) x += 1;
    if (x !== 0 || y !== 0) {
      const inv = x !== 0 && y !== 0 ? 1 / Math.SQRT2 : 1;
      return { x: x * inv, y: y * inv };
    }
    if (input.joyX !== 0 || input.joyY !== 0) {
      return { x: input.joyX, y: input.joyY };
    }
    return { x: 0, y: 0 };
  }

  // ---------------------------------------------------------------------------
  // Physics, Noise, and Entities
  // ---------------------------------------------------------------------------
  function emitNoiseRing(x, y, maxRadius, color, wakeSpike = 0) {
    state.noiseRings.push({
      x,
      y,
      r: 8,
      maxRadius,
      alpha: 0.75,
      color,
    });

    const d = state.dragon;
    if (!d || d.state === "awake") return;

    const distToDragon = Math.hypot(x - d.x, y - d.y);
    if (distToDragon <= d.listenRadius + maxRadius * 0.45) {
      const prox = 1 - Math.min(1, distToDragon / (d.listenRadius + maxRadius * 0.45));
      const stirMult = d.state === "stirring" ? 1.85 : 1.0;
      d.wake = Math.min(100, d.wake + wakeSpike * (0.4 + prox * 0.9) * stirMult);
    }
  }

  function spawnParticles(x, y, color, count = 8, speed = 60, shape = "dot") {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.8) * speed;
      const life = shape === "sparkle" ? 0.45 + Math.random() * 0.45 : 0.35 + Math.random() * 0.45;
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life,
        maxLife: life,
        size: shape === "sparkle" ? 3.2 + Math.random() * 2.6 : 1.8 + Math.random() * 2.5,
        color,
        shape,
        spin: Math.random() * Math.PI,
      });
    }
  }

  function spawnFloatingText(x, y, text, color = "#ffd989") {
    state.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  function resolveCircleCollisions(entity) {
    // Run multiple passes so corners, adjacent walls, and pillars never push an entity into another obstacle
    for (let pass = 0; pass < 4; pass++) {
      // Rectangular interior walls
      for (const w of state.level.walls) {
        const closestX = Math.max(w.x, Math.min(entity.x, w.x + w.w));
        const closestY = Math.max(w.y, Math.min(entity.y, w.y + w.h));
        const dx = entity.x - closestX;
        const dy = entity.y - closestY;
        const distSq = dx * dx + dy * dy;

        if (distSq === 0) {
          // Center is inside the wall; eject along the shallowest face
          const leftPen = entity.x - w.x;
          const rightPen = w.x + w.w - entity.x;
          const topPen = entity.y - w.y;
          const bottomPen = w.y + w.h - entity.y;
          const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
          if (minPen === leftPen) entity.x = w.x - entity.r;
          else if (minPen === rightPen) entity.x = w.x + w.w + entity.r;
          else if (minPen === topPen) entity.y = w.y - entity.r;
          else entity.y = w.y + w.h + entity.r;
        } else if (distSq < entity.r * entity.r) {
          const dist = Math.sqrt(distSq);
          const overlap = entity.r - dist;
          entity.x += (dx / dist) * overlap;
          entity.y += (dy / dist) * overlap;
        }
      }

      // Stalagmite pillars
      for (const pillar of state.level.pillars) {
        const dx = entity.x - pillar.x;
        const dy = entity.y - pillar.y;
        const minDist = entity.r + pillar.r;
        const distSq = dx * dx + dy * dy;
        if (distSq === 0) {
          entity.x = pillar.x + minDist;
        } else if (distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          const overlap = minDist - dist;
          entity.x += (dx / dist) * overlap;
          entity.y += (dy / dist) * overlap;
        }
      }

      // Cave outer walls (clamped last on each pass so inner pushes never cross outside)
      entity.x = Math.max(WALL_MARGIN + entity.r, Math.min(WIDTH - WALL_MARGIN - entity.r, entity.x));
      entity.y = Math.max(WALL_MARGIN + entity.r, Math.min(HEIGHT - WALL_MARGIN - entity.r, entity.y));
    }
  }

  function movePlayerWithCollisions(player, dx, dy) {
    const dist = Math.hypot(dx, dy);
    const maxStep = Math.max(2, player.r * 0.45);
    const steps = Math.max(1, Math.ceil(dist / maxStep));
    const stepX = dx / steps;
    const stepY = dy / steps;

    for (let i = 0; i < steps; i++) {
      player.x += stepX;
      player.y += stepY;
      resolveCircleCollisions(player);
    }
  }

  function segmentIntersectsCircle(ax, ay, bx, by, cx, cy, radius) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq === 0) {
      return Math.hypot(cx - ax, cy - ay) <= radius;
    }
    const t = Math.max(0, Math.min(1, ((cx - ax) * abx + (cy - ay) * aby) / lenSq));
    const closestX = ax + t * abx;
    const closestY = ay + t * aby;
    return (cx - closestX) ** 2 + (cy - closestY) ** 2 <= radius * radius;
  }

  function pointHitsObstacle(x, y, radius) {
    if (x - radius < WALL_MARGIN || x + radius > WIDTH - WALL_MARGIN) return true;
    if (y - radius < WALL_MARGIN || y + radius > HEIGHT - WALL_MARGIN) return true;

    for (const w of state.level.walls) {
      const cx = Math.max(w.x, Math.min(x, w.x + w.w));
      const cy = Math.max(w.y, Math.min(y, w.y + w.h));
      if ((x - cx) ** 2 + (y - cy) ** 2 < radius * radius) return true;
    }

    for (const p of state.level.pillars) {
      if (Math.hypot(x - p.x, y - p.y) < radius + p.r) return true;
    }
    return false;
  }

  function formatTime(seconds) {
    const totalSeconds = Math.max(0, Math.floor(seconds));
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function addScore(points) {
    if (points <= 0) return;
    state.score += points;
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      state.newRecordThisRun = true;
      saveBestScore(state.bestScore);
    }
    state.lastScoreDelta = state.scoreDeltaTimer > 0 ? state.lastScoreDelta + points : points;
    state.scoreDeltaTimer = 1.25;
    state.scoreBumpTimer = 0.24;
    updateHud();
  }

  function updateScoreAnimation(dt) {
    if (state.mode === "paused" || state.mode === "confirmRestart") return;

    let changed = false;
    if (state.displayScore < state.score) {
      const diff = state.score - state.displayScore;
      const step = Math.max(1, Math.ceil(diff * Math.min(1, dt * 14)));
      state.displayScore = Math.min(state.score, state.displayScore + step);
      changed = true;
    }

    if (state.scoreBumpTimer > 0) {
      state.scoreBumpTimer = Math.max(0, state.scoreBumpTimer - dt);
      changed = true;
    }

    if (state.scoreDeltaTimer > 0) {
      state.scoreDeltaTimer = Math.max(0, state.scoreDeltaTimer - dt);
      if (state.scoreDeltaTimer === 0) state.lastScoreDelta = 0;
      changed = true;
    }

    if (changed) updateHud();
  }

  function renderBonusHighlight(boxEl, bonus, dragonState, visible) {
    if (!boxEl) return;
    boxEl.classList.toggle("visible", visible);
    if (!visible) {
      boxEl.innerHTML = "";
      return;
    }

    const reason =
      dragonState === "sleeping"
        ? "Unseen Shadow Clear (Wyrm Sleeping)"
        : dragonState === "stirring"
          ? "Quiet Escape (Wyrm Stirring)"
          : "Escaped the Awakened Wyrm";
    const bonusText = bonus > 0 ? `+${bonus} Bonus Gold` : "+0 Bonus Gold";
    boxEl.innerHTML = `<span class="bonus-tag">${reason}</span><span class="bonus-amount">${bonusText}</span>`;
  }

  function updateHud() {
    const collected = state.gems.filter((g) => g.collected).length;
    const total = state.gems.length;
    hudLevel.textContent = `${state.levelIndex + 1} / ${LEVELS.length}`;
    hudGems.textContent = `${collected} / ${total}`;
    if (hudTotalRelics) {
      hudTotalRelics.textContent = `(${state.totalRelicsCollected} total)`;
    }
    hudScore.textContent = `${Math.round(state.displayScore)}`;
    hudScore.classList.toggle("bump", state.scoreBumpTimer > 0);
    if (hudScoreDelta) {
      const showDelta = state.scoreDeltaTimer > 0 && state.lastScoreDelta > 0;
      hudScoreDelta.textContent = showDelta ? `+${state.lastScoreDelta}` : "";
      hudScoreDelta.classList.toggle("visible", showDelta);
    }
    if (hudBestScore) {
      hudBestScore.textContent = `${state.bestScore}`;
      hudBestScore.classList.toggle("new-record", Boolean(state.newRecordThisRun && state.bestScore > 0));
    }
    if (menuBestScore) {
      menuBestScore.textContent = `${state.bestScore}`;
    }
    if (btnClearBest) {
      btnClearBest.disabled = state.bestScore <= 0;
    }
    const canPauseOrRestart = state.mode === "playing" || state.mode === "paused";
    if (btnPause) btnPause.disabled = !canPauseOrRestart;
    if (btnRestartHud) btnRestartHud.disabled = !canPauseOrRestart;
    hudTimer.textContent = formatTime(state.elapsedTime);

    const p = state.player;
    if (p && hudDashState && hudDashFill && hudDashPill) {
      const ready = p.dashCooldown <= 0 && p.dashTimer <= 0;
      const pct = p.dashTimer > 0
        ? 0
        : p.dashCooldown > 0
          ? Math.max(0, Math.min(100, (1 - p.dashCooldown / DASH_COOLDOWN) * 100))
          : 100;
      hudDashFill.style.width = `${Math.round(pct)}%`;
      hudDashPill.classList.toggle("ready", ready);
      const dashLabel = p.dashTimer > 0 ? "DASH!" : ready ? "READY" : `${p.dashCooldown.toFixed(1)}s`;
      hudDashState.textContent = dashLabel;
      if (touchDashBtn) touchDashBtn.classList.toggle("ready", ready);
      if (touchDashBadge) touchDashBadge.textContent = dashLabel;
    }
    if (p && hudSneakPill && hudSneakState) {
      const sneakingNow = Boolean((p.sneaking || input.touchSneak) && p.dashTimer <= 0);
      hudSneakPill.classList.toggle("active", sneakingNow);
      hudSneakState.textContent = sneakingNow ? "ACTIVE" : "OFF";
    }
    if (touchSneakBtn) {
      const touchActive = Boolean(input.touchSneak);
      touchSneakBtn.classList.toggle("active", touchActive);
      if (typeof touchSneakBtn.setAttribute === "function") {
        touchSneakBtn.setAttribute("aria-pressed", String(touchActive));
      }
      if (touchSneakBadge) touchSneakBadge.textContent = touchActive ? "ON" : "OFF";
    }

    const d = state.dragon;
    if (!d) return;
    const wakePct = Math.round(d.wake);
    hudWakeFill.style.width = `${wakePct}%`;

    hudDragonState.classList.remove("sleeping", "stirring", "awake");
    if (d.state === "awake") {
      hudDragonState.textContent = "AWAKE!";
      hudDragonState.classList.add("awake");
    } else if (d.state === "stirring") {
      hudDragonState.textContent = "STIRRING";
      hudDragonState.classList.add("stirring");
    } else {
      hudDragonState.textContent = "SLEEPING";
      hudDragonState.classList.add("sleeping");
    }
  }

  function renderVictoryCelebration(active) {
    if (endLevelsList) {
      endLevelsList.innerHTML = active
        ? LEVELS.map(
          (lvl, idx) =>
            `<div class="completed-level-pill" style="animation-delay: ${idx * 85}ms"><span class="check">&#10003;</span><span>${idx + 1}. ${lvl.name}</span></div>`
        ).join("")
        : "";
    }

    if (victoryConfetti) {
      if (!active) {
        victoryConfetti.innerHTML = "";
      } else {
        const colors = ["#ffd989", "#46e0c2", "#ff6b8b", "#78a6ff", "#c58bff", "#ff9248"];
        const pieces = [];
        for (let i = 0; i < 32; i++) {
          const left = ((i * 31) % 97) + 1.5;
          const delay = ((i * 0.17) % 2.4).toFixed(2);
          const duration = (2.6 + ((i * 0.37) % 1.8)).toFixed(2);
          const width = 6 + (i % 4) * 2;
          const height = 9 + (i % 3) * 3;
          const color = colors[i % colors.length];
          pieces.push(
            `<span class="confetti-piece" style="left:${left}%;width:${width}px;height:${height}px;background:${color};animation-delay:${delay}s;animation-duration:${duration}s;"></span>`
          );
        }
        victoryConfetti.innerHTML = pieces.join("");
      }
    }
  }

  function endGame(won, reasonText) {
    // Victory is only allowed after completing the final level (Level 5)
    const isFinalVictory = Boolean(won && state.levelIndex === LEVELS.length - 1);
    state.mode = isFinalVictory ? "victory" : "gameover";
    clearActiveInputs();
    sfx.setAudioActive(false, state.levelIndex, true);
    state.displayScore = state.score;
    const finalTime = formatTime(state.elapsedTime);
    const levelName = state.level ? state.level.name : `Depth ${state.levelIndex + 1}`;
    updateHud();

    overlayEnd.classList.toggle("is-gameover", !isFinalVictory);
    overlayEnd.classList.toggle("is-victory", isFinalVictory);
    if (endLevel) endLevel.textContent = `${state.levelIndex + 1} / ${LEVELS.length}`;
    if (endScore) endScore.textContent = `${state.score}`;
    if (endRelics) endRelics.textContent = `${state.totalRelicsCollected}`;
    if (endTime) endTime.textContent = finalTime;

    if (isFinalVictory) {
      sfx.playWin();
      endEyebrow.textContent = "LEGENDARY MASTER THIEF";
      endHeading.textContent = "Dragon Cave Conquered!";
      if (endChamber) endChamber.textContent = `All ${LEVELS.length} Chambers Completed`;
      btnPlayAgain.textContent = "Play Again";
      renderVictoryCelebration(true);
      renderBonusHighlight(
        endBonusBox,
        state.lastStealthBonus,
        state.dragon ? state.dragon.state : "sleeping",
        true
      );
      if (state.player) {
        spawnParticles(state.player.x, state.player.y, "#ffd989", 20, 140, "sparkle");
        spawnParticles(state.player.x, state.player.y, "#46e0c2", 16, 120, "sparkle");
      }
      endSummary.textContent = `Congratulations! You outsmarted the Wyrm across all ${LEVELS.length} chambers, collecting ${state.totalRelicsCollected} relics for ${state.score} gold in ${finalTime}!`;
    } else {
      sfx.playDefeat();
      endEyebrow.textContent = "FATE SEALED";
      endHeading.textContent = "Game Over";
      if (endChamber) endChamber.textContent = `Lost on Level ${state.levelIndex + 1}: ${levelName}`;
      btnPlayAgain.textContent = "Try Again";
      renderVictoryCelebration(false);
      renderBonusHighlight(endBonusBox, 0, "awake", false);
      endSummary.textContent = `${reasonText} Relics collected: ${state.totalRelicsCollected}.`;
    }
    showOverlay(overlayEnd);
  }

  // ---------------------------------------------------------------------------
  // Main Update Loop
  // ---------------------------------------------------------------------------
  function update(dt) {
    if (state.mode === "paused" || state.mode === "confirmRestart") return;

    state.time += dt;

    // Ambient dust always drifts smoothly
    for (const dust of state.ambientDust) {
      dust.x += dust.vx * dt;
      dust.y += dust.vy * dt;
      if (dust.y < 10) {
        dust.y = HEIGHT - 12;
        dust.x = Math.random() * WIDTH;
      }
      if (dust.x < 10) dust.x = WIDTH - 12;
      if (dust.x > WIDTH - 10) dust.x = 12;
    }

    if ((state.mode === "start" || state.mode === "instructions") && state.dragon) {
      state.dragon.breathPhase += dt * 1.65;
      state.dragon.tailPhase += dt * 1.25;
    }

    if (state.mode !== "playing") return;

    state.elapsedTime += dt;
    sfx.tickAmbience(dt);
    sfx.tickMusic(dt);

    if (state.bannerTimer > 0) state.bannerTimer = Math.max(0, state.bannerTimer - dt);
    if (state.cameraShake > 0) state.cameraShake = Math.max(0, state.cameraShake - dt * 18);

    const p = state.player;
    const d = state.dragon;

    // 1. Player Movement
    const prevPX = p.x;
    const prevPY = p.y;
    p.sneaking = input.keys.has("ShiftLeft") || input.keys.has("ShiftRight") || input.touchSneak;
    if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);

    const targetSneak = p.sneaking && p.dashTimer <= 0 ? 1 : 0;
    const prevSneakBlend = p.sneakBlend ?? 0;
    p.sneakBlend = prevSneakBlend + (targetSneak - prevSneakBlend) * Math.min(1, dt * 10);
    if (Math.abs(targetSneak - p.sneakBlend) < 0.005) p.sneakBlend = targetSneak;

    const move = getMoveVector();
    p.moving = move.x !== 0 || move.y !== 0 || p.dashTimer > 0;

    let moveDX = 0;
    let moveDY = 0;
    if (p.dashTimer > 0) {
      const dashStep = Math.min(dt, p.dashTimer);
      const progress = 1 - p.dashTimer / DASH_DURATION;
      const dashSpeed = 510 * (0.45 + 0.72 * (1 - progress));
      p.dashTimer = Math.max(0, p.dashTimer - dt);
      moveDX = p.dashDirX * dashSpeed * dashStep;
      moveDY = p.dashDirY * dashSpeed * dashStep;
      p.angle = Math.atan2(p.dashDirY, p.dashDirX);
    } else if (move.x !== 0 || move.y !== 0) {
      const speed = 196 - p.sneakBlend * 106;
      moveDX = move.x * speed * dt;
      moveDY = move.y * speed * dt;
      p.angle = Math.atan2(move.y, move.x);
    }

    movePlayerWithCollisions(p, moveDX, moveDY);

    // Update smooth dash trail & glowing dash particles along actual resolved movement
    for (let i = p.dashTrail.length - 1; i >= 0; i--) {
      p.dashTrail[i].life -= dt;
      if (p.dashTrail[i].life <= 0) p.dashTrail.splice(i, 1);
    }
    if (p.dashTimer > 0) {
      p.dashTrailTimer -= dt;
      if (p.dashTrailTimer <= 0) {
        p.dashTrailTimer = 0.022;
        if (Math.hypot(p.x - prevPX, p.y - prevPY) > 2) {
          p.dashTrail.push({ x: p.x, y: p.y, angle: p.angle, life: 0.24, maxLife: 0.24 });
        }
        spawnParticles(
          p.x - p.dashDirX * 8,
          p.y - p.dashDirY * 8,
          Math.random() > 0.35 ? "#7be8ff" : "#ffe08a",
          2,
          55,
          Math.random() > 0.4 ? "sparkle" : "dot"
        );
      }
    }

    // Prevent overlapping dragon body directly; push gently outward & spike wakefulness
    const dxDragon = p.x - d.x;
    const dyDragon = p.y - d.y;
    const distToDragon = Math.hypot(dxDragon, dyDragon);
    const minDragonDist = p.r + d.r - 4;
    if (distToDragon < minDragonDist) {
      const nx = distToDragon > 0 ? dxDragon / distToDragon : 1;
      const ny = distToDragon > 0 ? dyDragon / distToDragon : 0;
      const overlap = minDragonDist - distToDragon;
      p.x += nx * overlap;
      p.y += ny * overlap;
      resolveCircleCollisions(p);
      if (d.state !== "awake") {
        d.wake = Math.min(100, d.wake + 95 * dt);
        if (Math.random() < 0.25) {
          emitNoiseRing(p.x, p.y, 90, "rgba(255, 95, 55, 0.7)", 6);
        }
      }
    }

    const dpX = p.x - prevPX;
    const dpY = p.y - prevPY;

    // 2. Noise Trap & Footstep Detection
    let onTrap = null;
    for (const trap of state.level.noiseTraps) {
      if (Math.hypot(p.x - trap.x, p.y - trap.y) < trap.r + p.r * 0.5) {
        onTrap = trap;
        break;
      }
    }

    if (p.moving && p.dashTimer <= 0) {
      p.stepTimer -= dt;
      const interval = 0.24 + (p.sneakBlend ?? (p.sneaking ? 1 : 0)) * 0.30;
      if (p.stepTimer <= 0) {
        p.stepTimer = interval;

        if (onTrap && !p.sneaking) {
          sfx.playTrap(onTrap.kind);
          const trapColor = onTrap.kind === "bones" ? "rgba(255, 130, 80, 0.8)" : "rgba(95, 200, 255, 0.75)";
          emitNoiseRing(p.x, p.y, 165, trapColor, 18);
          spawnParticles(p.x, p.y, onTrap.kind === "bones" ? "#e8dec8" : "#70d4ff", 5, 45);
        } else if (!p.sneaking) {
          sfx.playStep(false);
          emitNoiseRing(p.x, p.y, 82, "rgba(240, 210, 145, 0.36)", 6.5);
        } else {
          // Sneaking creates a muffled whisper ring with negligible wake impact
          emitNoiseRing(p.x, p.y, 20, "rgba(120, 235, 210, 0.22)", 0.25);
        }
      }
    } else {
      p.stepTimer = 0.05;
    }

    // 3. Collect Relics
    for (const gem of state.gems) {
      if (gem.collected && gem.collectAnim < 1) {
        gem.collectAnim = Math.min(1, gem.collectAnim + dt * 3.0);
      }

      if (!gem.collected && Math.hypot(p.x - gem.x, p.y - gem.y) < p.r + 16) {
        gem.collected = true;
        gem.collectAnim = 0.001;
        state.totalRelicsCollected += 1;
        addScore(gem.value);
        sfx.playGem();
        spawnParticles(gem.x, gem.y, gem.color, 14, 115, "sparkle");
        spawnParticles(gem.x, gem.y, "#fff3b8", 8, 85, "sparkle");
        spawnFloatingText(gem.x, gem.y - 14, `+${gem.value} Points`, gem.color);

        const remaining = state.gems.filter((g) => !g.collected).length;
        if (remaining === 0) {
          sfx.playUnlock();
          showBanner("Runic Exit Unsealed! Escape the Chamber!", 2.8);
          hudHint.innerHTML = "The <strong>Runic Gate</strong> is open! Reach the glowing portal to descend.";
        } else {
          showBanner(`Relic claimed! ${remaining} remaining`, 1.5);
        }
      }
    }

    // 4. Dragon State Machine (Sleeping <-> Stirring -> Awake)
    const targetWakeProgress = d.state === "awake" ? 1 : d.state === "stirring" ? 0.42 : Math.min(0.28, (d.wake / 100) * 0.35);
    const targetEyeOpen = d.state === "awake" ? 1 : d.state === "stirring" ? 0.52 : 0;
    const targetWingFlare = d.state === "awake" ? 1 : d.state === "stirring" ? 0.32 : 0;
    const animLerp = Math.min(1, dt * (d.state === "awake" ? 5.2 : 3.2));

    d.wakeProgress += (targetWakeProgress - d.wakeProgress) * animLerp;
    d.eyeOpen += (targetEyeOpen - d.eyeOpen) * Math.min(1, dt * 4.5);
    d.wingFlare += (targetWingFlare - d.wingFlare) * animLerp;
    d.breathPhase += dt * (1.65 + d.wakeProgress * 3.6);
    d.tailPhase += dt * (1.25 + d.wakeProgress * 2.8);

    if (d.state !== "awake") {
      d.stirTimer -= dt;
      if (d.state === "sleeping") {
        if (d.stirTimer <= 0) {
          d.state = "stirring";
          d.stirTimer = d.stirDuration;
          sfx.playStir();
          showBanner("The Wyrm stirs in its sleep... stay quiet!", 1.8);
        } else {
          d.snoreTimer -= dt;
          if (d.snoreTimer <= 0) {
            d.snoreTimer = 2.9;
            sfx.playSnore();
            spawnParticles(
              d.x + Math.cos(d.facing) * (d.r * 0.8),
              d.y + Math.sin(d.facing) * (d.r * 0.8),
              "#ff7a3b",
              4,
              24
            );
          }
        }
      } else if (d.state === "stirring") {
        // Slowly rotate head slightly while dreaming
        d.facing += Math.sin(state.time * 2.1) * 0.35 * dt;
        if (d.stirTimer <= 0) {
          d.state = "sleeping";
          d.stirTimer = d.stirPeriod;
        }
      }

      // Passive wake decay when quiet
      const decayRate = d.state === "stirring" ? 7 : 15;
      if (!p.moving || p.sneaking || distToDragon > d.listenRadius) {
        d.wake = Math.max(0, d.wake - decayRate * dt);
      }

      // Extra pressure if standing unsneaked very close while stirring
      if (d.state === "stirring" && distToDragon < d.listenRadius * 0.72 && p.moving && !p.sneaking) {
        d.wake = Math.min(100, d.wake + 24 * dt);
      }

      if (d.wake >= 100) {
        d.state = "awake";
        d.wake = 100;
        d.fireCooldown = 0.55;
        d.breathCharge = 0.45;
        d.calmTimer = 0;
        state.cameraShake = 10;
        sfx.playRoar();
        showBanner("THE WYRM AWAKENS! Take cover or reach the exit!", 3.0);
        spawnParticles(d.x, d.y, "#ff5b2e", 26, 140);
      }
    } else {
      // Awake: dragon turns toward the player and breathes fireballs periodically
      const targetAngle = Math.atan2(p.y - d.y, p.x - d.x);
      let diff = targetAngle - d.facing;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      d.facing += Math.max(-2.6 * dt, Math.min(2.6 * dt, diff));

      d.fireCooldown -= dt;
      if (d.fireCooldown <= 0) {
        // Launch a burst of 3 dragonfire orbs in a tight fan scaled smoothly by chamber depth
        sfx.playFire();
        const muzzleX = d.x + Math.cos(d.facing) * (d.r + 6);
        const muzzleY = d.y + Math.sin(d.facing) * (d.r + 6);
        const fireSpeed = 245 + state.levelIndex * 18;
        for (const offset of [-0.16, 0, 0.16]) {
          const ang = d.facing + offset;
          state.fireballs.push({
            x: muzzleX,
            y: muzzleY,
            vx: Math.cos(ang) * fireSpeed,
            vy: Math.sin(ang) * fireSpeed,
            r: 8,
            life: 2.6,
          });
        }
        d.fireCooldown = Math.max(0.98, 1.48 - state.levelIndex * 0.11);
      }

      // If player stays silent and far behind pillars, dragon eventually calms down
      if (distToDragon > d.listenRadius * 1.15 && (!p.moving || p.sneaking)) {
        d.calmTimer += dt;
        if (d.calmTimer >= 4.2) {
          d.state = "stirring";
          d.wake = 52;
          d.stirTimer = 2.0;
          showBanner("The Wyrm loses track of you and grows drowsy...", 2.2);
        }
      } else {
        d.calmTimer = Math.max(0, d.calmTimer - dt * 0.5);
      }
    }

    // 5. Update Fireballs (sub-stepped obstacle checks + swept player collision)
    for (let i = state.fireballs.length - 1; i >= 0; i--) {
      const fb = state.fireballs[i];
      const prevFBX = fb.x;
      const prevFBY = fb.y;
      const stepDist = Math.hypot(fb.vx * dt, fb.vy * dt);
      const subSteps = Math.max(1, Math.ceil(stepDist / Math.max(2, fb.r * 0.7)));
      const subDt = dt / subSteps;
      let hitWall = false;

      for (let s = 0; s < subSteps; s++) {
        fb.x += fb.vx * subDt;
        fb.y += fb.vy * subDt;
        if (pointHitsObstacle(fb.x, fb.y, fb.r)) {
          hitWall = true;
          break;
        }
      }
      fb.life -= dt;

      if (Math.random() < 0.65) {
        spawnParticles(fb.x, fb.y, "#ff7733", 1, 28);
      }

      if (segmentIntersectsCircle(prevFBX, prevFBY, fb.x - dpX, fb.y - dpY, prevPX, prevPY, fb.r + p.r - 2)) {
        spawnParticles(p.x, p.y, "#ff5b2e", 24, 130);
        endGame(false, "A blast of dragonfire caught you in the dark.");
        return;
      }

      if (hitWall || fb.life <= 0) {
        spawnParticles(fb.x, fb.y, "#ff5b2e", 8, 70);
        state.fireballs.splice(i, 1);
        continue;
      }
    }

    // 5b. Autonomous Moving Cave Hazards (swept collision prevents dashing through sentinels)
    for (const h of state.hazards) {
      const prevHX = h.x;
      const prevHY = h.y;
      h.phase += h.speed * dt;
      h.spin += dt * 4.2;
      const u = 0.5 - 0.5 * Math.cos(h.phase);
      h.x = h.ax + (h.bx - h.ax) * u;
      h.y = h.ay + (h.by - h.ay) * u;

      if (segmentIntersectsCircle(prevHX, prevHY, h.x - dpX, h.y - dpY, prevPX, prevPY, h.r + p.r - 2)) {
        spawnParticles(p.x, p.y, "#ff4b3a", 24, 130);
        endGame(false, "A patrolling abyssal sentinel struck you down.");
        return;
      }
    }

    // 6. Noise Rings & Particles
    for (let i = state.noiseRings.length - 1; i >= 0; i--) {
      const ring = state.noiseRings[i];
      ring.r += (ring.maxRadius * 2.1) * dt;
      ring.alpha = Math.max(0, 0.72 * (1 - ring.r / ring.maxRadius));
      if (ring.r >= ring.maxRadius) state.noiseRings.splice(i, 1);
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.shape === "sparkle") {
        pt.vx *= Math.max(0, 1 - dt * 3.2);
        pt.vy *= Math.max(0, 1 - dt * 3.2);
        pt.spin += dt * 5;
      }
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y -= 34 * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }

    // 7. Check Runic Exit Portal
    const allCollected = state.gems.every((g) => g.collected);
    if (allCollected) {
      const ex = state.level.exit;
      if (Math.hypot(p.x - ex.x, p.y - ex.y) < ex.radius + p.r * 0.4) {
        const stealthBonus = d.state === "sleeping" ? 200 : d.state === "stirring" ? 100 : 0;
        state.lastStealthBonus = stealthBonus;
        if (stealthBonus > 0) addScore(stealthBonus);

        if (state.levelIndex + 1 < LEVELS.length) {
          clearActiveInputs();
          sfx.playUnlock();
          sfx.setAudioActive(false);
          state.mode = "levelComplete";
          renderBonusHighlight(levelBonusBox, stealthBonus, d.state, true);
          levelSummary.textContent = `Chamber ${state.levelIndex + 1} cleared! Total Gold: ${state.score} (${state.totalRelicsCollected} relics) | Time: ${formatTime(state.elapsedTime)}.`;
          showOverlay(overlayLevel);
        } else {
          endGame(true, "");
        }
      }
    }

    updateHud();
  }

  // ---------------------------------------------------------------------------
  // Rendering
  // ---------------------------------------------------------------------------
  function draw() {
    ctx.save();
    if (state.cameraShake > 0.2) {
      const sx = (Math.random() - 0.5) * state.cameraShake;
      const sy = (Math.random() - 0.5) * state.cameraShake;
      ctx.translate(sx, sy);
    }

    // 1. Pre-rendered stone cave floor per chamber theme
    const activeFloor =
      state.levelIndex === 0
        ? floorCanvasL1
        : state.levelIndex === 3
          ? floorCanvasL4
          : state.levelIndex === 4
            ? floorCanvasL5
            : floorCanvas;
    ctx.drawImage(activeFloor, 0, 0);

    if (!state.level) {
      ctx.restore();
      return;
    }

    // 2. Noise Traps (bones & shallow water puddles)
    for (const trap of state.level.noiseTraps) {
      drawNoiseTrap(trap);
    }

    // 3. Dragon Listening Radius & Hoard
    drawDragonZone();

    // 4. Runic Exit Portal
    drawExitPortal();

    // 5. Dynamic Cave Shadows + Interior Walls & Stalagmite Pillars
    drawObstacleShadows();
    drawObstacles();

    // 6. Glowing Cave Crystals
    for (const cry of state.level.crystals) {
      drawCrystal(cry);
    }

    // 7. Collectible Relics (Gems)
    for (const gem of state.gems) {
      if (!gem.collected || gem.collectAnim < 1) drawGem(gem);
    }

    // 8. Noise Ripple Rings
    for (const ring of state.noiseRings) {
      ctx.save();
      ctx.globalAlpha = ring.alpha;
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 9. Sleeping / Awake Dragon
    drawDragon();

    // 9b. Autonomous Moving Cave Hazards
    drawHazards();

    // 10. Player Dash Trail & Adventurer
    drawPlayerDashTrail();
    drawPlayer();

    // 11. Fireballs & Particles
    drawFireballs();
    drawParticles();

    // 12. Outer Jagged Cavern Walls, Wall Torches & Dynamic Lighting Overlay
    drawCaveBorder();
    drawWallTorches();
    if (state.levelIndex === 0) {
      drawLevel1Atmosphere();
    } else if (state.levelIndex >= 3) {
      drawDeepChamberAtmosphere();
    }
    drawLightingOverlay();

    // 13. Floating Dust Motes, Point Popups & In-Canvas Banner
    drawDustAndBanner();
    drawFloatingTexts();

    ctx.restore();
  }

  function drawNoiseTrap(trap) {
    const isL1 = state.levelIndex === 0;
    ctx.save();
    if (trap.kind === "puddle") {
      if (isL1) {
        // Dark wet stone rim around subterranean pool
        ctx.fillStyle = "rgba(8, 18, 28, 0.55)";
        ctx.beginPath();
        ctx.ellipse(trap.x, trap.y + 1, trap.r * 1.12, trap.r * 0.86, 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
      const grad = ctx.createRadialGradient(trap.x - 4, trap.y - 4, 4, trap.x, trap.y, trap.r);
      grad.addColorStop(0, isL1 ? "rgba(85, 195, 240, 0.45)" : "rgba(75, 165, 220, 0.38)");
      grad.addColorStop(0.65, "rgba(34, 98, 145, 0.3)");
      grad.addColorStop(1, "rgba(18, 48, 82, 0.22)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(trap.x, trap.y, trap.r, trap.r * 0.76, 0.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isL1 ? "rgba(145, 225, 255, 0.42)" : "rgba(135, 215, 255, 0.32)";
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // Subtle shimmer ripple(s)
      const pulse = ((state.time * 0.9 + trap.x) % 1) * trap.r * 0.65;
      ctx.strokeStyle = "rgba(180, 235, 255, 0.28)";
      ctx.beginPath();
      ctx.arc(trap.x, trap.y, 4 + pulse, 0, Math.PI * 2);
      ctx.stroke();

      if (isL1) {
        ctx.fillStyle = "rgba(215, 248, 255, 0.25)";
        ctx.beginPath();
        ctx.ellipse(trap.x - trap.r * 0.32, trap.y - trap.r * 0.22, trap.r * 0.24, trap.r * 0.1, -0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Bone & pebble scatter
      ctx.fillStyle = isL1 ? "rgba(22, 18, 15, 0.56)" : "rgba(32, 26, 20, 0.45)";
      ctx.beginPath();
      ctx.arc(trap.x, trap.y, trap.r, 0, Math.PI * 2);
      ctx.fill();

      if (isL1) {
        ctx.strokeStyle = "rgba(195, 175, 140, 0.22)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      const offsets = [
        [-10, -6, 8, 5],
        [-6, 9, 10, -4],
        [4, -10, 12, 6],
      ];
      for (const [x1, y1, x2, y2] of offsets) {
        if (isL1) {
          ctx.strokeStyle = "#453a2e";
          ctx.lineWidth = 4.6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(trap.x + x1, trap.y + y1);
          ctx.lineTo(trap.x + x2, trap.y + y2);
          ctx.stroke();
        }
        ctx.strokeStyle = isL1 ? "#e6dac0" : "#d8ccb2";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(trap.x + x1, trap.y + y1);
        ctx.lineTo(trap.x + x2, trap.y + y2);
        ctx.stroke();
        if (isL1) {
          ctx.fillStyle = "#e6dac0";
          ctx.beginPath();
          ctx.arc(trap.x + x1, trap.y + y1, 2.2, 0, Math.PI * 2);
          ctx.arc(trap.x + x2, trap.y + y2, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = "#b5a68a";
      for (let i = 0; i < (isL1 ? 8 : 5); i++) {
        const a = i * 1.15;
        ctx.beginPath();
        ctx.arc(trap.x + Math.cos(a) * (10 + (i % 3) * 3), trap.y + Math.sin(a) * (8 + (i % 2) * 3), 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawDragonZone() {
    const d = state.dragon;
    ctx.save();

    // Hearing radius subtle ring
    const ringAlpha = d.state === "awake" ? 0.28 : d.state === "stirring" ? 0.22 : 0.1;
    ctx.strokeStyle =
      d.state === "awake"
        ? `rgba(255, 70, 45, ${ringAlpha})`
        : d.state === "stirring"
          ? `rgba(240, 185, 91, ${ringAlpha})`
          : `rgba(110, 220, 200, ${ringAlpha})`;
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.listenRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Gold coin hoard beneath the dragon
    const hoardGrad = ctx.createRadialGradient(d.x, d.y, 12, d.x, d.y, d.r * 1.35);
    hoardGrad.addColorStop(0, "rgba(255, 195, 70, 0.26)");
    hoardGrad.addColorStop(1, "rgba(255, 160, 40, 0)");
    ctx.fillStyle = hoardGrad;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r * 1.35, 0, Math.PI * 2);
    ctx.fill();

    for (const gp of d.goldPoints) {
      ctx.fillStyle = "#d99b26";
      ctx.beginPath();
      ctx.arc(gp.x, gp.y, gp.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffe07d";
      ctx.beginPath();
      ctx.arc(gp.x - 1, gp.y - 1, gp.r * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawExitPortal() {
    const ex = state.level.exit;
    const unlocked = state.gems.every((g) => g.collected);
    ctx.save();

    const glow = ctx.createRadialGradient(ex.x, ex.y, 4, ex.x, ex.y, ex.radius * 1.7);
    if (unlocked) {
      glow.addColorStop(0, "rgba(85, 255, 215, 0.72)");
      glow.addColorStop(1, "rgba(70, 224, 194, 0)");
    } else {
      glow.addColorStop(0, "rgba(130, 140, 175, 0.22)");
      glow.addColorStop(1, "rgba(90, 100, 130, 0)");
    }
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(ex.x, ex.y, ex.radius * 1.7, 0, Math.PI * 2);
    ctx.fill();

    // Stone archway base
    ctx.fillStyle = unlocked ? "#163b3b" : "#242836";
    ctx.strokeStyle = unlocked ? "#46e0c2" : "#5e657d";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ex.x, ex.y, ex.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rotating inner rune ring when unlocked
    ctx.translate(ex.x, ex.y);
    ctx.rotate(unlocked ? state.time * 1.4 : 0);
    ctx.strokeStyle = unlocked ? "#9effea" : "#4b5166";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const rx = Math.cos(a) * (ex.radius * 0.62);
      const ry = Math.sin(a) * (ex.radius * 0.62);
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.stroke();

    ctx.restore();
  }

  function drawObstacles() {
    const isL1 = state.levelIndex === 0;
    ctx.save();
    // Interior stone walls
    for (const w of state.level.walls) {
      ctx.fillStyle = "#1e2232";
      ctx.strokeStyle = "#363d56";
      ctx.lineWidth = 2;
      roundedRectPath(ctx, w.x, w.y, w.w, w.h, 8);
      ctx.fill();
      ctx.stroke();

      // Top highlight
      ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
      ctx.fillRect(w.x + 4, w.y + 4, Math.max(0, w.w - 8), 5);
    }

    // Stalagmite pillars
    for (const p of state.level.pillars) {
      // Drop shadow
      ctx.fillStyle = isL1 ? "rgba(0, 0, 0, 0.56)" : "rgba(0, 0, 0, 0.48)";
      ctx.beginPath();
      ctx.ellipse(p.x + 6, p.y + 8, p.r * 1.1, p.r * 0.96, 0, 0, Math.PI * 2);
      ctx.fill();

      if (isL1) {
        // Faceted multi-tiered cavern stalagmite
        const outerGrad = ctx.createRadialGradient(p.x - p.r * 0.35, p.y - p.r * 0.35, 3, p.x, p.y, p.r);
        outerGrad.addColorStop(0, "#4b5573");
        outerGrad.addColorStop(0.55, "#262c40");
        outerGrad.addColorStop(1, "#121521");
        ctx.fillStyle = outerGrad;
        ctx.beginPath();
        const sides = 10;
        for (let i = 0; i < sides; i++) {
          const a = (i / sides) * Math.PI * 2 + p.x * 0.03;
          const jitter = 0.92 + ((i * 7 + p.y) % 5) * 0.025;
          const rx = p.x + Math.cos(a) * p.r * jitter;
          const ry = p.y + Math.sin(a) * p.r * jitter;
          if (i === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(180, 200, 235, 0.2)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Stepped inner rock ridge & faint moss accent
        ctx.fillStyle = "rgba(55, 130, 110, 0.16)";
        ctx.beginPath();
        ctx.arc(p.x - p.r * 0.25, p.y + p.r * 0.22, p.r * 0.46, 0, Math.PI * 2);
        ctx.fill();

        const capGrad = ctx.createRadialGradient(p.x - 4, p.y - 4, 2, p.x, p.y, p.r * 0.56);
        capGrad.addColorStop(0, "#667396");
        capGrad.addColorStop(1, "#2b3248");
        ctx.fillStyle = capGrad;
        ctx.beginPath();
        ctx.arc(p.x - 1.5, p.y - 1.5, p.r * 0.54, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
        ctx.lineWidth = 1;
        ctx.stroke();
      } else {
        const grad = ctx.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.3, 4, p.x, p.y, p.r);
        grad.addColorStop(0, "#3a4159");
        grad.addColorStop(0.65, "#23283a");
        grad.addColorStop(1, "#141724");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "rgba(180, 195, 230, 0.14)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawFourPointStar(arm) {
    ctx.beginPath();
    ctx.moveTo(0, -arm);
    ctx.lineTo(arm * 0.28, -arm * 0.28);
    ctx.lineTo(arm, 0);
    ctx.lineTo(arm * 0.28, arm * 0.28);
    ctx.lineTo(0, arm);
    ctx.lineTo(-arm * 0.28, arm * 0.28);
    ctx.lineTo(-arm, 0);
    ctx.lineTo(-arm * 0.28, -arm * 0.28);
    ctx.closePath();
    ctx.fill();
  }

  function drawCrystalSparkles(cx, cy, color, orbitRadius, seed, count = 4) {
    for (let i = 0; i < count; i++) {
      const phase = state.time * 1.45 + seed + i * ((Math.PI * 2) / count);
      const twinkle = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(state.time * 4.2 + seed + i * 1.9), 2);
      const rx = cx + Math.cos(phase) * (orbitRadius + Math.sin(phase * 1.7) * 3.5);
      const ry = cy + Math.sin(phase * 0.9) * (orbitRadius * 0.72) - ((state.time * 10 + i * 7) % 10);
      const arm = (2.6 + (i % 2) * 1.2) * twinkle;

      ctx.save();
      ctx.translate(rx, ry);
      ctx.globalAlpha = 0.25 + twinkle * 0.7;
      ctx.fillStyle = "#ffffff";
      drawFourPointStar(arm);

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0.8, arm * 0.32), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawCrystal(cry) {
    const isL1 = state.levelIndex === 0;
    const seed = cry.x * 0.07 + cry.y * 0.05;
    const floatY = Math.sin(state.time * 2.1 + seed) * 3.4;
    const tilt = Math.sin(state.time * 1.35 + seed) * 0.055;
    const pulse = 0.84 + 0.16 * Math.sin(state.time * 2.5 + seed);
    const shimmer = 0.35 + 0.45 * Math.pow(0.5 + 0.5 * Math.sin(state.time * 2.0 + seed), 2);
    const shards = isL1
      ? [
        { ang: -0.42, ox: -cry.size * 0.35, oy: 2, scale: 0.68 },
        { ang: 0.38, ox: cry.size * 0.35, oy: 3, scale: 0.62 },
        { ang: 0.04, ox: 0, oy: 0, scale: 1.0 },
      ]
      : [
        { ang: -0.28, ox: -cry.size * 0.24, oy: 2, scale: 0.62 },
        { ang: 0.08, ox: 0, oy: 0, scale: 1.0 },
      ];

    ctx.save();
    ctx.translate(cry.x, cry.y);

    // Subtle ground shadow reacting to crystal float height
    const shadowScale = 1 - floatY / 16;
    ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
    ctx.beginPath();
    ctx.ellipse(0, cry.size * 0.72, cry.size * 0.58 * shadowScale, cry.size * 0.22 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dual-layer pulsing crystal bloom
    const glowRadius = cry.size * (isL1 ? 3.25 : 2.95) * pulse;
    const glow = ctx.createRadialGradient(0, floatY, 1, 0, floatY, glowRadius);
    glow.addColorStop(0, `${cry.color}aa`);
    glow.addColorStop(0.45, `${cry.color}3b`);
    glow.addColorStop(1, `${cry.color}00`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, floatY, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(0, floatY);
    ctx.rotate(tilt);

    for (const sh of shards) {
      ctx.save();
      ctx.translate(sh.ox, sh.oy);
      ctx.rotate(sh.ang);
      const s = cry.size * sh.scale;
      ctx.fillStyle = cry.color;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.58)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.48, -s * 0.1);
      ctx.lineTo(0, s * 0.65);
      ctx.lineTo(-s * 0.48, -s * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Animated inner crystal specular facet
      ctx.fillStyle = `rgba(255, 255, 255, ${shimmer})`;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.82);
      ctx.lineTo(s * 0.2, -s * 0.14);
      ctx.lineTo(0, s * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    // Orbiting twinkle sparkles around each crystal
    drawCrystalSparkles(0, floatY - 2, cry.color, cry.size * 1.28, seed, 4);

    ctx.restore();
  }

  function drawGem(gem) {
    if (gem.collected && gem.collectAnim >= 1) return;

    const anim = gem.collected ? gem.collectAnim : 0;
    const bob = gem.collected ? -anim * 20 : Math.sin(state.time * 3.0 + gem.bobOffset) * 4.2;
    const pulse = 0.86 + 0.14 * Math.sin(state.time * 3.8 + gem.bobOffset);
    const shimmer = 0.45 + 0.45 * Math.pow(0.5 + 0.5 * Math.sin(state.time * 2.6 + gem.bobOffset), 2);
    const collectScale = gem.collected ? (1 + anim * 0.45) * (1 - anim) : 1;

    ctx.save();
    ctx.translate(gem.x, gem.y);

    if (gem.collected) {
      // Expanding silent collection shockwave ring
      ctx.save();
      ctx.globalAlpha = (1 - anim) * 0.85;
      ctx.strokeStyle = gem.color;
      ctx.lineWidth = 2.4 * (1 - anim * 0.6);
      ctx.beginPath();
      ctx.arc(0, 0, 10 + anim * 32, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#fff3b8";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, 6 + anim * 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      // Subtle shadow beneath floating relic
      const shadowScale = 1 - bob / 18;
      ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
      ctx.beginPath();
      ctx.ellipse(0, 13, 8 * shadowScale, 3.2 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(0, bob);
    if (gem.collected) {
      ctx.globalAlpha = Math.max(0, 1 - anim);
      ctx.rotate(anim * 3.2);
      ctx.scale(collectScale, collectScale);
    }

    const glowRadius = 29 * pulse;
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, glowRadius);
    glow.addColorStop(0, `${gem.color}cc`);
    glow.addColorStop(0.5, `${gem.color}48`);
    glow.addColorStop(1, `${gem.color}00`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    // Gentle rotating aura rays across all 5 levels
    ctx.save();
    ctx.rotate(state.time * 0.95 + gem.bobOffset);
    ctx.strokeStyle = `${gem.color}80`;
    ctx.lineWidth = 1.25;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 11.5, Math.sin(a) * 11.5);
      ctx.lineTo(Math.cos(a) * 17, Math.sin(a) * 17);
      ctx.stroke();
    }
    ctx.restore();

    // Ornate golden relic setting & 4 corner prongs across all 5 levels
    ctx.strokeStyle = "#f0b95b";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 10.6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#ffe08a";
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 10.6, Math.sin(a) * 10.6, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Faceted gemstone crown & inner core
    ctx.fillStyle = gem.color;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -11.5);
    ctx.lineTo(9.2, 0);
    ctx.lineTo(0, 11.5);
    ctx.lineTo(-9.2, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner dark contrast facet for jewel depth
    ctx.fillStyle = "rgba(10, 12, 24, 0.22)";
    ctx.beginPath();
    ctx.moveTo(0, 1.5);
    ctx.lineTo(5.2, 0);
    ctx.lineTo(0, 7.5);
    ctx.lineTo(-5.2, 0);
    ctx.closePath();
    ctx.fill();

    // Animated inner specular glint
    ctx.fillStyle = `rgba(255, 255, 255, ${shimmer})`;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(4.4, -1);
    ctx.lineTo(0, 1.5);
    ctx.lineTo(-4.4, -1);
    ctx.closePath();
    ctx.fill();

    if (!gem.collected) {
      // Orbiting twinkle sparkles around collectible relics
      drawCrystalSparkles(0, 0, gem.color, 17.5, gem.bobOffset, 4);
    }

    ctx.restore();
  }

  function drawDragon() {
    const d = state.dragon;
    const breathPhase = d.breathPhase ?? state.time * 1.65;
    const tailPhase = d.tailPhase ?? state.time * 1.25;
    const wakeP = d.wakeProgress ?? (d.state === "awake" ? 1 : d.state === "stirring" ? 0.42 : 0);
    const eyeOpen = d.eyeOpen ?? (d.state === "awake" ? 1 : d.state === "stirring" ? 0.52 : 0);
    const wingFlare = d.wingFlare ?? (d.state === "awake" ? 1 : d.state === "stirring" ? 0.32 : 0);

    // Smooth chest inhalation curve (0..1) and exhale ember factor
    const breathWave = Math.sin(breathPhase);
    const inhale = 0.5 + 0.5 * breathWave;
    const chestScaleX = 1 + breathWave * (0.024 + wakeP * 0.02);
    const chestScaleY = 1 + breathWave * (0.044 + wakeP * 0.025);
    const headBob = breathWave * (1.8 + wakeP * 1.4);

    ctx.save();
    ctx.translate(d.x, d.y);

    // Subtle pulsing heat/ember aura around the dragon
    const auraRadius = d.r * (1.75 + wakeP * 0.45 + inhale * 0.14);
    const auraAlpha = 0.14 + wakeP * 0.24 + inhale * 0.08;
    const aura = ctx.createRadialGradient(0, 0, d.r * 0.3, 0, 0, auraRadius);
    aura.addColorStop(0, `rgba(255, ${Math.round(115 - wakeP * 40)}, 36, ${auraAlpha})`);
    aura.addColorStop(0.58, `rgba(215, 58, 28, ${auraAlpha * 0.48})`);
    aura.addColorStop(1, "rgba(180, 30, 15, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, auraRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(d.facing);

    // Grounded Wyrm shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.44)";
    ctx.beginPath();
    ctx.ellipse(-5, 4, d.r * 0.88, d.r * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    // Natural multi-segment sinuous tail with dorsal spikes & barbed tip
    const tailSegments = 8;
    const tailPts = [];
    const tailSwingAmp = 10 + wakeP * 12;
    for (let i = 0; i <= tailSegments; i++) {
      const t = i / tailSegments;
      const baseX = -d.r * (0.48 + t * 1.02);
      const curlY = Math.sin(t * Math.PI * 0.95) * (16 - wakeP * 8);
      const swayY = Math.sin(tailPhase - i * 0.62) * (t * tailSwingAmp);
      const swayX = Math.cos(tailPhase * 0.7 - i * 0.5) * (t * 4);
      tailPts.push({ x: baseX + swayX, y: curlY + swayY, w: 14 * (1 - t * 0.76) });
    }

    for (let i = 0; i < tailPts.length - 1; i++) {
      const a = tailPts[i];
      const b = tailPts[i + 1];
      ctx.strokeStyle = "#360e0d";
      ctx.lineWidth = a.w + 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      ctx.strokeStyle = i % 2 === 0 ? "#8a251f" : "#701b19";
      ctx.lineWidth = a.w;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      if (i % 2 === 1) {
        ctx.fillStyle = "#e3b354";
        ctx.beginPath();
        ctx.arc(a.x, a.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Barbed spade tail tip aligned with final segment
    const tailPrev = tailPts[tailPts.length - 2];
    const tailTip = tailPts[tailPts.length - 1];
    const tipAngle = Math.atan2(tailTip.y - tailPrev.y, tailTip.x - tailPrev.x);
    ctx.save();
    ctx.translate(tailTip.x, tailTip.y);
    ctx.rotate(tipAngle);
    ctx.fillStyle = "#b8392b";
    ctx.strokeStyle = "#2b0c0c";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-2, -6);
    ctx.lineTo(1, 0);
    ctx.lineTo(-2, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Articulated bat-like wings (smoothly flare outward when stirring/waking, rise gently with breath)
    const wingBreath = inhale * (3.5 + wakeP * 2);
    for (const side of [-1, 1]) {
      const spreadY = side * (d.r * (0.78 + wingFlare * 0.62) + wingBreath);
      const tipX = -d.r * (0.68 + wingFlare * 0.28);
      const midY = side * (d.r * (0.98 + wingFlare * 0.42) + wingBreath);
      const elbowX = -2 - wingFlare * 10;
      const elbowY = side * (16 + wingFlare * 14);

      const wingGrad = ctx.createLinearGradient(-6, side * 12, tipX, spreadY);
      wingGrad.addColorStop(0, wakeP > 0.6 ? "#9e2920" : "#671d1b");
      wingGrad.addColorStop(1, "#2f0c0d");

      ctx.fillStyle = wingGrad;
      ctx.strokeStyle = "#230808";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, side * 11);
      ctx.quadraticCurveTo(elbowX - 18, midY, tipX, spreadY * 0.72);
      ctx.quadraticCurveTo(tipX + 10, spreadY * 0.44, -d.r * 0.6, side * (22 + wingFlare * 12));
      ctx.quadraticCurveTo(-24, side * 16, -12, side * 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing inner wing veins & bone struts
      ctx.strokeStyle = `rgba(255, ${Math.round(145 - wakeP * 35)}, 65, ${0.22 + wakeP * 0.38})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-6, side * 12);
      ctx.lineTo(elbowX - 14, elbowY);
      ctx.lineTo(tipX + 4, spreadY * 0.66);
      ctx.moveTo(elbowX - 14, elbowY);
      ctx.lineTo(tipX + 12, spreadY * 0.45);
      ctx.stroke();
    }

    // Clawed forelimbs resting atop the gold hoard
    for (const side of [-1, 1]) {
      const pawX = d.r * (0.28 + wingFlare * 0.08);
      const pawY = side * (d.r * 0.44 + wingFlare * 4);
      ctx.fillStyle = "#8a261f";
      ctx.strokeStyle = "#2b0c0c";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(pawX, pawY, 9, 5.5, side * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ead4a8";
      for (let c = -1; c <= 1; c++) {
        ctx.beginPath();
        ctx.arc(pawX + 8, pawY + c * 2.6, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Scaled muscular torso expanding smoothly with breathing
    ctx.save();
    ctx.scale(chestScaleX, chestScaleY);

    const bodyGrad = ctx.createRadialGradient(4, -5, 5, -6, 0, d.r * 0.78);
    bodyGrad.addColorStop(0, wakeP > 0.6 ? "#e04d30" : "#b83929");
    bodyGrad.addColorStop(0.65, "#7d201a");
    bodyGrad.addColorStop(1, "#3e0e0e");
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = "#260808";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-6, 0, d.r * 0.69, d.r * 0.54, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Subtle glowing ember seams along the chest/ribs
    ctx.strokeStyle = `rgba(255, 130, 50, ${0.12 + inhale * 0.16 + wakeP * 0.3})`;
    ctx.lineWidth = 1.5;
    for (const ribX of [-20, -10, 0, 10]) {
      ctx.beginPath();
      ctx.arc(ribX, 0, d.r * 0.34, -0.7, 0.7);
      ctx.stroke();
    }

    // Dorsal golden-bronze spine ridges
    for (let i = -3; i <= 1; i++) {
      ctx.fillStyle = "#e8b454";
      ctx.strokeStyle = "#4d2c0b";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(i * 11, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Neck & sculpted horned head (extends slightly forward and bobs subtly with breath)
    const neckShift = wakeP * 6 + headBob * 0.45;
    ctx.save();
    ctx.translate(neckShift, 0);

    // Neck bridge
    ctx.fillStyle = "#91281f";
    ctx.beginPath();
    ctx.ellipse(d.r * 0.24, 0, 14, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head & tapered snout
    const headGrad = ctx.createLinearGradient(d.r * 0.2, 0, d.r * 0.98, 0);
    headGrad.addColorStop(0, wakeP > 0.6 ? "#e24f31" : "#bd3b2c");
    headGrad.addColorStop(1, "#7c2019");
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = "#2c0909";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(d.r * 0.2, -18);
    ctx.quadraticCurveTo(d.r * 0.56, -15, d.r * 0.97, -8);
    ctx.lineTo(d.r * 1.02, 0);
    ctx.lineTo(d.r * 0.97, 8);
    ctx.quadraticCurveTo(d.r * 0.56, 15, d.r * 0.2, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Curved ivory horns
    for (const side of [-1, 1]) {
      ctx.strokeStyle = "#3a1e0e";
      ctx.lineWidth = 5.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(d.r * 0.34, side * 13);
      ctx.quadraticCurveTo(d.r * 0.08, side * 29, -6, side * 25);
      ctx.stroke();

      ctx.strokeStyle = "#ebd7ab";
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(d.r * 0.34, side * 13);
      ctx.quadraticCurveTo(d.r * 0.08, side * 29, -6, side * 25);
      ctx.stroke();
    }

    // Glowing nostrils pulsing warmer on exhale
    const nostrilGlow = 0.55 + (1 - inhale) * 0.45;
    for (const side of [-1, 1]) {
      const nx = d.r * 0.89;
      const ny = side * 4.2;
      ctx.fillStyle = `rgba(255, 165, 65, ${0.35 * nostrilGlow + wakeP * 0.3})`;
      ctx.beginPath();
      ctx.arc(nx, ny, 4.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = wakeP > 0.6 ? "#fff08a" : "#ff7b2e";
      ctx.beginPath();
      ctx.arc(nx, ny, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Smoothly opening dragon eyes (from peaceful sleeping lid -> glowing amber slit -> blazing eye)
    for (const side of [-1, 1]) {
      const ey = side * 9.5;
      const ex = d.r * 0.54;
      if (eyeOpen < 0.08) {
        ctx.strokeStyle = "#2b0c0c";
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.moveTo(ex - 4.5, ey);
        ctx.quadraticCurveTo(ex, ey + side * 2.2, ex + 4.5, ey);
        ctx.stroke();
      } else {
        const eyeGlow = ctx.createRadialGradient(ex, ey, 1, ex, ey, 9 * eyeOpen);
        eyeGlow.addColorStop(0, wakeP > 0.6 ? "rgba(255, 235, 110, 0.85)" : "rgba(255, 155, 45, 0.6)");
        eyeGlow.addColorStop(1, "rgba(255, 100, 20, 0)");
        ctx.fillStyle = eyeGlow;
        ctx.beginPath();
        ctx.arc(ex, ey, 9 * eyeOpen, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = wakeP > 0.6 ? "#ffef70" : "#ff9b2e";
        ctx.beginPath();
        ctx.ellipse(ex, ey, 4.6, 3.2 * eyeOpen, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#190404";
        ctx.fillRect(ex - 0.8, ey - 2.6 * eyeOpen, 1.6, 5.2 * eyeOpen);
      }
    }

    ctx.restore();
    ctx.restore();

    // Floating Zzz when deeply asleep
    if (d.state === "sleeping") {
      ctx.save();
      ctx.font = "bold 16px Georgia, serif";
      ctx.fillStyle = "rgba(155, 235, 220, 0.78)";
      for (let i = 0; i < 3; i++) {
        const phase = (state.time * 0.45 + i * 0.33) % 1;
        const zx = d.x + Math.cos(d.facing) * 38 + Math.sin(phase * 4) * 6 + i * 8;
        const zy = d.y - 26 - phase * 42;
        ctx.globalAlpha = (1 - phase) * 0.85;
        ctx.fillText("Z", zx, zy);
      }
      ctx.restore();
    }
  }

  function drawPlayerDashTrail() {
    const p = state.player;
    if (!p || p.dashTrail.length === 0) return;

    ctx.save();
    // Glowing cyan speed ribbon connecting trail nodes up to player
    if (p.dashTrail.length >= 1) {
      for (let i = 0; i < p.dashTrail.length; i++) {
        const cur = p.dashTrail[i];
        const next = i + 1 < p.dashTrail.length ? p.dashTrail[i + 1] : p;
        const alpha = Math.max(0, cur.life / cur.maxLife);
        ctx.strokeStyle = `rgba(123, 232, 255, ${alpha * 0.45})`;
        ctx.lineWidth = Math.max(2, p.r * 1.15 * alpha);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cur.x, cur.y);
        ctx.lineTo(next.x, next.y);
        ctx.stroke();
      }
    }

    // Fading translucent silhouette ghosts behind the player
    for (const ghost of p.dashTrail) {
      const alpha = Math.max(0, ghost.life / ghost.maxLife);
      ctx.save();
      ctx.translate(ghost.x, ghost.y);
      ctx.rotate(ghost.angle);
      ctx.globalAlpha = alpha * 0.42;

      const ghostGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, p.r * 1.35);
      ghostGrad.addColorStop(0, "rgba(123, 232, 255, 0.75)");
      ghostGrad.addColorStop(1, "rgba(70, 224, 194, 0)");
      ctx.fillStyle = ghostGrad;
      ctx.beginPath();
      ctx.arc(0, 0, p.r * 1.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#5ec8f2";
      ctx.beginPath();
      ctx.ellipse(-2, 0, p.r * 0.9, p.r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawPlayer() {
    const p = state.player;
    const isDashing = p.dashTimer > 0;
    const sneak = isDashing ? 0 : Math.max(0, Math.min(1, p.sneakBlend ?? (p.sneaking ? 1 : 0)));
    const dashProgress = isDashing ? 1 - p.dashTimer / DASH_DURATION : 0;
    const dashStretch = isDashing ? Math.sin(dashProgress * Math.PI) : 0;
    const cadence = 15 - sneak * 7;
    const stride = p.moving ? Math.sin(state.time * cadence) * (1 - sneak * 0.35) : 0;
    const sway = p.moving
      ? Math.cos(state.time * cadence) * (1.4 - sneak * 0.65)
      : Math.sin(state.time * 2.2) * (0.5 - sneak * 0.2);

    const mixRgb = (a, b, t) =>
      `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)}, ${Math.round(a[1] + (b[1] - a[1]) * t)}, ${Math.round(a[2] + (b[2] - a[2]) * t)})`;
    const cloakMain = isDashing ? "#2e7a9e" : mixRgb([47, 78, 130], [31, 90, 86], sneak);
    const cloakDark = isDashing ? "#174863" : mixRgb([28, 47, 82], [18, 56, 54], sneak);
    const cloakTrim = isDashing ? "#8cf0ff" : mixRgb([227, 179, 84], [105, 224, 203], sneak);

    ctx.save();
    ctx.translate(p.x, p.y);

    // Subtle on-canvas dash cooldown ring while recharging
    if (p.dashCooldown > 0 && !isDashing) {
      const readyFrac = Math.max(0, Math.min(1, 1 - p.dashCooldown / DASH_COOLDOWN));
      ctx.save();
      ctx.strokeStyle = "rgba(123, 232, 255, 0.18)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, p.r + 7, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(123, 232, 255, 0.75)";
      ctx.beginPath();
      ctx.arc(0, 0, p.r + 7, -Math.PI / 2, -Math.PI / 2 + readyFrac * Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Smooth stealth aura ring around the crouching player
    if (sneak > 0.02 && !isDashing) {
      ctx.save();
      ctx.rotate(state.time * 0.9);
      ctx.strokeStyle = `rgba(70, 224, 194, ${(0.58 * sneak).toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, p.r + 8 - sneak * 2.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    ctx.rotate(p.angle);
    if (isDashing) {
      ctx.scale(1 + dashStretch * 0.24, 1 - dashStretch * 0.14);
    } else if (sneak > 0.005) {
      // Hunker low and tuck shoulders/frame smoothly into crouch
      ctx.translate(sneak * 1.4, 0);
      ctx.scale(1 - sneak * 0.12, 1 - sneak * 0.17);
    }

    // Dash wind trail & glowing burst aura
    if (isDashing) {
      const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, p.r * 1.9);
      aura.addColorStop(0, "rgba(140, 240, 255, 0.45)");
      aura.addColorStop(1, "rgba(140, 240, 255, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, p.r * 1.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(155, 232, 255, 0.75)";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      for (const [wy, len] of [[-7, 16], [0, 22], [7, 16]]) {
        ctx.beginPath();
        ctx.moveTo(-p.r - len, wy);
        ctx.lineTo(-p.r + 2, wy);
        ctx.stroke();
      }
    }

    // Ground shadow
    ctx.fillStyle = `rgba(0, 0, 0, ${(0.48 + sneak * 0.12).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(-1 + sneak * 0.8, 2.5 - sneak * 0.8, p.r * (1.05 - sneak * 0.08), p.r * (0.92 - sneak * 0.1), 0, 0, Math.PI * 2);
    ctx.fill();

    // Stepping leather boots (closer tiptoe steps when crouching)
    ctx.fillStyle = "#3b2516";
    ctx.strokeStyle = "#1c1008";
    ctx.lineWidth = 1;
    for (const [side, offset] of [[-1, stride * 4], [1, -stride * 4]]) {
      ctx.beginPath();
      ctx.ellipse(3 - sneak * 1.1 + offset, side * (5.5 - sneak * 1.1), 4.5 - sneak * 0.5, 2.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Flowing travel cloak & cape tail
    const cloakGrad = ctx.createLinearGradient(-p.r - 6, 0, p.r * 0.7, 0);
    cloakGrad.addColorStop(0, cloakDark);
    cloakGrad.addColorStop(1, cloakMain);
    ctx.fillStyle = cloakGrad;
    ctx.strokeStyle = cloakTrim;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(4, -p.r + 2);
    ctx.quadraticCurveTo(-p.r * 1.15, -p.r * 0.75 + sway * 0.5, -p.r - 6 + sneak * 2, sway);
    ctx.quadraticCurveTo(-p.r * 1.15, p.r * 0.75 + sway * 0.5, 4, p.r - 2);
    ctx.quadraticCurveTo(p.r * 0.6, 0, 4, -p.r + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Leather adventurer backpack & bedroll
    ctx.fillStyle = "#694124";
    ctx.strokeStyle = "#2e1a0d";
    ctx.lineWidth = 1.2;
    roundedRectPath(ctx, -11 + sneak * 1.2, -6.5, 7, 13, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#9c7b4f";
    ctx.fillRect(-10.5 + sneak * 1.2, -5.5, 2.2, 11);

    // Shoulder pauldrons & tunic chest (pulled tight while crouched)
    ctx.fillStyle = "#4d3524";
    ctx.strokeStyle = "#d9c29c";
    ctx.lineWidth = 1.1;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(1 + sneak * 0.9, side * (8.5 - sneak * 1.4), 5.2, 3.6, side * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Left arm & silver dungeon dagger
    ctx.strokeStyle = "#8a9ab8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(4, -9 + sneak * 1.4);
    ctx.lineTo(13 - sneak * 2.2, -10.5 + sneak * 2.4);
    ctx.stroke();
    ctx.fillStyle = "#d8b25c";
    ctx.fillRect(4, -10.5 + sneak * 1.4, 2.2, 3);

    // Right arm & brass lantern (shielded closer to body when sneaking)
    const lx = p.r * (0.96 - sneak * 0.2);
    const ly = 9.5 - sneak * 2.2;
    ctx.strokeStyle = "#5c3b23";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(3, 8.5 - sneak * 1.3);
    ctx.lineTo(lx - 2, ly);
    ctx.stroke();

    const lanternRadius = 13 - sneak * 4;
    const lanternGlow = ctx.createRadialGradient(lx, ly, 1, lx, ly, lanternRadius);
    lanternGlow.addColorStop(0, `rgba(255, 232, 135, ${(0.85 - sneak * 0.35).toFixed(2)})`);
    lanternGlow.addColorStop(1, "rgba(255, 175, 65, 0)");
    ctx.fillStyle = lanternGlow;
    ctx.beginPath();
    ctx.arc(lx, ly, lanternRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#c98b32";
    ctx.strokeStyle = "#3d2608";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(lx, ly, 4.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff1a6";
    ctx.beginPath();
    ctx.arc(lx + 0.5, ly, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Pointed adventurer hood & shadowed visage (hood pulled lower forward when crouching)
    ctx.fillStyle = "#f2cfb1";
    ctx.beginPath();
    ctx.arc(4.5 - sneak * 0.9, 0, 5.2, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.fill();

    const hoodGrad = ctx.createRadialGradient(2, -2, 1, 0, 0, 10);
    hoodGrad.addColorStop(0, cloakMain);
    hoodGrad.addColorStop(1, cloakDark);
    ctx.fillStyle = hoodGrad;
    ctx.strokeStyle = cloakTrim;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(7.5 + sneak * 1.6, -5.8);
    ctx.quadraticCurveTo(2 + sneak * 0.8, -8.5, -9, -1);
    ctx.lineTo(-12.5, 0);
    ctx.lineTo(-9, 1);
    ctx.quadraticCurveTo(2 + sneak * 0.8, 8.5, 7.5 + sneak * 1.6, 5.8);
    ctx.quadraticCurveTo(3.8 + sneak * 1.5, 0, 7.5 + sneak * 1.6, -5.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle hood fold highlight
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(2 + sneak * 1.1, -2.5);
    ctx.lineTo(-8, 0);
    ctx.stroke();

    ctx.restore();
  }

  function drawHazards() {
    for (const h of state.hazards) {
      ctx.save();

      // Faint patrol track & endpoint anchors so the path is readable
      ctx.strokeStyle = "rgba(255, 75, 58, 0.24)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(h.ax, h.ay);
      ctx.lineTo(h.bx, h.by);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(255, 95, 75, 0.35)";
      for (const [ex, ey] of [[h.ax, h.ay], [h.bx, h.by]]) {
        ctx.beginPath();
        ctx.arc(ex, ey, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Outer crimson danger glow
      const pulse = 1 + Math.sin(state.time * 7 + h.phase) * 0.1;
      const aura = ctx.createRadialGradient(h.x, h.y, 2, h.x, h.y, h.r * 2.1 * pulse);
      aura.addColorStop(0, "rgba(255, 75, 50, 0.72)");
      aura.addColorStop(0.55, "rgba(220, 35, 35, 0.28)");
      aura.addColorStop(1, "rgba(220, 35, 35, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r * 2.1 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Rotating spiked obsidian sentinel blades
      ctx.translate(h.x, h.y);
      ctx.rotate(h.spin);

      ctx.fillStyle = "#2b1218";
      ctx.strokeStyle = "#ff684a";
      ctx.lineWidth = 1.6;
      const spikes = 6;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const ang = (i / (spikes * 2)) * Math.PI * 2;
        const rad = i % 2 === 0 ? h.r + 3 : h.r * 0.58;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing molten eye core
      const coreGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, h.r * 0.55);
      coreGrad.addColorStop(0, "#fff2a8");
      coreGrad.addColorStop(0.5, "#ff5b2e");
      coreGrad.addColorStop(1, "#a81414");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(0, 0, h.r * 0.52, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  function drawFireballs() {
    for (const fb of state.fireballs) {
      ctx.save();
      const grad = ctx.createRadialGradient(fb.x, fb.y, 1, fb.x, fb.y, fb.r * 2);
      grad.addColorStop(0, "#fff4b8");
      grad.addColorStop(0.45, "#ff7828");
      grad.addColorStop(1, "rgba(255, 50, 20, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(fb.x, fb.y, fb.r * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawParticles() {
    for (const pt of state.particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (pt.shape === "sparkle") {
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.spin || 0);
        ctx.fillStyle = pt.color;
        drawFourPointStar(pt.size * (0.65 + alpha * 0.55));
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawFloatingTexts() {
    for (const ft of state.floatingTexts) {
      const progress = 1 - ft.life / ft.maxLife;
      const alpha = progress < 0.2 ? progress / 0.2 : Math.max(0, ft.life / (ft.maxLife * 0.8));
      const pop = progress < 0.16 ? 0.85 + (progress / 0.16) * 0.22 : 1.07 - progress * 0.07;

      ctx.save();
      ctx.translate(ft.x, ft.y);
      ctx.scale(pop, pop);
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.font = "bold 14px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.strokeStyle = "rgba(8, 10, 16, 0.9)";
      ctx.lineWidth = 3.5;
      ctx.strokeText(ft.text, 0, 0);
      ctx.fillStyle = "#ffe599";
      ctx.fillText(ft.text, 0, 0);
      ctx.restore();
    }
  }

  function drawCaveBorder() {
    const isL1 = state.levelIndex === 0;
    ctx.save();
    ctx.fillStyle = "#0b0d14";
    ctx.strokeStyle = isL1 ? "#343b54" : "#2b3044";
    ctx.lineWidth = 3;

    // Top, bottom, left, right rocky walls
    ctx.fillRect(0, 0, WIDTH, WALL_MARGIN);
    ctx.fillRect(0, HEIGHT - WALL_MARGIN, WIDTH, WALL_MARGIN);
    ctx.fillRect(0, 0, WALL_MARGIN, HEIGHT);
    ctx.fillRect(WIDTH - WALL_MARGIN, 0, WALL_MARGIN, HEIGHT);

    if (isL1) {
      // Sculpted rocky rim crags along the cavern border (visual only; collision stays at WALL_MARGIN)
      ctx.fillStyle = "#181d2b";
      ctx.strokeStyle = "#2b334a";
      ctx.lineWidth = 1.5;
      for (let x = 24; x < WIDTH - 20; x += 52) {
        const bumpTop = 5 + ((x * 13) % 7);
        const bumpBot = 5 + ((x * 19) % 7);
        ctx.beginPath();
        ctx.ellipse(x, WALL_MARGIN - 5, 22, bumpTop + 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x + 14, HEIGHT - WALL_MARGIN + 5, 22, bumpBot + 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let y = 28; y < HEIGHT - 20; y += 52) {
        const bumpLeft = 5 + ((y * 11) % 7);
        const bumpRight = 5 + ((y * 17) % 7);
        ctx.beginPath();
        ctx.ellipse(WALL_MARGIN - 5, y, bumpLeft + 4, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(WIDTH - WALL_MARGIN + 5, y + 12, bumpRight + 4, 22, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.strokeRect(WALL_MARGIN, WALL_MARGIN, WIDTH - WALL_MARGIN * 2, HEIGHT - WALL_MARGIN * 2);
    ctx.restore();
  }

  function drawLevel1Atmosphere() {
    ctx.save();
    // Drifting low subterranean mist pockets near cavern corners
    const mists = [
      { x: 165, y: 155, r: 115, drift: 18, speed: 0.35, color: "rgba(95, 165, 185, 0.055)" },
      { x: 785, y: 170, r: 120, drift: 22, speed: 0.28, color: "rgba(70, 224, 194, 0.05)" },
      { x: 215, y: 475, r: 130, drift: 20, speed: 0.32, color: "rgba(120, 150, 220, 0.05)" },
      { x: 790, y: 465, r: 125, drift: 16, speed: 0.38, color: "rgba(95, 165, 185, 0.055)" },
    ];
    for (const m of mists) {
      const mx = m.x + Math.sin(state.time * m.speed + m.y) * m.drift;
      const my = m.y + Math.cos(state.time * (m.speed * 0.8) + m.x) * (m.drift * 0.5);
      const grad = ctx.createRadialGradient(mx, my, 10, mx, my, m.r);
      grad.addColorStop(0, m.color);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gentle glowing bioluminescent spores near crystal clusters
    for (let i = 0; i < 14; i++) {
      const base = LEVELS[0].crystals[i % LEVELS[0].crystals.length];
      const phase = state.time * 0.7 + i * 1.37;
      const sx = base.x + Math.sin(phase) * 28;
      const sy = base.y + Math.cos(phase * 0.85) * 24;
      ctx.globalAlpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(phase * 2.2));
      ctx.fillStyle = base.color;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDeepChamberAtmosphere() {
    const isInferno = state.levelIndex === 4;
    ctx.save();
    // Ambient shadow wisps (Level 4) or volcanic ember haze & sparks (Level 5)
    for (let i = 0; i < 16; i++) {
      const phase = state.time * (isInferno ? 0.95 : 0.55) + i * 1.13;
      const x = ((i * 193 + Math.sin(phase) * 34) % (WIDTH - 100)) + 50;
      const y = isInferno
        ? HEIGHT - 45 - (((state.time * 42 + i * 79) % (HEIGHT - 90)))
        : ((i * 137 + Math.cos(phase * 0.8) * 28) % (HEIGHT - 100)) + 50;
      ctx.globalAlpha = 0.28 + 0.32 * (0.5 + 0.5 * Math.sin(phase * 2));
      ctx.fillStyle = isInferno ? (i % 2 === 0 ? "#ff7733" : "#ffd25a") : "#b58cff";
      ctx.beginPath();
      ctx.arc(x, y, isInferno ? 2.1 : 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (isInferno) {
      const heatGlow = ctx.createRadialGradient(WIDTH * 0.5, HEIGHT * 0.5, 160, WIDTH * 0.5, HEIGHT * 0.5, WIDTH * 0.58);
      heatGlow.addColorStop(0, "rgba(255, 80, 25, 0)");
      heatGlow.addColorStop(1, `rgba(255, 65, 20, ${0.09 + 0.04 * Math.sin(state.time * 3)})`);
      ctx.fillStyle = heatGlow;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
    ctx.restore();
  }

  function drawObstacleShadows() {
    const p = state.player;
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.34)";

    // Cast directional shadows away from the player's lantern
    for (const w of state.level.walls) {
      const cx = w.x + w.w * 0.5;
      const cy = w.y + w.h * 0.5;
      const dx = cx - p.x;
      const dy = cy - p.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ox = (dx / dist) * 10;
      const oy = (dy / dist) * 10 + 4;
      roundedRectPath(ctx, w.x + ox, w.y + oy, w.w, w.h, 8);
      ctx.fill();
    }

    for (const pil of state.level.pillars) {
      const dx = pil.x - p.x;
      const dy = pil.y - p.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ox = (dx / dist) * 11;
      const oy = (dy / dist) * 11 + 4;
      ctx.beginPath();
      ctx.ellipse(pil.x + ox, pil.y + oy, pil.r * 1.15, pil.r * 1.02, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawWallTorches() {
    const profile = LEVEL_LIGHTING[state.levelIndex] || LEVEL_LIGHTING[0];
    ctx.save();
    profile.torches.forEach((torch, idx) => {
      const flicker = Math.sin(state.time * 13 + idx * 2.3) * 1.4 + Math.cos(state.time * 7 + idx) * 0.8;

      // Iron wall sconce base
      ctx.fillStyle = "#2b2019";
      ctx.strokeStyle = "#5a4232";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(torch.x, torch.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Flickering flame tongue
      ctx.fillStyle = `rgb(${profile.torchColor})`;
      ctx.beginPath();
      ctx.ellipse(torch.x + flicker * 0.25, torch.y - 2, 4.2 + flicker * 0.35, 6 + flicker * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fff3b8";
      ctx.beginPath();
      ctx.arc(torch.x + flicker * 0.15, torch.y - 1.2, 2.1, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawLightingOverlay() {
    const p = state.player;
    const d = state.dragon;
    const profile = LEVEL_LIGHTING[state.levelIndex] || LEVEL_LIGHTING[0];
    const flicker = Math.sin(state.time * 13) * 5 + Math.cos(state.time * 7) * 3.5;

    ctx.save();
    // 1. Atmospheric cave darkness vignette centered on the player's lantern
    const vignette = ctx.createRadialGradient(p.x, p.y, 68, p.x, p.y, profile.lanternRadius + flicker);
    vignette.addColorStop(0, profile.lanternCore);
    vignette.addColorStop(0.46, profile.midShade);
    vignette.addColorStop(1, profile.edgeShade);
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // 2. Additive firelight, crystal floor bloom & lantern light pools
    ctx.globalCompositeOperation = "lighter";

    // Player lantern halo
    const lx = p.x + Math.cos(p.angle) * (p.r * 0.9);
    const ly = p.y + Math.sin(p.angle) * (p.r * 0.9);
    const lanternPool = ctx.createRadialGradient(lx, ly, 4, lx, ly, 125 + flicker * 1.4);
    lanternPool.addColorStop(0, "rgba(255, 215, 120, 0.18)");
    lanternPool.addColorStop(0.5, "rgba(255, 170, 70, 0.07)");
    lanternPool.addColorStop(1, "rgba(255, 160, 60, 0)");
    ctx.fillStyle = lanternPool;
    ctx.beginPath();
    ctx.arc(lx, ly, 125 + flicker * 1.4, 0, Math.PI * 2);
    ctx.fill();

    if (p.dashTimer > 0) {
      const dashLight = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, 78);
      dashLight.addColorStop(0, "rgba(123, 232, 255, 0.24)");
      dashLight.addColorStop(1, "rgba(123, 232, 255, 0)");
      ctx.fillStyle = dashLight;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 78, 0, Math.PI * 2);
      ctx.fill();
    }

    // Realistic glowing crystal pools cast onto nearby stone
    for (const cry of state.level.crystals) {
      const pulse = 0.85 + 0.15 * Math.sin(state.time * 2.4 + cry.x * 0.05);
      const rad = cry.size * 5.2 * pulse;
      const cryLight = ctx.createRadialGradient(cry.x, cry.y, 2, cry.x, cry.y, rad);
      cryLight.addColorStop(0, `${cry.color}44`);
      cryLight.addColorStop(0.5, `${cry.color}18`);
      cryLight.addColorStop(1, `${cry.color}00`);
      ctx.fillStyle = cryLight;
      ctx.beginPath();
      ctx.arc(cry.x, cry.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wall torch / brazier firelight pools
    profile.torches.forEach((torch, idx) => {
      const tf = Math.sin(state.time * 11 + idx * 1.9) * 8 + Math.cos(state.time * 6.5 + idx) * 5;
      const rad = 110 + tf;
      const torchLight = ctx.createRadialGradient(torch.x, torch.y, 4, torch.x, torch.y, rad);
      torchLight.addColorStop(0, `rgba(${profile.torchColor}, 0.22)`);
      torchLight.addColorStop(0.45, `rgba(${profile.torchColor}, 0.09)`);
      torchLight.addColorStop(1, `rgba(${profile.torchColor}, 0)`);
      ctx.fillStyle = torchLight;
      ctx.beginPath();
      ctx.arc(torch.x, torch.y, rad, 0, Math.PI * 2);
      ctx.fill();
    });

    // Dragon breathing ember / firelight aura
    const wakeFactor = d.wakeProgress ?? (d.state === "awake" ? 1 : 0.15);
    const breathPulse = 0.5 + 0.5 * Math.sin(d.breathPhase ?? state.time * 1.7);
    const emberRad = d.r * (2.5 + wakeFactor * 0.7 + breathPulse * 0.25);
    const emberAlpha = 0.14 + wakeFactor * 0.22 + breathPulse * 0.06;
    const ember = ctx.createRadialGradient(d.x, d.y, 16, d.x, d.y, emberRad);
    ember.addColorStop(0, `rgba(${profile.dragonColor}, ${emberAlpha})`);
    ember.addColorStop(0.55, `rgba(${profile.dragonColor}, ${emberAlpha * 0.4})`);
    ember.addColorStop(1, `rgba(${profile.dragonColor}, 0)`);
    ctx.fillStyle = ember;
    ctx.beginPath();
    ctx.arc(d.x, d.y, emberRad, 0, Math.PI * 2);
    ctx.fill();

    // Moving fireball light pools
    for (const fb of state.fireballs) {
      const fbLight = ctx.createRadialGradient(fb.x, fb.y, 2, fb.x, fb.y, fb.r * 5.5);
      fbLight.addColorStop(0, "rgba(255, 190, 85, 0.34)");
      fbLight.addColorStop(1, "rgba(255, 70, 20, 0)");
      ctx.fillStyle = fbLight;
      ctx.beginPath();
      ctx.arc(fb.x, fb.y, fb.r * 5.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawDustAndBanner() {
    ctx.save();
    for (const dust of state.ambientDust) {
      ctx.globalAlpha = dust.alpha;
      ctx.fillStyle = "#f2dcb3";
      ctx.beginPath();
      ctx.arc(dust.x, dust.y, dust.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (state.bannerTimer > 0 && state.bannerText) {
      ctx.save();
      const alpha = Math.min(1, state.bannerTimer * 1.4);
      ctx.globalAlpha = alpha;
      ctx.font = "bold 17px Georgia, serif";
      const textWidth = ctx.measureText(state.bannerText).width;
      const boxW = textWidth + 36;
      const boxX = (WIDTH - boxW) / 2;
      const boxY = 50;

      ctx.fillStyle = "rgba(12, 15, 25, 0.85)";
      ctx.strokeStyle = "rgba(240, 185, 91, 0.55)";
      ctx.lineWidth = 1.5;
      roundedRectPath(ctx, boxX, boxY, boxW, 36, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffe29a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(state.bannerText, WIDTH / 2, boxY + 19);
      ctx.restore();
    }
  }

  // ---------------------------------------------------------------------------
  // Animation Loop
  // ---------------------------------------------------------------------------
  let lastTime = performance.now();

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    update(dt);
    updateScoreAnimation(dt);
    draw();
    requestAnimationFrame(loop);
  }

  // Initialize first level behind start modal so the cave is visible immediately
  loadLevel(0);
  requestAnimationFrame(loop);
})();

/**
 * Procedural Web Audio API synthesizer for the Silver Surfer & Galactus Cosmic Arc.
 * Zero external audio assets required. Muted by default and persisted in localStorage.
 */

const AUDIO_PREF_KEY = 'shield_cosmic_audio';

let audioCtx: AudioContext | null = null;
let rumbleNodes: { oscA: OscillatorNode; oscB: OscillatorNode; gain: GainNode } | null = null;

/** Returns whether optional Cosmic SFX audio is enabled (defaults to false). */
export const isCosmicAudioEnabled = (): boolean => {
    try {
        return localStorage.getItem(AUDIO_PREF_KEY) === '1';
    } catch {
        return false;
    }
};

/** Enables or disables optional Cosmic SFX audio and immediately silences active drones when disabled. */
export const setCosmicAudioEnabled = (enabled: boolean): boolean => {
    try {
        localStorage.setItem(AUDIO_PREF_KEY, enabled ? '1' : '0');
    } catch {
        // Ignore storage errors in restricted contexts
    }
    if (!enabled) {
        setGalactusRumble(false);
    } else {
        getContext();
    }
    return enabled;
};

const getContext = (): AudioContext | null => {
    if (!isCosmicAudioEnabled()) return null;
    try {
        const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtor) return null;
        if (!audioCtx) {
            audioCtx = new AudioCtor();
        }
        if (audioCtx.state === 'suspended') {
            void audioCtx.resume();
        }
        return audioCtx;
    } catch {
        return null;
    }
};

/** Plays a subtle deep-space sonar ping when the Orbital Anomaly stage triggers. */
export const playAnomalyPulse = (): void => {
    const ctx = getContext();
    if (!ctx) return;
    try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(185, now + 0.9);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.08, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.15);
    } catch {
        // Ignore playback errors
    }
};

/** Plays a metallic FM chrome Doppler sweep for Silver Surfer's atmospheric entry. */
export const playSurferEntry = (): void => {
    const ctx = getContext();
    if (!ctx) return;
    try {
        const now = ctx.currentTime;
        const carrier = ctx.createOscillator();
        const mod = ctx.createOscillator();
        const modGain = ctx.createGain();
        const outGain = ctx.createGain();

        carrier.type = 'triangle';
        carrier.frequency.setValueAtTime(980, now);
        carrier.frequency.exponentialRampToValueAtTime(320, now + 1.4);

        mod.type = 'sine';
        mod.frequency.setValueAtTime(180, now);
        modGain.gain.setValueAtTime(140, now);
        modGain.gain.exponentialRampToValueAtTime(12, now + 1.3);

        outGain.gain.setValueAtTime(0.001, now);
        outGain.gain.exponentialRampToValueAtTime(0.09, now + 0.15);
        outGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);

        mod.connect(modGain);
        modGain.connect(carrier.frequency);
        carrier.connect(outGain);
        outGain.connect(ctx.destination);

        carrier.start(now);
        mod.start(now);
        carrier.stop(now + 1.55);
        mod.stop(now + 1.55);
    } catch {
        // Ignore playback errors
    }
};

/** Plays a sub-bass impact and dissonant tritone sting when Hulk infects Silver Surfer. */
export const playSurferInfectionClash = (): void => {
    const ctx = getContext();
    if (!ctx) return;
    try {
        const now = ctx.currentTime;
        const sub = ctx.createOscillator();
        const subGain = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(120, now);
        sub.frequency.exponentialRampToValueAtTime(34, now + 0.7);
        subGain.gain.setValueAtTime(0.16, now);
        subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
        sub.connect(subGain);
        subGain.connect(ctx.destination);
        sub.start(now);
        sub.stop(now + 0.85);

        // Dissonant necrotic tritone sting
        [220, 311.13].forEach((freq) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now + 0.08);
            osc.frequency.exponentialRampToValueAtTime(freq * 0.86, now + 0.9);
            g.gain.setValueAtTime(0.001, now + 0.08);
            g.gain.exponentialRampToValueAtTime(0.045, now + 0.14);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(900, now + 0.08);
            osc.connect(filter);
            filter.connect(g);
            g.connect(ctx.destination);
            osc.start(now + 0.08);
            osc.stop(now + 1.0);
        });
    } catch {
        // Ignore playback errors
    }
};

/** Plays an ascending harmonic summoning beam when Silver Surfer departs to call Galactus. */
export const playSurferAscent = (): void => {
    const ctx = getContext();
    if (!ctx) return;
    try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.exponentialRampToValueAtTime(1120, now + 1.8);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.08, now + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2.05);
    } catch {
        // Ignore playback errors
    }
};

/** Plays a massive detuned D1 cosmic brass horn for Galactus's planetary arrival. */
export const playGalactusHorn = (): void => {
    const ctx = getContext();
    if (!ctx) return;
    try {
        const now = ctx.currentTime;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(280, now);
        filter.frequency.exponentialRampToValueAtTime(720, now + 0.6);
        filter.frequency.exponentialRampToValueAtTime(190, now + 2.8);

        const master = ctx.createGain();
        master.gain.setValueAtTime(0.001, now);
        master.gain.exponentialRampToValueAtTime(0.13, now + 0.28);
        master.gain.setValueAtTime(0.11, now + 1.7);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 3.1);

        filter.connect(master);
        master.connect(ctx.destination);

        // Detuned D1 (36.7 Hz) + D2 (73.4 Hz) brass stack
        [36.71, 37.05, 73.42, 110.0].forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            osc.type = idx < 2 ? 'sawtooth' : 'triangle';
            osc.frequency.setValueAtTime(freq, now);
            osc.connect(filter);
            osc.start(now);
            osc.stop(now + 3.2);
        });
    } catch {
        // Ignore playback errors
    }
};

/** Plays an uplifting crystalline resolution chord when Galactus is defeated. */
export const playGalactusDefeated = (): void => {
    const ctx = getContext();
    if (!ctx) return;
    try {
        const now = ctx.currentTime;
        [261.63, 329.63, 392.0, 523.25].forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + idx * 0.08);
            gain.gain.setValueAtTime(0.001, now + idx * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.05, now + idx * 0.08 + 0.12);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + idx * 0.08);
            osc.stop(now + 2.15);
        });
    } catch {
        // Ignore playback errors
    }
};

/** Starts or stops a subtle low-frequency cosmic rumble drone while Galactus eclipses the map. */
export const setGalactusRumble = (active: boolean): void => {
    try {
        if (!active || !isCosmicAudioEnabled()) {
            if (rumbleNodes && audioCtx) {
                const now = audioCtx.currentTime;
                rumbleNodes.gain.gain.cancelScheduledValues(now);
                rumbleNodes.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
                const old = rumbleNodes;
                rumbleNodes = null;
                setTimeout(() => {
                    try {
                        old.oscA.stop();
                        old.oscB.stop();
                    } catch {
                        // Already stopped
                    }
                }, 500);
            }
            return;
        }

        if (rumbleNodes) return;
        const ctx = getContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const oscA = ctx.createOscillator();
        const oscB = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        oscA.type = 'sine';
        oscA.frequency.setValueAtTime(42, now);
        oscB.type = 'triangle';
        oscB.frequency.setValueAtTime(43.2, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(110, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.032, now + 1.5);

        oscA.connect(filter);
        oscB.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        oscA.start(now);
        oscB.start(now);
        rumbleNodes = { oscA, oscB, gain };
    } catch {
        // Ignore Web Audio errors
    }
};

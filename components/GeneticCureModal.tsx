import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Language } from '../translations';
import { isCosmicAudioEnabled } from '../services/cosmicAudioService';

export interface GeneticCurePayload {
    heroId: string;
    heroAlias: string;
    heroName: string;
    mode: 'CURE' | 'INFECT';
    beforeImageUrl: string;
    afterImageUrl: string;
    vialIndex: number;
    /** Number of Omega Vials consumed (1 standard, 3 for Patient Zero Hulk). */
    vialCost?: number;
}

interface GeneticCureModalProps {
    payload: GeneticCurePayload | null;
    language: Language;
    onComplete: (payload: GeneticCurePayload) => void;
    onCancel?: () => void;
}

const playLabSynthCue = (phase: number, isCure: boolean) => {
    if (!isCosmicAudioEnabled()) return;
    try {
        const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtor) return;
        const ctx = new AudioCtor();
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        if (phase === 1) {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(isCure ? 240 : 180, now);
            osc.frequency.exponentialRampToValueAtTime(isCure ? 520 : 110, now + 0.45);
        } else if (phase === 2) {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(isCure ? 360 : 280, now);
            osc.frequency.exponentialRampToValueAtTime(isCure ? 740 : 140, now + 0.65);
        } else if (phase === 3) {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(isCure ? 523.25 : 196, now);
            osc.frequency.setValueAtTime(isCure ? 659.25 : 138.59, now + 0.16);
        } else {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(isCure ? 523.25 : 110, now);
            osc.frequency.exponentialRampToValueAtTime(isCure ? 783.99 : 73.42, now + 0.55);
        }

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.07, now + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.78);
        setTimeout(() => { void ctx.close(); }, 950);
    } catch {
        // Ignore audio errors
    }
};

/**
 * 4-phase 5.4s cinematic ritual for injecting an Omega Serum Cure Vial (Zombie -> Living)
 * or performing Hive Assimilation in Zombie Mode (Living -> Zombie):
 * 1. Cryo-Vial Extraction -> 2. 12-Rung SVG Double-Helix DNA Purge -> 3. ECG Resurgence -> 4. Laser Portrait Wipe & Seal.
 */
export const GeneticCureModal: React.FC<GeneticCureModalProps> = ({
    payload,
    language,
    onComplete
}) => {
    const [progress, setProgress] = useState(0); // 0..100 over 5400ms
    const [finished, setFinished] = useState(false);
    const isEs = language === 'es';

    useEffect(() => {
        if (!payload) return;
        setProgress(0);
        setFinished(false);

        const isCure = payload.mode === 'CURE';
        const duration = 5400;
        const start = performance.now();
        let rafId = 0;
        let lastPhase = 0;

        const tick = (now: number) => {
            const elapsed = now - start;
            const pct = Math.min(100, (elapsed / duration) * 100);
            setProgress(pct);

            const phase = pct < 22 ? 1 : pct < 56 ? 2 : pct < 80 ? 3 : 4;
            if (phase !== lastPhase) {
                lastPhase = phase;
                playLabSynthCue(phase, isCure);
            }

            if (pct < 100) {
                rafId = window.requestAnimationFrame(tick);
            } else {
                setFinished(true);
            }
        };

        rafId = window.requestAnimationFrame(tick);
        return () => window.cancelAnimationFrame(rafId);
    }, [payload]);

    if (!payload) return null;

    const isCure = payload.mode === 'CURE';
    const vialCost = payload.vialCost || 1;
    const phase = progress < 22 ? 1 : progress < 56 ? 2 : progress < 80 ? 3 : 4;
    const helixPurgePct = Math.max(0, Math.min(100, ((progress - 18) / 42) * 100));
    const wipePct = Math.max(0, Math.min(100, ((progress - 72) / 26) * 100));
    const stabilityPct = Math.min(99.9, Number((progress * 0.999).toFixed(1)));

    const phaseLabel = isCure
        ? phase === 1
            ? (vialCost > 1
                ? (isEs ? `FASE 1/4 // EXTRACCIÓN CRIOGÉNICA · ×${vialCost} VIALES OMEGA (PACIENTE CERO)` : `PHASE 1/4 // CRYO EXTRACTION · ×${vialCost} OMEGA VIALS (PATIENT ZERO)`)
                : (isEs ? `FASE 1/4 // EXTRACCIÓN CRIOGÉNICA · VIAL OMEGA #${payload.vialIndex}` : `PHASE 1/4 // CRYO EXTRACTION · OMEGA VIAL #${payload.vialIndex}`))
            : phase === 2
                ? (isEs ? 'FASE 2/4 // PURGA DE DOBLE HÉLICE · NEUTRALIZANDO EL HAMBRE' : 'PHASE 2/4 // DOUBLE-HELIX PURGE · NEUTRALIZING THE HUNGER')
                : phase === 3
                    ? (isEs ? 'FASE 3/4 // RESURGIMIENTO BIOMÉTRICO · ESTABILIZANDO ADN' : 'PHASE 3/4 // BIOMETRIC RESURGENCE · STABILIZING DNA')
                    : (isEs ? 'FASE 4/4 // RECONSTRUCCIÓN CELULAR COMPLETADA' : 'PHASE 4/4 // CELLULAR RECONSTRUCTION COMPLETE')
        : phase === 1
            ? (isEs ? 'FASE 1/4 // PREPARANDO CEPA GAMMA NECRÓTICA' : 'PHASE 1/4 // PREPARING NECROTIC GAMMA STRAIN')
            : phase === 2
                ? (isEs ? 'FASE 2/4 // REESCRIBIENDO DOBLE HÉLICE · INDUCIENDO EL HAMBRE' : 'PHASE 2/4 // REWRITING DOUBLE HELIX · INDUCING HUNGER')
                : phase === 3
                    ? (isEs ? 'FASE 3/4 // COLAPSO CARDÍACO · DESPERTAR DE LA COLMENA' : 'PHASE 3/4 // CARDIAC COLLAPSE · HIVE AWAKENING')
                    : (isEs ? 'FASE 4/4 // ASIMILACIÓN COMPLETADA' : 'PHASE 4/4 // ASSIMILATION COMPLETE');

    const accentBorder = isCure
        ? 'border-cyan-400/80 shadow-[0_0_90px_rgba(6,182,212,0.45)]'
        : 'border-lime-400/80 shadow-[0_0_90px_rgba(132,204,22,0.45)]';

    const skipToComplete = () => {
        setProgress(100);
        setFinished(true);
    };

    return createPortal(
        <div
            className="fixed inset-0 z-[1150] flex items-center justify-center bg-slate-950/92 p-2.5 sm:p-4 backdrop-blur-lg animate-fade-in"
            role="dialog"
            aria-modal="true"
            aria-label={isCure ? 'Protocolo de Cura Genética' : 'Protocolo de Infección'}
        >
            <div className={`relative w-full max-w-3xl max-h-[94dvh] flex flex-col overflow-hidden rounded-sm border-2 bg-[#050b16] font-mono ${accentBorder}`}>
                {/* Header */}
                <div className={`shrink-0 flex items-center justify-between border-b px-4 sm:px-5 py-2.5 sm:py-3 ${isCure ? 'border-cyan-800 bg-cyan-950/50' : 'border-lime-800 bg-lime-950/50'}`}>
                    <div className="flex items-center gap-2.5">
                        <span className={`h-2.5 w-2.5 rounded-full animate-pulse ${isCure ? 'bg-cyan-400' : 'bg-lime-400'}`} />
                        <span className={`text-[11px] font-black uppercase tracking-[0.25em] ${isCure ? 'text-cyan-200' : 'text-lime-200'}`}>
                            {isCure ? 'LABORATORIO ARGUS // PROYECTO LÁZARO' : 'NEXO COLMENA // ASIMILACIÓN VIRAL'}
                        </span>
                    </div>
                    {!finished && (
                        <button
                            type="button"
                            onClick={skipToComplete}
                            className="border border-slate-700 bg-slate-900/70 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-slate-300 hover:border-white hover:text-white"
                        >
                            {isEs ? 'OMITIR ⏭' : 'SKIP ⏭'}
                        </button>
                    )}
                </div>

                {/* Progress Bar */}
                <div className="h-1.5 w-full bg-slate-900">
                    <div
                        className={`h-full transition-all duration-75 ${isCure ? 'bg-gradient-to-r from-lime-400 via-cyan-400 to-emerald-400' : 'bg-gradient-to-r from-cyan-400 via-lime-400 to-lime-500'}`}
                        style={{ width: `${progress}%` }}
                    />
                </div>

                {/* Main Split Chamber (scrollable on small screens so nothing ever clips) */}
                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 p-4 sm:p-6">
                    {/* Left: Portrait Laser Wipe Chamber */}
                    <div className="md:col-span-5 flex flex-col items-center">
                        <div className={`relative w-full max-w-[148px] sm:max-w-[200px] md:max-w-[240px] aspect-[3/4] overflow-hidden rounded-sm border-2 bg-black ${isCure ? 'border-cyan-500/70' : 'border-lime-500/70'}`}>
                            {/* Before Image */}
                            <img
                                src={payload.beforeImageUrl}
                                alt={payload.heroAlias}
                                className="absolute inset-0 h-full w-full object-cover object-top"
                                referrerPolicy="no-referrer"
                            />
                            {/* After Image revealed via vertical laser clip-path */}
                            <img
                                src={payload.afterImageUrl}
                                alt={payload.heroAlias}
                                className="absolute inset-0 h-full w-full object-cover object-top"
                                style={{ clipPath: `inset(0 0 ${100 - wipePct}% 0)` }}
                                referrerPolicy="no-referrer"
                            />

                            {/* Laser Scanner Beam */}
                            {wipePct > 0 && wipePct < 100 && (
                                <div
                                    className={`absolute inset-x-0 h-1.5 z-20 ${isCure ? 'bg-cyan-300 shadow-[0_0_24px_#22d3ee,0_0_8px_#fff]' : 'bg-lime-300 shadow-[0_0_24px_#a3e635,0_0_8px_#fff]'}`}
                                    style={{ top: `${wipePct}%` }}
                                />
                            )}

                            {/* Cryo Frost / Vial Drop Overlay in Phase 1 */}
                            {phase === 1 && (
                                <div className={`absolute inset-0 flex flex-col items-center justify-center backdrop-blur-[2px] ${isCure ? 'bg-cyan-950/45' : 'bg-lime-950/45'}`}>
                                    <div className="flex items-center gap-2">
                                        {Array.from({ length: isCure ? vialCost : 1 }).map((_, idx) => (
                                            <div key={idx} className={`w-8 h-20 rounded-full border-2 flex flex-col justify-end overflow-hidden p-1 shadow-[0_0_26px_currentColor] ${isCure ? 'border-cyan-300 text-cyan-400' : 'border-lime-300 text-lime-400'}`}>
                                                <div
                                                    className={`w-full rounded-full transition-all duration-150 ${isCure ? 'bg-cyan-400' : 'bg-lime-400'}`}
                                                    style={{ height: `${Math.max(15, 100 - progress * 4)}%` }}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <span className="mt-2 px-2 py-0.5 bg-slate-950/85 text-[9px] font-black tracking-widest text-white uppercase">
                                        {isCure
                                            ? (vialCost > 1 ? `INYECTANDO ×${vialCost} VIALES OMEGA` : `INYECTANDO VIAL #${payload.vialIndex}`)
                                            : 'INYECTANDO CEPA'}
                                    </span>
                                </div>
                            )}

                            {/* Final Stamp Overlay */}
                            {finished && (
                                <div className="absolute inset-x-2 bottom-2 z-30 border-2 px-2.5 py-1.5 text-center backdrop-blur-md bg-slate-950/90 border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.5)]">
                                    <div className={`text-[10px] font-black uppercase tracking-[0.2em] ${isCure ? 'text-emerald-300' : 'text-lime-300'}`}>
                                        {isCure
                                            ? (isEs ? 'PURIFICACIÓN COMPLETADA' : 'PURIFICATION COMPLETE')
                                            : (isEs ? 'ASIMILACIÓN COMPLETADA' : 'ASSIMILATION COMPLETE')}
                                    </div>
                                    {isCure && (
                                        <div className="text-[8px] font-bold uppercase tracking-wider text-amber-300 mt-0.5">
                                            {isEs ? 'ÚLTIMA OPORTUNIDAD (1/1)' : 'LAST CHANCE (1/1)'}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="mt-3 text-center">
                            <div className="text-base font-black uppercase tracking-wider text-white">
                                {payload.heroAlias.replace(/\s*\(Z\)/i, '')}
                            </div>
                            <div className="text-[10px] text-slate-400 uppercase tracking-widest">
                                {payload.heroName}
                            </div>
                        </div>
                    </div>

                    {/* Right: 12-Rung Double-Helix DNA Sequencer + ECG Telemetry */}
                    <div className="md:col-span-7 flex flex-col justify-between gap-4">
                        <div className="border border-slate-800 bg-slate-950/80 p-3.5 rounded-sm">
                            <div className={`text-[10px] font-black uppercase tracking-[0.18em] ${isCure ? 'text-cyan-300' : 'text-lime-300'}`}>
                                {phaseLabel}
                            </div>
                        </div>

                        {/* 12-Rung SVG Double-Helix Genetic Sequencer */}
                        <div className="border border-slate-800 bg-slate-950/90 p-4 rounded-sm relative overflow-hidden">
                            <div className="flex justify-between text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-2">
                                <span>{isEs ? 'SECUENCIACIÓN GENÉTICA (12 PARES)' : 'GENETIC SEQUENCING (12 PAIRS)'}</span>
                                <span className={isCure ? 'text-cyan-300' : 'text-lime-300'}>{Math.round(helixPurgePct)}%</span>
                            </div>
                            <svg viewBox="0 0 360 110" className="w-full h-24" aria-hidden="true">
                                {Array.from({ length: 12 }).map((_, idx) => {
                                    const x = 18 + idx * 29;
                                    const wave = Math.sin(idx * 0.65 + progress * 0.14);
                                    const yTop = 55 + wave * 34;
                                    const yBot = 55 - wave * 34;
                                    const isPurged = (idx / 11) * 100 <= helixPurgePct;
                                    const rungColor = isCure
                                        ? (isPurged ? '#22d3ee' : '#84cc16')
                                        : (isPurged ? '#84cc16' : '#22d3ee');

                                    return (
                                        <g key={idx}>
                                            <line
                                                x1={x}
                                                y1={yTop}
                                                x2={x}
                                                y2={yBot}
                                                stroke={rungColor}
                                                strokeWidth={isPurged ? 2.6 : 1.6}
                                                strokeOpacity={0.85}
                                            />
                                            <circle cx={x} cy={yTop} r={isPurged ? 4.4 : 3.4} fill={rungColor} />
                                            <circle cx={x} cy={yBot} r={isPurged ? 4.4 : 3.4} fill={rungColor} />
                                        </g>
                                    );
                                })}
                            </svg>
                        </div>

                        {/* Biometric ECG Monitor */}
                        <div className="border border-slate-800 bg-slate-950/90 p-3 sm:p-4 rounded-sm">
                            <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-widest mb-2">
                                <span className="text-slate-400">
                                    {isCure ? (isEs ? 'ESTABILIDAD CELULAR' : 'CELLULAR STABILITY') : (isEs ? 'SATURACIÓN DEL HAMBRE' : 'HUNGER SATURATION')}
                                </span>
                                <span className={`text-xs font-black tabular-nums ${finished ? (isCure ? 'text-emerald-300' : 'text-lime-300') : 'text-amber-300'}`}>
                                    {stabilityPct}%
                                </span>
                            </div>
                            <svg viewBox="0 0 320 46" className="w-full h-10 sm:h-11" aria-hidden="true">
                                <path
                                    d={
                                        phase < 3
                                            ? 'M0 24 L45 24 L56 18 L66 30 L78 24 L145 24 L158 14 L170 34 L182 24 L320 24'
                                            : 'M0 24 L50 24 L62 8 L72 40 L84 24 L150 24 L162 6 L174 42 L186 24 L250 24 L262 10 L272 38 L284 24 L320 24'
                                    }
                                    fill="none"
                                    stroke={phase < 3 ? '#ef4444' : (isCure ? '#22d3ee' : '#84cc16')}
                                    strokeWidth="2.2"
                                    className="animate-ecg"
                                />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Pinned Footer: Always visible & tappable on mobile so cured heroes always transfer to Squad */}
                <div className="shrink-0 border-t border-slate-800 bg-slate-950/95 px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2.5">
                    <p className="font-sans text-[10.5px] sm:text-[11px] text-slate-300 leading-snug text-center sm:text-left">
                        {isCure
                            ? (isEs
                                ? 'Regla de campaña: este héroe vuelve al Escuadrón AESIR con su ÚLTIMA OPORTUNIDAD (si cae de nuevo será irrecuperable).'
                                : 'Campaign rule: hero returns to AESIR Squad on their LAST CHANCE (a second fall is irreversible).')
                            : (isEs
                                ? 'El sujeto ha sido asimilado por la Horda y está listo para desplegarse.'
                                : 'Subject assimilated into the Horde and ready to deploy.')}
                    </p>
                    <button
                        type="button"
                        disabled={!finished}
                        onClick={() => onComplete(payload)}
                        className={`w-full sm:w-auto shrink-0 px-6 py-2.5 border-2 text-xs font-black uppercase tracking-[0.2em] transition-all rounded-sm ${
                            finished
                                ? (isCure
                                    ? 'border-emerald-300 bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-[0_0_25px_rgba(16,185,129,0.5)]'
                                    : 'border-lime-300 bg-lime-500 hover:bg-lime-400 text-slate-950 shadow-[0_0_25px_rgba(132,204,22,0.5)]')
                                : 'border-slate-700 bg-slate-900 text-slate-500 cursor-wait'
                        }`}
                    >
                        {finished
                            ? (isEs ? 'INCORPORAR AL ESCUADRÓN' : 'DEPLOY TO SQUAD')
                            : (isEs ? 'PROCESANDO...' : 'PROCESSING...')}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

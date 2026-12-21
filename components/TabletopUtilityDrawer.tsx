import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CosmicArcState, Hero, Mission } from '../types';
import { Language } from '../translations';
import { dispatchArgusToast } from '../context/ArgusNotificationContext';

interface TabletopUtilityDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    language: Language;
    heroes: Hero[];
    completedMissions: Mission[];
    omegaCylinders: number;
    totalVialsFound: number;
    controlledZones: Record<'magneto' | 'kingpin' | 'hulk' | 'doom', boolean>;
    cosmicArc: CosmicArcState;
}

type DicePresetId = 'BITE' | 'HACK' | 'POLARITY' | 'DOOMBOT' | 'RAW';

interface DiceRollRecord {
    id: string;
    preset: DicePresetId;
    value: number;
    outcome: string;
    isDanger: boolean;
}

/**
 * Slide-over tabletop assistant drawer for physical Marvel Zombies: Contagio Cero sessions:
 * - 1d6 tactical roller with Contagio Cero presets (Bite Risk, AI Hack, Polarity, Doombot Explosion)
 * - Interactive Grab Token Counter (Res x 2)
 * - Round & Turn Phase tracker with active cosmic reminders
 * - 1-click Campaign Chronicle exporter (Markdown / WhatsApp)
 */
export const TabletopUtilityDrawer: React.FC<TabletopUtilityDrawerProps> = ({
    isOpen,
    onClose,
    language,
    heroes,
    completedMissions,
    omegaCylinders,
    totalVialsFound,
    controlledZones,
    cosmicArc
}) => {
    const isEs = language === 'es';
    const [lastRoll, setLastRoll] = useState<DiceRollRecord | null>(null);
    const [grabToughness, setGrabToughness] = useState<number>(3);
    const [grabTokens, setGrabTokens] = useState<number>(0);
    const [round, setRound] = useState<number>(1);
    const [phaseIndex, setPhaseIndex] = useState<number>(0);

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const phases = isEs
        ? ['Fase de Jugadores', 'Fase de Enemigos', 'Fase Final']
        : ['Players Phase', 'Enemies Phase', 'End Phase'];

    const grabTarget = grabToughness * 2;

    const rollPreset = (preset: DicePresetId) => {
        const value = Math.floor(Math.random() * 6) + 1;
        let outcome = `${value}`;
        let isDanger = false;

        if (preset === 'BITE') {
            isDanger = value === 1;
            outcome = value === 1
                ? (isEs ? '¡MORDISCO (1)! El captor sufre 1 Herida.' : 'BITE (1)! Escort suffers 1 Wound.')
                : (isEs ? `SEGURO (${value}): el prisionero no logra morder.` : `SAFE (${value}): prisoner contained.`);
        } else if (preset === 'HACK') {
            isDanger = value < 4;
            outcome = value >= 4
                ? (isEs ? `¡HACKEO EXITOSO (${value} ≥ 4+)!` : `HACK SUCCESS (${value} ≥ 4+)!`)
                : (isEs ? `FALLO (${value}): reintentar en la siguiente acción.` : `FAILED (${value}): retry next action.`);
        } else if (preset === 'POLARITY') {
            outcome = value <= 3
                ? (isEs ? `ATRACCIÓN (${value}): Héroes en calle avanzan 1 Zona al centro.` : `PULL (${value}): Street Heroes pulled 1 Zone inward.`)
                : (isEs ? `REPULSIÓN (${value}): Héroes en calle empujados 1 Zona al borde.` : `PUSH (${value}): Street Heroes pushed 1 Zone outward.`);
        } else if (preset === 'DOOMBOT') {
            isDanger = value >= 5;
            outcome = value >= 5
                ? (isEs ? `¡EXPLOSIÓN DOOMBOT (${value})! 1 Herida en su Zona.` : `DOOMBOT EXPLOSION (${value})! 1 Wound in Zone.`)
                : (isEs ? `INACTIVO (${value}): el Doombot cae sin detonar.` : `SAFE (${value}): Doombot disabled cleanly.`);
        } else {
            outcome = isEs ? `Resultado: ${value} en 1d6` : `Result: ${value} on 1d6`;
        }

        setLastRoll({
            id: `${Date.now()}`,
            preset,
            value,
            outcome,
            isDanger
        });
    };

    const advancePhase = () => {
        if (phaseIndex < phases.length - 1) {
            setPhaseIndex(phaseIndex + 1);
        } else {
            setPhaseIndex(0);
            setRound((prev) => prev + 1);
            setGrabTokens(0);
        }
    };

    const handleExportChronicle = async () => {
        const activeHeroes = heroes.filter((h) => h.status !== 'CAPTURED').map((h) => h.alias);
        const prisoners = heroes.filter((h) => h.status === 'CAPTURED').map((h) => h.alias);
        const triadStatus = [
            `Fisk: ${controlledZones.kingpin ? 'LIBERADO ✅' : 'ACTIVO 🔴'}`,
            `Magneto: ${controlledZones.magneto ? 'LIBERADO ✅' : 'ACTIVO 🔴'}`,
            `Doom: ${controlledZones.doom ? 'LIBERADO ✅' : 'ACTIVO 🔴'}`,
            `Hulk: ${controlledZones.hulk ? 'CONTENIDO ✅' : 'ERRANTE ☣️'}`
        ].join(' · ');

        const lines = [
            `🛡️ *MARVEL ZOMBIES: CONTAGIO CERO — RESUMEN DE CAMPAÑA*`,
            `📅 Misiones completadas: ${completedMissions.length}`,
            `🧪 Nevera Omega: ${omegaCylinders} disponibles (${totalVialsFound}/15 hallados)`,
            `🗺️ Tríada: ${triadStatus}`,
            `🌌 Estado Cósmico: ${cosmicArc.stage}`,
            `🦸 Escuadrón AESIR (${activeHeroes.length}): ${activeHeroes.join(', ') || '—'}`,
            `🔒 Cárcel de Seguridad (${prisoners.length}): ${prisoners.join(', ') || 'Vacía'}`,
            completedMissions.length > 0
                ? `\n📖 *Últimas misiones:*\n${completedMissions.slice(-6).map((m) => `- ${m.title}`).join('\n')}`
                : ''
        ].filter(Boolean).join('\n');

        try {
            await navigator.clipboard.writeText(lines);
            dispatchArgusToast({
                type: 'success',
                title: isEs ? 'CRÓNICA COPIADA' : 'CHRONICLE COPIED',
                message: isEs ? 'Resumen listo para pegar en WhatsApp o Discord.' : 'Campaign summary copied to clipboard.'
            });
        } catch {
            dispatchArgusToast({
                type: 'warning',
                title: isEs ? 'PORTAPAPELES BLOQUEADO' : 'CLIPBOARD BLOCKED',
                message: isEs ? 'Tu navegador bloqueó la copia automática.' : 'Browser blocked automatic copy.'
            });
        }
    };

    return createPortal(
        <div className="fixed inset-0 z-[1040] flex justify-end bg-slate-950/65 backdrop-blur-sm animate-fade-in" onClick={onClose}>
            <aside
                className="relative flex h-full w-full max-w-md flex-col border-l-2 border-cyan-500/70 bg-[#050b16] font-mono shadow-[-20px_0_60px_rgba(0,0,0,0.8)]"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label="Utilidades de Mesa Contagio Cero"
            >
                <div className="flex items-center justify-between border-b border-cyan-900/70 bg-cyan-950/40 px-5 py-3.5">
                    <div>
                        <div className="text-[9px] font-black uppercase tracking-[0.28em] text-cyan-400">
                            ARGUS // ASISTENTE DE MESA
                        </div>
                        <h3 className="text-sm font-black uppercase tracking-widest text-white">
                            {isEs ? 'UTILIDADES DE PARTIDA' : 'TABLETOP UTILITIES'}
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="border border-slate-700 px-2.5 py-1 text-xs font-bold text-slate-300 hover:border-white hover:text-white"
                    >
                        ESC
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-5 scrollbar-thin scrollbar-thumb-cyan-900">
                    {/* 1. Round & Phase Tracker */}
                    <section className="border border-slate-800 bg-slate-900/50 p-4 rounded-sm space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase tracking-[0.22em] text-cyan-400">
                                01 // {isEs ? 'RONDA Y FASE' : 'ROUND & PHASE'}
                            </span>
                            <div className="flex items-center gap-2">
                                <span className="border border-cyan-700 bg-cyan-950/60 px-2 py-0.5 text-xs font-black text-cyan-200 tabular-nums">
                                    R{round}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => { setRound(1); setPhaseIndex(0); setGrabTokens(0); }}
                                    className="text-[9px] text-slate-400 hover:text-white uppercase underline"
                                >
                                    Reset
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5">
                            {phases.map((label, idx) => (
                                <button
                                    key={label}
                                    type="button"
                                    onClick={() => setPhaseIndex(idx)}
                                    className={`px-2 py-2 text-[9px] font-black uppercase tracking-wider border rounded-sm transition-colors ${phaseIndex === idx ? 'border-cyan-400 bg-cyan-950/70 text-white' : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-slate-200'}`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={advancePhase}
                            className="w-full py-2 border border-cyan-500/70 bg-cyan-950/40 hover:bg-cyan-400 hover:text-slate-950 text-[10px] font-black uppercase tracking-[0.2em] text-cyan-200 transition-colors rounded-sm"
                        >
                            {isEs ? 'SIGUIENTE FASE →' : 'NEXT PHASE →'}
                        </button>

                        {cosmicArc.stage === 'SURFER_HUNTING' && (
                            <div className="border border-lime-500/60 bg-lime-950/35 px-3 py-2 text-[10px] text-lime-200">
                                ☄ {isEs ? 'Recordatorio: Silver Surfer Zombi está en el Mazo de Aparición.' : 'Reminder: Zombie Silver Surfer is in the Spawn Deck.'}
                            </div>
                        )}
                        {cosmicArc.stage === 'SURFER_DEPARTED' && (
                            <div className="border border-fuchsia-500/60 bg-fuchsia-950/35 px-3 py-2 text-[10px] text-fuchsia-200">
                                🌌 {isEs ? 'Recordatorio: Silver Surfer RETIRADO del Mazo de Aparición.' : 'Reminder: Silver Surfer REMOVED from Spawn Deck.'}
                            </div>
                        )}
                    </section>

                    {/* 2. 1d6 Contagio Cero Tactical Roller */}
                    <section className="border border-slate-800 bg-slate-900/50 p-4 rounded-sm space-y-3">
                        <div className="text-[10px] font-black uppercase tracking-[0.22em] text-amber-400">
                            02 // {isEs ? 'DADO TÁCTICO 1d6 (CONTAGIO CERO)' : '1D6 TACTICAL ROLLER'}
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <button type="button" onClick={() => rollPreset('BITE')} className="border border-amber-600/70 bg-amber-950/35 hover:bg-amber-900/50 px-2.5 py-2 text-[10px] font-black uppercase text-amber-200 rounded-sm">
                                🦷 {isEs ? 'Mordisco (1)' : 'Bite Risk (1)'}
                            </button>
                            <button type="button" onClick={() => rollPreset('HACK')} className="border border-cyan-600/70 bg-cyan-950/35 hover:bg-cyan-900/50 px-2.5 py-2 text-[10px] font-black uppercase text-cyan-200 rounded-sm">
                                💻 {isEs ? 'Hackeo (4+)' : 'AI Hack (4+)'}
                            </button>
                            <button type="button" onClick={() => rollPreset('POLARITY')} className="border border-red-600/70 bg-red-950/35 hover:bg-red-900/50 px-2.5 py-2 text-[10px] font-black uppercase text-red-200 rounded-sm">
                                🧲 {isEs ? 'Polaridad Magneto' : 'Magneto Polarity'}
                            </button>
                            <button type="button" onClick={() => rollPreset('DOOMBOT')} className="border border-sky-600/70 bg-sky-950/35 hover:bg-sky-900/50 px-2.5 py-2 text-[10px] font-black uppercase text-sky-200 rounded-sm">
                                💥 {isEs ? 'Doombot (5–6)' : 'Doombot (5–6)'}
                            </button>
                        </div>

                        <button type="button" onClick={() => rollPreset('RAW')} className="w-full border border-slate-700 bg-slate-950/70 hover:bg-slate-800 py-1.5 text-[10px] font-bold uppercase text-slate-300 rounded-sm">
                            🎲 {isEs ? 'Tirar 1d6 libre' : 'Roll plain 1d6'}
                        </button>

                        {lastRoll && (
                            <div className={`border-2 p-3 rounded-sm flex items-center gap-3 ${lastRoll.isDanger ? 'border-red-500 bg-red-950/45 text-red-100' : 'border-emerald-500/80 bg-emerald-950/35 text-emerald-100'}`}>
                                <div className={`w-10 h-10 shrink-0 flex items-center justify-center text-xl font-black border-2 rounded-sm ${lastRoll.isDanger ? 'border-red-400 bg-red-900/60 text-white' : 'border-emerald-400 bg-emerald-900/50 text-white'}`}>
                                    {lastRoll.value}
                                </div>
                                <div className="font-sans text-xs font-semibold leading-snug">
                                    {lastRoll.outcome}
                                </div>
                            </div>
                        )}
                    </section>

                    {/* 3. Grab Counter (Res x 2) */}
                    <section className="border border-slate-800 bg-slate-900/50 p-4 rounded-sm space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase tracking-[0.22em] text-fuchsia-400">
                                03 // {isEs ? 'CONTADOR DE AGARRE (RES × 2)' : 'GRAB COUNTER (RES × 2)'}
                            </span>
                            <span className={`text-xs font-black tabular-nums ${grabTokens >= grabTarget ? 'text-emerald-300' : 'text-fuchsia-200'}`}>
                                {grabTokens}/{grabTarget} {grabTokens >= grabTarget ? '✓' : ''}
                            </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                            {[2, 3, 4, 5].map((res) => (
                                <button
                                    key={res}
                                    type="button"
                                    onClick={() => { setGrabToughness(res); setGrabTokens(0); }}
                                    className={`flex-1 py-1.5 text-[10px] font-black uppercase border rounded-sm ${grabToughness === res ? 'border-fuchsia-400 bg-fuchsia-950/60 text-fuchsia-200' : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'}`}
                                >
                                    Res {res}
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                            {Array.from({ length: grabTarget }).map((_, idx) => {
                                const filled = idx < grabTokens;
                                return (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => setGrabTokens(filled && idx === grabTokens - 1 ? idx : idx + 1)}
                                        className={`h-7 w-7 rounded-sm border text-[10px] font-black transition-all ${filled ? 'border-fuchsia-300 bg-fuchsia-500 text-slate-950 shadow-[0_0_10px_rgba(217,70,239,0.5)]' : 'border-slate-700 bg-slate-950 text-slate-500 hover:border-fuchsia-500'}`}
                                    >
                                        {idx + 1}
                                    </button>
                                );
                            })}
                        </div>

                        {grabTokens >= grabTarget && (
                            <div className="border border-emerald-400/70 bg-emerald-950/50 px-3 py-2 text-[11px] font-bold text-emerald-200">
                                ✓ {isEs ? '¡CAPTURADO! Retira la miniatura (+2 PX, +3 PX si Res 5).' : 'CAPTURED! Remove miniature (+2 XP, +3 XP if Res 5).'}
                            </div>
                        )}
                    </section>

                    {/* 4. Campaign Chronicle Export */}
                    <section className="border border-slate-800 bg-slate-900/50 p-4 rounded-sm space-y-2.5">
                        <div className="text-[10px] font-black uppercase tracking-[0.22em] text-emerald-400">
                            04 // {isEs ? 'EXPORTAR RESUMEN DE CAMPAÑA' : 'EXPORT CAMPAIGN SUMMARY'}
                        </div>
                        <p className="font-sans text-xs text-slate-300 leading-relaxed">
                            {isEs
                                ? 'Copia el estado actual de viales, escuadrón, prisioneros y avance de la Tríada listo para pegar en WhatsApp o Discord.'
                                : 'Copy current vials, squad, prisoners, and Triad status formatted for WhatsApp or Discord.'}
                        </p>
                        <button
                            type="button"
                            onClick={() => { void handleExportChronicle(); }}
                            className="w-full py-2.5 border border-emerald-500/80 bg-emerald-950/45 hover:bg-emerald-400 hover:text-slate-950 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-200 transition-colors rounded-sm"
                        >
                            📋 {isEs ? 'COPIAR CRÓNICA (WHATSAPP / MD)' : 'COPY CHRONICLE (WHATSAPP / MD)'}
                        </button>
                    </section>
                </div>
            </aside>
        </div>,
        document.body
    );
};

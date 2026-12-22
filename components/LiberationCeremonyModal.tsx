import React from 'react';
import { createPortal } from 'react-dom';
import { ZoneControlKey } from '../types';
import { Language } from '../translations';

export interface LiberationCeremonyPayload {
    zone: ZoneControlKey;
    allTriadLiberated: boolean;
    remainingTriadZones?: ZoneControlKey[];
}

interface LiberationCeremonyModalProps {
    payload: LiberationCeremonyPayload | null;
    language: Language;
    playerAlignment: 'ALIVE' | 'ZOMBIE' | null;
    onClose: () => void;
}

const ZONE_META: Record<ZoneControlKey, { nameEs: string; nameEn: string; boss: string; colorClass: string; borderClass: string }> = {
    kingpin: {
        nameEs: 'IMPERIO DE LA CARNE (NORESTE)',
        nameEn: 'EMPIRE OF FLESH (NORTHEAST)',
        boss: 'WILSON FISK',
        colorClass: 'text-purple-300',
        borderClass: 'border-purple-400/80 shadow-[0_0_80px_rgba(168,85,247,0.45)]'
    },
    magneto: {
        nameEs: 'EDÉN ROTO (OESTE)',
        nameEn: 'BROKEN EDEN (WEST)',
        boss: 'MAGNETO',
        colorClass: 'text-red-300',
        borderClass: 'border-red-400/80 shadow-[0_0_80px_rgba(239,68,68,0.45)]'
    },
    doom: {
        nameEs: 'DOOMSBERG (SURESTE)',
        nameEn: 'DOOMSBERG (SOUTHEAST)',
        boss: 'DOCTOR DOOM',
        colorClass: 'text-sky-300',
        borderClass: 'border-sky-400/80 shadow-[0_0_80px_rgba(56,189,248,0.45)]'
    },
    hulk: {
        nameEs: 'TIERRAS BALDÍAS (CENTRO)',
        nameEn: 'THE BADLANDS (HEARTLAND)',
        boss: 'HULK — PACIENTE CERO',
        colorClass: 'text-lime-300',
        borderClass: 'border-lime-400/80 shadow-[0_0_80px_rgba(132,204,22,0.45)]'
    }
};

/**
 * Celebratory modal triggered when an entire Triad territory (or Badlands) is liberated,
 * plus the Battleworld Season 2 post-credits epilogue when all 3 Triad leaders fall.
 */
export const LiberationCeremonyModal: React.FC<LiberationCeremonyModalProps> = ({
    payload,
    language,
    playerAlignment,
    onClose
}) => {
    if (!payload) return null;

    const isEs = language === 'es';
    const isZombie = playerAlignment === 'ZOMBIE';
    const meta = ZONE_META[payload.zone];

    return createPortal(
        <div
            className="fixed inset-0 z-[1120] flex items-center justify-center bg-slate-950/88 p-4 backdrop-blur-md animate-fade-in"
            role="dialog"
            aria-modal="true"
            aria-label={meta.nameEs}
            onClick={onClose}
        >
            <div
                className={`relative w-full max-w-2xl overflow-hidden rounded-sm border-2 bg-[#060b18] font-mono ${payload.allTriadLiberated ? 'border-emerald-400 shadow-[0_0_100px_rgba(16,185,129,0.5)]' : meta.borderClass}`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className={`px-6 py-3 text-center text-xs font-black uppercase tracking-[0.28em] ${payload.allTriadLiberated ? 'bg-gradient-to-r from-emerald-900 via-cyan-600 to-emerald-900 text-white' : 'bg-slate-900 border-b border-slate-700 text-cyan-200'}`}>
                    {payload.allTriadLiberated
                        ? (isEs ? '/// VICTORIA DE CAMPAÑA // LA TRÍADA HA CAÍDO ///' : '/// CAMPAIGN VICTORY // THE TRIAD HAS FALLEN ///')
                        : (isZombie
                            ? (isEs ? '/// SECTOR CONQUISTADO POR LA COLMENA ///' : '/// SECTOR CONQUERED BY THE HIVE ///')
                            : (isEs ? '/// SECTOR LIBERADO POR ARGUS ///' : '/// SECTOR LIBERATED BY ARGUS ///'))}
                </div>

                <div className="p-7 text-center space-y-5">
                    <div className="inline-block border border-slate-700 bg-slate-900/80 px-3 py-1 text-[10px] font-black uppercase tracking-[0.24em] text-slate-300">
                        {meta.boss} // {isZombie ? (isEs ? 'ASIMILADO' : 'ASSIMILATED') : (isEs ? 'DERROTADO' : 'DEFEATED')}
                    </div>

                    <h2 className={`text-2xl md:text-3xl font-black uppercase tracking-[0.14em] ${payload.allTriadLiberated ? 'text-emerald-300' : meta.colorClass}`}>
                        {isEs ? meta.nameEs : meta.nameEn}
                    </h2>

                    <p className="font-sans text-sm md:text-base leading-relaxed text-slate-200 max-w-xl mx-auto">
                        {isZombie
                            ? (isEs
                                ? 'El territorio responde ahora a la Colmena. Tus fuerzas controlan las rutas de caza de toda la región.'
                                : 'This territory now answers to the Hive. Your forces control every hunting corridor across the region.')
                            : payload.allTriadLiberated
                                ? (isEs
                                    ? 'Los tres señores de la Tríada —Wilson Fisk, Magneto y Victor Von Doom— han sido derrotados. Las transmisiones hostiles han caído y las balizas de ARGUS iluminan de nuevo el continente.'
                                    : 'All three lords of the Triad — Wilson Fisk, Magneto, and Victor Von Doom — have fallen. ARGUS beacons now illuminate the liberated continent.')
                                : (isEs
                                    ? `Las transmisiones hostiles del sector han caído y las balizas de ARGUS aseguran la región en el mapa táctico.${payload.remainingTriadZones && payload.remainingTriadZones.length > 0 ? ` Frentes de la Tríada aún activos: ${payload.remainingTriadZones.map((z) => ZONE_META[z].boss).join(' y ')}.` : ''}`
                                    : `Hostile broadcasts in this sector have ceased and ARGUS beacons now secure the region.${payload.remainingTriadZones && payload.remainingTriadZones.length > 0 ? ` Remaining Triad fronts: ${payload.remainingTriadZones.map((z) => ZONE_META[z].boss).join(' & ')}.` : ''}`)}
                    </p>

                    {payload.allTriadLiberated && !isZombie && (
                        <div className="border-2 border-emerald-500/60 bg-emerald-950/35 p-4 text-left space-y-2 rounded-sm">
                            <div className="text-[10px] font-black uppercase tracking-[0.22em] text-emerald-300">
                                ✦ {isEs ? 'EPÍLOGO SECRETO — SEMILLA DE TEMPORADA 2: BATTLEWORLD' : 'SECRET EPILOGUE — SEASON 2 TEASER: BATTLEWORLD'}
                            </div>
                            <p className="font-sans text-xs leading-relaxed text-emerald-50">
                                {isEs
                                    ? '«Los tres tronos de la Tríada —Fisk, Magneto y Victor Von Doom— han caído. Pero la brecha que Doom abrió estuvo activa siete segundos. Lo suficiente para que algo al otro lado nos viera. Esto no ha terminado: las fronteras de Battleworld ya se están formando.»'
                                    : '"All three thrones of the Triad — Fisk, Magneto, and Victor Von Doom — have fallen. Yet the breach Doom tore open remained active for seven seconds. Long enough for something on the other side to see us. Battleworld is coming."'}
                            </p>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={onClose}
                        className="px-8 py-3 border-2 border-cyan-400 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black uppercase tracking-[0.25em] transition-all rounded-sm"
                    >
                        {isEs ? 'CONTINUAR OPERACIONES' : 'CONTINUE OPERATIONS'}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

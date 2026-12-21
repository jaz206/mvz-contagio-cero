import React from 'react';
import { createPortal } from 'react-dom';
import { Hero } from '../types';
import { Language } from '../translations';

export interface HeroFallPayload {
    hero: Hero;
    isSecondFall: boolean;
    portraitUrl: string;
}

interface HeroFallModalProps {
    payload: HeroFallPayload | null;
    language: Language;
    onConfirm: (heroId: string) => void;
    onCancel: () => void;
}

/**
 * Combat Fall / Second Chance cinematic modal distinguishing:
 * - 1st Fall (Recoverable): amber/lime protocol + tabletop checklist for moving the Hero to the Zombie deck / Prison.
 * - 2nd Fall (Irreversible): crimson shattered Omega vial + flatline ECG marking permanent zombification.
 */
export const HeroFallModal: React.FC<HeroFallModalProps> = ({
    payload,
    language,
    onConfirm,
    onCancel
}) => {
    if (!payload) return null;

    const isEs = language === 'es';
    const { hero, isSecondFall, portraitUrl } = payload;

    return createPortal(
        <div
            className="fixed inset-0 z-[1140] flex items-center justify-center bg-slate-950/88 p-4 backdrop-blur-md animate-fade-in"
            role="dialog"
            aria-modal="true"
            aria-label={isSecondFall ? 'Segunda caída irreversible' : 'Caída en combate'}
            onClick={onCancel}
        >
            <div
                className={`relative w-full max-w-xl overflow-hidden rounded-sm border-2 bg-[#0b0710] font-mono ${isSecondFall ? 'border-red-500 shadow-[0_0_80px_rgba(239,68,68,0.5)]' : 'border-amber-500 shadow-[0_0_70px_rgba(245,158,11,0.35)]'}`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className={`px-5 py-3 border-b flex items-center justify-between ${isSecondFall ? 'bg-red-950/75 border-red-700 text-red-200' : 'bg-amber-950/65 border-amber-700 text-amber-200'}`}>
                    <span className="text-[10px] font-black uppercase tracking-[0.25em]">
                        {isSecondFall
                            ? (isEs ? '☠ PROTOCOLO LÁZARO FALLIDO // 2.ª CAÍDA IRREVERSIBLE' : '☠ LAZARUS PROTOCOL FAILED // IRREVERSIBLE 2ND FALL')
                            : (isEs ? '⚠ SEGUNDA OPORTUNIDAD // 1.ª CAÍDA EN COMBATE' : '⚠ SECOND CHANCE // 1ST COMBAT FALL')}
                    </span>
                    <button type="button" onClick={onCancel} className="text-xs font-bold hover:text-white">✕</button>
                </div>

                <div className="p-6 space-y-5">
                    <div className="flex items-center gap-4">
                        <div className={`relative w-20 h-24 shrink-0 overflow-hidden rounded-sm border-2 bg-black ${isSecondFall ? 'border-red-500 grayscale contrast-125' : 'border-amber-400'}`}>
                            <img src={portraitUrl} alt={hero.alias} className="w-full h-full object-cover object-top" referrerPolicy="no-referrer" />
                            {isSecondFall && (
                                <div className="absolute inset-0 bg-red-950/45 flex items-center justify-center text-2xl font-black text-red-300">
                                    ☠
                                </div>
                            )}
                        </div>
                        <div className="min-w-0 flex-1">
                            <h3 className={`text-xl font-black uppercase tracking-wider ${isSecondFall ? 'text-red-300' : 'text-amber-300'}`}>
                                {hero.alias}
                            </h3>
                            <p className="mt-1 font-sans text-xs text-slate-300 leading-relaxed">
                                {isSecondFall
                                    ? (isEs
                                        ? `${hero.alias} ya había recibido el Suero Omega anteriormente. Su organismo rechaza cualquier nueva dosis: quedará Zombi para siempre.`
                                        : `${hero.alias} already received the Omega Serum once. Their body rejects any further cure — they remain Zombie forever.`)
                                    : (isEs
                                        ? `${hero.alias} ha llegado a 0 de Salud. La misión continúa mientras quede al menos 1 Héroe en pie, y podréis recapturarlo y curarlo 1 sola vez.`
                                        : `${hero.alias} reached 0 Health. The mission continues while at least 1 Hero stands, and you may recapture and cure them once.`)}
                            </p>
                        </div>
                    </div>

                    {/* Flatline / Warning ECG */}
                    <div className="border border-slate-800 bg-slate-950/90 px-4 py-2.5 rounded-sm">
                        <svg viewBox="0 0 320 34" className="w-full h-8" aria-hidden="true">
                            <path
                                d={isSecondFall
                                    ? 'M0 17 L75 17 L82 10 L88 24 L94 17 L320 17'
                                    : 'M0 17 L50 17 L60 7 L70 28 L80 17 L160 17 L170 9 L180 26 L190 17 L320 17'}
                                fill="none"
                                stroke={isSecondFall ? '#ef4444' : '#a3e635'}
                                strokeWidth="2"
                                className="animate-ecg"
                            />
                        </svg>
                    </div>

                    {/* Tabletop Checklist */}
                    <ul className="space-y-2 border border-slate-800 bg-slate-900/60 p-4 text-xs font-sans text-slate-200 rounded-sm">
                        <li className="flex gap-2">
                            <span className={isSecondFall ? 'text-red-400' : 'text-lime-400'}>▸</span>
                            <span>
                                {isEs
                                    ? 'En mesa: retira su miniatura Viva y coloca su carta de Héroe Zombi en juego o en el mazo enemigo.'
                                    : 'At the table: remove their Living miniature and add their Zombie Hero card to play or the enemy deck.'}
                            </span>
                        </li>
                        <li className="flex gap-2">
                            <span className={isSecondFall ? 'text-red-400' : 'text-lime-400'}>▸</span>
                            <span>
                                {isSecondFall
                                    ? (isEs
                                        ? 'En el Búnker: quedará marcado como IRRECUPERABLE (☠) y no podrá volver a purificarse con el Suero Omega.'
                                        : 'In the Bunker: permanently marked UNRECOVERABLE (☠) and barred from future Omega Serum cures.')
                                    : (isEs
                                        ? 'En el Búnker: pasará a estado de baja/capturable para poder inyectarle 1 Vial Omega tras apresarlo con Agarre.'
                                        : 'In the Bunker: moved out of active roster so you can inject 1 Omega Vial once recaptured via Grab.')}
                            </span>
                        </li>
                    </ul>

                    <div className="flex justify-end gap-3 pt-1">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="px-4 py-2 border border-slate-700 bg-slate-900 text-[11px] font-black uppercase tracking-widest text-slate-300 hover:text-white rounded-sm"
                        >
                            {isEs ? 'CANCELAR' : 'CANCEL'}
                        </button>
                        <button
                            type="button"
                            onClick={() => onConfirm(hero.id)}
                            className={`px-5 py-2 border-2 text-[11px] font-black uppercase tracking-widest rounded-sm ${isSecondFall ? 'border-red-400 bg-red-600 hover:bg-red-500 text-white' : 'border-amber-300 bg-amber-500 hover:bg-amber-400 text-slate-950'}`}
                        >
                            {isSecondFall
                                ? (isEs ? 'CONFIRMAR ZOMBIFICACIÓN PERMANENTE' : 'CONFIRM PERMANENT ZOMBIFICATION')
                                : (isEs ? 'CONFIRMAR 1.ª CAÍDA' : 'CONFIRM 1ST FALL')}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

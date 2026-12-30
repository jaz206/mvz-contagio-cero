import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { translations, Language } from '../translations';
import { GlobalEvent } from '../types';

interface EventModalProps {
    event: GlobalEvent;
    isOpen: boolean;
    onAcknowledge: () => void;
    language: Language;
    playerAlignment: 'ALIVE' | 'ZOMBIE' | null;
}

/**
 * Stylized vector silhouette of Galactus's iconic horned helmet for Omega Extinction and Victory modals.
 */
const GalactusCrestIcon: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <path
            d="M12 10L22 24L26 14L32 22L38 14L42 24L52 10L48 34L44 48L32 56L20 48L16 34L12 10Z"
            stroke="currentColor"
            strokeWidth="2.5"
            fill="rgba(168,85,247,0.25)"
            strokeLinejoin="round"
        />
        <path d="M23 36H29L27 40H23V36Z" fill="#f0abfc" />
        <path d="M35 36H41V40H37L35 36Z" fill="#f0abfc" />
        <path d="M26 24H38" stroke="#e879f9" strokeWidth="2" />
    </svg>
);

/**
 * Full-screen cinematic modal for all 5 global cosmic event stages:
 * - ANOMALY: Deep-space orbital warning (amber/lime radar)
 * - SURFER_HUNTING: Silver Surfer atmospheric entry & Hulk infection (+ tabletop ADD TO SPAWN DECK alert)
 * - SURFER_DEPARTED: Infected Surfer ascends to summon Galactus (+ mandatory tabletop REMOVE FROM SPAWN DECK alert)
 * - GALACTUS: Omega Extinction planetary takeover (purple/fuchsia storm, seismic shake, vortex rings)
 * - GALACTUS_DEFEATED: Planetary salvation / cosmic power assimilation victory celebration
 */
export const EventModal: React.FC<EventModalProps> = ({ event, isOpen, onAcknowledge, language, playerAlignment }) => {
    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (ev: KeyboardEvent) => {
            if (ev.key === 'Escape') onAcknowledge();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen, onAcknowledge]);

    if (!isOpen) return null;

    const t = translations[language].events;
    const isEs = language === 'es';
    const isZombie = playerAlignment === 'ZOMBIE';
    const isGalactus = event.stage === 'GALACTUS';
    const isSurferHunting = event.stage === 'SURFER_HUNTING';
    const isSurferDeparted = event.stage === 'SURFER_DEPARTED';
    const isGalactusDefeated = event.stage === 'GALACTUS_DEFEATED';

    let eventKey: keyof typeof t = 'anomaly';
    if (isSurferHunting) eventKey = 'surfer';
    else if (isSurferDeparted) eventKey = 'surfer_departed';
    else if (isGalactus) eventKey = 'galactus';
    else if (isGalactusDefeated) eventKey = 'galactus_defeated';

    const alignmentKey = isZombie ? 'zombie' : 'alive';
    const eventData = t[eventKey][alignmentKey];

    const tabletopAlert = isSurferHunting
        ? {
            tone: 'border-lime-400/80 bg-lime-950/60 text-lime-200',
            tag: isEs ? 'ACCIÓN EN MESA // MAZO DE APARICIÓN' : 'TABLETOP ACTION // SPAWN DECK',
            text: isEs
                ? 'AÑADE A SILVER SURFER (ESTELA PLATEADA) ZOMBI al Mazo de Aparición durante tus próximas 3 misiones (si posees la expansión Galactus). INCAPTURABLE y no elegible en Modo Héroe: solo puedes repelerlo en combate.'
                : 'ADD ZOMBIE SILVER SURFER to the Spawn Deck for your next 3 missions (if you own the Galactus expansion). UNCAPTURABLE & non-playable in Hero Mode: repel him in combat only.'
        }
        : isSurferDeparted
            ? {
                tone: 'border-fuchsia-400/90 bg-fuchsia-950/75 text-fuchsia-100',
                tag: isEs ? 'ACCIÓN OBLIGATORIA EN MESA // RETIRAR CARTA' : 'MANDATORY TABLETOP ACTION // REMOVE CARD',
                text: isEs
                    ? 'RETIRA A SILVER SURFER DEL MAZO DE APARICIÓN inmediatamente. Ya ha abandonado la Tierra para guiar a Galactus hasta Kansas.'
                    : 'REMOVE SILVER SURFER FROM THE SPAWN DECK immediately. He has left Earth to guide Galactus to Kansas.'
            }
            : isGalactusDefeated
                ? {
                    tone: 'border-emerald-400/80 bg-emerald-950/65 text-emerald-100',
                    tag: isEs ? 'BONIFICACIÓN DE CAMPAÑA ACTIVA (3 MISIONES)' : 'CAMPAIGN BUFF ACTIVE (3 MISSIONS)',
                    text: isZombie
                        ? (isEs ? 'Todos los Héroes Zombis comienzan con Hambre 0 y +1 Rasgo durante las próximas 3 misiones.' : 'All Zombie Heroes start at Hunger 0 with +1 Trait for the next 3 missions.')
                        : (isEs ? 'Todos los Superhéroes comienzan con +1 de Poder inicial durante las próximas 3 misiones (límite de 15 Viales intacto).' : 'All Super Heroes start with +1 Power for the next 3 missions (15-Vial cap unchanged).')
                }
                : null;

    const theme = isGalactus
        ? {
            backdrop: 'radial-gradient(circle at center, rgba(88, 28, 135, 0.86) 0%, rgba(15, 5, 30, 0.96) 65%, rgba(2, 6, 23, 0.99) 100%)',
            cardBorder: 'border-fuchsia-500/80 shadow-[0_0_120px_rgba(192,38,211,0.65)]',
            bannerBg: 'bg-gradient-to-r from-purple-900 via-fuchsia-600 to-purple-900 text-white',
            bannerText: isEs ? 'ALERTA DE EXTINCIÓN OMEGA // EL DEVORADOR DE MUNDOS' : 'OMEGA EXTINCTION ALERT // THE DEVOURER OF WORLDS',
            titleColor: 'text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-200 via-purple-200 to-fuchsia-300',
            divider: 'bg-gradient-to-r from-transparent via-fuchsia-500/70 to-transparent',
            descColor: 'text-purple-100',
            btnClass: 'bg-gradient-to-r from-purple-700 via-fuchsia-600 to-purple-700 border-fuchsia-300 text-white hover:brightness-110 shadow-[0_0_35px_rgba(217,70,239,0.6)]',
            badgeClass: 'border-fuchsia-400/70 bg-fuchsia-950/70 text-fuchsia-200',
            metrics: isEs
                ? ['ENTIDAD: GALACTUS', 'ECLIPSE: 100%', 'EPICENTRO: KANSAS']
                : ['ENTITY: GALACTUS', 'ECLIPSE: 100%', 'EPICENTER: KANSAS']
        }
        : isSurferDeparted
            ? {
                backdrop: 'radial-gradient(circle at center, rgba(107, 33, 168, 0.72) 0%, rgba(15, 23, 42, 0.96) 66%, rgba(2, 6, 23, 0.99) 100%)',
                cardBorder: 'border-fuchsia-400/80 shadow-[0_0_100px_rgba(168,85,247,0.5)]',
                bannerBg: 'bg-gradient-to-r from-slate-900 via-purple-600 to-slate-900 text-white',
                bannerText: isEs ? 'BALIZA CÓSMICA ENVIADA // HERALDO EN ÓRBITA' : 'COSMIC BEACON SENT // HERALD IN ORBIT',
                titleColor: 'text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-200 via-slate-100 to-purple-300',
                divider: 'bg-gradient-to-r from-transparent via-purple-400/70 to-transparent',
                descColor: 'text-purple-100',
                btnClass: 'bg-gradient-to-r from-purple-700 via-fuchsia-600 to-purple-700 border-fuchsia-300 text-white hover:brightness-110 shadow-[0_0_28px_rgba(168,85,247,0.5)]',
                badgeClass: 'border-purple-400/70 bg-purple-950/70 text-purple-200',
                metrics: isEs
                    ? ['HERALDO: FUERA DEL MAZO', 'SOMBRA GALACTUS: 72%', 'CUENTA ATRÁS ACTIVA']
                    : ['HERALD: REMOVED FROM DECK', 'GALACTUS SHADOW: 72%', 'COUNTDOWN ACTIVE']
            }
            : isSurferHunting
                ? {
                    backdrop: 'radial-gradient(circle at center, rgba(14, 116, 144, 0.55) 0%, rgba(15, 23, 42, 0.95) 68%, rgba(2, 6, 23, 0.98) 100%)',
                    cardBorder: 'border-slate-300/80 shadow-[0_0_90px_rgba(226,232,240,0.4)]',
                    bannerBg: 'bg-gradient-to-r from-slate-800 via-slate-200 to-slate-800 text-slate-950',
                    bannerText: isEs ? 'HERALDO CÓSMICO INFECTADO // SILVER SURFER' : 'INFECTED COSMIC HERALD // SILVER SURFER',
                    titleColor: 'text-transparent bg-clip-text bg-gradient-to-r from-white via-lime-200 to-cyan-200',
                    divider: 'bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent',
                    descColor: 'text-slate-100',
                    btnClass: 'bg-slate-200 border-white text-slate-950 hover:bg-cyan-300 hover:border-cyan-200 shadow-[0_0_25px_rgba(226,232,240,0.45)]',
                    badgeClass: 'border-cyan-300/60 bg-slate-900/80 text-cyan-200',
                    metrics: isEs
                        ? ['IMPACTO: KANSAS', 'ESTADO: INFECTADO (HAMBRE)', 'MAZO: AÑADIR HERALDO']
                        : ['IMPACT: KANSAS', 'STATUS: INFECTED (HUNGER)', 'DECK: ADD HERALD']
                }
                : isGalactusDefeated
                    ? {
                        backdrop: 'radial-gradient(circle at center, rgba(6, 95, 70, 0.65) 0%, rgba(15, 23, 42, 0.95) 68%, rgba(2, 6, 23, 0.98) 100%)',
                        cardBorder: 'border-emerald-400/80 shadow-[0_0_100px_rgba(16,185,129,0.45)]',
                        bannerBg: 'bg-gradient-to-r from-emerald-900 via-emerald-500 to-emerald-900 text-slate-950',
                        bannerText: isEs ? 'AMENAZA OMEGA NEUTRALIZADA // CIELO DESPEJADO' : 'OMEGA THREAT NEUTRALIZED // CLEAR SKIES',
                        titleColor: 'text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-cyan-200 to-emerald-300',
                        divider: 'bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent',
                        descColor: 'text-emerald-50',
                        btnClass: 'bg-emerald-500 border-emerald-200 text-slate-950 hover:bg-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.5)]',
                        badgeClass: 'border-emerald-400/70 bg-emerald-950/70 text-emerald-200',
                        metrics: isEs
                            ? ['ÓRBITA: DESPEJADA', 'PODER CÓSMICO: +1 × 3 MIS.', 'VIALES: 15 MÁX. INTACTO']
                            : ['ORBIT: CLEAR', 'POWER COSMIC: +1 × 3 MISSIONS', 'VIALS: 15 CAP INTACT']
                    }
                    : {
                        backdrop: 'radial-gradient(circle at center, rgba(120, 53, 15, 0.45) 0%, rgba(15, 23, 42, 0.95) 68%, rgba(2, 6, 23, 0.98) 100%)',
                        cardBorder: isZombie
                            ? 'border-lime-500/80 shadow-[0_0_80px_rgba(132,204,22,0.4)]'
                            : 'border-amber-500/80 shadow-[0_0_80px_rgba(245,158,11,0.4)]',
                        bannerBg: isZombie ? 'bg-lime-500 text-black' : 'bg-amber-500 text-black',
                        bannerText: isEs ? 'ANOMALÍA ORBITAL DE ESPACIO PROFUNDO' : 'DEEP SPACE ORBITAL ANOMALY',
                        titleColor: isZombie ? 'text-lime-300' : 'text-amber-300',
                        divider: isZombie
                            ? 'bg-gradient-to-r from-transparent via-lime-500/60 to-transparent'
                            : 'bg-gradient-to-r from-transparent via-amber-500/60 to-transparent',
                        descColor: 'text-slate-100',
                        btnClass: isZombie
                            ? 'bg-lime-950/70 border-lime-400 text-lime-200 hover:bg-lime-400 hover:text-black'
                            : 'bg-amber-950/70 border-amber-400 text-amber-200 hover:bg-amber-400 hover:text-black',
                        badgeClass: isZombie ? 'border-lime-500/60 bg-lime-950/60 text-lime-200' : 'border-amber-500/60 bg-amber-950/60 text-amber-200',
                        metrics: isEs
                            ? ['DISTANCIA: 0.4 UA', 'VECTOR: ÓRBITA TERRESTRE', 'SOMBRA: 16%']
                            : ['DISTANCE: 0.4 AU', 'VECTOR: EARTH ORBIT', 'SHADOW: 16%']
                    };

    return createPortal(
        <div
            className={`fixed inset-0 z-[999] flex items-center justify-center p-4 overflow-hidden ${isGalactus ? 'animate-galactus-shake' : ''}`}
            style={{ background: theme.backdrop, backdropFilter: 'blur(10px)' }}
            role="dialog"
            aria-modal="true"
            aria-label={eventData.title}
        >
            {/* Galactus Cosmic Energy Vortex + Lightning Behind Modal */}
            {(isGalactus || isSurferDeparted) && (
                <>
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
                        <div className="w-[760px] h-[760px] rounded-full border border-fuchsia-500/30 animate-cosmic-spin" style={{ boxShadow: '0 0 120px rgba(192,38,211,0.35) inset' }} />
                        <div className="absolute w-[580px] h-[580px] rounded-full border-2 border-dashed border-purple-400/35 animate-cosmic-spin-reverse" />
                    </div>
                    {isGalactus && <div className="absolute inset-0 pointer-events-none bg-fuchsia-400/30 mix-blend-screen animate-cosmic-lightning" />}
                </>
            )}

            {/* Silver Surfer Liquid-Chrome Streak Behind Modal */}
            {isSurferHunting && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    <div className="absolute top-1/2 -translate-y-1/2 w-1/2 h-1 bg-gradient-to-r from-transparent via-white to-transparent shadow-[0_0_25px_#e2e8f0] animate-silver-streak" />
                    <div className="absolute top-[32%] w-1/3 h-0.5 bg-gradient-to-r from-transparent via-lime-300 to-transparent shadow-[0_0_18px_#a3e635] animate-silver-streak" style={{ animationDelay: '1.1s' }} />
                </div>
            )}

            <div
                className={`w-full max-w-2xl border-2 ${theme.cardBorder} flex flex-col overflow-hidden relative rounded-sm z-10`}
                style={{ backgroundColor: '#090914' }}
            >
                <div className={`${theme.bannerBg} font-mono font-black text-center py-2.5 px-4 tracking-[0.26em] text-xs md:text-sm uppercase relative overflow-hidden`}>
                    {isSurferHunting && <div className="absolute inset-y-0 w-24 bg-white/50 blur-md animate-silver-streak pointer-events-none" />}
                    <span className="relative z-10">/// {theme.bannerText} ///</span>
                </div>

                <div className="p-6 md:p-8 flex flex-col items-center text-center max-h-[84vh] overflow-y-auto scrollbar-thin scrollbar-thumb-purple-800">
                    {(isGalactus || isGalactusDefeated) && (
                        <div className="mb-3 flex items-center justify-center">
                            <div className={`p-2.5 rounded-full border ${isGalactusDefeated ? 'border-emerald-400/60 bg-emerald-950/70 text-emerald-300 shadow-[0_0_30px_rgba(16,185,129,0.5)]' : 'border-fuchsia-400/60 bg-purple-950/70 text-fuchsia-300 shadow-[0_0_30px_rgba(217,70,239,0.55)]'}`}>
                                <GalactusCrestIcon className="w-10 h-10" />
                            </div>
                        </div>
                    )}

                    <div className="flex flex-wrap justify-center gap-2 mb-5">
                        {theme.metrics.map((metric) => (
                            <span key={metric} className={`px-2.5 py-1 border font-mono text-[9px] font-black tracking-widest uppercase rounded-sm ${theme.badgeClass}`}>
                                {metric}
                            </span>
                        ))}
                    </div>

                    {('image' in eventData && eventData.image) && (
                        <div className={`w-full mb-5 relative border ${isGalactus ? 'border-fuchsia-500/70 shadow-[0_0_40px_rgba(192,38,211,0.4)]' : isSurferDeparted ? 'border-purple-400/70 shadow-[0_0_35px_rgba(168,85,247,0.35)]' : isSurferHunting ? 'border-cyan-300/60 shadow-[0_0_30px_rgba(34,211,238,0.25)]' : isGalactusDefeated ? 'border-emerald-400/60 shadow-[0_0_30px_rgba(16,185,129,0.3)]' : 'border-amber-500/50'} overflow-hidden bg-black rounded-sm`}>
                            <div className="relative w-full max-h-[260px] overflow-hidden">
                                <div className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 font-mono text-[9px] font-black tracking-widest uppercase z-10 ${isGalactus ? 'bg-fuchsia-600 text-white animate-pulse' : isSurferDeparted ? 'bg-purple-600 text-white animate-pulse' : isSurferHunting ? 'bg-slate-200 text-slate-950' : isGalactusDefeated ? 'bg-emerald-500 text-slate-950' : 'bg-amber-500 text-black'}`}>
                                    {isGalactus
                                        ? (isEs ? 'SATÉLITE ARGUS // SEÑAL CRÍTICA' : 'ARGUS SATELLITE // CRITICAL FEED')
                                        : isSurferDeparted
                                            ? (isEs ? 'VECTOR DE ESCAPE // ÓRBITA ALTA' : 'ESCAPE VECTOR // HIGH ORBIT')
                                            : isSurferHunting
                                                ? (isEs ? 'RASTREO ORBITAL // EN VIVO' : 'ORBITAL TRACKING // LIVE')
                                                : isGalactusDefeated
                                                    ? (isEs ? 'SATÉLITE ARGUS // ÓRBITA ESTABLE' : 'ARGUS SATELLITE // ORBIT STABLE')
                                                    : (isEs ? 'SENSOR ESPACIO PROFUNDO' : 'DEEP SPACE SENSOR')}
                                </div>
                                <img
                                    src={eventData.image}
                                    alt={eventData.title}
                                    className={`w-full max-h-[260px] object-cover ${isGalactus ? 'contrast-125 saturate-125' : isSurferDeparted ? 'hue-rotate-15 saturate-125' : 'contrast-110'}`}
                                    referrerPolicy="no-referrer"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#090914] via-transparent to-transparent pointer-events-none" />
                                <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.4)_50%)] bg-[length:100%_4px] pointer-events-none opacity-40" />
                            </div>
                        </div>
                    )}

                    <h2 className={`text-2xl md:text-3xl font-black mb-4 font-mono tracking-[0.16em] uppercase ${theme.titleColor}`}>
                        {eventData.title}
                    </h2>

                    <div className={`w-full h-px ${theme.divider} mb-4`} />

                    <p className={`text-sm md:text-base ${theme.descColor} font-mono leading-relaxed max-w-xl`}>
                        {eventData.desc}
                    </p>

                    {tabletopAlert && (
                        <div className={`w-full mt-5 p-3.5 border-2 rounded-sm text-left font-mono ${tabletopAlert.tone}`}>
                            <div className="text-[10px] font-black tracking-[0.22em] uppercase mb-1">
                                ▸ {tabletopAlert.tag}
                            </div>
                            <p className="text-xs md:text-[13px] leading-relaxed font-semibold">
                                {tabletopAlert.text}
                            </p>
                        </div>
                    )}

                    <div className={`w-full h-px ${theme.divider} mt-5 mb-6`} />

                    <button
                        type="button"
                        onClick={onAcknowledge}
                        className={`relative overflow-hidden px-8 py-3.5 border-2 font-mono text-xs md:text-sm font-black tracking-[0.24em] uppercase transition-all duration-300 rounded-sm ${theme.btnClass}`}
                    >
                        <span className="relative z-10">{eventData.ack}</span>
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

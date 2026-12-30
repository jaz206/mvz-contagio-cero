import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Language } from '../translations';
import { WorldStage } from '../types';
import { GITHUB_SHIELD_LOGO_URL, GITHUB_ZOMBIE_LOGO_URL } from '../services/characterGithubImageService';

export interface GuideCampaignContext {
    playerAlignment: 'ALIVE' | 'ZOMBIE' | null;
    completedCount: number;
    totalMissions: number;
    omegaCylinders: number;
    totalVialsFound: number;
    squadCount: number;
    capturedCount: number;
    controlledZones: {
        kingpin: boolean;
        magneto: boolean;
        doom: boolean;
        hulk: boolean;
    };
    worldStage: WorldStage;
    hasCompletedIntro0: boolean;
}

interface TutorialOverlayProps {
    isOpen: boolean;
    language: Language;
    campaign: GuideCampaignContext;
    onNavigateRoute: (path: '/map' | '/bunker') => void;
    onClose: () => void;
}

interface GuideStepDef {
    id: string;
    route: '/map' | '/bunker';
    targetId: string | null;
    preferredPos: 'center' | 'right' | 'left' | 'bottom' | 'top';
    tagEs: string;
    tagEn: string;
    titleEs: string;
    titleEn: string;
    bodyEs: string;
    bodyEn: string;
    bulletsEs?: string[];
    bulletsEn?: string[];
}

const GUIDE_STEPS: GuideStepDef[] = [
    {
        id: 'story_state',
        route: '/map',
        targetId: null,
        preferredPos: 'center',
        tagEs: '01 // SITUACIÓN DE LA HISTORIA',
        tagEn: '01 // CURRENT STORY BRIEFING',
        titleEs: '¿EN QUÉ PUNTO DE CONTAGIO CERO ESTÁIS?',
        titleEn: 'WHERE YOU STAND IN CONTAGIO CERO',
        bodyEs: '',
        bodyEn: ''
    },
    {
        id: 'map_area',
        route: '/map',
        targetId: 'guide-map-canvas',
        preferredPos: 'center',
        tagEs: '02 // MAPA TÁCTICO DE EE. UU.',
        tagEn: '02 // U.S.A. TACTICAL MAP',
        titleEs: 'TERRITORIOS DE LA TRÍADA Y SECTORES SEGUROS',
        titleEn: 'TRIAD TERRITORIES & SECURED SECTORS',
        bodyEs: 'Norteamérica está dividida en 4 frentes: Imperio de la Carne (Fisk · Morado), Edén Roto (Magneto · Rojo), Doomsberg (Dr. Doom · Azul) y las Tierras Baldías (Hulk · Verde). Puedes atacar el frente que prefieras en cualquier orden.',
        bodyEn: 'North America is split into 4 fronts: Empire of Meat (Fisk · Purple), Broken Eden (Magneto · Red), Doomsberg (Dr. Doom · Blue), and the Wastelands (Hulk · Green). You may tackle fronts in any order.',
        bulletsEs: [
            'Haz clic en cualquier nodo del mapa para abrir el expediente, reglas especiales y PDF de la misión.',
            'Al derrotar al jefe de un territorio, toda la zona cambia a trama verde esmeralda (✓ SECTOR ASEGURADO).'
        ],
        bulletsEn: [
            'Click any mission node to open its dossier, special rules, and printable PDF.',
            'Defeating a territory boss switches the entire region to emerald tactical hatch (✓ SECTOR SECURED).'
        ]
    },
    {
        id: 'sidebar_telemetry',
        route: '/map',
        targetId: 'guide-sidebar-telemetry',
        preferredPos: 'right',
        tagEs: '03 // TELEMETRÍA GLOBAL',
        tagEn: '03 // GLOBAL TELEMETRY',
        titleEs: 'AMENAZA, VIALES Y ESTADO DE LA TRÍADA',
        titleEn: 'THREAT LEVEL, VIALS & TRIAD STATUS',
        bodyEs: 'Este resumen te indica de un vistazo el avance real de tu campaña física.',
        bodyEn: 'This summary shows your live tabletop campaign status at a glance.',
        bulletsEs: [
            'VIALES (X/15): en toda la campaña existen como máximo 15 Viales del Suero Omega.',
            'AESIR: agentes activos en tu escuadrón. TRÍADA [F][M][D]: se iluminan en verde al derrocar a Fisk, Magneto y Doom.'
        ],
        bulletsEn: [
            'VIALS (X/15): at most 15 Omega Serum Vials can be found across the entire campaign.',
            'AESIR: active squad size. TRIAD [F][M][D]: light up emerald as Fisk, Magneto, and Doom fall.'
        ]
    },
    {
        id: 'sidebar_missions',
        route: '/map',
        targetId: 'tutorial-sidebar-missions',
        preferredPos: 'right',
        tagEs: '04 // MISIONES ACTIVAS',
        tagEn: '04 // ACTIVE MISSIONS',
        titleEs: 'ELIGE TU PRÓXIMA OPERACIÓN',
        titleEn: 'CHOOSE YOUR NEXT OPERATION',
        bodyEs: 'Aquí aparecen agrupadas por territorio todas las misiones desbloqueadas actualmente. Al completar una misión, se despliegan automáticamente las siguientes de su rama.',
        bodyEn: 'All currently unlocked missions are grouped by territory here. Completing a mission automatically unlocks the next links in its branch.',
        bulletsEs: [
            'Etiqueta PR = misión principal de historia. Etiqueta VIAL = otorga Vial Omega garantizado (MHD2 otorga +2).',
            'Puedes lanzar MH-GAMMA (icono verde de Hulk) tras MH0 para capturarlo; necesitarás 3 Viales Omega en la Nevera para purificarlo en el Búnker.'
        ],
        bulletsEn: [
            'PR badge = primary story mission. VIAL badge = guaranteed Omega Vial reward (MHD2 grants +2).',
            'You can launch MH-GAMMA (green Hulk icon) after MH0 to capture him; you will need 3 Omega Vials in the Fridge to cure him in the Bunker.'
        ]
    },
    {
        id: 'header_tools',
        route: '/map',
        targetId: 'guide-header-tools',
        preferredPos: 'bottom',
        tagEs: '05 // HERRAMIENTAS DE MESA',
        tagEn: '05 // TABLETOP TOOLS',
        titleEs: 'ASISTENTE EN DIRECTO PARA TU PARTIDA FÍSICA',
        titleEn: 'LIVE TABLETOP ASSISTANT',
        bodyEs: 'La barra superior incluye utilidades pensadas para tener la web abierta junto al tablero durante la partida:',
        bodyEn: 'The top bar packs utilities designed to run right beside your physical board:',
        bulletsEs: [
            '🎲 MESA: tirador de dados (Agarre / Mordisco 1d6), contador de Rondas, PX y Nivel de Peligro.',
            '• REGLAS: consulta rápida de Agarre (Res × 2), Mordisco, Segunda Oportunidad y Galactus.',
            '? GUÍA: vuelve a abrir este recorrido y el resumen narrativo siempre que quieras.'
        ],
        bulletsEn: [
            '🎲 TABLE: dice roller (Grab / Bite 1d6), Round tracker, XP & Danger Level.',
            '• RULES: quick reference for Grab (Toughness × 2), Bite, Second Chance, and Galactus.',
            '? GUIDE: reopen this interactive briefing and walkthrough anytime.'
        ]
    },
    {
        id: 'bunker_entry',
        route: '/map',
        targetId: 'tutorial-bunker-btn',
        preferredPos: 'right',
        tagEs: '06 // BÚNKER ARGUS · OHIO',
        tagEn: '06 // ARGUS BUNKER · OHIO',
        titleEs: 'TU BASE DE OPERACIONES',
        titleEn: 'YOUR OPERATIONS BASE',
        bodyEs: 'Entre misiones siempre volverás al Búnker ARGUS para consultar las fichas de tus héroes, registrar bajas o capturas, leer la bitácora y administrar la Nevera Omega.',
        bodyEn: 'Between missions you return to the ARGUS Bunker to inspect hero sheets, log captures or combat falls, read campaign logs, and manage the Omega Fridge.',
        bulletsEs: [
            'Al pulsar «SIGUIENTE» entraremos automáticamente en el Búnker para enseñarte cada estación.'
        ],
        bulletsEn: [
            'Clicking "NEXT" takes us straight inside the Bunker to walk through each station.'
        ]
    },
    {
        id: 'bunker_roster',
        route: '/bunker',
        targetId: 'guide-bunker-roster',
        preferredPos: 'right',
        tagEs: '07 // ESCUADRÓN AESIR',
        tagEn: '07 // AESIR SQUAD',
        titleEs: 'FICHAS COMPLETAS Y SEGUNDA OPORTUNIDAD',
        titleEn: 'FULL GAME SHEETS & SECOND CHANCE',
        bodyEs: 'Haz clic en cualquier personaje para abrir su expediente táctico completo: Vida, Ataque, Dados, Habilidades Azul/Amarilla/Naranja/Roja, Historia y Habilidad de Aparición.',
        bodyEn: 'Click any character to open their full tactical sheet: Life, Attack, Dice, Blue/Yellow/Orange/Red Skills, Origin Lore, and Enemy Spawn Ability.',
        bulletsEs: [
            'Si un héroe cae a 0 de Salud en mesa, repórtalo desde su ficha: pasa al mazo Zombi y solo puede curarse 1 vez en toda la campaña.',
            'Pulsa «+ AÑADIR» para incorporar aliados rescatados o lugartenientes desbloqueados.'
        ],
        bulletsEn: [
            'If a hero drops to 0 Health at the table, report it inside their sheet: they enter the Zombie deck and can be cured only once.',
            'Click "+ ADD" to recruit rescued allies or unlocked campaign lieutenants.'
        ]
    },
    {
        id: 'bunker_intel',
        route: '/bunker',
        targetId: 'guide-bunker-intel',
        preferredPos: 'center',
        tagEs: '08 // AVANCE Y BITÁCORA',
        tagEn: '08 // PROGRESS & CHRONICLE',
        titleEs: 'CONTROL DE LA TRÍADA Y CRÓNICA NARRATIVA',
        titleEn: 'TRIAD PROGRESS & CAMPAIGN CHRONICLE',
        bodyEs: 'Arriba ves el porcentaje real de liberación de Fisk, Magneto, Doom y Hulk. Debajo, la Bitácora archiva la introducción y el desenlace de cada misión completada para que podáis releer vuestra historia cuando retoméis la campaña otro día.',
        bodyEn: 'At the top you track territory liberation across Fisk, Magneto, Doom, and Hulk. Below, the Chronicle archives every completed mission intro and epilogue so your group can recap between game nights.'
    },
    {
        id: 'bunker_prison_fridge',
        route: '/bunker',
        targetId: 'guide-bunker-right',
        preferredPos: 'left',
        tagEs: '09 // CÁRCEL Y NEVERA OMEGA',
        tagEn: '09 // PRISON & OMEGA FRIDGE',
        titleEs: 'CAPTURA, RITUAL DE CURA Y LOS 15 VIALES',
        titleEn: 'CAPTURE, GENETIC CURE & THE 15 VIALS',
        bodyEs: 'Cuando capturéis un Héroe Zombi en mesa (Agarre = Resistencia × 2), pulsa «+ CAPTURA» para encerrarlo en la Cárcel de Seguridad. Con Viales disponibles en la Nevera Omega podrás iniciar el Ritual de Cura Genética.',
        bodyEn: 'Whenever your squad captures a Zombie Hero at the table (Grab = Toughness × 2), click "+ CAPTURE" to hold them in Security Prison. Spend available Omega Vials to trigger the Genetic Cure Ritual.',
        bulletsEs: [
            'Cura estándar: 1 Vial Omega (el héroe queda marcado «CURADO 1/1 · ÚLTIMA OPORTUNIDAD»).',
            'Paciente Cero (Hulk): requiere 3 Viales Omega simultáneos tras completar MH-GAMMA.',
            'RASTREO CEREBRO (-1 VIAL): sacrifica 1 Vial para rastrear refuerzos vivos si el escuadrón está diezmado.'
        ],
        bulletsEn: [
            'Standard cure: 1 Omega Vial (hero receives the "CURED 1/1 · LAST CHANCE" seal).',
            'Patient Zero (Hulk): requires 3 Omega Vials simultaneously after completing MH-GAMMA.',
            'CEREBRO TRACKING (-1 VIAL): spend 1 Vial to locate living reinforcements when short-handed.'
        ]
    }
];

/**
 * Interactive ARGUS Campaign Briefing & Full-Web Guided Tour Overlay.
 * Step 1 dynamically summarizes the player's current narrative moment in Contagio Cero,
 * while Steps 2–9 spotlight every live control across both /map and /bunker without unmounting.
 */
export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({
    isOpen,
    language,
    campaign,
    onNavigateRoute,
    onClose
}) => {
    const [stepIndex, setStepIndex] = useState(0);
    const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
    const isEs = language === 'es';
    const isZombie = campaign.playerAlignment === 'ZOMBIE';

    const currentStep = GUIDE_STEPS[stepIndex] || GUIDE_STEPS[0];

    // Reset to step 0 whenever reopened and ensure correct route
    useEffect(() => {
        if (!isOpen) return;
        setStepIndex(0);
        onNavigateRoute('/map');
    }, [isOpen]);

    // Sync route for the active step
    useEffect(() => {
        if (!isOpen || !currentStep) return;
        onNavigateRoute(currentStep.route);
    }, [isOpen, currentStep?.route]);

    // Measure highlighted element with slight delay after route switch
    useEffect(() => {
        if (!isOpen) return;
        const measure = () => {
            if (!currentStep?.targetId) {
                setTargetRect(null);
                return;
            }
            const el = document.getElementById(currentStep.targetId);
            if (!el) {
                setTargetRect(null);
                return;
            }
            const rect = el.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
                setTargetRect(rect);
            } else {
                setTargetRect(null);
            }
        };

        const t1 = window.setTimeout(measure, 120);
        const t2 = window.setTimeout(measure, 360);
        window.addEventListener('resize', measure);
        return () => {
            window.clearTimeout(t1);
            window.clearTimeout(t2);
            window.removeEventListener('resize', measure);
        };
    }, [isOpen, stepIndex, currentStep?.targetId, currentStep?.route]);

    const handleNext = useCallback(() => {
        if (stepIndex < GUIDE_STEPS.length - 1) {
            setStepIndex((prev) => prev + 1);
        } else {
            onNavigateRoute('/map');
            onClose();
        }
    }, [stepIndex, onNavigateRoute, onClose]);

    const handlePrev = useCallback(() => {
        if (stepIndex > 0) {
            setStepIndex((prev) => prev - 1);
        }
    }, [stepIndex]);

    useEffect(() => {
        if (!isOpen) return;
        const onKey = (ev: KeyboardEvent) => {
            if (ev.key === 'Escape') {
                onClose();
            } else if (ev.key === 'ArrowRight' || ev.key === 'Enter') {
                ev.preventDefault();
                handleNext();
            } else if (ev.key === 'ArrowLeft') {
                ev.preventDefault();
                handlePrev();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isOpen, handleNext, handlePrev, onClose]);

    if (!isOpen) return null;

    const triadDefeatedCount = [
        campaign.controlledZones.kingpin,
        campaign.controlledZones.magneto,
        campaign.controlledZones.doom
    ].filter(Boolean).length;

    const getDynamicStoryNarrative = () => {
        if (isZombie) {
            return isEs
                ? `Controlas la Horda del Hambre (${campaign.squadCount} Héroes Zombis activos). Habéis completado ${campaign.completedCount} de ${campaign.totalMissions} operaciones de asimilación. Expande la infección estado por estado y devora a la resistencia restante.`
                : `You command The Hunger Horde (${campaign.squadCount} active Zombie Heroes). You have completed ${campaign.completedCount} of ${campaign.totalMissions} assimilation ops. Spread the plague state by state.`;
        }

        if (triadDefeatedCount === 3) {
            return isEs
                ? `¡La Tríada ha caído! Fisk, Magneto y Doctor Doom han sido derrotados y el Protocolo Purga está desactivado (${campaign.completedCount}/${campaign.totalMissions} misiones · ${campaign.totalVialsFound}/15 Viales hallados). Todavía puedes completar frentes pendientes como MH-GAMMA (Hulk) o la amenaza cósmica.`
                : `The Triad has fallen! Fisk, Magneto, and Doctor Doom have been overthrown (${campaign.completedCount}/${campaign.totalMissions} missions · ${campaign.totalVialsFound}/15 Vials found). You can still clear remaining fronts like MH-GAMMA or the cosmic arc.`;
        }

        if (campaign.completedCount <= 1) {
            return isEs
                ? `Día 90 tras el Pulso Nulificador. ${campaign.hasCompletedIntro0 ? 'Acabáis de escapar del transporte blindado y asegurar el Búnker ARGUS de Ohio junto a Natasha Romanoff.' : 'Estáis a punto de iniciar MH0: Cadenas Rotas para asegurar el Búnker ARGUS de Ohio junto a Natasha Romanoff.'} Fury y Hill han caído: ahora vosotros sois el Escuadrón AESIR. Norteamérica está partida entre Fisk, Magneto y Doctor Doom, y tenéis libertad total para elegir por qué frente empezar.`
                : `Day 90 after the Nullifier Pulse. ${campaign.hasCompletedIntro0 ? 'You just broke free and secured the Ohio ARGUS Bunker alongside Natasha Romanoff.' : 'You are about to launch MH0: Broken Chains to secure the Ohio ARGUS Bunker with Natasha Romanoff.'} You are Squad AESIR—choose freely whether to strike Fisk, Magneto, or Doctor Doom first.`;
        }

        const fallenNames = [
            campaign.controlledZones.kingpin ? 'Wilson Fisk' : null,
            campaign.controlledZones.magneto ? 'Magneto' : null,
            campaign.controlledZones.doom ? 'Doctor Doom' : null
        ].filter(Boolean);
        const remainingNames = [
            !campaign.controlledZones.kingpin ? 'Fisk (Noreste)' : null,
            !campaign.controlledZones.magneto ? 'Magneto (Oeste)' : null,
            !campaign.controlledZones.doom ? 'Doctor Doom (Sureste)' : null
        ].filter(Boolean);

        const cosmicNote = campaign.worldStage === 'GALACTUS'
            ? (isEs ? ' ¡ALERTA OMEGA: Galactus está drenando Kansas!' : ' OMEGA ALERT: Galactus is draining Kansas!')
            : campaign.worldStage === 'SURFER_HUNTING'
                ? (isEs ? ' Silver Surfer infectado merodea Norteamérica.' : ' Infected Silver Surfer is roaming North America.')
                : '';

        return isEs
            ? `Ofensiva AESIR en marcha (${campaign.completedCount}/${campaign.totalMissions} misiones completadas · ${campaign.omegaCylinders} Viales listos en Nevera, ${campaign.totalVialsFound}/15 hallados). ${fallenNames.length > 0 ? `Ya habéis liberado el territorio de ${fallenNames.join(' y ')}. ` : ''}Frentes activos: ${remainingNames.join(', ')}.${cosmicNote}`
            : `AESIR offensive underway (${campaign.completedCount}/${campaign.totalMissions} missions completed · ${campaign.omegaCylinders} Vials ready, ${campaign.totalVialsFound}/15 found). ${fallenNames.length > 0 ? `Liberated: ${fallenNames.join(' & ')}. ` : ''}Active fronts: ${remainingNames.join(', ')}.${cosmicNote}`;
    };

    const getCardStyle = (): React.CSSProperties => {
        const isFirst = currentStep.id === 'story_state';
        if (isFirst || !targetRect || currentStep.preferredPos === 'center' || window.innerWidth < 840) {
            return {
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 'min(92vw, 600px)'
            };
        }

        const cardW = 410;
        const gap = 22;
        const maxTop = Math.max(24, window.innerHeight - 360);

        if (currentStep.preferredPos === 'bottom') {
            const left = Math.max(20, Math.min(window.innerWidth - cardW - 20, targetRect.left + targetRect.width / 2 - cardW / 2));
            return {
                top: `${Math.min(maxTop, targetRect.bottom + gap)}px`,
                left: `${left}px`,
                width: `${cardW}px`
            };
        }

        if (currentStep.preferredPos === 'left') {
            const top = Math.max(72, Math.min(maxTop, targetRect.top + 30));
            return {
                top: `${top}px`,
                left: `${Math.max(20, targetRect.left - cardW - gap)}px`,
                width: `${cardW}px`
            };
        }

        // Default: right of target
        const top = Math.max(72, Math.min(maxTop, targetRect.top + 16));
        const left = Math.min(window.innerWidth - cardW - 20, targetRect.right + gap);
        return {
            top: `${top}px`,
            left: `${Math.max(20, left)}px`,
            width: `${cardW}px`
        };
    };

    const accentBorder = isZombie ? 'border-lime-400' : 'border-cyan-400';
    const accentText = isZombie ? 'text-lime-300' : 'text-cyan-300';
    const accentBgBtn = isZombie ? 'bg-lime-400 text-slate-950 hover:bg-lime-300' : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300';

    return createPortal(
        <div
            className="fixed inset-0 font-mono"
            style={{
                zIndex: 9998,
                backgroundColor: targetRect ? 'transparent' : 'rgba(2, 6, 23, 0.88)',
                backdropFilter: targetRect ? undefined : 'blur(6px)'
            }}
            role="dialog"
            aria-modal="true"
            aria-label={isEs ? 'Guía interactiva ARGUS' : 'Interactive ARGUS Guide'}
        >
            {/* Spotlight Cutout around live target element */}
            {targetRect && (
                <div
                    className={`pointer-events-none fixed rounded-sm border-2 ${accentBorder} transition-all duration-300`}
                    style={{
                        top: Math.max(4, targetRect.top - 5),
                        left: Math.max(4, targetRect.left - 5),
                        width: Math.min(window.innerWidth - 8, targetRect.width + 10),
                        height: Math.min(window.innerHeight - 8, targetRect.height + 10),
                        boxShadow: '0 0 0 9999px rgba(2, 6, 23, 0.82), 0 0 32px rgba(34, 211, 238, 0.45)'
                    }}
                >
                    <div className={`absolute -top-1 -left-1 w-2.5 h-2.5 ${isZombie ? 'bg-lime-400' : 'bg-cyan-300'}`} />
                    <div className={`absolute -top-1 -right-1 w-2.5 h-2.5 ${isZombie ? 'bg-lime-400' : 'bg-cyan-300'}`} />
                    <div className={`absolute -bottom-1 -left-1 w-2.5 h-2.5 ${isZombie ? 'bg-lime-400' : 'bg-cyan-300'}`} />
                    <div className={`absolute -bottom-1 -right-1 w-2.5 h-2.5 ${isZombie ? 'bg-lime-400' : 'bg-cyan-300'}`} />
                </div>
            )}

            {/* Floating ARGUS Guide Card */}
            <div
                className={`fixed border-2 ${accentBorder} rounded-sm shadow-[0_24px_80px_rgba(0,0,0,0.95)] p-5 md:p-6 transition-all duration-300`}
                style={{
                    ...getCardStyle(),
                    backgroundColor: '#070f1e',
                    zIndex: 9999
                }}
            >
                {/* Header */}
                <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3 mb-3.5">
                    <div className="flex items-center gap-3 min-w-0">
                        <img
                            src={isZombie ? GITHUB_ZOMBIE_LOGO_URL : GITHUB_SHIELD_LOGO_URL}
                            alt="ARGUS"
                            className="w-8 h-8 object-contain shrink-0 drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]"
                            referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0">
                            <div className={`text-[9px] font-black uppercase tracking-[0.26em] ${accentText}`}>
                                {isEs ? currentStep.tagEs : currentStep.tagEn}
                            </div>
                            <h3 className="text-sm md:text-base font-black uppercase tracking-wider text-white leading-tight mt-0.5">
                                {isEs ? currentStep.titleEs : currentStep.titleEn}
                            </h3>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="shrink-0 px-2 py-1 border border-slate-700 bg-slate-900 text-slate-400 hover:border-red-500 hover:text-red-300 text-[10px] font-black rounded-sm"
                        title={isEs ? 'Cerrar guía (ESC)' : 'Close guide (ESC)'}
                    >
                        ESC ×
                    </button>
                </div>

                {/* Body */}
                <div className="space-y-3 text-xs md:text-[13px] font-sans text-slate-200 leading-relaxed">
                    <p>
                        {currentStep.id === 'story_state'
                            ? getDynamicStoryNarrative()
                            : (isEs ? currentStep.bodyEs : currentStep.bodyEn)}
                    </p>

                    {/* Live 4-Front Campaign Snapshot on Step 1 */}
                    {currentStep.id === 'story_state' && (
                        <div className="space-y-2.5 pt-1 font-mono">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {([
                                    { key: 'kingpin' as const, name: 'FISK', region: 'Noreste', color: 'border-purple-500/60 text-purple-300' },
                                    { key: 'magneto' as const, name: 'MAGNETO', region: 'Oeste', color: 'border-red-500/60 text-red-300' },
                                    { key: 'doom' as const, name: 'DR. DOOM', region: 'Sureste', color: 'border-sky-500/60 text-sky-300' },
                                    { key: 'hulk' as const, name: 'HULK', region: 'Baldías', color: 'border-lime-500/60 text-lime-300' }
                                ]).map((front) => {
                                    const safe = campaign.controlledZones[front.key];
                                    return (
                                        <div
                                            key={front.key}
                                            className={`border px-2.5 py-2 rounded-sm ${safe ? 'border-emerald-400/70 bg-emerald-950/35' : `${front.color.split(' ')[0]} bg-slate-950/80`}`}
                                        >
                                            <div className="flex items-center justify-between text-[9px] font-black">
                                                <span className={safe ? 'text-emerald-300' : front.color.split(' ')[1]}>{front.name}</span>
                                                <span className={safe ? 'text-emerald-300' : 'text-amber-400'}>
                                                    {safe ? '✓' : '●'}
                                                </span>
                                            </div>
                                            <div className="text-[8px] text-slate-400 mt-0.5 uppercase">
                                                {safe ? (isEs ? 'SEGURO' : 'SECURED') : front.region}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-center border border-slate-800 bg-slate-950/75 p-2 rounded-sm">
                                <div>
                                    <div className="text-[8px] text-slate-400 uppercase">{isEs ? 'VIALES OMEGA' : 'OMEGA VIALS'}</div>
                                    <div className="text-xs font-black text-cyan-300 tabular-nums">{campaign.omegaCylinders} ({campaign.totalVialsFound}/15)</div>
                                </div>
                                <div>
                                    <div className="text-[8px] text-slate-400 uppercase">{isEs ? 'ESCUADRÓN' : 'SQUAD'}</div>
                                    <div className="text-xs font-black text-emerald-300 tabular-nums">{campaign.squadCount}</div>
                                </div>
                                <div>
                                    <div className="text-[8px] text-slate-400 uppercase">{isEs ? 'PRISIONEROS' : 'PRISONERS'}</div>
                                    <div className="text-xs font-black text-fuchsia-300 tabular-nums">{campaign.capturedCount}</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Bullet Tips */}
                    {(isEs ? currentStep.bulletsEs : currentStep.bulletsEn) && (
                        <ul className="space-y-1.5 border-l-2 border-cyan-700/70 pl-3 text-xs text-slate-300">
                            {(isEs ? currentStep.bulletsEs! : currentStep.bulletsEn!).map((bullet, idx) => (
                                <li key={idx} className="leading-snug">{bullet}</li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Progress Dots + Navigation Footer */}
                <div className="mt-5 pt-3.5 border-t border-slate-800 flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1 shrink-0">
                        {GUIDE_STEPS.map((st, idx) => (
                            <button
                                key={st.id}
                                type="button"
                                onClick={() => setStepIndex(idx)}
                                title={isEs ? st.titleEs : st.titleEn}
                                className={`h-1.5 rounded-full transition-all ${
                                    idx === stepIndex
                                        ? (isZombie ? 'w-4 bg-lime-400' : 'w-4 bg-cyan-400')
                                        : idx < stepIndex
                                            ? 'w-1.5 bg-cyan-700 hover:bg-cyan-400'
                                            : 'w-1.5 bg-slate-700 hover:bg-slate-500'
                                }`}
                            />
                        ))}
                        <span className="ml-1 text-[9px] font-bold text-slate-400 tabular-nums">
                            {stepIndex + 1}/{GUIDE_STEPS.length}
                        </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 ml-auto">
                        {stepIndex > 0 && (
                            <button
                                type="button"
                                onClick={handlePrev}
                                className="px-2.5 py-1.5 border border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400 hover:text-white text-[10px] font-black uppercase tracking-wider rounded-sm transition-colors whitespace-nowrap"
                            >
                                ← {isEs ? 'ATRÁS' : 'BACK'}
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={handleNext}
                            className={`px-3.5 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-sm transition-colors shadow-lg whitespace-nowrap ${accentBgBtn}`}
                        >
                            {stepIndex === 0
                                ? (isEs ? 'VER GUÍA DE LA WEB →' : 'START WEB TOUR →')
                                : stepIndex === GUIDE_STEPS.length - 1
                                    ? (isEs ? 'ENTENDIDO · AL MAPA ✓' : 'GOT IT · TO MAP ✓')
                                    : (isEs ? 'SIGUIENTE →' : 'NEXT →')}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { GAME_EXPANSIONS } from '../data/gameContent';
import { getHeroLoreEntry } from '../data/heroLore';
import { getHeroTemplates } from '../services/heroService';
import { getLocalizedPlayableHeroSheetForHero } from '../services/playableHeroSheetService';
import { preferGithubCharacterImage, GITHUB_SHIELD_LOGO_URL, GITHUB_ZOMBIE_LOGO_URL } from '../services/characterGithubImageService';
import { getCampaignHeroLockStatus } from '../services/storyLockService';
import { hasAnyHeroWithTransformRule, getHeroTransformAvailability } from '../services/heroVariantRuleService';
import { isCosmicAudioEnabled } from '../services/cosmicAudioService';
import { Language } from '../translations';
import { Hero, HeroClass, HeroTemplate } from '../types';
import { dispatchArgusAlert } from '../context/ArgusNotificationContext';
import { HoloHeroCard } from './HoloHeroCard';

const playDeckSfx = (kind: 'lock' | 'eject' | 'tick' | 'launch') => {
    if (!isCosmicAudioEnabled()) return;
    try {
        const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtor) return;
        const ctx = new AudioCtor();
        const now = ctx.currentTime;

        if (kind === 'launch') {
            [220, 329.63, 440, 659.25].forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
                osc.frequency.setValueAtTime(freq * 0.85, now + idx * 0.06);
                osc.frequency.exponentialRampToValueAtTime(freq, now + idx * 0.06 + 0.4);
                gain.gain.setValueAtTime(0.001, now + idx * 0.06);
                gain.gain.exponentialRampToValueAtTime(0.055, now + idx * 0.06 + 0.12);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now + idx * 0.06);
                osc.stop(now + 1.3);
            });
            setTimeout(() => { void ctx.close(); }, 1450);
            return;
        }

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        if (kind === 'lock') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(420, now);
            osc.frequency.exponentialRampToValueAtTime(760, now + 0.11);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.exponentialRampToValueAtTime(0.06, now + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
            osc.start(now);
            osc.stop(now + 0.2);
        } else if (kind === 'eject') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(480, now);
            osc.frequency.exponentialRampToValueAtTime(220, now + 0.12);
            gain.gain.setValueAtTime(0.04, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
            osc.start(now);
            osc.stop(now + 0.16);
        } else {
            osc.type = 'square';
            osc.frequency.setValueAtTime(640, now);
            gain.gain.setValueAtTime(0.02, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
            osc.start(now);
            osc.stop(now + 0.05);
        }
        osc.connect(gain);
        gain.connect(ctx.destination);
        setTimeout(() => { void ctx.close(); }, 280);
    } catch {
        // Ignore audio errors
    }
};

const hasDetailedNarrative = (value: any): boolean => {
    if (!value) return false;
    if (typeof value === 'string') return value.trim().length > 80;
    if (typeof value === 'object') {
        const es = typeof value.es === 'string' ? value.es.trim().length : 0;
        const en = typeof value.en === 'string' ? value.en.trim().length : 0;
        return es > 80 || en > 80;
    }
    return false;
};

interface ExpansionSelectorProps {
    onConfirm: (selectedHeroes: Hero[]) => void;
    onBack: () => void;
    language: Language;
    playerAlignment: 'ALIVE' | 'ZOMBIE';
    ownedExpansions: Set<string>;
    onToggleExpansion: (id: string) => void;
    onToggleAllExpansions: (select: boolean) => void;
}

const CLASS_BADGE_STYLES: Record<HeroClass, string> = {
    BRAWLER: 'border-red-500/60 bg-red-950/75 text-red-200',
    BLASTER: 'border-sky-400/60 bg-sky-950/75 text-sky-200',
    SCOUT: 'border-amber-400/60 bg-amber-950/75 text-amber-200',
    TACTICIAN: 'border-purple-400/60 bg-purple-950/75 text-purple-200'
};

/**
 * Tactical Deployment & Arsenal Setup screen (/setup) where players select their owned Marvel Zombies
 * boxes/expansions and assemble their 1–6 Hero/Zombie starting squad with class balance, curability indicators,
 * random squad presets, and instant character sheet preview.
 */
export const ExpansionSelector: React.FC<ExpansionSelectorProps> = ({
    onConfirm, onBack, language, playerAlignment,
    ownedExpansions, onToggleExpansion, onToggleAllExpansions
}) => {
    const [selectedHeroes, setSelectedHeroes] = useState<Hero[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [classFilter, setClassFilter] = useState<'ALL' | HeroClass>('ALL');
    const [lazarusOnly, setLazarusOnly] = useState(false);
    const [previewHero, setPreviewHero] = useState<Hero | null>(null);
    const [hoveredHero, setHoveredHero] = useState<Hero | null>(null);
    const [isRouletting, setIsRouletting] = useState(false);
    const [isDeploying, setIsDeploying] = useState(false);
    const [deployPhase, setDeployPhase] = useState<1 | 2 | 3>(1);
    const deployTimersRef = useRef<number[]>([]);
    const deploySquadRef = useRef<Hero[]>([]);
    const [viewingSheet, setViewingSheet] = useState<string | null>(null);
    const [dbHeroes, setDbHeroes] = useState<HeroTemplate[]>([]);
    const [loadingDb, setLoadingDb] = useState(true);

    const isEs = language === 'es';
    const isZombie = playerAlignment === 'ZOMBIE';
    const borderColor = isZombie ? 'border-lime-500' : 'border-cyan-400';
    const textColor = isZombie ? 'text-lime-400' : 'text-cyan-300';
    const bgColor = isZombie ? 'bg-lime-500 text-slate-950' : 'bg-cyan-500 text-slate-950';
    const transformTargetAlignment = isZombie ? 'ALIVE' : 'ZOMBIE';

    useEffect(() => {
        const fetchFromDb = async () => {
            try {
                const templates = await getHeroTemplates();
                setDbHeroes(templates);
            } catch (e) {
                console.error('Error cargando heroes de la base de datos', e);
            } finally {
                setLoadingDb(false);
            }
        };

        fetchFromDb();
    }, []);

    useEffect(() => {
        if (!viewingSheet && !previewHero) return;
        const onKey = (ev: KeyboardEvent) => {
            if (ev.key === 'Escape') {
                setViewingSheet(null);
                setPreviewHero(null);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [viewingSheet, previewHero]);

    const availableHeroes = useMemo(() => {
        if (loadingDb) return [];

        let allHeroes: Hero[] = [];
        const processedIds = new Set<string>();

        for (const exp of GAME_EXPANSIONS) {
            if (!ownedExpansions.has(exp.id)) continue;

            const baseList = isZombie ? exp.zombieHeroes : exp.heroes;

            const heroesInBox = baseList.map(localHero => {
                const dbVersion = dbHeroes.find(h => h.id === localHero.id);
                processedIds.add(localHero.id);

                if (dbVersion) {
                    const loreEntry = playerAlignment === 'ALIVE' ? getHeroLoreEntry(dbVersion.alias) : undefined;
                    return {
                        ...localHero,
                        name: dbVersion.defaultName,
                        alias: dbVersion.alias,
                        class: dbVersion.defaultClass,
                        stats: dbVersion.defaultStats,
                        imageUrl: preferGithubCharacterImage(dbVersion.alias, playerAlignment, dbVersion.imageUrl),
                        bio: hasDetailedNarrative(dbVersion.bio) ? dbVersion.bio : (loreEntry?.bio || dbVersion.bio || localHero.bio),
                        origin: hasDetailedNarrative(dbVersion.origin) ? dbVersion.origin : (loreEntry?.origin || dbVersion.origin || localHero.origin),
                        imageParams: dbVersion.imageParams,
                        characterSheetUrl: dbVersion.characterSheetUrl,
                        currentStory: hasDetailedNarrative(dbVersion.currentStory) ? dbVersion.currentStory : (loreEntry?.currentStory || dbVersion.currentStory || localHero.currentStory),
                        expansionId: dbVersion.expansionId || exp.id,
                        relatedHeroId: dbVersion.relatedHeroId,
                        playableSheets: dbVersion.playableSheets,
                        isSelectable: dbVersion.isSelectable
                    };
                }

                return {
                    ...localHero,
                    imageUrl: preferGithubCharacterImage(localHero.alias, playerAlignment, localHero.imageUrl),
                    expansionId: exp.id,
                    isSelectable: localHero.isSelectable
                };
            });

            allHeroes = [...allHeroes, ...heroesInBox];
        }

        const customHeroes = dbHeroes.filter(h => {
            const notProcessed = !processedIds.has(h.id);
            const matchesAlignment = h.defaultAlignment === playerAlignment;
            const isCustomBox = !h.expansionId || h.expansionId === 'custom_database';
            return notProcessed && matchesAlignment && isCustomBox;
        });

        if (customHeroes.length > 0) {
            const formattedCustomHeroes: Hero[] = customHeroes.map(h => ({
                id: h.id,
                templateId: h.id,
                name: h.defaultName,
                alias: h.alias,
                class: h.defaultClass,
                bio: h.bio || '',
                origin: h.origin || '',
                status: 'AVAILABLE',
                imageUrl: preferGithubCharacterImage(h.alias, playerAlignment, h.imageUrl),
                stats: h.defaultStats,
                assignedMissionId: null,
                expansionId: h.expansionId,
                relatedHeroId: h.relatedHeroId,
                objectives: h.objectives || [],
                completedObjectiveIndices: [],
                currentStory: h.currentStory || '',
                imageParams: h.imageParams,
                characterSheetUrl: h.characterSheetUrl,
                playableSheets: h.playableSheets,
                isSelectable: h.isSelectable
            }));

            allHeroes = [...allHeroes, ...formattedCustomHeroes];
        }

        if (classFilter !== 'ALL') {
            allHeroes = allHeroes.filter((h) => h.class === classFilter);
        }

        if (lazarusOnly) {
            allHeroes = allHeroes.filter((h) => {
                const lock = getCampaignHeroLockStatus(h.alias, {
                    playerAlignment,
                    ownedExpansions,
                    mode: 'SETUP'
                });
                if (lock.locked || h.isSelectable === false) return false;
                return getHeroTransformAvailability(h, transformTargetAlignment, dbHeroes, ownedExpansions).allowed;
            });
        }

        if (searchTerm) {
            const loweredSearchTerm = searchTerm.toLowerCase();
            allHeroes = allHeroes.filter(h =>
                h.alias.toLowerCase().includes(loweredSearchTerm) ||
                h.name.toLowerCase().includes(loweredSearchTerm)
            );
        }

        return allHeroes;
    }, [dbHeroes, isZombie, lazarusOnly, loadingDb, ownedExpansions, playerAlignment, searchTerm, classFilter, transformTargetAlignment]);

    const hasTransformRuleAvailable = useMemo(() => (
        hasAnyHeroWithTransformRule(selectedHeroes, transformTargetAlignment, dbHeroes, ownedExpansions)
    ), [dbHeroes, ownedExpansions, selectedHeroes, transformTargetAlignment]);

    const getLockStatusForHero = (hero: Hero) => getCampaignHeroLockStatus(hero.alias, {
        playerAlignment,
        ownedExpansions,
        mode: 'SETUP'
    });

    const isBlockedHero = (hero: Hero) => getLockStatusForHero(hero).locked || hero.isSelectable === false;

    // Auto-remove any selected hero if toggling expansions locks them by narrative rule (e.g. Core Box -> adding X-Men locks Strange/Scarlet)
    useEffect(() => {
        setSelectedHeroes((prev) => {
            const filtered = prev.filter((hero) => {
                const lock = getCampaignHeroLockStatus(hero.alias, {
                    playerAlignment,
                    ownedExpansions,
                    mode: 'SETUP'
                });
                const inOwnedBox = !hero.expansionId || hero.expansionId === 'custom_database' || ownedExpansions.has(hero.expansionId);
                return !lock.locked && hero.isSelectable !== false && inOwnedBox;
            });
            return filtered.length === prev.length ? prev : filtered;
        });
    }, [ownedExpansions, playerAlignment]);

    useEffect(() => {
        return () => {
            deployTimersRef.current.forEach((id) => window.clearTimeout(id));
            deployTimersRef.current = [];
        };
    }, []);

    const toggleHero = (hero: Hero) => {
        if (isBlockedHero(hero) || isDeploying) return;

        const isSelected = selectedHeroes.some(h => h.id === hero.id);
        if (isSelected) {
            playDeckSfx('eject');
            setSelectedHeroes(prev => prev.filter(h => h.id !== hero.id));
            return;
        }

        if (selectedHeroes.length >= 6) return;
        playDeckSfx('lock');
        setSelectedHeroes(prev => [...prev, hero]);
    };

    const handleRandomSquad = (count: number) => {
        if (isRouletting || isDeploying) return;
        const selectablePool = availableHeroes.filter((hero) => !isBlockedHero(hero));
        if (selectablePool.length === 0) return;

        const pickCount = Math.min(count, 6, selectablePool.length);
        setIsRouletting(true);
        let ticks = 0;
        const totalTicks = 8;
        const interval = window.setInterval(() => {
            ticks += 1;
            const shuffled = [...selectablePool].sort(() => Math.random() - 0.5);
            setSelectedHeroes(shuffled.slice(0, pickCount));
            if (ticks >= totalTicks) {
                window.clearInterval(interval);
                playDeckSfx('lock');
                setIsRouletting(false);
            } else {
                playDeckSfx('tick');
            }
        }, 80);
    };

    const classCounts = useMemo(() => {
        const counts: Record<HeroClass, number> = { BRAWLER: 0, BLASTER: 0, SCOUT: 0, TACTICIAN: 0 };
        selectedHeroes.forEach((h) => {
            if (h.class in counts) counts[h.class] += 1;
        });
        return counts;
    }, [selectedHeroes]);

    const squadSynergy = useMemo(() => {
        let melee = 0;
        let ranged = 0;
        let totalHealth = 0;
        let lazarusCount = 0;
        selectedHeroes.forEach((h) => {
            const sheet = getLocalizedPlayableHeroSheetForHero(h, language);
            const rangeStr = (sheet?.range || '0').trim();
            if (rangeStr !== '0' && rangeStr !== '') ranged += 1;
            else melee += 1;
            totalHealth += Number.parseInt(sheet?.life || '3', 10) || 3;
            if (getHeroTransformAvailability(h, transformTargetAlignment, dbHeroes, ownedExpansions).allowed) {
                lazarusCount += 1;
            }
        });
        return { melee, ranged, totalHealth, lazarusCount };
    }, [selectedHeroes, language, transformTargetAlignment, dbHeroes, ownedExpansions]);

    const previewSheet = previewHero ? getLocalizedPlayableHeroSheetForHero(previewHero, language) : undefined;
    const previewLore = previewHero ? getHeroLoreEntry(previewHero.alias) : undefined;
    const hoveredSheet = hoveredHero ? getLocalizedPlayableHeroSheetForHero(hoveredHero, language) : undefined;

    const finishDeployNow = () => {
        deployTimersRef.current.forEach((id) => window.clearTimeout(id));
        deployTimersRef.current = [];
        onConfirm(deploySquadRef.current.length > 0 ? deploySquadRef.current : [...selectedHeroes]);
    };

    const handleConfirm = async () => {
        if (isDeploying) return;
        if (selectedHeroes.length === 0) {
            await dispatchArgusAlert({
                variant: 'AMBER',
                code: 'DESPLIEGUE INCOMPLETO',
                title: isEs ? 'Selecciona tu escuadrón' : 'Select your squad',
                message: isEs ? 'Debes elegir al menos un agente antes de iniciar la campaña.' : 'You must choose at least one agent before starting.'
            });
            return;
        }

        if (!hasTransformRuleAvailable) {
            await dispatchArgusAlert({
                variant: 'AMBER',
                code: 'PROTOCOLO LÁZARO // AVISO',
                title: isEs ? 'Regla de cura/infección limitada' : 'Cure/infection rule limited',
                message: isEs
                    ? 'Con las expansiones activas no hay versiones compatibles para activar el complemento del búnker en este escuadrón. La partida continuará con normalidad.'
                    : 'With the active expansions there are no compatible versions for the bunker cure complement. The campaign will proceed normally.'
            });
        }

        playDeckSfx('launch');
        const finalSquad = [...selectedHeroes];
        deploySquadRef.current = finalSquad;
        setDeployPhase(1);
        setIsDeploying(true);

        const t1 = window.setTimeout(() => setDeployPhase(2), 1350);
        const t2 = window.setTimeout(() => setDeployPhase(3), 2650);
        const t3 = window.setTimeout(() => {
            onConfirm(finalSquad);
        }, 3850);
        deployTimersRef.current = [t1, t2, t3];
    };

    const expansionNameMap = useMemo(
        () => new Map(GAME_EXPANSIONS.map((e) => [e.id, e.name])),
        []
    );

    return (
        <div className="fixed inset-0 z-[80] flex h-screen w-screen flex-col overflow-hidden bg-[#030712] font-mono text-slate-100">
            <style>{`
                .holo-card-perspective {
                    perspective: 900px;
                }
                .holo-card {
                    transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
                    transform-style: preserve-3d;
                    transition: transform 180ms ease-out, border-color 200ms ease, box-shadow 220ms ease;
                    will-change: transform;
                }
                .holo-card:hover {
                    box-shadow: 0 18px 34px -10px rgba(0, 0, 0, 0.85), 0 0 24px var(--class-glow, rgba(34, 211, 238, 0.35));
                }
                .holo-card-selected {
                    box-shadow: 0 0 28px var(--class-glow, rgba(34, 211, 238, 0.45)), inset 0 0 18px rgba(34, 211, 238, 0.18);
                }
                .holo-foil-glare {
                    opacity: var(--foil, 0);
                    transition: opacity 220ms ease;
                    background:
                        radial-gradient(circle at var(--mx, 50%) var(--my, 50%), rgba(255, 255, 255, 0.28) 0%, rgba(56, 189, 248, 0.14) 24%, transparent 62%),
                        linear-gradient(125deg, transparent 25%, rgba(255, 255, 255, 0.12) 48%, rgba(34, 211, 238, 0.14) 52%, transparent 72%);
                    mix-blend-mode: screen;
                }
                @keyframes holoScanSweep {
                    0% { top: 0%; opacity: 0; }
                    15% { opacity: 0.9; }
                    85% { opacity: 0.9; }
                    100% { top: 100%; opacity: 0; }
                }
                .holo-scan-line {
                    animation: holoScanSweep 2.6s linear infinite;
                }
                @keyframes podLockIn {
                    0% { transform: translateX(18px) scale(0.96); opacity: 0.2; filter: brightness(1.8); }
                    100% { transform: translateX(0) scale(1); opacity: 1; filter: brightness(1); }
                }
                .pod-lock-in {
                    animation: podLockIn 280ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
                }
                @keyframes launchPanelRise {
                    0% { transform: translateY(44px) scale(0.92); opacity: 0; filter: brightness(1.9); }
                    60% { transform: translateY(-4px) scale(1.01); opacity: 1; filter: brightness(1.15); }
                    100% { transform: translateY(0) scale(1); opacity: 1; filter: brightness(1); }
                }
                .launch-panel-rise {
                    animation: launchPanelRise 680ms cubic-bezier(0.22, 1, 0.36, 1) both;
                }
                @keyframes launchProgressSweep {
                    0% { width: 0%; }
                    100% { width: 100%; }
                }
                .launch-progress-fill {
                    animation: launchProgressSweep 3700ms cubic-bezier(0.25, 0.1, 0.25, 1) forwards;
                }
                @keyframes launchStampDrop {
                    0% { transform: scale(2.1) rotate(-8deg); opacity: 0; }
                    70% { transform: scale(0.95) rotate(-2deg); opacity: 1; }
                    100% { transform: scale(1) rotate(-2deg); opacity: 1; }
                }
                .launch-stamp-drop {
                    animation: launchStampDrop 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
                }
            `}</style>

            {/* Ambient Helicarrier Radar Grid + Dynamic Atmospheric Glow */}
            <div
                className="pointer-events-none absolute inset-0 opacity-25"
                style={{
                    backgroundImage: isZombie
                        ? 'radial-gradient(circle at 18% 12%, rgba(132,204,22,0.28), transparent 45%), radial-gradient(circle at 82% 88%, rgba(101,163,13,0.18), transparent 45%), linear-gradient(rgba(132,204,22,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(132,204,22,0.06) 1px, transparent 1px)'
                        : 'radial-gradient(circle at 18% 12%, rgba(6,182,212,0.28), transparent 45%), radial-gradient(circle at 82% 88%, rgba(14,116,144,0.22), transparent 45%), linear-gradient(rgba(56,189,248,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.06) 1px, transparent 1px)',
                    backgroundSize: '100% 100%, 100% 100%, 44px 44px, 44px 44px'
                }}
            />

            {/* CINEMATIC 3.85s QUINJET SQUAD LAUNCH SEQUENCE (Avengers-style lineup) */}
            {isDeploying && createPortal(
                <div
                    className="fixed inset-0 flex flex-col items-center justify-center p-6 overflow-hidden font-mono"
                    style={{ zIndex: 10000, backgroundColor: 'rgba(2, 6, 23, 0.98)' }}
                >
                    <div
                        className="pointer-events-none absolute inset-0 opacity-45"
                        style={{
                            background: isZombie
                                ? 'radial-gradient(circle at 50% 42%, rgba(132,204,22,0.38), transparent 65%)'
                                : 'radial-gradient(circle at 50% 42%, rgba(34,211,238,0.38), transparent 65%)'
                        }}
                    />

                    {/* Skip button for repeat playthroughs */}
                    <button
                        type="button"
                        onClick={finishDeployNow}
                        className="absolute top-6 right-6 z-20 px-3.5 py-1.5 border border-slate-700 bg-slate-950/80 hover:border-cyan-400 hover:text-white text-[10px] font-black uppercase tracking-widest text-slate-400 rounded-sm transition-colors"
                    >
                        {isEs ? 'OMITIR ⏭' : 'SKIP ⏭'}
                    </button>

                    <div className="relative z-10 text-center mb-6">
                        <div className={`text-[10px] font-black tracking-[0.42em] uppercase ${isZombie ? 'text-lime-400' : 'text-cyan-400'}`}>
                            {isZombie
                                ? (isEs ? 'NEXO COLMENA // DESPLIEGUE DE HORDA' : 'HIVE NEXUS // HORDE DEPLOYMENT')
                                : (isEs ? 'HELITRANSPORTE ARGUS // PROYECTO LÁZARO' : 'ARGUS HELICARRIER // PROJECT LAZARUS')}
                        </div>
                        <h2 className="mt-1.5 text-3xl md:text-5xl font-black uppercase tracking-[0.22em] text-white drop-shadow-[0_0_24px_rgba(34,211,238,0.5)]">
                            {isZombie
                                ? (isEs ? 'EL HAMBRE SE DESATA' : 'THE HUNGER UNLEASHED')
                                : (isEs ? 'ESCUADRÓN AESIR LISTO' : 'AESIR SQUAD ASSEMBLED')}
                        </h2>
                        {deployPhase >= 2 && (
                            <div className={`launch-stamp-drop inline-block mt-3 px-4 py-1 border-2 text-[10px] font-black uppercase tracking-[0.3em] rounded-sm ${isZombie ? 'border-lime-400 bg-lime-950/70 text-lime-200' : 'border-emerald-400 bg-emerald-950/70 text-emerald-200'}`}>
                                ✓ {isZombie
                                    ? (isEs ? 'PATÓGENO CONFIRMADO · HORDA ACTIVA' : 'PATHOGEN CONFIRMED · HORDE ACTIVE')
                                    : (isEs ? 'AUTORIZACIÓN OMEGA CONFIRMADA' : 'OMEGA CLEARANCE CONFIRMED')}
                            </div>
                        )}
                    </div>

                    {/* Heroic Squad Lineup Formation */}
                    <div className="relative z-10 flex items-stretch justify-center gap-3.5 w-full max-w-6xl h-[48vh] min-h-[270px] max-h-[400px]">
                        {selectedHeroes.map((hero, idx) => {
                            const sheet = getLocalizedPlayableHeroSheetForHero(hero, language);
                            return (
                                <div
                                    key={hero.id}
                                    style={{ animationDelay: `${idx * 170}ms` }}
                                    className={`launch-panel-rise relative flex-1 max-w-[195px] overflow-hidden border-2 rounded-sm bg-slate-950 shadow-[0_24px_60px_rgba(0,0,0,0.9)] ${isZombie ? 'border-lime-400/90 shadow-lime-900/40' : 'border-cyan-400/90 shadow-cyan-900/40'}`}
                                >
                                    <img
                                        src={hero.imageUrl}
                                        alt={hero.alias}
                                        className="w-full h-full object-cover object-top scale-105"
                                        referrerPolicy="no-referrer"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
                                    {deployPhase >= 2 && (
                                        <div className={`pointer-events-none absolute inset-x-0 h-0.5 holo-scan-line ${isZombie ? 'bg-lime-400 shadow-[0_0_12px_#a3e635]' : 'bg-cyan-300 shadow-[0_0_12px_#22d3ee]'}`} />
                                    )}
                                    <div className={`absolute top-2 left-2 px-1.5 py-0.5 text-[8px] font-black uppercase border rounded-sm ${CLASS_BADGE_STYLES[hero.class]}`}>
                                        {hero.class}
                                    </div>
                                    <div className="absolute top-2 right-2 px-1.5 py-0.5 text-[8px] font-black bg-slate-950/85 border border-slate-700 text-slate-300 rounded-sm">
                                        0{idx + 1}
                                    </div>
                                    <div className="absolute bottom-0 inset-x-0 p-2.5 text-center space-y-1">
                                        <div className="text-xs md:text-sm font-black uppercase tracking-wider text-white truncate drop-shadow">
                                            {hero.alias}
                                        </div>
                                        <div className="text-[9px] text-slate-300 font-sans truncate">{hero.name}</div>
                                        <div className="flex items-center justify-center gap-2 pt-1 border-t border-slate-800/80 text-[8px] font-black">
                                            <span className="text-red-400">♥{sheet?.life || '3'}</span>
                                            <span className="text-emerald-300">{sheet?.dice || '2'}d·{sheet?.toHit || '4+'}</span>
                                            <span className="text-violet-300">🎯{sheet?.range || '0'}</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="relative z-10 mt-8 w-full max-w-lg space-y-2">
                        <div className="flex justify-between text-[10px] font-black uppercase tracking-[0.2em]">
                            <span className={isZombie ? 'text-lime-300' : 'text-cyan-300'}>
                                {deployPhase === 1
                                    ? (isEs ? '01 // VERIFICANDO BIOMETRÍA DEL ESCUADRÓN...' : '01 // VERIFYING SQUAD BIOMETRICS...')
                                    : deployPhase === 2
                                        ? (isEs ? '02 // CALIBRANDO QUINJET · DESTINO: OHIO...' : '02 // CALIBRATING QUINJET · TARGET: OHIO...')
                                        : (isEs ? '03 // COMPUERTA ABIERTA · ¡DESPLIEGUE INMINENTE!' : '03 // BAY DOORS OPEN · LAUNCH IMMINENT!')}
                            </span>
                            <span className="text-white tabular-nums">{selectedHeroes.length}/6</span>
                        </div>
                        <div className="h-2.5 w-full bg-slate-900 border border-slate-700 overflow-hidden rounded-sm">
                            <div className={`h-full launch-progress-fill ${isZombie ? 'bg-gradient-to-r from-lime-600 via-lime-400 to-lime-200' : 'bg-gradient-to-r from-cyan-600 via-cyan-400 to-emerald-300'}`} />
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* Pre-Deployment Complete Hero Dossier Modal */}
            {previewHero && createPortal(
                <div
                    className="fixed inset-0 flex items-center justify-center p-4"
                    style={{ zIndex: 9999, backgroundColor: 'rgba(2, 6, 23, 0.97)', backdropFilter: 'blur(8px)' }}
                    onClick={() => setPreviewHero(null)}
                    role="dialog"
                    aria-modal="true"
                >
                    <div
                        className={`w-full max-w-4xl max-h-[88vh] border-2 ${isZombie ? 'border-lime-500/80' : 'border-cyan-400/80'} rounded-sm shadow-[0_0_80px_rgba(0,0,0,0.95)] flex flex-col md:flex-row overflow-hidden`}
                        style={{ backgroundColor: '#08101f' }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="w-full md:w-[33%] h-52 md:h-auto relative bg-slate-950 border-b md:border-b-0 md:border-r border-slate-800 shrink-0 overflow-hidden">
                            <img
                                src={previewHero.imageUrl}
                                alt={previewHero.alias}
                                className="w-full h-full object-cover object-top"
                                referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
                            <div className="absolute bottom-0 inset-x-0 p-4">
                                <span className={`inline-block mb-1.5 px-2 py-0.5 text-[8px] font-black uppercase border rounded-sm ${CLASS_BADGE_STYLES[previewHero.class]}`}>
                                    {previewHero.class}
                                </span>
                                <h3 className="text-2xl font-black uppercase tracking-wide text-white leading-none">{previewHero.alias}</h3>
                                <div className="text-xs text-slate-300 font-sans mt-1">{previewHero.name}</div>
                            </div>
                        </div>

                        <div className="flex-1 p-5 overflow-y-auto space-y-3.5 scrollbar-thin scrollbar-thumb-cyan-900">
                            <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-2.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-[10px] font-black uppercase tracking-[0.22em] text-cyan-400">
                                        {isEs ? 'FICHA TÁCTICA DE TABLERO' : 'TABLETOP TACTICAL SHEET'}
                                    </span>
                                    {previewSheet?.set && (
                                        <span className="text-[9px] font-bold uppercase px-2 py-0.5 border border-slate-700 bg-slate-950 text-slate-300">
                                            {previewSheet.set}
                                        </span>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setPreviewHero(null)}
                                    className="px-2.5 py-1 border border-red-800/70 bg-red-950/40 text-red-300 hover:bg-red-800 hover:text-white text-[10px] font-black uppercase rounded-sm"
                                >
                                    ESC ×
                                </button>
                            </div>

                            {/* 6 Tabletop Stats */}
                            <div className="grid grid-cols-3 sm:grid-cols-7 gap-1.5">
                                <div className="border border-red-900/70 bg-slate-950 p-2">
                                    <div className="text-[8px] text-red-400 font-bold uppercase">{isEs ? 'VIDA' : 'LIFE'}</div>
                                    <div className="text-xl font-black text-white tabular-nums">{previewSheet?.life || '3'}</div>
                                </div>
                                <div className="border border-cyan-900/70 bg-slate-950 p-2 col-span-2">
                                    <div className="text-[8px] text-cyan-400 font-bold uppercase">{isEs ? 'ATAQUE' : 'ATTACK'}</div>
                                    <div className="text-[11px] font-black text-white uppercase leading-tight mt-0.5">{previewSheet?.attack || previewHero.class}</div>
                                    <div className="text-[8px] text-slate-400 uppercase mt-0.5">{previewSheet?.type || previewHero.class}</div>
                                </div>
                                <div className="border border-emerald-900/70 bg-slate-950 p-2">
                                    <div className="text-[8px] text-emerald-400 font-bold uppercase">{isEs ? 'DADOS' : 'DICE'}</div>
                                    <div className="text-xl font-black text-white tabular-nums">{previewSheet?.dice || 'N/D'}</div>
                                </div>
                                <div className="border border-blue-900/70 bg-slate-950 p-2">
                                    <div className="text-[8px] text-blue-400 font-bold uppercase">{isEs ? 'PREC.' : 'HIT'}</div>
                                    <div className="text-xl font-black text-white tabular-nums">{previewSheet?.toHit || 'N/D'}</div>
                                </div>
                                <div className="border border-violet-900/70 bg-slate-950 p-2">
                                    <div className="text-[8px] text-violet-400 font-bold uppercase">{isEs ? 'ALC.' : 'RNG'}</div>
                                    <div className="text-xl font-black text-white tabular-nums">{previewSheet?.range || '0'}</div>
                                </div>
                                <div className="border border-amber-900/70 bg-slate-950 p-2">
                                    <div className="text-[8px] text-amber-400 font-bold uppercase">{isEs ? 'RES.' : 'TGH'}</div>
                                    <div className="text-xl font-black text-amber-300 tabular-nums">{previewSheet?.toughness || '3'}</div>
                                </div>
                            </div>

                            {/* 4 Official Skills */}
                            {previewSheet && (
                                <div className="grid sm:grid-cols-2 gap-2">
                                    {[
                                        { l: isEs ? 'AZUL · 0 PX' : 'BLUE · 0 XP', n: previewSheet.blueSkillName, d: previewSheet.blueSkillDescription, c: 'border-cyan-900/70 text-cyan-300' },
                                        { l: isEs ? 'AMARILLO · 7 PX' : 'YELLOW · 7 XP', n: previewSheet.yellowSkillName, d: previewSheet.yellowSkillDescription, c: 'border-amber-900/70 text-amber-300' },
                                        { l: isEs ? 'NARANJA · 19 PX' : 'ORANGE · 19 XP', n: previewSheet.orangeSkillName, d: previewSheet.orangeSkillDescription, c: 'border-orange-900/70 text-orange-300' },
                                        { l: isEs ? 'ROJO · 43 PX' : 'RED · 43 XP', n: previewSheet.redSkillName, d: previewSheet.redSkillDescription, c: 'border-red-900/70 text-red-300' }
                                    ].map((sk) => (
                                        <div key={sk.l} className={`border ${sk.c.split(' ')[0]} bg-slate-950/90 p-2.5 rounded-sm`}>
                                            <div className={`text-[8px] font-black uppercase tracking-widest ${sk.c.split(' ')[1]}`}>{sk.l}</div>
                                            <div className="text-xs font-black text-white uppercase mt-1">{sk.n || 'N/D'}</div>
                                            <div className="text-[11px] font-sans text-slate-300 leading-snug mt-1">{sk.d}</div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Origin & Spawn */}
                            {previewLore && (
                                <div className="border-l-2 border-cyan-500/70 bg-slate-950/60 p-3 text-xs font-sans text-slate-200 leading-relaxed">
                                    <div className="text-[8px] font-mono font-black uppercase tracking-widest text-cyan-400 mb-1">
                                        {isEs ? 'HISTORIA Y PERFIL' : 'ORIGIN & PROFILE'}
                                    </div>
                                    {typeof previewLore.origin === 'string' ? previewLore.origin : (isEs ? previewLore.origin.es : previewLore.origin.en)}
                                </div>
                            )}

                            {!isBlockedHero(previewHero) && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        toggleHero(previewHero);
                                        setPreviewHero(null);
                                    }}
                                    className={`w-full py-2.5 text-xs font-black uppercase tracking-[0.2em] rounded-sm border transition-all ${
                                        selectedHeroes.some((h) => h.id === previewHero.id)
                                            ? 'border-red-500 bg-red-950/60 text-red-200 hover:bg-red-800 hover:text-white'
                                            : `${bgColor} border-white/30 hover:brightness-110`
                                    }`}
                                >
                                    {selectedHeroes.some((h) => h.id === previewHero.id)
                                        ? (isEs ? '✕ QUITAR DEL ESCUADRÓN' : '✕ REMOVE FROM SQUAD')
                                        : (isEs ? '+ AÑADIR AL ESCUADRÓN' : '+ ADD TO SQUAD')}
                                </button>
                            )}
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* Character Sheet Lightbox */}
            {viewingSheet && (
                <div
                    className="fixed inset-0 z-[200] flex items-center justify-center bg-black/95 p-4 backdrop-blur-sm animate-fade-in"
                    onClick={() => setViewingSheet(null)}
                >
                    <div className="relative flex h-full w-full flex-col items-center justify-center">
                        <img
                            src={viewingSheet}
                            alt="Tactical Sheet"
                            className="h-[85vh] w-auto max-w-[95vw] rounded-sm border-2 border-cyan-400 bg-black object-contain shadow-[0_0_50px_rgba(6,182,212,0.4)]"
                            onClick={(e) => e.stopPropagation()}
                            referrerPolicy="no-referrer"
                        />
                        <button
                            onClick={() => setViewingSheet(null)}
                            className="mt-4 rounded-sm border border-red-500 bg-red-950/90 px-8 py-2 text-xs font-black uppercase tracking-widest text-white shadow-lg hover:bg-red-800"
                        >
                            {isEs ? 'CERRAR FICHA (ESC)' : 'CLOSE SHEET (ESC)'}
                        </button>
                    </div>
                </div>
            )}

            {/* Top Command Header */}
            <header className="relative z-20 flex flex-none flex-wrap items-center justify-between gap-3 border-b border-slate-800/90 bg-slate-950/85 px-4 lg:px-6 py-3 backdrop-blur-md shadow-xl">
                <div className="flex items-center gap-3.5 min-w-0">
                    <button
                        type="button"
                        onClick={onBack}
                        className="flex h-9 w-9 shrink-0 items-center justify-center border border-slate-700 bg-slate-900/80 text-sm font-black text-slate-300 hover:border-cyan-400 hover:text-white transition-colors rounded-sm"
                        title={isEs ? 'Volver a la historia' : 'Back to story'}
                    >
                        ←
                    </button>
                    <div className={`hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 overflow-hidden bg-slate-950 ${isZombie ? 'border-lime-500 shadow-[0_0_16px_rgba(132,204,22,0.4)]' : 'border-cyan-400 shadow-[0_0_16px_rgba(6,182,212,0.4)]'}`}>
                        <img
                            src={isZombie ? GITHUB_ZOMBIE_LOGO_URL : GITHUB_SHIELD_LOGO_URL}
                            alt="Logo"
                            className="h-full w-full object-cover"
                            referrerPolicy="no-referrer"
                        />
                    </div>
                    <div className="min-w-0">
                        <div className={`text-[9px] font-black uppercase tracking-[0.28em] ${isZombie ? 'text-lime-500' : 'text-cyan-500'}`}>
                            {isZombie ? 'EARTH-Z // FORMACIÓN DE LA HORDA' : 'ARGUS // SALA DE DESPLIEGUE AESIR'}
                        </div>
                        <h2 className="text-base md:text-lg font-black uppercase tracking-[0.16em] text-white truncate">
                            {isEs ? 'EXPANSIONES Y ESCUADRÓN INICIAL' : 'EXPANSIONS & STARTING SQUAD'}
                        </h2>
                    </div>
                </div>

                <div className="flex items-center gap-2.5">
                    <div className="relative w-44 sm:w-56">
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder={isEs ? 'Buscar héroe...' : 'Search hero...'}
                            className="w-full rounded-sm border border-slate-700 bg-slate-900/90 py-2 pl-8 pr-3 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400 transition-colors"
                        />
                        <svg viewBox="0 0 20 20" fill="none" className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-500" aria-hidden="true">
                            <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="2" />
                            <path d="M14 14L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                    </div>

                    <button
                        type="button"
                        onClick={() => { void handleConfirm(); }}
                        disabled={selectedHeroes.length === 0}
                        className={`px-4 lg:px-6 py-2 text-xs font-black uppercase tracking-[0.18em] transition-all rounded-sm border ${selectedHeroes.length > 0 ? `${bgColor} border-white/40 shadow-[0_0_24px_rgba(6,182,212,0.35)] hover:brightness-110` : 'cursor-not-allowed border-slate-800 bg-slate-900 text-slate-500'}`}
                    >
                        {isEs ? `DESPLEGAR (${selectedHeroes.length}/6) →` : `DEPLOY (${selectedHeroes.length}/6) →`}
                    </button>
                </div>
            </header>

            {/* 3-Column Responsive Command Deck */}
            <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-y-auto lg:overflow-hidden">
                {/* LEFT: ARSENAL / OWNED EXPANSIONS */}
                <aside className="lg:col-span-3 xl:col-span-2 border-b lg:border-b-0 lg:border-r border-slate-800/90 bg-slate-950/75 flex flex-col min-h-0 lg:h-full">
                    <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-3 bg-slate-900/60 shrink-0">
                        <div>
                            <div className="text-[9px] font-black uppercase tracking-[0.24em] text-slate-400">
                                {isEs ? 'PASO 01' : 'STEP 01'}
                            </div>
                            <h3 className={`text-xs font-black uppercase tracking-widest ${textColor}`}>
                                {isEs ? 'TUS CAJAS' : 'YOUR BOXES'} ({ownedExpansions.size})
                            </h3>
                        </div>
                        <div className="flex gap-1.5 text-[9px] font-black">
                            <button
                                type="button"
                                onClick={() => onToggleAllExpansions(true)}
                                className="border border-cyan-800 bg-cyan-950/40 px-1.5 py-0.5 text-cyan-300 hover:bg-cyan-500 hover:text-black rounded-sm transition-colors"
                            >
                                {isEs ? 'TODAS' : 'ALL'}
                            </button>
                            <button
                                type="button"
                                onClick={() => onToggleAllExpansions(false)}
                                className="border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-slate-400 hover:text-white rounded-sm transition-colors"
                            >
                                {isEs ? 'BASE' : 'CORE'}
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-700 max-h-56 lg:max-h-none">
                        {GAME_EXPANSIONS.map(exp => {
                            const isOwned = ownedExpansions.has(exp.id);
                            return (
                                <button
                                    key={exp.id}
                                    type="button"
                                    onClick={() => onToggleExpansion(exp.id)}
                                    className={`w-full text-left flex items-center justify-between gap-2 border-l-4 border-y border-r px-3 py-2.5 transition-all rounded-r-sm ${
                                        isOwned
                                            ? (isZombie
                                                ? 'border-l-lime-400 border-lime-900/70 bg-lime-950/30 text-white'
                                                : 'border-l-cyan-400 border-cyan-900/70 bg-cyan-950/30 text-white')
                                            : 'border-l-slate-700 border-slate-800/70 bg-slate-900/35 text-slate-400 hover:bg-slate-900/80 hover:text-slate-200'
                                    }`}
                                >
                                    <div className="min-w-0">
                                        <div className="text-[10px] font-black uppercase leading-snug truncate">
                                            {exp.name}
                                        </div>
                                        <div className="mt-0.5 text-[8px] text-slate-400">
                                            {exp.heroes.length}V · {exp.zombieHeroes.length}Z
                                        </div>
                                    </div>
                                    <span className={`shrink-0 h-5 w-5 rounded-sm border flex items-center justify-center text-[10px] font-black ${isOwned ? (isZombie ? 'border-lime-400 bg-lime-400 text-slate-950' : 'border-cyan-400 bg-cyan-400 text-slate-950') : 'border-slate-700 bg-slate-950 text-transparent'}`}>
                                        ✓
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </aside>

                {/* CENTER: AVAILABLE AGENTS GALLERY */}
                <main className="lg:col-span-6 xl:col-span-7 flex flex-col min-h-0 lg:h-full bg-slate-950/40">
                    {/* Class Filters + Quick Presets */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/50 px-4 py-2.5 shrink-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                            {(['ALL', 'BRAWLER', 'BLASTER', 'SCOUT', 'TACTICIAN'] as const).map((cls) => (
                                <button
                                    key={cls}
                                    type="button"
                                    onClick={() => setClassFilter(cls)}
                                    className={`px-2.5 py-1 text-[9px] font-black uppercase tracking-wider border rounded-sm transition-colors ${
                                        classFilter === cls
                                            ? (isZombie ? 'border-lime-400 bg-lime-950/60 text-lime-200' : 'border-cyan-400 bg-cyan-950/60 text-cyan-200')
                                            : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-white'
                                    }`}
                                >
                                    {cls === 'ALL' ? (isEs ? `TODOS (${availableHeroes.length})` : `ALL (${availableHeroes.length})`) : cls}
                                </button>
                            ))}
                            <button
                                type="button"
                                onClick={() => setLazarusOnly((prev) => !prev)}
                                className={`px-2.5 py-1 text-[9px] font-black uppercase tracking-wider border rounded-sm transition-colors ${
                                    lazarusOnly
                                        ? 'border-emerald-400 bg-emerald-950/70 text-emerald-200'
                                        : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-emerald-600 hover:text-emerald-300'
                                }`}
                                title={isEs ? 'Mostrar solo personajes con contraparte compatible para el Protocolo Lázaro' : 'Show only characters with compatible Lazarus counterpart'}
                            >
                                💉 {isEs ? 'SOLO LÁZARO' : 'LAZARUS ONLY'}
                            </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => handleRandomSquad(4)}
                                className="border border-amber-600/60 bg-amber-950/35 hover:bg-amber-900/50 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-amber-200 rounded-sm transition-colors"
                            >
                                ✦ {isEs ? 'AZAR (4)' : 'RANDOM (4)'}
                            </button>
                            <button
                                type="button"
                                onClick={() => handleRandomSquad(6)}
                                className="border border-purple-600/60 bg-purple-950/35 hover:bg-purple-900/50 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-purple-200 rounded-sm transition-colors"
                            >
                                ✦ {isEs ? 'AZAR (6)' : 'RANDOM (6)'}
                            </button>
                        </div>
                    </div>

                    {/* Live Holographic Telemetry Readout Bar */}
                    <div className="border-b border-slate-800/80 bg-slate-950/90 px-4 py-1.5 flex items-center justify-between gap-3 text-[10px] shrink-0 min-h-[30px]">
                        {hoveredHero ? (
                            <div className="flex items-center gap-2.5 min-w-0 truncate">
                                <span className={`w-2 h-2 rounded-full animate-pulse shrink-0 ${isZombie ? 'bg-lime-400' : 'bg-cyan-400'}`} />
                                <span className="font-black text-white uppercase tracking-wider shrink-0">
                                    {hoveredHero.alias}
                                </span>
                                <span className="text-slate-500">·</span>
                                <span className="text-cyan-300 font-bold truncate">
                                    {hoveredSheet?.attack || hoveredHero.class} ({hoveredSheet?.dice || '2'}d · {hoveredSheet?.toHit || '4+'} · {isEs ? 'Alc.' : 'Rng.'} {hoveredSheet?.range || '0'})
                                </span>
                                {hoveredSheet?.blueSkillName && (
                                    <>
                                        <span className="hidden xl:inline text-slate-600">|</span>
                                        <span className="hidden xl:inline text-amber-300 font-bold truncate">
                                            ◆ {hoveredSheet.blueSkillName}
                                        </span>
                                    </>
                                )}
                            </div>
                        ) : (
                            <span className="text-[9px] text-slate-400 truncate">
                                {isRouletting
                                    ? (isEs ? '⚡ CEREBRO ESCANEANDO COMBINACIONES DE ESCUADRÓN...' : '⚡ CEREBRO SCANNING SQUAD COMBINATIONS...')
                                    : (isEs
                                        ? 'Paso 02: Pasa el ratón para escanear cartas en 3D o pulsa ⓘ FICHA. Jefes de campaña bloqueados por historia.'
                                        : 'Step 02: Hover cards for 3D holo scan or click ⓘ INFO. Campaign bosses are story-locked.')}
                            </span>
                        )}
                        <span className="hidden sm:inline text-[9px] font-bold text-slate-500 uppercase tracking-widest shrink-0">
                            {isEs ? 'HOLO-DECK ACTIVO' : 'HOLO-DECK ONLINE'}
                        </span>
                    </div>

                    {/* Hero Cards Grid */}
                    <div className="flex-1 overflow-y-auto p-4 scrollbar-thin scrollbar-thumb-cyan-900">
                        {loadingDb ? (
                            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-4">
                                {Array.from({ length: 8 }).map((_, idx) => (
                                    <div key={idx} className="aspect-[3/4] rounded-sm border border-slate-800 bg-slate-900/60 animate-pulse" />
                                ))}
                            </div>
                        ) : availableHeroes.length === 0 ? (
                            <div className="flex h-48 flex-col items-center justify-center border border-dashed border-slate-800 text-center text-xs text-slate-400 p-6">
                                {isEs
                                    ? 'No hay agentes que coincidan con este filtro. Activa más cajas en el panel izquierdo o limpia la búsqueda.'
                                    : 'No agents match this filter. Enable more boxes on the left or clear the search.'}
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-4">
                                {availableHeroes.map(hero => {
                                    const isSelected = selectedHeroes.some(h => h.id === hero.id);
                                    const lockStatus = getLockStatusForHero(hero);
                                    const isBlocked = lockStatus.locked || hero.isSelectable === false;
                                    const isDisabled = isBlocked || (!isSelected && selectedHeroes.length >= 6);
                                    const hasCounterpart = getHeroTransformAvailability(hero, transformTargetAlignment, dbHeroes, ownedExpansions).allowed;
                                    const expName = hero.expansionId ? expansionNameMap.get(hero.expansionId) : null;
                                    const cardSheet = getLocalizedPlayableHeroSheetForHero(hero, language);

                                    return (
                                        <HoloHeroCard
                                            key={hero.id}
                                            hero={hero}
                                            cardSheet={cardSheet}
                                            expName={expName}
                                            isSelected={isSelected}
                                            isBlocked={isBlocked}
                                            lockStatus={lockStatus}
                                            isDisabled={isDisabled}
                                            isZombie={isZombie}
                                            hasCounterpart={hasCounterpart}
                                            isEs={isEs}
                                            onSelect={toggleHero}
                                            onPreview={setPreviewHero}
                                            onViewOfficialSheet={setViewingSheet}
                                            onHover={setHoveredHero}
                                        />
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </main>

                {/* RIGHT: ACTIVE SQUAD MANIFEST (1-6) */}
                <aside className="lg:col-span-3 border-t lg:border-t-0 lg:border-l border-slate-800/90 bg-slate-950/80 flex flex-col min-h-0 lg:h-full">
                    <div className="border-b border-slate-800 p-4 bg-slate-900/60 shrink-0 space-y-2.5">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-[9px] font-black uppercase tracking-[0.24em] text-slate-400">
                                    {isEs ? 'PASO 03 // MANIFIESTO' : 'STEP 03 // MANIFEST'}
                                </div>
                                <h3 className={`text-xs font-black uppercase tracking-widest ${textColor}`}>
                                    {isZombie ? (isEs ? 'HORDA INICIAL' : 'STARTING HORDE') : (isEs ? 'ESCUADRÓN AESIR' : 'AESIR SQUAD')}
                                </h3>
                            </div>
                            <div className={`text-xl font-black tabular-nums ${selectedHeroes.length === 6 ? 'text-emerald-300' : textColor}`}>
                                {selectedHeroes.length}<span className="text-slate-600 text-sm">/6</span>
                            </div>
                        </div>

                        {/* Class Balance Bar */}
                        <div className="grid grid-cols-4 gap-1 text-center text-[8px] font-black">
                            {(['BRAWLER', 'BLASTER', 'SCOUT', 'TACTICIAN'] as HeroClass[]).map((cls) => (
                                <div key={cls} className={`border px-1 py-1 rounded-sm ${classCounts[cls] > 0 ? CLASS_BADGE_STYLES[cls] : 'border-slate-800 bg-slate-950 text-slate-600'}`}>
                                    <div>{cls.slice(0, 4)}</div>
                                    <div className="text-[10px]">{classCounts[cls]}</div>
                                </div>
                            ))}
                        </div>

                        {/* Live Tabletop Squad Synergy Diagnostic */}
                        {selectedHeroes.length > 0 && (
                            <div className="border border-slate-800 bg-slate-950/85 px-2.5 py-2 rounded-sm space-y-1">
                                <div className="flex items-center justify-between text-[9px] font-bold tabular-nums">
                                    <span className="text-slate-300">⚔ {squadSynergy.melee}</span>
                                    <span className="text-sky-300">🎯 {squadSynergy.ranged}</span>
                                    <span className="text-red-400">♥ {squadSynergy.totalHealth}</span>
                                    <span className="text-emerald-300">💉 {squadSynergy.lazarusCount}/{selectedHeroes.length}</span>
                                </div>
                                {selectedHeroes.length >= 3 && squadSynergy.ranged === 0 && (
                                    <div className="text-[8px] font-sans text-amber-300 leading-tight">
                                        {isEs ? 'Consejo táctico: sin ataques a distancia (0-1); añade un Blaster o Scout.' : 'Tactical tip: no ranged attacks (0-1); consider adding a Blaster or Scout.'}
                                    </div>
                                )}
                            </div>
                        )}

                        {selectedHeroes.length > 0 && !hasTransformRuleAvailable && (
                            <div className="border border-amber-600/70 bg-amber-950/35 px-2.5 py-2 text-[9px] font-sans leading-snug text-amber-200 rounded-sm">
                                ⚠ {isEs
                                    ? 'Ninguno de los agentes elegidos tiene contraparte activa en tus cajas. Puedes jugar igualmente o activar más expansiones a la izquierda.'
                                    : 'None of the selected agents have an active counterpart in your boxes. You may continue or enable more boxes on the left.'}
                            </div>
                        )}
                    </div>

                    {/* 6 Quinjet Deployment Pods */}
                    <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin scrollbar-thumb-slate-700">
                        {[...Array(6)].map((_, i) => {
                            const hero = selectedHeroes[i];
                            const podSheet = hero ? getLocalizedPlayableHeroSheetForHero(hero, language) : undefined;
                            const imgStyle = hero?.imageParams ? {
                                transform: `scale(${hero.imageParams.scale}) translate(${hero.imageParams.x}%, ${hero.imageParams.y}%)`
                            } : {};

                            return (
                                <div
                                    key={hero ? `${i}-${hero.id}` : `empty-${i}`}
                                    onClick={() => hero && toggleHero(hero)}
                                    className={`relative flex h-[68px] items-center overflow-hidden rounded-sm border transition-all ${
                                        hero
                                            ? `${borderColor} pod-lock-in group cursor-pointer bg-slate-900/95 shadow-[0_0_16px_rgba(6,182,212,0.16)] hover:border-red-500`
                                            : 'border-dashed border-slate-800/90 bg-slate-950/60 justify-between px-4'
                                    }`}
                                >
                                    {hero ? (
                                        <>
                                            <div className="relative h-full w-16 shrink-0 overflow-hidden border-r border-slate-800 bg-black">
                                                <img
                                                    src={hero.imageUrl}
                                                    className="h-full w-full object-cover object-top"
                                                    alt={hero.alias}
                                                    style={imgStyle}
                                                    referrerPolicy="no-referrer"
                                                />
                                            </div>
                                            <div className="flex min-w-0 flex-1 flex-col justify-center px-2.5">
                                                <div className="truncate text-xs font-black uppercase text-white">{hero.alias}</div>
                                                <div className="mt-1 flex items-center gap-1.5 text-[8px] font-bold">
                                                    <span className={`px-1 py-0.2 border rounded-sm ${CLASS_BADGE_STYLES[hero.class]}`}>
                                                        {hero.class}
                                                    </span>
                                                    <span className="text-red-400">♥{podSheet?.life || '3'}</span>
                                                    <span className="text-emerald-300">{podSheet?.dice || '2'}d·{podSheet?.toHit || '4+'}</span>
                                                    <span className="text-violet-300">🎯{podSheet?.range || '0'}</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 pr-2">
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setPreviewHero(hero);
                                                    }}
                                                    className="h-6 w-6 flex items-center justify-center rounded-sm border border-cyan-700/70 bg-slate-950 text-[10px] font-black text-cyan-300 hover:bg-cyan-400 hover:text-slate-950 transition-colors"
                                                    title={isEs ? 'Ver ficha' : 'Inspect'}
                                                >
                                                    ⓘ
                                                </button>
                                                <span className="h-6 w-6 flex items-center justify-center text-xs font-black text-slate-500 group-hover:text-red-400 transition-colors">
                                                    ✕
                                                </span>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <span className="select-none text-[9px] font-black uppercase tracking-[0.24em] text-slate-600">
                                                POD 0{i + 1}
                                            </span>
                                            <span className="select-none text-[8px] font-bold uppercase tracking-widest text-slate-700">
                                                {isEs ? 'EN ESPERA' : 'STANDBY'}
                                            </span>
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div className="border-t border-slate-800 bg-slate-950 p-3.5 space-y-2 shrink-0">
                        {selectedHeroes.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setSelectedHeroes([])}
                                className="w-full py-1.5 border border-slate-800 text-[9px] font-bold uppercase tracking-widest text-slate-400 hover:border-red-700 hover:text-red-300 transition-colors rounded-sm"
                            >
                                {isEs ? 'VACIAR ESCUADRÓN' : 'CLEAR SQUAD'}
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => { void handleConfirm(); }}
                            disabled={selectedHeroes.length === 0}
                            className={`w-full py-3 text-xs font-black uppercase tracking-[0.2em] transition-all rounded-sm border ${selectedHeroes.length > 0 ? `${bgColor} border-white/30 shadow-[0_0_24px_rgba(6,182,212,0.3)] hover:brightness-110` : 'cursor-not-allowed border-slate-800 bg-slate-900 text-slate-600'}`}
                        >
                            {isEs ? `CONFIRMAR ESCUADRÓN (${selectedHeroes.length})` : `CONFIRM SQUAD (${selectedHeroes.length})`}
                        </button>
                    </div>
                </aside>
            </div>
        </div>
    );
};

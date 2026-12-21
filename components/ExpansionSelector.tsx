import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { GAME_EXPANSIONS } from '../data/gameContent';
import { getHeroLoreEntry } from '../data/heroLore';
import { getHeroTemplates } from '../services/heroService';
import { getLocalizedPlayableHeroSheetForHero } from '../services/playableHeroSheetService';
import { preferGithubCharacterImage, GITHUB_SHIELD_LOGO_URL, GITHUB_ZOMBIE_LOGO_URL } from '../services/characterGithubImageService';
import { isStoryLockedAlias } from '../services/storyLockService';
import { hasAnyHeroWithTransformRule, getHeroTransformAvailability } from '../services/heroVariantRuleService';
import { Language } from '../translations';
import { Hero, HeroClass, HeroTemplate } from '../types';
import { dispatchArgusAlert } from '../context/ArgusNotificationContext';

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
                if (isStoryLockedAlias(h.alias) || h.isSelectable === false) return false;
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

    const isBlockedHero = (hero: Hero) => isStoryLockedAlias(hero.alias) || hero.isSelectable === false;

    const toggleHero = (hero: Hero) => {
        if (isBlockedHero(hero)) return;

        const isSelected = selectedHeroes.some(h => h.id === hero.id);
        if (isSelected) {
            setSelectedHeroes(prev => prev.filter(h => h.id !== hero.id));
            return;
        }

        if (selectedHeroes.length >= 6) return;
        setSelectedHeroes(prev => [...prev, hero]);
    };

    const handleRandomSquad = (count: number) => {
        const selectablePool = availableHeroes.filter((hero) => !isBlockedHero(hero));
        if (selectablePool.length === 0) return;
        const shuffled = [...selectablePool].sort(() => Math.random() - 0.5);
        setSelectedHeroes(shuffled.slice(0, Math.min(count, 6)));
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
        let lazarusCount = 0;
        selectedHeroes.forEach((h) => {
            const sheet = getLocalizedPlayableHeroSheetForHero(h, language);
            const rangeStr = (sheet?.range || '0').trim();
            if (rangeStr !== '0' && rangeStr !== '') ranged += 1;
            else melee += 1;
            if (getHeroTransformAvailability(h, transformTargetAlignment, dbHeroes, ownedExpansions).allowed) {
                lazarusCount += 1;
            }
        });
        return { melee, ranged, lazarusCount };
    }, [selectedHeroes, language, transformTargetAlignment, dbHeroes, ownedExpansions]);

    const previewSheet = previewHero ? getLocalizedPlayableHeroSheetForHero(previewHero, language) : undefined;
    const previewLore = previewHero ? getHeroLoreEntry(previewHero.alias) : undefined;

    const handleConfirm = async () => {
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

        onConfirm([...selectedHeroes]);
    };

    const expansionNameMap = useMemo(
        () => new Map(GAME_EXPANSIONS.map((e) => [e.id, e.name])),
        []
    );

    return (
        <div className="fixed inset-0 z-[80] flex h-screen w-screen flex-col overflow-hidden bg-[#030712] font-mono text-slate-100">
            {/* Subtle Tactical Ambient Grid */}
            <div
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                    backgroundImage: isZombie
                        ? 'radial-gradient(circle at 18% 12%, rgba(132,204,22,0.22), transparent 45%), radial-gradient(circle at 82% 88%, rgba(101,163,13,0.16), transparent 45%)'
                        : 'radial-gradient(circle at 18% 12%, rgba(6,182,212,0.22), transparent 45%), radial-gradient(circle at 82% 88%, rgba(14,116,144,0.18), transparent 45%)'
                }}
            />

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

                    {/* Story Lock Notice */}
                    <div className="border-b border-slate-800/70 bg-slate-950/80 px-4 py-1.5 flex items-center justify-between text-[9px] text-slate-400 shrink-0">
                        <span>
                            {isEs
                                ? 'Paso 02: Selecciona entre 1 y 6 agentes. Los jefes de campaña (Fisk, Magneto, Doom, Hulk) están bloqueados por historia.'
                                : 'Step 02: Choose 1 to 6 agents. Campaign bosses (Fisk, Magneto, Doom, Hulk) are story-locked.'}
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
                                    const isBlocked = isBlockedHero(hero);
                                    const isDisabled = isBlocked || (!isSelected && selectedHeroes.length >= 6);
                                    const hasCounterpart = getHeroTransformAvailability(hero, transformTargetAlignment, dbHeroes, ownedExpansions).allowed;
                                    const expName = hero.expansionId ? expansionNameMap.get(hero.expansionId) : null;
                                    const cardSheet = getLocalizedPlayableHeroSheetForHero(hero, language);
                                    const imgStyle = hero.imageParams ? {
                                        transform: `scale(${hero.imageParams.scale}) translate(${hero.imageParams.x}%, ${hero.imageParams.y}%)`
                                    } : {};

                                    return (
                                        <div
                                            key={hero.id}
                                            onClick={() => !isDisabled && toggleHero(hero)}
                                            className={`group relative aspect-[3/4] overflow-hidden rounded-sm border-2 bg-slate-900 transition-all duration-200 ${
                                                isBlocked
                                                    ? 'cursor-not-allowed border-slate-800 opacity-40 grayscale'
                                                    : isSelected
                                                        ? `${borderColor} shadow-[0_0_25px_rgba(6,182,212,0.4)] scale-[1.01]`
                                                        : isDisabled
                                                            ? 'cursor-not-allowed border-slate-800/80 opacity-35 grayscale'
                                                            : 'cursor-pointer border-slate-800 hover:border-cyan-300/80 hover:shadow-[0_0_24px_rgba(6,182,212,0.2)] hover:-translate-y-0.5'
                                            }`}
                                        >
                                            <img
                                                src={hero.imageUrl}
                                                alt={hero.alias}
                                                className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                                                style={imgStyle}
                                                referrerPolicy="no-referrer"
                                            />

                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent pointer-events-none" />

                                            {/* Top Badges */}
                                            <div className="absolute top-2 left-2 right-2 flex items-start justify-between gap-1 z-10 pointer-events-none">
                                                <span className={`px-1.5 py-0.5 text-[8px] font-black uppercase border rounded-sm backdrop-blur-sm ${CLASS_BADGE_STYLES[hero.class] || 'border-slate-600 bg-slate-900 text-slate-200'}`}>
                                                    {hero.class}
                                                </span>
                                                <div className="flex items-center gap-1 pointer-events-auto">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setPreviewHero(hero);
                                                        }}
                                                        className="flex h-6 px-1.5 items-center justify-center rounded-sm border border-cyan-400/70 bg-slate-950/85 text-[9px] font-black text-cyan-200 hover:bg-cyan-400 hover:text-slate-950 transition-colors"
                                                        title={isEs ? 'Ver ficha completa y habilidades' : 'View full sheet & skills'}
                                                    >
                                                        ⓘ {isEs ? 'FICHA' : 'INFO'}
                                                    </button>
                                                    {hero.characterSheetUrl && (
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setViewingSheet(hero.characterSheetUrl!);
                                                            }}
                                                            className="flex h-6 w-6 items-center justify-center rounded-sm border border-amber-400/80 bg-slate-950/85 text-[10px] font-black text-amber-300 hover:bg-amber-400 hover:text-black transition-colors"
                                                            title={isEs ? 'Ver carta oficial' : 'View card'}
                                                        >
                                                            📋
                                                        </button>
                                                    )}
                                                    {isSelected && (
                                                        <span className={`flex h-6 w-6 items-center justify-center rounded-sm text-xs font-black shadow-lg ${bgColor}`}>
                                                            ✓
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Locked Lore Overlay */}
                                            {isBlocked && (
                                                <div className="absolute inset-0 flex items-center justify-center bg-slate-950/60 pointer-events-none">
                                                    <span className="border border-slate-500 bg-slate-950/95 px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-slate-300">
                                                        🔒 {isEs ? 'JEFE / LORE' : 'BOSS / LORE'}
                                                    </span>
                                                </div>
                                            )}

                                            {/* Bottom Info & Mini Stat Bars */}
                                            <div className="absolute bottom-0 inset-x-0 p-2.5 pointer-events-none space-y-1.5">
                                                <div className="flex items-end justify-between gap-1">
                                                    <div className="min-w-0">
                                                        <div className={`truncate text-xs font-black uppercase tracking-wide ${isSelected ? textColor : 'text-white'}`}>
                                                            {hero.alias}
                                                        </div>
                                                        <div className="truncate text-[9px] text-slate-400 font-sans">
                                                            {hero.name}
                                                        </div>
                                                    </div>
                                                    {hasCounterpart && !isBlocked && (
                                                        <span className="shrink-0 border border-emerald-500/60 bg-emerald-950/80 px-1 py-0.5 text-[7px] font-black uppercase text-emerald-300 rounded-sm">
                                                            {isZombie ? 'PAR' : 'LÁZARO'}
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Real Marvel Zombies Board Game Stat Strip */}
                                                <div className="grid grid-cols-3 gap-1 pt-1.5 border-t border-slate-800/80 text-center">
                                                    <div className="bg-slate-950/80 border border-red-900/50 rounded-sm py-0.5 px-1">
                                                        <span className="text-[8px] font-black text-red-400">♥ {cardSheet?.life || '3'}</span>
                                                    </div>
                                                    <div className="bg-slate-950/80 border border-emerald-900/50 rounded-sm py-0.5 px-1">
                                                        <span className="text-[8px] font-black text-emerald-300">{cardSheet?.dice || '2'}d·{cardSheet?.toHit || '4+'}</span>
                                                    </div>
                                                    <div className="bg-slate-950/80 border border-violet-900/50 rounded-sm py-0.5 px-1">
                                                        <span className="text-[8px] font-black text-violet-300">🎯 {cardSheet?.range || '0'}</span>
                                                    </div>
                                                </div>

                                                {cardSheet?.blueSkillName ? (
                                                    <div className="truncate text-[8px] font-bold uppercase tracking-wider text-cyan-300/90">
                                                        ◆ {cardSheet.blueSkillName}
                                                    </div>
                                                ) : expName ? (
                                                    <div className="truncate text-[7px] uppercase tracking-wider text-slate-500">
                                                        {expName}
                                                    </div>
                                                ) : null}
                                            </div>
                                        </div>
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
                                <div className="flex items-center justify-between text-[9px] font-bold">
                                    <span className="text-slate-300">⚔ {squadSynergy.melee} {isEs ? 'CaC' : 'Melee'}</span>
                                    <span className="text-sky-300">🎯 {squadSynergy.ranged} {isEs ? 'Dist.' : 'Ranged'}</span>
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

                    {/* 6 Squad Slots */}
                    <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin scrollbar-thumb-slate-700">
                        {[...Array(6)].map((_, i) => {
                            const hero = selectedHeroes[i];
                            const imgStyle = hero?.imageParams ? {
                                transform: `scale(${hero.imageParams.scale}) translate(${hero.imageParams.x}%, ${hero.imageParams.y}%)`
                            } : {};

                            return (
                                <div
                                    key={i}
                                    onClick={() => hero && toggleHero(hero)}
                                    className={`relative flex h-16 items-center overflow-hidden rounded-sm border transition-all ${
                                        hero
                                            ? `${borderColor} group cursor-pointer bg-slate-900/90 hover:border-red-500`
                                            : 'border-dashed border-slate-800 bg-slate-950/50 justify-center'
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
                                            <div className="flex min-w-0 flex-1 flex-col justify-center px-3">
                                                <div className="truncate text-xs font-black uppercase text-white">{hero.alias}</div>
                                                <div className="mt-0.5 flex items-center gap-1.5">
                                                    <span className={`px-1 py-0.2 text-[7px] font-black border rounded-sm ${CLASS_BADGE_STYLES[hero.class]}`}>
                                                        {hero.class}
                                                    </span>
                                                    <span className="truncate text-[9px] text-slate-400 font-sans">{hero.name}</span>
                                                </div>
                                            </div>
                                            <div className="pr-3 text-xs font-black text-slate-500 group-hover:text-red-400 transition-colors">
                                                ✕
                                            </div>
                                        </>
                                    ) : (
                                        <span className="select-none text-[10px] font-black uppercase tracking-[0.25em] text-slate-700">
                                            SLOT 0{i + 1}
                                        </span>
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

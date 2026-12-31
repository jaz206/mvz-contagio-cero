import React, { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { getHeroLoreEntry } from "../data/heroLore";
import { GAME_EXPANSIONS } from "../data/gameContent";
import { translations, Language } from "../translations";
import { Hero, Mission, HeroClass, HeroTemplate, I18nString, ZoneControlConfig, ZoneControlKey } from "../types";
import { getHeroTransformAvailability, hasAnyHeroWithTransformRule } from "../services/heroVariantRuleService";
import { preferGithubCharacterImage } from "../services/characterGithubImageService";
import { getLocalizedPlayableHeroSheetForHero, getLocalizedPlayableHeroSheetsForHero } from "../services/playableHeroSheetService";
import { getDefaultZoneControlConfig } from "../services/zoneControlService";
import { dispatchArgusAlert } from "../context/ArgusNotificationContext";
import { GeneticCureModal, GeneticCurePayload } from "./GeneticCureModal";
import { HeroFallModal, HeroFallPayload } from "./HeroFallModal";

// ... utilities ...
const resolveI18n = (text: I18nString | undefined, lang: Language): string => {
    if (!text) return '';
    if (typeof text === 'string') return text;
    return text[lang] || text['es'] || '';
};
const isSpanishLanguage = (language: Language | string) => String(language).toLowerCase().startsWith('es');
import { getHeroTemplates } from "../services/heroService";
import { RecruitModal } from "./RecruitModal";
import { ConfirmationModal } from "./ConfirmationModal";

interface BunkerInteriorProps {
    heroes: Hero[];
    missions: Mission[];
    allMissions?: Mission[];
    completedMissions?: Mission[];
    completedMissionIds?: Set<string>;
    zoneControlConfig?: ZoneControlConfig | null;
    onAssign: (heroId: string, missionId: string) => boolean;
    onUnassign: (heroId: string) => void;
    onAddHero: (hero: Hero) => void;
    onToggleObjective: (heroId: string, objectiveIndex: number) => void;
    onBack: () => void;
    language: Language;
    playerAlignment?: "ALIVE" | "ZOMBIE" | null;
    isEditorMode?: boolean;
    onTransformHero?: (heroId: string, targetAlignment: 'ALIVE' | 'ZOMBIE') => void;
    onTickerUpdate?: (message: string) => void;
    omegaCylinders?: number;
    totalVialsFound?: number;
    permanentlyZombifiedAliases?: string[];
    onMarkHeroFallen?: (heroId: string) => void;
    onSearchAllies?: () => void;
    /** Optional test-mode/admin helper to add +1 Omega Vial directly for testing the cure ritual in Local Mode. */
    onAddTestVial?: () => void;
    ownedExpansions: Set<string>;
    /** Opens the Expansion Config modal directly when a prisoner requires an inactive expansion to cure. */
    onOpenExpansions?: () => void;
    /** Locks Silver Surfer in RecruitModal until unlocked by the Cosmic Arc. */
    lockSilverSurfer?: boolean;
}

// --- UTILIDADES ---
const normalizeAlias = (alias: string) => {
    return alias.toLowerCase()
        .replace(/\(z\)/g, '')
        .replace(/\(zombie\)/g, '')
        .replace(/\(artist\)/g, '')
        .replace(/\(old man\)/g, '')
        .trim();
};

const getSafeDossierText = (value: string | undefined, fallback: string) => {
    const normalized = (value || '').trim();
    return normalized || fallback;
};

const getPreferredDossierText = (
    primary: I18nString | undefined,
    lore: I18nString | undefined,
    language: Language,
    fallback: string
) => {
    const primaryText = resolveI18n(primary, language).trim();
    const loreText = resolveI18n(lore, language).trim();

    if (primaryText.length > 80) return primaryText;
    if (loreText.length > 80) return loreText;

    return primaryText || loreText || fallback;
};

const getHeroStatusLabel = (status: Hero['status'], language: Language) => {
    const labels = {
        AVAILABLE: language === 'es' ? 'DISPONIBLE' : 'AVAILABLE',
        DEPLOYED: language === 'es' ? 'DESPLEGADO' : 'DEPLOYED',
        INJURED: language === 'es' ? 'HERIDO' : 'INJURED',
        CAPTURED: language === 'es' ? 'CAPTURADO' : 'CAPTURED'
    };

    return labels[status] || status;
};

// --- COMPONENTE: BARRA TÃCTICA ---
const TacticalBar = ({ label, completed, total, accentClass, barColorClass }: { label: string, completed: number, total: number, accentClass: string, barColorClass?: string }) => {
    const progress = total === 0 ? 0 : (completed / total) * 100;
    const remaining = Math.max(0, total - completed);
    return (
        <div className="mb-2.5 last:mb-0 group">
            <div className="flex justify-between items-baseline text-[10px] font-black mb-1 uppercase tracking-wider px-0.5">
                <span className={accentClass}>{label}</span>
                <span className="text-slate-300 font-mono tabular-nums text-[10px]">
                    {completed}/{total} <span className="text-slate-500">({Math.round(progress)}% · {remaining} rest.)</span>
                </span>
            </div>
            <div className="h-2.5 w-full bg-slate-950 border border-slate-700/80 relative overflow-hidden flex rounded-sm">
                <div
                    className={`h-full transition-all duration-700 ease-out relative ${barColorClass || 'bg-gradient-to-r from-cyan-800 to-cyan-400'}`}
                    style={{ width: `${progress}%` }}
                />
            </div>
        </div>
    );
};

// --- COMPONENTE: CARTA DE HÃ‰ROE ---
const HeroCard = ({ hero, onClick, actionIcon, onAction, actionMuted = false }: { hero: Hero, onClick: () => void, actionIcon?: string, onAction?: () => void, actionMuted?: boolean }) => {
    const statusColors = {
        AVAILABLE: 'border-emerald-500 shadow-emerald-500/20',
        DEPLOYED: 'border-yellow-500 shadow-yellow-500/20',
        INJURED: 'border-red-500 shadow-red-500/20',
        CAPTURED: 'border-red-900 shadow-red-900/20 grayscale'
    };
    const colorClass = statusColors[hero.status] || 'border-slate-600';

    // Estilo dinÃ¡mico para la imagen
    const imgStyle = hero.imageParams ? {
        transform: `scale(${hero.imageParams.scale}) translate(${hero.imageParams.x}%, ${hero.imageParams.y}%)`
    } : {};

    return (
        <div onClick={onClick} className={`group relative h-28 w-full cursor-pointer overflow-hidden border-l-4 bg-slate-900/50 transition-all duration-300 hover:bg-slate-800 hover:scale-[1.02] hover:z-10 ${colorClass} border-b border-slate-800`}>
            <div className="absolute inset-0 overflow-hidden">
                <img
                    src={hero.imageUrl}
                    alt={hero.alias}
                    className="w-full h-full object-cover object-top opacity-50 group-hover:opacity-80 transition-all duration-500"
                    style={imgStyle}
                    referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent pointer-events-none"></div>
            </div>
            <div className="absolute inset-0 p-4 flex flex-col justify-center z-10 pl-6 pointer-events-none">
                <h3 className="text-lg font-black uppercase tracking-wider truncate text-white group-hover:text-cyan-400 drop-shadow-md" style={{ fontFamily: 'Impact, sans-serif' }}>{hero.alias}</h3>
                <div className="flex items-center gap-2 mt-1">
                    <span className="text-[8px] font-bold bg-black/80 px-2 py-0.5 border border-slate-700 text-cyan-500 tracking-widest uppercase">{hero.class}</span>
                    {hero.status !== 'AVAILABLE' && (<span className={`text-[8px] font-bold px-2 py-0.5 border uppercase tracking-widest ${hero.status === 'DEPLOYED' ? 'bg-yellow-900/50 text-yellow-500 border-yellow-700' : 'bg-red-900/50 text-red-500 border-red-700'}`}>{hero.status}</span>)}
                </div>
            </div>
            {actionIcon && onAction && (
                <button
                    onClick={(e) => { e.stopPropagation(); onAction(); }}
                    className={`absolute right-2 top-2 w-8 h-8 flex items-center justify-center border text-white transition-all rounded-sm z-20 backdrop-blur-sm pointer-events-auto ${actionMuted ? 'bg-slate-900/80 border-amber-700/60 text-amber-300 hover:bg-amber-900/40' : 'bg-black/50 border-white/20 hover:bg-red-600 hover:border-red-500'}`}
                >
                    {actionIcon}
                </button>
            )}
            <div className="absolute inset-0 bg-scan opacity-0 group-hover:opacity-10 pointer-events-none transition-opacity"></div>
        </div>
    );
};

// --- COMPONENTE: MONITOR BIOMÃ‰TRICO ---
const BiometricMonitor = ({ alignment, compact = false }: { alignment: 'ALIVE' | 'ZOMBIE', compact?: boolean }) => {
    const isZombie = alignment === 'ZOMBIE';
    const color = isZombie ? '#84cc16' : '#06b6d4';

    return (
        <div className={`flex flex-col gap-${compact ? '2' : '4'} bg-black/40 ${compact ? 'p-2.5' : 'p-4'} border border-slate-800 rounded relative overflow-hidden`}>
            <div className="flex justify-between items-center mb-1">
                <span className={`text-[9px] font-bold ${isZombie ? 'text-lime-500' : 'text-cyan-500'} tracking-widest uppercase`}>
                    {isZombie ? 'CORRUPTION_LEVEL' : 'BIOMETRIC_STABILITY'}
                </span>
                <span className={`text-[10px] text-white font-mono animate-pulse ${compact ? 'hidden sm:inline' : ''}`}>
                    {isZombie ? 'STABLE_DECAY' : 'SIGNALS_OPTIMAL'}
                </span>
            </div>

            {/* ECG Pulse SVG */}
            <div className={`${compact ? 'h-10' : 'h-16'} w-full relative`}>
                <svg viewBox="0 0 100 40" className="w-full h-full opacity-60">
                    <path
                        d="M 0 20 L 20 20 L 25 10 L 30 30 L 35 20 L 50 20 L 55 5 L 60 35 L 65 20 L 80 20 L 85 10 L 90 30 L 95 20 L 100 20"
                        fill="none"
                        stroke={color}
                        strokeWidth="1.5"
                        className="animate-ecg"
                    />
                </svg>
                <div className={`absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/40`}></div>
            </div>

            {/* Diagnostic Bars */}
            <div className={`grid grid-cols-2 ${compact ? 'gap-2' : 'gap-4'}`}>
                <div className="space-y-1">
                    <div className="flex justify-between text-[8px] text-gray-500">
                        <span>{isZombie ? 'NECROSIS' : 'ANTIBODIES'}</span>
                        <span>{isZombie ? '88%' : '94%'}</span>
                    </div>
                    <div className="h-1 w-full bg-slate-900 border border-slate-800 rounded-full overflow-hidden">
                        <div className={`h-full ${isZombie ? 'bg-lime-600' : 'bg-cyan-600'} animate-pulse`} style={{ width: isZombie ? '88%' : '94%' }}></div>
                    </div>
                </div>
                <div className="space-y-1">
                    <div className="flex justify-between text-[8px] text-gray-500">
                        <span>DNA_STABILITY</span>
                        <span>{isZombie ? 'ERRATIC' : '99.9%'}</span>
                    </div>
                    <div className="h-1 w-full bg-slate-900 border border-slate-800 rounded-full overflow-hidden">
                        <div className={`h-full ${isZombie ? 'bg-yellow-600' : 'bg-emerald-600'} animate-pulse`} style={{ width: '90%' }}></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const BunkerInterior: React.FC<BunkerInteriorProps> = ({
    heroes, missions, allMissions = [], completedMissions = [], completedMissionIds = new Set(), zoneControlConfig, onAssign, onUnassign, onAddHero, onToggleObjective, onBack, language, playerAlignment, onTransformHero, onTickerUpdate, omegaCylinders = 0, totalVialsFound = omegaCylinders, permanentlyZombifiedAliases = [], onMarkHeroFallen, onSearchAllies, onAddTestVial, ownedExpansions, onOpenExpansions, lockSilverSurfer = false
}) => {
    const [selectedHeroId, setSelectedHeroId] = useState<string | null>(null);
    const [activeCureRitual, setActiveCureRitual] = useState<GeneticCurePayload | null>(null);
    const [activeFallModal, setActiveFallModal] = useState<HeroFallPayload | null>(null);
    const [heroDossierTab, setHeroDossierTab] = useState<'EXPEDIENTE' | 'HISTORIA' | 'PODERES'>('EXPEDIENTE');
    const [selectedHeroSheetIndex, setSelectedHeroSheetIndex] = useState(0);
    const [showRecruitModal, setShowRecruitModal] = useState(false);
    const [recruitModalMode, setRecruitModalMode] = useState<'RECRUIT' | 'CAPTURE'>('RECRUIT');
    const [dbTemplates, setDbTemplates] = useState<HeroTemplate[]>([]);
    const [viewingSheet, setViewingSheet] = useState<string | null>(null);
    const [canLeaveBunker, setCanLeaveBunker] = useState(false);
    const [selectedCampaignMissionId, setSelectedCampaignMissionId] = useState<string | null>(null);
    const [mobileBunkerTab, setMobileBunkerTab] = useState<'ROSTER' | 'PRISON' | 'INTEL'>('ROSTER');

    // ESTADO PARA EL MODAL DE CONFIRMACIÃ“N
    const [confirmModal, setConfirmModal] = useState<{
        isOpen: boolean;
        title: string;
        message: string;
        confirmText: string;
        type: 'CURE' | 'INFECT' | 'WARNING';
        onConfirm: () => void;
    }>({ isOpen: false, title: '', message: '', confirmText: '', type: 'WARNING', onConfirm: () => { } });

    const t = translations[language];
    const selectedHero = heroes.find(h => h.id === selectedHeroId);
    const selectedHeroLore = selectedHero ? getHeroLoreEntry(selectedHero.alias) : undefined;
    const selectedHeroAlignment: 'ALIVE' | 'ZOMBIE' = selectedHero
        ? (selectedHero.status === 'CAPTURED'
            ? (playerAlignment === 'ZOMBIE' ? 'ALIVE' : 'ZOMBIE')
            : (playerAlignment || ((selectedHero as any).alignment || 'ALIVE')))
        : (playerAlignment || 'ALIVE');
    const selectedHeroImageUrl = selectedHero
        ? preferGithubCharacterImage(
            selectedHero.alias,
            selectedHeroAlignment,
            selectedHero.imageUrl
        )
        : '';
    const selectedHeroSheets = selectedHero ? getLocalizedPlayableHeroSheetsForHero(selectedHero, language) : [];
    const selectedHeroPreferredSheet = selectedHero ? getLocalizedPlayableHeroSheetForHero(selectedHero, language) : undefined;
    const selectedHeroSheet = selectedHeroSheets[selectedHeroSheetIndex] || selectedHeroPreferredSheet || selectedHeroSheets[0];
    const heroDossierUi = {
        combatProfile: isSpanishLanguage(language) ? 'PERFIL DE COMBATE' : 'COMBAT PROFILE',
        fieldDossier: isSpanishLanguage(language) ? 'EXPEDIENTE DE CAMPO' : 'FIELD DOSSIER',
        series: isSpanishLanguage(language) ? 'Serie' : 'Series',
        class: isSpanishLanguage(language) ? 'CLASE' : 'CLASS',
        status: isSpanishLanguage(language) ? 'ESTADO' : 'STATUS',
        key: isSpanishLanguage(language) ? 'CLAVE' : 'CLEARANCE',
        evaluation: isSpanishLanguage(language) ? 'EVALUACIÓN DE S.H.I.E.L.D.' : 'S.H.I.E.L.D. EVALUATION',
        access: isSpanishLanguage(language) ? 'ACCESO' : 'ACCESS',
        tabs: {
            dossier: isSpanishLanguage(language) ? 'Expediente' : 'Dossier',
            history: isSpanishLanguage(language) ? 'Historia' : 'History',
            powers: isSpanishLanguage(language) ? 'Ficha del Juego' : 'Game Sheet'
        },
        abilityLabels: {
            blue: isSpanishLanguage(language) ? 'NIVEL AZUL · 0 PX' : 'BLUE LEVEL · 0 XP',
            yellow: isSpanishLanguage(language) ? 'NIVEL AMARILLO · 7 PX' : 'YELLOW LEVEL · 7 XP',
            orange: isSpanishLanguage(language) ? 'NIVEL NARANJA · 19 PX' : 'ORANGE LEVEL · 19 XP',
            red: isSpanishLanguage(language) ? 'NIVEL ROJO · 43 PX' : 'RED LEVEL · 43 PX'
        }
    };
    const dossierIsZombie = selectedHeroAlignment === 'ZOMBIE';
    const dossierAccentClass = dossierIsZombie ? 'text-lime-400' : 'text-cyan-400';
    const dossierBorderClass = dossierIsZombie ? 'border-lime-600' : 'border-cyan-600';
    const dossierPanelClass = dossierIsZombie ? 'border-lime-900/50 bg-lime-950/10' : 'border-cyan-900/50 bg-cyan-950/10';
    const dossierStamp = dossierIsZombie ? 'BIOHAZARD DOSSIER' : 'S.H.I.E.L.D. DOSSIER';
    const dossierHeader = dossierIsZombie ? 'ARCHIVO CONTAMINADO' : 'EXPEDIENTE OPERATIVO';
    const selectedHeroHistory = selectedHero ? getPreferredDossierText(
        selectedHero.origin,
        selectedHeroLore?.origin,
        language,
        isSpanishLanguage(language)
            ? 'Sin historial ampliado. Pendiente de revision por el Helitransporte.'
            : 'No extended history available. Pending Helicarrier review.'
    ) : '';
    const selectedHeroPowers = selectedHero ? getPreferredDossierText(
        selectedHero.bio,
        selectedHeroLore?.bio,
        language,
        isSpanishLanguage(language)
            ? 'No hay datos completos sobre habilidades activas. Expediente en revision.'
            : 'No complete data on active abilities. File under review.'
    ) : '';
    const selectedHeroAssessment = selectedHero ? getPreferredDossierText(
        selectedHero.currentStory,
        selectedHeroLore?.currentStory,
        language,
        dossierIsZombie
            ? (isSpanishLanguage(language)
                ? 'Riesgo de contaminacion extrema. Requiere vigilancia constante y protocolos de contencion reforzados.'
                : 'Extreme contamination risk. Constant surveillance and reinforced containment required.')
            : (isSpanishLanguage(language)
                ? 'Activo con valor tactico confirmado. Recomendado para operaciones de alto impacto y respuesta rapida.'
                : 'Confirmed tactical asset. Recommended for high-impact and rapid-response operations.')
    ) : '';

    const heroDossierAbilityCards = selectedHeroSheet ? [
        { key: 'blue', label: heroDossierUi.abilityLabels.blue, title: selectedHeroSheet.blueSkillName, text: selectedHeroSheet.blueSkillDescription, accent: 'text-cyan-300', border: 'border-cyan-900/60', glow: 'shadow-cyan-900/10' },
        { key: 'yellow', label: heroDossierUi.abilityLabels.yellow, title: selectedHeroSheet.yellowSkillName, text: selectedHeroSheet.yellowSkillDescription, accent: 'text-amber-300', border: 'border-amber-900/60', glow: 'shadow-amber-900/10' },
        { key: 'orange', label: heroDossierUi.abilityLabels.orange, title: selectedHeroSheet.orangeSkillName, text: selectedHeroSheet.orangeSkillDescription, accent: 'text-orange-300', border: 'border-orange-900/60', glow: 'shadow-orange-900/10' },
        { key: 'red', label: heroDossierUi.abilityLabels.red, title: selectedHeroSheet.redSkillName, text: selectedHeroSheet.redSkillDescription, accent: 'text-red-300', border: 'border-red-900/60', glow: 'shadow-red-900/10' },
    ] : [];

    const availableHeroes = heroes.filter((hero) => hero.status === 'AVAILABLE');
    const deployedHeroes = heroes.filter((hero) => hero.status === 'DEPLOYED');
    const capturedHeroes = heroes.filter((hero) => hero.status === 'CAPTURED');
    const completedCampaignMissions = useMemo(
        () => completedMissions,
        [completedMissions]
    );
    const selectedCampaignMission = useMemo(
        () => completedCampaignMissions.find((mission) => mission.id === selectedCampaignMissionId) || completedCampaignMissions[completedCampaignMissions.length - 1] || null,
        [completedCampaignMissions, selectedCampaignMissionId]
    );
    const selectedCampaignIntro = selectedCampaignMission
        ? (selectedCampaignMission.description?.join('\n\n') || (isSpanishLanguage(language) ? 'Sin introduccion disponible.' : 'No intro available.'))
        : (isSpanishLanguage(language) ? 'Aun no hay misiones completadas.' : 'No completed missions yet.');
    const selectedCampaignEnding = selectedCampaignMission
        ? (selectedCampaignMission.outcomeText || (isSpanishLanguage(language) ? 'Sin desenlace registrado.' : 'No ending recorded.'))
        : (isSpanishLanguage(language) ? 'Selecciona una mision completada para ver su desenlace.' : 'Select a completed mission to see its ending.');
    const selectedCampaignObjectives = selectedCampaignMission?.objectives || [];

    useEffect(() => {
        if (selectedHeroId) {
            setHeroDossierTab('EXPEDIENTE');
            const nextIndex = selectedHeroPreferredSheet
                ? selectedHeroSheets.findIndex((sheet) => sheet.characterName === selectedHeroPreferredSheet.characterName && sheet.set === selectedHeroPreferredSheet.set)
                : 0;
            setSelectedHeroSheetIndex(nextIndex >= 0 ? nextIndex : 0);
        }
    }, [selectedHeroId, language, selectedHeroPreferredSheet?.characterName, selectedHeroPreferredSheet?.set, selectedHeroSheets.length]);

    useEffect(() => {
        if (!completedCampaignMissions.length) {
            setSelectedCampaignMissionId(null);
            return;
        }

        if (!selectedCampaignMissionId || !completedCampaignMissions.some((mission) => mission.id === selectedCampaignMissionId)) {
            setSelectedCampaignMissionId(completedCampaignMissions[completedCampaignMissions.length - 1].id);
        }
    }, [completedCampaignMissions, selectedCampaignMissionId]);

    const existingAliases = useMemo(() => {
        const aliases = new Set<string>();
        heroes.forEach(h => {
            aliases.add(normalizeAlias(h.alias));
        });
        return aliases;
    }, [heroes]);

    const allCampaignMissions = useMemo(() => {
        const map = new Map<string, Mission>();
        const alignmentKey = playerAlignment || 'ALIVE';
        const sourceList = allMissions.length > 0 ? allMissions : [...missions, ...completedMissions];
        sourceList.forEach((mission) => {
            if (!mission?.id || mission.type === 'GALACTUS') return;
            if (mission.alignment && mission.alignment !== 'BOTH' && mission.alignment !== alignmentKey) return;
            map.set(mission.id, mission);
        });
        return Array.from(map.values());
    }, [allMissions, missions, completedMissions, playerAlignment]);

    const zoneProgressRows = useMemo(() => {
        const sourceConfig = zoneControlConfig || getDefaultZoneControlConfig(allCampaignMissions);
        const labels: Record<ZoneControlKey, string> = {
            kingpin: 'IMPERIO DE LA CARNE (FISK)',
            magneto: 'EDÉN ROTO (MAGNETO)',
            doom: 'DOOMSBERG (DR. DOOM)',
            hulk: 'TIERRAS BALDÍAS (HULK)'
        };
        const accents: Record<ZoneControlKey, string> = {
            kingpin: 'text-purple-300',
            magneto: 'text-red-400',
            doom: 'text-sky-300',
            hulk: 'text-lime-400'
        };
        const barColors: Record<ZoneControlKey, string> = {
            kingpin: 'bg-gradient-to-r from-purple-800 to-purple-400',
            magneto: 'bg-gradient-to-r from-red-800 to-red-400',
            doom: 'bg-gradient-to-r from-sky-800 to-cyan-400',
            hulk: 'bg-gradient-to-r from-lime-800 to-lime-400'
        };

        return (['kingpin', 'magneto', 'doom', 'hulk'] as const)
            .map((zone) => {
                const ids = Array.from(new Set(sourceConfig.zones[zone] || []));
                const completed = ids.filter((missionId) => completedMissionIds.has(missionId)).length;
                const total = ids.length;
                const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

                return {
                    zone,
                    label: labels[zone],
                    accentClass: accents[zone],
                    barColorClass: barColors[zone],
                    completed,
                    total,
                    percent
                };
            })
            .filter((row) => row.total > 0);
    }, [allCampaignMissions, completedMissionIds, zoneControlConfig]);

    const transformTargetAlignment = playerAlignment === 'ZOMBIE' ? 'ALIVE' : 'ZOMBIE';
    const hasTransformRuleAvailable = useMemo(
        () => hasAnyHeroWithTransformRule(heroes, transformTargetAlignment, dbTemplates, ownedExpansions),
        [dbTemplates, heroes, ownedExpansions, transformTargetAlignment]
    );

    const handleOpenRecruit = async (mode: 'RECRUIT' | 'CAPTURE' = 'RECRUIT') => {
        const templates = await getHeroTemplates();
        setDbTemplates(templates);
        setShowRecruitModal(true);
        setRecruitModalMode(mode);
    };

    useEffect(() => {
        const loadTemplates = async () => {
            try {
                const templates = await getHeroTemplates();
                setDbTemplates(templates);
            } catch (error) {
                console.error(error);
            }
        };

        loadTemplates();
    }, []);

    useEffect(() => {
        setCanLeaveBunker(false);
        const timer = setTimeout(() => setCanLeaveBunker(true), 250);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (!selectedHeroId) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setSelectedHeroId(null);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedHeroId]);

    const openConfirm = (config: typeof confirmModal) => {
        setConfirmModal(config);
    };

    const handleSearchAllies = () => {
        if (!onSearchAllies) return;
        if (omegaCylinders <= 0) {
            openConfirm({
                isOpen: true,
                title: isSpanishLanguage(language) ? 'RECURSOS INSUFICIENTES' : 'INSUFFICIENT RESOURCES',
                message: isSpanishLanguage(language)
                    ? 'NO QUEDAN VIALES DE CURA PARA ACTIVAR EL RASTREO CEREBRO.'
                    : 'NO CURE VIALS REMAIN TO ACTIVATE CEREBRO TRACKING.',
                confirmText: isSpanishLanguage(language) ? 'ENTENDIDO' : 'UNDERSTOOD',
                type: 'WARNING',
                onConfirm: () => { }
            });
            return;
        }

        openConfirm({
            isOpen: true,
            title: isSpanishLanguage(language) ? 'RASTREO CEREBRO' : 'CEREBRO TRACKING',
            message: isSpanishLanguage(language)
                ? 'SE CONSUMIRA 1 VIAL DE CURA PARA LOCALIZAR ALIADOS VIVOS EN EL MAPA.'
                : '1 CURE VIAL WILL BE CONSUMED TO LOCATE LIVING ALLIES ON THE MAP.',
            confirmText: isSpanishLanguage(language) ? 'ACTIVAR' : 'ACTIVATE',
            type: 'WARNING',
            onConfirm: () => onSearchAllies()
        });
    };

    const isHeroPermanentlyZombified = (hero: Hero) => {
        if (hero.permanentlyZombified) return true;
        const key = normalizeAlias(hero.alias)
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '')
            .trim();
        return key.length > 0 && permanentlyZombifiedAliases.includes(key);
    };

    const handleReportHeroFallen = (hero: Hero) => {
        if (!onMarkHeroFallen) return;
        const alreadyCured = (hero.cureCount || 0) >= 1;
        setActiveFallModal({
            hero,
            isSecondFall: alreadyCured,
            portraitUrl: preferGithubCharacterImage(hero.alias, playerAlignment === 'ZOMBIE' ? 'ZOMBIE' : 'ALIVE', hero.imageUrl)
        });
    };

    const handlePrisonAction = async (hero: Hero) => {
        if (!onTransformHero) return;

        const isPatientZeroHulk = normalizeAlias(hero.alias) === 'hulk';
        const requiredVials = isPatientZeroHulk ? 3 : 1;

        const targetAlignment = playerAlignment === 'ZOMBIE' ? 'ZOMBIE' : 'ALIVE';
        if (targetAlignment === 'ALIVE' && (isHeroPermanentlyZombified(hero) || (hero.cureCount || 0) >= 1)) {
            await dispatchArgusAlert({
                variant: 'CRIMSON',
                code: 'PROTOCOLO LÁZARO // 2.ª CAÍDA',
                title: isSpanishLanguage(language) ? 'Sujeto irrecuperable' : 'Unrecoverable subject',
                message: isSpanishLanguage(language)
                    ? `${hero.alias} ya fue curado 1 vez y volvió a caer. El Suero Omega no funciona una segunda vez: queda Zombi para siempre.`
                    : `${hero.alias} was already cured once and fell again. Omega Serum only works once: permanently zombified.`
            });
            return;
        }
        if (targetAlignment === 'ALIVE' && omegaCylinders < requiredVials) {
            await dispatchArgusAlert({
                variant: 'AMBER',
                code: 'NEVERA OMEGA // SIN STOCK SUFICIENTE',
                title: isSpanishLanguage(language)
                    ? (isPatientZeroHulk ? 'Se requieren 3 Viales Omega (Paciente Cero)' : 'No quedan Viales de Cura')
                    : (isPatientZeroHulk ? '3 Omega Vials required (Patient Zero)' : 'No Cure Vials available'),
                message: isSpanishLanguage(language)
                    ? (isPatientZeroHulk
                        ? `La sangre gamma de ${hero.alias} quema una dosis simple: necesitas ${requiredVials} Viales Omega disponibles en la Nevera (actualmente tienes ${omegaCylinders}).`
                        : `Necesitas al menos 1 Vial Omega disponible en la Nevera para purificar a ${hero.alias}. Completa misiones con icono VIAL para conseguir más.`)
                    : `You need at least ${requiredVials} Omega Vial(s) available in the Fridge to purify ${hero.alias} (currently: ${omegaCylinders}).`
            });
            return;
        }

        // Pre-validate expansion availability BEFORE running the genetic ritual so players get an ARGUS dialog (never native alert)
        const templatesPool = dbTemplates.length > 0 ? dbTemplates : await getHeroTemplates();
        const availability = getHeroTransformAvailability(hero, targetAlignment, templatesPool, ownedExpansions);
        if (!availability.allowed || !availability.targetTemplate) {
            const requiredExpansionName = GAME_EXPANSIONS.find((exp) => exp.id === availability.targetTemplate?.expansionId)?.name
                || availability.targetTemplate?.expansionId;
            const isMissingExpansion = availability.reason === 'MISSING_EXPANSION';
            const isStoryLocked = availability.reason === 'STORY_LOCKED';
            await dispatchArgusAlert({
                variant: isMissingExpansion ? 'AMBER' : 'CRIMSON',
                code: isMissingExpansion
                    ? 'PROTOCOLO LÁZARO // EXPANSIÓN REQUERIDA'
                    : isStoryLocked
                        ? 'PROTOCOLO LÁZARO // SUJETO DE CAMPAÑA'
                        : 'PROTOCOLO LÁZARO // SIN CONTRAPARTE',
                title: isSpanishLanguage(language)
                    ? `No puedes ${targetAlignment === 'ALIVE' ? 'curar' : 'infectar'} a ${hero.alias}`
                    : `Cannot ${targetAlignment === 'ALIVE' ? 'cure' : 'infect'} ${hero.alias}`,
                message: isMissingExpansion
                    ? (isSpanishLanguage(language)
                        ? `La carta ${targetAlignment === 'ALIVE' ? 'viva' : 'zombi'} de ${hero.alias} pertenece a una expansión desactivada en tu perfil.`
                        : `The ${targetAlignment === 'ALIVE' ? 'living' : 'zombie'} card for ${hero.alias} belongs to a disabled expansion.`)
                    : isStoryLocked
                        ? (isSpanishLanguage(language)
                            ? `${hero.alias} está bloqueado por protocolo narrativo (Jefe de la Tríada / antagonista de campaña) y no puede ser reclutado mediante cura estándar.`
                            : `${hero.alias} is locked by campaign narrative protocol and cannot be recruited via standard cure.`)
                        : (isSpanishLanguage(language)
                            ? `No existe versión ${targetAlignment === 'ALIVE' ? 'viva' : 'zombi'} compatible para ${hero.alias} en el repositorio.`
                            : `No compatible ${targetAlignment === 'ALIVE' ? 'living' : 'zombie'} variant exists for ${hero.alias}.`),
                detailLines: isMissingExpansion && requiredExpansionName
                    ? [
                        isSpanishLanguage(language) ? `Expansión requerida: ${requiredExpansionName}` : `Required expansion: ${requiredExpansionName}`,
                        isSpanishLanguage(language) ? 'Actívala en el selector de expansiones para poder iniciar la secuencia genética.' : 'Enable it in the expansion selector to start the genetic cure.'
                    ]
                    : undefined,
                confirmText: isSpanishLanguage(language) ? 'CERRAR' : 'CLOSE',
                secondaryActionLabel: isMissingExpansion && onOpenExpansions
                    ? (isSpanishLanguage(language) ? 'ABRIR EXPANSIONES' : 'OPEN EXPANSIONS')
                    : undefined,
                onSecondaryAction: onOpenExpansions
            });
            return;
        }

        // Launch the 4-phase Genetic Cure / Infection Ritual!
        const beforeAlignment = targetAlignment === 'ALIVE' ? 'ZOMBIE' : 'ALIVE';
        const beforeImg = preferGithubCharacterImage(hero.alias, beforeAlignment, hero.imageUrl);
        const afterImg = preferGithubCharacterImage(availability.targetTemplate.alias || hero.alias, targetAlignment, availability.targetTemplate.imageUrl);
        setActiveCureRitual({
            heroId: hero.id,
            heroAlias: hero.alias,
            heroName: availability.targetTemplate.defaultName || hero.name,
            mode: targetAlignment === 'ALIVE' ? 'CURE' : 'INFECT',
            beforeImageUrl: beforeImg,
            afterImageUrl: afterImg,
            vialIndex: Math.max(1, totalVialsFound - omegaCylinders + 1),
            vialCost: requiredVials
        });
    };

    return (
        <div className="w-full h-full bg-slate-950 text-cyan-400 font-mono flex flex-col overflow-hidden relative">

            {/* TOP BAR */}
            <div className="min-h-14 border-b border-cyan-900/70 bg-slate-900/95 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2 shrink-0 z-20 shadow-[0_0_20px_rgba(0,0,0,0.5)]">
                <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
                    <button onClick={() => { if (canLeaveBunker) onBack(); }} disabled={!canLeaveBunker} className={`flex items-center gap-1.5 sm:gap-2.5 text-[10px] sm:text-xs font-black border px-2.5 sm:px-3.5 py-1.5 sm:py-2 tracking-[0.14em] sm:tracking-[0.18em] transition-all rounded-sm whitespace-nowrap shrink-0 ${canLeaveBunker ? 'border-cyan-500/70 bg-cyan-950/40 hover:bg-cyan-400 hover:text-black text-cyan-200' : 'border-slate-700 text-slate-500 cursor-wait'}`}>
                        <span>←</span>
                        <span className="hidden sm:inline">{isSpanishLanguage(language) ? 'VOLVER AL MAPA' : 'BACK TO MAP'}</span>
                        <span className="sm:hidden">{isSpanishLanguage(language) ? 'MAPA' : 'MAP'}</span>
                    </button>
                    <div className="h-5 sm:h-6 w-px bg-cyan-900/70 shrink-0" />
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                        <h1 className="text-xs sm:text-base md:text-lg font-black tracking-[0.12em] sm:tracking-[0.2em] text-white uppercase whitespace-nowrap truncate">
                            {playerAlignment === 'ZOMBIE'
                                ? 'NEXO COLMENA'
                                : 'BÚNKER ARGUS · OHIO'}
                        </h1>
                        <span className={`hidden lg:inline-block px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.22em] border rounded-sm whitespace-nowrap shrink-0 ${playerAlignment === 'ZOMBIE' ? 'border-lime-600/70 bg-lime-950/40 text-lime-300' : 'border-cyan-600/70 bg-cyan-950/40 text-cyan-300'}`}>
                            {playerAlignment === 'ZOMBIE' ? 'EL HAMBRE' : 'PROYECTO LÁZARO'}
                        </span>
                    </div>
                </div>
                <div className="hidden md:flex items-center gap-3 text-[10px] font-bold tracking-widest tabular-nums shrink-0">
                    <div className="flex items-center gap-2 px-2.5 py-1 border border-slate-800 bg-slate-950/70">
                        <span className="text-slate-400">{playerAlignment === 'ZOMBIE' ? 'HORDA' : 'AESIR'}</span>
                        <span className="text-emerald-300 font-black">{availableHeroes.length + deployedHeroes.length}</span>
                    </div>
                    <div className="flex items-center gap-2 px-2.5 py-1 border border-slate-800 bg-slate-950/70">
                        <span className="text-slate-400">{playerAlignment === 'ZOMBIE' ? 'PRESAS' : 'PRISIONEROS'}</span>
                        <span className="text-fuchsia-300 font-black">{capturedHeroes.length}</span>
                    </div>
                    <div className="flex items-center gap-2 px-2.5 py-1 border border-cyan-900/70 bg-cyan-950/30">
                        <span className="text-cyan-400">{playerAlignment === 'ZOMBIE' ? 'CEPAS' : 'VIALES'}</span>
                        <span className="text-white font-black">{omegaCylinders}</span>
                        <span className="text-slate-500">({totalVialsFound}/15)</span>
                    </div>
                </div>
            </div>

            {/* MOBILE 3-TAB BAR (< lg) — Clean thumb switching between Squad, Prison/Fridge & Chronicle */}
            <div className="lg:hidden grid grid-cols-3 border-b border-cyan-900/70 bg-slate-950/95 shrink-0 font-mono text-[10px] font-black uppercase tracking-wider">
                <button
                    type="button"
                    onClick={() => setMobileBunkerTab('ROSTER')}
                    className={`py-2.5 px-2 border-b-2 transition-colors truncate ${
                        mobileBunkerTab === 'ROSTER'
                            ? 'border-cyan-400 bg-cyan-950/35 text-cyan-200'
                            : 'border-transparent text-slate-400'
                    }`}
                >
                    🦸 {playerAlignment === 'ZOMBIE' ? 'HORDA' : 'AESIR'} ({availableHeroes.length + deployedHeroes.length})
                </button>
                <button
                    type="button"
                    onClick={() => setMobileBunkerTab('PRISON')}
                    className={`py-2.5 px-2 border-b-2 transition-colors truncate ${
                        mobileBunkerTab === 'PRISON'
                            ? 'border-fuchsia-400 bg-fuchsia-950/35 text-fuchsia-200'
                            : 'border-transparent text-slate-400'
                    }`}
                >
                    🔒 {isSpanishLanguage(language) ? 'CÁRCEL' : 'PRISON'} · 🧪{omegaCylinders}
                </button>
                <button
                    type="button"
                    onClick={() => setMobileBunkerTab('INTEL')}
                    className={`py-2.5 px-2 border-b-2 transition-colors truncate ${
                        mobileBunkerTab === 'INTEL'
                            ? 'border-emerald-400 bg-emerald-950/30 text-emerald-200'
                            : 'border-transparent text-slate-400'
                    }`}
                >
                    📖 {isSpanishLanguage(language) ? 'BITÁCORA' : 'LOG'} ({completedCampaignMissions.length})
                </button>
            </div>

            {/* MAIN GRID (Desktop 3-col untouched; Mobile shows active tab cleanly at full height) */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden min-h-0 min-w-0">

                {/* LEFT COLUMN: ROSTER */}
                <div id="guide-bunker-roster" className={`${mobileBunkerTab === 'ROSTER' ? 'flex' : 'hidden lg:flex'} lg:col-span-3 lg:border-r border-cyan-900/60 bg-slate-900/25 flex-col min-w-0 h-full overflow-hidden relative`}>
                    <div className="shrink-0 border-b border-cyan-900/60 bg-slate-900/80 px-4 py-3.5">
                        <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                                <div className="text-[10px] font-black uppercase tracking-[0.22em] text-cyan-400 truncate">
                                    {playerAlignment === 'ZOMBIE' ? 'HORDA ACTIVA' : 'ESCUADRÓN AESIR'}
                                </div>
                                <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                                    {isSpanishLanguage(language) ? 'Clic en un héroe para abrir ficha' : 'Click a hero to open dossier'}
                                </div>
                            </div>
                            <button
                                onClick={() => handleOpenRecruit('RECRUIT')}
                                className="shrink-0 border border-cyan-500/80 bg-cyan-950/40 px-2.5 py-1.5 text-[9px] font-black uppercase tracking-wider text-cyan-200 transition-all hover:bg-cyan-400 hover:text-black rounded-sm"
                            >
                                + {isSpanishLanguage(language) ? 'AÑADIR' : 'ADD'}
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-cyan-900 pb-8 relative">
                        <div className="px-3 py-3 space-y-2.5">
                            <div className="text-[9px] font-black uppercase tracking-[0.22em] text-emerald-400 border-b border-slate-800 pb-1">
                                ACTIVOS ({availableHeroes.length})
                            </div>
                            {availableHeroes.map((hero) => (
                                <RosterHeroCard
                                    key={hero.id}
                                    hero={hero}
                                    language={language}
                                    playerAlignment={playerAlignment || 'ALIVE'}
                                    onClick={() => setSelectedHeroId(hero.id)}
                                />
                            ))}

                            {deployedHeroes.length > 0 && (
                                <div className="pt-2">
                                    <div className="text-[9px] font-black uppercase tracking-[0.22em] text-amber-400 border-b border-slate-800 pb-1 mb-2.5">
                                        DESPLEGADOS ({deployedHeroes.length})
                                    </div>
                                    <div className="space-y-2.5">
                                        {deployedHeroes.map((hero) => (
                                            <RosterHeroCard
                                                key={hero.id}
                                                hero={hero}
                                                language={language}
                                                playerAlignment={playerAlignment || 'ALIVE'}
                                                onClick={() => setSelectedHeroId(hero.id)}
                                                actionIcon="×"
                                                onAction={() => onUnassign(hero.id)}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* CENTER COLUMN: INTEL & CAMPAIGN LOG */}
                <div id="guide-bunker-intel" className={`${mobileBunkerTab === 'INTEL' ? 'flex' : 'hidden lg:flex'} lg:col-span-6 flex-col bg-slate-950 relative h-full overflow-y-auto lg:overflow-hidden min-h-0 min-w-0`}>
                    {/* THREAT MONITOR */}
                    <div className="border-b border-cyan-900/60 px-5 py-3.5 shrink-0 bg-slate-900/35">
                        <div className="flex items-center justify-between gap-3 mb-2.5">
                            <h3 className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.25em]">
                                {isSpanishLanguage(language) ? 'AVANCE SOBRE LA TRÍADA' : 'TRIAD TERRITORY PROGRESS'}
                            </h3>
                            <span className="text-[9px] text-slate-400 uppercase tracking-widest">
                                {isSpanishLanguage(language) ? 'Misiones principales' : 'Primary missions'}
                            </span>
                        </div>
                        <div className="space-y-2">
                            {zoneProgressRows.map((row) => (
                                <TacticalBar
                                    key={row.zone}
                                    label={row.label}
                                    completed={row.completed}
                                    total={row.total}
                                    accentClass={row.accentClass}
                                    barColorClass={row.barColorClass}
                                />
                            ))}
                        </div>
                    </div>

                    {/* CAMPAIGN LOG */}
                    <div className="p-4 md:p-5 relative flex-1 flex flex-col min-h-0 overflow-hidden">
                        <div className="flex items-center justify-between gap-4 mb-3 shrink-0">
                            <div>
                                <h3 className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.25em] flex items-center gap-2">
                                    <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
                                    BITÁCORA DE OPERACIONES
                                </h3>
                                <p className="mt-0.5 text-[10px] text-slate-400">
                                    {isSpanishLanguage(language) ? 'Crónica narrativa de misiones completadas' : 'Narrative chronicle of completed missions'}
                                </p>
                            </div>
                            <div className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-300 border border-emerald-800/60 bg-emerald-950/30 px-2.5 py-1 rounded-sm shrink-0">
                                {completedCampaignMissions.length} {isSpanishLanguage(language) ? 'ARCHIVADAS' : 'ARCHIVED'}
                            </div>
                        </div>

                        {completedCampaignMissions.length > 0 ? (
                            <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[minmax(190px,0.38fr)_minmax(0,0.62fr)] gap-3.5 overflow-y-auto md:overflow-hidden">
                                <div className="min-h-0 overflow-y-auto space-y-2 pr-1.5 scrollbar-thin scrollbar-thumb-emerald-900">
                                    {completedCampaignMissions.map((mission) => {
                                        const isSelected = selectedCampaignMission?.id === mission.id;
                                        return (
                                            <button
                                                key={mission.id}
                                                type="button"
                                                onClick={() => setSelectedCampaignMissionId(mission.id)}
                                                className={`w-full text-left border-l-4 p-3 transition-all rounded-r-sm ${isSelected
                                                    ? 'border-emerald-400 bg-emerald-950/35 border-y border-r border-emerald-700/50'
                                                    : 'border-emerald-900/60 bg-slate-900/60 hover:bg-emerald-950/20 hover:border-emerald-500'
                                                    }`}
                                            >
                                                <div className="text-[11px] font-black uppercase tracking-wide text-white leading-snug">
                                                    {mission.title}
                                                </div>
                                                <div className="mt-1 text-[9px] font-mono text-slate-400">
                                                    {mission.location.state} · {mission.threatLevel}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="min-h-0 border border-slate-800 bg-slate-900/40 p-4 flex flex-col overflow-hidden rounded-sm">
                                    <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-2.5 shrink-0">
                                        <div className="min-w-0">
                                            <div className="text-[9px] font-black uppercase tracking-[0.22em] text-emerald-400">
                                                CRÓNICA DE CAMPAÑA
                                            </div>
                                            <div className="mt-0.5 text-sm md:text-base font-black uppercase tracking-wide text-white leading-snug">
                                                {selectedCampaignMission?.title || (isSpanishLanguage(language) ? 'Sin entrada seleccionada' : 'No entry selected')}
                                            </div>
                                        </div>
                                        {selectedCampaignMission && (
                                            <div className="text-right shrink-0">
                                                <div className="text-[9px] font-bold uppercase text-slate-400">
                                                    {selectedCampaignMission.location.state}
                                                </div>
                                                <div className="text-[9px] font-black uppercase text-cyan-400">
                                                    {selectedCampaignMission.threatLevel}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-3 min-h-0 flex-1 overflow-y-auto pr-1.5 space-y-4 font-sans scrollbar-thin scrollbar-thumb-cyan-900">
                                        <div className="border-l-2 border-cyan-500 pl-3.5">
                                            <div className="text-[9px] font-mono font-black uppercase tracking-[0.25em] text-cyan-400 mb-1.5">
                                                {isSpanishLanguage(language) ? 'INTRODUCCIÓN' : 'INTRODUCTION'}
                                            </div>
                                            <div className="text-xs leading-relaxed text-slate-200 whitespace-pre-line">
                                                {selectedCampaignIntro}
                                            </div>
                                        </div>

                                        <div className="border-l-2 border-emerald-500 pl-3.5">
                                            <div className="text-[9px] font-mono font-black uppercase tracking-[0.25em] text-emerald-400 mb-1.5">
                                                {isSpanishLanguage(language) ? 'DESENLACE' : 'OUTCOME'}
                                            </div>
                                            <div className="text-xs leading-relaxed text-slate-100 whitespace-pre-line">
                                                {selectedCampaignEnding}
                                            </div>
                                        </div>

                                        {selectedCampaignObjectives.length > 0 && (
                                            <div className="border border-slate-800 bg-slate-950/60 p-3 rounded-sm">
                                                <div className="text-[9px] font-mono font-black uppercase tracking-[0.22em] text-cyan-400 mb-2">
                                                    OBJETIVOS COMPLETADOS
                                                </div>
                                                <div className="grid gap-2 sm:grid-cols-2">
                                                    {selectedCampaignObjectives.map((objective, index) => (
                                                        <div key={`${selectedCampaignMission?.id || 'objective'}-${index}`} className="border border-slate-800/80 bg-slate-900/60 p-2.5 rounded-sm">
                                                            <div className="text-[10px] font-black uppercase text-emerald-300">
                                                                {objective.title}
                                                            </div>
                                                            <div className="mt-1 text-[11px] leading-snug text-slate-300">
                                                                {objective.desc}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex h-full items-center justify-center border border-dashed border-slate-800 bg-slate-900/20 text-center p-6 rounded-sm">
                                <div>
                                    <div className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
                                        {isSpanishLanguage(language) ? 'AÚN NO HAY ENTRADAS' : 'NO ENTRIES YET'}
                                    </div>
                                    <div className="mt-2 text-xs text-slate-400 max-w-md font-sans">
                                        {isSpanishLanguage(language)
                                            ? 'Cuando completes misiones, aquí aparecerán sus crónicas completas y consecuencias narrativas.'
                                            : 'Once missions are completed, their full chronicles and narrative consequences will appear here.'}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* RIGHT COLUMN: PRISON & OMEGA FRIDGE */}
                <div id="guide-bunker-right" className={`${mobileBunkerTab === 'PRISON' ? 'flex' : 'hidden lg:flex'} lg:col-span-3 lg:border-l border-cyan-900/60 bg-slate-900/25 flex-col h-full min-h-0 min-w-0 overflow-y-auto lg:overflow-hidden pb-6 lg:pb-0`}>
                    <div className="p-4 border-b border-cyan-900/60 shrink-0 lg:shrink lg:flex-1 lg:min-h-0 flex flex-col bg-slate-950/35">
                        <div className="flex items-center justify-between gap-2 shrink-0">
                            <div className="min-w-0">
                                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-fuchsia-400 truncate">
                                    {playerAlignment === 'ZOMBIE' ? 'ALA DE CONTENCIÓN' : 'CÁRCEL DE SEGURIDAD'}
                                </div>
                                <div className="text-[10px] text-slate-400 mt-0.5">
                                    {capturedHeroes.length} {isSpanishLanguage(language) ? 'capturados' : 'captured'}
                                </div>
                            </div>
                            <button
                                onClick={() => handleOpenRecruit('CAPTURE')}
                                className="shrink-0 border border-fuchsia-500/80 bg-fuchsia-950/40 px-2.5 py-1.5 text-[9px] font-black uppercase tracking-wider text-fuchsia-200 transition-all hover:bg-fuchsia-400 hover:text-black rounded-sm"
                            >
                                + {isSpanishLanguage(language) ? 'CAPTURA' : 'CAPTURE'}
                            </button>
                        </div>

                        <div className="mt-3 lg:min-h-0 lg:flex-1 lg:overflow-y-auto pr-1 space-y-2.5 scrollbar-thin scrollbar-thumb-fuchsia-900">
                            {capturedHeroes.length > 0 ? (
                                capturedHeroes.map((hero) => {
                                    const isAlivePlayer = playerAlignment === 'ALIVE';
                                    const targetAlignment = isAlivePlayer ? 'ALIVE' : 'ZOMBIE';
                                    const isPatientZeroHulk = normalizeAlias(hero.alias) === 'hulk';
                                    const requiredVials = isPatientZeroHulk ? 3 : 1;
                                    const unrecoverable = isAlivePlayer && (isHeroPermanentlyZombified(hero) || (hero.cureCount || 0) >= 1);
                                    const availability = dbTemplates.length > 0
                                        ? getHeroTransformAvailability(hero, targetAlignment, dbTemplates, ownedExpansions)
                                        : null;
                                    const missingExpName = availability && !availability.allowed && availability.reason === 'MISSING_EXPANSION'
                                        ? (GAME_EXPANSIONS.find((exp) => exp.id === availability.targetTemplate?.expansionId)?.name || 'Expansión')
                                        : null;
                                    const actionLabel = unrecoverable
                                        ? (isSpanishLanguage(language) ? 'IRRECUPERABLE (2.ª CAÍDA)' : 'UNRECOVERABLE (2ND FALL)')
                                        : missingExpName
                                            ? (isSpanishLanguage(language) ? `REQUIERE: ${missingExpName}` : `NEEDS: ${missingExpName}`)
                                            : isAlivePlayer
                                                ? (isPatientZeroHulk
                                                    ? (isSpanishLanguage(language) ? 'INYECTAR 3 VIALES (PACIENTE CERO)' : 'INJECT 3 VIALS (PATIENT ZERO)')
                                                    : (isSpanishLanguage(language) ? 'INYECTAR VIAL DE CURA' : 'INJECT CURE VIAL'))
                                                : (isSpanishLanguage(language) ? 'INFECTAR SUJETO' : 'INFECT SUBJECT');
                                    return (
                                        <RosterHeroCard
                                            key={hero.id}
                                            hero={hero}
                                            language={language}
                                            playerAlignment={playerAlignment === 'ZOMBIE' ? 'ZOMBIE' : 'ALIVE'}
                                            onClick={() => setSelectedHeroId(hero.id)}
                                            actionIcon={unrecoverable ? '☠' : (missingExpName ? '🔒' : (isAlivePlayer ? '💉' : '☣'))}
                                            actionLabel={actionLabel}
                                            actionMuted={unrecoverable || Boolean(missingExpName) || (isAlivePlayer && omegaCylinders < requiredVials)}
                                            onAction={() => { void handlePrisonAction(hero); }}
                                        />
                                    );
                                })
                            ) : (
                                <div className="border border-dashed border-slate-800 bg-slate-950/40 p-4 text-center rounded-sm">
                                    <div className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-400">
                                        {isSpanishLanguage(language) ? 'CELDAS VACÍAS' : 'EMPTY CELLS'}
                                    </div>
                                    <div className="mt-1.5 text-[11px] text-slate-400 font-sans leading-relaxed">
                                        {isSpanishLanguage(language)
                                            ? 'Ingresa aquí a los Héroes Zombis capturados en mesa para purificarlos con un Vial Omega.'
                                            : 'Register Zombie Heroes captured at the table here to cure them with an Omega Vial.'}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="p-4 bg-slate-900/60 shrink-0">
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.22em] truncate">
                                {playerAlignment === 'ZOMBIE' ? 'RESERVA DE BIOMASA' : 'NEVERA OMEGA'}
                            </h3>
                            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
                                {totalVialsFound}/15 {isSpanishLanguage(language) ? 'HALLADOS' : 'FOUND'}
                            </span>
                        </div>

                        <div className="mt-3 rounded-sm border border-cyan-900/50 bg-slate-950/75 p-3">
                            {/* 5x3 Cryogenic Tray Grid (never compresses on 1280px displays) */}
                            <div className="grid grid-cols-5 gap-1.5">
                                {[...Array(15)].map((_, i) => {
                                    const isAvailable = i < omegaCylinders;
                                    const isSpent = !isAvailable && i < totalVialsFound;
                                    return (
                                        <div
                                            key={i}
                                            title={isAvailable ? `Vial #${i + 1}: Disponible en Nevera` : isSpent ? `Vial #${i + 1}: Gastado en campaña` : `Vial #${i + 1}: Aún sin encontrar`}
                                            className={`h-6 rounded-[2px] border flex items-center justify-center text-[8px] font-black tabular-nums transition-all ${
                                                isAvailable
                                                    ? 'border-cyan-300 bg-cyan-400/90 text-slate-950 shadow-[0_0_8px_rgba(34,211,238,0.65)]'
                                                    : isSpent
                                                        ? 'border-violet-600/80 bg-violet-950/80 text-violet-300'
                                                        : 'border-slate-800 bg-slate-900/60 text-slate-600'
                                            }`}
                                        >
                                            {(i + 1).toString().padStart(2, '0')}
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="mt-3 flex items-end justify-between gap-2">
                                <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-[8px] uppercase text-slate-400">
                                    <span className="flex items-center gap-1"><span className="w-2 h-2 bg-cyan-400 inline-block" /> Disp.</span>
                                    <span className="flex items-center gap-1"><span className="w-2 h-2 bg-violet-700 inline-block" /> Usado</span>
                                    <span className="flex items-center gap-1"><span className="w-2 h-2 bg-slate-700 inline-block" /> Rest.</span>
                                </div>
                                <div className="text-right leading-none shrink-0">
                                    <span className="text-2xl font-black text-white tabular-nums">{omegaCylinders}</span>
                                    <span className="block text-[8px] text-cyan-400 uppercase mt-0.5">
                                        {isSpanishLanguage(language) ? 'DISPONIBLES' : 'AVAILABLE'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-3 rounded-sm border border-cyan-900/50 bg-slate-950/60 px-3 py-2 text-[9.5px] font-sans leading-snug text-slate-400">
                            {isSpanishLanguage(language)
                                ? 'Los 15 Viales Omega se reservan exclusivamente para purificar Héroes Zombis capturados (1 Vial estándar · 3 Viales para Hulk).'
                                : 'All 15 Omega Vials are reserved exclusively to cure captured Zombie Heroes (1 standard Vial · 3 Vials for Hulk).'}
                        </div>
                        {onAddTestVial && omegaCylinders < 15 && (
                            <button
                                type="button"
                                onClick={onAddTestVial}
                                className="mt-2 w-full border border-purple-700/70 bg-purple-950/30 hover:bg-purple-900/50 px-3 py-1.5 text-[9px] font-mono font-black uppercase tracking-widest text-purple-200 transition-colors rounded-sm"
                            >
                                +1 {isSpanishLanguage(language) ? 'VIAL (TEST LOCAL)' : 'VIAL (LOCAL TEST)'}
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* MODALES Y OVERLAYS */}

            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                onConfirm={confirmModal.onConfirm}
                title={confirmModal.title}
                message={confirmModal.message}
                confirmText={confirmModal.confirmText}
                type={confirmModal.type}
            />

            {showRecruitModal && (
                <RecruitModal
                    isOpen={showRecruitModal}
                    onClose={() => setShowRecruitModal(false)}
                    onRecruit={onAddHero}
                    templates={dbTemplates}
                    existingAliases={existingAliases}
                    language={language}
                    playerAlignment={playerAlignment || 'ALIVE'}
                    initialMode={recruitModalMode}
                    ownedExpansions={ownedExpansions}
                    completedMissionIds={completedMissionIds}
                    lockSilverSurfer={lockSilverSurfer}
                />
            )}

            <GeneticCureModal
                payload={activeCureRitual}
                language={language}
                onComplete={(completedPayload) => {
                    setActiveCureRitual(null);
                    if (onTransformHero) {
                        onTransformHero(completedPayload.heroId, completedPayload.mode === 'CURE' ? 'ALIVE' : 'ZOMBIE');
                    }
                }}
            />

            <HeroFallModal
                payload={activeFallModal}
                language={language}
                onCancel={() => setActiveFallModal(null)}
                onConfirm={(heroId) => {
                    setActiveFallModal(null);
                    setSelectedHeroId(null);
                    if (onMarkHeroFallen) onMarkHeroFallen(heroId);
                }}
            />

            {/* --- VISOR DE FICHA DE JUEGO (NUEVO) --- */}
            {viewingSheet && (
                <div className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in" onClick={() => setViewingSheet(null)}>
                    <div className="relative flex flex-col items-center justify-center w-full h-full">
                        {/* IMAGEN AJUSTADA PARA TAMAÃ‘O UNIFORME */}
                        <img
                            src={viewingSheet}
                            alt="Tactical Sheet"
                            className="h-[85vh] w-auto max-w-[95vw] object-contain border-4 border-yellow-500 shadow-[0_0_50px_rgba(234,179,8,0.5)] rounded-xl bg-black"
                            onClick={(e) => e.stopPropagation()}
                            referrerPolicy="no-referrer"
                        />

                        {/* BotÃ³n cerrar */}
                        <button
                            onClick={() => setViewingSheet(null)}
                            className="mt-4 px-8 py-2 bg-red-900/80 text-white font-bold tracking-widest border border-red-600 hover:bg-red-800 uppercase text-xs shadow-lg rounded"
                        >
                            CERRAR
                        </button>
                    </div>
                </div>
            )}

            {selectedHero && createPortal(
                <div
                    className="fixed inset-0 z-[999] flex items-center justify-center p-4 md:p-6"
                    style={{ backgroundColor: 'rgba(2, 6, 23, 0.96)', backdropFilter: 'blur(10px)' }}
                    onClick={() => setSelectedHeroId(null)}
                    role="dialog"
                    aria-modal="true"
                    aria-label={selectedHero.alias}
                >
                    <div
                        className={`border-2 ${playerAlignment === 'ZOMBIE' ? 'border-lime-500/80 shadow-lime-900/30' : 'border-cyan-500/80 shadow-cyan-900/30'} w-full max-w-6xl max-h-[92dvh] shadow-[0_0_80px_rgba(0,0,0,0.9)] flex flex-col md:flex-row overflow-y-auto md:overflow-hidden overscroll-contain relative rounded-sm`}
                        style={{ backgroundColor: '#0b1220' }}
                        onClick={e => e.stopPropagation()}
                    >

                        {/* Mobile sticky close button so user can always exit dossier cleanly */}
                        <button
                            type="button"
                            onClick={() => setSelectedHeroId(null)}
                            className="md:hidden fixed top-5 right-5 z-[1010] px-3 py-1.5 border border-red-500/80 bg-slate-950/95 text-red-300 text-xs font-mono font-black uppercase tracking-widest shadow-xl rounded-sm"
                        >
                            ✕ {isSpanishLanguage(language) ? 'CERRAR' : 'CLOSE'}
                        </button>

                        {/* LEFT: PORTRAIT & SCANNER */}
                        <div className="w-full md:w-[32%] h-44 sm:h-52 md:h-auto relative border-b md:border-b-0 md:border-r border-slate-800 shrink-0 overflow-hidden bg-slate-950">
                            <img src={selectedHeroImageUrl} className="w-full h-full object-cover object-top filter contrast-105 brightness-95" referrerPolicy="no-referrer" alt={selectedHero.alias} />

                            {/* SCANNING BEAM */}
                            <div className={`absolute left-0 right-0 h-0.5 ${playerAlignment === 'ZOMBIE' ? 'bg-lime-500 shadow-[0_0_15px_#84cc16]' : 'bg-cyan-400 shadow-[0_0_15px_#06b6d4]'} z-10 animate-scanning-beam`} />

                            {/* BIO DATA OVERLAY */}
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
                            <div className="absolute left-4 right-4 bottom-[96px] z-20 hidden sm:block">
                                <BiometricMonitor alignment={selectedHeroAlignment} compact />
                            </div>
                            <div className="absolute bottom-0 left-0 right-0 p-5 pt-12 z-20">
                                <div className={`text-[9px] font-bold ${dossierIsZombie ? 'text-lime-400' : 'text-cyan-400'} tracking-[0.35em] mb-1`}>
                                    {dossierIsZombie ? 'ARCHIVO CONTAMINADO' : 'EXPEDIENTE OPERATIVO'}
                                </div>
                                <h2 className="text-3xl md:text-4xl font-black text-white uppercase italic tracking-tight leading-none mb-1 drop-shadow-lg" style={{ fontFamily: 'Impact, sans-serif' }}>
                                    {selectedHero.alias}
                                </h2>
                                <p className="text-slate-300 font-mono text-xs tracking-widest uppercase">{selectedHero.name}</p>
                            </div>
                        </div>

                        {/* RIGHT: BIOMETRICS & REPORT */}
                        <div className="flex-1 p-4 sm:p-5 md:p-6 relative md:overflow-y-auto flex flex-col md:min-h-0 scrollbar-thin scrollbar-thumb-cyan-900" style={{ backgroundColor: '#090f1d' }}>
                            <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-3 mb-3.5 shrink-0">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <span className="text-[10px] font-black uppercase tracking-[0.26em] text-cyan-400">{heroDossierUi.combatProfile}</span>
                                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-300 border border-slate-700 px-2 py-0.5 bg-slate-950">
                                        {selectedHeroSheet?.set || heroDossierUi.series}
                                    </span>
                                    <span className="text-[9px] font-mono text-slate-500">
                                        REF: {selectedHero.id.substring(0, 8).toUpperCase()}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setSelectedHeroId(null)}
                                    className="px-3 py-1 border border-red-800/70 bg-red-950/30 text-red-300 hover:bg-red-900/60 text-xs font-mono font-black uppercase tracking-widest transition-colors shrink-0"
                                >
                                    ESC ×
                                </button>
                            </div>

                            <div className="flex flex-col gap-3.5">

                                {selectedHeroSheets.length > 1 && (
                                    <div className="flex flex-wrap gap-2">
                                        {selectedHeroSheets.map((sheet, index) => (
                                            <button
                                                key={`${sheet.characterName}-${sheet.set}-${index}`}
                                                type="button"
                                                onClick={() => setSelectedHeroSheetIndex(index)}
                                                className={`border px-3 py-1.5 text-[8px] font-black uppercase tracking-[0.22em] transition-colors ${selectedHeroSheetIndex === index
                                                    ? 'border-cyan-500 bg-cyan-950/50 text-cyan-200'
                                                    : 'border-slate-800 bg-black/30 text-slate-400 hover:text-white'}`}
                                            >
                                                {sheet.set}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-2 sm:grid-cols-7">
                                    <div className="border border-red-900/70 bg-slate-950 p-2 min-w-0">
                                        <div className="text-[8px] text-red-400 font-bold uppercase tracking-[0.2em]">{isSpanishLanguage(language) ? 'VIDA' : 'LIFE'}</div>
                                        <div className="text-2xl font-black text-white leading-tight mt-0.5 tabular-nums">{selectedHeroSheet?.life || '3'}</div>
                                    </div>
                                    <div className="border border-cyan-900/70 bg-slate-950 p-2 min-w-0 sm:col-span-2">
                                        <div className="text-[8px] text-cyan-400 font-bold uppercase tracking-[0.2em]">{isSpanishLanguage(language) ? 'ATAQUE' : 'ATTACK'}</div>
                                        <div className="text-xs font-black text-white uppercase leading-tight mt-1 break-words" title={selectedHeroSheet?.attack || selectedHero.class}>{selectedHeroSheet?.attack || selectedHero.class}</div>
                                        <div className="text-[8px] uppercase text-slate-400 leading-none mt-1">{selectedHeroSheet?.type || selectedHero.class}</div>
                                    </div>
                                    <div className="border border-emerald-900/70 bg-slate-950 p-2 min-w-0">
                                        <div className="text-[8px] text-emerald-400 font-bold uppercase tracking-[0.2em]">{isSpanishLanguage(language) ? 'DADOS' : 'DICE'}</div>
                                        <div className="text-2xl font-black text-white leading-tight mt-0.5 tabular-nums">{selectedHeroSheet?.dice || 'N/D'}</div>
                                    </div>
                                    <div className="border border-blue-900/70 bg-slate-950 p-2 min-w-0">
                                        <div className="text-[8px] text-blue-400 font-bold uppercase tracking-[0.2em]">{isSpanishLanguage(language) ? 'PRECISIÓN' : 'TO HIT'}</div>
                                        <div className="text-2xl font-black text-white leading-tight mt-0.5 tabular-nums">{selectedHeroSheet?.toHit || 'N/D'}</div>
                                    </div>
                                    <div className="border border-violet-900/70 bg-slate-950 p-2 min-w-0">
                                        <div className="text-[8px] text-violet-400 font-bold uppercase tracking-[0.2em]">{isSpanishLanguage(language) ? 'ALCANCE' : 'RANGE'}</div>
                                        <div className="text-2xl font-black text-white leading-tight mt-0.5 tabular-nums">{selectedHeroSheet?.range || '0'}</div>
                                    </div>
                                    <div className="border border-amber-900/70 bg-slate-950 p-2 min-w-0">
                                        <div className="text-[8px] text-amber-400 font-bold uppercase tracking-[0.2em]">{isSpanishLanguage(language) ? 'RESIST.' : 'TOUGH.'}</div>
                                        <div className="text-2xl font-black text-amber-300 leading-tight mt-0.5 tabular-nums">{selectedHeroSheet?.toughness || '3'}</div>
                                    </div>
                                </div>

                                <div className="rounded-sm border border-slate-800 bg-slate-950/70 p-3">
                                    <div className="grid grid-cols-3 gap-2">
                                        <div className="border border-slate-800 bg-slate-900/70 p-2">
                                            <div className="text-[7px] font-bold uppercase text-slate-400">{heroDossierUi.class}</div>
                                            <div className="mt-0.5 text-xs font-black uppercase text-cyan-300">{selectedHero.class}</div>
                                        </div>
                                        <div className="border border-slate-800 bg-slate-900/70 p-2">
                                            <div className="text-[7px] font-bold uppercase text-slate-400">{heroDossierUi.status}</div>
                                            <div className="mt-0.5 text-xs font-black uppercase text-white">{getHeroStatusLabel(selectedHero.status, language)}</div>
                                        </div>
                                        <div className="border border-slate-800 bg-slate-900/70 p-2">
                                            <div className="text-[7px] font-bold uppercase text-slate-400">{heroDossierUi.key}</div>
                                            <div className="mt-0.5 text-xs font-black uppercase text-amber-300">{dossierIsZombie ? 'BIOHAZARD' : 'OMEGA'}</div>
                                        </div>
                                    </div>

                                    <div className="mt-2.5 border-l-2 border-cyan-600/70 pl-3">
                                        <div className={`mb-0.5 text-[8px] font-bold uppercase tracking-[0.22em] ${dossierAccentClass}`}>{heroDossierUi.evaluation}</div>
                                        <div className="text-[11px] leading-relaxed text-slate-200 font-sans">{selectedHeroAssessment}</div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-2">
                                    <button type="button" onClick={() => setHeroDossierTab('EXPEDIENTE')} className={`border px-3 py-2 text-[9px] font-black uppercase tracking-[0.22em] transition-colors ${heroDossierTab === 'EXPEDIENTE' ? 'border-cyan-400 bg-cyan-950/60 text-cyan-200' : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-white'}`}>{heroDossierUi.tabs.dossier}</button>
                                    <button type="button" onClick={() => setHeroDossierTab('HISTORIA')} className={`border px-3 py-2 text-[9px] font-black uppercase tracking-[0.22em] transition-colors ${heroDossierTab === 'HISTORIA' ? 'border-cyan-400 bg-cyan-950/60 text-cyan-200' : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-white'}`}>{heroDossierUi.tabs.history}</button>
                                    <button type="button" onClick={() => setHeroDossierTab('PODERES')} className={`border px-3 py-2 text-[9px] font-black uppercase tracking-[0.22em] transition-colors ${heroDossierTab === 'PODERES' ? 'border-cyan-400 bg-cyan-950/60 text-cyan-200' : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-white'}`}>{heroDossierUi.tabs.powers}</button>
                                </div>

                                <div className="border border-slate-800 bg-slate-950/80 p-3.5 rounded-sm">
                                    {heroDossierTab === 'EXPEDIENTE' && (
                                        <div className="space-y-3.5 text-xs leading-relaxed text-slate-200 font-sans">
                                            {/* Tactical Attributes FUE / AGI / INT */}
                                            <div className="grid grid-cols-3 gap-2.5 border border-slate-800/90 bg-slate-900/50 p-3 rounded-sm">
                                                {[
                                                    { label: isSpanishLanguage(language) ? 'FUERZA' : 'STRENGTH', value: selectedHero.stats?.strength ?? 6, bar: 'bg-red-500' },
                                                    { label: isSpanishLanguage(language) ? 'AGILIDAD' : 'AGILITY', value: selectedHero.stats?.agility ?? 6, bar: 'bg-emerald-400' },
                                                    { label: isSpanishLanguage(language) ? 'INTELECTO' : 'INTELLECT', value: selectedHero.stats?.intellect ?? 6, bar: 'bg-cyan-400' }
                                                ].map((stat) => (
                                                    <div key={stat.label} className="space-y-1">
                                                        <div className="flex items-center justify-between text-[9px] font-mono font-bold uppercase tracking-wider">
                                                            <span className="text-slate-400">{stat.label}</span>
                                                            <span className="text-white tabular-nums">{stat.value}/10</span>
                                                        </div>
                                                        <div className="h-1.5 w-full bg-slate-950 border border-slate-800 overflow-hidden rounded-full">
                                                            <div className={`h-full ${stat.bar}`} style={{ width: `${Math.min(100, Math.max(10, stat.value * 10))}%` }} />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Powers & Capabilities */}
                                            <div className="border border-cyan-900/50 bg-cyan-950/15 p-3 rounded-sm">
                                                <div className="text-[9px] font-mono font-black uppercase tracking-[0.22em] text-cyan-400 mb-1.5">
                                                    {isSpanishLanguage(language) ? 'PODERES, EQUIPAMIENTO Y CAPACIDADES' : 'POWERS, GEAR & CAPABILITIES'}
                                                </div>
                                                <p className="text-xs leading-relaxed text-slate-200">{selectedHeroPowers}</p>
                                            </div>

                                            {playerAlignment !== 'ZOMBIE' && selectedHero.status !== 'CAPTURED' && (
                                                <div className="border border-amber-700/60 bg-amber-950/20 p-3.5 space-y-2.5 rounded-sm">
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <div className="text-[9px] font-mono font-black uppercase tracking-[0.22em] text-amber-300">
                                                            {isSpanishLanguage(language) ? 'INMUNIDAD AL SUERO OMEGA (SEGUNDA OPORTUNIDAD)' : 'OMEGA SERUM IMMUNITY (SECOND CHANCE)'}
                                                        </div>
                                                        <span className={`px-2 py-0.5 text-[9px] font-mono font-black uppercase border rounded-sm ${(selectedHero.cureCount || 0) >= 1 ? 'border-amber-500 bg-amber-950/60 text-amber-300' : 'border-emerald-600 bg-emerald-950/50 text-emerald-300'}`}>
                                                            {(selectedHero.cureCount || 0) >= 1
                                                                ? (isSpanishLanguage(language) ? 'CURADO 1/1 · ÚLTIMA OPORTUNIDAD' : 'CURED 1/1 · LAST CHANCE')
                                                                : (isSpanishLanguage(language) ? 'SIN INFECCIÓN PREVIA (0/1)' : 'NO PRIOR INFECTION (0/1)')}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-slate-300 leading-relaxed">
                                                        {(selectedHero.cureCount || 0) >= 1
                                                            ? (isSpanishLanguage(language)
                                                                ? 'Este héroe ya recibió el Suero Omega una vez. Si vuelve a caer a 0 de Salud, quedará Zombi para siempre.'
                                                                : 'This hero already received Omega Serum once. Falling to 0 Health again turns them into a Zombie forever.')
                                                            : (isSpanishLanguage(language)
                                                                ? 'Si cae a 0 de Salud, pasará al mazo enemigo de Héroes Zombis y podrá ser recapturado y curado 1 sola vez.'
                                                                : 'If reduced to 0 Health, they join the enemy Zombie Hero deck and can be recaptured and cured once.')}
                                                    </p>
                                                    {onMarkHeroFallen && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleReportHeroFallen(selectedHero)}
                                                            className="w-full border border-red-700/80 bg-red-950/40 px-3 py-2.5 text-[10px] font-mono font-black uppercase tracking-[0.2em] text-red-200 hover:bg-red-800 hover:text-white transition-colors rounded-sm"
                                                        >
                                                            {isSpanishLanguage(language) ? 'REPORTAR CAÍDA EN COMBATE (0 SALUD)' : 'REPORT FALLEN IN COMBAT (0 HEALTH)'}
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {heroDossierTab === 'HISTORIA' && (
                                        <div className="space-y-3.5 font-sans">
                                            <div className="border-l-2 border-cyan-500/70 pl-3.5">
                                                <div className="text-[9px] font-mono font-black uppercase tracking-[0.24em] text-cyan-400 mb-1.5">
                                                    {isSpanishLanguage(language) ? 'ORIGEN Y TRAYECTORIA · ARCHIVO EARTH-616 / CONTAGIO CERO' : 'ORIGIN & BIOGRAPHY · EARTH-616 / CONTAGIO CERO'}
                                                </div>
                                                <p className="text-xs leading-[1.7] text-slate-100 whitespace-pre-line">{selectedHeroHistory}</p>
                                            </div>
                                            <div className="border border-slate-800 bg-slate-900/60 p-3 rounded-sm">
                                                <div className="text-[9px] font-mono font-black uppercase tracking-[0.22em] text-slate-400 mb-1">
                                                    {isSpanishLanguage(language) ? 'CAPACIDADES Y PERFIL DE PODER' : 'CAPABILITIES & POWER PROFILE'}
                                                </div>
                                                <p className="text-xs leading-relaxed text-slate-300">{selectedHeroPowers}</p>
                                            </div>
                                        </div>
                                    )}

                                    {heroDossierTab === 'PODERES' && (
                                        <div className="space-y-3.5">
                                            <div className="grid gap-2.5 sm:grid-cols-2">
                                                {heroDossierAbilityCards.map((ability) => (
                                                    <div key={ability.key} className={`border ${ability.border} bg-slate-950/90 p-3 rounded-sm`}>
                                                        <div className={`text-[8px] font-mono font-black uppercase tracking-[0.26em] ${ability.accent}`}>{ability.label}</div>
                                                        <div className="mt-1.5 text-sm font-black uppercase text-white">{ability.title || 'N/D'}</div>
                                                        <div className="mt-1.5 text-xs leading-[1.55] text-slate-200 font-sans">{ability.text || (isSpanishLanguage(language) ? 'Sin información registrada.' : 'No information recorded.')}</div>
                                                    </div>
                                                ))}
                                            </div>
                                            {selectedHeroSheet?.spawnAbility && (
                                                <div className="border border-fuchsia-800/70 bg-fuchsia-950/20 p-3 rounded-sm">
                                                    <div className="flex items-center justify-between gap-2 mb-1.5">
                                                        <span className="text-[9px] font-mono font-black uppercase tracking-[0.22em] text-fuchsia-300">
                                                            {isSpanishLanguage(language) ? 'HABILIDAD DE APARICIÓN EN TABLERO (MODO ENEMIGO)' : 'BOARD SPAWN ABILITY (ENEMY PROFILE)'}
                                                        </span>
                                                        <span className="px-2 py-0.5 text-[9px] font-mono font-black uppercase border border-amber-500/70 bg-amber-950/50 text-amber-300 rounded-sm">
                                                            {isSpanishLanguage(language) ? `RESISTENCIA ${selectedHeroSheet.toughness || '3'}` : `TOUGHNESS ${selectedHeroSheet.toughness || '3'}`}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs leading-relaxed text-slate-200 font-sans">{selectedHeroSheet.spawnAbility}</p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
};

const RosterHeroCard = ({ hero, language, playerAlignment, onClick, actionIcon, actionLabel, onAction, actionMuted = false }: { hero: Hero, language: Language, playerAlignment: 'ALIVE' | 'ZOMBIE', onClick: () => void, actionIcon?: string, actionLabel?: string, onAction?: () => void, actionMuted?: boolean }) => {
    const statusColors = {
        AVAILABLE: 'border-emerald-500/80',
        DEPLOYED: 'border-amber-500/80',
        INJURED: 'border-red-500/80',
        CAPTURED: 'border-fuchsia-600/80'
    };
    const colorClass = statusColors[hero.status] || 'border-slate-600';
    const capturedAlignment: 'ALIVE' | 'ZOMBIE' = playerAlignment === 'ZOMBIE' ? 'ALIVE' : 'ZOMBIE';
    const displayImageUrl = preferGithubCharacterImage(hero.alias, hero.status === 'CAPTURED' ? capturedAlignment : playerAlignment, hero.imageUrl);
    const imgStyle = hero.imageParams ? {
        transform: `scale(${hero.imageParams.scale}) translate(${hero.imageParams.x}%, ${hero.imageParams.y}%)`
    } : {};

    return (
        <div onClick={onClick} className={`group relative w-full cursor-pointer overflow-hidden border-l-4 border-y border-r border-slate-800/90 bg-slate-900/75 hover:bg-slate-800/85 p-2.5 transition-all rounded-r-sm ${colorClass}`}>
            <div className="flex items-center gap-3">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden border border-slate-700 bg-slate-950 rounded-sm">
                    <img
                        src={displayImageUrl}
                        alt={hero.alias}
                        className={`h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105 ${hero.status === 'CAPTURED' ? 'grayscale' : ''}`}
                        style={imgStyle}
                        referrerPolicy="no-referrer"
                    />
                </div>

                <div className={`min-w-0 flex-1 ${actionIcon && !actionLabel ? 'pr-8' : ''}`}>
                    <h3 className="truncate text-sm font-black uppercase tracking-wide text-white group-hover:text-cyan-300 leading-tight">
                        {hero.alias}
                    </h3>
                    {hero.name && hero.name.toLowerCase() !== hero.alias.toLowerCase() && (
                        <div className="truncate text-[10px] text-slate-400 mt-0.5">
                            {hero.name}
                        </div>
                    )}

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="border border-cyan-900/80 bg-cyan-950/40 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-cyan-300 rounded-sm">
                            {hero.class}
                        </span>
                        {hero.status !== 'AVAILABLE' && (
                            <span className={`border px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider rounded-sm ${hero.status === 'DEPLOYED' ? 'border-amber-700 bg-amber-950/40 text-amber-300' : 'border-fuchsia-700 bg-fuchsia-950/40 text-fuchsia-300'}`}>
                                {getHeroStatusLabel(hero.status, language)}
                            </span>
                        )}
                        {(hero.cureCount || 0) >= 1 && hero.status !== 'CAPTURED' && (
                            <span className="border border-amber-500/80 bg-amber-950/50 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-amber-300 rounded-sm">
                                {isSpanishLanguage(language) ? 'CURADO 1/1' : 'CURED 1/1'}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {actionIcon && onAction && (
                <button
                    onClick={(e) => { e.stopPropagation(); onAction(); }}
                    className={`${actionLabel ? 'mt-2.5 w-full py-1.5 px-2.5 justify-center' : 'absolute right-2 top-2 h-7 w-7 justify-center'} z-20 flex items-center gap-1.5 rounded-sm border text-white transition-all ${actionMuted ? 'border-amber-700/60 bg-slate-900/80 text-amber-300 hover:bg-amber-950/50' : 'border-fuchsia-500/60 bg-fuchsia-950/40 hover:bg-fuchsia-500 hover:text-black'}`}
                >
                    <span className={`font-black ${actionLabel ? 'text-[9px] uppercase tracking-wider text-center leading-tight' : 'text-sm'}`}>
                        {actionLabel ? `${actionIcon} ${actionLabel}` : actionIcon}
                    </span>
                </button>
            )}
        </div>
    );
};





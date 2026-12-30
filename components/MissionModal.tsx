import React, { useState, useEffect, useRef, useMemo } from 'react';
import { CampaignChoices, CosmicArcState, Mission, MissionBiometricAssignment, MissionCompletionReward, RolledBiometricTarget } from '../types';
import { translations, Language } from '../translations';
import { DraggablePdfWindow } from './DraggablePdfWindow';
import { computeGalactusEmergence, SURFER_HUNTING_MAX_TURNS } from '../utils/cosmicStateMachine';

interface MissionModalProps {
    mission: Mission;
    isOpen: boolean;
    onClose: () => void;
    onComplete: (missionId: string, reward?: MissionCompletionReward) => void;
    onReactivate?: (missionId: string) => void;
    onEdit?: (mission: Mission) => void;
    onDelete?: (missionId: string) => void;
    language: Language;
    isCompleted?: boolean;
    isEditorMode?: boolean;
    disableClose?: boolean;
    /** False when the campaign cap of 15 total Cure Vials has been reached. */
    canFindMoreVials?: boolean;
    /** Available Cure Vials currently stored in the Omega Fridge (used for 3-Vial Hulk containment mission). */
    omegaCylinders?: number;
    /** Active Cosmic Arc state used to show mandatory tabletop Spawn Deck banners. */
    cosmicArc?: CosmicArcState;
    /** Active player alignment for tabletop modifier wording. */
    playerAlignment?: 'ALIVE' | 'ZOMBIE' | null;
    /** Persisted tabletop decisions logged across the campaign (MH2, MH3, MHM1, MHM4, SH10). */
    campaignChoices?: CampaignChoices;
    /** Aliases of living heroes currently in Squad AESIR (used for dynamic Widow/Reed briefings). */
    squadAliases?: string[];
    /** True when this mission supports ARGUS Biometric Scanner (living rescues / zombie captures). */
    hasBiometricSlots?: boolean;
    /** Persisted biometric deployment & rolled characters for this mission. */
    biometricAssignment?: MissionBiometricAssignment;
    /** Triggered when player clicks "Desplegar Misión" (or optional reroll) to scan & lock targets. */
    onDeployBiometrics?: (missionId: string, forceReroll?: boolean) => void;
    /** Reveals a hidden biometric slot (e.g. SH04 Green Token). */
    onRevealBiometricSlot?: (missionId: string, slotId: string) => void;
}

type ModalTab = 'BRIEFING' | 'SETUP' | 'OUTCOME';

/**
 * Extracts tile codes line from setupInstructions (e.g. "Losetas (2×2): 4V, 9V...") for quick tabletop visibility.
 */
const extractTileSummary = (setupInstructions?: string[]): string | null => {
    if (!setupInstructions || setupInstructions.length === 0) return null;
    const tileEntry = setupInstructions.find((item) => /^losetas/i.test(item.trim()));
    if (!tileEntry) return null;
    const colonIdx = tileEntry.indexOf(':');
    return colonIdx >= 0 ? tileEntry.slice(colonIdx + 1).trim() : tileEntry;
};

/**
 * Tactical Mission Dossier modal with segmented tabletop tabs (Briefing & Objectives, Board Setup & Special Rules,
 * and Outcome Archive), Vial/Boss indicators, and campaign completion reporting.
 */
export const MissionModal: React.FC<MissionModalProps> = ({
    mission,
    isOpen,
    onClose,
    onComplete,
    onReactivate,
    onEdit,
    onDelete,
    language,
    isCompleted,
    isEditorMode,
    disableClose = false,
    canFindMoreVials = true,
    omegaCylinders = 0,
    cosmicArc,
    playerAlignment,
    campaignChoices,
    squadAliases = [],
    hasBiometricSlots = false,
    biometricAssignment,
    onDeployBiometrics,
    onRevealBiometricSlot
}) => {
    const [reporting, setReporting] = useState(false);
    const [reportSuccess, setReportSuccess] = useState(false);
    const [showMap, setShowMap] = useState(false);
    const [showPdf, setShowPdf] = useState(false);
    const [activeTab, setActiveTab] = useState<ModalTab>('BRIEFING');
    const [typedDescription, setTypedDescription] = useState<string[]>([]);
    const [isTyping, setIsTyping] = useState(false);
    const [foundCureVial, setFoundCureVial] = useState(false);
    const [surferRepelledInMatch, setSurferRepelledInMatch] = useState(false);
    const [surferCapturedInMatch, setSurferCapturedInMatch] = useState(false);
    const [mh2SavedHero, setMh2SavedHero] = useState('');
    const [mh2LostHero, setMh2LostHero] = useState('');
    const [mh3ElectroOutcome, setMh3ElectroOutcome] = useState<'RESCUED' | 'KILLED'>('RESCUED');
    const [mhm1RecruiterCaptured, setMhm1RecruiterCaptured] = useState<boolean>(true);
    const [mhm4WandaOutcome, setMhm4WandaOutcome] = useState<'CAPTURED' | 'KILLED'>('CAPTURED');
    const [sh10Wing, setSh10Wing] = useState<'CRYO' | 'STASIS'>('CRYO');
    /** Tracks which rolled biometric targets were successfully evacuated/captured at the table. */
    const [checkedBiometricSlots, setCheckedBiometricSlots] = useState<Record<string, boolean>>({});
    /** For MH2 (Double Cell): stores the slotId of the single hero saved (or 'NONE'). */
    const [mh2SelectedSlotId, setMh2SelectedSlotId] = useState<string>('');
    const completionCommittedRef = useRef(false);
    const t = translations[language].missionModal;
    const typingTimeoutsRef = useRef<NodeJS.Timeout[]>([]);
    const flowTimeoutsRef = useRef<NodeJS.Timeout[]>([]);
    const isPdfAttachment = mission.pdfUrl?.toLowerCase().includes('.pdf') ?? false;
    const vialChance = Math.max(0, Math.min(100, mission.cureVialChance || 0));
    const isBossMission = Boolean(mission.type && (mission.type === 'BOSS' || mission.type.startsWith('BOSS_')));
    const hasSetupOrRules = Boolean(
        (mission.setupInstructions && mission.setupInstructions.length > 0)
        || (mission.specialRules && mission.specialRules.length > 0)
    );
    const tileSummary = useMemo(() => extractTileSummary(mission.setupInstructions), [mission.setupInstructions]);

    const rollCureVial = () => {
        if (!canFindMoreVials) return false;
        if (mission.id === 'm_sh10' && sh10Wing === 'STASIS') return false;
        if (mission.guaranteedCureVial) return true;
        if (vialChance <= 0) return false;
        return Math.random() * 100 < vialChance;
    };

    const missionRoleLabel = (mission.missionRole || 'PRIMARY') === 'OPTIONAL'
        ? (language === 'es' ? 'SECUNDARIA OPCIONAL' : 'OPTIONAL SIDE MISSION')
        : (language === 'es' ? 'MISIÓN PRINCIPAL' : 'MAIN MISSION');

    useEffect(() => {
        if (!isOpen || disableClose) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !reporting) {
                if (reportSuccess) {
                    void commitCompletion();
                } else {
                    onClose();
                }
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen, disableClose, reporting, reportSuccess]);

    useEffect(() => {
        if (reportSuccess) {
            return;
        }

        completionCommittedRef.current = false;
        setReporting(false);
        setReportSuccess(false);
        setShowMap(false);
        setShowPdf(false);
        setFoundCureVial(false);
        setSurferRepelledInMatch(false);
        setSurferCapturedInMatch(false);
        setCheckedBiometricSlots({});
        setMh2SelectedSlotId('');
        setActiveTab('BRIEFING');

        if (isOpen && mission.description && !isCompleted && !reportSuccess) {
            setTypedDescription([]);
            setIsTyping(true);

            let paragraphIndex = 0;
            let charIndex = 0;
            const paragraphs = mission.description;
            const currentTyped: string[] = Array(paragraphs.length).fill('');

            const typeChar = () => {
                if (paragraphIndex >= paragraphs.length) {
                    setIsTyping(false);
                    return;
                }

                currentTyped[paragraphIndex] = paragraphs[paragraphIndex].substring(0, charIndex + 1);
                setTypedDescription([...currentTyped]);
                charIndex += 1;

                if (charIndex >= paragraphs[paragraphIndex].length) {
                    paragraphIndex += 1;
                    charIndex = 0;
                }

                const timeout = setTimeout(typeChar, Math.random() * 8 + 4);
                typingTimeoutsRef.current.push(timeout);
            };

            const initialTimeout = setTimeout(typeChar, 220);
            typingTimeoutsRef.current.push(initialTimeout);
        } else {
            setTypedDescription(mission.description || []);
            setIsTyping(false);
        }

        return () => {
            typingTimeoutsRef.current.forEach(clearTimeout);
            typingTimeoutsRef.current = [];
        };
    }, [mission, isOpen, isCompleted, reportSuccess]);

    useEffect(() => {
        return () => {
            flowTimeoutsRef.current.forEach(clearTimeout);
            flowTimeoutsRef.current = [];
        };
    }, []);

    if (!isOpen) return null;

    // Initialize default checkboxes whenever biometric targets deploy/update for this mission
    useEffect(() => {
        if (!biometricAssignment?.deployed) return;
        const targets = biometricAssignment.targets || [];
        if (mission.id === 'm_flesh' && targets.length >= 2) {
            setMh2SelectedSlotId((prev) => prev || targets[0].slotId);
        } else {
            setCheckedBiometricSlots((prev) => {
                const next = { ...prev };
                targets.forEach((t) => {
                    if (typeof next[t.slotId] !== 'boolean') {
                        next[t.slotId] = !t.hiddenUntilRevealed || Boolean(t.revealed);
                    }
                });
                return next;
            });
        }
    }, [biometricAssignment, mission.id]);

    const buildMissionChoicesPayload = (): Partial<CampaignChoices> | undefined => {
        if (mission.id === 'm_flesh') {
            const targets = biometricAssignment?.targets || [];
            if (targets.length >= 2 && mh2SelectedSlotId) {
                const saved = targets.find((t) => t.slotId === mh2SelectedSlotId);
                const lost = targets.find((t) => t.slotId !== mh2SelectedSlotId);
                return {
                    mh2SavedHero: saved?.alias || mh2SavedHero.trim() || undefined,
                    mh2LostHero: lost?.alias || mh2LostHero.trim() || undefined
                };
            }
            return {
                mh2SavedHero: mh2SavedHero.trim() || undefined,
                mh2LostHero: mh2LostHero.trim() || undefined
            };
        }
        if (mission.id === 'm_mh3') return { mh3ElectroOutcome };
        if (mission.id === 'm_mhm1') return { mhm1RecruiterCaptured };
        if (mission.id === 'm_mhm4') return { mhm4WandaOutcome };
        if (mission.id === 'm_sh10') return { sh10Wing };
        return undefined;
    };

    const collectBiometricRewards = (): { rescuedTargets: RolledBiometricTarget[]; capturedTargets: RolledBiometricTarget[] } => {
        const rescuedTargets: RolledBiometricTarget[] = [];
        const capturedTargets: RolledBiometricTarget[] = [];
        if (!biometricAssignment?.deployed || !biometricAssignment.targets.length) {
            return { rescuedTargets, capturedTargets };
        }
        if (mission.id === 'm_flesh') {
            const saved = biometricAssignment.targets.find((t) => t.slotId === mh2SelectedSlotId);
            if (saved && saved.kind === 'LIVING') rescuedTargets.push(saved);
            return { rescuedTargets, capturedTargets };
        }
        biometricAssignment.targets.forEach((target) => {
            if (mission.id === 'm_sh10' && sh10Wing !== 'STASIS') return;
            if (target.hiddenUntilRevealed && !target.revealed) return;
            if (!checkedBiometricSlots[target.slotId]) return;
            if (target.kind === 'LIVING') rescuedTargets.push(target);
            else capturedTargets.push(target);
        });
        return { rescuedTargets, capturedTargets };
    };

    const commitCompletion = async (shouldClose = true, vialFoundOverride?: boolean) => {
        if (completionCommittedRef.current) return;
        completionCommittedRef.current = true;
        const { rescuedTargets, capturedTargets } = collectBiometricRewards();
        const reward: MissionCompletionReward = {
            foundCureVial: typeof vialFoundOverride === 'boolean' ? vialFoundOverride : foundCureVial,
            keepModalOpen: !shouldClose,
            surferRepelled: surferRepelledInMatch || surferCapturedInMatch || undefined,
            surferCaptured: surferCapturedInMatch || undefined,
            choices: buildMissionChoicesPayload(),
            rescuedTargets: rescuedTargets.length > 0 ? rescuedTargets : undefined,
            capturedTargets: capturedTargets.length > 0 ? capturedTargets : undefined
        };
        await onComplete(mission.id, reward);
        if (shouldClose) {
            onClose();
        }
    };

    const handleReportClick = () => {
        setReporting(true);
        const timeout = setTimeout(() => {
            setReporting(false);
            const vialFound = rollCureVial();
            setFoundCureVial(vialFound);
            setReportSuccess(true);

            if (mission.outcomeText) {
                void commitCompletion(false, vialFound);
            } else {
                const closeTimeout = setTimeout(() => {
                    void commitCompletion(true, vialFound);
                }, 1500);
                flowTimeoutsRef.current.push(closeTimeout);
            }
        }, 2000);
        flowTimeoutsRef.current.push(timeout);
    };

    const handleManualCloseReport = () => {
        if (completionCommittedRef.current) {
            onClose();
            return;
        }
        void commitCompletion(true);
    };

    const handleReactivateClick = () => {
        if (!onReactivate) return;
        onReactivate(mission.id);
        onClose();
    };

    const skipTypewriter = () => {
        if (!isTyping) return;
        typingTimeoutsRef.current.forEach(clearTimeout);
        typingTimeoutsRef.current = [];
        setTypedDescription(mission.description || []);
        setIsTyping(false);
    };

    const showOutcome = reportSuccess && mission.outcomeText;
    const foundVialNotice = reportSuccess && foundCureVial;
    const isSurferHunting = cosmicArc?.stage === 'SURFER_HUNTING' && !isCompleted;
    const isSurferDeparted = cosmicArc?.stage === 'SURFER_DEPARTED' && !isCompleted;
    const isGalactusBoss = mission.id === 'boss-galactus';
    const isSurferIntercept = mission.id === 'm_surfer';
    const hasGalactusBuff = cosmicArc?.stage === 'GALACTUS_DEFEATED' && (cosmicArc.galactusVictoryBuffMissions || 0) > 0 && !isCompleted;
    const surferTurnsRemaining = cosmicArc ? Math.max(1, SURFER_HUNTING_MAX_TURNS - cosmicArc.surferHuntingTurns) : 3;
    const galactusMissionsRemaining = cosmicArc ? Math.max(1, cosmicArc.surferDepartedThreshold - cosmicArc.surferDepartedTurns) : 2;
    const galactusShadowPct = cosmicArc ? Math.round(computeGalactusEmergence(cosmicArc) * 100) : 0;
    const accentBorder = isCompleted || reportSuccess
        ? 'border-emerald-500/50 shadow-emerald-900/20'
        : isBossMission
            ? 'border-purple-500/60 shadow-purple-900/25'
            : 'border-cyan-500/50 shadow-cyan-900/20';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6" role="dialog" aria-modal="true" aria-label={mission.title}>
            <div
                className="absolute inset-0 bg-slate-950/75 backdrop-blur-md"
                onClick={
                    disableClose
                        ? undefined
                        : (reportSuccess ? () => { void commitCompletion(); } : onClose)
                }
            />

            {showPdf && mission.pdfUrl && isPdfAttachment && (
                <DraggablePdfWindow
                    url={mission.pdfUrl}
                    title={`DOC CLASIFICADO: ${mission.title}`}
                    onClose={() => setShowPdf(false)}
                />
            )}

            <div className={`relative w-full max-w-4xl glass-panel shadow-[0_0_80px_rgba(0,0,0,0.75)] flex flex-col max-h-[90vh] overflow-hidden rounded-sm ${accentBorder}`}>
                <div className={`border-b px-6 py-4 flex justify-between items-center relative ${isCompleted || reportSuccess ? 'bg-emerald-950/40 border-emerald-600/40' : isBossMission ? 'bg-purple-950/35 border-purple-500/40' : 'bg-cyan-950/30 border-cyan-600/40'}`}>
                    <div className={`absolute top-0 left-0 w-36 h-1 ${isCompleted || reportSuccess ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.6)]' : isBossMission ? 'bg-purple-400 shadow-[0_0_10px_rgba(192,132,252,0.6)]' : 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.6)]'}`} />

                    <div className="flex flex-col">
                        <h2 className={`text-lg md:text-xl font-black tracking-[0.2em] font-mono uppercase ${isCompleted || reportSuccess ? 'text-emerald-400' : isBossMission ? 'text-purple-300' : 'text-cyan-400'}`}>
                            {isCompleted || reportSuccess ? 'MISSION COMPLETE' : t.title}
                        </h2>
                        <span className="text-[10px] font-mono text-slate-400 tracking-widest font-bold">
                            SERIAL_KEY: {mission.id} · {mission.location.state.toUpperCase()}
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        {mission.guaranteedCureVial ? (
                            <span className="hidden sm:inline-flex items-center gap-1.5 border border-cyan-400/50 bg-cyan-950/60 px-2.5 py-1 text-[10px] font-mono font-black tracking-widest text-cyan-200 uppercase">
                                <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 animate-pulse" />
                                {language === 'es' ? 'VIAL DE CURA' : 'CURE VIAL'}
                            </span>
                        ) : vialChance > 0 ? (
                            <span className="hidden sm:inline-flex items-center gap-1.5 border border-amber-400/50 bg-amber-950/50 px-2.5 py-1 text-[10px] font-mono font-black tracking-widest text-amber-200 uppercase" title={language === 'es' ? 'Probabilidad de hallar 1 Vial Omega (sujeto al tope 15/15)' : 'Chance to find 1 Omega Vial (subject to 15/15 cap)'}>
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                                {language === 'es' ? `VIAL ${vialChance}%` : `VIAL ${vialChance}%`}
                            </span>
                        ) : null}
                        <div className={`font-bold border px-3 py-1 text-[10px] tracking-widest font-mono uppercase ${isCompleted || reportSuccess ? 'text-emerald-300 border-emerald-500/50 bg-emerald-950/40' : 'text-red-400 border-red-500/50 bg-red-950/30'}`}>
                            {isCompleted || reportSuccess ? 'ARCHIVED' : 'TOP SECRET'}
                        </div>
                    </div>
                </div>

                {/* Title & Tactical Metadata Header */}
                <div className="px-6 pt-5 pb-4 border-b border-slate-800/90 bg-slate-950/50">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-3 mb-3">
                        <h3 className="text-2xl md:text-3xl font-black text-white tracking-tight leading-tight uppercase">
                            {mission.title}
                        </h3>
                        <div className="text-left md:text-right shrink-0">
                            <div className="text-[9px] text-cyan-500 font-mono font-bold uppercase tracking-[0.28em]">{t.threat}</div>
                            <div className={`text-sm md:text-base font-black tracking-widest font-mono uppercase ${isCompleted ? 'text-emerald-400' : isBossMission ? 'text-purple-300' : 'text-red-400'}`}>
                                {isCompleted ? 'NEUTRALIZED' : (mission.threatLevel || 'UNKNOWN')}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono font-bold">
                        <span className={`px-2.5 py-1 border rounded-sm tracking-wider ${(mission.missionRole || 'PRIMARY') === 'OPTIONAL' ? 'bg-amber-950/40 border-amber-600/50 text-amber-300' : 'bg-sky-950/40 border-sky-700/50 text-sky-300'}`}>
                            {missionRoleLabel}
                        </span>
                        {isBossMission && (
                            <span className="px-2.5 py-1 border border-purple-500/60 bg-purple-950/50 text-purple-200 rounded-sm tracking-wider uppercase">
                                {language === 'es' ? 'JEFE DE ARCO' : 'ARC BOSS'}
                            </span>
                        )}
                        <span className="bg-slate-900/80 px-2.5 py-1 border border-slate-700/70 text-slate-300 rounded-sm">
                            NAV: {mission.location.coordinates[1].toFixed(2)}, {mission.location.coordinates[0].toFixed(2)}
                        </span>
                        {tileSummary && (
                            <span className="bg-cyan-950/40 px-2.5 py-1 border border-cyan-800/50 text-cyan-200 rounded-sm max-w-full truncate" title={tileSummary}>
                                {language === 'es' ? 'LOSETAS:' : 'TILES:'} {tileSummary}
                            </span>
                        )}
                    </div>

                    {!showOutcome && (hasSetupOrRules || (isCompleted && mission.outcomeText)) && (
                        <div className="mt-4 flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => setActiveTab('BRIEFING')}
                                className={`px-3.5 py-1.5 text-[10px] font-mono font-black uppercase tracking-widest border transition-colors ${
                                    activeTab === 'BRIEFING'
                                        ? 'border-cyan-400 bg-cyan-950/60 text-cyan-200'
                                        : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:text-white'
                                }`}
                            >
                                01 // {language === 'es' ? 'BRIEFING Y OBJETIVOS' : 'BRIEFING & OBJECTIVES'}
                            </button>
                            {hasSetupOrRules && (
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('SETUP')}
                                    className={`px-3.5 py-1.5 text-[10px] font-mono font-black uppercase tracking-widest border transition-colors ${
                                        activeTab === 'SETUP'
                                            ? 'border-amber-400 bg-amber-950/50 text-amber-200'
                                            : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:text-white'
                                    }`}
                                >
                                    02 // {language === 'es' ? 'TABLERO Y REGLAS' : 'BOARD & RULES'} ({(mission.setupInstructions?.length || 0) + (mission.specialRules?.length || 0)})
                                </button>
                            )}
                            {isCompleted && mission.outcomeText && (
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('OUTCOME')}
                                    className={`px-3.5 py-1.5 text-[10px] font-mono font-black uppercase tracking-widest border transition-colors ${
                                        activeTab === 'OUTCOME'
                                            ? 'border-emerald-400 bg-emerald-950/50 text-emerald-200'
                                            : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:text-white'
                                    }`}
                                >
                                    03 // {language === 'es' ? 'DESENLACE ARCHIVADO' : 'ARCHIVED OUTCOME'}
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Scrollable Body */}
                <div className="p-6 md:p-7 overflow-y-auto font-sans text-cyan-50/90 scrollbar-thin scrollbar-thumb-cyan-900 scrollbar-track-slate-950/50">
                    {/* Hulk Special Containment Mission 3-Vial Cost Banner */}
                    {!showOutcome && mission.id === 'm_hulk_gamma' && !isCompleted && (
                        <div className={`mb-5 p-4 border-2 rounded-sm font-mono ${omegaCylinders >= 3 ? 'border-lime-400/80 bg-lime-950/35 text-lime-100' : 'border-amber-500/80 bg-amber-950/35 text-amber-100'}`}>
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                                <span className="text-[10px] font-black uppercase tracking-[0.22em]">
                                    {language === 'es' ? 'CONTENCIÓN GAMMA // COSTE: 3 VIALES OMEGA' : 'GAMMA CONTAINMENT // COST: 3 OMEGA VIALS'}
                                </span>
                                <span className={`px-2 py-0.5 text-[9px] font-black uppercase border rounded-sm ${omegaCylinders >= 3 ? 'border-lime-400 bg-lime-900/50 text-lime-200' : 'border-amber-400 bg-amber-900/50 text-amber-200'}`}>
                                    {language === 'es' ? `NEVERA OMEGA: ${omegaCylinders}/3` : `OMEGA FRIDGE: ${omegaCylinders}/3`}
                                </span>
                            </div>
                            <p className="text-xs leading-relaxed">
                                {omegaCylinders >= 3
                                    ? (language === 'es'
                                        ? 'Al completar la misión, HULK (Z) pasará automáticamente a la Cárcel de Seguridad del Búnker. Tenéis los 3 Viales Omega listos para iniciar su Ritual de Cura Genética nada más volver al Búnker (+ hasta 2 Héroes Vivos rescatados).'
                                        : 'Upon completion, HULK (Z) is automatically moved to the Bunker Prison. You have the 3 Omega Vials ready to run his Genetic Cure Ritual in the Bunker (+ up to 2 rescued Living Heroes).')
                                    : (language === 'es'
                                        ? `Al completar la misión, HULK (Z) pasará automáticamente a la Cárcel de Seguridad del Búnker. Necesitaréis reunir 3 Viales Omega en la Nevera para purificarlo allí (actualmente: ${omegaCylinders}/3).`
                                        : `Upon completion, HULK (Z) enters the Bunker Prison. You will need 3 Omega Vials in the Fridge to cure him there (current: ${omegaCylinders}/3).`)}
                            </p>
                        </div>
                    )}

                    {/* Cosmic Tabletop Spawn Deck Modifier Banner */}
                    {!showOutcome && isSurferHunting && (
                        <div className="mb-5 p-4 border-2 border-lime-400/75 bg-gradient-to-r from-slate-950 via-lime-950/40 to-cyan-950/40 rounded-sm shadow-[0_0_24px_rgba(132,204,22,0.18)]">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                                <span className="text-[10px] font-mono font-black uppercase tracking-[0.22em] text-lime-300 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-lime-400 animate-pulse" />
                                    {language === 'es' ? 'RECORDATORIO EN MESA // METER A ESTELA PLATEADA EN EL MAZO' : 'TABLETOP REMINDER // ADD SILVER SURFER TO SPAWN DECK'}
                                </span>
                                <div className="flex items-center gap-1.5">
                                    {playerAlignment !== 'ZOMBIE' && (
                                        <span className="px-2 py-0.5 text-[9px] font-mono font-black uppercase border border-red-400/60 bg-red-950/60 text-red-200 rounded-sm">
                                            {language === 'es' ? 'INCAPTURABLE' : 'UNCAPTURABLE'}
                                        </span>
                                    )}
                                    <span className="px-2 py-0.5 text-[9px] font-mono font-black uppercase border border-cyan-400/50 bg-cyan-950/60 text-cyan-200 rounded-sm">
                                        {language === 'es'
                                            ? `QUEDAN ${surferTurnsRemaining}/${SURFER_HUNTING_MAX_TURNS} MISIONES`
                                            : `${surferTurnsRemaining}/${SURFER_HUNTING_MAX_TURNS} MISSIONS LEFT`}
                                    </span>
                                </div>
                            </div>
                            <p className="text-xs text-slate-100 leading-relaxed font-medium">
                                {isSurferIntercept
                                    ? (language === 'es'
                                        ? 'Misión de intercepción directa: coloca a Silver Surfer (Estela Plateada) Zombi en el centro del tablero (NO acelera el contador de Galactus; incapturable — repelerlo otorga +1 misión de margen).'
                                        : 'Direct interception: place Zombie Silver Surfer at the center (does NOT accelerate Galactus; uncapturable — repelling grants +1 grace mission).')
                                    : (language === 'es'
                                        ? `Si tienes la expansión Galactus, AÑADE A SILVER SURFER (ESTELA PLATEADA) ${playerAlignment === 'ZOMBIE' ? '(ENEMIGO)' : 'ZOMBI'} al Mazo de Aparición de esta partida. No es agarrable ni elegible en Modo Héroe; si lo repeléis hoy, abandonará la atmósfera al acabar la misión.`
                                        : `If you own the Galactus expansion, ADD ${playerAlignment === 'ZOMBIE' ? 'SILVER SURFER' : 'ZOMBIE SILVER SURFER'} to this mission's Spawn Deck. Uncapturable in Hero Mode; if repelled today, he departs the atmosphere afterward.`)}
                            </p>
                            <div className="mt-3 pt-2.5 border-t border-lime-800/60 flex flex-wrap gap-4 text-[11px] font-mono">
                                <label className="inline-flex items-center gap-2 cursor-pointer text-cyan-200 hover:text-white">
                                    <input
                                        type="checkbox"
                                        checked={surferRepelledInMatch || surferCapturedInMatch}
                                        disabled={surferCapturedInMatch}
                                        onChange={(e) => setSurferRepelledInMatch(e.target.checked)}
                                        className="accent-cyan-400"
                                    />
                                    <span>{language === 'es' ? 'Repelimos/abatimos a Silver Surfer en esta partida (+1 margen y +1 Poder R1 vs Galactus)' : 'Repelled/defeated Silver Surfer (+1 grace & +1 R1 Power vs Galactus)'}</span>
                                </label>
                                {playerAlignment === 'ZOMBIE' && (
                                    <label className="inline-flex items-center gap-2 cursor-pointer text-lime-300 hover:text-white">
                                        <input
                                            type="checkbox"
                                            checked={surferCapturedInMatch}
                                            onChange={(e) => {
                                                setSurferCapturedInMatch(e.target.checked);
                                                if (e.target.checked) setSurferRepelledInMatch(true);
                                            }}
                                            className="accent-lime-400"
                                        />
                                        <span>{language === 'es' ? 'Capturado con Agarre (Res 4 = 8) · Sin Heraldo en Galactus' : 'Captured via Grab (Res 4 = 8) · No Herald vs Galactus'}</span>
                                    </label>
                                )}
                            </div>
                        </div>
                    )}

                    {!showOutcome && isSurferDeparted && (
                        <div className="mb-5 p-4 border-2 border-fuchsia-500/80 bg-gradient-to-r from-purple-950/60 via-slate-950 to-fuchsia-950/50 rounded-sm shadow-[0_0_24px_rgba(192,38,211,0.22)]">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                                <span className="text-[10px] font-mono font-black uppercase tracking-[0.22em] text-fuchsia-300 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-fuchsia-400 animate-pulse" />
                                    {language === 'es' ? 'ACCIÓN EN MESA // HERALDO AUSENTE' : 'TABLETOP ACTION // HERALD DEPARTED'}
                                </span>
                                <span className="px-2 py-0.5 text-[9px] font-mono font-black uppercase border border-fuchsia-400/60 bg-fuchsia-950/70 text-fuchsia-200 rounded-sm">
                                    {language === 'es'
                                        ? `SOMBRA GALACTUS ${galactusShadowPct}% · IMPACTO EN ${galactusMissionsRemaining} MIS.`
                                        : `GALACTUS SHADOW ${galactusShadowPct}% · ARRIVAL IN ${galactusMissionsRemaining} MIS.`}
                                </span>
                            </div>
                            <p className="text-xs text-purple-100 leading-relaxed font-medium">
                                {language === 'es'
                                    ? 'RETIRA A SILVER SURFER DEL MAZO DE APARICIÓN. Ya ha salido de la atmósfera terrestre para guiar a Galactus hasta Kansas.'
                                    : 'REMOVE SILVER SURFER FROM THE SPAWN DECK. He has already left Earth to summon Galactus to Kansas.'}
                            </p>
                        </div>
                    )}

                    {!showOutcome && isGalactusBoss && cosmicArc && (
                        <div className="mb-5 p-3.5 border border-fuchsia-500/60 bg-purple-950/40 rounded-sm text-xs font-mono text-fuchsia-100">
                            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-fuchsia-300 mb-1">
                                {language === 'es' ? 'ESTADO DEL HERALDO EN EL JUICIO FINAL' : 'HERALD STATUS IN JUDGMENT DAY'}
                            </div>
                            {cosmicArc.surferOutcome === 'CAPTURED'
                                ? (language === 'es'
                                    ? '✓ SILVER SURFER CAPTURADO: Retíralo como enemigo — Galactus combate SIN su Heraldo.'
                                    : '✓ SILVER SURFER CAPTURED: Remove him as enemy — Galactus fights WITHOUT his Herald.')
                                : cosmicArc.surferOutcome === 'REPELLED'
                                    ? (language === 'es'
                                        ? '✓ SILVER SURFER REPELIDO: Todos los Héroes comienzan Ronda 1 con +1 Poder adicional.'
                                        : '✓ SILVER SURFER REPELLED: All Heroes start Round 1 with +1 bonus Power.')
                                    : (language === 'es'
                                        ? '⚠ SILVER SURFER ESCAPÓ LIBRE: Despliégalo junto a Galactus según el escenario oficial (no en el mazo normal).'
                                        : '⚠ SILVER SURFER ESCAPED: Deploy him alongside Galactus per official scenario rules.')}
                        </div>
                    )}

                    {!showOutcome && hasGalactusBuff && cosmicArc && (
                        <div className="mb-5 px-3.5 py-2.5 border border-emerald-500/60 bg-emerald-950/35 rounded-sm text-[11px] font-mono text-emerald-200 flex items-center justify-between gap-2">
                            <span>
                                {playerAlignment === 'ZOMBIE'
                                    ? (language === 'es' ? '⚡ PODER CÓSMICO ASIMILADO: Hambre 0 y +1 Rasgo en esta misión.' : '⚡ POWER COSMIC ASSIMILATED: Hunger 0 & +1 Trait this mission.')
                                    : (language === 'es' ? '⚡ ECO DEL PODER CÓSMICO: Todos los Héroes empiezan con +1 Poder inicial.' : '⚡ ECHO OF POWER COSMIC: All Heroes start with +1 Power.')}
                            </span>
                            <span className="shrink-0 font-black text-emerald-300">
                                {cosmicArc.galactusVictoryBuffMissions}/3
                            </span>
                        </div>
                    )}

                    {/* Dynamic Squad & Campaign Decision Callouts (Decisions 1 & 3) */}
                    {!showOutcome && mission.id === 'm_intro_0' && squadAliases.some((a) => a.toUpperCase().includes('BLACK WIDOW')) && (
                        <div className="mb-4 px-3.5 py-2.5 border border-cyan-500/60 bg-cyan-950/35 rounded-sm text-[11px] font-mono text-cyan-100">
                            {language === 'es'
                                ? '⚡ NATASHA EN CAMPO: Black Widow forma parte de tu escuadrón — lidera directamente sobre el terreno y la escolta NPC de MH0 pasa a ser un Agente de Enlace de S.H.I.E.L.D.'
                                : '⚡ NATASHA IN SQUAD: Black Widow is deployed directly — she leads on the ground and the MH0 NPC escort becomes a S.H.I.E.L.D. Liaison Agent.'}
                        </div>
                    )}
                    {!showOutcome && mission.id === 'm_mhd2' && squadAliases.some((a) => a.toUpperCase().includes('FANTASTIC') || a.toUpperCase().includes('REED')) && (
                        <div className="mb-4 px-3.5 py-2.5 border border-cyan-500/60 bg-cyan-950/35 rounded-sm text-[11px] font-mono text-cyan-100">
                            {language === 'es'
                                ? '⚡ REED RICHARDS EN CAMPO: En la Bóveda Baxter, Reed recupera la grabación de emergencia que él mismo selló al evacuar Nueva York antes de que Doom saqueara su laboratorio.'
                                : '⚡ REED RICHARDS IN SQUAD: Inside the Baxter Vault, Reed recovers the emergency recording he sealed while evacuating New York before Doom looted his lab.'}
                        </div>
                    )}
                    {!showOutcome && mission.id === 'm_mhm2' && campaignChoices?.mhm1RecruiterCaptured && (
                        <div className="mb-4 px-3.5 py-2.5 border border-emerald-500/60 bg-emerald-950/35 rounded-sm text-[11px] font-mono text-emerald-200">
                            {language === 'es'
                                ? '✓ VENTAJA DE MHM1 ACTIVA (RECLUTADOR APRESADO): Todos los Héroes empiezan con +1 Poder y el equipo puede anular 1 vez el Control Mental de Emma Frost.'
                                : '✓ MHM1 BONUS ACTIVE (RECRUITER CAPTURED): All Heroes start with +1 Power and the squad may cancel Emma Frost\'s Mind Control once.'}
                        </div>
                    )}
                    {!showOutcome && mission.id === 'm_mhk2' && campaignChoices?.mh3ElectroOutcome === 'RESCUED' && (
                        <div className="mb-4 px-3.5 py-2.5 border border-emerald-500/60 bg-emerald-950/35 rounded-sm text-[11px] font-mono text-emerald-200">
                            {language === 'es'
                                ? '⚡ SINERGIA DE MH3 ACTIVA (ELECTRO RESCATADO): Si despliegas a Electro, gana +1 dado contra Fisk y puede gastar 1 Poder para ignorar Masa Implacable.'
                                : '⚡ MH3 SYNERGY ACTIVE (ELECTRO RESCUED): If deployed, Electro gains +1 die vs Fisk and may spend 1 Power to ignore Relentless Mass.'}
                        </div>
                    )}
                    {!showOutcome && mission.id === 'm_mhmm2' && campaignChoices?.mhm4WandaOutcome && (
                        <div className="mb-4 px-3.5 py-2.5 border border-purple-500/60 bg-purple-950/35 rounded-sm text-[11px] font-mono text-purple-200">
                            {campaignChoices.mhm4WandaOutcome === 'CAPTURED'
                                ? (language === 'es' ? '✦ ECO DE MHM4: Wanda fue capturada viva y enviada a ARGUS — el último susurro de Magneto reflejará que su hija sigue con vida.' : '✦ MHM4 ECHO: Wanda was captured alive — Magneto\'s final whisper reflects that she still lives.')
                                : (language === 'es' ? '✦ ECO DE MHM4: Wanda cayó en Oregón — el último susurro de Magneto en el altar se quebrará en culpa.' : '✦ MHM4 ECHO: Wanda fell in Oregon — Magneto\'s final whisper breaks in guilt.')}
                        </div>
                    )}

                    {/* ARGUS Biometric Scanner Panel (Revealed on "Desplegar Misión") */}
                    {!showOutcome && !isCompleted && hasBiometricSlots && playerAlignment !== 'ZOMBIE' && (
                        <div className="mb-5 p-4 border border-cyan-500/60 bg-slate-950/75 rounded-sm space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[10px] font-mono font-black uppercase tracking-[0.22em] text-cyan-300 flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full ${biometricAssignment?.deployed ? 'bg-emerald-400 animate-pulse' : 'bg-cyan-400'}`} />
                                    {language === 'es' ? 'ESCÁNER BIOMÉTRICO ARGUS // FIRMAS EN ZONA' : 'ARGUS BIOMETRIC SCANNER // SIGNATURES'}
                                </span>
                                {biometricAssignment?.deployed && onDeployBiometrics && (
                                    <button
                                        type="button"
                                        onClick={() => onDeployBiometrics(mission.id, true)}
                                        title={language === 'es' ? 'Re-sortear solo si no tienes esta miniatura disponible en mesa' : 'Re-roll only if you do not have this miniature at hand'}
                                        className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase tracking-wider border border-slate-700 bg-slate-900/80 text-slate-300 hover:border-cyan-400 hover:text-cyan-200 rounded-sm"
                                    >
                                        ↻ {language === 'es' ? 'CAMBIAR MINIATURA' : 'SWAP MINI'}
                                    </button>
                                )}
                            </div>

                            {!biometricAssignment?.deployed ? (
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-dashed border-cyan-800/70 bg-cyan-950/20 px-3.5 py-3 rounded-sm">
                                    <p className="text-xs text-slate-300 leading-relaxed">
                                        {language === 'es'
                                            ? 'Firma(s) vital(es) clasificadas. Pulsa «DESPLEGAR MISIÓN» para interceptar qué personaje(s) de tus cajas marcadas aparecen en esta operación.'
                                            : 'Classified vital signature(s). Click "DEPLOY MISSION" to intercept which character(s) from your owned boxes appear in this operation.'}
                                    </p>
                                    {onDeployBiometrics && (
                                        <button
                                            type="button"
                                            onClick={() => onDeployBiometrics(mission.id, false)}
                                            className="shrink-0 px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono text-[10px] font-black uppercase tracking-widest rounded-sm transition-colors"
                                        >
                                            📡 {language === 'es' ? 'DESPLEGAR Y ESCANEAR' : 'DEPLOY & SCAN'}
                                        </button>
                                    )}
                                </div>
                            ) : biometricAssignment.targets.length === 0 ? (
                                <div className="text-xs text-amber-200 bg-amber-950/25 border border-amber-700/50 px-3.5 py-2.5 rounded-sm">
                                    {language === 'es'
                                        ? 'Sin héroes libres disponibles en tus expansiones marcadas (todos están ya en AESIR, en Cárcel o bloqueados por historia). Usa un Transeúnte Aliado en mesa o activa más cajas.'
                                        : 'No free heroes remain in your owned expansions. Use an Allied Bystander at the table or enable more expansions.'}
                                </div>
                            ) : (
                                <div className="space-y-2.5">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                        {biometricAssignment.targets.map((target) => {
                                            const isHidden = Boolean(target.hiddenUntilRevealed && !target.revealed);
                                            const isZombieTarget = target.kind === 'ZOMBIE';
                                            if (isHidden) {
                                                return (
                                                    <div key={target.slotId} className="p-3 border border-dashed border-amber-500/60 bg-amber-950/20 rounded-sm flex flex-col justify-between gap-2">
                                                        <div>
                                                            <div className="text-[9px] font-mono font-black uppercase tracking-wider text-amber-300">
                                                                {language === 'es' ? target.labelEs : target.labelEn}
                                                            </div>
                                                            <div className="text-xs text-slate-300 mt-1">
                                                                {language === 'es' ? 'Señal oculta hasta revelar la Ficha Verde en mesa.' : 'Hidden until the Green Token is revealed at the table.'}
                                                            </div>
                                                        </div>
                                                        {onRevealBiometricSlot && (
                                                            <button
                                                                type="button"
                                                                onClick={() => onRevealBiometricSlot(mission.id, target.slotId)}
                                                                className="self-start px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono text-[10px] font-black uppercase tracking-wider rounded-sm"
                                                            >
                                                                👁 {language === 'es' ? 'REVELAR FIRMA (FICHA VERDE)' : 'REVEAL SIGNAL (GREEN TOKEN)'}
                                                            </button>
                                                        )}
                                                    </div>
                                                );
                                            }
                                            return (
                                                <div
                                                    key={target.slotId}
                                                    className={`p-2.5 border rounded-sm flex items-center gap-3 ${
                                                        isZombieTarget
                                                            ? 'border-fuchsia-500/60 bg-fuchsia-950/20'
                                                            : 'border-emerald-500/60 bg-emerald-950/20'
                                                    }`}
                                                >
                                                    <img
                                                        src={target.imageUrl}
                                                        alt={target.alias}
                                                        referrerPolicy="no-referrer"
                                                        className={`w-12 h-12 rounded-sm object-cover object-top border shrink-0 ${isZombieTarget ? 'border-fuchsia-400' : 'border-emerald-400'}`}
                                                    />
                                                    <div className="min-w-0 flex-1">
                                                        <div className={`text-[9px] font-mono font-black uppercase tracking-wider truncate ${isZombieTarget ? 'text-fuchsia-300' : 'text-emerald-300'}`}>
                                                            {language === 'es' ? target.labelEs : target.labelEn}
                                                        </div>
                                                        <div className="text-sm font-black text-white uppercase tracking-wide truncate">
                                                            {target.alias}{isZombieTarget ? ' (Z)' : ''}
                                                        </div>
                                                        <div className="text-[10px] font-mono text-slate-400 truncate">
                                                            {target.heroClass} · {target.expansionName}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Auto-Add / Auto-Prison Checkboxes upon completion */}
                                    {mission.id === 'm_flesh' && biometricAssignment.targets.length >= 2 ? (
                                        <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                                            <div className="text-[10px] font-mono font-black uppercase tracking-wider text-amber-300">
                                                {language === 'es' ? 'RESOLUCIÓN CELDA DOBLE (SE AÑADE AUTOMÁTICAMENTE AL ESCUADRÓN):' : 'DOUBLE CELL RESOLUTION (AUTO-ADDED TO SQUAD):'}
                                            </div>
                                            <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                                                {biometricAssignment.targets.map((target) => {
                                                    const other = biometricAssignment.targets.find((o) => o.slotId !== target.slotId);
                                                    const selected = mh2SelectedSlotId === target.slotId;
                                                    return (
                                                        <button
                                                            key={target.slotId}
                                                            type="button"
                                                            onClick={() => setMh2SelectedSlotId(target.slotId)}
                                                            className={`px-3 py-1.5 border rounded-sm font-bold ${selected ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200' : 'border-slate-700 bg-slate-900/60 text-slate-400'}`}
                                                        >
                                                            ✓ {language === 'es'
                                                                ? `Salvamos a ${target.alias} (${other?.alias || 'el otro'} cayó)`
                                                                : `Saved ${target.alias} (${other?.alias || 'other'} fell)`}
                                                        </button>
                                                    );
                                                })}
                                                <button
                                                    type="button"
                                                    onClick={() => setMh2SelectedSlotId('NONE')}
                                                    className={`px-3 py-1.5 border rounded-sm font-bold ${mh2SelectedSlotId === 'NONE' ? 'border-red-400 bg-red-950/60 text-red-200' : 'border-slate-700 bg-slate-900/60 text-slate-400'}`}
                                                >
                                                    ☠ {language === 'es' ? 'Ninguno sobrevivió' : 'Neither survived'}
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="pt-2 border-t border-slate-800/80 flex flex-wrap gap-3 text-[11px] font-mono">
                                            {biometricAssignment.targets.map((target) => {
                                                if (target.hiddenUntilRevealed && !target.revealed) return null;
                                                if (mission.id === 'm_sh10' && sh10Wing !== 'STASIS') return null;
                                                const isZombieTarget = target.kind === 'ZOMBIE';
                                                return (
                                                    <label key={target.slotId} className={`inline-flex items-center gap-2 cursor-pointer ${isZombieTarget ? 'text-fuchsia-200' : 'text-emerald-200'}`}>
                                                        <input
                                                            type="checkbox"
                                                            checked={Boolean(checkedBiometricSlots[target.slotId])}
                                                            onChange={(e) => setCheckedBiometricSlots((prev) => ({ ...prev, [target.slotId]: e.target.checked }))}
                                                            className={isZombieTarget ? 'accent-fuchsia-400' : 'accent-emerald-400'}
                                                        />
                                                        <span>
                                                            {isZombieTarget
                                                                ? (language === 'es' ? `Capturamos con Agarre a ${target.alias} (Z) → Cárcel ARGUS` : `Captured ${target.alias} (Z) via Grab → ARGUS Prison`)
                                                                : (language === 'es' ? `Evacuamos vivo a ${target.alias} → Añadir a AESIR` : `Evacuated ${target.alias} alive → Add to AESIR`)}
                                                        </span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Persistent Tabletop Decision Selectors before Mission Completion (Decision 1) */}
                    {!showOutcome && !isCompleted && ['m_flesh', 'm_mh3', 'm_mhm1', 'm_mhm4', 'm_sh10'].includes(mission.id) && !(mission.id === 'm_flesh' && biometricAssignment?.deployed && biometricAssignment.targets.length >= 2) && (
                        <div className="mb-5 p-4 border border-amber-500/60 bg-amber-950/20 rounded-sm space-y-2.5">
                            <div className="text-[10px] font-mono font-black uppercase tracking-[0.22em] text-amber-300">
                                {language === 'es' ? 'DECISIÓN DE MESA (SE GUARDA AL COMPLETAR)' : 'TABLETOP DECISION (SAVED ON COMPLETION)'}
                            </div>
                            {mission.id === 'm_flesh' && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                                    <input
                                        type="text"
                                        value={mh2SavedHero}
                                        onChange={(e) => setMh2SavedHero(e.target.value)}
                                        placeholder={language === 'es' ? 'Héroe salvado en Celda Doble (opcional)' : 'Hero saved in Double Cell (optional)'}
                                        className="bg-slate-950/80 border border-emerald-700/60 px-3 py-1.5 text-emerald-100 placeholder-slate-500 rounded-sm font-mono text-[11px]"
                                    />
                                    <input
                                        type="text"
                                        value={mh2LostHero}
                                        onChange={(e) => setMh2LostHero(e.target.value)}
                                        placeholder={language === 'es' ? 'Héroe dejado atrás (opcional)' : 'Hero left behind (optional)'}
                                        className="bg-slate-950/80 border border-red-800/60 px-3 py-1.5 text-red-100 placeholder-slate-500 rounded-sm font-mono text-[11px]"
                                    />
                                </div>
                            )}
                            {mission.id === 'm_mh3' && (
                                <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                                    <button type="button" onClick={() => setMh3ElectroOutcome('RESCUED')} className={`px-3 py-1.5 border rounded-sm font-bold ${mh3ElectroOutcome === 'RESCUED' ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200' : 'border-slate-700 bg-slate-900/60 text-slate-400'}`}>
                                        ⚡ {language === 'es' ? 'Max Dillon evacuado vivo (desbloquea Electro)' : 'Max Dillon evacuated alive (unlocks Electro)'}
                                    </button>
                                    <button type="button" onClick={() => setMh3ElectroOutcome('KILLED')} className={`px-3 py-1.5 border rounded-sm font-bold ${mh3ElectroOutcome === 'KILLED' ? 'border-red-400 bg-red-950/60 text-red-200' : 'border-slate-700 bg-slate-900/60 text-slate-400'}`}>
                                        ☠ {language === 'es' ? 'Max Dillon cayó en la central' : 'Max Dillon fell in the plant'}
                                    </button>
                                </div>
                            )}
                            {mission.id === 'm_mhm1' && (
                                <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                                    <button type="button" onClick={() => setMhm1RecruiterCaptured(true)} className={`px-3 py-1.5 border rounded-sm font-bold ${mhm1RecruiterCaptured ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200' : 'border-slate-700 bg-slate-900/60 text-slate-400'}`}>
                                        ✓ {language === 'es' ? 'Reclutador apresado (ventaja activa en MHM2)' : 'Recruiter captured (MHM2 bonus active)'}
                                    </button>
                                    <button type="button" onClick={() => setMhm1RecruiterCaptured(false)} className={`px-3 py-1.5 border rounded-sm font-bold ${!mhm1RecruiterCaptured ? 'border-amber-400 bg-amber-950/60 text-amber-200' : 'border-slate-700 bg-slate-900/60 text-slate-400'}`}>
                                        → {language === 'es' ? 'Escapó por el Umbral' : 'Escaped through the Threshold'}
                                    </button>
                                </div>
                            )}
                            {mission.id === 'm_mhm4' && (
                                <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                                    <button type="button" onClick={() => setMhm4WandaOutcome('CAPTURED')} className={`px-3 py-1.5 border rounded-sm font-bold ${mhm4WandaOutcome === 'CAPTURED' ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200' : 'border-slate-700 bg-slate-900/60 text-slate-400'}`}>
                                        ⛓ {language === 'es' ? 'Capturada viva → Cárcel ARGUS (1 Vial)' : 'Captured alive → ARGUS Prison (1 Vial)'}
                                    </button>
                                    <button type="button" onClick={() => setMhm4WandaOutcome('KILLED')} className={`px-3 py-1.5 border rounded-sm font-bold ${mhm4WandaOutcome === 'KILLED' ? 'border-red-400 bg-red-950/60 text-red-200' : 'border-slate-700 bg-slate-900/60 text-slate-400'}`}>
                                        ☠ {language === 'es' ? 'Abatida en combate (no se desbloquea)' : 'Killed in combat (remains locked)'}
                                    </button>
                                </div>
                            )}
                            {mission.id === 'm_sh10' && (
                                <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                                    <button type="button" onClick={() => setSh10Wing('CRYO')} className={`px-3 py-1.5 border rounded-sm font-bold ${sh10Wing === 'CRYO' ? 'border-cyan-400 bg-cyan-950/60 text-cyan-200' : 'border-slate-700 bg-slate-900/60 text-slate-400'}`}>
                                        ❄ {language === 'es' ? 'Ala A: Cámara Criogénica (70% Vial)' : 'Wing A: Cryo Chamber (70% Vial)'}
                                    </button>
                                    <button type="button" onClick={() => setSh10Wing('STASIS')} className={`px-3 py-1.5 border rounded-sm font-bold ${sh10Wing === 'STASIS' ? 'border-purple-400 bg-purple-950/60 text-purple-200' : 'border-slate-700 bg-slate-900/60 text-slate-400'}`}>
                                        ⛓ {language === 'es' ? 'Ala B: Cámara de Estasis (0% Vial · Zombi Res 4)' : 'Wing B: Stasis Chamber (0% Vial · Res 4 Zombie)'}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {showOutcome ? (
                        <div className="animate-fade-in space-y-4">
                            <h4 className="text-[10px] font-mono font-black tracking-[0.4em] uppercase text-emerald-400 flex items-center gap-2">
                                <span className="w-8 h-[1px] bg-emerald-500/40" /> {t.outcomeTitle}
                            </h4>
                            {foundVialNotice ? (
                                <div className="border border-emerald-400/60 bg-emerald-950/40 p-4 text-emerald-200 font-mono font-black uppercase tracking-[0.2em] text-xs md:text-sm flex items-center gap-3">
                                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
                                    {mission.id === 'm_mhd2'
                                        ? (language === 'es' ? 'HABÉIS ENCONTRADO 2 VIALES DE CURA (NEVERA OMEGA +2)' : 'YOU HAVE FOUND 2 CURE VIALS (OMEGA FRIDGE +2)')
                                        : (language === 'es' ? 'HABÉIS ENCONTRADO UN VIAL DE CURA (NEVERA OMEGA +1)' : 'YOU HAVE FOUND A CURE VIAL (OMEGA FRIDGE +1)')}
                                </div>
                            ) : mission.type === 'SHIELD_BASE' && vialChance > 0 ? (
                                <div className="border border-amber-500/50 bg-amber-950/30 p-4 text-amber-200 font-mono font-black uppercase tracking-[0.16em] text-xs flex items-center gap-3">
                                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                                    {!canFindMoreVials
                                        ? (language === 'es' ? 'NEVERA OMEGA AL LÍMITE (15/15) — NO QUEDAN MÁS VIALES EN CAMPAÑA' : 'OMEGA FRIDGE AT CAP (15/15) — NO VIALS LEFT IN CAMPAIGN')
                                        : (language === 'es' ? 'CÁPSULA CRIOGÉNICA FRACTURADA O VACÍA — 0 VIALES ENCONTRADOS EN ESTA BASE' : 'CRYO CAPSULE FRACTURED OR EMPTY — 0 VIALS FOUND AT THIS BASE')}
                                </div>
                            ) : null}
                            <div className="p-6 bg-emerald-950/20 border border-emerald-500/30 text-emerald-50 text-sm md:text-base leading-relaxed whitespace-pre-wrap font-medium rounded-sm">
                                {mission.outcomeText}
                            </div>
                            {mission.type === 'SHIELD_BASE' && (
                                <div className="border border-cyan-500/40 bg-cyan-950/25 p-3.5 text-xs font-mono text-cyan-200 rounded-sm">
                                    {language === 'es'
                                        ? '📌 RECORDATORIO BÚNKER: Si rescatasteis un Superhéroe Vivo en mesa, añádelo con «+ AÑADIR» en el Escuadrón AESIR. Si capturasteis un Héroe Zombi con Agarre, regístralo con «+ CAPTURA» en la Cárcel de Seguridad.'
                                        : '📌 BUNKER REMINDER: If you rescued a Living Hero at the table, add them via "+ ADD" in Squad AESIR. If you captured a Zombie Hero via Grab, log them via "+ CAPTURE" in Security Prison.'}
                                </div>
                            )}
                        </div>
                    ) : activeTab === 'OUTCOME' && mission.outcomeText ? (
                        <div className="animate-fade-in space-y-4">
                            <h4 className="text-[10px] font-mono font-black tracking-[0.4em] uppercase text-emerald-400 flex items-center gap-2">
                                <span className="w-8 h-[1px] bg-emerald-500/40" /> {t.outcomeTitle}
                            </h4>
                            <div className="p-6 bg-emerald-950/20 border border-emerald-500/30 text-emerald-50 text-sm md:text-base leading-relaxed whitespace-pre-wrap font-medium rounded-sm">
                                {mission.outcomeText}
                            </div>
                        </div>
                    ) : activeTab === 'SETUP' ? (
                        <div className="space-y-6 animate-fade-in">
                            {mission.setupInstructions && mission.setupInstructions.length > 0 && (
                                <div className="bg-slate-950/50 border border-cyan-900/40 p-5 rounded-sm">
                                    <h4 className="text-[10px] font-mono font-black tracking-[0.35em] mb-4 uppercase flex items-center gap-2 text-cyan-400">
                                        <span className="w-8 h-[1px] bg-cyan-400/40" />
                                        {language === 'es' ? 'PREPARACIÓN Y TABLERO' : 'SETUP & BOARD'}
                                    </h4>
                                    <ul className="space-y-2.5 text-xs md:text-sm text-slate-200 leading-relaxed">
                                        {mission.setupInstructions.map((item, index) => (
                                            <li key={index} className="flex gap-3">
                                                <span className="text-cyan-400 font-mono font-bold shrink-0">▸</span>
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {mission.specialRules && mission.specialRules.length > 0 && (
                                <div className="bg-red-950/20 border border-red-800/45 p-5 rounded-sm">
                                    <h4 className="text-[10px] font-mono font-black tracking-[0.35em] mb-4 uppercase flex items-center gap-2 text-red-400">
                                        <span className="w-8 h-[1px] bg-red-500/40" />
                                        {language === 'es' ? 'REGLAS ESPECIALES' : 'SPECIAL RULES'}
                                    </h4>
                                    <ul className="space-y-3 text-xs md:text-sm text-slate-200 leading-relaxed">
                                        {mission.specialRules.map((rule, index) => (
                                            <li key={index} className="flex gap-3">
                                                <span className="text-red-400 font-mono font-black shrink-0">!</span>
                                                <span>{rule}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            {mission.pdfUrl && (
                                <div className="mb-5 animate-fade-in">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (isPdfAttachment) {
                                                setShowPdf(true);
                                                return;
                                            }
                                            window.open(mission.pdfUrl, '_blank', 'noopener,noreferrer');
                                        }}
                                        className="w-full py-2.5 bg-red-950/30 border border-red-500/50 hover:bg-red-900/40 hover:border-red-400 text-red-200 font-mono text-xs font-bold tracking-widest flex items-center justify-center gap-3 transition-all group"
                                    >
                                        <span className="px-1.5 py-0.5 bg-red-600 text-white text-[10px] font-black">DOC</span>
                                        <span>{language === 'es' ? 'ABRIR ANEXO CLASIFICADO' : 'OPEN CLASSIFIED ATTACHMENT'}</span>
                                    </button>
                                </div>
                            )}

                            <div className="mb-7" onClick={skipTypewriter}>
                                <div className="flex items-center justify-between mb-3">
                                    <h4 className={`text-[10px] font-mono font-black tracking-[0.35em] uppercase flex items-center gap-2 ${isCompleted ? 'text-emerald-400' : 'text-cyan-400'}`}>
                                        <span className={`w-8 h-[1px] ${isCompleted ? 'bg-emerald-500/40' : 'bg-cyan-500/40'}`} /> {t.briefing}
                                    </h4>
                                    {isTyping && (
                                        <button type="button" onClick={skipTypewriter} className="text-[10px] font-mono text-slate-400 hover:text-cyan-300 uppercase tracking-widest">
                                            {language === 'es' ? 'MOSTRAR TODO ⏭' : 'SKIP ⏭'}
                                        </button>
                                    )}
                                </div>
                                <div className="space-y-3.5 text-sm md:text-[15px] leading-relaxed text-slate-200 font-normal">
                                    {(isTyping ? typedDescription : mission.description).map((paragraph, index) => (
                                        <p key={index} className={isTyping && index === typedDescription.length - 1 ? "after:content-['_'] after:animate-pulse after:text-cyan-400" : ''}>
                                            {paragraph}
                                        </p>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-slate-950/50 border border-slate-800/80 p-5 rounded-sm">
                                <h4 className={`text-[10px] font-mono font-black tracking-[0.35em] mb-5 uppercase flex items-center gap-2 ${isCompleted ? 'text-emerald-400' : 'text-cyan-400'}`}>
                                    <span className={`w-8 h-[1px] ${isCompleted ? 'bg-emerald-500/40' : 'bg-cyan-500/40'}`} /> {t.objectives}
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    {mission.objectives.map((objective, index) => (
                                        <div key={index} className="flex gap-3.5 group p-3 rounded-sm bg-slate-900/40 border border-slate-800/60 hover:border-cyan-700/60 transition-colors">
                                            <div className={`w-8 h-8 shrink-0 border rounded-sm flex items-center justify-center text-[10px] font-mono font-black transition-all ${isCompleted || reportSuccess ? 'bg-emerald-500 border-emerald-400 text-black' : 'bg-slate-950 border-slate-700 text-cyan-400 group-hover:border-cyan-400'}`}>
                                                {(isCompleted || reportSuccess) ? 'OK' : (index + 1).toString().padStart(2, '0')}
                                            </div>
                                            <div className="flex flex-col">
                                                <h5 className={`font-black text-xs tracking-wider uppercase mb-1 ${isCompleted || reportSuccess ? 'text-emerald-300' : 'text-white'}`}>
                                                    {objective.title}
                                                </h5>
                                                <p className="text-xs text-slate-300 leading-relaxed">{objective.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Footer Action Bar */}
                <div className="px-6 py-4 border-t border-cyan-900/50 bg-slate-950/60 flex justify-between items-center gap-4">
                    {showOutcome ? (
                        <div className="w-full flex justify-end">
                            <button type="button" onClick={handleManualCloseReport} className="px-8 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black text-[11px] font-black tracking-[0.25em] transition-all uppercase font-mono">
                                {t.closeReport}
                            </button>
                        </div>
                    ) : (
                        <>
                            {!disableClose && (
                                <button type="button" onClick={onClose} disabled={reporting} className="px-5 py-2.5 border border-slate-700 text-slate-300 text-[10px] font-black tracking-widest hover:bg-slate-800 hover:text-white transition-all disabled:opacity-50 uppercase font-mono">
                                    {t.cancel}
                                </button>
                            )}

                            <div className="flex gap-3 flex-wrap justify-end">
                                {isEditorMode && onEdit && (
                                    <button type="button" onClick={() => onEdit(mission)} className="px-4 py-2.5 border border-cyan-600/50 text-cyan-300 text-[10px] font-black tracking-widest hover:bg-cyan-900/30 transition-all uppercase font-mono">
                                        Editar
                                    </button>
                                )}

                                {isEditorMode && onDelete && (
                                    <button type="button" onClick={() => onDelete(mission.id)} className="px-4 py-2.5 border border-red-600/50 text-red-300 text-[10px] font-black tracking-widest hover:bg-red-900/30 transition-all uppercase font-mono">
                                        Borrar
                                    </button>
                                )}

                                {mission.layoutUrl && (
                                    <button type="button" onClick={() => setShowMap(true)} className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-black text-[10px] font-black tracking-widest transition-all flex items-center gap-2 uppercase font-mono">
                                        MAP
                                    </button>
                                )}

                                {isCompleted && onReactivate && (
                                    <button type="button" onClick={handleReactivateClick} className="px-5 py-2.5 border border-amber-600/60 text-amber-300 text-[10px] font-black tracking-widest hover:bg-amber-900/30 transition-all uppercase font-mono">
                                        {t.reactivate}
                                    </button>
                                )}

                                <button
                                    type="button"
                                    disabled={isCompleted || reporting || reportSuccess}
                                    className={`px-7 py-2.5 text-black text-[10px] font-black tracking-widest border transition-all uppercase font-mono ${isCompleted || reportSuccess ? 'bg-emerald-950/40 border-emerald-700 text-emerald-400 cursor-not-allowed' : 'bg-emerald-500 hover:bg-emerald-400 border-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.25)]'} ${reporting ? 'animate-pulse cursor-wait' : ''}`}
                                    onClick={() => { if (!isCompleted) handleReportClick(); }}
                                >
                                    {reporting ? t.sending : (reportSuccess || isCompleted ? `✓ ${t.sent}` : t.complete)}
                                </button>

                                {!disableClose && !isCompleted && !reporting && !reportSuccess && (
                                    <button
                                        type="button"
                                        className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white text-[10px] font-black tracking-widest transition-all uppercase font-mono"
                                        onClick={() => {
                                            if (hasBiometricSlots && !biometricAssignment?.deployed && onDeployBiometrics && playerAlignment !== 'ZOMBIE') {
                                                onDeployBiometrics(mission.id, false);
                                                return;
                                            }
                                            onClose();
                                        }}
                                    >
                                        {hasBiometricSlots && !biometricAssignment?.deployed && playerAlignment !== 'ZOMBIE'
                                            ? (language === 'es' ? 'DESPLEGAR MISIÓN' : 'DEPLOY MISSION')
                                            : t.accept}
                                    </button>
                                )}
                            </div>
                        </>
                    )}
                </div>

                {showMap && mission.layoutUrl && (
                    <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in" onClick={() => setShowMap(false)}>
                        <div className="relative max-w-full max-h-full flex flex-col items-center">
                            <img src={mission.layoutUrl} alt="Tactical Map" className="max-w-[95vw] max-h-[85vh] object-contain border-2 border-cyan-500 shadow-[0_0_50px_rgba(6,182,212,0.3)]" onClick={(event) => event.stopPropagation()} referrerPolicy="no-referrer" />
                            <button type="button" onClick={() => setShowMap(false)} className="mt-4 px-6 py-2 bg-red-900/80 text-white font-bold tracking-widest border border-red-600 hover:bg-red-800">
                                CERRAR VISOR
                            </button>
                        </div>
                    </div>
                )}

                <div className={`absolute bottom-2 right-2 w-3.5 h-3.5 border-b border-r ${isCompleted || reportSuccess ? 'border-emerald-500' : 'border-cyan-500'}`} />
                <div className={`absolute bottom-2 left-2 w-3.5 h-3.5 border-b border-l ${isCompleted || reportSuccess ? 'border-emerald-500' : 'border-cyan-500'}`} />
            </div>
        </div>
    );
};

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Mission, MissionCompletionReward } from '../types';
import { translations, Language } from '../translations';
import { DraggablePdfWindow } from './DraggablePdfWindow';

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
    canFindMoreVials = true
}) => {
    const [reporting, setReporting] = useState(false);
    const [reportSuccess, setReportSuccess] = useState(false);
    const [showMap, setShowMap] = useState(false);
    const [showPdf, setShowPdf] = useState(false);
    const [activeTab, setActiveTab] = useState<ModalTab>('BRIEFING');
    const [typedDescription, setTypedDescription] = useState<string[]>([]);
    const [isTyping, setIsTyping] = useState(false);
    const [foundCureVial, setFoundCureVial] = useState(false);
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

    const commitCompletion = async (shouldClose = true, vialFoundOverride?: boolean) => {
        if (completionCommittedRef.current) return;
        completionCommittedRef.current = true;
        const reward = {
            foundCureVial: typeof vialFoundOverride === 'boolean' ? vialFoundOverride : foundCureVial,
            keepModalOpen: !shouldClose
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
                        {mission.guaranteedCureVial && (
                            <span className="hidden sm:inline-flex items-center gap-1.5 border border-cyan-400/50 bg-cyan-950/60 px-2.5 py-1 text-[10px] font-mono font-black tracking-widest text-cyan-200 uppercase">
                                <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 animate-pulse" />
                                {language === 'es' ? 'VIAL DE CURA' : 'CURE VIAL'}
                            </span>
                        )}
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
                    {showOutcome ? (
                        <div className="animate-fade-in space-y-4">
                            <h4 className="text-[10px] font-mono font-black tracking-[0.4em] uppercase text-emerald-400 flex items-center gap-2">
                                <span className="w-8 h-[1px] bg-emerald-500/40" /> {t.outcomeTitle}
                            </h4>
                            {foundVialNotice && (
                                <div className="border border-emerald-400/60 bg-emerald-950/40 p-4 text-emerald-200 font-mono font-black uppercase tracking-[0.2em] text-xs md:text-sm flex items-center gap-3">
                                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
                                    {language === 'es' ? 'HABÉIS ENCONTRADO UN VIAL DE CURA (NEVERA OMEGA)' : 'YOU HAVE FOUND A CURE VIAL (OMEGA FRIDGE)'}
                                </div>
                            )}
                            <div className="p-6 bg-emerald-950/20 border border-emerald-500/30 text-emerald-50 text-sm md:text-base leading-relaxed whitespace-pre-wrap font-medium rounded-sm">
                                {mission.outcomeText}
                            </div>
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
                                    <button type="button" className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white text-[10px] font-black tracking-widest transition-all uppercase font-mono" onClick={onClose}>
                                        {t.accept}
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

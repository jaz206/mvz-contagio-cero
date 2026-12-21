import React, { useMemo, useState } from 'react';
import { Hero, HeroTemplate } from '../types';
import { translations, Language } from '../translations';
import { getCampaignHeroLockStatus } from '../services/storyLockService';
import { preferGithubCharacterImage } from '../services/characterGithubImageService';
import { GAME_EXPANSIONS } from '../data/gameContent';
import { getHeroTransformAvailability } from '../services/heroVariantRuleService';

interface RecruitModalProps {
    isOpen: boolean;
    onClose: () => void;
    onRecruit: (hero: Hero) => void;
    templates: HeroTemplate[];
    existingAliases: Set<string>;
    language: Language;
    playerAlignment: 'ALIVE' | 'ZOMBIE' | null;
    initialMode?: 'RECRUIT' | 'CAPTURE';
    /** Active user expansions used to filter/indicate curability in Recruit & Capture modes. */
    ownedExpansions?: Set<string>;
    /** Completed mission IDs used to unlock defeated/rescued lieutenants progressively. */
    completedMissionIds?: Set<string>;
    /** Locks Silver Surfer until the Cosmic Arc activates when Galactus expansion is owned. */
    lockSilverSurfer?: boolean;
}

const normalizeAlias = (alias: string) => {
    return alias.toLowerCase()
        .replace(/\(z\)/g, '')
        .replace(/\(zombie\)/g, '')
        .replace(/\(artist\)/g, '')
        .replace(/\(old man\)/g, '')
        .trim();
};

export const RecruitModal: React.FC<RecruitModalProps> = ({
    isOpen, onClose, onRecruit, templates, existingAliases, language, playerAlignment, initialMode = 'RECRUIT', ownedExpansions, completedMissionIds, lockSilverSurfer = false
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [mode, setMode] = useState<'RECRUIT' | 'CAPTURE'>(initialMode);
    const [onlyOwnedExpansions, setOnlyOwnedExpansions] = useState(true);
    const t = translations[language].recruit;
    const isZombiePlayer = playerAlignment === 'ZOMBIE';

    React.useEffect(() => {
        if (isOpen) setMode(initialMode);
    }, [isOpen, initialMode]);

    const filteredTemplates = useMemo(() => {
        return templates.filter((template) => {
            const matchesSearch = template.alias.toLowerCase().includes(searchTerm.toLowerCase())
                || template.defaultName.toLowerCase().includes(searchTerm.toLowerCase());

            const cleanCandidateAlias = normalizeAlias(template.alias);
            const isAlreadyOwned = existingAliases.has(cleanCandidateAlias);

            let matchesAlignment = true;
            if (playerAlignment) {
                matchesAlignment = mode === 'RECRUIT'
                    ? template.defaultAlignment === playerAlignment
                    : template.defaultAlignment !== playerAlignment;
            }

            const matchesExpansion = !onlyOwnedExpansions
                || !ownedExpansions
                || !template.expansionId
                || template.expansionId === 'custom_database'
                || template.expansionId === 'unknown'
                || ownedExpansions.has(template.expansionId)
                || GAME_EXPANSIONS.some((exp) => ownedExpansions.has(exp.id) && exp.name.toLowerCase() === String(template.expansionId).toLowerCase());

            return matchesSearch && !isAlreadyOwned && matchesAlignment && matchesExpansion;
        });
    }, [templates, searchTerm, playerAlignment, existingAliases, mode, onlyOwnedExpansions, ownedExpansions]);

    const totalIgnoringExpansionFilter = useMemo(() => {
        if (!onlyOwnedExpansions) return filteredTemplates.length;
        return templates.filter((template) => {
            const matchesSearch = template.alias.toLowerCase().includes(searchTerm.toLowerCase())
                || template.defaultName.toLowerCase().includes(searchTerm.toLowerCase());
            const cleanCandidateAlias = normalizeAlias(template.alias);
            const isAlreadyOwned = existingAliases.has(cleanCandidateAlias);
            const matchesAlignment = !playerAlignment
                || (mode === 'RECRUIT'
                    ? template.defaultAlignment === playerAlignment
                    : template.defaultAlignment !== playerAlignment);
            return matchesSearch && !isAlreadyOwned && matchesAlignment;
        }).length;
    }, [templates, searchTerm, playerAlignment, existingAliases, mode, onlyOwnedExpansions, filteredTemplates.length]);

    const handleActionClick = (template: HeroTemplate) => {
        const initialStatus = mode === 'CAPTURE' ? 'CAPTURED' : 'AVAILABLE';

        const newHero: Hero = {
            id: `hero_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            templateId: template.id,
            name: template.defaultName,
            alias: template.alias,
            class: template.defaultClass,
            stats: template.defaultStats,
            imageUrl: template.imageUrl,
            characterSheetUrl: template.characterSheetUrl,
            bio: template.bio || '',
            status: initialStatus,
            assignedMissionId: null,
            objectives: template.objectives || [],
            completedObjectiveIndices: [],
            currentStory: template.currentStory || '',
            relatedHeroId: template.relatedHeroId,
            imageParams: template.imageParams,
            expansionId: template.expansionId,
            playableSheets: template.playableSheets,
            isSelectable: template.isSelectable
        };

        onRecruit(newHero);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm animate-fade-in">
            <div className="relative flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden border-2 border-cyan-500 bg-slate-900 shadow-[0_0_50px_rgba(6,182,212,0.3)]">
                <div className="flex items-center justify-between border-b border-cyan-600 bg-cyan-900/40 p-4 shrink-0">
                    <div>
                        <h3 className="text-xl font-black uppercase tracking-[0.2em] text-cyan-300">
                            {t.title} // CEREBRO
                        </h3>
                        <p className="font-mono text-[10px] text-cyan-400">
                            {isZombiePlayer ? 'BUSCANDO BIOMASA...' : 'BUSCANDO ACTIVOS...'}
                        </p>
                    </div>
                    <button onClick={onClose} className="text-2xl font-bold text-cyan-500 hover:text-white">X</button>
                </div>

                <div className="flex border-b border-cyan-900 bg-slate-950">
                    <div className={`flex-1 py-3 text-center text-xs font-bold uppercase tracking-widest ${mode === 'RECRUIT'
                        ? (isZombiePlayer ? 'bg-lime-900/40 text-lime-400' : 'bg-cyan-900/40 text-cyan-400')
                        : 'bg-red-900/40 text-red-400'}`}>
                        {mode === 'RECRUIT'
                            ? (isZombiePlayer ? 'EXTENDER LA COLMENA (ALIADOS)' : 'RECLUTAR AGENTES (ALIADOS)')
                            : (isZombiePlayer ? 'CAZAR COMIDA (HUMANOS)' : 'CAPTURAR ZOMBIES (ENEMIGOS)')}
                    </div>
                </div>

                <div className="border-b border-cyan-900 bg-slate-950 p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                    <div className="relative flex-1">
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder={language === 'es' ? 'BUSCAR POR NOMBRE O ALIAS...' : 'SEARCH BY NAME OR ALIAS...'}
                            className="w-full border border-cyan-700 bg-slate-900 p-3 pl-10 font-mono uppercase text-cyan-100 outline-none focus:border-cyan-400"
                            autoFocus
                        />
                        <span className="absolute left-3 top-3 text-cyan-600">Q</span>
                    </div>
                    {ownedExpansions && (
                        <label className="inline-flex items-center gap-2 border border-slate-700 bg-slate-900/70 px-3 py-2.5 text-[10px] font-mono font-bold uppercase text-cyan-200 cursor-pointer shrink-0">
                            <input
                                type="checkbox"
                                checked={onlyOwnedExpansions}
                                onChange={(e) => setOnlyOwnedExpansions(e.target.checked)}
                                className="accent-cyan-400"
                            />
                            <span>{language === 'es' ? 'Solo mis expansiones' : 'My expansions only'}</span>
                        </label>
                    )}
                </div>

                <div className="flex-1 overflow-y-auto bg-slate-950 p-4 scrollbar-thin scrollbar-thumb-cyan-900">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {filteredTemplates.map((template) => {
                            const previewAlignment = mode === 'CAPTURE'
                                ? (isZombiePlayer ? 'ALIVE' : 'ZOMBIE')
                                : (playerAlignment || 'ALIVE');
                            const displayImageUrl = preferGithubCharacterImage(
                                template.alias,
                                previewAlignment,
                                template.imageUrl
                            );
                            const imgStyle = template.imageParams ? {
                                transform: `scale(${template.imageParams.scale}) translate(${template.imageParams.x}%, ${template.imageParams.y}%)`
                            } : {};
            const lockStatus = getCampaignHeroLockStatus(template.alias, {
                playerAlignment,
                ownedExpansions,
                completedMissionIds,
                mode
            });
            const isSilverSurferLocked = lockSilverSurfer && normalizeAlias(template.alias).includes('silver surfer');
            const isBlocked = lockStatus.locked || template.isSelectable === false || isSilverSurferLocked;
            const expansionLabel = GAME_EXPANSIONS.find((exp) => exp.id === template.expansionId)?.name;
            const cureCheck = mode === 'CAPTURE' && ownedExpansions
                ? getHeroTransformAvailability(
                    {
                        id: template.id,
                        templateId: template.id,
                        alias: template.alias,
                        name: template.defaultName,
                        class: template.defaultClass,
                        stats: template.defaultStats,
                        bio: template.bio || '',
                        status: 'CAPTURED',
                        assignedMissionId: null,
                        relatedHeroId: template.relatedHeroId,
                        expansionId: template.expansionId
                    },
                    isZombiePlayer ? 'ZOMBIE' : 'ALIVE',
                    templates,
                    ownedExpansions
                )
                : null;

                            return (
                                <div
                                    key={template.id}
                                    onClick={() => {
                                        if (isBlocked) return;
                                        handleActionClick(template);
                                    }}
                                    className={`group relative flex gap-3 overflow-hidden border bg-slate-900/50 p-2 transition-all ${isBlocked
                                        ? 'cursor-not-allowed border-slate-800 opacity-40 grayscale'
                                        : `cursor-pointer ${mode === 'RECRUIT'
                                            ? 'border-cyan-900 hover:border-cyan-500 hover:bg-cyan-900/20'
                                            : 'border-red-900 hover:border-red-500 hover:bg-red-900/20'}`}`}
                                >
                                    <div className="relative h-16 w-16 shrink-0 overflow-hidden border border-slate-700 bg-black group-hover:border-white">
                                        <img
                                            src={displayImageUrl}
                                            alt={template.alias}
                                            className="absolute inset-0 h-full w-full object-cover opacity-80 transition-opacity group-hover:opacity-100"
                                            style={imgStyle}
                                            referrerPolicy="no-referrer"
                                        />
                                    </div>

                                    <div className="flex min-w-0 flex-col justify-center">
                                        <div className={`truncate text-xs font-black ${mode === 'RECRUIT' ? 'text-cyan-400' : 'text-red-400'} group-hover:text-white`}>
                                            {template.alias}
                                        </div>
                                        <div className="truncate font-mono text-[9px] text-gray-500">{template.defaultName}</div>
                                        <div className="mt-1 flex flex-wrap items-center gap-1">
                                            <span className="inline-block w-fit border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-[8px] font-bold uppercase text-gray-400">
                                                {template.defaultClass}
                                            </span>
                                            {expansionLabel && (
                                                <span className="inline-block max-w-[120px] truncate border border-slate-700/70 bg-slate-950 px-1.5 py-0.5 text-[7px] font-mono uppercase text-slate-400">
                                                    {expansionLabel}
                                                </span>
                                            )}
                                            {cureCheck && (
                                                <span className={`inline-block border px-1.5 py-0.5 text-[7px] font-mono font-black uppercase ${cureCheck.allowed ? 'border-emerald-600/70 bg-emerald-950/60 text-emerald-300' : 'border-amber-600/70 bg-amber-950/60 text-amber-300'}`}>
                                                    {cureCheck.allowed
                                                        ? (language === 'es' ? 'CURABLE ✓' : 'CURABLE ✓')
                                                        : (language === 'es' ? 'FALTA CAJA VIVA' : 'NEEDS LIVING BOX')}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {isBlocked ? (
                                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/65 pointer-events-none px-2 text-center">
                                            <span className="border border-red-500/70 bg-slate-950/95 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-widest text-red-300">
                                                🔒 {isSilverSurferLocked
                                                    ? (language === 'es' ? 'ARCO CÓSMICO' : 'COSMIC ARC')
                                                    : (lockStatus.badgeEs ? (language === 'es' ? lockStatus.badgeEs : lockStatus.badgeEn) : (language === 'es' ? 'BLOQUEADO' : 'LOCKED'))}
                                            </span>
                                            {(lockStatus.subtitleEs || isSilverSurferLocked) && (
                                                <span className="mt-1 text-[7px] font-mono font-bold uppercase tracking-wider text-slate-300">
                                                    {isSilverSurferLocked
                                                        ? (language === 'es' ? 'DESBLOQUEO: MS1' : 'UNLOCK: MS1')
                                                        : (language === 'es' ? lockStatus.subtitleEs : lockStatus.subtitleEn)}
                                                </span>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100">
                                            <div className={`flex h-8 w-8 items-center justify-center text-lg font-bold text-black shadow-lg ${mode === 'RECRUIT' ? 'bg-cyan-600' : 'bg-red-600'}`}>
                                                {mode === 'RECRUIT' ? '+' : '!'}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}

                        {filteredTemplates.length === 0 && (
                            <div className="col-span-full flex flex-col items-center gap-3 py-10 text-center font-mono text-slate-400">
                                <span className="text-2xl text-cyan-500">◎</span>
                                <span className="text-xs uppercase tracking-wider">
                                    {onlyOwnedExpansions && totalIgnoringExpansionFilter > 0
                                        ? (language === 'es'
                                            ? `NO HAY REGISTROS EN TUS EXPANSIONES ACTIVAS, PERO HAY ${totalIgnoringExpansionFilter} EN OTRAS CAJAS.`
                                            : `NO MATCHES IN ACTIVE EXPANSIONS, BUT ${totalIgnoringExpansionFilter} EXIST IN OTHER BOXES.`)
                                        : (language === 'es'
                                            ? 'NO SE ENCONTRARON REGISTROS COMPATIBLES O YA POSEES ESTE AGENTE.'
                                            : 'NO COMPATIBLE RECORDS FOUND OR YOU ALREADY OWN THIS AGENT.')}
                                </span>
                                {onlyOwnedExpansions && totalIgnoringExpansionFilter > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => setOnlyOwnedExpansions(false)}
                                        className="border border-cyan-500 bg-cyan-950/50 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-cyan-200 hover:bg-cyan-400 hover:text-black transition-colors rounded-sm"
                                    >
                                        {language === 'es'
                                            ? `MOSTRAR TODAS LAS EXPANSIONES (${totalIgnoringExpansionFilter})`
                                            : `SHOW ALL EXPANSIONS (${totalIgnoringExpansionFilter})`}
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

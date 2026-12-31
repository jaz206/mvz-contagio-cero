import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { GameProvider, useGame } from './context/GameContext';
import { translations } from './translations';
import { LoginScreen } from './components/LoginScreen';
import { StoryMode } from './components/StoryMode';
import { IntroSequence } from './components/IntroSequence';
import { TutorialOverlay, GuideCampaignContext } from './components/TutorialOverlay';
import { USAMap } from './components/USAMap';
import { BunkerInterior } from './components/BunkerInterior';
import { hasMissionBiometricSlots } from './services/biometricScannerService';
import { MissionModal } from './components/MissionModal';
import { EventModal } from './components/EventModal';
import { MissionEditor } from './components/MissionEditor';
import { NewsTicker } from './components/NewsTicker';
import { ExpansionSelector } from './components/ExpansionSelector';
import { ExpansionConfigModal } from './components/ExpansionConfigModal';
import { AdminStaffPanel } from './components/AdminStaffPanel';
import { MissionControlPanel } from './components/MissionControlPanel';
import { RulesQuickRefModal } from './components/RulesQuickRefModal';
import { TabletopUtilityDrawer } from './components/TabletopUtilityDrawer';
import { LiberationCeremonyModal, LiberationCeremonyPayload } from './components/LiberationCeremonyModal';
import { ArgusNotificationProvider, dispatchArgusConfirm } from './context/ArgusNotificationContext';
import { NotFound } from './components/NotFound';
import { Mission, ZoneControlKey } from './types';
import { GAME_EXPANSIONS } from './data/gameContent';
import { GITHUB_ZOMBIE_LOGO_URL, GITHUB_SHIELD_LOGO_URL } from './services/characterGithubImageService';
import { isCosmicAudioEnabled, setCosmicAudioEnabled } from './services/cosmicAudioService';
import { computeGalactusEmergence } from './utils/cosmicStateMachine';
import { useViewportMode } from './hooks/useViewportMode';

const LOGO_SHIELD = GITHUB_SHIELD_LOGO_URL;
const LOGO_ZOMBIE = GITHUB_ZOMBIE_LOGO_URL;

const buildGroupedMissions = (
    missions: Mission[],
    completedMissionIds: Set<string>,
    factionStates: Record<string, Set<string>>
) => {
    const groups: Record<string, Mission[]> = {
        galactus: [],
        kingpin: [],
        shield_kingpin: [],
        magneto: [],
        shield_magneto: [],
        hulk: [],
        shield_hulk: [],
        doom: [],
        shield_doom: [],
        neutral: [],
        shield_neutral: []
    };

    const activeMissions = missions.filter((mission) => !completedMissionIds.has(mission.id));
    const getFactionForState = (stateName: string) => {
        if (factionStates.magneto?.has(stateName)) return 'magneto';
        if (factionStates.kingpin?.has(stateName)) return 'kingpin';
        if (factionStates.hulk?.has(stateName)) return 'hulk';
        if (factionStates.doom?.has(stateName)) return 'doom';
        return 'neutral';
    };

    activeMissions.forEach((mission) => {
        if (mission.type === 'GALACTUS') {
            groups.galactus.push(mission);
            return;
        }

        const faction = getFactionForState(mission.location.state);
        if (mission.type === 'SHIELD_BASE') {
            const key = `shield_${faction}`;
            if (groups[key]) groups[key].push(mission);
            else groups.shield_neutral.push(mission);
            return;
        }

        if (groups[faction]) groups[faction].push(mission);
        else groups.neutral.push(mission);
    });

    Object.keys(groups).forEach((key) => {
        groups[key].sort((a, b) => {
            const roleA = a.missionRole || 'PRIMARY';
            const roleB = b.missionRole || 'PRIMARY';
            if (roleA !== roleB) return roleA === 'PRIMARY' ? -1 : 1;
            return a.title.localeCompare(b.title, 'es');
        });
    });

    return groups;
};

const GameLayout: React.FC<{ children: React.ReactNode; publishedPreviewMode?: boolean; sidebarGroupedMissions?: Record<string, Mission[]>; hideSidebar?: boolean; onOpenGuide?: () => void }> = ({ children, publishedPreviewMode = false, sidebarGroupedMissions, hideSidebar = false, onOpenGuide }) => {
    const { state, actions } = useGame();
    const navigate = useNavigate();
    const location = useLocation();
    const { isMobile, isTablet } = useViewportMode();
    const useCompactMapShell = isMobile || isTablet;
    const [showUserMenu, setShowUserMenu] = React.useState(false);
    const [showRulesModal, setShowRulesModal] = React.useState(false);
    const [showTabletopDrawer, setShowTabletopDrawer] = React.useState(false);
    const [mobileMissionsOpen, setMobileMissionsOpen] = React.useState(false);
    const [mobileMissionFilter, setMobileMissionFilter] = React.useState<'STORY' | 'SHIELD'>('STORY');
    const [liberationPayload, setLiberationPayload] = React.useState<LiberationCeremonyPayload | null>(null);
    const [cosmicAudioOn, setCosmicAudioOn] = React.useState(() => isCosmicAudioEnabled());
    const prevZonesRef = React.useRef(state.controlledZones);
    const { lang, playerAlignment, completedMissionIds, isSaving, saveStatus, tickerMessage, worldStage, cosmicArc, staffPermissions, isFullAdmin } = state;

    React.useEffect(() => {
        const prev = prevZonesRef.current;
        const newlyLiberated = (['kingpin', 'magneto', 'doom', 'hulk'] as ZoneControlKey[]).find(
            (zone) => state.controlledZones[zone] && !prev[zone]
        );
        prevZonesRef.current = state.controlledZones;
        if (newlyLiberated && completedMissionIds.size > 0) {
            const allTriad = state.controlledZones.kingpin && state.controlledZones.magneto && state.controlledZones.doom;
            const remainingTriadZones = (['kingpin', 'magneto', 'doom'] as ZoneControlKey[]).filter(
                (z) => !state.controlledZones[z]
            );
            setLiberationPayload({ zone: newlyLiberated, allTriadLiberated: allTriad, remainingTriadZones });
        }
    }, [state.controlledZones, completedMissionIds.size]);

    const completedMissionObjects = React.useMemo(
        () => state.allMissions.filter((m) => completedMissionIds.has(m.id)),
        [state.allMissions, completedMissionIds]
    );
    const currentUserLabel = state.staffAccount?.displayName
        || state.staffAccount?.email
        || state.user?.displayName
        || state.user?.email
        || (state.isGuest ? 'MODO LOCAL' : 'SIN SESION');
    const groupedMissions = sidebarGroupedMissions || state.groupedMissions;

    const t = translations[lang];
    const alignmentKey = playerAlignment || 'ALIVE';
    const campaignMissionPool = state.allMissions.filter(
        (m) => m.type !== 'GALACTUS' && m.type !== 'SHIELD_BASE' && (!m.alignment || m.alignment === 'BOTH' || m.alignment === alignmentKey)
    );
    const totalMissions = campaignMissionPool.length;
    const completedCampaignCount = campaignMissionPool.filter((m) => completedMissionIds.has(m.id)).length;
    const progressPercentage = Math.min(100, Math.round((completedCampaignCount / Math.max(1, totalMissions)) * 100));
    const threatStatus = progressPercentage >= 90
        ? { label: lang === 'es' ? 'ESTABILIZADO' : 'STABILIZED', color: 'text-emerald-400', bg: 'bg-emerald-950/25' }
        : progressPercentage >= 60
            ? { label: lang === 'es' ? 'CONTENIDO' : 'CONTAINED', color: 'text-cyan-400', bg: 'bg-cyan-950/20' }
            : progressPercentage >= 25
                ? { label: lang === 'es' ? 'ELEVADO' : 'ELEVATED', color: 'text-amber-400', bg: 'bg-amber-950/20' }
                : { label: lang === 'es' ? 'CRÍTICO' : 'CRITICAL', color: 'text-red-500', bg: 'bg-red-950/20' };
    const circumference = 2 * Math.PI * 18;
    const strokeDashoffset = circumference - (progressPercentage / 100) * circumference;
    const canEditMissions = staffPermissions.missions.edit;
    const canDeleteMissions = staffPermissions.missions.delete;

    React.useEffect(() => {
        document.body.setAttribute('data-alignment', playerAlignment || 'ALIVE');
    }, [playerAlignment]);

    React.useEffect(() => {
        setShowUserMenu(false);
        setMobileMissionsOpen(false);
    }, [state.selectedMission, location.pathname]);

    const mobileStoryMissions = React.useMemo(() => {
        const list: { zoneKey: string; missions: Mission[] }[] = [];
        Object.entries(groupedMissions).forEach(([zoneKey, items]) => {
            if (zoneKey.startsWith('shield_') || items.length === 0) return;
            list.push({ zoneKey, missions: items });
        });
        return list;
    }, [groupedMissions]);

    const mobileShieldMissions = React.useMemo(() => {
        const list: { zoneKey: string; missions: Mission[] }[] = [];
        Object.entries(groupedMissions).forEach(([zoneKey, items]) => {
            if (!zoneKey.startsWith('shield_') || items.length === 0) return;
            list.push({ zoneKey, missions: items });
        });
        return list;
    }, [groupedMissions]);

    const activeStoryMissionCount = mobileStoryMissions.reduce((acc, g) => acc + g.missions.length, 0);
    const activeShieldMissionCount = mobileShieldMissions.reduce((acc, g) => acc + g.missions.length, 0);

    return (
        <div className="flex flex-col h-[100dvh] w-full font-sans overflow-hidden relative transition-colors duration-500">
            <MissionEditor
                isOpen={state.showMissionEditor}
                onClose={() => {
                    actions.setShowMissionEditor(false);
                    actions.setMissionToEdit(null);
                }}
                onSave={async () => {
                    actions.setCustomMissions(await import('./services/missionService').then((m) => m.getCustomMissions()));
                }}
                language={lang}
                initialData={state.missionToEdit}
                existingMissions={state.allMissions}
            />

            <AdminStaffPanel
                isOpen={state.showAdminPanel}
                onClose={() => actions.setShowAdminPanel(false)}
                currentAdminUid={state.staffAccount?.uid}
                introConfig={state.introConfig}
                onSaveIntroConfig={actions.handleSaveIntroConfig}
                storyConfig={state.storyConfig}
                onSaveStoryConfig={actions.handleSaveStoryConfig}
                missions={state.allMissions}
                zoneControlConfig={state.zoneControlConfig}
                onSaveZoneControlConfig={actions.handleSaveZoneControlConfig}
                omegaCylinders={state.omegaCylinders}
                onSetOmegaCylinders={(value) => void actions.persistOmegaCylinders(Math.max(0, Math.min(15, value)))}
            />

            <MissionControlPanel
                isOpen={state.showMissionControlPanel}
                onClose={() => actions.setShowMissionControlPanel(false)}
                language={lang}
                canCreate={staffPermissions.missions.create}
                canEdit={staffPermissions.missions.edit}
                canDelete={staffPermissions.missions.delete}
                isFullAdmin={isFullAdmin}
                onRepositoryUpdated={actions.setCustomMissions}
            />

            {state.activeGlobalEvent && (
                <EventModal
                    event={state.activeGlobalEvent}
                    isOpen={!!state.activeGlobalEvent}
                    onAcknowledge={actions.handleEventAcknowledge}
                    language={lang}
                    playerAlignment={playerAlignment}
                />
            )}

            {state.selectedMission && (
                <MissionModal
                    mission={state.selectedMission}
                    isOpen={!!state.selectedMission}
                    onClose={() => actions.setSelectedMission(null)}
                    onComplete={actions.handleMissionComplete}
                    onReactivate={actions.handleMissionReactivate}
                    language={lang}
                    isCompleted={completedMissionIds.has(state.selectedMission.id)}
                    canFindMoreVials={state.totalVialsFound < 15}
                    omegaCylinders={state.omegaCylinders}
                    cosmicArc={cosmicArc}
                    playerAlignment={playerAlignment}
                    campaignChoices={state.campaignChoices}
                    squadAliases={(state.heroes || []).filter((h) => h.status !== 'CAPTURED').map((h) => h.alias)}
                    hasBiometricSlots={hasMissionBiometricSlots(state.selectedMission.id)}
                    biometricAssignment={state.missionBiometrics[state.selectedMission.id]}
                    onDeployBiometrics={actions.handleDeployMissionBiometrics}
                    onRevealBiometricSlot={actions.handleRevealBiometricSlot}
                    hasDoomBotsModule={state.ownedExpansions.has('doombots_3d')}
                    isEditorMode={state.isEditorMode && !publishedPreviewMode}
                    onEdit={canEditMissions ? (mission) => {
                        actions.setMissionToEdit(mission);
                        actions.setShowMissionEditor(true);
                        actions.setSelectedMission(null);
                    } : undefined}
                    onDelete={canDeleteMissions ? actions.handleDeleteMission : undefined}
                />
            )}

            <ExpansionConfigModal
                isOpen={state.showExpansionConfig}
                onClose={() => actions.setShowExpansionConfig(false)}
                ownedExpansions={state.ownedExpansions}
                onToggle={actions.toggleExpansion}
                onToggleAll={actions.toggleAllExpansions}
                language={lang}
            />

            <RulesQuickRefModal
                isOpen={showRulesModal}
                onClose={() => setShowRulesModal(false)}
                language={lang}
                totalVialsFound={state.totalVialsFound}
                omegaCylinders={state.omegaCylinders}
                hasGalactusExpansion={state.ownedExpansions.has('galactus')}
                hasDoomBotsModule={state.ownedExpansions.has('doombots_3d')}
            />

            <TabletopUtilityDrawer
                isOpen={showTabletopDrawer}
                onClose={() => setShowTabletopDrawer(false)}
                language={lang}
                heroes={state.heroes}
                completedMissions={completedMissionObjects}
                omegaCylinders={state.omegaCylinders}
                totalVialsFound={state.totalVialsFound}
                controlledZones={state.controlledZones}
                cosmicArc={cosmicArc}
            />

            <LiberationCeremonyModal
                payload={liberationPayload}
                language={lang}
                playerAlignment={playerAlignment}
                onClose={() => setLiberationPayload(null)}
            />

            <header className="flex-none h-16 w-full max-w-full min-w-0 border-b border-cyan-900/50 bg-slate-900/40 backdrop-blur-md flex items-center justify-between gap-2 px-3 lg:px-5 z-30 relative overflow-visible">
                <div className="absolute top-0 left-0 w-full h-[1px] bg-cyan-500/20 animate-scanline" />

                <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink">
                    <div className={`w-8 h-8 sm:w-9 sm:h-9 shrink-0 border-2 ${playerAlignment === 'ZOMBIE' ? 'border-lime-600' : 'border-cyan-500'} rounded-full flex items-center justify-center overflow-hidden bg-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.4)] relative`}>
                        <img
                            src={playerAlignment === 'ZOMBIE' ? LOGO_ZOMBIE : LOGO_SHIELD}
                            alt="Logo"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-scan opacity-20 pointer-events-none" />
                    </div>
                    <div className="flex flex-col min-w-0">
                        <h1 className="text-[11px] sm:text-base lg:text-lg xl:text-xl font-black tracking-[0.11em] sm:tracking-[0.18em] xl:tracking-[0.22em] text-white leading-none drop-shadow-md truncate">{t.header.project}</h1>
                        <div className="flex items-center gap-2 mt-0.5">
                            <div className="text-[8px] sm:text-[9px] text-red-500 font-black tracking-wider sm:tracking-widest animate-pulse flex items-center gap-1 truncate">
                                <span className="w-1.5 h-1.5 bg-red-600 rounded-full shrink-0" /> {t.header.failure}
                            </div>
                            <span className="hidden 2xl:inline text-[8px] text-cyan-700 font-mono">SIGNAL_STRENGTH: 88%</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-1.5 lg:gap-2.5 shrink-0">
                    {isMobile && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 border border-cyan-700/70 bg-cyan-950/50 text-cyan-200 rounded-sm text-[10px] font-mono font-black tabular-nums">
                            🧪 {state.totalVialsFound}/15
                        </span>
                    )}
                    <div id="guide-header-tools" className="flex items-center gap-1.5 lg:gap-2">
                        <button
                            type="button"
                            onClick={() => setShowTabletopDrawer(true)}
                            className={`${isMobile ? 'hidden' : 'flex'} items-center gap-1.5 px-2.5 py-1.5 border border-amber-500/60 bg-amber-950/35 hover:bg-amber-900/45 text-amber-200 rounded-sm transition-colors text-[10px] font-mono font-black uppercase tracking-wider`}
                            title={lang === 'es' ? 'Abrir utilidades de mesa (Dado 1d6, Agarre, Ronda y Exportar Crónica)' : 'Open tabletop utilities'}
                        >
                            <span>🎲</span>
                            <span className="hidden sm:inline">{lang === 'es' ? 'MESA' : 'TABLE'}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setCosmicAudioOn(setCosmicAudioEnabled(!cosmicAudioOn))}
                            className={`${isMobile ? 'hidden' : 'flex'} items-center gap-1 px-2 py-1.5 border rounded-sm transition-colors text-[10px] font-mono font-black uppercase tracking-wider ${cosmicAudioOn ? 'border-fuchsia-500/70 bg-fuchsia-950/40 text-fuchsia-200 hover:bg-fuchsia-900/50' : 'border-slate-700 bg-slate-900/50 text-slate-400 hover:text-cyan-200 hover:border-cyan-700'}`}
                            title={lang === 'es' ? 'Activar/silenciar efectos de sonido cósmicos (Web Audio)' : 'Toggle cosmic Web Audio sound effects'}
                        >
                            <span>{cosmicAudioOn ? '🔊' : '🔇'}</span>
                            <span className="hidden 2xl:inline">SFX</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowRulesModal(true)}
                            className="flex items-center gap-1.5 px-2 md:px-2.5 py-1.5 border border-cyan-500/60 bg-cyan-950/40 hover:bg-cyan-900/50 text-cyan-200 rounded-sm transition-colors text-[10px] font-mono font-black uppercase tracking-widest shadow-[0_0_12px_rgba(6,182,212,0.18)]"
                            title={lang === 'es' ? 'Abrir referencia rápida de reglas Contagio Cero' : 'Open Contagio Cero quick rules'}
                        >
                            <span className="hidden md:inline w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                            <span className="md:hidden">📖</span>
                            <span className="hidden md:inline">{lang === 'es' ? 'REGLAS' : 'RULES'}</span>
                        </button>
                        {onOpenGuide && (
                            <button
                                type="button"
                                onClick={onOpenGuide}
                                className="flex items-center gap-1.5 px-2 md:px-2.5 py-1.5 border border-emerald-500/60 bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-200 rounded-sm transition-colors text-[10px] font-mono font-black uppercase tracking-widest shadow-[0_0_12px_rgba(16,185,129,0.18)]"
                                title={lang === 'es' ? 'Abrir guía de pantalla y situación actual de la historia' : 'Open interactive screen guide & current story status'}
                            >
                                <span className="font-black text-emerald-300">?</span>
                                <span className="hidden md:inline">{lang === 'es' ? 'GUÍA' : 'GUIDE'}</span>
                            </button>
                        )}
                    </div>
                    <button onClick={actions.toggleDimension} className={`hidden lg:flex items-center gap-2 px-2.5 py-1 border rounded-sm transition-all duration-300 ${playerAlignment === 'ZOMBIE' ? 'border-lime-600 bg-lime-900/20 text-lime-400 hover:bg-lime-900/40' : 'border-cyan-500/70 bg-cyan-900/20 text-cyan-300 hover:bg-cyan-900/40'}`}>
                        <span className={`text-[10px] font-mono font-black px-1.5 py-0.5 border ${playerAlignment === 'ZOMBIE' ? 'border-lime-500/60 bg-lime-950/60 text-lime-300' : 'border-cyan-400/60 bg-cyan-950/60 text-cyan-200'}`}>
                            {playerAlignment === 'ZOMBIE' ? 'ZOMBI' : 'HÉROE'}
                        </span>
                        <div className="hidden xl:flex flex-col items-start leading-none">
                            <span className="text-[7px] font-mono font-bold tracking-widest opacity-70">DIMENSIÓN</span>
                            <span className="text-[9px] font-mono font-bold">{playerAlignment === 'ZOMBIE' ? 'EARTH-Z' : 'EARTH-616'}</span>
                        </div>
                    </button>
                    <div className="text-right hidden 2xl:block">
                        <div className="text-[10px] text-cyan-600 font-bold">{t.header.biohazard}</div>
                        <div className="text-xs text-cyan-300 tracking-widest">{t.header.clearance}</div>
                    </div>
                    <div className="flex items-center gap-2 border-l border-cyan-900 pl-2.5 lg:pl-3">
                        <div className="hidden sm:flex flex-col items-end">
                            {isSaving ? (
                                <div className="text-[9px] font-bold tracking-widest text-yellow-500 animate-pulse">{t.header.saving}</div>
                            ) : saveStatus === 'ERROR' ? (
                                <div className="text-[9px] font-bold tracking-widest text-red-400">ERROR SYNC</div>
                            ) : (
                                <div className="text-[9px] font-bold tracking-widest text-emerald-500/80">{t.header.saved}</div>
                            )}
                        </div>
                        <button onClick={() => actions.setLang(lang === 'es' ? 'en' : 'es')} className={`${isMobile ? 'hidden' : 'inline-flex'} text-[11px] border border-cyan-700 px-2 py-1 hover:bg-cyan-900/50 transition-colors`}>
                            {lang.toUpperCase()}
                        </button>
                        <div className="hidden xl:flex flex-col items-end">
                            <span className="text-[7px] font-bold tracking-[0.25em] text-cyan-700 uppercase">
                                {lang === 'es' ? 'Sesión' : 'Session'}
                            </span>
                            <span className="max-w-[115px] truncate text-[10px] font-mono text-cyan-200" title={currentUserLabel}>
                                {currentUserLabel}
                            </span>
                        </div>
                        {isFullAdmin && (
                            <button onClick={() => actions.setShowAdminPanel(true)} className={`${isMobile ? 'hidden' : 'inline-flex'} text-[11px] bg-cyan-900/30 text-cyan-300 border border-cyan-700 px-2.5 py-1 hover:bg-cyan-900/50 transition-colors`}>
                                ADMIN
                            </button>
                        )}
                        <div className="relative">
                            <button
                                onClick={() => setShowUserMenu((prev) => !prev)}
                                className="text-[11px] bg-slate-900/60 text-cyan-200 border border-cyan-900 px-2.5 py-1 hover:bg-slate-800 transition-colors"
                                aria-label={lang === 'es' ? 'Menú de usuario' : 'User menu'}
                            >
                                {isMobile ? '☰' : (lang === 'es' ? 'USUARIO' : 'USER')}
                            </button>
                            {showUserMenu && (
                                <div className="absolute right-0 top-10 z-50 w-64 border border-cyan-900 bg-slate-950/95 shadow-2xl p-2 flex flex-col gap-2">
                                    {isMobile && (
                                        <div className="grid grid-cols-3 gap-1.5 border-b border-slate-800 pb-2">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    actions.toggleDimension();
                                                    setShowUserMenu(false);
                                                }}
                                                className={`py-1.5 text-[10px] font-mono font-black border rounded-sm ${playerAlignment === 'ZOMBIE' ? 'border-lime-500 text-lime-300 bg-lime-950/40' : 'border-cyan-500 text-cyan-200 bg-cyan-950/40'}`}
                                            >
                                                {playerAlignment === 'ZOMBIE' ? 'ZOMBI' : 'HÉROE'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => actions.setLang(lang === 'es' ? 'en' : 'es')}
                                                className="py-1.5 text-[10px] font-mono font-black border border-cyan-700 text-cyan-200 bg-slate-900 rounded-sm"
                                            >
                                                IDIOMA: {lang.toUpperCase()}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setCosmicAudioOn(setCosmicAudioEnabled(!cosmicAudioOn))}
                                                className={`py-1.5 text-[10px] font-mono font-black border rounded-sm ${cosmicAudioOn ? 'border-fuchsia-500 text-fuchsia-200 bg-fuchsia-950/40' : 'border-slate-700 text-slate-400 bg-slate-900'}`}
                                            >
                                                {cosmicAudioOn ? '🔊 SFX' : '🔇 SFX'}
                                            </button>
                                        </div>
                                    )}
                                    {(state.isGuest || isFullAdmin) && (
                                        <div className="border border-purple-900/60 bg-purple-950/20 p-2 space-y-1.5">
                                            <div className="flex items-center justify-between text-[9px] font-mono font-black uppercase tracking-wider text-purple-300">
                                                <span>{lang === 'es' ? 'Arco Cósmico (Test)' : 'Cosmic Arc (Test)'}</span>
                                                <span className="text-fuchsia-300">{Math.round(computeGalactusEmergence(cosmicArc) * 100)}%</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setShowUserMenu(false);
                                                    actions.handleAdvanceCosmicPreview();
                                                }}
                                                className="w-full text-[10px] font-mono font-black uppercase border border-fuchsia-400/80 bg-gradient-to-r from-purple-900/80 to-fuchsia-900/70 hover:brightness-110 text-white px-2 py-1.5 transition-all"
                                            >
                                                ▶ {lang === 'es' ? '+1 Paso Cósmico' : '+1 Cosmic Step'}
                                            </button>
                                            <div className="grid grid-cols-2 gap-1">
                                                {([
                                                    { stage: 'ANOMALY' as const, label: 'Anomalía', cls: 'border-amber-700 text-amber-300 hover:bg-amber-900/40' },
                                                    { stage: 'SURFER_HUNTING' as const, label: 'Surfer Caza', cls: 'border-lime-600 text-lime-200 hover:bg-lime-900/40' },
                                                    { stage: 'SURFER_DEPARTED' as const, label: 'Surfer Órbita', cls: 'border-purple-500 text-purple-200 hover:bg-purple-900/40' },
                                                    { stage: 'GALACTUS' as const, label: 'Galactus', cls: 'border-fuchsia-600 text-fuchsia-200 hover:bg-fuchsia-900/50' },
                                                    { stage: 'GALACTUS_DEFEATED' as const, label: 'Victoria', cls: 'border-emerald-600 text-emerald-200 hover:bg-emerald-900/40' },
                                                    { stage: 'NORMAL' as const, label: 'Normal', cls: 'border-slate-700 text-slate-300 hover:bg-slate-800' }
                                                ]).map((item) => (
                                                    <button
                                                        key={item.stage}
                                                        type="button"
                                                        onClick={() => {
                                                            setShowUserMenu(false);
                                                            actions.handlePreviewCosmicStage(item.stage);
                                                        }}
                                                        className={`text-[9px] font-mono font-bold uppercase border px-1.5 py-1 transition-colors ${item.cls}`}
                                                    >
                                                        {item.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    <button
                                        onClick={() => {
                                            setShowUserMenu(false);
                                            actions.setShowExpansionConfig(true);
                                        }}
                                        className="w-full text-left text-[11px] bg-cyan-900/20 text-cyan-300 border border-cyan-800 px-3 py-2 hover:bg-cyan-900/40 transition-colors"
                                    >
                                        {lang === 'es' ? 'Seleccionar expansiones' : 'Select expansions'}
                                    </button>
                                    <button
                                        onClick={async () => {
                                            setShowUserMenu(false);
                                            const confirmed = await dispatchArgusConfirm({
                                                variant: 'AMBER',
                                                code: 'REINICIO DE CAMPAÑA',
                                                title: lang === 'es' ? '¿Reiniciar campaña completa?' : 'Restart full campaign?',
                                                message: lang === 'es'
                                                    ? 'Esto borrará tu avance guardado, misiones completadas y Nevera Omega para empezar de nuevo desde la intro.'
                                                    : 'This will erase your saved progress, completed missions, and Omega Fridge to restart from the intro.',
                                                confirmText: lang === 'es' ? 'REINICIAR' : 'RESTART'
                                            });
                                            if (confirmed) {
                                                actions.handleRestartCampaign();
                                            }
                                        }}
                                        className="w-full text-left text-[11px] bg-amber-900/20 text-amber-300 border border-amber-800 px-3 py-2 hover:bg-amber-900/40 transition-colors"
                                    >
                                        {lang === 'es' ? 'Reiniciar partida' : 'Restart campaign'}
                                    </button>
                                    <button
                                        onClick={() => {
                                            setShowUserMenu(false);
                                            actions.handleLogout();
                                        }}
                                        className="w-full text-left text-[11px] bg-red-900/20 text-red-400 border border-red-900 px-3 py-2 hover:bg-red-900/40 transition-colors"
                                    >
                                        {t.header.logout}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            <div className="flex-1 flex overflow-hidden relative min-h-0">
                {!hideSidebar && !useCompactMapShell && (
                <aside className={`flex-none glass-panel border-r border-cyan-900/50 flex flex-col z-20 shadow-2xl overflow-hidden relative transition-all duration-300 ${state.isSidebarCollapsed ? 'w-12' : 'w-80'}`}>
                    <button onClick={() => actions.setIsSidebarCollapsed(!state.isSidebarCollapsed)} className="absolute top-1/2 -right-3 w-6 h-12 bg-cyan-900 border border-cyan-600 rounded-l flex items-center justify-center z-50 hover:bg-cyan-800 transition-colors" style={{ transform: 'translateY(-50%)' }}>
                        <span className="text-xs text-cyan-200">{state.isSidebarCollapsed ? '>' : '<'}</span>
                    </button>
                    {!state.isSidebarCollapsed ? (
                        <>
                            <div id="guide-sidebar-telemetry">
                                <div className={`px-4 py-3 border-b border-cyan-900/50 ${threatStatus.bg} flex justify-between items-center font-sans`}>
                                    <div className="flex flex-col">
                                        <span className="text-[9px] font-mono font-bold text-slate-400 tracking-[0.25em]">AMENAZA GLOBAL</span>
                                        <span className={`text-sm font-black tracking-tight ${threatStatus.color}`}>{threatStatus.label}</span>
                                        <span className="text-[10px] font-mono text-slate-400 tabular-nums mt-0.5">
                                            {completedCampaignCount}/{totalMissions} {lang === 'es' ? 'misiones' : 'missions'}
                                        </span>
                                    </div>
                                    <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 44 44">
                                            <circle cx="22" cy="22" r="18" stroke="#1e293b" strokeWidth="4" fill="transparent" />
                                            <circle cx="22" cy="22" r="18" stroke="#10b981" strokeWidth="4" fill="transparent" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} className="transition-all duration-1000 ease-out" />
                                        </svg>
                                        <span className="absolute text-[10px] font-mono font-bold text-emerald-400 tabular-nums">{progressPercentage}%</span>
                                    </div>
                                </div>

                                {/* Compact ARGUS Telemetry Strip: Omega Vials + Squad + Triad Status */}
                                <div className="px-3 py-2 border-b border-cyan-900/50 bg-slate-950/60 grid grid-cols-3 gap-1.5 font-mono text-[9px]">
                                    <div className="border border-cyan-900/50 bg-slate-900/60 px-2 py-1.5 flex flex-col items-center">
                                        <span className="text-slate-400 tracking-wider uppercase">VIALES</span>
                                        <span className="text-xs font-black text-cyan-300 tabular-nums">{state.totalVialsFound}/15</span>
                                    </div>
                                    <div className="border border-cyan-900/50 bg-slate-900/60 px-2 py-1.5 flex flex-col items-center">
                                        <span className="text-slate-400 tracking-wider uppercase">AESIR</span>
                                        <span className="text-xs font-black text-emerald-300 tabular-nums">{state.heroes.length}</span>
                                    </div>
                                    <div className="border border-cyan-900/50 bg-slate-900/60 px-1.5 py-1.5 flex flex-col items-center">
                                        <span className="text-slate-400 tracking-wider uppercase">TRÍADA</span>
                                        <div className="flex items-center gap-1 mt-0.5">
                                            <span title="Fisk" className={`w-3.5 h-3.5 text-[8px] font-black flex items-center justify-center rounded-sm border ${state.controlledZones.kingpin ? 'bg-emerald-500/30 border-emerald-400 text-emerald-200' : 'bg-purple-950/60 border-purple-500/60 text-purple-300'}`}>F</span>
                                            <span title="Magneto" className={`w-3.5 h-3.5 text-[8px] font-black flex items-center justify-center rounded-sm border ${state.controlledZones.magneto ? 'bg-emerald-500/30 border-emerald-400 text-emerald-200' : 'bg-red-950/60 border-red-500/60 text-red-300'}`}>M</span>
                                            <span title="Doom" className={`w-3.5 h-3.5 text-[8px] font-black flex items-center justify-center rounded-sm border ${state.controlledZones.doom ? 'bg-emerald-500/30 border-emerald-400 text-emerald-200' : 'bg-sky-950/60 border-sky-500/60 text-sky-300'}`}>D</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="p-3 border-b border-cyan-900/60">
                                <button id="tutorial-bunker-btn" onClick={() => navigate('/bunker')} aria-label={playerAlignment === 'ZOMBIE' ? 'NEXO COLMENA' : 'ACCESO BÚNKER ARGUS'} className={`w-full px-3.5 py-2.5 border flex items-center gap-3 transition-all duration-300 group relative overflow-hidden rounded-sm ${playerAlignment === 'ZOMBIE' ? 'border-lime-600/80 bg-lime-950/25 hover:bg-lime-900/35 text-lime-300' : 'border-cyan-500/70 bg-cyan-950/25 hover:bg-cyan-900/35 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.12)]'}`}>
                                    <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${playerAlignment === 'ZOMBIE' ? 'bg-[linear-gradient(45deg,transparent_25%,rgba(132,204,22,0.12)_50%,transparent_75%)]' : 'bg-[linear-gradient(45deg,transparent_25%,rgba(6,182,212,0.12)_50%,transparent_75%)]'} bg-[length:250%_250%] animate-[shimmer_2s_linear_infinite]`} />
                                    <img
                                        src={playerAlignment === 'ZOMBIE' ? LOGO_ZOMBIE : LOGO_SHIELD}
                                        alt={playerAlignment === 'ZOMBIE' ? 'ZOMBIE' : 'SHIELD'}
                                        className={`w-9 h-9 shrink-0 object-contain ${playerAlignment === 'ZOMBIE'
                                            ? 'drop-shadow-[0_0_10px_rgba(132,204,22,0.8)]'
                                            : 'drop-shadow-[0_0_10px_rgba(34,211,238,0.65)]'}`}
                                    />
                                    <div className="flex flex-col items-start text-left min-w-0 flex-1 relative z-10">
                                        <span className="text-[11px] font-mono font-black uppercase tracking-[0.16em] text-white group-hover:text-cyan-200 transition-colors">
                                            {playerAlignment === 'ZOMBIE' ? 'NEXO COLMENA' : 'BÚNKER ARGUS · OHIO'}
                                        </span>
                                        <span className="text-[9px] font-mono text-slate-400 truncate w-full">
                                            {playerAlignment === 'ZOMBIE'
                                                ? (lang === 'es' ? 'Horda y Acuerdo de Tronos →' : 'Horde & Throne Pact →')
                                                : (lang === 'es' ? `Nevera Omega (${state.omegaCylinders}) & Escuadrón →` : `Omega Fridge (${state.omegaCylinders}) & Squad →`)}
                                        </span>
                                    </div>
                                </button>
                            </div>
                            <div id="tutorial-sidebar-missions" className="flex-1 overflow-y-auto p-3 scrollbar-thin scrollbar-thumb-cyan-900">
                                <h4 className="text-[10px] font-bold text-cyan-600 uppercase mb-2 tracking-widest border-b border-cyan-900 pb-1">{t.sidebar.activeMissions}</h4>
                                <div className="space-y-1">
                                    {groupedMissions.galactus.length > 0 && (
                                        <div className="mb-2 border border-purple-600 bg-purple-900/20 animate-pulse">
                                            <div className="p-1 bg-purple-900/80 text-white text-[9px] font-black tracking-widest uppercase text-center">OMEGA</div>
                                            <div className="p-1">
                                                {groupedMissions.galactus.map((mission) => (
                                                    <div key={mission.id} onClick={() => actions.setSelectedMission(mission)} className="p-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-[10px] cursor-pointer text-center shadow-sm border border-purple-400 mb-1">
                                                        {mission.title}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {Object.entries(groupedMissions).map(([zoneKey, missions]) => {
                                        if (zoneKey === 'galactus' || missions.length === 0) return null;
                                        const isExpanded = state.expandedZones.has(zoneKey);
                                        const factionLabel = (() => {
                                            if (zoneKey.startsWith('shield_')) {
                                                const baseFaction = zoneKey.replace('shield_', '');
                                                const baseName = t.factions[baseFaction as keyof typeof t.factions]?.name || baseFaction.toUpperCase();
                                                return `S.H.I.E.L.D. (${baseName})`;
                                            }
                                            return t.factions[zoneKey as keyof typeof t.factions]?.name || zoneKey.toUpperCase();
                                        })();
                                        const isBlocked = worldStage === 'GALACTUS' && cosmicArc.galactusPostponeRemaining === 0;
                                        const zoneAccent = zoneKey.includes('kingpin')
                                            ? 'border-l-purple-500 text-purple-300'
                                            : zoneKey.includes('magneto')
                                                ? 'border-l-red-500 text-red-300'
                                                : zoneKey.includes('doom')
                                                    ? 'border-l-sky-400 text-sky-300'
                                                    : zoneKey.includes('hulk')
                                                        ? 'border-l-lime-500 text-lime-300'
                                                        : 'border-l-cyan-500 text-cyan-300';

                                        return (
                                            <div key={zoneKey} className={`mb-2 border border-slate-800/90 bg-slate-900/40 rounded-sm overflow-hidden ${isBlocked ? 'opacity-40 pointer-events-none grayscale' : ''}`}>
                                                <button type="button" onClick={() => actions.toggleZone(zoneKey)} className={`w-full flex justify-between items-center px-2.5 py-2 bg-slate-900/90 hover:bg-slate-800/90 transition-colors border-b border-slate-800/80 border-l-2 ${zoneAccent}`}>
                                                    <span className="text-[10px] font-mono font-black uppercase tracking-wider truncate pr-2">{factionLabel}</span>
                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                        <span className="text-[9px] bg-slate-950/80 text-slate-200 px-1.5 py-0.5 rounded-sm font-mono border border-slate-700 tabular-nums">{missions.length}</span>
                                                        <span className={`text-[9px] text-slate-400 transform transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>▾</span>
                                                    </div>
                                                </button>
                                                {isExpanded && (
                                                    <div className="p-1.5 space-y-1.5 animate-fade-in bg-slate-950/35">
                                                        {missions.map((mission) => {
                                                            const isShield = mission.type === 'SHIELD_BASE';
                                                            const isIntro = mission.type === 'INTRODUCTORY';
                                                            const isBoss = Boolean(mission.type && mission.type.startsWith('BOSS'));
                                                            const isOptional = (mission.missionRole || 'PRIMARY') === 'OPTIONAL';
                                                            const codeMatch = (mission.title || '').match(/^([A-Z]{2,4}\d+)\s*:\s*(.+)$/i);
                                                            const missionCode = codeMatch ? codeMatch[1].toUpperCase() : null;
                                                            const missionName = codeMatch ? codeMatch[2] : (mission.title || 'UNKNOWN MISSION');

                                                            let borderClass = 'border-yellow-500/25 bg-slate-900/60 hover:bg-yellow-950/25 hover:border-yellow-400/50';
                                                            let barClass = 'bg-yellow-400';
                                                            let codeClass = 'bg-yellow-950/60 border-yellow-500/50 text-yellow-200';

                                                            if (isBoss) {
                                                                borderClass = 'border-purple-500/45 bg-purple-950/25 hover:bg-purple-900/40 hover:border-purple-400';
                                                                barClass = 'bg-purple-400';
                                                                codeClass = 'bg-purple-950/80 border-purple-400/70 text-purple-200';
                                                            } else if (isShield) {
                                                                borderClass = 'border-cyan-500/35 bg-cyan-950/20 hover:bg-cyan-900/35';
                                                                barClass = 'bg-cyan-400';
                                                                codeClass = 'bg-cyan-950/70 border-cyan-500/50 text-cyan-200';
                                                            } else if (isIntro) {
                                                                borderClass = 'border-emerald-500/35 bg-emerald-950/20 hover:bg-emerald-900/35';
                                                                barClass = 'bg-emerald-400';
                                                                codeClass = 'bg-emerald-950/70 border-emerald-500/50 text-emerald-200';
                                                            } else if (isOptional) {
                                                                borderClass = 'border-amber-500/30 bg-amber-950/15 hover:bg-amber-950/35';
                                                                barClass = 'bg-amber-400';
                                                                codeClass = 'bg-amber-950/70 border-amber-500/50 text-amber-200';
                                                            }

                                                            return (
                                                                <div key={mission.id} onClick={() => actions.handleMissionSelect(mission)} className={`p-2 border cursor-pointer transition-all group relative overflow-hidden rounded-sm ${borderClass}`}>
                                                                    <div className={`absolute left-0 top-0 bottom-0 w-1 ${barClass} group-hover:w-1.5 transition-all`} />
                                                                    <div className="pl-2 flex flex-col gap-1">
                                                                        <div className="flex items-center justify-between gap-1.5">
                                                                            {missionCode ? (
                                                                                <span className={`text-[9px] font-mono font-black px-1.5 py-0.5 border rounded-sm tracking-wider ${codeClass}`}>
                                                                                    {missionCode}
                                                                                </span>
                                                                            ) : <span />}
                                                                            <div className="flex items-center gap-1 shrink-0">
                                                                                {mission.guaranteedCureVial ? (
                                                                                    <span className="text-[8px] font-mono font-black uppercase border border-cyan-500/60 bg-cyan-950/60 text-cyan-200 px-1 py-0.5 rounded-sm" title="Vial de Cura garantizado">
                                                                                        VIAL
                                                                                    </span>
                                                                                ) : (mission.cureVialChance || 0) > 0 ? (
                                                                                    <span className="text-[8px] font-mono font-black uppercase border border-amber-500/60 bg-amber-950/50 text-amber-200 px-1 py-0.5 rounded-sm" title={`Probabilidad de Vial: ${mission.cureVialChance}%`}>
                                                                                        {mission.cureVialChance}%
                                                                                    </span>
                                                                                ) : null}
                                                                                {isBoss && (
                                                                                    <span className="text-[8px] font-mono font-black uppercase border border-purple-400/70 bg-purple-950/70 text-purple-200 px-1 py-0.5 rounded-sm">
                                                                                        JEFE
                                                                                    </span>
                                                                                )}
                                                                                <span className={`text-[8px] font-mono font-black uppercase border px-1 py-0.5 rounded-sm ${isOptional ? 'border-amber-600/70 text-amber-300 bg-amber-950/40' : 'border-sky-700/70 text-sky-300 bg-sky-950/40'}`}>
                                                                                    {isOptional ? 'OP' : 'PR'}
                                                                                </span>
                                                                            </div>
                                                                        </div>
                                                                        <div className="text-[11px] font-bold text-slate-100 group-hover:text-white uppercase tracking-wide leading-snug line-clamp-2">
                                                                            {missionName}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center py-4 gap-4 h-full">
                            <div className="w-8 h-8 rounded-full border-2 border-red-600 flex items-center justify-center bg-red-900/20 animate-pulse" title="Nivel de amenaza: CRÍTICO">
                                <span className="text-xs">!</span>
                            </div>
                            <button onClick={() => navigate('/bunker')} className="w-8 h-8 rounded border border-cyan-500 flex items-center justify-center hover:bg-cyan-900/50 text-cyan-300" title="Bunker">
                                <span className="text-xs">B</span>
                            </button>
                        </div>
                    )}
                </aside>
                )}

                <main id="guide-map-canvas" className="flex-1 relative bg-slate-950 overflow-hidden">{children}</main>

                {/* MOBILE FULL-SCREEN MISSIONS SHEET (< 768px) */}
                {useCompactMapShell && mobileMissionsOpen && (
                    <div className="absolute inset-0 z-40 flex flex-col bg-[#030916]/98 backdrop-blur-md font-mono animate-fade-in">
                        <div className="px-4 py-3 border-b border-cyan-900/60 bg-slate-900/70 flex items-center justify-between gap-2 shrink-0">
                            <div>
                                <div className="text-[9px] font-black uppercase tracking-[0.22em] text-cyan-400">
                                    {lang === 'es' ? 'DIRECTORIO TÁCTICO' : 'TACTICAL DIRECTORY'}
                                </div>
                                <div className="text-xs font-black text-white">
                                    {completedCampaignCount}/{totalMissions} {lang === 'es' ? 'misiones historia' : 'story missions'} · <span className={threatStatus.color}>{threatStatus.label}</span>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setMobileMissionsOpen(false)}
                                className="px-2.5 py-1 border border-slate-700 bg-slate-950 text-slate-300 text-xs font-black rounded-sm"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Story vs S.H.I.E.L.D. Segmented Filter */}
                        <div className="grid grid-cols-2 gap-2 px-4 py-2.5 border-b border-slate-800 bg-slate-950/80 shrink-0">
                            <button
                                type="button"
                                onClick={() => setMobileMissionFilter('STORY')}
                                className={`py-2 text-[10px] font-black uppercase tracking-wider border rounded-sm transition-colors ${
                                    mobileMissionFilter === 'STORY'
                                        ? 'border-yellow-400 bg-yellow-950/40 text-yellow-200'
                                        : 'border-slate-800 bg-slate-900/60 text-slate-400'
                                }`}
                            >
                                ◆ {lang === 'es' ? 'HISTORIA' : 'STORY'} ({activeStoryMissionCount})
                            </button>
                            <button
                                type="button"
                                onClick={() => setMobileMissionFilter('SHIELD')}
                                className={`py-2 text-[10px] font-black uppercase tracking-wider border rounded-sm transition-colors ${
                                    mobileMissionFilter === 'SHIELD'
                                        ? 'border-cyan-400 bg-cyan-950/45 text-cyan-200'
                                        : 'border-slate-800 bg-slate-900/60 text-slate-400'
                                }`}
                            >
                                ⬡ S.H.I.E.L.D. ({activeShieldMissionCount})
                            </button>
                        </div>

                        {/* Mobile Touch Mission Cards */}
                        <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
                            {(mobileMissionFilter === 'STORY' ? mobileStoryMissions : mobileShieldMissions).map(({ zoneKey, missions }) => {
                                const baseFaction = zoneKey.replace('shield_', '');
                                const factionLabel = zoneKey === 'galactus'
                                    ? 'EVENTO OMEGA // GALACTUS'
                                    : (t.factions[baseFaction as keyof typeof t.factions]?.name || baseFaction.toUpperCase());
                                return (
                                    <div key={zoneKey} className="space-y-1.5">
                                        <div className="text-[9.5px] font-black uppercase tracking-wider text-slate-400 px-1 flex items-center justify-between">
                                            <span>{factionLabel}</span>
                                            <span className="text-slate-500">{missions.length}</span>
                                        </div>
                                        {missions.map((mission) => {
                                            const isShield = mission.type === 'SHIELD_BASE';
                                            const isBoss = Boolean(mission.type && mission.type.startsWith('BOSS'));
                                            return (
                                                <button
                                                    key={mission.id}
                                                    type="button"
                                                    onClick={() => {
                                                        setMobileMissionsOpen(false);
                                                        actions.handleMissionSelect(mission);
                                                    }}
                                                    className={`w-full text-left p-3.5 border rounded-sm transition-colors ${
                                                        isBoss
                                                            ? 'border-purple-500/60 bg-purple-950/30 text-white'
                                                            : isShield
                                                                ? 'border-cyan-500/45 bg-cyan-950/25 text-white'
                                                                : 'border-yellow-500/45 bg-slate-900/80 text-white'
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between gap-2 mb-1">
                                                        <span className="text-[9.5px] font-black text-slate-400 uppercase">
                                                            {mission.location.state} · {mission.threatLevel}
                                                        </span>
                                                        <div className="flex items-center gap-1 shrink-0">
                                                            {mission.guaranteedCureVial ? (
                                                                <span className="text-[8.5px] font-black border border-cyan-400/70 bg-cyan-950/70 text-cyan-200 px-1.5 py-0.5 rounded-sm">VIAL</span>
                                                            ) : (mission.cureVialChance || 0) > 0 ? (
                                                                <span className="text-[8.5px] font-black border border-amber-400/70 bg-amber-950/70 text-amber-200 px-1.5 py-0.5 rounded-sm">VIAL {mission.cureVialChance}%</span>
                                                            ) : null}
                                                        </div>
                                                    </div>
                                                    <div className="text-xs font-black uppercase tracking-wide leading-snug">
                                                        {mission.title}
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {(!isMobile || tickerMessage) && (
                <NewsTicker alignment={playerAlignment || 'ALIVE'} worldStage={worldStage} urgentMessage={tickerMessage} controlledZones={state.controlledZones} />
            )}

            {/* MOBILE / TABLET BOTTOM NAVIGATION BAR (4 Thumb Tabs · Native App Feel) */}
            {useCompactMapShell && (
                <nav
                    aria-label={lang === 'es' ? 'Navegación móvil' : 'Mobile navigation'}
                    className="flex-none grid grid-cols-4 border-t border-cyan-900/70 bg-[#040a18]/98 backdrop-blur-md z-40 font-mono"
                    style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
                >
                    <button
                        type="button"
                        onClick={() => {
                            setMobileMissionsOpen(false);
                            if (location.pathname !== '/map') navigate('/map');
                        }}
                        className={`flex flex-col items-center justify-center py-2.5 gap-0.5 text-[9.5px] font-black uppercase tracking-wider transition-colors ${
                            location.pathname === '/map' && !mobileMissionsOpen
                                ? (playerAlignment === 'ZOMBIE' ? 'text-lime-300 bg-lime-950/35 border-t-2 border-lime-400' : 'text-cyan-300 bg-cyan-950/35 border-t-2 border-cyan-400')
                                : 'text-slate-400 border-t-2 border-transparent'
                        }`}
                    >
                        <span className="text-sm leading-none">🗺️</span>
                        <span>{lang === 'es' ? 'MAPA' : 'MAP'}</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            if (location.pathname !== '/map') {
                                navigate('/map');
                                setMobileMissionsOpen(true);
                            } else {
                                setMobileMissionsOpen((prev) => !prev);
                            }
                        }}
                        className={`relative flex flex-col items-center justify-center py-2.5 gap-0.5 text-[9.5px] font-black uppercase tracking-wider transition-colors ${
                            mobileMissionsOpen
                                ? 'text-yellow-300 bg-yellow-950/30 border-t-2 border-yellow-400'
                                : 'text-slate-400 border-t-2 border-transparent'
                        }`}
                    >
                        <span className="text-sm leading-none">📋</span>
                        <span>{lang === 'es' ? 'MISIONES' : 'OPS'}</span>
                        {activeStoryMissionCount > 0 && (
                            <span className="absolute top-1.5 right-3 min-w-[16px] h-4 px-1 rounded-full bg-yellow-400 text-slate-950 text-[8.5px] font-black flex items-center justify-center">
                                {activeStoryMissionCount}
                            </span>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setMobileMissionsOpen(false);
                            navigate('/bunker');
                        }}
                        className={`flex flex-col items-center justify-center py-2.5 gap-0.5 text-[9.5px] font-black uppercase tracking-wider transition-colors ${
                            location.pathname === '/bunker'
                                ? (playerAlignment === 'ZOMBIE' ? 'text-lime-300 bg-lime-950/35 border-t-2 border-lime-400' : 'text-cyan-300 bg-cyan-950/35 border-t-2 border-cyan-400')
                                : 'text-slate-400 border-t-2 border-transparent'
                        }`}
                    >
                        <span className="text-sm leading-none">🛡️</span>
                        <span>{playerAlignment === 'ZOMBIE' ? 'COLMENA' : 'BÚNKER'}</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setMobileMissionsOpen(false);
                            setShowTabletopDrawer(true);
                        }}
                        className="flex flex-col items-center justify-center py-2.5 gap-0.5 text-[9.5px] font-black uppercase tracking-wider text-amber-300/90 border-t-2 border-transparent active:bg-amber-950/35"
                    >
                        <span className="text-sm leading-none">🎲</span>
                        <span>{lang === 'es' ? 'MESA' : 'TABLE'}</span>
                    </button>
                </nav>
            )}
        </div>
    );
};

const TutorialRouteTrigger: React.FC<{ onTrigger: () => void }> = ({ onTrigger }) => {
    const navigate = useNavigate();
    React.useEffect(() => {
        onTrigger();
        navigate('/map', { replace: true });
    }, [navigate, onTrigger]);
    return null;
};

const GameContent: React.FC = () => {
    const { state, actions } = useGame();
    const navigate = useNavigate();
    const location = useLocation();
    const [previewPublishedMode, setPreviewPublishedMode] = React.useState(false);
    const [showGuideOverlay, setShowGuideOverlay] = React.useState(false);
    const { loading, loadingAuth, lang, playerAlignment, heroes, completedMissionIds, omegaCylinders, worldStage, isEditorMode, surferTurnCount, isFullAdmin, staffPermissions } = state;
    const routeAlignment = (location.state as { alignment?: 'ALIVE' | 'ZOMBIE' } | null)?.alignment || null;
    const storedAlignmentRaw = state.user
        ? localStorage.getItem(`shield_alignment_${state.user.uid}`)
        : localStorage.getItem('shield_alignment_guest');
    const storedAlignment = (storedAlignmentRaw === 'ALIVE' || storedAlignmentRaw === 'ZOMBIE') ? storedAlignmentRaw : null;
    const effectiveAlignment = playerAlignment || routeAlignment || storedAlignment;
    const missingAlignmentFallback = (state.user || state.isGuest) ? '/story' : '/';

    const canCreateMissions = staffPermissions.missions.create;
    const canManageMissions = staffPermissions.missions.view || staffPermissions.missions.create || staffPermissions.missions.edit || staffPermissions.missions.delete;
    const tutorialKey = state.user ? `shield_tutorial_seen_${state.user.uid}` : 'shield_tutorial_seen_guest';
    const hasSeenTutorial = !!localStorage.getItem(tutorialKey);
    const hasCompletedIntroMission = !!(state.introMission && completedMissionIds.has(state.introMission.id));
    const currentFlowStep = state.user
        ? localStorage.getItem(`shield_flow_step_${state.user.uid}`)
        : localStorage.getItem('shield_flow_step_guest');
    const setupExitRoute = currentFlowStep === 'mission0'
        ? '/mission0'
        : currentFlowStep === 'tutorial'
            ? '/tutorial'
            : currentFlowStep === 'map'
                ? '/map'
                : '/intro';
    const shouldSkipSetup = !!effectiveAlignment
        && heroes.length > 0
        && (state.isStartingCampaign
            || currentFlowStep === 'intro'
            || currentFlowStep === 'mission0'
            || currentFlowStep === 'tutorial'
            || currentFlowStep === 'map');
    const isPublishedPreviewActive = isEditorMode && previewPublishedMode;
    const publishedViewMissions = React.useMemo(
        () => state.visibleMissions.filter((mission) => (mission.status || 'PUBLISHED') === 'PUBLISHED'),
        [state.visibleMissions]
    );
    const mapMissions = isPublishedPreviewActive ? publishedViewMissions : state.visibleMissions;
    const bunkerCompletedMissions = React.useMemo(() => {
        const list: Mission[] = [];
        const seen = new Set<string>();

        if (state.introMission && completedMissionIds.has(state.introMission.id)) {
            list.push(state.introMission);
            seen.add(state.introMission.id);
        }

        state.allMissions.forEach((mission) => {
            if (!mission?.id || !completedMissionIds.has(mission.id) || seen.has(mission.id)) return;
            seen.add(mission.id);
            list.push(mission);
        });

        return list;
    }, [completedMissionIds, state.allMissions, state.introMission]);
    const bunkerMissions = mapMissions.filter((mission) => mission && !completedMissionIds.has(mission.id));
    const sidebarGroupedMissions = React.useMemo(
        () => buildGroupedMissions(mapMissions, completedMissionIds, state.FACTION_STATES),
        [mapMissions, completedMissionIds, state.FACTION_STATES]
    );

    React.useEffect(() => {
        if (location.pathname === '/setup' && routeAlignment && playerAlignment !== routeAlignment) {
            actions.setPlayerAlignment(routeAlignment);
        }
    }, [actions, location.pathname, playerAlignment, routeAlignment]);

    React.useEffect(() => {
        if (!isEditorMode) {
            setPreviewPublishedMode(false);
        }
    }, [isEditorMode]);

    React.useEffect(() => {
        if (
            isPublishedPreviewActive
            && state.selectedMission
            && (state.selectedMission.status || 'PUBLISHED') !== 'PUBLISHED'
        ) {
            actions.setSelectedMission(null);
        }
    }, [actions, isPublishedPreviewActive, state.selectedMission]);

    const openInteractiveGuide = React.useCallback(() => {
        actions.setIsSidebarCollapsed(false);
        setShowGuideOverlay(true);
    }, [actions]);

    const closeInteractiveGuide = React.useCallback(() => {
        localStorage.setItem(tutorialKey, 'true');
        setShowGuideOverlay(false);
        void actions.syncCampaignMeta(effectiveAlignment || 'ALIVE', 'map');
        if (location.pathname !== '/map') {
            navigate('/map');
        }
    }, [actions, effectiveAlignment, location.pathname, navigate, tutorialKey]);

    const guideCampaignContext = React.useMemo<GuideCampaignContext>(() => {
        const alignKey = effectiveAlignment || 'ALIVE';
        const pool = state.allMissions.filter(
            (m) => m.type !== 'GALACTUS' && m.type !== 'SHIELD_BASE' && (!m.alignment || m.alignment === 'BOTH' || m.alignment === alignKey)
        );
        const completedCount = pool.filter((m) => completedMissionIds.has(m.id)).length;
        const capturedCount = alignKey === 'ZOMBIE'
            ? 0
            : heroes.filter((h) => h.status === 'CAPTURED' || /\(Z\)/i.test(h.alias || '')).length;
        const squadCount = alignKey === 'ZOMBIE' ? heroes.length : Math.max(0, heroes.length - capturedCount);

        return {
            playerAlignment: alignKey,
            completedCount,
            totalMissions: pool.length,
            omegaCylinders,
            totalVialsFound: state.totalVialsFound,
            squadCount,
            capturedCount,
            controlledZones: state.controlledZones,
            worldStage,
            hasCompletedIntro0: hasCompletedIntroMission
        };
    }, [
        completedMissionIds,
        effectiveAlignment,
        hasCompletedIntroMission,
        heroes,
        omegaCylinders,
        state.allMissions,
        state.controlledZones,
        state.totalVialsFound,
        worldStage
    ]);

    if (loading || loadingAuth) {
        return <div className="bg-slate-950 text-cyan-500 h-screen flex items-center justify-center font-mono">LOADING SHIELD OS...</div>;
    }

    return (
        <>
        <Routes>
            <Route
                path="/"
                element={(
                    <LoginScreen
                        onLocalAccess={actions.handleGuestLogin}
                        language={lang}
                        setLanguage={actions.setLang}
                        authError={state.authError}
                        onClearAuthError={() => actions.setAuthError(null)}
                    />
                )}
            />

            <Route path="/story" element={<StoryMode language={lang} slides={state.storyConfig.slides} onComplete={actions.handleStoryChoice} onSkip={() => { actions.setStartStoryAtChoice(true); void actions.syncCampaignMeta(playerAlignment || null, 'story'); navigate('/story', { replace: true }); }} startAtChoice={state.startStoryAtChoice} />} />

            <Route path="/setup" element={effectiveAlignment ? (shouldSkipSetup ? <Navigate to={setupExitRoute} replace /> : <ExpansionSelector language={lang} playerAlignment={effectiveAlignment} onConfirm={actions.handleExpansionConfirm} onBack={() => { actions.setPlayerAlignment(null); actions.setStartStoryAtChoice(true); void actions.syncCampaignMeta(null, 'story'); navigate('/story'); }} ownedExpansions={state.ownedExpansions} onToggleExpansion={actions.toggleExpansion} onToggleAllExpansions={actions.toggleAllExpansions} />) : <Navigate to={missingAlignmentFallback} replace />} />

            <Route path="/intro" element={effectiveAlignment ? <IntroSequence language={lang} playerAlignment={effectiveAlignment} slides={effectiveAlignment === 'ZOMBIE' ? state.introConfig.zombie : state.introConfig.alive} onComplete={() => { actions.setIsStartingCampaign(false); if (state.introMission && !hasCompletedIntroMission) { void actions.syncCampaignMeta(effectiveAlignment, 'mission0'); navigate('/mission0'); } else if (!hasSeenTutorial) { void actions.syncCampaignMeta(effectiveAlignment, 'tutorial'); navigate('/tutorial'); } else { void actions.syncCampaignMeta(effectiveAlignment, 'map'); navigate('/map'); } }} /> : <Navigate to={missingAlignmentFallback} replace />} />

            <Route path="/mission0" element={(effectiveAlignment && state.introMission) ? <MissionModal mission={state.introMission} isOpen={true} onClose={() => { void actions.syncCampaignMeta(effectiveAlignment, 'map'); navigate('/map'); }} onComplete={async (_missionId, reward) => { await actions.handleMissionComplete(state.introMission!.id, reward); if (reward?.keepModalOpen) return; void actions.syncCampaignMeta(effectiveAlignment, hasSeenTutorial ? 'map' : 'tutorial'); navigate(hasSeenTutorial ? '/map' : '/tutorial'); }} language={lang} isCompleted={hasCompletedIntroMission} canFindMoreVials={state.totalVialsFound < 15} campaignChoices={state.campaignChoices} squadAliases={heroes.filter((h) => h.status !== 'CAPTURED').map((h) => h.alias)} hasBiometricSlots={hasMissionBiometricSlots(state.introMission.id)} biometricAssignment={state.missionBiometrics[state.introMission.id]} onDeployBiometrics={actions.handleDeployMissionBiometrics} onRevealBiometricSlot={actions.handleRevealBiometricSlot} /> : <Navigate to="/map" />} />

            <Route
                path="/map"
                element={
                    <GameLayout publishedPreviewMode={isPublishedPreviewActive} sidebarGroupedMissions={sidebarGroupedMissions} onOpenGuide={openInteractiveGuide}>
                        <USAMap language={lang} missions={mapMissions} completedMissionIds={completedMissionIds} onMissionComplete={actions.handleMissionComplete} onMissionSelect={actions.handleMissionSelect} onBunkerClick={() => navigate('/bunker')} factionStates={state.FACTION_STATES} playerAlignment={playerAlignment} worldStage={worldStage} surferTurnCount={surferTurnCount} cosmicArc={state.cosmicArc} revealEpoch={state.revealEpoch} onPostponeGalactus={actions.handlePostponeGalactus} controlledZones={state.controlledZones} />
                        {isEditorMode && canManageMissions && (
                            <div className="absolute top-20 right-4 z-50 flex flex-col gap-2 bg-slate-900/95 p-4 border border-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.3)] rounded-sm min-w-[220px] max-h-[80vh] overflow-y-auto scrollbar-thin scrollbar-thumb-cyan-700">
                                <h3 className="text-xs font-bold text-cyan-400 border-b border-cyan-800 pb-1 mb-2 tracking-widest uppercase">
                                    {isFullAdmin ? 'Admin' : 'Editor'} Misiones
                                </h3>
                                <button
                                    onClick={() => setPreviewPublishedMode((prev) => !prev)}
                                    className={`${isPublishedPreviewActive ? 'bg-emerald-900/50 hover:bg-emerald-800 text-emerald-200 border-emerald-700' : 'bg-slate-900/60 hover:bg-slate-800 text-slate-100 border-slate-700'} text-[10px] font-bold py-2 px-3 border uppercase tracking-wider transition-colors`}
                                >
                                    {isPublishedPreviewActive ? 'Volver a admin' : 'Modo publicado'}
                                </button>
                                {canCreateMissions && (
                                    <button onClick={() => actions.setShowMissionEditor(true)} className="bg-cyan-900/50 hover:bg-cyan-800 text-cyan-200 text-[10px] font-bold py-2 px-3 border border-cyan-700 uppercase tracking-wider transition-colors">
                                        + Crear Mision
                                    </button>
                                )}
                                <button onClick={() => actions.setShowMissionControlPanel(true)} className="bg-slate-900/60 hover:bg-slate-800 text-slate-100 text-[10px] font-bold py-2 px-3 border border-slate-700 uppercase tracking-wider transition-colors">
                                    Panel Misiones
                                </button>
                                {isFullAdmin && (
                                    <button onClick={() => actions.setShowAdminPanel(true)} className="bg-purple-900/50 hover:bg-purple-800 text-purple-200 text-[10px] font-bold py-2 px-3 border border-purple-700 uppercase tracking-wider transition-colors">
                                        Gestionar Editores
                                    </button>
                                )}
                                <div className="h-px bg-cyan-900 my-1" />
                                <div className={`text-[9px] font-mono text-center border px-2 py-2 ${isPublishedPreviewActive ? 'border-emerald-700 text-emerald-300 bg-emerald-950/20' : 'border-cyan-900 text-cyan-400 bg-black/20'}`}>
                                    {isPublishedPreviewActive ? 'Viendo modo publicado' : 'Viendo modo admin/editor'}
                                </div>
                                <div className="text-[9px] text-cyan-400 font-mono text-center">
                                    Borrado: {staffPermissions.missions.delete ? 'ACTIVO' : 'SOLO ADMIN'}
                                </div>
                                {isFullAdmin && (
                                    <>
                                        <button onClick={() => actions.handleSimulateProgress(5)} className="bg-emerald-900/50 hover:bg-emerald-800 text-emerald-200 text-[10px] font-bold py-2 px-3 border border-emerald-700 uppercase tracking-wider transition-colors">
                                            +5 Misiones
                                        </button>
                                        <button onClick={actions.handleAdvanceCosmicPreview} className="bg-gradient-to-r from-purple-900/80 to-fuchsia-900/70 hover:brightness-110 text-white text-[9px] font-black py-1.5 px-2 border border-fuchsia-400/80 uppercase tracking-wider transition-all">
                                            ▶ +1 Paso Cósmico
                                        </button>
                                        <div className="grid grid-cols-2 gap-1">
                                            <button onClick={() => actions.handlePreviewCosmicStage('SURFER_HUNTING')} className="bg-lime-950/60 hover:bg-lime-800 text-lime-200 text-[9px] font-bold py-1.5 px-2 border border-lime-700 uppercase tracking-wider transition-colors">
                                                Surfer Caza
                                            </button>
                                            <button onClick={() => actions.handlePreviewCosmicStage('SURFER_DEPARTED')} className="bg-purple-950/60 hover:bg-purple-800 text-purple-200 text-[9px] font-bold py-1.5 px-2 border border-purple-600 uppercase tracking-wider transition-colors">
                                                Surfer Órbita
                                            </button>
                                            <button onClick={() => actions.handlePreviewCosmicStage('GALACTUS')} className="bg-fuchsia-950/60 hover:bg-fuchsia-800 text-fuchsia-200 text-[9px] font-bold py-1.5 px-2 border border-fuchsia-600 uppercase tracking-wider transition-colors">
                                                Galactus
                                            </button>
                                            <button onClick={() => actions.handlePreviewCosmicStage('NORMAL')} className="bg-slate-900 hover:bg-slate-800 text-slate-300 text-[9px] font-bold py-1.5 px-2 border border-slate-700 uppercase tracking-wider transition-colors">
                                                Normal
                                            </button>
                                        </div>
                                        <button onClick={actions.handleResetProgress} className="bg-red-900/50 hover:bg-red-800 text-red-200 text-[10px] font-bold py-2 px-3 border border-red-700 uppercase tracking-wider transition-colors">
                                            Reset Progreso
                                        </button>
                                    </>
                                )}
                                <div className="mt-2 text-[9px] text-gray-500 font-mono text-center border-t border-gray-800 pt-2">
                                    SURFER TURN: <span className="text-white font-bold">{surferTurnCount}</span>
                                </div>
                            </div>
                        )}
                    </GameLayout>
                }
            />

            <Route path="/bunker" element={<GameLayout hideSidebar={true} publishedPreviewMode={isPublishedPreviewActive} sidebarGroupedMissions={sidebarGroupedMissions} onOpenGuide={openInteractiveGuide}><BunkerInterior heroes={heroes} missions={bunkerMissions} allMissions={state.allMissions} completedMissions={bunkerCompletedMissions} completedMissionIds={completedMissionIds} zoneControlConfig={state.zoneControlConfig} onAssign={(heroId, missionId) => { const heroIndex = heroes.findIndex((hero) => hero.id === heroId); if (heroIndex >= 0) { const nextHeroes = [...heroes]; nextHeroes[heroIndex] = { ...nextHeroes[heroIndex], status: 'DEPLOYED', assignedMissionId: missionId }; void actions.persistHeroes(nextHeroes); return true; } return false; }} onUnassign={(heroId) => { const heroIndex = heroes.findIndex((hero) => hero.id === heroId); if (heroIndex >= 0) { const nextHeroes = [...heroes]; nextHeroes[heroIndex] = { ...nextHeroes[heroIndex], status: 'AVAILABLE', assignedMissionId: null }; void actions.persistHeroes(nextHeroes); } }} onAddHero={(hero) => { void actions.persistHeroes([...heroes, hero]); }} onToggleObjective={actions.handleToggleHeroObjective} onBack={() => navigate('/map')} language={lang} playerAlignment={playerAlignment} isEditorMode={!isPublishedPreviewActive && isEditorMode} onTransformHero={actions.handleTransformHero} onTickerUpdate={actions.handleTickerUpdate} omegaCylinders={omegaCylinders} totalVialsFound={state.totalVialsFound} permanentlyZombifiedAliases={state.permanentlyZombifiedAliases} onMarkHeroFallen={actions.handleMarkHeroFallen} onSearchAllies={() => void actions.persistOmegaCylinders(Math.max(0, omegaCylinders - 1))} onAddTestVial={(state.isGuest || isFullAdmin) ? () => void actions.persistOmegaCylinders(Math.min(15, omegaCylinders + 1)) : undefined} ownedExpansions={state.ownedExpansions} onOpenExpansions={() => actions.setShowExpansionConfig(true)} lockSilverSurfer={state.ownedExpansions.has('galactus') && worldStage === 'NORMAL' && !completedMissionIds.has('m_surfer') && !completedMissionIds.has('boss-galactus')} /></GameLayout>} />

            <Route path="/tutorial" element={<TutorialRouteTrigger onTrigger={openInteractiveGuide} />} />

            <Route path="/404" element={<NotFound />} />
            <Route path="*" element={<Navigate to="/404" />} />
        </Routes>
        <TutorialOverlay
            isOpen={showGuideOverlay}
            language={lang}
            campaign={guideCampaignContext}
            onNavigateRoute={(path) => {
                if (location.pathname !== path) {
                    navigate(path);
                }
            }}
            onClose={closeInteractiveGuide}
        />
        </>
    );
};

const App: React.FC = () => (
    <BrowserRouter>
        <ArgusNotificationProvider>
            <GameProvider>
                <GameContent />
            </GameProvider>
        </ArgusNotificationProvider>
    </BrowserRouter>
);

export default App;

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { translations, Language } from '../translations';
import { useTypewriter } from '../hooks/useTypewriter';
import { StorySlide } from '../types';
import {
    GITHUB_SHIELD_LOGO_URL,
    GITHUB_ZOMBIE_LOGO_URL,
    preferGithubCharacterImage
} from '../services/characterGithubImageService';
import { isCosmicAudioEnabled } from '../services/cosmicAudioService';

interface PageTurnState {
    direction: 'next' | 'prev';
    fromIndex: number;
    toIndex: number;
}

const playPageTurnSfx = () => {
    if (!isCosmicAudioEnabled()) return;
    try {
        const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtor) return;
        const ctx = new AudioCtor();
        const duration = 0.24;
        const bufferSize = Math.floor(ctx.sampleRate * duration);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i += 1) {
            const env = Math.sin((i / bufferSize) * Math.PI);
            data[i] = (Math.random() * 2 - 1) * env * 0.22;
        }
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1400, ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(620, ctx.currentTime + duration);
        filter.Q.value = 1.4;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start();
        setTimeout(() => { void ctx.close(); }, 340);
    } catch {
        // Ignore audio errors
    }
};

interface StoryModeProps {
    language: Language;
    onComplete: (choice: 'ALIVE' | 'ZOMBIE') => void;
    onSkip: () => void;
    startAtChoice?: boolean;
    slides?: StorySlide[];
}

type StoryVisualMode = 'DOSSIER' | 'MOTION_COMIC';

const getSlideTimelineMeta = (index: number, total: number, isEs: boolean) => {
    const progress = total > 1 ? index / (total - 1) : 0;
    const infectionPct = Math.min(99, Math.round(6 + progress * 92));
    if (progress < 0.2) {
        return {
            day: isEs ? 'DÍA 0 · MANHATTAN' : 'DAY 0 · MANHATTAN',
            status: isEs ? 'BROTE INICIAL' : 'INITIAL OUTBREAK',
            infectionPct
        };
    }
    if (progress < 0.5) {
        return {
            day: isEs ? 'DÍA 14 · COSTA ESTE' : 'DAY 14 · EAST COAST',
            status: isEs ? 'FALLO DE CONTENCIÓN' : 'CONTAINMENT FAILURE',
            infectionPct
        };
    }
    if (progress < 0.8) {
        return {
            day: isEs ? 'DÍA 45 · COLAPSO FEDERAL' : 'DAY 45 · FEDERAL COLLAPSE',
            status: isEs ? 'ASCENSO DE LA TRÍADA' : 'RISE OF THE TRIAD',
            infectionPct
        };
    }
    return {
        day: isEs ? 'DÍA 90 · BÚNKER OHIO' : 'DAY 90 · OHIO BUNKER',
        status: isEs ? 'PROTOCOLO LÁZARO ACTIVO' : 'PROJECT LAZARUS ACTIVE',
        infectionPct
    };
};

/**
 * Dual-mode Story Intro (Evolved Classified S.H.I.E.L.D. Dossier OR Fullscreen Motion Comic)
 * with live switcher, Ken Burns motion, auto-play cinema mode, 13-node chapter scrubber,
 * and split-portrait Hero Mode (Proyecto Lázaro) vs Zombie Mode (The Hunger) faction choice.
 */
export const StoryMode: React.FC<StoryModeProps> = ({
    language,
    onComplete,
    onSkip,
    startAtChoice = false,
    slides: customSlides
}) => {
    const t = translations[language].story;
    const isEs = language === 'es';
    const slides = customSlides?.map((slide) => ({
        text: isEs ? slide.textEs : slide.textEn || slide.textEs,
        image: slide.image
    })) || t.slides;

    const [currentIndex, setCurrentIndex] = useState(startAtChoice ? slides.length : 0);
    const [visualMode, setVisualMode] = useState<StoryVisualMode>('DOSSIER');
    const [autoPlay, setAutoPlay] = useState(false);
    const [isFolderOpen, setIsFolderOpen] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const [turnState, setTurnState] = useState<PageTurnState | null>(null);
    const [skipTyping, setSkipTyping] = useState(false);
    const [selection, setSelection] = useState<'ALIVE' | 'ZOMBIE' | null>(null);
    const [zombieLogoFailed, setZombieLogoFailed] = useState(false);
    const [shieldLogoFailed, setShieldLogoFailed] = useState(false);

    const isAnimating = turnState !== null;
    const pageTurn = turnState ? (turnState.direction === 'next' ? 'turning-next' : 'turning-prev') : '';
    const isChoiceScreen = currentIndex >= slides.length;
    const currentSlide = slides[currentIndex];

    const typedStoryText = useTypewriter(
        currentSlide?.text || '',
        12,
        !isChoiceScreen && !isAnimating && isFolderOpen && !skipTyping
    );
    const displayedText = skipTyping ? (currentSlide?.text || '') : typedStoryText;
    const isStillTyping = !isChoiceScreen && !skipTyping && displayedText.length < (currentSlide?.text || '').length;

    const heroBackdrops = useMemo(
        () => ['SPIDER-MAN', 'SCARLET WITCH', 'DOCTOR STRANGE', 'THOR'].map((alias) => ({
            alias,
            url: preferGithubCharacterImage(alias, 'ALIVE', '')
        })),
        []
    );
    const zombieBackdrops = useMemo(
        () => ['HULK', 'IRON MAN', 'CAPTAIN AMERICA', 'DEADPOOL'].map((alias) => ({
            alias,
            url: preferGithubCharacterImage(alias, 'ZOMBIE', '')
        })),
        []
    );

    useEffect(() => {
        const timer = setTimeout(() => setIsFolderOpen(true), 240);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (startAtChoice) {
            setCurrentIndex(slides.length);
            return;
        }
        setCurrentIndex(0);
    }, [startAtChoice, slides.length]);

    useEffect(() => {
        setSkipTyping(false);
    }, [currentIndex]);

    const triggerPageTurn = useCallback((targetIndex: number) => {
        if (turnState || targetIndex === currentIndex || targetIndex < 0 || targetIndex >= slides.length) return;
        const direction: 'next' | 'prev' = targetIndex > currentIndex ? 'next' : 'prev';
        const durationMs = visualMode === 'DOSSIER' ? 640 : 280;
        if (visualMode === 'DOSSIER') playPageTurnSfx();
        setTurnState({ direction, fromIndex: currentIndex, toIndex: targetIndex });
        setTimeout(() => {
            setCurrentIndex(targetIndex);
            setTurnState(null);
        }, durationMs);
    }, [currentIndex, slides.length, turnState, visualMode]);

    const goToSlide = useCallback((targetIndex: number) => {
        triggerPageTurn(targetIndex);
    }, [triggerPageTurn]);

    const handleNext = useCallback(() => {
        if (isAnimating || isChoiceScreen) return;
        if (isStillTyping) {
            setSkipTyping(true);
            return;
        }

        if (currentIndex === slides.length - 1) {
            setAutoPlay(false);
            setIsClosing(true);
            setTimeout(() => {
                setCurrentIndex(slides.length);
                setIsClosing(false);
            }, 400);
            return;
        }

        triggerPageTurn(currentIndex + 1);
    }, [currentIndex, isAnimating, isChoiceScreen, isStillTyping, slides.length, triggerPageTurn]);

    const handlePrev = useCallback(() => {
        if (isAnimating || currentIndex === 0 || isChoiceScreen) return;
        setAutoPlay(false);
        triggerPageTurn(Math.max(0, currentIndex - 1));
    }, [currentIndex, isAnimating, isChoiceScreen, triggerPageTurn]);

    // Auto-play cinema mode: waits 3.4s after typewriter finishes, then advances cleanly
    useEffect(() => {
        if (!autoPlay || isChoiceScreen || isStillTyping || isAnimating) return;
        const timer = setTimeout(() => {
            handleNext();
        }, 3400);
        return () => clearTimeout(timer);
    }, [autoPlay, isChoiceScreen, isStillTyping, isAnimating, handleNext]);

    useEffect(() => {
        if (isChoiceScreen) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'ArrowRight' || event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                handleNext();
            } else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                handlePrev();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isChoiceScreen, handleNext, handlePrev]);

    const handleChoice = (choice: 'ALIVE' | 'ZOMBIE') => {
        if (selection) return;
        setSelection(choice);
        setTimeout(() => {
            onComplete(choice);
        }, 900);
    };

    const timelineMeta = getSlideTimelineMeta(Math.min(currentIndex, slides.length - 1), slides.length, isEs);

    // --- FACTION CHOICE SCREEN ---
    if (isChoiceScreen) {
        return (
            <div className="fixed inset-0 z-[70] bg-[#020617] flex flex-col font-mono overflow-hidden animate-fade-in">
                <div className="absolute inset-0 opacity-10 pointer-events-none bg-[linear-gradient(0deg,transparent_24%,rgba(6,182,212,0.3)_25%,rgba(6,182,212,0.3)_26%,transparent_27%,transparent_74%,rgba(6,182,212,0.3)_75%,rgba(6,182,212,0.3)_76%,transparent_77%,transparent),linear-gradient(90deg,transparent_24%,rgba(6,182,212,0.3)_25%,rgba(6,182,212,0.3)_26%,transparent_27%,transparent_74%,rgba(6,182,212,0.3)_75%,rgba(6,182,212,0.3)_76%,transparent_77%,transparent)] bg-[length:48px_48px]" />

                <div className="relative z-20 flex items-center justify-between px-5 md:px-7 pt-4 pb-2 shrink-0">
                    <button
                        type="button"
                        onClick={() => setCurrentIndex(0)}
                        className="border border-slate-700 bg-slate-900/85 hover:border-cyan-400 hover:text-white px-3.5 py-2 text-[10px] font-black uppercase tracking-widest text-slate-300 transition-colors rounded-sm"
                    >
                        ← {isEs ? 'RELEER HISTORIA' : 'REPLAY STORY'}
                    </button>
                    <div className="text-[10px] uppercase tracking-[0.28em] text-cyan-400 font-bold">
                        ARGUS // {isEs ? 'SELECCIÓN DE BANDO' : 'FACTION SELECTION'}
                    </div>
                </div>

                <div className="relative z-20 text-center pt-1 pb-4 px-4 shrink-0">
                    <h2 className="text-2xl md:text-4xl font-black tracking-[0.22em] text-white uppercase drop-shadow-[0_0_14px_rgba(255,255,255,0.28)]">
                        {t.choose}
                    </h2>
                    <div className="w-56 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent mx-auto mt-2.5" />
                    <p className="text-slate-400 text-[11px] mt-1.5 tracking-[0.25em] uppercase">
                        {isEs ? 'ELIGE TU CAMPAÑA EN CONTAGIO CERO' : 'CHOOSE YOUR CAMPAIGN PATH'}
                    </p>
                </div>

                <div className="flex-1 flex flex-col md:flex-row relative z-10 min-h-0">
                    {/* HERO MODE (ALIVE - PRIMARY CAMPAIGN) */}
                    <div
                        className={`flex-1 relative group cursor-pointer transition-all duration-500 border-t md:border-t-0 md:border-r border-slate-800/90 overflow-hidden
                          ${selection === 'ZOMBIE' ? 'opacity-20 grayscale pointer-events-none' : ''}
                          ${selection === 'ALIVE' ? 'flex-[2]' : 'hover:flex-[1.36]'}
                        `}
                        onClick={() => handleChoice('ALIVE')}
                    >
                        {/* Split Hero Portrait Collage Backdrop */}
                        <div className="absolute inset-0 grid grid-cols-4 opacity-25 group-hover:opacity-45 transition-opacity duration-500 pointer-events-none">
                            {heroBackdrops.map((item) => (
                                <div key={item.alias} className="relative h-full overflow-hidden border-r border-cyan-500/10 last:border-r-0">
                                    <img
                                        src={item.url}
                                        alt=""
                                        className="w-full h-full object-cover object-top scale-105 group-hover:scale-110 transition-transform duration-700 filter saturate-50 contrast-110"
                                        referrerPolicy="no-referrer"
                                    />
                                </div>
                            ))}
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-cyan-950/65 to-slate-950/95" />
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.22)_0%,rgba(2,6,23,0.92)_72%)]" />

                        <div className="relative z-10 h-full flex flex-col items-center justify-center p-6 md:p-10 text-center">
                            <span className="mb-3 px-2.5 py-0.5 text-[9px] font-black tracking-[0.26em] uppercase border border-cyan-400/60 bg-cyan-950/70 text-cyan-200 rounded-sm">
                                ★ {isEs ? 'CAMPAÑA PRINCIPAL · RECOMENDADA' : 'MAIN CAMPAIGN · RECOMMENDED'}
                            </span>

                            <div className="w-24 h-24 md:w-28 md:h-28 rounded-full border-2 border-cyan-400 flex items-center justify-center mb-4 shadow-[0_0_35px_rgba(6,182,212,0.4)] group-hover:scale-105 transition-transform duration-300 bg-slate-950/90 p-3 overflow-hidden">
                                {!shieldLogoFailed ? (
                                    <img
                                        src={GITHUB_SHIELD_LOGO_URL}
                                        alt="S.H.I.E.L.D."
                                        className="w-full h-full object-contain drop-shadow-[0_0_10px_rgba(34,211,238,0.7)]"
                                        referrerPolicy="no-referrer"
                                        onError={() => setShieldLogoFailed(true)}
                                    />
                                ) : (
                                    <span className="text-3xl font-black text-cyan-300">S.H.</span>
                                )}
                            </div>

                            <div className="text-[10px] font-bold tracking-[0.32em] text-cyan-400 uppercase mb-1">
                                {isEs ? 'MODO HÉROE · PROYECTO LÁZARO' : 'HERO MODE · PROJECT LAZARUS'}
                            </div>
                            <h3 className="text-3xl md:text-4xl font-black text-white tracking-widest uppercase mb-2.5 group-hover:text-cyan-300 transition-colors">
                                S.H.I.E.L.D.
                            </h3>
                            <p className="text-slate-200 font-sans text-xs md:text-sm max-w-md leading-relaxed">
                                {isEs
                                    ? '«Salva lo que queda. Captura a los caídos, administra los 15 Viales del Suero Omega y derroca a Fisk, Magneto y Doctor Doom.»'
                                    : '"Save what remains. Capture the fallen, manage the 15 Omega Serum Vials, and overthrow Fisk, Magneto, and Doctor Doom."'}
                            </p>

                            {/* 3 Tactical Pillars */}
                            <div className="mt-5 grid grid-cols-3 gap-2 w-full max-w-md text-left">
                                {[
                                    { k: isEs ? '18 MISIONES' : '18 MISSIONS', v: isEs ? 'Tríada + Hulk + Galactus' : 'Triad + Hulk + Galactus' },
                                    { k: isEs ? '15 VIALES OMEGA' : '15 OMEGA VIALS', v: isEs ? 'Captura y cura 1 vez' : 'Capture & cure once' },
                                    { k: isEs ? 'BÚNKER ARGUS' : 'ARGUS BUNKER', v: isEs ? 'Escuadrón Aesir y Lore' : 'Aesir Squad & Lore' }
                                ].map((pill) => (
                                    <div key={pill.k} className="border border-cyan-500/35 bg-slate-950/75 px-2.5 py-2 rounded-sm">
                                        <div className="text-[9px] font-black text-cyan-300 tracking-wider">{pill.k}</div>
                                        <div className="text-[10px] font-sans text-slate-300 leading-tight mt-0.5">{pill.v}</div>
                                    </div>
                                ))}
                            </div>

                            <div className={`mt-6 px-8 py-3 border-2 border-cyan-400 text-xs font-black tracking-[0.24em] uppercase transition-all duration-300 rounded-sm shadow-[0_0_24px_rgba(34,211,238,0.28)] ${selection === 'ALIVE' ? 'bg-white text-slate-950 scale-105' : 'bg-cyan-400 text-slate-950 group-hover:bg-cyan-300'}`}>
                                {selection === 'ALIVE'
                                    ? (isEs ? 'ACCESO CONCEDIDO' : 'ACCESS GRANTED')
                                    : (isEs ? 'INICIAR PROYECTO LÁZARO →' : 'INITIATE PROTOCOL →')}
                            </div>
                        </div>
                    </div>

                    <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-[1px] bg-white/15 z-20 pointer-events-none">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-slate-950 border border-slate-600 rotate-45 flex items-center justify-center shadow-lg">
                            <span className="text-xs text-slate-300 -rotate-45 font-black">VS</span>
                        </div>
                    </div>

                    {/* ZOMBIE MODE (THE HUNGER) */}
                    <div
                        className={`flex-1 relative group cursor-pointer transition-all duration-500 border-t md:border-t-0 md:border-l border-slate-800/90 overflow-hidden
                          ${selection === 'ALIVE' ? 'opacity-20 grayscale pointer-events-none' : ''}
                          ${selection === 'ZOMBIE' ? 'flex-[2]' : 'hover:flex-[1.36]'}
                        `}
                        onClick={() => handleChoice('ZOMBIE')}
                    >
                        {/* Split Zombie Portrait Collage Backdrop */}
                        <div className="absolute inset-0 grid grid-cols-4 opacity-25 group-hover:opacity-45 transition-opacity duration-500 pointer-events-none">
                            {zombieBackdrops.map((item) => (
                                <div key={item.alias} className="relative h-full overflow-hidden border-r border-lime-500/10 last:border-r-0">
                                    <img
                                        src={item.url}
                                        alt=""
                                        className="w-full h-full object-cover object-top scale-105 group-hover:scale-110 transition-transform duration-700 filter saturate-50 contrast-125"
                                        referrerPolicy="no-referrer"
                                    />
                                </div>
                            ))}
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-lime-950/55 to-slate-950/95" />
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(132,204,22,0.18)_0%,rgba(2,6,23,0.92)_72%)]" />

                        <div className="relative z-10 h-full flex flex-col items-center justify-center p-6 md:p-10 text-center">
                            <span className="mb-3 px-2.5 py-0.5 text-[9px] font-black tracking-[0.26em] uppercase border border-lime-500/50 bg-lime-950/60 text-lime-300 rounded-sm">
                                ☣ {isEs ? 'MODO INVASIÓN · HORDA' : 'INVASION MODE · HORDE'}
                            </span>

                            <div className="w-24 h-24 md:w-28 md:h-28 rounded-full border-2 border-lime-500 flex items-center justify-center mb-4 shadow-[0_0_35px_rgba(132,204,22,0.35)] group-hover:scale-105 transition-transform duration-300 bg-slate-950/90 p-3 overflow-hidden">
                                {!zombieLogoFailed ? (
                                    <img
                                        src={GITHUB_ZOMBIE_LOGO_URL}
                                        alt="The Hunger"
                                        className="w-full h-full object-contain drop-shadow-[0_0_10px_rgba(132,204,22,0.7)]"
                                        referrerPolicy="no-referrer"
                                        onError={() => setZombieLogoFailed(true)}
                                    />
                                ) : (
                                    <span className="text-4xl font-black text-lime-400">☣</span>
                                )}
                            </div>

                            <div className="text-[10px] font-bold tracking-[0.32em] text-lime-400 uppercase mb-1">
                                {isEs ? 'MODO ZOMBI · ACUERDO DE TRONOS' : 'ZOMBIE MODE · THE HUNGER'}
                            </div>
                            <h3 className="text-3xl md:text-4xl font-black text-white tracking-widest uppercase mb-2.5 group-hover:text-lime-400 transition-colors">
                                THE HUNGER
                            </h3>
                            <p className="text-slate-200 font-sans text-xs md:text-sm max-w-md leading-relaxed">
                                {isEs
                                    ? '«Consume todo. Expande la plaga, caza a los últimos vivos y evoluciona bajo el hambre purificadora.»'
                                    : '"Consume everything. Spread the plague, hunt the last survivors, and evolve under the purifying hunger."'}
                            </p>

                            <div className="mt-5 grid grid-cols-3 gap-2 w-full max-w-md text-left">
                                {[
                                    { k: isEs ? 'HORDA ZOMBI' : 'ZOMBIE HORDE', v: isEs ? 'Héroes Zombis jugables' : 'Playable Zombie Heroes' },
                                    { k: isEs ? 'ASIMILACIÓN' : 'ASSIMILATION', v: isEs ? 'Infecta capturados' : 'Infect live captives' },
                                    { k: isEs ? 'NEXO COLMENA' : 'HIVE NEXUS', v: isEs ? 'Conquista territorial' : 'Territorial conquest' }
                                ].map((pill) => (
                                    <div key={pill.k} className="border border-lime-500/35 bg-slate-950/75 px-2.5 py-2 rounded-sm">
                                        <div className="text-[9px] font-black text-lime-300 tracking-wider">{pill.k}</div>
                                        <div className="text-[10px] font-sans text-slate-300 leading-tight mt-0.5">{pill.v}</div>
                                    </div>
                                ))}
                            </div>

                            <div className={`mt-6 px-8 py-3 border-2 border-lime-500 text-xs font-black tracking-[0.24em] uppercase transition-all duration-300 rounded-sm ${selection === 'ZOMBIE' ? 'bg-lime-400 text-slate-950 scale-105' : 'bg-lime-950/60 text-lime-300 group-hover:bg-lime-400 group-hover:text-slate-950'}`}>
                                {selection === 'ZOMBIE'
                                    ? (isEs ? 'PATÓGENO LIBERADO' : 'VIRUS RELEASED')
                                    : (isEs ? 'DESATAR EL HAMBRE →' : 'UNLEASH PATHOGEN →')}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const slide = slides[currentIndex];
    if (!slide) return null;

    const renderEvidencePage = (idx: number, animatePhoto = true) => {
        const s = slides[idx];
        if (!s) return null;
        const meta = getSlideTimelineMeta(idx, slides.length, isEs);
        const rot = idx % 2 === 0 ? '-rotate-1' : 'rotate-1';
        return (
            <div className="w-full h-full relative bg-[#0c1424] flex items-center justify-center overflow-hidden p-4 md:p-7">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.08)_0%,rgba(2,6,23,0.9)_80%)] pointer-events-none" />
                {/* Spine inner shadow on right edge of left page */}
                <div className="hidden md:block absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/55 to-transparent pointer-events-none z-10" />
                <div className={`relative bg-[#f4efe4] p-3 pb-7 shadow-[0_25px_50px_rgba(0,0,0,0.75)] transform transition-transform duration-500 hover:rotate-0 ${rot} max-w-[94%] max-h-[92%] flex flex-col`}>
                    <div className="relative overflow-hidden border border-slate-300 bg-black">
                        <img
                            key={animatePhoto ? `dossier-img-${idx}` : `dossier-static-${idx}`}
                            src={s.image}
                            alt={`Evidencia ${idx + 1}`}
                            className={`w-full h-full object-contain max-h-[54vh] ${animatePhoto ? 'animate-ken-burns' : ''}`}
                            referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_40px_rgba(0,0,0,0.45)]" />
                    </div>
                    <div className="mt-2.5 flex justify-between items-end px-1 gap-2">
                        <div className="font-mono text-[10px] font-bold text-slate-600 truncate">
                            FIG. {idx + 1}A · {meta.day}
                        </div>
                        <div className="font-mono text-[11px] font-black text-slate-900 shrink-0">
                            {isEs ? `Evidencia #${1024 + idx}` : `Evidence #${1024 + idx}`}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const renderReportPage = (idx: number, textToRender: string, showCursor: boolean, interactive = true) => {
        const s = slides[idx];
        if (!s) return null;
        const meta = getSlideTimelineMeta(idx, slides.length, isEs);
        return (
            <div
                className={`w-full h-full p-6 md:p-8 flex flex-col bg-[#f3ede0] relative overflow-hidden ${interactive ? 'cursor-pointer' : ''}`}
                onClick={interactive ? () => { if (isStillTyping) setSkipTyping(true); } : undefined}
            >
                {/* Spine inner shadow on left edge of right page */}
                <div className="hidden md:block absolute inset-y-0 left-0 w-9 bg-gradient-to-r from-black/22 to-transparent pointer-events-none z-10" />
                <div className="absolute inset-0 opacity-30 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '100% 2rem' }} />
                <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_60px_rgba(120,84,42,0.16)]" />

                <div className="relative z-10 flex-1 overflow-y-auto pr-1">
                    <div className="flex justify-between items-start border-b-2 border-slate-800 pb-3 mb-5 gap-3">
                        <div>
                            <div className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                                {isEs ? 'Informe de Incidente // ARGUS' : 'Incident Report // ARGUS'}
                            </div>
                            <h2 className="text-xl font-black text-slate-950 mt-0.5">
                                {isEs ? `ARCHIVO #${1024 + idx}` : `FILE #${1024 + idx}`}
                            </h2>
                            <div className="text-[10px] font-bold text-red-800 uppercase tracking-wider mt-0.5">
                                {meta.status}
                            </div>
                        </div>
                        <div className="text-right shrink-0">
                            <div className="text-[9px] font-bold text-slate-600 tracking-wider">CONTAGIO CERO</div>
                            <div
                                key={interactive ? `stamp-${idx}` : `stamp-static-${idx}`}
                                className={`text-[11px] font-black text-red-700 border-2 border-red-700 px-2 py-0.5 inline-block mt-1 ${interactive ? 'animate-stamp-slam' : 'rotate-[-2deg]'}`}
                            >
                                TOP SECRET
                            </div>
                        </div>
                    </div>

                    <div className="font-mono text-sm md:text-[15px] text-slate-900 leading-[1.75] space-y-3.5 font-medium">
                        {textToRender.split('\n').map((line, i) => <p key={i}>{line}</p>)}
                        {showCursor && <span className="inline-block w-2 h-4 bg-slate-700 animate-pulse align-middle ml-1" />}
                    </div>
                </div>

                <div className="relative z-10 mt-4 pt-3 border-t border-slate-400/70 flex justify-between items-center text-[10px] font-bold text-slate-600">
                    <span>
                        {showCursor
                            ? (isEs ? 'CLIC O ESPACIO PARA COMPLETAR' : 'CLICK OR SPACE TO COMPLETE')
                            : 'ARCHIVOS S.H.I.E.L.D. // PROYECTO LÁZARO'}
                    </span>
                    <span className="text-slate-900 tabular-nums">
                        {isEs ? `PÁG. ${idx + 1} / ${slides.length}` : `PG. ${idx + 1} / ${slides.length}`}
                    </span>
                </div>

                {/* Clickable page-turn corner dog-ear hint on bottom-right */}
                {interactive && !isAnimating && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleNext();
                        }}
                        title={isEs ? 'Pasar página' : 'Turn page'}
                        className="hidden md:block absolute bottom-0 right-0 w-10 h-10 z-20 group/corner overflow-hidden"
                    >
                        <span
                            className="block w-full h-full transition-all duration-300 group-hover/corner:scale-125 origin-bottom-right"
                            style={{
                                background: 'linear-gradient(135deg, transparent 48%, rgba(148,163,184,0.45) 49%, #e2d9c5 54%, #cbbca0 100%)',
                                boxShadow: '-2px -2px 6px rgba(0,0,0,0.2)'
                            }}
                        />
                    </button>
                )}
            </div>
        );
    };

    const leftBaseIndex = turnState ? (turnState.direction === 'next' ? turnState.fromIndex : turnState.toIndex) : currentIndex;
    const rightBaseIndex = turnState ? (turnState.direction === 'next' ? turnState.toIndex : turnState.fromIndex) : currentIndex;

    return (
        <div className="fixed inset-0 z-[60] bg-[#030712] flex flex-col overflow-hidden font-mono select-none">
            <style>{`
                @keyframes kenBurnsSlow {
                    0% { transform: scale(1.0) translate3d(0, 0, 0); }
                    100% { transform: scale(1.09) translate3d(-1.2%, -0.8%, 0); }
                }
                @keyframes stampSlam {
                    0% { transform: scale(1.9) rotate(-14deg); opacity: 0; }
                    70% { transform: scale(0.95) rotate(-3deg); opacity: 1; }
                    100% { transform: scale(1) rotate(-2deg); opacity: 0.95; }
                }
                @keyframes flipPageNext {
                    0% { transform: rotateY(0deg); }
                    45% { transform: rotateY(-88deg); }
                    100% { transform: rotateY(-180deg); }
                }
                @keyframes flipPagePrev {
                    0% { transform: rotateY(0deg); }
                    45% { transform: rotateY(88deg); }
                    100% { transform: rotateY(180deg); }
                }
                @keyframes pageCastShadow {
                    0% { opacity: 0; }
                    45% { opacity: 0.45; }
                    100% { opacity: 0; }
                }
                .animate-ken-burns { animation: kenBurnsSlow 16s ease-out forwards; }
                .animate-stamp-slam { animation: stampSlam 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
                .dossier-perspective { perspective: 2200px; }
                .dossier-leaf-next {
                    transform-origin: left center;
                    transform-style: preserve-3d;
                    animation: flipPageNext 640ms cubic-bezier(0.45, 0.05, 0.25, 1) forwards;
                }
                .dossier-leaf-prev {
                    transform-origin: right center;
                    transform-style: preserve-3d;
                    animation: flipPagePrev 640ms cubic-bezier(0.45, 0.05, 0.25, 1) forwards;
                }
                .dossier-face {
                    backface-visibility: hidden;
                    -webkit-backface-visibility: hidden;
                }
                .dossier-face-back {
                    backface-visibility: hidden;
                    -webkit-backface-visibility: hidden;
                    transform: rotateY(180deg);
                }
                .dossier-shadow-sweep {
                    animation: pageCastShadow 640ms ease-in-out forwards;
                }
            `}</style>

            {/* TOP HEADER BAR (Never clips on right edge!) */}
            <header className="relative z-50 h-14 px-4 md:px-6 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                    <span className="text-[10px] md:text-xs font-black tracking-[0.22em] text-cyan-400 uppercase truncate">
                        {isEs ? 'PROYECTO: LÁZARO' : 'PROJECT: LAZARUS'}
                    </span>
                    <span className="hidden sm:inline-block h-4 w-px bg-slate-700" />
                    <span className="hidden sm:inline-block text-[10px] font-bold text-amber-300 tracking-widest uppercase">
                        {timelineMeta.day}
                    </span>
                    <span className="hidden lg:inline-flex items-center gap-1.5 text-[9px] font-bold px-2 py-0.5 border border-red-800/70 bg-red-950/40 text-red-300 rounded-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                        {isEs ? `CONTAGIO ${timelineMeta.infectionPct}%` : `INFECTION ${timelineMeta.infectionPct}%`}
                    </span>
                </div>

                {/* Live Visual Mode Switcher: Dossier vs Motion Comic */}
                <div className="flex items-center border border-slate-700 bg-slate-900/90 p-0.5 rounded-sm shrink-0">
                    <button
                        type="button"
                        onClick={() => setVisualMode('DOSSIER')}
                        className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-wider transition-colors rounded-sm ${
                            visualMode === 'DOSSIER'
                                ? 'bg-cyan-500 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        {isEs ? 'DOSIER' : 'DOSSIER'}
                    </button>
                    <button
                        type="button"
                        onClick={() => setVisualMode('MOTION_COMIC')}
                        className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-wider transition-colors rounded-sm ${
                            visualMode === 'MOTION_COMIC'
                                ? 'bg-amber-400 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        MOTION COMIC
                    </button>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    <button
                        type="button"
                        onClick={() => setAutoPlay((prev) => !prev)}
                        className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-widest border transition-colors rounded-sm ${
                            autoPlay
                                ? 'border-emerald-400 bg-emerald-950/70 text-emerald-200'
                                : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-cyan-400 hover:text-white'
                        }`}
                    >
                        {autoPlay ? (isEs ? '⏸ AUTO' : '⏸ AUTO') : (isEs ? '▶ AUTO' : '▶ AUTO')}
                    </button>
                    <button
                        type="button"
                        onClick={onSkip}
                        className="px-3 py-1.5 text-[10px] font-black uppercase tracking-widest border border-cyan-500/70 bg-cyan-950/40 text-cyan-200 hover:bg-cyan-400 hover:text-slate-950 transition-colors rounded-sm whitespace-nowrap"
                    >
                        {isEs ? 'SALTAR ⏭' : 'SKIP ⏭'}
                    </button>
                </div>
            </header>

            {/* MAIN VIEWPORT: EITHER EVOLVED DOSSIER OR FULLSCREEN MOTION COMIC */}
            <main className="relative flex-1 min-h-0 flex items-center justify-center overflow-hidden">
                {visualMode === 'DOSSIER' ? (
                    <>
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#172554_0%,_#020617_85%)] opacity-70" />
                        <div className="absolute inset-0 opacity-15 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

                        <div
                            className={`dossier-perspective relative w-[94%] max-w-6xl h-[86%] bg-[#1e293b] shadow-[0_32px_80px_rgba(0,0,0,0.9)] transition-all duration-500 ease-out rounded-r-md border-l-[10px] border-slate-500 origin-left flex flex-col md:flex-row ${
                                isFolderOpen && !isClosing
                                    ? 'translate-x-0 opacity-100 scale-100'
                                    : '-translate-x-8 opacity-0 scale-95'
                            }`}
                        >
                            {/* LEFT STATIC PAGE (50% desktop for exact 3D spine symmetry) */}
                            <div className="w-full md:w-1/2 h-[46%] md:h-full border-b md:border-b-0 md:border-r border-slate-700/80 overflow-hidden relative">
                                {renderEvidencePage(leftBaseIndex, !turnState)}
                                {turnState && (
                                    <div className="absolute inset-0 bg-black pointer-events-none z-20 dossier-shadow-sweep" />
                                )}
                            </div>

                            {/* RIGHT STATIC PAGE (50% desktop) */}
                            <div className="w-full md:w-1/2 h-[54%] md:h-full overflow-hidden relative rounded-r-sm">
                                {renderReportPage(
                                    rightBaseIndex,
                                    turnState && turnState.direction === 'next' ? '' : displayedText,
                                    !turnState && isStillTyping,
                                    !turnState
                                )}
                                {turnState && (
                                    <div className="absolute inset-0 bg-black pointer-events-none z-20 dossier-shadow-sweep" />
                                )}
                            </div>

                            {/* CENTER SPINE RINGS */}
                            <div className="hidden md:flex flex-col justify-evenly items-center absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-3 pointer-events-none z-30">
                                {[0, 1, 2].map((ring) => (
                                    <span
                                        key={ring}
                                        className="w-3.5 h-2 rounded-full bg-gradient-to-b from-slate-300 via-slate-500 to-slate-800 border border-slate-900 shadow-md"
                                    />
                                ))}
                            </div>

                            {/* 3D PHYSICAL TURNING LEAF (DESKTOP) */}
                            {turnState && turnState.direction === 'next' && (
                                <div className="hidden md:block absolute top-0 bottom-0 left-1/2 w-1/2 z-40 pointer-events-none dossier-leaf-next">
                                    {/* Front Face: Outgoing right archival report */}
                                    <div className="dossier-face absolute inset-0 shadow-[-12px_0_30px_rgba(0,0,0,0.45)] overflow-hidden rounded-r-sm">
                                        {renderReportPage(turnState.fromIndex, slides[turnState.fromIndex]?.text || '', false, false)}
                                    </div>
                                    {/* Back Face: Incoming left evidence Polaroid */}
                                    <div className="dossier-face-back absolute inset-0 shadow-[12px_0_30px_rgba(0,0,0,0.55)] overflow-hidden">
                                        {renderEvidencePage(turnState.toIndex, false)}
                                    </div>
                                </div>
                            )}

                            {turnState && turnState.direction === 'prev' && (
                                <div className="hidden md:block absolute top-0 bottom-0 left-0 w-1/2 z-40 pointer-events-none dossier-leaf-prev">
                                    {/* Front Face: Outgoing left evidence Polaroid */}
                                    <div className="dossier-face absolute inset-0 shadow-[12px_0_30px_rgba(0,0,0,0.55)] overflow-hidden">
                                        {renderEvidencePage(turnState.fromIndex, false)}
                                    </div>
                                    {/* Back Face: Incoming right archival report */}
                                    <div className="dossier-face-back absolute inset-0 shadow-[-12px_0_30px_rgba(0,0,0,0.45)] overflow-hidden rounded-r-sm">
                                        {renderReportPage(turnState.toIndex, slides[turnState.toIndex]?.text || '', false, false)}
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    /* FULLSCREEN MOTION COMIC MODE */
                    <div
                        className="relative w-full h-full flex flex-col justify-end cursor-pointer overflow-hidden bg-black"
                        onClick={() => { if (isStillTyping) setSkipTyping(true); else handleNext(); }}
                    >
                        {/* Ambient Blurred Fill + Sharp Centered Ken Burns Artwork */}
                        <img
                            key={`mc-bg-${currentIndex}`}
                            src={slide.image}
                            alt=""
                            className="absolute inset-0 w-full h-full object-cover opacity-30 blur-xl scale-110 pointer-events-none"
                            referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 flex items-center justify-center pb-28 md:pb-32 pt-4 px-4 md:px-10 pointer-events-none">
                            <div
                                className={`relative max-w-5xl max-h-full overflow-hidden border-2 border-slate-700/90 shadow-[0_30px_90px_rgba(0,0,0,0.95)] bg-black transition-opacity duration-300 ${
                                    pageTurn ? 'opacity-25' : 'opacity-100'
                                }`}
                            >
                                <img
                                    key={`mc-art-${currentIndex}`}
                                    src={slide.image}
                                    alt={`Viñeta ${currentIndex + 1}`}
                                    className="max-h-[64vh] w-auto object-contain animate-ken-burns"
                                    referrerPolicy="no-referrer"
                                />
                                {/* Comic Panel Corner Stamp */}
                                <div className="absolute top-3 left-3 px-2.5 py-1 bg-slate-950/90 border border-amber-400/70 text-[10px] font-black tracking-[0.22em] text-amber-300 uppercase">
                                    {timelineMeta.day} · #{1024 + currentIndex}
                                </div>
                                <div
                                    key={`mc-stamp-${currentIndex}`}
                                    className="absolute top-3 right-3 px-2 py-0.5 bg-red-950/90 border border-red-500 text-[10px] font-black tracking-widest text-red-200 uppercase animate-stamp-slam"
                                >
                                    {timelineMeta.status}
                                </div>
                            </div>
                        </div>

                        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black via-slate-950/95 to-transparent pointer-events-none" />

                        {/* Comic Narration Caption Box */}
                        <div
                            className="relative z-20 mx-auto w-[94%] max-w-4xl mb-4 border-l-4 border-amber-400 border-y border-r border-slate-700/90 bg-slate-950/92 backdrop-blur-md px-6 py-4 shadow-[0_12px_40px_rgba(0,0,0,0.85)]"
                            onClick={(e) => {
                                e.stopPropagation();
                                if (isStillTyping) setSkipTyping(true);
                            }}
                        >
                            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-[0.24em] text-amber-400 mb-2">
                                <span>{isEs ? `TRANSMISIÓN ARGUS // CAPÍTULO ${currentIndex + 1} DE ${slides.length}` : `ARGUS TRANSMISSION // CHAPTER ${currentIndex + 1} OF ${slides.length}`}</span>
                                <span className="text-slate-400">
                                    {isStillTyping ? (isEs ? 'CLIC PARA COMPLETAR' : 'CLICK TO COMPLETE') : (isEs ? 'CLIC O ESPACIO →' : 'CLICK OR SPACE →')}
                                </span>
                            </div>
                            <div className="font-sans text-sm md:text-base text-slate-100 leading-relaxed space-y-2 min-h-[72px]">
                                {displayedText.split('\n').map((line, i) => <p key={i}>{line}</p>)}
                                {isStillTyping && <span className="inline-block w-2 h-4 bg-amber-400 animate-pulse align-middle ml-1" />}
                            </div>
                        </div>
                    </div>
                )}
            </main>

            {/* BOTTOM NAVIGATION & 13-CHAPTER PROGRESS SCRUBBER */}
            <footer className="relative z-50 h-16 px-4 md:px-6 border-t border-slate-800/80 bg-slate-950/95 flex items-center justify-between gap-4 shrink-0">
                <button
                    type="button"
                    onClick={handlePrev}
                    disabled={currentIndex === 0 || isAnimating}
                    className={`h-10 px-4 rounded-sm bg-slate-900 border border-slate-700 text-white text-xs font-black tracking-wider hover:border-cyan-400 hover:text-cyan-300 transition-all ${
                        currentIndex === 0 ? 'opacity-30 cursor-not-allowed' : ''
                    }`}
                >
                    ← {isEs ? 'ANTERIOR' : 'PREV'}
                </button>

                {/* Clickable 13-node chapter progress strip */}
                <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                    {slides.map((_, idx) => {
                        const isCurrent = idx === currentIndex;
                        const isPast = idx < currentIndex;
                        return (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => goToSlide(idx)}
                                title={`${isEs ? 'Archivo' : 'File'} ${idx + 1} / ${slides.length}`}
                                className={`h-2.5 rounded-full transition-all ${
                                    isCurrent
                                        ? (visualMode === 'MOTION_COMIC' ? 'w-7 bg-amber-400' : 'w-7 bg-cyan-400')
                                        : isPast
                                            ? 'w-2.5 bg-cyan-700 hover:bg-cyan-400'
                                            : 'w-2.5 bg-slate-700 hover:bg-slate-500'
                                }`}
                            />
                        );
                    })}
                    <span className="ml-2 text-[10px] font-bold text-slate-400 tabular-nums whitespace-nowrap">
                        {currentIndex + 1}/{slides.length}
                    </span>
                </div>

                <button
                    type="button"
                    onClick={handleNext}
                    disabled={isAnimating}
                    className={`h-10 px-5 rounded-sm border text-xs font-black tracking-wider transition-all whitespace-nowrap ${
                        visualMode === 'MOTION_COMIC'
                            ? 'bg-amber-400/15 border-amber-400 text-amber-200 hover:bg-amber-400 hover:text-slate-950'
                            : 'bg-cyan-950/70 border-cyan-500 text-cyan-200 hover:bg-cyan-400 hover:text-slate-950'
                    }`}
                >
                    {isStillTyping
                        ? (isEs ? 'COMPLETAR' : 'COMPLETE')
                        : currentIndex === slides.length - 1
                            ? (isEs ? 'ELEGIR BANDO →' : 'CHOOSE SIDE →')
                            : (isEs ? 'SIGUIENTE →' : 'NEXT →')}
                </button>
            </footer>
        </div>
    );
};

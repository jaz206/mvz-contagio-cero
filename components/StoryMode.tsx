import React, { useState, useEffect, useCallback } from 'react';
import { translations, Language } from '../translations';
import { useTypewriter } from '../hooks/useTypewriter';
import { StorySlide } from '../types';
import { GITHUB_SHIELD_LOGO_URL, GITHUB_ZOMBIE_LOGO_URL } from '../services/characterGithubImageService';

interface StoryModeProps {
    language: Language;
    onComplete: (choice: 'ALIVE' | 'ZOMBIE') => void;
    onSkip: () => void;
    startAtChoice?: boolean;
    slides?: StorySlide[];
}

/**
 * Classified S.H.I.E.L.D. Dossier story reader (13 canonical lore slides) followed by the
 * Hero Mode (Proyecto Lázaro) vs Zombie Mode (The Hunger) faction choice screen.
 * Supports keyboard navigation (ArrowLeft/ArrowRight/Enter/Space) and instant click-to-complete typing.
 */
export const StoryMode: React.FC<StoryModeProps> = ({ language, onComplete, onSkip, startAtChoice = false, slides: customSlides }) => {
    const t = translations[language].story;
    const isEs = language === 'es';
    const slides = customSlides?.map((slide) => ({
        text: isEs ? slide.textEs : slide.textEn || slide.textEs,
        image: slide.image
    })) || t.slides;

    const [currentIndex, setCurrentIndex] = useState(startAtChoice ? slides.length : 0);
    const [isFolderOpen, setIsFolderOpen] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const [pageTurn, setPageTurn] = useState('');
    const [isAnimating, setIsAnimating] = useState(false);
    const [skipTyping, setSkipTyping] = useState(false);
    const [selection, setSelection] = useState<'ALIVE' | 'ZOMBIE' | null>(null);
    const [zombieLogoFailed, setZombieLogoFailed] = useState(false);
    const [shieldLogoFailed, setShieldLogoFailed] = useState(false);

    const isChoiceScreen = currentIndex >= slides.length;
    const currentSlide = slides[currentIndex];

    const typedStoryText = useTypewriter(currentSlide?.text || '', 12, !isChoiceScreen && !isAnimating && isFolderOpen && !skipTyping);
    const displayedText = skipTyping ? (currentSlide?.text || '') : typedStoryText;
    const isStillTyping = !isChoiceScreen && !skipTyping && displayedText.length < (currentSlide?.text || '').length;

    useEffect(() => {
        const timer = setTimeout(() => setIsFolderOpen(true), 350);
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

    const handleNext = useCallback(() => {
        if (isAnimating || isChoiceScreen) return;
        if (isStillTyping) {
            setSkipTyping(true);
            return;
        }

        if (currentIndex === slides.length - 1) {
            setIsClosing(true);
            setTimeout(() => {
                setCurrentIndex(slides.length);
                setIsClosing(false);
            }, 450);
            return;
        }

        setIsAnimating(true);
        setPageTurn('turning-next');

        setTimeout(() => {
            setCurrentIndex((prev) => prev + 1);
            setPageTurn('');
            setIsAnimating(false);
        }, 320);
    }, [currentIndex, isAnimating, isChoiceScreen, isStillTyping, slides.length]);

    const handlePrev = useCallback(() => {
        if (isAnimating || currentIndex === 0 || isChoiceScreen) return;

        setIsAnimating(true);
        setPageTurn('turning-prev');

        setTimeout(() => {
            setCurrentIndex((prev) => Math.max(0, prev - 1));
            setPageTurn('');
            setIsAnimating(false);
        }, 320);
    }, [currentIndex, isAnimating, isChoiceScreen]);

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
        }, 950);
    };

    const renderContent = () => {
        if (isChoiceScreen) {
            return (
                <div className="fixed inset-0 z-[70] bg-slate-950 flex flex-col font-mono overflow-hidden animate-fade-in">
                    <div className="absolute inset-0 opacity-10 pointer-events-none bg-[linear-gradient(0deg,transparent_24%,rgba(6,182,212,0.3)_25%,rgba(6,182,212,0.3)_26%,transparent_27%,transparent_74%,rgba(6,182,212,0.3)_75%,rgba(6,182,212,0.3)_76%,transparent_77%,transparent),linear-gradient(90deg,transparent_24%,rgba(6,182,212,0.3)_25%,rgba(6,182,212,0.3)_26%,transparent_27%,transparent_74%,rgba(6,182,212,0.3)_75%,rgba(6,182,212,0.3)_76%,transparent_77%,transparent)] bg-[length:50px_50px]" />

                    <div className="relative z-20 flex items-center justify-between px-6 pt-5">
                        <button
                            type="button"
                            onClick={() => setCurrentIndex(0)}
                            className="border border-slate-700 bg-slate-900/80 hover:border-cyan-400 hover:text-white px-3.5 py-2 text-[10px] font-black uppercase tracking-widest text-slate-300 transition-colors"
                        >
                            ← {isEs ? 'RELEER HISTORIA' : 'REPLAY STORY'}
                        </button>
                        <div className="text-[10px] uppercase tracking-[0.3em] text-cyan-500">
                            ARGUS // {isEs ? 'SELECCIÓN DE BANDO' : 'FACTION SELECTION'}
                        </div>
                    </div>

                    <div className="relative z-10 text-center pt-4 pb-6 px-4">
                        <h2 className="text-3xl md:text-5xl font-black tracking-[0.2em] text-white uppercase drop-shadow-[0_0_12px_rgba(255,255,255,0.35)]">
                            {t.choose}
                        </h2>
                        <div className="w-64 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent mx-auto mt-3" />
                        <p className="text-cyan-400 text-xs mt-2 tracking-widest">
                            {isEs ? 'ELIGE TU CAMPAÑA EN CONTAGIO CERO' : 'CHOOSE YOUR CAMPAIGN PATH'}
                        </p>
                    </div>

                    <div className="flex-1 flex flex-col md:flex-row relative z-10">
                        {/* HERO MODE (ALIVE) */}
                        <div
                            className={`flex-1 relative group cursor-pointer transition-all duration-500 border-r border-slate-800 overflow-hidden
                              ${selection === 'ZOMBIE' ? 'opacity-20 grayscale pointer-events-none' : ''}
                              ${selection === 'ALIVE' ? 'flex-[2] bg-cyan-950/35' : 'hover:flex-[1.35] hover:bg-cyan-950/20'}
                          `}
                            onClick={() => handleChoice('ALIVE')}
                        >
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.18)_0%,rgba(2,6,23,0.95)_75%)]" />

                            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                                <div className="w-28 h-28 rounded-full border-2 border-cyan-400 flex items-center justify-center mb-6 shadow-[0_0_35px_rgba(6,182,212,0.35)] group-hover:scale-105 transition-transform duration-300 bg-slate-900/90 p-3 overflow-hidden">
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
                                <div className="text-[10px] font-bold tracking-[0.35em] text-cyan-500 uppercase mb-1">
                                    {isEs ? 'MODO HÉROE · PROYECTO LÁZARO' : 'HERO MODE · PROJECT LAZARUS'}
                                </div>
                                <h3 className="text-3xl md:text-4xl font-black text-white tracking-widest uppercase mb-3 group-hover:text-cyan-300 transition-colors">
                                    S.H.I.E.L.D.
                                </h3>
                                <p className="text-slate-300 font-sans text-sm max-w-sm leading-relaxed">
                                    {isEs
                                        ? '«Salva lo que queda. Captura a los caídos, administra los 15 Viales del Suero Omega y derroca a Fisk, Magneto y Doctor Doom.»'
                                        : '"Save what remains. Capture the fallen, manage the 15 Omega Serum Vials, and overthrow Fisk, Magneto, and Doctor Doom."'}
                                </p>

                                <div className={`mt-8 px-8 py-3 border border-cyan-400 text-xs font-black tracking-[0.28em] uppercase transition-all duration-300 ${selection === 'ALIVE' ? 'bg-cyan-400 text-black scale-105' : 'text-cyan-300 group-hover:bg-cyan-400 group-hover:text-black'}`}>
                                    {selection === 'ALIVE'
                                        ? (isEs ? 'ACCESO CONCEDIDO' : 'ACCESS GRANTED')
                                        : (isEs ? 'INICIAR PROYECTO LÁZARO →' : 'INITIATE PROTOCOL →')}
                                </div>
                            </div>
                        </div>

                        <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-[1px] bg-white/15 z-20">
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 bg-slate-950 border border-slate-700 rotate-45 flex items-center justify-center">
                                <span className="text-xs text-slate-400 -rotate-45 font-bold">VS</span>
                            </div>
                        </div>

                        {/* ZOMBIE MODE (THE HUNGER) */}
                        <div
                            className={`flex-1 relative group cursor-pointer transition-all duration-500 border-l border-slate-800 overflow-hidden
                              ${selection === 'ALIVE' ? 'opacity-20 grayscale pointer-events-none' : ''}
                              ${selection === 'ZOMBIE' ? 'flex-[2] bg-lime-950/35' : 'hover:flex-[1.35] hover:bg-lime-950/20'}
                          `}
                            onClick={() => handleChoice('ZOMBIE')}
                        >
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(132,204,22,0.16)_0%,rgba(2,6,23,0.95)_75%)]" />

                            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                                <div className="w-28 h-28 rounded-full border-2 border-lime-500 flex items-center justify-center mb-6 shadow-[0_0_35px_rgba(132,204,22,0.35)] group-hover:scale-105 transition-transform duration-300 bg-slate-900/90 p-3 overflow-hidden">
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
                                <div className="text-[10px] font-bold tracking-[0.35em] text-lime-500 uppercase mb-1">
                                    {isEs ? 'MODO ZOMBI · ACUERDO DE TRONOS' : 'ZOMBIE MODE · THE HUNGER'}
                                </div>
                                <h3 className="text-3xl md:text-4xl font-black text-white tracking-widest uppercase mb-3 group-hover:text-lime-400 transition-colors">
                                    THE HUNGER
                                </h3>
                                <p className="text-slate-300 font-sans text-sm max-w-sm leading-relaxed">
                                    {isEs
                                        ? '«Consume todo. Expande la plaga, caza a los últimos vivos y evoluciona bajo el hambre purificadora.»'
                                        : '"Consume everything. Spread the plague, hunt the last survivors, and evolve under the purifying hunger."'}
                                </p>

                                <div className={`mt-8 px-8 py-3 border border-lime-500 text-xs font-black tracking-[0.28em] uppercase transition-all duration-300 ${selection === 'ZOMBIE' ? 'bg-lime-500 text-black scale-105' : 'text-lime-400 group-hover:bg-lime-500 group-hover:text-black'}`}>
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

        const rotation = currentIndex % 2 === 0 ? '-rotate-1' : 'rotate-1';

        return (
            <div className="flex flex-col md:flex-row h-full w-full bg-white shadow-inner">
                {/* LEFT: EVIDENCE PHOTO */}
                <div className="w-full md:w-[54%] h-[46%] md:h-full relative bg-[#1e293b] border-r border-slate-400 flex items-center justify-center overflow-hidden shadow-[inset_-10px_0_20px_rgba(0,0,0,0.35)] p-4">
                    <div className={`relative bg-white p-3 pb-7 shadow-2xl transform transition-all duration-500 ease-out hover:rotate-0 hover:scale-[1.03] group ${rotation} max-w-[90%] max-h-[90%] flex flex-col`}>
                        <div className="relative overflow-hidden border border-slate-200 bg-black">
                            <img src={slide.image} alt={`Evidencia ${currentIndex + 1}`} className="w-full h-full object-contain max-h-[58vh]" referrerPolicy="no-referrer" />
                        </div>
                        <div className="mt-2.5 flex justify-between items-end px-1">
                            <div className="font-mono text-[10px] font-bold text-slate-500">FIG. {currentIndex + 1}A</div>
                            <div className="font-mono text-xs font-bold text-blue-900">
                                {isEs ? `Evidencia #${1024 + currentIndex}` : `Evidence #${1024 + currentIndex}`}
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT: CLASSIFIED REPORT */}
                <div
                    className="w-full md:w-[46%] h-[54%] md:h-full p-6 md:p-9 flex flex-col bg-[#fdfbf7] relative cursor-pointer"
                    onClick={() => { if (isStillTyping) setSkipTyping(true); }}
                >
                    <div className="absolute inset-0 opacity-35 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#e5e7eb 1px, transparent 1px)', backgroundSize: '100% 2rem' }} />
                    <div className="relative z-10 flex-1 overflow-y-auto pr-2">
                        <div className="flex justify-between items-end border-b-2 border-slate-800 pb-2.5 mb-5">
                            <div>
                                <h4 className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest">
                                    {isEs ? 'Informe de Incidente // ARGUS' : 'Incident Report // ARGUS'}
                                </h4>
                                <h2 className="text-lg md:text-xl font-black text-slate-900 font-mono">
                                    {isEs ? `ARCHIVO #${1024 + currentIndex}` : `FILE #${1024 + currentIndex}`}
                                </h2>
                            </div>
                            <div className="text-right">
                                <div className="text-[10px] font-mono text-slate-500">
                                    {isEs ? 'CONTAGIO CERO' : 'ZERO CONTAGION'}
                                </div>
                                <div className="text-[11px] font-mono font-black text-red-700 border-2 border-red-700 px-1.5 inline-block mt-1 rotate-[-2deg]">
                                    TOP SECRET
                                </div>
                            </div>
                        </div>
                        <div className="font-mono text-sm md:text-[15px] text-slate-900 leading-relaxed space-y-3.5 font-medium min-h-[180px]">
                            {displayedText.split('\n').map((line, i) => <p key={i}>{line}</p>)}
                            {isStillTyping && <span className="inline-block w-2 h-4 bg-slate-600 animate-pulse align-middle ml-1" />}
                        </div>
                    </div>
                    <div className="relative z-10 mt-4 pt-3 border-t border-slate-300 flex justify-between items-center font-mono">
                        <div className="text-[10px] font-bold text-slate-500 tracking-wider">
                            {isStillTyping
                                ? (isEs ? 'CLIC O ESPACIO PARA COMPLETAR' : 'CLICK OR SPACE TO COMPLETE')
                                : 'ARCHIVOS S.H.I.E.L.D. // PROYECTO LÁZARO'}
                        </div>
                        <div className="text-xs font-bold text-slate-600">
                            {isEs ? `PÁG. ${currentIndex + 1} / ${slides.length}` : `PG. ${currentIndex + 1} / ${slides.length}`}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="fixed inset-0 z-[60] bg-[#0f172a] flex items-center justify-center perspective-[1500px] overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#1e293b_0%,_#020617_100%)]" />
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

            {!isChoiceScreen && (
                <button
                    type="button"
                    onClick={onSkip}
                    className="absolute top-6 right-6 z-50 text-cyan-300 text-xs font-mono font-black tracking-[0.2em] hover:bg-cyan-500 hover:text-black transition-colors border border-cyan-500/70 px-4 py-2 bg-slate-950/85 backdrop-blur uppercase"
                >
                    {isEs ? 'SALTAR HISTORIA ⏭' : 'SKIP STORY ⏭'}
                </button>
            )}

            {!isChoiceScreen && (
                <div className={`relative w-[94%] h-[80%] max-w-6xl bg-[#d1d5db] shadow-[0_30px_60px_rgba(0,0,0,0.85)] transition-all duration-700 ease-out rounded-r-md border-l-[12px] border-slate-600 origin-left
                    ${isFolderOpen && !isClosing ? 'translate-x-0 opacity-100 scale-100' : '-translate-x-12 opacity-0 scale-95'}
                `}>
                    <div className="absolute -top-7 left-0 w-56 h-7 bg-[#9ca3af] rounded-t-md border-t border-x border-white/25 flex items-center px-4 shadow-inner">
                        <span className="text-[10px] font-mono font-black text-slate-900 tracking-widest uppercase">
                            {isEs ? 'PROYECTO: LÁZARO' : 'PROJECT: LAZARUS'}
                        </span>
                    </div>

                    <div className="w-full h-full bg-white relative overflow-hidden flex rounded-r-sm">
                        {renderContent()}
                        {pageTurn && <div className="absolute inset-0 bg-slate-950/15 z-50 transition-opacity duration-300" />}
                    </div>

                    {isFolderOpen && !isClosing && (
                        <div className="absolute -bottom-16 w-full flex justify-center items-center gap-4 animate-fade-in">
                            <button
                                type="button"
                                onClick={handlePrev}
                                disabled={currentIndex === 0 || isAnimating}
                                className={`h-11 px-4 rounded-sm bg-slate-900 border border-slate-600 flex items-center justify-center text-white font-mono text-xs font-black hover:border-cyan-400 hover:text-cyan-300 transition-all ${currentIndex === 0 ? 'opacity-30 cursor-not-allowed' : ''}`}
                            >
                                ← {isEs ? 'ANTERIOR' : 'PREV'}
                            </button>
                            <div className="h-11 px-5 bg-slate-950/90 border border-slate-700 rounded-sm flex items-center justify-center text-cyan-300 font-mono text-xs font-bold tracking-widest shadow-lg tabular-nums">
                                {isEs ? `ARCHIVO ${currentIndex + 1} / ${slides.length}` : `FILE ${currentIndex + 1} / ${slides.length}`}
                            </div>
                            <button
                                type="button"
                                onClick={handleNext}
                                disabled={isAnimating}
                                className="h-11 px-5 rounded-sm bg-cyan-950/70 border border-cyan-500 flex items-center justify-center text-cyan-200 font-mono text-xs font-black hover:bg-cyan-400 hover:text-black transition-all"
                            >
                                {isStillTyping
                                    ? (isEs ? 'COMPLETAR' : 'COMPLETE')
                                    : currentIndex === slides.length - 1
                                        ? (isEs ? 'ELEGIR BANDO →' : 'CHOOSE SIDE →')
                                        : (isEs ? 'SIGUIENTE →' : 'NEXT →')}
                            </button>
                        </div>
                    )}
                </div>
            )}

            {isChoiceScreen && renderContent()}
        </div>
    );
};

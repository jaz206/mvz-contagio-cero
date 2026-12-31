import React, { useState, useEffect, useCallback } from 'react';
import { Language } from '../translations';
import { useTypewriter } from '../hooks/useTypewriter';
import { IntroSlide } from '../types';

export interface IntroSequenceProps {
    language: Language;
    onComplete: () => void;
    playerAlignment: 'ALIVE' | 'ZOMBIE';
    slides: IntroSlide[];
}

/**
 * Interactive tactical prologue briefing sequence (MH0: Cadenas Rotas / Hunger Log).
 * Supports keyboard navigation (ArrowLeft/ArrowRight/Enter), instant typewriter skip,
 * back navigation, and direct skip to the opening mission.
 */
export const IntroSequence: React.FC<IntroSequenceProps> = ({ language, onComplete, playerAlignment, slides }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [textVisible, setTextVisible] = useState(false);
    const [skipTyping, setSkipTyping] = useState(false);

    const localizedSlides = slides.map((slide) => ({
        text: language === 'es' ? slide.textEs : slide.textEn || slide.textEs,
        image: slide.image
    }));
    const currentSlide = localizedSlides[currentIndex];
    const typedText = useTypewriter(currentSlide?.text || '', 14, !isTransitioning && textVisible && !skipTyping);
    const displayedText = skipTyping ? (currentSlide?.text || '') : typedText;
    const isStillTyping = !skipTyping && displayedText.length < (currentSlide?.text || '').length;

    // Preload all intro slide media in the background on mount so subsequent slides appear faster.
    useEffect(() => {
        const preloaded: HTMLImageElement[] = [];
        slides.forEach((slide) => {
            if (!slide?.image) return;
            const img = new Image();
            img.referrerPolicy = 'no-referrer';
            img.src = slide.image;
            preloaded.push(img);
        });
        return () => {
            preloaded.length = 0;
        };
    }, [slides]);

    useEffect(() => {
        setCurrentIndex(0);
        setIsTransitioning(false);
        setImageLoaded(false);
        setTextVisible(false);
        setSkipTyping(false);
    }, [language, playerAlignment, slides]);

    useEffect(() => {
        if (isTransitioning) return;

        setTextVisible(false);
        setSkipTyping(false);
        const timer = setTimeout(() => setTextVisible(true), 180);
        return () => clearTimeout(timer);
    }, [currentIndex, isTransitioning]);

    const transitionToIndex = useCallback((nextIndex: number) => {
        if (isTransitioning) return;
        if (nextIndex < 0) return;
        if (nextIndex >= localizedSlides.length) {
            onComplete();
            return;
        }

        setIsTransitioning(true);
        setImageLoaded(false);
        setTextVisible(false);
        setSkipTyping(false);

        setTimeout(() => {
            setCurrentIndex(nextIndex);
            setIsTransitioning(false);
        }, 240);
    }, [isTransitioning, localizedSlides, onComplete]);

    const handleNext = useCallback(() => {
        if (isStillTyping) {
            setSkipTyping(true);
            return;
        }
        transitionToIndex(currentIndex + 1);
    }, [currentIndex, isStillTyping, transitionToIndex]);

    const handlePrev = useCallback(() => {
        if (currentIndex <= 0) return;
        transitionToIndex(currentIndex - 1);
    }, [currentIndex, transitionToIndex]);

    useEffect(() => {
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
    }, [handleNext, handlePrev]);

    if (!currentSlide) return null;

    const isZombie = playerAlignment === 'ZOMBIE';
    const isEs = language === 'es';
    const themeColor = isZombie ? 'text-lime-400' : 'text-cyan-400';
    const borderColor = isZombie ? 'border-lime-500/70' : 'border-cyan-500/70';
    const bgColor = isZombie ? 'bg-lime-950/35' : 'bg-cyan-950/35';
    const progressColor = isZombie ? 'bg-lime-500' : 'bg-cyan-400';
    const isLastSlide = currentIndex === localizedSlides.length - 1;

    return (
        <div className="fixed inset-0 h-[100dvh] z-[100] flex flex-col overflow-hidden bg-slate-950 font-sans md:flex-row">
            {/* Lightweight CSS Ambient Glow (avoids decoding large animated GIFs twice under blur-3xl) */}
            <div
                className="absolute inset-0 z-0 pointer-events-none"
                style={{
                    background: isZombie
                        ? 'radial-gradient(circle at 30% 50%, rgba(132,204,22,0.16) 0%, rgba(2,6,23,0.96) 70%)'
                        : 'radial-gradient(circle at 30% 50%, rgba(6,182,212,0.16) 0%, rgba(2,6,23,0.96) 70%)'
                }}
            />

            {/* Subtle Scanlines */}
            <div className="absolute inset-0 z-[40] pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.2)_50%)] bg-[length:100%_4px]" />

            {/* Left Visual Feed */}
            <div className="relative z-10 flex h-[34dvh] sm:h-[40dvh] shrink-0 items-center justify-center border-b border-slate-800 bg-slate-950/60 p-3 sm:p-4 backdrop-blur-sm md:h-auto md:flex-1 md:border-b-0 md:border-r md:p-10">
                <div className={`relative flex h-full w-full max-h-[82vh] max-w-5xl items-center justify-center overflow-hidden border bg-black p-1.5 shadow-[0_0_50px_rgba(0,0,0,0.7)] ${borderColor}`}>
                    <div className={`absolute left-0 top-0 z-20 h-4 w-4 border-l-2 border-t-2 ${borderColor}`} />
                    <div className={`absolute right-0 top-0 z-20 h-4 w-4 border-r-2 border-t-2 ${borderColor}`} />
                    <div className={`absolute bottom-0 left-0 z-20 h-4 w-4 border-b-2 border-l-2 ${borderColor}`} />
                    <div className={`absolute bottom-0 right-0 z-20 h-4 w-4 border-b-2 border-r-2 ${borderColor}`} />

                    {(isTransitioning || !imageLoaded) && (
                        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/85 backdrop-blur-sm font-mono pointer-events-none">
                            <div className={`text-xs font-black uppercase tracking-[0.35em] animate-pulse ${themeColor}`}>
                                {isZombie
                                    ? (isEs ? 'CARGANDO REGISTRO...' : 'FEEDING SIGNAL...')
                                    : (isEs ? 'DESCIFRANDO SEÑAL ARGUS...' : 'DECRYPTING ARGUS FEED...')}
                            </div>
                        </div>
                    )}

                    <img
                        key={currentIndex}
                        src={currentSlide.image}
                        alt={`Escena ${currentIndex + 1}`}
                        onLoad={() => setImageLoaded(true)}
                        onError={() => setImageLoaded(true)}
                        className={`h-full w-full object-contain transition-opacity duration-300 ${isTransitioning || !imageLoaded ? 'opacity-0' : 'opacity-100'}`}
                        referrerPolicy="no-referrer"
                    />

                    {!isTransitioning && (
                        <div className="absolute left-4 top-4 flex items-center gap-2 border border-slate-700/80 bg-slate-950/85 backdrop-blur-sm px-3 py-1 font-mono">
                            <div className={`h-2 w-2 rounded-full ${isZombie ? 'bg-lime-500 animate-pulse' : 'bg-emerald-400'}`} />
                            <span className="text-[10px] font-bold tracking-widest text-slate-200">
                                {isZombie ? `HUNGER_CAM_${currentIndex + 1}` : `ARGUS_CAM_${101 + currentIndex}`} // {isZombie ? 'INFECTADO' : 'EN DIRECTO'}
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* Right Narrative Terminal */}
            <div className="relative z-20 flex flex-1 min-h-0 w-full flex-col border-l border-slate-800 bg-slate-950/95 shadow-2xl md:flex-none md:w-[460px]">
                <div className={`shrink-0 border-b border-slate-800 px-4 sm:px-6 py-3.5 sm:py-5 ${bgColor}`}>
                    <div className="mb-3 flex items-center justify-between gap-2">
                        <div>
                            <div className="text-[9px] font-mono font-bold uppercase tracking-[0.3em] text-slate-400">
                                {isZombie
                                    ? (isEs ? 'PRÓLOGO · MODO ZOMBI' : 'PROLOGUE · ZOMBIE MODE')
                                    : (isEs ? 'PRÓLOGO · MODO HÉROE' : 'PROLOGUE · HERO MODE')}
                            </div>
                            <h2 className={`text-lg font-black uppercase tracking-[0.18em] ${themeColor}`}>
                                {isZombie ? 'EL DESPERTAR DEL HAMBRE' : 'MH0: CADENAS ROTAS'}
                            </h2>
                        </div>
                        <button
                            type="button"
                            onClick={onComplete}
                            className="shrink-0 border border-slate-700 bg-slate-900/80 hover:border-cyan-400 hover:text-white px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-widest text-slate-300 transition-colors"
                        >
                            {isEs ? 'SALTAR ⏭' : 'SKIP ⏭'}
                        </button>
                    </div>

                    <div className="h-1.5 w-full bg-slate-800 overflow-hidden rounded-full">
                        <div
                            className={`h-full transition-all duration-300 ease-out ${progressColor}`}
                            style={{ width: `${((currentIndex + 1) / localizedSlides.length) * 100}%` }}
                        />
                    </div>

                    <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-400">
                        <span>{isEs ? `REGISTRO ${currentIndex + 1} DE ${localizedSlides.length}` : `LOG ${currentIndex + 1} OF ${localizedSlides.length}`}</span>
                        <span className="tabular-nums">{Math.round(((currentIndex + 1) / localizedSlides.length) * 100)}%</span>
                    </div>
                </div>

                <div
                    className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6 md:p-7 cursor-pointer scrollbar-thin scrollbar-thumb-cyan-900"
                    onClick={() => { if (isStillTyping) setSkipTyping(true); }}
                    title={isStillTyping ? (isEs ? 'Haz clic para mostrar el texto completo' : 'Click to show full text') : undefined}
                >
                    {isTransitioning ? (
                        <div className="flex flex-col gap-3 animate-pulse opacity-50">
                            <div className="h-2.5 w-3/4 bg-slate-800" />
                            <div className="h-2.5 w-full bg-slate-800" />
                            <div className="h-2.5 w-5/6 bg-slate-800" />
                            <div className="h-2.5 w-1/2 bg-slate-800" />
                        </div>
                    ) : (
                        <div className={`transition-all duration-300 ${textVisible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'}`}>
                            <div className="mb-4 flex items-center justify-between font-mono text-[10px] text-slate-500 border-b border-slate-800/80 pb-2">
                                <span>{isZombie ? '> SEÑAL DE LA COLMENA' : '> TRANSCRIPCIÓN ARGUS // OHIO'}</span>
                                {isStillTyping && (
                                    <span className="text-cyan-400/80">{isEs ? 'CLIC PARA COMPLETAR' : 'CLICK TO COMPLETE'}</span>
                                )}
                            </div>

                            <p className="relative whitespace-pre-wrap border-l-2 border-cyan-800/70 pl-4 font-sans text-sm md:text-[15px] leading-relaxed text-slate-100">
                                {displayedText}
                                {isStillTyping && (
                                    <span className="ml-1 inline-block h-[1.1em] w-2 translate-y-[2px] animate-pulse align-middle bg-cyan-400" />
                                )}
                            </p>
                        </div>
                    )}
                </div>

                <div className="shrink-0 border-t border-slate-800 bg-slate-950/95 p-3.5 sm:p-5 flex items-center gap-3 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
                    <button
                        type="button"
                        onClick={handlePrev}
                        disabled={currentIndex === 0 || isTransitioning}
                        className="px-4 py-3.5 border border-slate-700 bg-slate-900/70 text-slate-200 hover:border-cyan-500 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed text-xs font-mono font-black transition-colors"
                        aria-label={isEs ? 'Anterior' : 'Previous'}
                    >
                        ←
                    </button>
                    <button
                        type="button"
                        onClick={handleNext}
                        disabled={isTransitioning}
                        className={`flex-1 border py-3.5 px-4 text-xs font-mono font-black uppercase tracking-[0.2em] transition-all ${
                            isZombie
                                ? 'border-lime-500 bg-lime-950/40 text-lime-300 hover:bg-lime-500 hover:text-black'
                                : 'border-cyan-500 bg-cyan-950/40 text-cyan-200 hover:bg-cyan-400 hover:text-black'
                        } ${isTransitioning ? 'cursor-wait opacity-50' : ''}`}
                    >
                        {isStillTyping
                            ? (isEs ? 'MOSTRAR TEXTO' : 'SHOW TEXT')
                            : isLastSlide
                                ? (isZombie
                                    ? (isEs ? 'COMENZAR CACERÍA →' : 'START HUNT →')
                                    : (isEs ? 'DESPLEGAR EN MH0 →' : 'DEPLOY TO MH0 →'))
                                : (isEs ? 'SIGUIENTE REGISTRO →' : 'NEXT LOG →')}
                    </button>
                </div>
            </div>
        </div>
    );
};

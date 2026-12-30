import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { PageFlip } from 'page-flip';
import { GITHUB_SHIELD_LOGO_URL } from '../services/characterGithubImageService';
import { isCosmicAudioEnabled } from '../services/cosmicAudioService';

export interface DossierSlideItem {
    text: string;
    image: string;
}

export interface DossierFlipBookHandle {
    flipNext: () => void;
    flipPrev: () => void;
    flipToSpread: (slideIndex: number) => void;
    flipToCover: () => void;
    getCurrentPageIndex: () => number;
}

interface DossierFlipBookProps {
    slides: DossierSlideItem[];
    isEs: boolean;
    onPageChange: (bookPageIndex: number, slideIndex: number, isCover: boolean, isBackCover: boolean) => void;
    onChooseFaction: () => void;
}

const escapeHtml = (value: string) => value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const getTimelineMeta = (index: number, total: number, isEs: boolean) => {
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

const playPaperFlipSound = () => {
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
        filter.frequency.setValueAtTime(1450, ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(580, ctx.currentTime + duration);
        filter.Q.value = 1.4;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.16, ctx.currentTime);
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

/**
 * Interactive realistic page-curl classified S.H.I.E.L.D. Dossier powered by StPageFlip (page-flip).
 * Starts closed on the embossed S.H.I.E.L.D. / TOP SECRET hardcover and supports natural corner drag,
 * swipe, edge click, and programmatic navigation across all 13 narrative spreads.
 */
export const DossierFlipBook = forwardRef<DossierFlipBookHandle, DossierFlipBookProps>(({
    slides,
    isEs,
    onPageChange,
    onChooseFaction
}, ref) => {
    const hostRef = useRef<HTMLDivElement>(null);
    const flipRef = useRef<PageFlip | null>(null);
    const currentPageRef = useRef<number>(0);
    const onPageChangeRef = useRef(onPageChange);
    const onChooseFactionRef = useRef(onChooseFaction);

    onPageChangeRef.current = onPageChange;
    onChooseFactionRef.current = onChooseFaction;

    useImperativeHandle(ref, () => ({
        flipNext: () => {
            try {
                flipRef.current?.flipNext('bottom');
            } catch {
                // Ignore if already at last page
            }
        },
        flipPrev: () => {
            try {
                flipRef.current?.flipPrev('bottom');
            } catch {
                // Ignore if already at cover
            }
        },
        flipToSpread: (slideIndex: number) => {
            try {
                // Cover is 0; slide 0 occupies pages 1 (left) & 2 (right), slide k -> page (k * 2 + 1)
                const targetPage = Math.max(1, Math.min(slides.length * 2, slideIndex * 2 + 1));
                flipRef.current?.flip(targetPage, 'bottom');
            } catch {
                // Ignore invalid flip target
            }
        },
        flipToCover: () => {
            try {
                flipRef.current?.flip(0, 'bottom');
            } catch {
                // Ignore
            }
        },
        getCurrentPageIndex: () => currentPageRef.current
    }), [slides.length]);

    useEffect(() => {
        const container = hostRef.current;
        if (!container || slides.length === 0) return;

        // Clean any leftover child from previous StrictMode pass
        container.innerHTML = '';

        const bookEl = document.createElement('div');
        bookEl.className = 'argus-flipbook-root';
        container.appendChild(bookEl);

        const pagesHtml: string[] = [];

        // PAGE 0: CLOSED S.H.I.E.L.D. HARDCOVER (TOP SECRET)
        pagesHtml.push(`
            <div class="argus-page" data-density="hard">
                <div class="argus-cover-front">
                    <div class="argus-cover-spine"></div>
                    <div class="argus-cover-rivet argus-rivet-tl"></div>
                    <div class="argus-cover-rivet argus-rivet-tr"></div>
                    <div class="argus-cover-rivet argus-rivet-bl"></div>
                    <div class="argus-cover-rivet argus-rivet-br"></div>

                    <div class="argus-cover-inner">
                        <div class="argus-cover-topbar">
                            <span>S.H.I.E.L.D. // ARGUS</span>
                            <span>REF: 616-OMEGA-01</span>
                        </div>

                        <div class="argus-cover-center">
                            <div class="argus-cover-crest-ring">
                                <img src="${GITHUB_SHIELD_LOGO_URL}" alt="S.H.I.E.L.D." referrerpolicy="no-referrer" class="argus-cover-crest" />
                            </div>
                            <div class="argus-cover-kicker">${isEs ? 'EXPEDIENTE CLASIFICADO DE CAMPAÑA' : 'CLASSIFIED CAMPAIGN DOSSIER'}</div>
                            <h1 class="argus-cover-title">${isEs ? 'PROYECTO: LÁZARO' : 'PROJECT: LAZARUS'}</h1>
                            <div class="argus-cover-subtitle">${isEs ? 'CONTAGIO CERO · ARCHIVOS DEL DÍA CERO' : 'ZERO CONTAGION · DAY ZERO ARCHIVES'}</div>

                            <div class="argus-cover-stamp">
                                <span>TOP SECRET</span>
                                <small>${isEs ? 'NIVEL DE ACCESO: OMEGA' : 'CLEARANCE: OMEGA'}</small>
                            </div>
                        </div>

                        <div class="argus-cover-footer">
                            <div class="argus-cover-meta">
                                <span>${isEs ? `${slides.length} INFORMES DE INCIDENTE` : `${slides.length} INCIDENT REPORTS`}</span>
                                <span>EARTH-616 // OHIO</span>
                            </div>
                            <div class="argus-cover-hint">
                                ${isEs ? 'ARRASTRA LA ESQUINA O HAZ CLIC PARA ABRIR →' : 'DRAG CORNER OR CLICK TO OPEN →'}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `);

        // PAGES 1..(slides.length * 2): 13 TWO-PAGE SPREADS (LEFT: PHOTO, RIGHT: CLASSIFIED REPORT)
        slides.forEach((slide, idx) => {
            const meta = getTimelineMeta(idx, slides.length, isEs);
            const rotClass = idx % 2 === 0 ? 'argus-polaroid-left' : 'argus-polaroid-right';
            const paragraphsHtml = slide.text
                .split('\n')
                .filter((line) => line.trim().length > 0)
                .map((line) => `<p>${escapeHtml(line)}</p>`)
                .join('');

            // LEFT PAGE: EVIDENCE BOARD + POLAROID
            pagesHtml.push(`
                <div class="argus-page" data-density="soft">
                    <div class="argus-page-photo">
                        <div class="argus-spine-shadow-left"></div>
                        <div class="argus-photo-header">
                            <span>${escapeHtml(meta.day)}</span>
                            <span>${isEs ? `CONTAGIO ${meta.infectionPct}%` : `INFECTION ${meta.infectionPct}%`}</span>
                        </div>
                        <div class="argus-photo-stage">
                            <div class="argus-polaroid ${rotClass}">
                                <div class="argus-tape argus-tape-tl"></div>
                                <div class="argus-tape argus-tape-tr"></div>
                                <div class="argus-polaroid-frame">
                                    <img src="${escapeHtml(slide.image)}" alt="Evidencia ${idx + 1}" referrerpolicy="no-referrer" />
                                </div>
                                <div class="argus-polaroid-caption">
                                    <span>FIG. ${idx + 1}A</span>
                                    <strong>${isEs ? `Evidencia #${1024 + idx}` : `Evidence #${1024 + idx}`}</strong>
                                </div>
                            </div>
                        </div>
                        <div class="argus-photo-footer">
                            <span>ARGUS // ARCHIVO FOTOGRÁFICO</span>
                            <span>${idx + 1} / ${slides.length}</span>
                        </div>
                    </div>
                </div>
            `);

            // RIGHT PAGE: WEATHERED ARCHIVAL CLASSIFIED REPORT
            pagesHtml.push(`
                <div class="argus-page" data-density="soft">
                    <div class="argus-page-report">
                        <div class="argus-spine-shadow-right"></div>
                        <div class="argus-report-lines"></div>
                        <div class="argus-report-inner">
                            <div class="argus-report-header">
                                <div>
                                    <div class="argus-report-kicker">${isEs ? 'INFORME DE INCIDENTE // ARGUS' : 'INCIDENT REPORT // ARGUS'}</div>
                                    <div class="argus-report-title">${isEs ? `ARCHIVO #${1024 + idx}` : `FILE #${1024 + idx}`}</div>
                                    <div class="argus-report-status">${escapeHtml(meta.status)}</div>
                                </div>
                                <div class="argus-report-stamp-wrap">
                                    <div class="argus-report-stamp-sub">CONTAGIO CERO</div>
                                    <div class="argus-report-stamp">TOP SECRET</div>
                                </div>
                            </div>
                            <div class="argus-report-body">
                                ${paragraphsHtml}
                            </div>
                            <div class="argus-report-footer">
                                <span>${isEs ? 'ARCHIVOS S.H.I.E.L.D. // PROYECTO LÁZARO' : 'S.H.I.E.L.D. ARCHIVES // PROJECT LAZARUS'}</span>
                                <strong>${isEs ? `PÁG. ${idx + 1} / ${slides.length}` : `PG. ${idx + 1} / ${slides.length}`}</strong>
                            </div>
                        </div>
                    </div>
                </div>
            `);
        });

        // FINAL PAGE: BACK HARDCOVER WITH DIRECT FACTION CHOICE CTA
        pagesHtml.push(`
            <div class="argus-page" data-density="hard">
                <div class="argus-cover-back">
                    <div class="argus-cover-rivet argus-rivet-tl"></div>
                    <div class="argus-cover-rivet argus-rivet-tr"></div>
                    <div class="argus-cover-rivet argus-rivet-bl"></div>
                    <div class="argus-cover-rivet argus-rivet-br"></div>
                    <div class="argus-cover-inner">
                        <div class="argus-cover-topbar">
                            <span>S.H.I.E.L.D. // BÚNKER OHIO</span>
                            <span>${isEs ? 'FIN DE TRANSMISIÓN' : 'END OF TRANSMISSION'}</span>
                        </div>
                        <div class="argus-cover-center">
                            <div class="argus-cover-crest-ring argus-cover-crest-small">
                                <img src="${GITHUB_SHIELD_LOGO_URL}" alt="S.H.I.E.L.D." referrerpolicy="no-referrer" class="argus-cover-crest" />
                            </div>
                            <div class="argus-cover-kicker">${isEs ? 'EXPEDIENTE COMPLETADO' : 'DOSSIER COMPLETE'}</div>
                            <h2 class="argus-back-title">${isEs ? 'DECISIÓN OPERATIVA' : 'OPERATIONAL DECISION'}</h2>
                            <p class="argus-back-desc">
                                ${isEs
                                    ? 'La Tríada controla Norteamérica. El Suero Omega es nuestra última carta. Elige tu bando para iniciar la campaña.'
                                    : 'The Triad controls North America. The Omega Serum is our last card. Choose your side to start the campaign.'}
                            </p>
                            <button type="button" data-action="choose-faction" class="argus-back-cta">
                                ${isEs ? 'ELEGIR TU BANDO →' : 'CHOOSE YOUR SIDE →'}
                            </button>
                        </div>
                        <div class="argus-cover-footer">
                            <div class="argus-cover-meta">
                                <span>PROYECTO: LÁZARO</span>
                                <span>CONTAGIO CERO</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `);

        bookEl.innerHTML = pagesHtml.join('');

        // Compute ideal page size from current container dimensions
        const rect = container.getBoundingClientRect();
        const availW = Math.max(320, rect.width - 24);
        const availH = Math.max(380, rect.height - 20);
        const isDesktop = window.innerWidth >= 768;
        const pageW = isDesktop ? Math.min(540, Math.floor(availW / 2)) : Math.min(460, Math.floor(availW));
        const pageH = Math.min(640, Math.floor(availH));

        const pageFlip = new PageFlip(bookEl, {
            width: pageW,
            height: pageH,
            size: 'stretch' as any,
            minWidth: 280,
            maxWidth: 600,
            minHeight: 360,
            maxHeight: 680,
            drawShadow: true,
            flippingTime: 820,
            usePortrait: true,
            startZIndex: 10,
            autoSize: true,
            maxShadowOpacity: 0.62,
            showCover: true,
            mobileScrollSupport: false,
            clickEventForward: true,
            useMouseEvents: true,
            swipeDistance: 24,
            showPageCorners: true,
            disableFlipByClick: false
        });

        pageFlip.loadFromHTML(bookEl.querySelectorAll('.argus-page'));
        flipRef.current = pageFlip;
        currentPageRef.current = 0;
        onPageChangeRef.current(0, 0, true, false);

        const totalBookPages = slides.length * 2 + 2;

        pageFlip.on('flip', (ev: any) => {
            const pageIdx = typeof ev?.data === 'number' ? ev.data : 0;
            currentPageRef.current = pageIdx;
            playPaperFlipSound();
            const isCover = pageIdx === 0;
            const isBackCover = pageIdx >= totalBookPages - 1;
            const slideIdx = isCover
                ? 0
                : isBackCover
                    ? slides.length - 1
                    : Math.min(slides.length - 1, Math.floor((pageIdx - 1) / 2));
            onPageChangeRef.current(pageIdx, slideIdx, isCover, isBackCover);
        });

        const handleDelegatedClick = (event: MouseEvent) => {
            const target = event.target as HTMLElement | null;
            if (target?.closest('[data-action="choose-faction"]')) {
                event.stopPropagation();
                onChooseFactionRef.current();
            }
        };
        container.addEventListener('click', handleDelegatedClick);

        return () => {
            container.removeEventListener('click', handleDelegatedClick);
            try {
                pageFlip.destroy();
            } catch {
                // Ignore cleanup errors
            }
            flipRef.current = null;
        };
    }, [slides, isEs]);

    return (
        <div className="relative w-full h-full flex items-center justify-center p-2 md:p-4 overflow-hidden">
            <style>{`
                .argus-flipbook-wrapper {
                    width: 100%;
                    height: 100%;
                    max-width: 1120px;
                    max-height: 680px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .stf__parent {
                    margin: 0 auto !important;
                }
                .argus-page {
                    overflow: hidden;
                    user-select: none;
                    -webkit-user-select: none;
                    box-sizing: border-box;
                }

                /* FRONT & BACK HARDCOVER (Inner surface so StPageFlip owns .stf__item display/position) */
                .argus-cover-front,
                .argus-cover-back {
                    width: 100%;
                    height: 100%;
                    background:
                        radial-gradient(circle at 50% 35%, rgba(14, 116, 144, 0.22), transparent 62%),
                        repeating-linear-gradient(45deg, rgba(255,255,255,0.015) 0 2px, transparent 2px 6px),
                        linear-gradient(155deg, #111c30 0%, #09101d 55%, #050912 100%);
                    border: 2px solid #2b3c56;
                    box-shadow: inset 0 0 60px rgba(0, 0, 0, 0.85);
                    position: relative;
                    color: #e2e8f0;
                    box-sizing: border-box;
                    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
                }
                .argus-cover-spine {
                    position: absolute;
                    top: 0;
                    bottom: 0;
                    left: 0;
                    width: 20px;
                    background: linear-gradient(90deg, #1e293b 0%, #0f172a 45%, rgba(0,0,0,0.65) 100%);
                    border-right: 1px solid rgba(148, 163, 184, 0.25);
                    z-index: 2;
                }
                .argus-cover-rivet {
                    position: absolute;
                    width: 8px;
                    height: 8px;
                    border-radius: 9999px;
                    background: radial-gradient(circle at 35% 35%, #94a3b8, #334155 70%, #0f172a);
                    border: 1px solid rgba(15, 23, 42, 0.9);
                    z-index: 5;
                }
                .argus-rivet-tl { top: 14px; left: 28px; }
                .argus-rivet-tr { top: 14px; right: 14px; }
                .argus-rivet-bl { bottom: 14px; left: 28px; }
                .argus-rivet-br { bottom: 14px; right: 14px; }
                .argus-cover-back .argus-rivet-tl { left: 14px; }
                .argus-cover-back .argus-rivet-bl { left: 14px; }

                .argus-cover-inner {
                    position: relative;
                    z-index: 3;
                    height: 100%;
                    padding: 26px 28px 24px 38px;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    box-sizing: border-box;
                }
                .argus-cover-back .argus-cover-inner {
                    padding: 26px 32px 24px 32px;
                }
                .argus-cover-topbar {
                    display: flex;
                    justify-content: space-between;
                    font-size: 10px;
                    font-weight: 800;
                    letter-spacing: 0.22em;
                    color: #38bdf8;
                    border-bottom: 1px solid rgba(56, 189, 248, 0.28);
                    padding-bottom: 10px;
                }
                .argus-cover-center {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    text-align: center;
                    margin: auto 0;
                }
                .argus-cover-crest-ring {
                    width: 112px;
                    height: 112px;
                    border-radius: 9999px;
                    border: 2px solid rgba(34, 211, 238, 0.65);
                    background: rgba(2, 6, 23, 0.78);
                    box-shadow: 0 0 36px rgba(6, 182, 212, 0.32), inset 0 0 18px rgba(6, 182, 212, 0.2);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 14px;
                    margin-bottom: 18px;
                }
                .argus-cover-crest-small {
                    width: 82px;
                    height: 82px;
                    padding: 10px;
                }
                .argus-cover-crest {
                    width: 100%;
                    height: 100%;
                    object-fit: contain;
                    filter: drop-shadow(0 0 10px rgba(34, 211, 238, 0.6));
                }
                .argus-cover-kicker {
                    font-size: 9px;
                    font-weight: 800;
                    letter-spacing: 0.32em;
                    color: #94a3b8;
                    margin-bottom: 6px;
                }
                .argus-cover-title {
                    font-size: 28px;
                    line-height: 1.1;
                    font-weight: 900;
                    letter-spacing: 0.16em;
                    color: #ffffff;
                    margin: 0;
                    text-shadow: 0 2px 16px rgba(34, 211, 238, 0.3);
                }
                .argus-cover-subtitle {
                    font-size: 10px;
                    letter-spacing: 0.24em;
                    color: #67e8f9;
                    margin-top: 8px;
                    font-weight: 700;
                }
                .argus-cover-stamp {
                    margin-top: 26px;
                    border: 3px solid #dc2626;
                    padding: 6px 18px;
                    transform: rotate(-6deg);
                    background: rgba(127, 29, 29, 0.2);
                    box-shadow: 0 0 18px rgba(220, 38, 38, 0.22);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                }
                .argus-cover-stamp span {
                    font-size: 20px;
                    font-weight: 900;
                    letter-spacing: 0.28em;
                    color: #ef4444;
                    line-height: 1.1;
                }
                .argus-cover-stamp small {
                    font-size: 8px;
                    font-weight: 800;
                    letter-spacing: 0.24em;
                    color: #fca5a5;
                    margin-top: 2px;
                }
                .argus-cover-footer {
                    border-top: 1px solid rgba(148, 163, 184, 0.22);
                    padding-top: 12px;
                }
                .argus-cover-meta {
                    display: flex;
                    justify-content: space-between;
                    font-size: 9px;
                    color: #64748b;
                    letter-spacing: 0.18em;
                    font-weight: 700;
                }
                .argus-cover-hint {
                    margin-top: 10px;
                    text-align: center;
                    font-size: 10px;
                    font-weight: 900;
                    letter-spacing: 0.2em;
                    color: #22d3ee;
                    background: rgba(8, 47, 73, 0.55);
                    border: 1px solid rgba(34, 211, 238, 0.45);
                    padding: 7px 10px;
                    border-radius: 2px;
                }
                .argus-back-title {
                    font-size: 22px;
                    font-weight: 900;
                    letter-spacing: 0.18em;
                    color: #ffffff;
                    margin: 4px 0 12px;
                }
                .argus-back-desc {
                    font-family: ui-sans-serif, system-ui, sans-serif;
                    font-size: 13px;
                    line-height: 1.65;
                    color: #cbd5e1;
                    max-width: 340px;
                    margin: 0 0 22px;
                }
                .argus-back-cta {
                    padding: 12px 24px;
                    background: #22d3ee;
                    color: #020617;
                    border: 2px solid #67e8f9;
                    font-size: 11px;
                    font-weight: 900;
                    letter-spacing: 0.22em;
                    text-transform: uppercase;
                    cursor: pointer;
                    border-radius: 2px;
                    box-shadow: 0 0 24px rgba(34, 211, 238, 0.45);
                    transition: transform 0.2s, background 0.2s;
                }
                .argus-back-cta:hover {
                    background: #67e8f9;
                    transform: scale(1.03);
                }

                /* LEFT PAGE: EVIDENCE PHOTO ON ARCHIVAL MANILA CARDSTOCK */
                .argus-page-photo {
                    width: 100%;
                    height: 100%;
                    background:
                        radial-gradient(circle at 38% 35%, rgba(255, 250, 236, 0.35) 0%, transparent 62%),
                        linear-gradient(145deg, #e4d8bd 0%, #d8c8a5 65%, #cbb891 100%);
                    box-shadow: inset 0 0 54px rgba(92, 62, 26, 0.24);
                    position: relative;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    padding: 18px 22px;
                    border-right: 1px solid rgba(92, 62, 26, 0.28);
                    box-sizing: border-box;
                    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
                }
                .argus-spine-shadow-left {
                    position: absolute;
                    top: 0;
                    bottom: 0;
                    right: 0;
                    width: 30px;
                    background: linear-gradient(to left, rgba(46, 30, 12, 0.34), rgba(46, 30, 12, 0.08) 45%, transparent);
                    pointer-events: none;
                    z-index: 4;
                }
                .argus-photo-header {
                    display: flex;
                    justify-content: space-between;
                    font-size: 9px;
                    font-weight: 800;
                    letter-spacing: 0.18em;
                    color: #5c3d22;
                    border-bottom: 1px solid rgba(92, 62, 26, 0.28);
                    padding-bottom: 8px;
                    z-index: 2;
                }
                .argus-photo-header span:last-child {
                    color: #991b1b;
                }
                .argus-photo-stage {
                    flex: 1;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 12px 4px;
                    min-height: 0;
                }
                .argus-polaroid {
                    position: relative;
                    background: #faf6ec;
                    border: 1px solid rgba(92, 62, 26, 0.18);
                    padding: 10px 10px 22px 10px;
                    box-shadow: 0 14px 28px rgba(45, 30, 12, 0.38), 0 2px 6px rgba(45, 30, 12, 0.22);
                    max-width: 94%;
                    max-height: 100%;
                    display: flex;
                    flex-direction: column;
                }
                .argus-polaroid-left { transform: rotate(-1.2deg); }
                .argus-polaroid-right { transform: rotate(1.1deg); }
                .argus-tape {
                    position: absolute;
                    width: 46px;
                    height: 13px;
                    background: rgba(252, 245, 224, 0.72);
                    border: 1px solid rgba(148, 124, 86, 0.35);
                    box-shadow: 0 1px 2px rgba(45, 30, 12, 0.16);
                    z-index: 5;
                }
                .argus-tape-tl { top: -5px; left: 10px; transform: rotate(-16deg); }
                .argus-tape-tr { top: -5px; right: 10px; transform: rotate(14deg); }
                .argus-polaroid-frame {
                    background: #0f172a;
                    border: 1px solid rgba(92, 62, 26, 0.22);
                    overflow: hidden;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .argus-polaroid-frame img {
                    width: 100%;
                    max-height: 360px;
                    object-fit: contain;
                    display: block;
                }
                .argus-polaroid-caption {
                    margin-top: 8px;
                    display: flex;
                    justify-content: space-between;
                    align-items: baseline;
                    font-size: 10px;
                    color: #5c4a35;
                }
                .argus-polaroid-caption strong {
                    color: #1e293b;
                    font-size: 11px;
                }
                .argus-photo-footer {
                    display: flex;
                    justify-content: space-between;
                    font-size: 9px;
                    font-weight: 700;
                    letter-spacing: 0.14em;
                    color: #6b563c;
                    border-top: 1px solid rgba(92, 62, 26, 0.24);
                    padding-top: 8px;
                    z-index: 2;
                }

                /* RIGHT PAGE: CLASSIFIED REPORT PAPER */
                .argus-page-report {
                    width: 100%;
                    height: 100%;
                    background: #f3ede0;
                    position: relative;
                    color: #0f172a;
                    box-shadow: inset 0 0 48px rgba(120, 84, 42, 0.18);
                    box-sizing: border-box;
                    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
                }
                .argus-spine-shadow-right {
                    position: absolute;
                    top: 0;
                    bottom: 0;
                    left: 0;
                    width: 28px;
                    background: linear-gradient(to right, rgba(0,0,0,0.24), transparent);
                    pointer-events: none;
                    z-index: 4;
                }
                .argus-report-lines {
                    position: absolute;
                    inset: 0;
                    opacity: 0.32;
                    background-image: linear-gradient(#cbd5e1 1px, transparent 1px);
                    background-size: 100% 28px;
                    pointer-events: none;
                }
                .argus-report-inner {
                    position: relative;
                    z-index: 2;
                    height: 100%;
                    padding: 24px 24px 18px 30px;
                    display: flex;
                    flex-direction: column;
                    box-sizing: border-box;
                }
                .argus-report-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 10px;
                    border-bottom: 2px solid #1e293b;
                    padding-bottom: 10px;
                    margin-bottom: 16px;
                }
                .argus-report-kicker {
                    font-size: 9px;
                    font-weight: 800;
                    letter-spacing: 0.16em;
                    color: #64748b;
                }
                .argus-report-title {
                    font-size: 18px;
                    font-weight: 900;
                    color: #020617;
                    margin-top: 2px;
                }
                .argus-report-status {
                    font-size: 9px;
                    font-weight: 800;
                    color: #991b1b;
                    letter-spacing: 0.14em;
                    margin-top: 2px;
                }
                .argus-report-stamp-wrap {
                    text-align: right;
                    flex-shrink: 0;
                }
                .argus-report-stamp-sub {
                    font-size: 8px;
                    font-weight: 700;
                    color: #64748b;
                    letter-spacing: 0.12em;
                }
                .argus-report-stamp {
                    display: inline-block;
                    margin-top: 4px;
                    padding: 2px 7px;
                    border: 2px solid #b91c1c;
                    color: #b91c1c;
                    font-size: 10px;
                    font-weight: 900;
                    letter-spacing: 0.14em;
                    transform: rotate(-3deg);
                }
                .argus-report-body {
                    flex: 1;
                    overflow-y: auto;
                    font-size: 13.5px;
                    line-height: 1.72;
                    color: #1e293b;
                    font-weight: 500;
                    padding-right: 4px;
                }
                .argus-report-body p {
                    margin: 0 0 12px;
                }
                .argus-report-footer {
                    margin-top: 12px;
                    padding-top: 10px;
                    border-top: 1px solid rgba(100, 116, 139, 0.45);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    font-size: 9px;
                    color: #475569;
                    letter-spacing: 0.1em;
                    font-weight: 700;
                }
                .argus-report-footer strong {
                    color: #0f172a;
                    font-size: 10px;
                }
            `}</style>
            <div ref={hostRef} className="argus-flipbook-wrapper" />
        </div>
    );
});

DossierFlipBook.displayName = 'DossierFlipBook';

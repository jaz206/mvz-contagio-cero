import React, { useRef } from 'react';
import { Hero, HeroClass } from '../types';
import { PlayableHeroSheet } from '../services/playableHeroSheetService';
import { CampaignHeroLockStatus } from '../services/storyLockService';

interface HoloHeroCardProps {
    hero: Hero;
    cardSheet?: PlayableHeroSheet;
    expName?: string | null;
    isSelected: boolean;
    /** 0-based index of the assigned AESIR POD (0..5) when selected. */
    assignedPodIndex?: number;
    isBlocked: boolean;
    lockStatus?: CampaignHeroLockStatus;
    isDisabled: boolean;
    isZombie: boolean;
    hasCounterpart: boolean;
    isEs: boolean;
    onSelect: (hero: Hero) => void;
    onPreview: (hero: Hero) => void;
    onViewOfficialSheet?: (url: string) => void;
    onHover?: (hero: Hero | null) => void;
}

const CLASS_STYLES: Record<HeroClass, { badge: string; accent: string; glow: string }> = {
    BRAWLER: {
        badge: 'border-red-500/80 bg-red-950/90 text-red-200',
        accent: 'rgba(239, 68, 68, 0.55)',
        glow: 'rgba(239, 68, 68, 0.34)'
    },
    BLASTER: {
        badge: 'border-sky-400/80 bg-sky-950/90 text-sky-200',
        accent: 'rgba(56, 189, 248, 0.6)',
        glow: 'rgba(56, 189, 248, 0.36)'
    },
    SCOUT: {
        badge: 'border-amber-400/80 bg-amber-950/90 text-amber-200',
        accent: 'rgba(251, 191, 36, 0.55)',
        glow: 'rgba(251, 191, 36, 0.34)'
    },
    TACTICIAN: {
        badge: 'border-purple-400/80 bg-purple-950/90 text-purple-200',
        accent: 'rgba(192, 132, 252, 0.6)',
        glow: 'rgba(192, 132, 252, 0.36)'
    }
};

/**
 * Interactive 3D holographic ARGUS tactical hero card with zero-re-render pointer tilt,
 * moving specular foil glare, class energy border, POD assignment telemetry,
 * and laser-locked narrative threat overlay.
 */
export const HoloHeroCard: React.FC<HoloHeroCardProps> = ({
    hero,
    cardSheet,
    expName,
    isSelected,
    assignedPodIndex,
    isBlocked,
    lockStatus,
    isDisabled,
    isZombie,
    hasCounterpart,
    isEs,
    onSelect,
    onPreview,
    onViewOfficialSheet,
    onHover
}) => {
    const cardRef = useRef<HTMLDivElement>(null);
    const clsStyle = CLASS_STYLES[hero.class] || CLASS_STYLES.BRAWLER;
    const selectedBorder = isZombie ? 'border-lime-400' : 'border-emerald-400';
    const selectedText = isZombie ? 'text-lime-300' : 'text-emerald-300';
    const selectedPodBadge = isZombie
        ? 'border-lime-300 bg-lime-400 text-slate-950 shadow-[0_0_14px_rgba(163,230,53,0.55)]'
        : 'border-emerald-300 bg-emerald-400 text-slate-950 shadow-[0_0_14px_rgba(52,211,153,0.55)]';
    const podLabel = typeof assignedPodIndex === 'number' ? `POD 0${assignedPodIndex + 1}` : (isEs ? 'ACTIVO' : 'ACTIVE');

    const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
        if (isBlocked) return;
        if (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches) return;
        const el = cardRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 12;
        const ry = (px - 0.5) * 14;
        el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
        el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
        el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        el.style.setProperty('--foil', '1');
    };

    const handleMouseEnter = () => {
        onHover?.(hero);
    };

    const handleMouseLeave = () => {
        const el = cardRef.current;
        if (el) {
            el.style.setProperty('--rx', '0deg');
            el.style.setProperty('--ry', '0deg');
            el.style.setProperty('--foil', '0');
        }
        onHover?.(null);
    };

    const imgStyle = hero.imageParams ? {
        transform: `scale(${hero.imageParams.scale}) translate(${hero.imageParams.x}%, ${hero.imageParams.y}%)`
    } : {};

    return (
        <div
            className="holo-card-perspective"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onMouseMove={handleMouseMove}
        >
            <div
                ref={cardRef}
                onClick={() => !isDisabled && onSelect(hero)}
                role="button"
                tabIndex={isDisabled ? -1 : 0}
                aria-pressed={isSelected}
                aria-disabled={isDisabled}
                onKeyDown={(e) => {
                    if (!isDisabled && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        onSelect(hero);
                    }
                }}
                style={{
                    ['--class-glow' as string]: clsStyle.glow,
                    ['--class-accent' as string]: clsStyle.accent
                }}
                className={`holo-card group relative aspect-[3/4] overflow-hidden rounded-sm border-2 bg-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    isBlocked
                        ? 'cursor-not-allowed border-red-900/80 opacity-60 grayscale-[60%]'
                        : isSelected
                            ? `${selectedBorder} holo-card-selected cursor-pointer`
                            : isDisabled
                                ? 'cursor-not-allowed border-slate-800/80 opacity-40 saturate-50'
                                : 'cursor-pointer border-slate-700/85 hover:border-cyan-300/95'
                }`}
            >
                {/* Portrait Art — Maximum prominence on upper ~68% */}
                <img
                    src={hero.imageUrl}
                    alt={hero.alias}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.05]"
                    style={imgStyle}
                    referrerPolicy="no-referrer"
                />

                {/* Holographic Specular Foil Glare Tracking Pointer */}
                {!isBlocked && (
                    <div className="holo-foil-glare pointer-events-none absolute inset-0 z-[5]" />
                )}

                {/* Controlled Bottom Vignette: preserves upper portrait luminance, guarantees footer legibility */}
                <div
                    className="pointer-events-none absolute inset-0 z-[6]"
                    style={{
                        background:
                            'linear-gradient(to top, rgba(2,6,23,0.97) 0%, rgba(2,6,23,0.84) 24%, rgba(2,6,23,0.22) 48%, rgba(2,6,23,0.10) 82%, rgba(2,6,23,0.38) 100%)'
                    }}
                />

                {/* Selected Energy Perimeter + Scan Beam + Corner Brackets */}
                {isSelected && (
                    <>
                        <div className={`pointer-events-none absolute inset-x-0 top-0 h-1 z-[15] ${isZombie ? 'bg-lime-400' : 'bg-emerald-400'}`} />
                        <div className={`pointer-events-none absolute inset-x-0 h-0.5 z-[12] holo-scan-line ${isZombie ? 'bg-lime-400 shadow-[0_0_12px_#a3e635]' : 'bg-emerald-300 shadow-[0_0_12px_#34d399]'}`} />
                        <div className={`pointer-events-none absolute top-1.5 left-1.5 w-3.5 h-3.5 border-t-2 border-l-2 z-[12] ${isZombie ? 'border-lime-300' : 'border-emerald-300'}`} />
                        <div className={`pointer-events-none absolute top-1.5 right-1.5 w-3.5 h-3.5 border-t-2 border-r-2 z-[12] ${isZombie ? 'border-lime-300' : 'border-emerald-300'}`} />
                        <div className={`pointer-events-none absolute bottom-1.5 left-1.5 w-3.5 h-3.5 border-b-2 border-l-2 z-[12] ${isZombie ? 'border-lime-300' : 'border-emerald-300'}`} />
                        <div className={`pointer-events-none absolute bottom-1.5 right-1.5 w-3.5 h-3.5 border-b-2 border-r-2 z-[12] ${isZombie ? 'border-lime-300' : 'border-emerald-300'}`} />
                    </>
                )}

                {/* Top Tactical Controls — Zero collision between class/POD left and high-contrast FICHA right */}
                <div className="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-1.5 z-[14] pointer-events-none">
                    <div className="flex flex-col items-start gap-1 min-w-0">
                        <span className={`px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider border rounded-sm backdrop-blur-sm shadow-md ${clsStyle.badge}`}>
                            {hero.class}
                        </span>
                        {isSelected && (
                            <span className={`px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider border rounded-sm whitespace-nowrap ${selectedPodBadge}`}>
                                ✓ {podLabel}
                            </span>
                        )}
                        {lockStatus?.coreBoxOverride && !isBlocked && (
                            <span
                                className="px-1.5 py-0.5 text-[8px] font-black uppercase border border-amber-400/80 bg-amber-950/95 text-amber-200 rounded-sm shadow-md whitespace-nowrap"
                                title={isEs ? `${lockStatus.badgeEs}: ${lockStatus.subtitleEs}` : `${lockStatus.badgeEn}: ${lockStatus.subtitleEn}`}
                            >
                                ⚠ {isEs ? 'LORE BASE' : 'CORE LORE'}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-1 pointer-events-auto shrink-0">
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onPreview(hero);
                            }}
                            className="flex h-[26px] px-2 items-center justify-center rounded-sm border border-cyan-300/90 bg-slate-950/95 text-[9.5px] font-black tracking-wider text-cyan-100 hover:bg-cyan-400 hover:text-slate-950 hover:border-cyan-200 transition-colors shadow-[0_2px_10px_rgba(0,0,0,0.85)] whitespace-nowrap shrink-0"
                            title={isEs ? 'Ver expediente completo y habilidades' : 'View full dossier & skills'}
                        >
                            ⓘ {isEs ? 'FICHA' : 'INFO'}
                        </button>
                        {hero.characterSheetUrl && onViewOfficialSheet && (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onViewOfficialSheet(hero.characterSheetUrl!);
                                }}
                                className="flex h-[26px] w-[26px] items-center justify-center rounded-sm border border-amber-400/85 bg-slate-950/95 text-[10px] font-black text-amber-300 hover:bg-amber-400 hover:text-black transition-colors shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
                                title={isEs ? 'Ver carta oficial' : 'View card'}
                            >
                                📋
                            </button>
                        )}
                    </div>
                </div>

                {/* Locked Campaign Boss / Lieutenant Laser-Grid Overlay */}
                {isBlocked && (
                    <div
                        className="absolute inset-0 flex flex-col items-center justify-center pb-14 z-[11] pointer-events-none px-2.5 text-center"
                        style={{
                            backgroundImage: 'repeating-linear-gradient(-45deg, rgba(185,28,28,0.16) 0 4px, rgba(2,6,23,0.72) 4px 14px)'
                        }}
                    >
                        <span className="border border-red-500/90 bg-slate-950/95 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-red-300 shadow-[0_0_18px_rgba(239,68,68,0.4)] rounded-sm">
                            🔒 {lockStatus?.badgeEs
                                ? (isEs ? lockStatus.badgeEs : lockStatus.badgeEn)
                                : (isEs ? 'JEFE / LORE' : 'BOSS / LORE')}
                        </span>
                        <span className="mt-2 border border-red-900/70 bg-slate-950/92 px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-wider text-red-200 rounded-sm">
                            {lockStatus?.subtitleEs
                                ? (isEs ? lockStatus.subtitleEs : lockStatus.subtitleEn)
                                : (isEs ? 'AMENAZA DE CAMPAÑA' : 'CAMPAIGN THREAT')}
                        </span>
                    </div>
                )}

                {/* Compact 2-Level Bottom Tactical Footer — Readable, zero box clutter */}
                <div className="absolute bottom-0 inset-x-0 pointer-events-none z-[13]">
                    <div className="px-2 pb-1.5 flex items-end justify-between gap-1">
                        <div className="min-w-0">
                            <div className={`truncate text-[12px] font-black uppercase tracking-wide leading-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] ${isSelected ? selectedText : 'text-white'}`}>
                                {hero.alias}
                            </div>
                            <div className="truncate text-[10px] text-slate-300/95 font-sans leading-tight mt-0.5">
                                {hero.name}
                            </div>
                        </div>
                        {hasCounterpart && !isBlocked && (
                            <span className="shrink-0 border border-emerald-400/80 bg-emerald-950/90 px-1 py-[1px] text-[7.5px] font-black uppercase tracking-wider text-emerald-300 rounded-sm shadow-sm">
                                {isZombie ? 'PAR' : 'LÁZARO'}
                            </span>
                        )}
                    </div>

                    {/* Unified Combat Telemetry Strip */}
                    <div className="bg-slate-950/90 border-t border-slate-700/70 px-2.5 py-1.5 space-y-0.5">
                        <div className="flex items-center justify-between text-[10px] font-black tabular-nums">
                            <span className="text-red-400" title={isEs ? 'Salud' : 'Life'}>♥ {cardSheet?.life || '3'}</span>
                            <span className="text-slate-700">|</span>
                            <span className="text-emerald-300" title={isEs ? 'Dados y Precisión' : 'Dice & Hit'}>{cardSheet?.dice || '2'}d·{cardSheet?.toHit || '4+'}</span>
                            <span className="text-slate-700">|</span>
                            <span className="text-violet-300" title={isEs ? 'Alcance' : 'Range'}>🎯 {cardSheet?.range || '0'}</span>
                        </div>
                        {cardSheet?.blueSkillName ? (
                            <div className="truncate text-[9px] font-bold uppercase tracking-wider text-cyan-300/95">
                                ◆ {cardSheet.blueSkillName}
                            </div>
                        ) : expName ? (
                            <div className="truncate text-[8.5px] uppercase tracking-wider text-slate-400">
                                {expName}
                            </div>
                        ) : null}
                    </div>
                </div>
            </div>
        </div>
    );
};

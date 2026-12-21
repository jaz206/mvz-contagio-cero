import React, { useRef } from 'react';
import { Hero, HeroClass } from '../types';
import { PlayableHeroSheet } from '../services/playableHeroSheetService';
import { CampaignHeroLockStatus } from '../services/storyLockService';

interface HoloHeroCardProps {
    hero: Hero;
    cardSheet?: PlayableHeroSheet;
    expName?: string | null;
    isSelected: boolean;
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
        badge: 'border-red-500/70 bg-red-950/80 text-red-200',
        accent: 'rgba(239, 68, 68, 0.55)',
        glow: 'rgba(239, 68, 68, 0.35)'
    },
    BLASTER: {
        badge: 'border-sky-400/70 bg-sky-950/80 text-sky-200',
        accent: 'rgba(56, 189, 248, 0.6)',
        glow: 'rgba(56, 189, 248, 0.38)'
    },
    SCOUT: {
        badge: 'border-amber-400/70 bg-amber-950/80 text-amber-200',
        accent: 'rgba(251, 191, 36, 0.55)',
        glow: 'rgba(251, 191, 36, 0.35)'
    },
    TACTICIAN: {
        badge: 'border-purple-400/70 bg-purple-950/80 text-purple-200',
        accent: 'rgba(192, 132, 252, 0.6)',
        glow: 'rgba(192, 132, 252, 0.38)'
    }
};

/**
 * Interactive 3D holographic Marvel collector hero card with zero-re-render mouse tilt,
 * moving specular foil glare, class-colored energy border, selection scan beam,
 * and laser-locked boss overlay.
 */
export const HoloHeroCard: React.FC<HoloHeroCardProps> = ({
    hero,
    cardSheet,
    expName,
    isSelected,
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
    const selectedBorder = isZombie ? 'border-lime-400' : 'border-cyan-300';
    const selectedText = isZombie ? 'text-lime-300' : 'text-cyan-300';
    const selectedCheck = isZombie ? 'bg-lime-400 text-slate-950' : 'bg-cyan-400 text-slate-950';

    const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
        if (isBlocked) return;
        const el = cardRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 14;
        const ry = (px - 0.5) * 16;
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
                style={{
                    ['--class-glow' as any]: clsStyle.glow,
                    ['--class-accent' as any]: clsStyle.accent
                }}
                className={`holo-card group relative aspect-[3/4] overflow-hidden rounded-sm border-2 bg-slate-900 ${
                    isBlocked
                        ? 'cursor-not-allowed border-red-950/80 opacity-55 grayscale-[65%]'
                        : isSelected
                            ? `${selectedBorder} holo-card-selected cursor-pointer`
                            : isDisabled
                                ? 'cursor-not-allowed border-slate-800/80 opacity-35 grayscale'
                                : 'cursor-pointer border-slate-800/95 hover:border-cyan-300/90'
                }`}
            >
                {/* Portrait Art */}
                <img
                    src={hero.imageUrl}
                    alt={hero.alias}
                    className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.06]"
                    style={imgStyle}
                    referrerPolicy="no-referrer"
                />

                {/* Holographic Specular Foil Glare Tracking Cursor */}
                {!isBlocked && (
                    <div className="holo-foil-glare pointer-events-none absolute inset-0 z-[5]" />
                )}

                {/* Class Ambient Bottom Vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-slate-950/15 pointer-events-none z-[6]" />

                {/* Selection Scan Beam + Corner Brackets */}
                {isSelected && (
                    <>
                        <div className={`pointer-events-none absolute inset-x-0 h-0.5 z-[12] holo-scan-line ${isZombie ? 'bg-lime-400 shadow-[0_0_12px_#a3e635]' : 'bg-cyan-300 shadow-[0_0_12px_#22d3ee]'}`} />
                        <div className={`pointer-events-none absolute top-1 left-1 w-3 h-3 border-t-2 border-l-2 z-[12] ${isZombie ? 'border-lime-300' : 'border-cyan-300'}`} />
                        <div className={`pointer-events-none absolute top-1 right-1 w-3 h-3 border-t-2 border-r-2 z-[12] ${isZombie ? 'border-lime-300' : 'border-cyan-300'}`} />
                        <div className={`pointer-events-none absolute bottom-1 left-1 w-3 h-3 border-b-2 border-l-2 z-[12] ${isZombie ? 'border-lime-300' : 'border-cyan-300'}`} />
                        <div className={`pointer-events-none absolute bottom-1 right-1 w-3 h-3 border-b-2 border-r-2 z-[12] ${isZombie ? 'border-lime-300' : 'border-cyan-300'}`} />
                    </>
                )}

                {/* Top Badges */}
                <div className="absolute top-2 left-2 right-2 flex items-start justify-between gap-1 z-[14] pointer-events-none">
                    <div className="flex flex-col items-start gap-1 min-w-0">
                        <span className={`px-1.5 py-0.5 text-[8px] font-black uppercase border rounded-sm backdrop-blur-sm shadow-sm ${clsStyle.badge}`}>
                            {hero.class}
                        </span>
                        {lockStatus?.coreBoxOverride && !isBlocked && (
                            <span
                                className="px-1.5 py-0.5 text-[7px] font-black uppercase border border-amber-400/75 bg-amber-950/90 text-amber-200 rounded-sm shadow-sm whitespace-nowrap"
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
                            className="flex h-6 px-1.5 items-center justify-center rounded-sm border border-cyan-400/75 bg-slate-950/90 text-[9px] font-black text-cyan-200 hover:bg-cyan-400 hover:text-slate-950 transition-colors shadow whitespace-nowrap shrink-0"
                            title={isEs ? 'Ver ficha completa y habilidades' : 'View full sheet & skills'}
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
                                className="flex h-6 w-6 items-center justify-center rounded-sm border border-amber-400/80 bg-slate-950/90 text-[10px] font-black text-amber-300 hover:bg-amber-400 hover:text-black transition-colors"
                                title={isEs ? 'Ver carta oficial' : 'View card'}
                            >
                                📋
                            </button>
                        )}
                        {isSelected && (
                            <span className={`flex h-6 w-6 items-center justify-center rounded-sm text-xs font-black shadow-lg ${selectedCheck}`}>
                                ✓
                            </span>
                        )}
                    </div>
                </div>

                {/* Locked Campaign Boss / Lieutenant Laser-Grid Overlay */}
                {isBlocked && (
                    <div
                        className="absolute inset-0 flex flex-col items-center justify-center pb-14 z-[11] pointer-events-none px-2.5 text-center"
                        style={{
                            backgroundImage: 'repeating-linear-gradient(-45deg, rgba(185,28,28,0.14) 0 4px, rgba(2,6,23,0.68) 4px 14px)'
                        }}
                    >
                        <span className="border border-red-500/80 bg-slate-950/95 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.18em] text-red-300 shadow-[0_0_16px_rgba(239,68,68,0.35)]">
                            🔒 {lockStatus?.badgeEs
                                ? (isEs ? lockStatus.badgeEs : lockStatus.badgeEn)
                                : (isEs ? 'JEFE / LORE' : 'BOSS / LORE')}
                        </span>
                        <span className="mt-2.5 bg-slate-950/85 px-2 py-0.5 text-[7px] font-bold uppercase tracking-widest text-red-200/90 rounded-sm">
                            {lockStatus?.subtitleEs
                                ? (isEs ? lockStatus.subtitleEs : lockStatus.subtitleEn)
                                : (isEs ? 'AMENAZA DE CAMPAÑA' : 'CAMPAIGN THREAT')}
                        </span>
                    </div>
                )}

                {/* Bottom Info & Real Marvel Zombies Tabletop Stat Strip */}
                <div className="absolute bottom-0 inset-x-0 p-2.5 pointer-events-none space-y-1.5 z-[13]">
                    <div className="flex items-end justify-between gap-1">
                        <div className="min-w-0">
                            <div className={`truncate text-xs font-black uppercase tracking-wide drop-shadow ${isSelected ? selectedText : 'text-white'}`}>
                                {hero.alias}
                            </div>
                            <div className="truncate text-[9px] text-slate-300/90 font-sans">
                                {hero.name}
                            </div>
                        </div>
                        {hasCounterpart && !isBlocked && (
                            <span className="shrink-0 border border-emerald-400/70 bg-emerald-950/85 px-1.5 py-0.5 text-[7px] font-black uppercase text-emerald-300 rounded-sm shadow-sm">
                                {isZombie ? 'PAR' : 'LÁZARO'}
                            </span>
                        )}
                    </div>

                    <div className="grid grid-cols-3 gap-1 pt-1.5 border-t border-slate-700/70 text-center">
                        <div className="bg-slate-950/85 border border-red-900/60 rounded-sm py-0.5 px-1">
                            <span className="text-[8px] font-black text-red-400">♥ {cardSheet?.life || '3'}</span>
                        </div>
                        <div className="bg-slate-950/85 border border-emerald-900/60 rounded-sm py-0.5 px-1">
                            <span className="text-[8px] font-black text-emerald-300">{cardSheet?.dice || '2'}d·{cardSheet?.toHit || '4+'}</span>
                        </div>
                        <div className="bg-slate-950/85 border border-violet-900/60 rounded-sm py-0.5 px-1">
                            <span className="text-[8px] font-black text-violet-300">🎯 {cardSheet?.range || '0'}</span>
                        </div>
                    </div>

                    {cardSheet?.blueSkillName ? (
                        <div className="truncate text-[8px] font-bold uppercase tracking-wider text-cyan-300/95">
                            ◆ {cardSheet.blueSkillName}
                        </div>
                    ) : expName ? (
                        <div className="truncate text-[7px] uppercase tracking-wider text-slate-400">
                            {expName}
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
};

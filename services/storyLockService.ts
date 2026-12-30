export const STORY_LOCKED_ALIAS_KEYS = ['KINGPIN', 'MAGNETO', 'DOCTOR DOOM', 'DOOM', 'HULK'];

const EXTRA_LIVING_EXPANSION_IDS = [
    'xmen_resistance',
    'f4_siege',
    'sinister_six',
    'hydra_resurrection',
    'guardians_galaxy',
    'sentinel_strike',
    'artist_special',
    'stretch_goals'
];

export interface CampaignHeroLockStatus {
    locked: boolean;
    /** True when a Core Box narrative hero stays playable only because no extra expansions are active. */
    coreBoxOverride?: boolean;
    badgeEs: string;
    badgeEn: string;
    subtitleEs: string;
    subtitleEn: string;
    unlockMissionId?: string;
}

export interface CampaignLockContext {
    playerAlignment?: 'ALIVE' | 'ZOMBIE' | null;
    ownedExpansions?: Set<string>;
    completedMissionIds?: Set<string>;
    /** True when Silver Surfer was captured during the cosmic arc (even outside MS1). */
    surferCaptured?: boolean;
    /** Allows capturing a locked lieutenant as a Zombie prisoner in the Bunker once appropriate. */
    mode?: 'SETUP' | 'RECRUIT' | 'CAPTURE';
}

export const normalizeStoryAlias = (alias: string) => alias
    .toUpperCase()
    .replace(/\(Z\)/g, '')
    .replace(/\(ZOMBIE\)/g, '')
    .replace(/\(ARTIST\)/g, '')
    .replace(/\(OLD MAN\)/g, '')
    .replace(/[^A-Z0-9]/g, '')
    .trim();

export const isStoryLockedAlias = (alias: string) => {
    const comparableAlias = normalizeStoryAlias(alias);
    return STORY_LOCKED_ALIAS_KEYS.some((lockedAlias) => normalizeStoryAlias(lockedAlias) === comparableAlias);
};

/**
 * Evaluates the 3-tier dynamic campaign lock status for any character:
 * - Tier 1 (Permanent Bosses / Patient Zero): Kingpin, Magneto, Doctor Doom, Hulk (unlocked only via MH-GAMMA cure).
 * - Tier 2 (Expansion Lieutenants & Cosmic Arc): Kraven, Electro (MH3), Mysterio (MH4), Emma Frost (MHM2), Beast (MHM3), Silver Surfer (MS1).
 * - Tier 3 (Core Box Safeguard): Doctor Strange (MHD4) & Scarlet Witch (MHM4) lock only when extra living expansions are active
 *   so players owning only Core Box (6 heroes) can still play 5-6 player campaigns.
 */
export const getCampaignHeroLockStatus = (
    alias: string,
    context: CampaignLockContext = {}
): CampaignHeroLockStatus => {
    const key = normalizeStoryAlias(alias);
    const alignment = context.playerAlignment || 'ALIVE';
    const owned = context.ownedExpansions;
    const completed = context.completedMissionIds || new Set<string>();
    const mode = context.mode || 'SETUP';

    // Tier 1: Permanent Triad bosses (locked in both modes)
    if (key === 'KINGPIN' || key === 'MAGNETO' || key === 'DOCTORDOOM' || key === 'DOOM') {
        return {
            locked: true,
            badgeEs: 'JEFE / LORE',
            badgeEn: 'BOSS / LORE',
            subtitleEs: 'AMENAZA DE LA TRÍADA',
            subtitleEn: 'TRIAD CAMPAIGN BOSS'
        };
    }

    // In Zombie Mode, Hero Mode lieutenants/captives and Zombie Hulk are playable
    if (alignment === 'ZOMBIE') {
        return { locked: false, badgeEs: '', badgeEn: '', subtitleEs: '', subtitleEn: '' };
    }

    if (key === 'HULK') {
        return {
            locked: true,
            badgeEs: 'PACIENTE CERO',
            badgeEn: 'PATIENT ZERO',
            subtitleEs: 'DESBLOQUEO: MH-GAMMA (3 VIALES)',
            subtitleEn: 'UNLOCK: MH-GAMMA (3 VIALS)',
            unlockMissionId: 'm_hulk_gamma'
        };
    }

    // Tier 2: Expansion Lieutenants & Cosmic Herald (only appear when player owns their expansion)
    // Canon 29/12: Defeating Kraven or Mysterio does NOT auto-unlock them; requires valid registered capture + survival.
    if (key === 'KRAVEN') {
        return {
            locked: mode !== 'CAPTURE' || !completed.has('m_mhk2'),
            badgeEs: 'LUGARTENIENTE',
            badgeEn: 'LIEUTENANT',
            subtitleEs: 'SOLO CAPTURA VÁLIDA (ARCO FISK)',
            subtitleEn: 'VALID CAPTURE ONLY (FISK ARC)',
            unlockMissionId: 'm_mhk2'
        };
    }

    if (key === 'ELECTRO' && !completed.has('m_mh3')) {
        return {
            locked: mode !== 'CAPTURE',
            badgeEs: 'LUGARTENIENTE (MH3)',
            badgeEn: 'LIEUTENANT (MH3)',
            subtitleEs: 'RESCATE EN MH3 (OPCIONAL)',
            subtitleEn: 'RESCUE IN MH3 (OPTIONAL)',
            unlockMissionId: 'm_mh3'
        };
    }

    if (key === 'MYSTERIO') {
        return {
            locked: mode !== 'CAPTURE' || !completed.has('m_mhk2'),
            badgeEs: 'LUGARTENIENTE (MH4–MHK2)',
            badgeEn: 'LIEUTENANT (MH4–MHK2)',
            subtitleEs: 'SOLO CAPTURA VÁLIDA (ARCO FISK)',
            subtitleEn: 'VALID CAPTURE ONLY (FISK ARC)',
            unlockMissionId: 'm_mhk2'
        };
    }

    // Emma Frost (MHM2) & Dark Beast (MHM3) are uncapturable Magneto Apostles who fall in combat
    if (key === 'EMMAFROST') {
        return {
            locked: true,
            badgeEs: 'APÓSTOL (MHM2)',
            badgeEn: 'APOSTLE (MHM2)',
            subtitleEs: 'INCAPTURABLE · APÓSTOL DE MAGNETO',
            subtitleEn: 'UNCAPTURABLE · MAGNETO APOSTLE',
            unlockMissionId: 'm_mhm2'
        };
    }

    if (key === 'BEAST') {
        return {
            locked: true,
            badgeEs: 'APÓSTOL (MHM3)',
            badgeEn: 'APOSTLE (MHM3)',
            subtitleEs: 'INCAPTURABLE · APÓSTOL DE MAGNETO',
            subtitleEn: 'UNCAPTURABLE · MAGNETO APOSTLE',
            unlockMissionId: 'm_mhm3'
        };
    }

    // Silver Surfer (Estela Plateada) is uncapturable and non-playable in Hero Mode
    if (key === 'SILVERSURFER') {
        return {
            locked: true,
            badgeEs: 'HERALDO CÓSMICO',
            badgeEn: 'COSMIC HERALD',
            subtitleEs: 'INCAPTURABLE · NO ELEGIBLE EN MODO HÉROE',
            subtitleEn: 'UNCAPTURABLE · LOCKED IN HERO MODE',
            unlockMissionId: 'm_surfer'
        };
    }

    // Tier 3: Core Box Smart Conditional Safeguard (Strange & Scarlet Witch)
    const hasExtraLivingExpansions = !owned
        ? true
        : EXTRA_LIVING_EXPANSION_IDS.some((expId) => owned.has(expId));

    if (key === 'DOCTORSTRANGE' && !completed.has('m_mhd4')) {
        if (!hasExtraLivingExpansions) {
            return {
                locked: false,
                coreBoxOverride: true,
                badgeEs: 'LORE (CAJA BASE)',
                badgeEn: 'LORE (CORE BOX)',
                subtitleEs: 'CAUTIVO DE DOOM EN CAMPAÑA',
                subtitleEn: 'DOOM CAPTIVE IN CAMPAIGN',
                unlockMissionId: 'm_mhd4'
            };
        }
        return {
            locked: true,
            badgeEs: 'CAUTIVO DE DOOM',
            badgeEn: 'DOOM CAPTIVE',
            subtitleEs: 'RESCATE EN MHD4',
            subtitleEn: 'RESCUE IN MHD4',
            unlockMissionId: 'm_mhd4'
        };
    }

    // Canon 29/12: Wanda (MHM4) is NOT auto-unlocked on defeat; she joins only if captured alive in MHM4 and cured with 1 Vial.
    if (key === 'SCARLETWITCH') {
        if (!hasExtraLivingExpansions) {
            return {
                locked: false,
                coreBoxOverride: true,
                badgeEs: 'LORE (CAJA BASE)',
                badgeEn: 'LORE (CORE BOX)',
                subtitleEs: 'APÓSTOL DE MAGNETO EN CAMPAÑA',
                subtitleEn: 'MAGNETO APOSTLE IN CAMPAIGN',
                unlockMissionId: 'm_mhm4'
            };
        }
        return {
            locked: mode !== 'CAPTURE',
            badgeEs: 'APÓSTOL (MHM4)',
            badgeEn: 'APOSTLE (MHM4)',
            subtitleEs: 'SOLO CAPTURA EN MHM4 + 1 VIAL',
            subtitleEn: 'CAPTURE IN MHM4 + 1 VIAL ONLY',
            unlockMissionId: 'm_mhm4'
        };
    }

    return { locked: false, badgeEs: '', badgeEn: '', subtitleEs: '', subtitleEn: '' };
};

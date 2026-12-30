import { GAME_EXPANSIONS } from '../data/gameContent';
import {
    CampaignLockContext,
    getCampaignHeroLockStatus,
    normalizeStoryAlias
} from './storyLockService';
import { preferGithubCharacterImage } from './characterGithubImageService';
import {
    Hero,
    MissionBiometricAssignment,
    MissionBiometricsMap,
    RolledBiometricTarget
} from '../types';

export interface BiometricSlotSpec {
    slotId: string;
    kind: 'LIVING' | 'ZOMBIE';
    labelEs: string;
    labelEn: string;
    /** Optional reveal gate (e.g. SH04 Black Box Green Token). */
    hiddenUntilRevealed?: boolean;
}

/**
 * Defines which missions deploy randomized living rescues or capturable Zombie Heroes
 * from the player's owned expansions upon clicking "Desplegar Misión".
 */
export const MISSION_BIOMETRIC_SLOTS: Record<string, BiometricSlotSpec[]> = {
    m_intro_0: [
        { slotId: 'mh0_point_a', kind: 'ZOMBIE', labelEs: 'Compañero Caído (Punto A · Res 3)', labelEn: 'Fallen Companion (Point A · Res 3)' }
    ],
    m_flesh: [
        { slotId: 'mh2_cell_blue', kind: 'LIVING', labelEs: 'Celda Azul (La Nevera)', labelEn: 'Blue Cell (The Fridge)' },
        { slotId: 'mh2_cell_green', kind: 'LIVING', labelEs: 'Celda Verde (La Nevera)', labelEn: 'Green Cell (The Fridge)' }
    ],
    m_hulk_gamma: [
        { slotId: 'gamma_2v', kind: 'LIVING', labelEs: 'Refugio 2V (Puerta Azul)', labelEn: '2V Shelter (Blue Door)' },
        { slotId: 'gamma_9r', kind: 'LIVING', labelEs: 'Refugio 9R (Puerta Verde)', labelEn: '9R Shelter (Green Door)' }
    ],
    m_sh01: [
        { slotId: 'sh01_living', kind: 'LIVING', labelEs: 'Superhéroe Atrapado (Sala 5V)', labelEn: 'Trapped Living Hero (5V Room)' }
    ],
    m_sh03: [
        { slotId: 'sh03_zombie', kind: 'ZOMBIE', labelEs: 'Objetivo de Captura (Punto A · Res 3)', labelEn: 'Capture Target (Point A · Res 3)' }
    ],
    m_sh04: [
        { slotId: 'sh04_living', kind: 'LIVING', labelEs: 'Firma en Ficha Verde (Caja Negra)', labelEn: 'Green Token Signal (Black Box)', hiddenUntilRevealed: true }
    ],
    m_sh05: [
        { slotId: 'sh05_living', kind: 'LIVING', labelEs: 'Torre de Control Oeste (1V)', labelEn: 'West Control Tower (1V)' },
        { slotId: 'sh05_zombie', kind: 'ZOMBIE', labelEs: 'Pista Este Capturable (5V/6V)', labelEn: 'East Runway Capture Target (5V/6V)' }
    ],
    m_sh08: [
        { slotId: 'sh08_zombie', kind: 'ZOMBIE', labelEs: 'Objetivo del Patio Este (Res 3)', labelEn: 'East Courtyard Target (Res 3)' }
    ],
    m_sh09: [
        { slotId: 'sh09_living', kind: 'LIVING', labelEs: 'Superhéroe Sitiado en Muelle (6V/1V)', labelEn: 'Besieged Dock Hero (6V/1V)' }
    ],
    m_sh10: [
        { slotId: 'sh10_zombie', kind: 'ZOMBIE', labelEs: 'Ala B: Cámara de Estasis (Res 4)', labelEn: 'Wing B: Stasis Chamber (Res 4)' }
    ],
    m_sh11: [
        { slotId: 'sh11_living', kind: 'LIVING', labelEs: 'Superhéroe en Armería (5V)', labelEn: 'Armory Living Hero (5V)' }
    ],
    m_sh12: [
        { slotId: 'sh12_zombie', kind: 'ZOMBIE', labelEs: 'Guardián del Silo (7V/9R · Res 4)', labelEn: 'Silo Guardian (7V/9R · Res 4)' }
    ]
};

export const hasMissionBiometricSlots = (missionId: string): boolean => {
    return Boolean(MISSION_BIOMETRIC_SLOTS[missionId]?.length);
};

interface BiometricRollContext {
    ownedExpansions: Set<string>;
    heroes: Hero[];
    completedMissionIds: Set<string>;
    permanentlyZombifiedAliases: string[];
    existingBiometrics: MissionBiometricsMap;
    playerAlignment: 'ALIVE' | 'ZOMBIE' | null;
}

const pickRandom = <T,>(items: T[]): T | null => {
    if (items.length === 0) return null;
    return items[Math.floor(Math.random() * items.length)];
};

/**
 * Rolls persistent biometric rescue/capture targets for a mission using ONLY
 * the player's owned expansions while excluding active roster heroes,
 * permanently zombified heroes, story-locked bosses/lieutenants, and
 * characters already assigned to other active missions.
 */
export const rollMissionBiometrics = (
    missionId: string,
    context: BiometricRollContext
): MissionBiometricAssignment => {
    const specs = MISSION_BIOMETRIC_SLOTS[missionId] || [];
    const usedAliases = new Set<string>();

    // Exclude all heroes already in squad or prison
    context.heroes.forEach((h) => usedAliases.add(normalizeStoryAlias(h.alias)));
    // Exclude permanently zombified heroes
    context.permanentlyZombifiedAliases.forEach((a) => usedAliases.add(normalizeStoryAlias(a)));
    // Exclude characters already rolled in other missions so the same hero never appears in two states
    Object.entries(context.existingBiometrics).forEach(([otherMissionId, assignment]) => {
        if (otherMissionId === missionId) return;
        assignment.targets.forEach((t) => usedAliases.add(normalizeStoryAlias(t.alias)));
    });

    const lockCtx: CampaignLockContext = {
        playerAlignment: context.playerAlignment || 'ALIVE',
        ownedExpansions: context.ownedExpansions,
        completedMissionIds: context.completedMissionIds,
        mode: 'RECRUIT'
    };

    const ownedExps = GAME_EXPANSIONS.filter((exp) => context.ownedExpansions.has(exp.id));
    const livingPool = ownedExps.flatMap((exp) =>
        exp.heroes.map((hero) => ({ hero, expansionId: exp.id, expansionName: exp.name }))
    );
    const zombiePool = ownedExps.flatMap((exp) =>
        exp.zombieHeroes.map((hero) => ({ hero, expansionId: exp.id, expansionName: exp.name }))
    );

    const targets: RolledBiometricTarget[] = [];

    for (const spec of specs) {
        if (spec.kind === 'LIVING') {
            const eligible = livingPool.filter(({ hero }) => {
                const key = normalizeStoryAlias(hero.alias);
                if (!key || usedAliases.has(key)) return false;
                const lock = getCampaignHeroLockStatus(hero.alias, lockCtx);
                return !lock.locked;
            });
            const picked = pickRandom(eligible);
            if (picked) {
                usedAliases.add(normalizeStoryAlias(picked.hero.alias));
                targets.push({
                    slotId: spec.slotId,
                    kind: 'LIVING',
                    labelEs: spec.labelEs,
                    labelEn: spec.labelEn,
                    heroTemplateId: picked.hero.id,
                    alias: picked.hero.alias,
                    name: picked.hero.name,
                    heroClass: picked.hero.class,
                    expansionId: picked.expansionId,
                    expansionName: picked.expansionName,
                    imageUrl: preferGithubCharacterImage(picked.hero.alias, 'ALIVE', picked.hero.imageUrl),
                    hiddenUntilRevealed: spec.hiddenUntilRevealed,
                    revealed: !spec.hiddenUntilRevealed
                });
            }
        } else {
            // ZOMBIE capturable pool: exclude Triad bosses, Hulk, and story-locked lieutenants (Kraven, Mysterio, Silver Surfer)
            const eligible = zombiePool.filter(({ hero }) => {
                const key = normalizeStoryAlias(hero.alias);
                if (!key || usedAliases.has(key)) return false;
                if (['KINGPIN', 'MAGNETO', 'DOCTORDOOM', 'DOOM', 'HULK', 'KRAVEN', 'MYSTERIO', 'SILVERSURFER'].includes(key)) {
                    return false;
                }
                const lock = getCampaignHeroLockStatus(hero.alias, { ...lockCtx, mode: 'SETUP' });
                return !lock.locked;
            });
            const picked = pickRandom(eligible);
            if (picked) {
                usedAliases.add(normalizeStoryAlias(picked.hero.alias));
                const cleanAlias = picked.hero.alias.replace(/\s*\(Z\)\s*/gi, '').trim();
                targets.push({
                    slotId: spec.slotId,
                    kind: 'ZOMBIE',
                    labelEs: spec.labelEs,
                    labelEn: spec.labelEn,
                    heroTemplateId: picked.hero.id,
                    alias: cleanAlias,
                    name: picked.hero.name,
                    heroClass: picked.hero.class,
                    expansionId: picked.expansionId,
                    expansionName: picked.expansionName,
                    imageUrl: preferGithubCharacterImage(cleanAlias, 'ZOMBIE', picked.hero.imageUrl),
                    hiddenUntilRevealed: spec.hiddenUntilRevealed,
                    revealed: !spec.hiddenUntilRevealed
                });
            }
        }
    }

    return {
        deployed: true,
        deployedAt: Date.now(),
        targets
    };
};

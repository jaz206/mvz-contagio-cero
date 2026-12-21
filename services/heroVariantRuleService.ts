import { GAME_EXPANSIONS } from '../data/gameContent';
import { Hero, HeroTemplate } from '../types';
import { isStoryLockedAlias } from './storyLockService';

export type TransformAvailabilityReason = 'OK' | 'NO_VARIANT' | 'MISSING_EXPANSION' | 'NO_COUNTERPART' | 'STORY_LOCKED';

export interface TransformAvailability {
    allowed: boolean;
    reason: TransformAvailabilityReason;
    targetTemplate?: HeroTemplate;
}

const buildHeroStubFromTemplate = (template: HeroTemplate): Hero => ({
    id: template.id,
    templateId: template.id,
    name: template.defaultName,
    alias: template.alias,
    status: 'AVAILABLE',
    class: template.defaultClass,
    bio: template.bio || '',
    currentStory: template.currentStory || '',
    objectives: template.objectives || [],
    completedObjectiveIndices: [],
    imageUrl: template.imageUrl,
    characterSheetUrl: template.characterSheetUrl,
    stats: template.defaultStats,
    assignedMissionId: null,
    expansionId: template.expansionId,
    relatedHeroId: template.relatedHeroId,
    imageParams: template.imageParams
});

const cleanComparableText = (value: string) => value.toLowerCase()
    .replace(/\(z\)/g, '')
    .replace(/\(zombie\)/g, '')
    .replace(/\(artist\)/g, '')
    .replace(/\(old man\)/g, '')
    .replace(/zombie/g, '')
    .replace(/hero/g, '')
    .replace(/[^a-z0-9]/g, '')
    .trim();

const isTemplateAvailableInOwnedExpansions = (template: HeroTemplate, ownedExpansions: Set<string>) => {
    if (!template.expansionId || template.expansionId === 'custom_database') return true;
    return ownedExpansions.has(template.expansionId);
};

const buildTemplateFromExpansionHero = (
    expansionId: string,
    targetAlignment: 'ALIVE' | 'ZOMBIE',
    hero: Hero
): HeroTemplate => ({
    id: hero.id,
    defaultName: hero.name,
    alias: hero.alias,
    defaultClass: hero.class,
    defaultStats: hero.stats,
    imageUrl: hero.imageUrl || '',
    bio: hero.bio,
    defaultAlignment: targetAlignment,
    objectives: hero.objectives,
    currentStory: hero.currentStory,
    imageParams: hero.imageParams,
    characterSheetUrl: hero.characterSheetUrl,
    expansionId
});

const getExpansionCandidates = (
    targetAlignment: 'ALIVE' | 'ZOMBIE',
    comparableAlias: string
) => {
    const candidates: HeroTemplate[] = [];

    for (const expansion of GAME_EXPANSIONS) {
        const list = targetAlignment === 'ALIVE' ? expansion.heroes : expansion.zombieHeroes;
        list.forEach((hero) => {
            if (cleanComparableText(hero.alias) !== comparableAlias) return;
            candidates.push(buildTemplateFromExpansionHero(expansion.id, targetAlignment, hero));
        });
    }

    return candidates;
};

const PATIENT_ZERO_LIVING_HULK_FALLBACK: HeroTemplate = {
    id: 'sg_hulk',
    defaultName: 'Bruce Banner',
    alias: 'HULK',
    defaultClass: 'BRAWLER',
    defaultStats: { strength: 10, agility: 5, intellect: 7 },
    imageUrl: '',
    bio: 'Paciente Cero purificado mediante triple dosis del Suero Omega tras la operación MH-GAMMA.',
    defaultAlignment: 'ALIVE',
    objectives: [],
    currentStory: 'Tras neutralizar la radiación gamma necrótica en las Tierras Baldías, Bruce Banner lucha junto al Escuadrón Aesir en su única y última oportunidad.',
    expansionId: 'core_box'
};

/**
 * Evaluates whether a hero can be transformed (cured to ALIVE or infected to ZOMBIE)
 * under the active campaign rules and owned expansions.
 * Special case: Patient Zero Hulk (HULK (Z) -> HULK) bypasses story/expansion locks
 * because curing him with 3 Omega Vials is the canonical reward of MH-GAMMA.
 */
export const getHeroTransformAvailability = (
    hero: Hero,
    targetAlignment: 'ALIVE' | 'ZOMBIE',
    allTemplates: HeroTemplate[],
    ownedExpansions: Set<string>
): TransformAvailability => {
    const comparableAlias = cleanComparableText(hero.alias);
    const isPatientZeroHulkCure = comparableAlias === 'hulk' && targetAlignment === 'ALIVE';

    if (isStoryLockedAlias(hero.alias) && !isPatientZeroHulkCure) {
        return { allowed: false, reason: 'STORY_LOCKED' };
    }

    if (hero.relatedHeroId === 'NO_VARIANT' && !isPatientZeroHulkCure) {
        return { allowed: false, reason: 'NO_VARIANT' };
    }

    const candidates: HeroTemplate[] = [];
    const addCandidate = (candidate?: HeroTemplate) => {
        if (!candidate) return;
        if (candidate.defaultAlignment !== targetAlignment) return;
        if (candidates.some((item) => item.id === candidate.id)) return;
        candidates.push(candidate);
    };

    if (hero.relatedHeroId) {
        addCandidate(allTemplates.find((item) => item.id === hero.relatedHeroId));
    }

    allTemplates.forEach((template) => {
        if (cleanComparableText(template.alias) === comparableAlias) {
            addCandidate(template);
        }
    });

    getExpansionCandidates(targetAlignment, comparableAlias).forEach(addCandidate);

    if (isPatientZeroHulkCure) {
        const livingHulkTemplate = candidates[0] || PATIENT_ZERO_LIVING_HULK_FALLBACK;
        return {
            allowed: true,
            reason: 'OK',
            targetTemplate: livingHulkTemplate
        };
    }

    if (candidates.length === 0) {
        return { allowed: false, reason: 'NO_COUNTERPART' };
    }

    const availableCandidate = candidates.find((candidate) => isTemplateAvailableInOwnedExpansions(candidate, ownedExpansions));
    if (!availableCandidate) {
        return {
            allowed: false,
            reason: 'MISSING_EXPANSION',
            targetTemplate: candidates[0]
        };
    }

    return {
        allowed: true,
        reason: 'OK',
        targetTemplate: availableCandidate
    };
};

export const hasAnyHeroWithTransformRule = (
    heroes: Hero[],
    targetAlignment: 'ALIVE' | 'ZOMBIE',
    allTemplates: HeroTemplate[],
    ownedExpansions: Set<string>
) => heroes.some((hero) => getHeroTransformAvailability(hero, targetAlignment, allTemplates, ownedExpansions).allowed);

export const getTemplateTransformAvailability = (
    template: HeroTemplate,
    allTemplates: HeroTemplate[],
    ownedExpansions: Set<string>
): TransformAvailability => {
    const targetAlignment = template.defaultAlignment === 'ZOMBIE' ? 'ALIVE' : 'ZOMBIE';
    return getHeroTransformAvailability(buildHeroStubFromTemplate(template), targetAlignment, allTemplates, ownedExpansions);
};

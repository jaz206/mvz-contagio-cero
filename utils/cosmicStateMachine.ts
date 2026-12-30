import { CosmicArcState, CosmicEventPlan, SurferOutcome, WorldStage } from '../types';

export const SURFER_HUNTING_MAX_TURNS = 3;
export const DEFAULT_DEPARTED_THRESHOLD = 2;
export const REPELLED_DEPARTED_THRESHOLD = 3;
export const GALACTUS_VICTORY_BUFF_DURATION = 3;

/**
 * Generates randomized campaign mission thresholds for the Cosmic Arc (Anomaly -> Surfer -> Galactus).
 * Thresholds only count non-Galactus campaign missions so m_surfer never accelerates Galactus.
 */
export const createCosmicEventPlan = (): CosmicEventPlan => {
    const pickInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
    const anomalyAt = pickInt(3, 5);
    const surferAt = pickInt(Math.max(anomalyAt + 3, 7), Math.max(anomalyAt + 4, 10));
    const galactusAt = Math.max(pickInt(Math.max(surferAt + 3, 11), 15), surferAt + 3);
    return { anomalyAt, surferAt, galactusAt };
};

/**
 * Creates a clean default CosmicArcState for a new campaign or alignment.
 */
export const createDefaultCosmicArc = (plan: CosmicEventPlan | null = null): CosmicArcState => ({
    stage: 'NORMAL',
    plan,
    surferHuntingTurns: 0,
    surferDepartedTurns: 0,
    surferDepartedThreshold: DEFAULT_DEPARTED_THRESHOLD,
    surferOutcome: 'NONE',
    galactusPostponedUsed: false,
    galactusPostponeRemaining: 0,
    galactusVictoryBuffMissions: 0
});

/**
 * Normalizes legacy or partial CosmicArcState payloads loaded from localStorage or Firestore.
 * Maps legacy 'SURFER' stage values safely to 'SURFER_HUNTING'.
 */
export const normalizeCosmicArc = (
    raw: unknown,
    completedMissionIds?: Iterable<string>,
    legacyPlan?: CosmicEventPlan | null
): CosmicArcState => {
    const completedSet = completedMissionIds ? new Set(completedMissionIds) : new Set<string>();
    const base = createDefaultCosmicArc(legacyPlan || null);

    if (!raw || typeof raw !== 'object') {
        if (completedSet.has('boss-galactus')) {
            return { ...base, stage: 'GALACTUS_DEFEATED' };
        }
        return base;
    }

    const obj = raw as Record<string, unknown>;
    const rawStage = typeof obj.stage === 'string' ? obj.stage : 'NORMAL';
    let stage: WorldStage = 'NORMAL';
    if (rawStage === 'SURFER' || rawStage === 'SURFER_HUNTING') stage = 'SURFER_HUNTING';
    else if (rawStage === 'ANOMALY') stage = 'ANOMALY';
    else if (rawStage === 'SURFER_DEPARTED') stage = 'SURFER_DEPARTED';
    else if (rawStage === 'GALACTUS') stage = 'GALACTUS';
    else if (rawStage === 'GALACTUS_DEFEATED') stage = 'GALACTUS_DEFEATED';

    if (completedSet.has('boss-galactus') && stage !== 'GALACTUS_DEFEATED') {
        stage = 'GALACTUS_DEFEATED';
    }

    const rawPlan = obj.plan as Partial<CosmicEventPlan> | undefined;
    const plan: CosmicEventPlan | null = (
        rawPlan
        && typeof rawPlan.anomalyAt === 'number'
        && typeof rawPlan.surferAt === 'number'
        && typeof rawPlan.galactusAt === 'number'
    )
        ? {
            anomalyAt: rawPlan.anomalyAt,
            surferAt: rawPlan.surferAt,
            galactusAt: rawPlan.galactusAt
        }
        : base.plan;

    const rawOutcome = obj.surferOutcome;
    const surferOutcome: SurferOutcome = (
        rawOutcome === 'REPELLED'
        || rawOutcome === 'CAPTURED'
        || rawOutcome === 'ESCAPED'
    ) ? rawOutcome : 'NONE';

    return {
        stage,
        plan,
        surferHuntingTurns: typeof obj.surferHuntingTurns === 'number' ? Math.max(0, obj.surferHuntingTurns) : 0,
        surferDepartedTurns: typeof obj.surferDepartedTurns === 'number' ? Math.max(0, obj.surferDepartedTurns) : 0,
        surferDepartedThreshold: typeof obj.surferDepartedThreshold === 'number'
            ? Math.max(1, obj.surferDepartedThreshold)
            : (surferOutcome === 'REPELLED' || surferOutcome === 'CAPTURED'
                ? REPELLED_DEPARTED_THRESHOLD
                : DEFAULT_DEPARTED_THRESHOLD),
        surferOutcome,
        galactusPostponedUsed: Boolean(obj.galactusPostponedUsed),
        galactusPostponeRemaining: typeof obj.galactusPostponeRemaining === 'number'
            ? Math.max(0, obj.galactusPostponeRemaining)
            : 0,
        galactusVictoryBuffMissions: typeof obj.galactusVictoryBuffMissions === 'number'
            ? Math.max(0, obj.galactusVictoryBuffMissions)
            : 0
    };
};

/**
 * Computes Galactus's continuous visual emergence scalar (0.0 to 1.0) used to drive
 * progressive eclipse shadow descent on USAMap.
 * Shadow stays at 0% while only Silver Surfer is on Earth (ANOMALY / SURFER_HUNTING)
 * and begins growing only after Surfer ascends to summon Galactus (SURFER_DEPARTED).
 */
export const computeGalactusEmergence = (arc: CosmicArcState): number => {
    switch (arc.stage) {
        case 'NORMAL':
        case 'ANOMALY':
        case 'SURFER_HUNTING':
        case 'GALACTUS_DEFEATED':
            return 0;
        case 'SURFER_DEPARTED':
            return arc.surferDepartedTurns >= 1 ? 0.70 : 0.35;
        case 'GALACTUS':
            return 1.0;
        default:
            return 0;
    }
};

export interface CosmicTransitionResult {
    nextArc: CosmicArcState;
    triggeredModalStage: WorldStage | null;
    tickerMessageEs?: string;
    tickerMessageEn?: string;
}

/**
 * Pure transition function evaluated whenever any mission is completed.
 * Enforces tabletop consistency:
 * - m_surfer never accelerates Galactus; completing it transitions SURFER_HUNTING -> SURFER_DEPARTED with +1 grace mission.
 * - Completing boss-galactus transitions to GALACTUS_DEFEATED and grants the 3-mission victory buff (0 extra Vials).
 * - If all 3 Triad bosses are defeated while the Galactus expansion is owned and Galactus has not arrived yet, escalates into the Cosmic Finale.
 */
export const advanceCosmicArcOnMissionComplete = (params: {
    currentArc: CosmicArcState;
    completedMissionId: string;
    isGalactusMission: boolean;
    regularCompletedCount: number;
    hasGalactusExpansion: boolean;
    allTriadDefeated: boolean;
    surferRepelled?: boolean;
    surferCaptured?: boolean;
}): CosmicTransitionResult => {
    const {
        currentArc,
        completedMissionId,
        isGalactusMission,
        regularCompletedCount,
        hasGalactusExpansion,
        allTriadDefeated,
        surferRepelled,
        surferCaptured
    } = params;

    // 1. Victory over Galactus
    if (completedMissionId === 'boss-galactus') {
        return {
            nextArc: {
                ...currentArc,
                stage: 'GALACTUS_DEFEATED',
                galactusPostponeRemaining: 0,
                galactusVictoryBuffMissions: GALACTUS_VICTORY_BUFF_DURATION
            },
            triggeredModalStage: 'GALACTUS_DEFEATED',
            tickerMessageEs: 'AMENAZA OMEGA NEUTRALIZADA. EL CIELO SE DESPEJA SOBRE NORTEAMÉRICA (+1 PODER INICIAL × 3 MISIONES).',
            tickerMessageEn: 'OMEGA THREAT NEUTRALIZED. THE SKY CLEARS OVER NORTH AMERICA (+1 STARTING POWER × 3 MISSIONS).'
        };
    }

    // 2. If expansion is not owned, keep arc dormant
    if (!hasGalactusExpansion) {
        return {
            nextArc: currentArc.stage === 'GALACTUS_DEFEATED' ? currentArc : createDefaultCosmicArc(currentArc.plan),
            triggeredModalStage: null
        };
    }

    // 3. Post-Galactus victory buff countdown
    if (currentArc.stage === 'GALACTUS_DEFEATED') {
        const nextBuff = !isGalactusMission && currentArc.galactusVictoryBuffMissions > 0
            ? currentArc.galactusVictoryBuffMissions - 1
            : currentArc.galactusVictoryBuffMissions;
        return {
            nextArc: { ...currentArc, galactusVictoryBuffMissions: nextBuff },
            triggeredModalStage: null
        };
    }

    const plan = currentArc.plan || createCosmicEventPlan();
    const arcWithPlan: CosmicArcState = { ...currentArc, plan };

    // 4. Completing m_surfer directly during SURFER_HUNTING (repelling or capturing him)
    if (completedMissionId === 'm_surfer') {
        const outcome: SurferOutcome = surferCaptured ? 'CAPTURED' : 'REPELLED';
        return {
            nextArc: {
                ...arcWithPlan,
                stage: 'SURFER_DEPARTED',
                surferOutcome: outcome,
                surferDepartedTurns: 0,
                surferDepartedThreshold: REPELLED_DEPARTED_THRESHOLD
            },
            triggeredModalStage: 'SURFER_DEPARTED',
            tickerMessageEs: outcome === 'CAPTURED'
                ? 'SILVER SURFER CAPTURADO EN KANSAS. RETIRA SU CARTA DEL MAZO — SU BALIZA CÓSMICA YA LLAMA A GALACTUS (+1 MISIÓN DE MARGEN).'
                : 'SILVER SURFER REPELIDO EN KANSAS. RETIRA SU CARTA DEL MAZO — HA HUÍDO AL ESPACIO PARA INVOCAR A GALACTUS (+1 MISIÓN DE MARGEN).',
            tickerMessageEn: outcome === 'CAPTURED'
                ? 'SILVER SURFER CAPTURED IN KANSAS. REMOVE HIS CARD FROM THE SPAWN DECK — HIS COSMIC BEACON STILL SUMMONS GALACTUS (+1 GRACE MISSION).'
                : 'SILVER SURFER REPELLED IN KANSAS. REMOVE HIS CARD FROM THE SPAWN DECK — HE FLED TO SPACE TO SUMMON GALACTUS (+1 GRACE MISSION).'
        };
    }

    // Ignore any other Galactus-typed mission for campaign thresholds
    if (isGalactusMission) {
        return { nextArc: arcWithPlan, triggeredModalStage: null };
    }

    // 5. While GALACTUS is active and postponed, consume the single postpone charge
    if (arcWithPlan.stage === 'GALACTUS') {
        return {
            nextArc: {
                ...arcWithPlan,
                galactusPostponeRemaining: Math.max(0, arcWithPlan.galactusPostponeRemaining - 1)
            },
            triggeredModalStage: null
        };
    }

    // 6. SURFER_DEPARTED -> GALACTUS after countdown or Triad collapse
    if (arcWithPlan.stage === 'SURFER_DEPARTED') {
        const nextDepartedTurns = arcWithPlan.surferDepartedTurns + 1;
        if (nextDepartedTurns >= arcWithPlan.surferDepartedThreshold || allTriadDefeated) {
            return {
                nextArc: {
                    ...arcWithPlan,
                    stage: 'GALACTUS',
                    surferDepartedTurns: nextDepartedTurns
                },
                triggeredModalStage: 'GALACTUS',
                tickerMessageEs: 'ALERTA OMEGA. GALACTUS HA LLEGADO SOBRE KANSAS. RETIRA A SILVER SURFER DEL MAZO ORDINARIO.',
                tickerMessageEn: 'OMEGA ALERT. GALACTUS HAS ARRIVED OVER KANSAS.'
            };
        }
        const remaining = Math.max(1, arcWithPlan.surferDepartedThreshold - nextDepartedTurns);
        return {
            nextArc: {
                ...arcWithPlan,
                surferDepartedTurns: nextDepartedTurns
            },
            triggeredModalStage: null,
            tickerMessageEs: `LA SOMBRA DE GALACTUS SE CIERNE SOBRE LA TIERRA — IMPACTO ESTIMADO EN ${remaining} MISIÓN(ES).`,
            tickerMessageEn: `GALACTUS'S SHADOW DARKENS EARTH — ESTIMATED ARRIVAL IN ${remaining} MISSION(S).`
        };
    }

    // 7. SURFER_HUNTING -> SURFER_DEPARTED after 3 missions OR if repelled/captured during a regular mission
    if (arcWithPlan.stage === 'SURFER_HUNTING') {
        const nextHuntingTurns = arcWithPlan.surferHuntingTurns + 1;
        if (surferCaptured || surferRepelled || nextHuntingTurns >= SURFER_HUNTING_MAX_TURNS || allTriadDefeated) {
            const outcome: SurferOutcome = surferCaptured
                ? 'CAPTURED'
                : surferRepelled
                    ? 'REPELLED'
                    : 'ESCAPED';
            const threshold = outcome === 'ESCAPED' ? DEFAULT_DEPARTED_THRESHOLD : REPELLED_DEPARTED_THRESHOLD;
            return {
                nextArc: {
                    ...arcWithPlan,
                    stage: 'SURFER_DEPARTED',
                    surferHuntingTurns: nextHuntingTurns,
                    surferOutcome: outcome,
                    surferDepartedTurns: 0,
                    surferDepartedThreshold: threshold
                },
                triggeredModalStage: 'SURFER_DEPARTED',
                tickerMessageEs: 'SILVER SURFER HA ABANDONADO LA ATMÓSFERA. RETIRA SU CARTA DEL MAZO DE APARICIÓN. GALACTUS EN CAMINO.',
                tickerMessageEn: 'SILVER SURFER HAS LEFT THE ATMOSPHERE. REMOVE HIS CARD FROM THE SPAWN DECK. GALACTUS INBOUND.'
            };
        }

        const turnsLeft = SURFER_HUNTING_MAX_TURNS - nextHuntingTurns;
        return {
            nextArc: {
                ...arcWithPlan,
                surferHuntingTurns: nextHuntingTurns
            },
            triggeredModalStage: null,
            tickerMessageEs: `SILVER SURFER SIGUE EN EL MAZO DE APARICIÓN — ${turnsLeft} MISIÓN(ES) ANTES DE QUE INVOQUE A GALACTUS.`,
            tickerMessageEn: `SILVER SURFER REMAINS IN THE SPAWN DECK — ${turnsLeft} MISSION(S) BEFORE HE SUMMONS GALACTUS.`
        };
    }

    // 8. ANOMALY -> SURFER_HUNTING
    if (arcWithPlan.stage === 'ANOMALY') {
        if (regularCompletedCount >= plan.surferAt || allTriadDefeated) {
            return {
                nextArc: {
                    ...arcWithPlan,
                    stage: 'SURFER_HUNTING',
                    surferHuntingTurns: 0,
                    surferOutcome: 'NONE'
                },
                triggeredModalStage: 'SURFER_HUNTING',
                tickerMessageEs: 'OBJETO PLATEADO EN LA ATMÓSFERA. AÑADE A SILVER SURFER AL MAZO DE APARICIÓN EN TUS PRÓXIMAS MISIONES.',
                tickerMessageEn: 'SILVER OBJECT ENTERING ATMOSPHERE. ADD SILVER SURFER TO THE SPAWN DECK FOR UPCOMING MISSIONS.'
            };
        }
        return { nextArc: arcWithPlan, triggeredModalStage: null };
    }

    // 9. NORMAL -> ANOMALY (or straight to SURFER_HUNTING if Triad already defeated)
    if (regularCompletedCount >= plan.anomalyAt || allTriadDefeated) {
        return {
            nextArc: {
                ...arcWithPlan,
                stage: 'ANOMALY'
            },
            triggeredModalStage: 'ANOMALY',
            tickerMessageEs: 'LECTURAS DE ENERGÍA ANÓMALAS EN EL ESPACIO PROFUNDO. SATÉLITES ARGUS EN ALERTA.',
            tickerMessageEn: 'ANOMALOUS ENERGY READINGS IN DEEP SPACE. ARGUS SATELLITES ON ALERT.'
        };
    }

    return { nextArc: arcWithPlan, triggeredModalStage: null };
};

/**
 * Consumes the one-time "Posponer 1 misión" safety valve during GALACTUS so players can finish
 * one urgent campaign mission before locking into El Juicio Final.
 */
export const postponeGalactusOnce = (arc: CosmicArcState): CosmicArcState => {
    if (arc.stage !== 'GALACTUS' || arc.galactusPostponedUsed) return arc;
    return {
        ...arc,
        galactusPostponedUsed: true,
        galactusPostponeRemaining: 1
    };
};

/**
 * Advances the Cosmic Arc sequentially through all visual progression steps for interactive testing
 * (NORMAL -> ANOMALY -> SURFER_HUNTING t=0 -> SURFER_HUNTING t=1 -> SURFER_DEPARTED d=0 -> SURFER_DEPARTED d=1 -> GALACTUS -> GALACTUS_DEFEATED -> NORMAL).
 */
export const advanceCosmicPreviewStep = (arc: CosmicArcState): { nextArc: CosmicArcState; openModal: boolean } => {
    const plan = arc.plan || createCosmicEventPlan();
    if (arc.stage === 'NORMAL') {
        return { nextArc: { ...createDefaultCosmicArc(plan), stage: 'ANOMALY' }, openModal: true };
    }
    if (arc.stage === 'ANOMALY') {
        return {
            nextArc: { ...createDefaultCosmicArc(plan), stage: 'SURFER_HUNTING', surferHuntingTurns: 0 },
            openModal: true
        };
    }
    if (arc.stage === 'SURFER_HUNTING' && arc.surferHuntingTurns < 1) {
        return {
            nextArc: { ...arc, plan, surferHuntingTurns: 1 },
            openModal: false
        };
    }
    if (arc.stage === 'SURFER_HUNTING') {
        return {
            nextArc: {
                ...arc,
                plan,
                stage: 'SURFER_DEPARTED',
                surferHuntingTurns: SURFER_HUNTING_MAX_TURNS,
                surferDepartedTurns: 0,
                surferDepartedThreshold: DEFAULT_DEPARTED_THRESHOLD,
                surferOutcome: arc.surferOutcome === 'NONE' ? 'ESCAPED' : arc.surferOutcome
            },
            openModal: true
        };
    }
    if (arc.stage === 'SURFER_DEPARTED' && arc.surferDepartedTurns < 1) {
        return {
            nextArc: { ...arc, plan, surferDepartedTurns: 1 },
            openModal: false
        };
    }
    if (arc.stage === 'SURFER_DEPARTED') {
        return {
            nextArc: { ...arc, plan, stage: 'GALACTUS', surferDepartedTurns: arc.surferDepartedThreshold },
            openModal: true
        };
    }
    if (arc.stage === 'GALACTUS') {
        return {
            nextArc: {
                ...arc,
                plan,
                stage: 'GALACTUS_DEFEATED',
                galactusVictoryBuffMissions: GALACTUS_VICTORY_BUFF_DURATION
            },
            openModal: true
        };
    }
    return { nextArc: createDefaultCosmicArc(plan), openModal: false };
};

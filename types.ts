export type HeroClass = 'SCOUT' | 'BRAWLER' | 'TACTICIAN' | 'BLASTER';
export type HeroStatus = 'AVAILABLE' | 'DEPLOYED' | 'INJURED' | 'CAPTURED';
export type WorldStage =
  | 'NORMAL'
  | 'ANOMALY'
  | 'SURFER_HUNTING'
  | 'SURFER_DEPARTED'
  | 'GALACTUS'
  | 'GALACTUS_DEFEATED';

export type MissionTriggerStage = 'NORMAL' | 'ANOMALY' | 'SURFER' | 'GALACTUS';
export type SurferOutcome = 'NONE' | 'REPELLED' | 'CAPTURED' | 'ESCAPED';

export interface CosmicEventPlan {
  anomalyAt: number;
  surferAt: number;
  galactusAt: number;
}

export interface CosmicArcState {
  stage: WorldStage;
  plan: CosmicEventPlan | null;
  /** Number of regular missions completed while Silver Surfer was hunting in the Spawn Deck (0..3). */
  surferHuntingTurns: number;
  /** Number of regular missions completed after Silver Surfer departed to summon Galactus (0..3). */
  surferDepartedTurns: number;
  /** Required regular missions during SURFER_DEPARTED before Galactus arrives (2 default, 3 if Surfer repelled/captured). */
  surferDepartedThreshold: number;
  /** Outcome of the team's encounters with Silver Surfer. */
  surferOutcome: SurferOutcome;
  /** True once the one-time "Posponer 1 misión" safety valve during GALACTUS has been consumed. */
  galactusPostponedUsed: boolean;
  /** Remaining regular missions allowed while GALACTUS is postponed (0 or 1). */
  galactusPostponeRemaining: number;
  /** Number of missions remaining for the post-Galactus victory buff (+1 Power / Hunger 0). */
  galactusVictoryBuffMissions: number;
}
export type StaffRole = 'admin' | 'editor' | 'tester';
export type LoginAccessMode = 'PUBLIC' | 'DEVELOPMENT';

export interface HeroStats {
  strength: number;
  agility: number;
  intellect: number;
}

// NUEVA INTERFAZ PARA EL ENCUADRE
export interface ImageParams {
  scale: number;
  x: number;
  y: number;
}

export type I18nString = string | { es: string; en: string };

export interface RolledBiometricTarget {
  slotId: string;
  kind: 'LIVING' | 'ZOMBIE';
  labelEs: string;
  labelEn: string;
  heroTemplateId: string;
  alias: string;
  name: string;
  heroClass: HeroClass;
  expansionId: string;
  expansionName: string;
  imageUrl: string;
  hiddenUntilRevealed?: boolean;
  revealed?: boolean;
}

export interface MissionBiometricAssignment {
  deployed: boolean;
  deployedAt: number;
  targets: RolledBiometricTarget[];
}

export type MissionBiometricsMap = Record<string, MissionBiometricAssignment>;

export interface CampaignChoices {
  mh2SavedHero?: string;
  mh2LostHero?: string;
  mh3ElectroOutcome?: 'RESCUED' | 'KILLED';
  mhm1RecruiterCaptured?: boolean;
  mhm4WandaOutcome?: 'CAPTURED' | 'KILLED';
  sh10Wing?: 'CRYO' | 'STASIS';
}

export interface MissionCompletionReward {
  foundCureVial?: boolean;
  keepModalOpen?: boolean;
  /** True if players repelled or defeated Silver Surfer during a regular mission while SURFER_HUNTING was active. */
  surferRepelled?: boolean;
  /** True if players captured Silver Surfer using Agarre (Res 4 = 8 tokens). */
  surferCaptured?: boolean;
  /** Persistent tabletop choices logged when completing key campaign missions (MH2, MH3, MHM1, MHM4, SH10). */
  choices?: Partial<CampaignChoices>;
  /** Biometric living targets evacuated alive → auto-added to Squad AESIR. */
  rescuedTargets?: RolledBiometricTarget[];
  /** Biometric zombie targets captured via Agarre → auto-added to Security Prison. */
  capturedTargets?: RolledBiometricTarget[];
}

export interface HeroPlayableSheet {
  characterName: string;
  set: string;
  life: string;
  attack: string;
  type: string;
  range: string;
  dice: string;
  toHit: string;
  blueSkillName: string;
  blueSkillDescription: string;
  yellowSkillName: string;
  yellowSkillDescription: string;
  orangeSkillName: string;
  orangeSkillDescription: string;
  redSkillName: string;
  redSkillDescription: string;
  spawnAbility: string;
  toughness: string;
}

export interface HeroPlayableSheetsByLanguage {
  es?: HeroPlayableSheet[];
  en?: HeroPlayableSheet[];
}

export interface Hero {
  id: string;
  templateId?: string;
  name: string;
  alias: string;
  status: HeroStatus;
  class: HeroClass;
  bio: I18nString;
  origin?: I18nString;
  currentStory?: I18nString;
  objectives?: string[];
  completedObjectiveIndices?: number[];
  imageUrl?: string;
  characterSheetUrl?: string;
  stats: HeroStats;
  assignedMissionId: string | null;
  expansionId?: string;
  relatedHeroId?: string;
  imageParams?: ImageParams;
  playableSheets?: HeroPlayableSheetsByLanguage;
  isSelectable?: boolean;
  /** Number of times this hero has been cured with Omega Serum (max 1 allowed). */
  cureCount?: number;
  /** True when the hero fell a second time after already being cured once. */
  permanentlyZombified?: boolean;
}

export interface HeroTemplate {
  id: string;
  defaultName: string;
  defaultClass: HeroClass;
  defaultStats: HeroStats;
  imageUrl: string;
  characterSheetUrl?: string;
  bio?: I18nString;
  origin?: I18nString;
  alias: string;
  currentStory?: I18nString;
  objectives?: string[];
  defaultAlignment?: 'ALIVE' | 'ZOMBIE';
  expansionId?: string;
  relatedHeroId?: string;
  imageParams?: ImageParams;
  playableSheets?: HeroPlayableSheetsByLanguage;
  isSelectable?: boolean;
  /** Number of times this hero has been cured with Omega Serum (max 1 allowed). */
  cureCount?: number;
  /** True when the hero fell a second time after already being cured once. */
  permanentlyZombified?: boolean;
}

export type ZoneControlKey = 'magneto' | 'kingpin' | 'hulk' | 'doom';

export interface ZoneControlConfig {
  zones: Record<ZoneControlKey, string[]>;
}

export interface Location {
  state: string;
  coordinates: [number, number];
}

export interface Objective {
  title: string;
  desc: string;
}

export type MissionStatus = 'DRAFT' | 'PUBLISHED';
export type MissionRole = 'PRIMARY' | 'OPTIONAL';

export type MissionType =
  | 'STANDARD'
  | 'INTRODUCTORY'
  | 'SHIELD_BASE'
  | 'BOSS'
  | 'BOSS_KINGPIN'
  | 'BOSS_MAGNETO'
  | 'BOSS_DOOM'
  | 'BOSS_HULK'
  | 'GALACTUS';

export interface Mission {
  id: string;
  title: string;
  description: string[];
  objectives: Objective[];
  location: Location;
  threatLevel: string;
  type?: MissionType;
  triggerStage?: MissionTriggerStage;
  prereq?: string;
  prereqs?: string[];
  pdfUrl?: string;
  alignment?: 'ALIVE' | 'ZOMBIE' | 'BOTH';
  requirements?: string[];
  specialRules?: string[];
  setupInstructions?: string[];
  layoutUrl?: string;
  outcomeText?: string;
  cureVialChance?: number;
  guaranteedCureVial?: boolean;
  isIntroMission?: boolean;
  status?: MissionStatus;
  missionRole?: MissionRole;
  mapPosition?: {
    x: number;
    y: number;
  };
  isProtected?: boolean;
}

export interface GlobalEvent {
  stage: WorldStage;
  title: string;
  description: string;
  image?: string;
}

export interface PermissionBlock {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

export interface StaffPermissions {
  missions: PermissionBlock;
  characters: PermissionBlock;
}

export interface StaffAccount {
  uid: string;
  email: string;
  displayName: string;
  role: StaffRole;
  isActive: boolean;
  permissions: StaffPermissions;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LoginAccessConfig {
  mode: LoginAccessMode;
}

export interface IntroSlide {
  id: string;
  textEs: string;
  textEn: string;
  image: string;
}

export interface StorySlide {
  id: string;
  textEs: string;
  textEn: string;
  image: string;
}

export interface IntroConfig {
  alive: IntroSlide[];
  zombie: IntroSlide[];
}

export interface StoryConfig {
  slides: StorySlide[];
}

export interface USATopoJSON {
  type: "Topology";
  objects: {
    states: {
      type: "GeometryCollection";
      geometries: Array<{
        type: "Polygon" | "MultiPolygon";
        properties: {
          name: string;
        };
        id?: string | number;
        arcs: number[][];
      }>;
    };
    counties?: {
      type: "GeometryCollection";
      geometries: Array<any>;
    };
  };
  arcs: number[][][];
  transform?: {
    scale: number[];
    translate: number[];
  };
}

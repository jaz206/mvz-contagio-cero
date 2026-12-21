import playableHeroesMarkdown from '../Heroes jugables.md?raw';
import playableSheetTranslationsEs from '../data/playableHeroSheetTranslations.es.json';
import { Hero, HeroPlayableSheet, HeroPlayableSheetsByLanguage } from '../types';
import { Language } from '../translations';

const EXTRA_ES_TRANSLATIONS: Record<string, string> = {
    'VIBRANIUM CLAWS': 'GARRAS DE VIBRANIUM',
    'When attacking with Vibranium Claws (after any rerolls) for each roll of 6, roll +1 die. These dice may generate further additional dice.': 'Al atacar con Garras de Vibranium (tras repetir tiradas), por cada 6 obtienes +1 dado adicional. Estos dados pueden generar más dados.',
    'Once during each Enemy Phase, when Enemies enter your Zone, you may spend 1 * to immediately perform 1 free Vibranium Claws Attack.': 'Una vez por Fase de Enemigos, cuando entren Enemigos en tu Zona, puedes gastar 1 * para realizar de inmediato 1 ataque gratuito de Garras de Vibranium.',
    'VIBRANIUM SHIELD': 'ESCUDO DE VIBRANIUM',
    'Once during your Turn, after attacking with Vibranium Shield, you may perform 1 free Vibranium Shield Attack.': 'Una vez durante tu Turno, tras atacar con Escudo de Vibranium, puedes realizar 1 ataque gratuito de Escudo de Vibranium.',
    'MIGHTY PUNCHES': 'GOLPES PODEROSOS',
    'Enemies suffer -1 Toughness (min. 1) against your Mighty Punches Attack. When Attacking with Mighty Punches, you may spend 1 * to gain +1 Range.': 'Los Enemigos sufren -1 de Resistencia (mín. 1) contra Golpes Poderosos. Al atacar con Golpes Poderosos puedes gastar 1 * para ganar +1 de Alcance.',
    'Once during your Turn, you may spend 1 * to move up to 2 Zones, ignoring Enemies, into a Zone containing Enemies. Then, perform 1 free Mighty Punches Attack.': 'Una vez durante tu Turno, puedes gastar 1 * para mover hasta 2 Zonas ignorando Enemigos hasta una Zona con Enemigos y realizar 1 ataque gratuito de Golpes Poderosos.',
    'All Enemies suffer -1 Toughness (min. 1) against your Mighty Punches Attack. Once during your Turn, you may perform 1 free Open Door Action.': 'Todos los Enemigos sufren -1 de Resistencia (mín. 1) contra Golpes Poderosos. Una vez durante tu Turno puedes realizar 1 Acción gratuita de Abrir Puerta.',
    'Once during your Turn, you may spend 1 * to move up to 2 Zones, ignoring Enemies, into a Zone containing Enemies, and then perform 1 free Mighty Punches Attack.': 'Una vez durante tu Turno, puedes gastar 1 * para mover hasta 2 Zonas ignorando Enemigos hasta una Zona con Enemigos y realizar 1 ataque gratuito de Golpes Poderosos.',
    'GIANT STOMP': 'PISOTÓN GIGANTE',
    'COLOSSAL SIZE': 'TAMAÑO COLOSAL',
    'You have 5 Health. You may attack Zones at Range 1 over obstacles without requiring direct Line of Sight.': 'Tienes 5 de Salud. Puedes atacar Zonas a Alcance 1 por encima de obstáculos sin necesidad de Línea de Visión directa.',
    'SEISMIC SLAM': 'IMPACTO SÍSMICO',
    'Once during your Turn, spend 1 * when attacking with Giant Stomp to roll +1 die per Enemy in the target Zone, ignoring Super Heroes.': 'Una vez durante tu Turno, gasta 1 * al atacar con Pisotón Gigante para lanzar +1 dado por cada Enemigo en la Zona objetivo, ignorando Superhéroes.',
    'PYM TITAN': 'TITÁN DE PARTÍCULAS PYM',
    'Enemies suffer -1 Toughness (min. 1) against your Giant Stomp Attacks. Once during your Turn, perform 1 free Giant Stomp Attack.': 'Los Enemigos sufren -1 de Resistencia (mín. 1) contra Pisotón Gigante. Una vez durante tu Turno realiza 1 ataque gratuito de Pisotón Gigante.',
    'Attacks deal 2 Wounds to all Super Heroes in his Zone and ignores street obstacles when advancing.': 'Sus ataques infligen 2 Heridas a todos los Superhéroes en su Zona e ignora obstáculos callejeros al avanzar.',
    'SWARM ASSAULT': 'ASALTO EN ENJAMBRE',
    'KINETIC DUPLICATES': 'DUPLICADOS CINÉTICOS',
    'Each time you roll a 6 when attacking with Swarm Assault, roll +1 additional die. These dice may generate further dice.': 'Cada vez que obtengas un 6 al atacar con Asalto en Enjambre, lanza +1 dado adicional. Estos dados pueden generar más dados.',
    'DECOY CLONE': 'CLON SEÑUELO',
    'Once per Enemy Phase, spend 1 * to prevent 1 Wound and perform 1 free Move Action ignoring Enemies.': 'Una vez por Fase de Enemigos, gasta 1 * para evitar 1 Herida y realizar 1 Acción de Movimiento gratuita ignorando Enemigos.',
    'ONE-MAN ARMY': 'EJÉRCITO DE UN SOLO HOMBRE',
    'Once during your Turn, spend 1 * to perform 1 free Swarm Assault Attack in your Zone and 1 adjacent Zone.': 'Una vez durante tu Turno, gasta 1 * para realizar 1 ataque gratuito de Asalto en Enjambre en tu Zona y en 1 Zona adyacente.',
    'Whenever he is attacked and not eliminated, spawn 1 extra Walker in his Zone; performs +1 Action if sharing a Zone with Walkers.': 'Siempre que es atacado sin ser eliminado, genera 1 Caminante adicional en su Zona; si comparte Zona con Caminantes realiza +1 Acción.',
    'INFINITY GAUNTLET': 'GUANTELETE DEL INFINITO',
    'MAD TITAN': 'TITÁN LOCO',
    'You have 5 Health. Enemies suffer -1 Toughness (min. 1) against your Infinity Gauntlet Attacks.': 'Tienes 5 de Salud. Los Enemigos sufren -1 de Resistencia (mín. 1) contra tus ataques con el Guantelete del Infinito.',
    'REALITY & SPACE STONES': 'GEMAS DE REALIDAD Y ESPACIO',
    'Once during your Turn, spend 1 * to teleport up to 3 Zones ignoring Enemies and walls, then perform 1 free Attack.': 'Una vez durante tu Turno, gasta 1 * para teletransportarte hasta 3 Zonas ignorando Enemigos y muros, y realiza 1 ataque gratuito.',
    'THE SNAP': 'EL CHASQUIDO',
    'Once per Round, spend 3 * to eliminate half of all Walkers, Runners, and Brutes (rounded up) in up to 2 Zones within Range 1.': 'Una vez por Ronda, gasta 3 * para eliminar a la mitad de todos los Caminantes, Corredores y Brutos (redondeando arriba) en hasta 2 Zonas a Alcance 1.',
    'Attacks at Range 1 dealing 2 Wounds. Upon activation, all Super Heroes within Range 1 lose 1 Power.': 'Ataca a Alcance 1 infligiendo 2 Heridas. Al activarse, todos los Superhéroes a Alcance 1 pierden 1 de Poder.',
    'Guardians of the Galaxy Set': 'Set Guardianes de la Galaxia',
    'Galactus the Devourer': 'Galactus el Devorador',
    'Sentinel Strike': 'Ataque Centinela',
    'X-Men Resistance': 'X-Men Resistencia',
    'Fantastic 4: Under Siege': 'Los 4 Fantásticos: Bajo Asedio',
    "Artist's Special Edition Set": 'Edición Especial de Artista',
    'I NEVER MISS!': '¡NUNCA FALLO!',
    'SLASH COMBO': 'COMBO DE ZARPAZOS',
    'CLAW SWIPE': 'ZARPAZO',
    'Vibranio CLAWS': 'GARRAS DE VIBRANIUM',
    'Vibranio SHIELD': 'ESCUDO DE VIBRANIUM',
    'SMASH!!!': '¡¡¡APLASTA!!!',
    'Enemies suffer -1 Toughness (min. 1) against your Smash!!! Attack. You have 5 Health.': 'Tienes 5 de Salud. Los Enemigos sufren -1 de Resistencia (mín. 1) contra tus ataques de ¡¡¡Aplasta!!!.',
    'Once during your Turn, when attacking with Smash!!!, you may spend 1 * to roll 1 die for each Enemy in your Zone (instead of your base dice), ignoring Super Heroes.': 'Una vez durante tu Turno, al atacar con ¡¡¡Aplasta!!!, puedes gastar 1 de Poder para lanzar 1 dado por cada Enemigo en tu Zona (en lugar de tus dados base), ignorando Superhéroes.',
    'Gain +1 additional Action each Turn upon reaching Yellow Danger Level (7 XP).': 'Ganas +1 Acción adicional cada Turno al alcanzar el Nivel de Peligro Amarillo (7 PX).'
};

const ES_TRANSLATION_MAP: Record<string, string> = {
    ...(playableSheetTranslationsEs as Record<string, string>),
    ...EXTRA_ES_TRANSLATIONS
};

const polishSpanishSkillText = (text: string): string => text
    .replace(/(\+\d+|\d+)\s*\*/g, '$1 ⚡Poder')
    .replace(/tu\s*\*\s*/gi, 'tu barra de ⚡Poder ')
    .replace(/1\s+de\s+dureza/gi, '1 de Resistencia')
    .replace(/\bTurnoo\b/g, 'Turno');

const translateSheetFieldEs = (value: string): string => {
    const trimmed = value.trim();
    if (!trimmed) return '';
    return polishSpanishSkillText(ES_TRANSLATION_MAP[trimmed] || trimmed);
};

const localizeSheetToSpanish = (sheet: PlayableHeroSheet): PlayableHeroSheet => {
    const yellowName = translateSheetFieldEs(sheet.yellowSkillName);
    const rawYellowDesc = translateSheetFieldEs(sheet.yellowSkillDescription);
    const yellowDesc = rawYellowDesc || (yellowName.includes('+1') ? 'Ganas +1 Acción adicional cada Turno al alcanzar el Nivel de Peligro Amarillo (7 PX).' : '');
    return {
        ...sheet,
        set: translateSheetFieldEs(sheet.set),
        attack: translateSheetFieldEs(sheet.attack),
        type: translateSheetFieldEs(sheet.type),
        blueSkillName: translateSheetFieldEs(sheet.blueSkillName),
        blueSkillDescription: translateSheetFieldEs(sheet.blueSkillDescription),
        yellowSkillName: yellowName,
        yellowSkillDescription: yellowDesc,
        orangeSkillName: translateSheetFieldEs(sheet.orangeSkillName),
        orangeSkillDescription: translateSheetFieldEs(sheet.orangeSkillDescription),
        redSkillName: translateSheetFieldEs(sheet.redSkillName),
        redSkillDescription: translateSheetFieldEs(sheet.redSkillDescription),
        spawnAbility: translateSheetFieldEs(sheet.spawnAbility)
    };
};

const enrichEnglishSheet = (sheet: PlayableHeroSheet): PlayableHeroSheet => ({
    ...sheet,
    yellowSkillDescription: sheet.yellowSkillDescription.trim()
        || (sheet.yellowSkillName.includes('+1') ? 'Gain +1 additional Action each Turn upon reaching Yellow Danger Level (7 XP).' : '')
});

export type PlayableHeroSheet = HeroPlayableSheet;

const normalizeSheetKey = (value: string) => value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\(artist edition\)/g, '')
    .replace(/\(artist\)/g, '')
    .replace(/\(old man\)/g, '')
    .replace(/\(zombie\)/g, '')
    .replace(/\(z\)/g, '')
    .replace(/\bedition\b/g, '')
    .replace(/\bartist\b/g, '')
    .replace(/\boldman\b/g, '')
    .replace(/\bzombie\b/g, '')
    .replace(/[^a-z0-9]+/g, '')
    .trim();

const normalizeSheetHeader = (value: string) => value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .trim();

const isSpanishLanguage = (language: Language | string) => String(language).toLowerCase().startsWith('es');

const HEADER_TO_FIELD: Record<string, keyof PlayableHeroSheet> = {
    charactername: 'characterName',
    set: 'set',
    health: 'life',
    life: 'life',
    salud: 'life',
    attack: 'attack',
    ataque: 'attack',
    type: 'type',
    tipo: 'type',
    range: 'range',
    alcance: 'range',
    dice: 'dice',
    dados: 'dice',
    tohit: 'toHit',
    precision: 'toHit',
    blueskillname: 'blueSkillName',
    blueskilldecription: 'blueSkillDescription',
    blueskilldescription: 'blueSkillDescription',
    nombredehabilidadazul: 'blueSkillName',
    descripciondehabilidadazul: 'blueSkillDescription',
    yellowskillname: 'yellowSkillName',
    yellowskilldescription: 'yellowSkillDescription',
    nombredehabilidadamarilla: 'yellowSkillName',
    descripciondehabilidadamarilla: 'yellowSkillDescription',
    orangeskillname: 'orangeSkillName',
    orangeskilldescription: 'orangeSkillDescription',
    nombredehabilidadnaranja: 'orangeSkillName',
    descripciondehabilidadnaranja: 'orangeSkillDescription',
    redskillname: 'redSkillName',
    redskilldescription: 'redSkillDescription',
    nombredehabilidadroja: 'redSkillName',
    descripciondehabilidadroja: 'redSkillDescription',
    spawnability: 'spawnAbility',
    toughness: 'toughness'
};

const HEADER_ALIASES = new Set([
    'charactername',
    'nombredelpersonaje'
]);

const parseSheetTable = (markdown: string) => {
    const lines = markdown.split(/\r?\n/);
    const tableStart = lines.findIndex((line) => {
        if (!line.startsWith('|')) return false;
        const headers = line.split('|').map((part) => part.trim()).filter(Boolean);
        return headers.length > 0 && HEADER_ALIASES.has(normalizeSheetHeader(headers[0]));
    });
    if (tableStart === -1) return [];

    const headerLine = lines[tableStart];
    const headers = headerLine.split('|').map((part) => part.trim()).filter(Boolean);
    const rows: PlayableHeroSheet[] = [];

    for (let i = tableStart + 2; i < lines.length; i += 1) {
        const line = lines[i].trim();
        if (!line.startsWith('|')) break;
        if (/^\|\s*---/.test(line)) continue;

        const cells = line.split('|').map((part) => part.trim());
        const values = cells.slice(1, -1);
        while (values.length < headers.length) values.push('');

        const row: Record<string, string> = {};
        headers.forEach((header, index) => {
            const field = HEADER_TO_FIELD[normalizeSheetHeader(header)];
            if (field) {
                row[field] = values[index] || '';
            }
        });

        rows.push({
            characterName: row.characterName || '',
            set: row.set || '',
            life: row.life || '',
            attack: row.attack || '',
            type: row.type || '',
            range: row.range || '',
            dice: row.dice || '',
            toHit: row.toHit || '',
            blueSkillName: row.blueSkillName || '',
            blueSkillDescription: row.blueSkillDescription || '',
            yellowSkillName: row.yellowSkillName || '',
            yellowSkillDescription: row.yellowSkillDescription || '',
            orangeSkillName: row.orangeSkillName || '',
            orangeSkillDescription: row.orangeSkillDescription || '',
            redSkillName: row.redSkillName || '',
            redSkillDescription: row.redSkillDescription || '',
            spawnAbility: row.spawnAbility || '',
            toughness: row.toughness || ''
        });
    }

    return rows;
};

const PLAYABLE_HERO_SHEETS = parseSheetTable(playableHeroesMarkdown).map(enrichEnglishSheet);
const PLAYABLE_HERO_SHEETS_ES = PLAYABLE_HERO_SHEETS.map(localizeSheetToSpanish);

const SHEET_BY_KEY = new Map<string, PlayableHeroSheet>();
const SHEET_BY_KEY_ES = new Map<string, PlayableHeroSheet>();

PLAYABLE_HERO_SHEETS.forEach((sheet) => {
    SHEET_BY_KEY.set(normalizeSheetKey(sheet.characterName), sheet);
});

PLAYABLE_HERO_SHEETS_ES.forEach((sheet) => {
    SHEET_BY_KEY_ES.set(normalizeSheetKey(sheet.characterName), sheet);
});

type HeroSheetSource = Pick<Hero, 'alias' | 'name'> & { playableSheets?: HeroPlayableSheetsByLanguage };

export const getPlayableHeroSheetForHero = (hero: HeroSheetSource) => {
    for (const key of candidateKeys(hero)) {
        const sheet = SHEET_BY_KEY.get(normalizeSheetKey(key));
        if (sheet) return sheet;
    }

    const cachedSheets = hero.playableSheets?.en || hero.playableSheets?.es;
    if (Array.isArray(cachedSheets) && cachedSheets.length > 0) {
        return cachedSheets[0];
    }

    return undefined;
};

export const getPlayableHeroSheetByName = (characterName: string) => {
    return SHEET_BY_KEY.get(normalizeSheetKey(characterName));
};

const candidateKeys = (hero: Pick<Hero, 'alias' | 'name'>) => [
    hero.alias,
    hero.name,
    `${hero.alias} ${hero.name}`
];

const findMatchingSheets = (hero: Pick<Hero, 'alias' | 'name'>, sheets: PlayableHeroSheet[]) => {
    const normalizedCandidates = new Set(candidateKeys(hero).map((value) => normalizeSheetKey(value)));
    return sheets.filter((sheet) => normalizedCandidates.has(normalizeSheetKey(sheet.characterName)));
};

const preferPrimarySheet = (hero: Pick<Hero, 'alias' | 'name'>, sheets: PlayableHeroSheet[]) => {
    if (sheets.length <= 1) return sheets[0];

    const isArtistHero = /artist/i.test(hero.alias) || /artist/i.test(hero.name);
    const ranked = [...sheets].sort((a, b) => {
        const aArtist = /artist/i.test(a.characterName) || /artist/i.test(a.set);
        const bArtist = /artist/i.test(b.characterName) || /artist/i.test(b.set);
        if (aArtist === bArtist) return 0;
        return isArtistHero ? (aArtist ? -1 : 1) : (aArtist ? 1 : -1);
    });

    return ranked[0];
};

export const getPlayableHeroSheetsForHero = (hero: Pick<Hero, 'alias' | 'name'>) => {
    return findMatchingSheets(hero, PLAYABLE_HERO_SHEETS);
};

export const getLocalizedPlayableHeroSheetsForHero = (hero: HeroSheetSource, language: Language) => {
    const sourceSheets = isSpanishLanguage(language) ? PLAYABLE_HERO_SHEETS_ES : PLAYABLE_HERO_SHEETS;
    const localSheets = findMatchingSheets(hero, sourceSheets);
    if (localSheets.length > 0) return localSheets;

    const languageKey = isSpanishLanguage(language) ? 'es' : 'en';
    const cachedSheets = hero.playableSheets?.[languageKey];
    if (Array.isArray(cachedSheets) && cachedSheets.length > 0) {
        return cachedSheets;
    }

    return findMatchingSheets(hero, sourceSheets === PLAYABLE_HERO_SHEETS_ES ? PLAYABLE_HERO_SHEETS : PLAYABLE_HERO_SHEETS_ES);
};

export const getLocalizedPlayableHeroSheetForHero = (hero: HeroSheetSource, language: Language) => {
    const sheets = getLocalizedPlayableHeroSheetsForHero(hero, language);
    return preferPrimarySheet(hero, sheets) || undefined;
};

export const buildPlayableHeroSheetCollectionForHero = (hero: Pick<Hero, 'alias' | 'name'>): HeroPlayableSheetsByLanguage => ({
    es: getLocalizedPlayableHeroSheetsForHero(hero, 'es'),
    en: getLocalizedPlayableHeroSheetsForHero(hero, 'en')
});

import { I18nString } from '../types';

export interface HeroLoreEntry {
    origin: I18nString;
    bio: I18nString;
    currentStory: I18nString;
}

const entry = (
    originEs: string,
    originEn: string,
    bioEs: string,
    bioEn: string,
    currentEs: string,
    currentEn: string
): HeroLoreEntry => ({
    origin: { es: originEs, en: originEn },
    bio: { es: bioEs, en: bioEn },
    currentStory: { es: currentEs, en: currentEn }
});

/**
 * Extended bilingual dossier database covering the remaining 51 Marvel Zombies characters
 * (Stretch Goals, X-Men Resistance, Sinister Six, Fantastic Four, Sentinel Strike,
 * Guardians of the Galaxy, Artist's Special Edition, and Campaign Bosses).
 */
export const HERO_LORE_EXTENDED: Record<string, HeroLoreEntry> = {
    baronzemo: entry(
        'Helmut Zemo, decimotercer barón de la estirpe aristocrática Zemo, heredó el odio implacable de su padre hacia el Capitán América y los Vengadores. Estratega brillante y antiguo líder de los Amos del Mal y los Thunderbolts, Zemo opera bajo una fría disciplina militar. En Contagio Cero, su pragmatismo despiadado lo convierte en un aliado tan útil como peligroso.',
        'Helmut Zemo, thirteenth Baron of the aristocratic Zemo lineage, inherited his father\'s relentless hatred for Captain America and the Avengers. A brilliant strategist and former leader of the Masters of Evil and Thunderbolts, Zemo operates with cold military discipline.',
        'Intelecto táctico de primer nivel, maestro espadachín y combatiente cuerpo a cuerpo entrenado desde la infancia. Su fisiología está ralentizada por el Compuesto X y porta una máscara de tela tratada químicamente junto a un arsenal táctico de armas blancas y dispositivos de mando.',
        'Top-tier tactical intellect, master swordsman, and lifelong hand-to-hand combatant. His aging is slowed by Compound X, and he carries a chemically treated mask alongside a tactical blade and command arsenal.',
        'EVALUACIÓN DE CAMPO: Multiplicador de fuerza y coordinador de escuadrón. Ataca con Ráfaga de Espadas (Alcance 0, 3 dados, 4+). Sus habilidades Mente Maestra, Comando y Táctico regalan Rasgos Heroicos y Acciones gratuitas a los aliados cercanos. Como amenaza, activa a todas las Tropas en su Zona. Resistencia: 3.',
        'FIELD DOSSIER: Force multiplier and squad coordinator. Attacks with Sword Flurry (Range 0, 3 dice, 4+). Genius Mastermind, Command, and Tactician feed Heroic Traits and free Actions to nearby allies. As a threat, he activates all Troopers in his Zone. Toughness: 3.'
    ),
    beast: entry(
        'Henry "Hank" McCoy nació con extremidades sobredimensionadas y un intelecto superdotado, siendo uno de los cinco X-Men originales reclutados por Charles Xavier. Un experimento genético para controlar su mutación lo cubrió de pelaje azul, acentuando su dualidad entre científico refinado y fiera ágil. Antes de caer bajo el credo de Magneto como el Apóstol del Umbral (MHM3), colaboró con Reed en la teoría del Suero Omega.',
        'Henry "Hank" McCoy was born with oversized limbs and a gifted intellect, becoming one of the original five X-Men recruited by Charles Xavier. A genetic experiment left him covered in blue fur, sharpening the contrast between refined scientist and agile powerhouse. Before falling under Magneto\'s creed as the Apostle of the Threshold (MHM3), he worked with Reed on Omega Serum theory.',
        'Fuerza, agilidad, equilibrio y reflejos sobrehumanos capaces de realizar acrobacias imposibles en techos y muros. Posee garras afiladas, sentidos agudizados y una mente brillante en bioquímica, genética mutante e ingeniería táctica.',
        'Superhuman strength, agility, balance, and reflexes enabling impossible acrobatics across walls and ceilings. Possesses sharp claws, heightened senses, and a world-class mind in biochemistry, mutant genetics, and tactical engineering.',
        'EVALUACIÓN DE CAMPO: Explorador acrobático con gran explosividad cuerpo a cuerpo. Sus Garras (Alcance 0, 2 dados, 3+) encadenan dados adicionales en cada 6 con Frenesí de Garras y domina el posicionamiento gracias a Agilidad Suprema. Como enemigo penaliza ataques a Alcance 0 y se reposiciona si sobrevive. Resistencia: 3.',
        'FIELD DOSSIER: Acrobatic skirmisher with explosive melee bursts. His Claw Swipe (Range 0, 2 dice, 3+) chains extra dice on 6s via Claw Frenzy while Supreme Agility dominates positioning. As an enemy he penalizes Range 0 attacks and leaps away if not eliminated. Toughness: 3.'
    ),
    blackbolt: entry(
        'Blackagar Boltagon, rey silencioso de los Inhumanos de Attilan, fue expuesto a las Nieblas Terrígenas antes de nacer, obteniendo un poder destructivo que lo condenó al silencio perpetuo. Cada palabra suya puede arrasar ciudades enteras, por lo que gobierna mediante una disciplina férrea y el consejo telepático de la Familia Real.',
        'Blackagar Boltagon, silent king of the Inhumans of Attilan, was exposed to Terrigen Mists before birth, gaining destructive power that condemned him to perpetual silence. Even a whisper can level cities, forcing him to rule with iron discipline.',
        'Su centro del habla genera energía cuasi-sónica alimentada por electrones ambientales; un susurro desata ondas de choque devastadoras. Canaliza esa misma energía a través de la antena de su frente para volar, potenciar su fuerza física y disparar rayos de partículas.',
        'His speech center generates quasi-sonic energy fueled by ambient electrons; a whisper unleashes devastating shockwaves. Through his brow fork he channels that energy for flight, enhanced strength, and focused particle blasts.',
        'EVALUACIÓN DE CAMPO: Artillería de control masivo capaz de limpiar manzanas enteras. Su Disparo de Partículas (Alcance 0-1, 2 dados, 3+) elimina Caminantes o Corredores gratis, y Grito Sónico (4 Poder) borra hordas completas a Alcance 1. Como enemigo anula habilidades avanzadas de los Zombis a Alcance 2. Resistencia: 4.',
        'FIELD DOSSIER: Heavy crowd-clearing artillery. Particle Shot (Range 0-1, 2 dice, 3+) auto-eliminates Walkers or Runners, while Sonic Scream (4 Power) wipes entire hordes at Range 1. As an enemy he strips advanced skills from Zombies within Range 2. Toughness: 4.'
    ),
    blackcat: entry(
        'Felicia Hardy siguió los pasos de su padre como ladrona de guante blanco tras un trauma juvenil que la empujó a entrenar hasta la perfección física. Oscilando entre rival, aliada y interés romántico de Spider-Man, sobrevivió al estallido de la plaga robando suministros en los tejados de Manhattan.',
        'Felicia Hardy followed her father\'s footsteps as a cat burglar after a formative trauma drove her to train to physical perfection. Shifting between rival, ally, and love interest of Spider-Man, she survived the outbreak looting rooftops across Manhattan.',
        'Manipulación subconsciente de campos de probabilidad que provoca "mala suerte" catastrófica a quienes la atacan. Maestra acróbata, experta en artes marciales, sigilo urbano, ganzúas electrónicas y equipada con garras retráctiles y gancho de agarre.',
        'Subconscious probability field manipulation inflicting catastrophic "bad luck" on attackers. Master acrobat, martial artist, stealth expert, and lockpick equipped with retractable claws and grappling hook.',
        'EVALUACIÓN DE CAMPO: Escaramuzadora evasiva e interruptora de Fase de Enemigos. Combate con Artes Marciales (Alcance 0, 3 dados, 4+) repitiendo fallos, interrumpe activaciones enemigas a Alcance 2 con Mala Suerte y cruza zonas bloqueadas con Gancho de Agarre. Resistencia: 3.',
        'FIELD DOSSIER: Evasive skirmisher and Enemy Phase disruptor. Strikes with Martial Arts (Range 0, 3 dice, 4+) with rerolls, disrupts enemy activations at Range 2 via Bad Luck, and clears blocked zones with Grappling Hook. Toughness: 3.'
    ),
    blackknight: entry(
        'Dane Whitman heredó el castillo Garrett y la ancestral Espada de Ébano forjada por Merlín a partir de un meteorito, asumiendo el manto del Caballero Negro para redimir el legado criminal de su tío. Veterano de los Vengadores, carga diariamente con la maldición de sangre que exige combate constante a su portador.',
        'Dane Whitman inherited Garrett Castle and the ancient Ebony Blade forged by Merlin from a meteorite, taking up the Black Knight mantle to redeem his uncle\'s criminal legacy. A veteran Avenger, he bears the sword\'s relentless blood curse.',
        'Científico experto en física y genética además de espadachín de nivel olímpico. La Espada de Ébano atraviesa casi cualquier blindaje físico o barrera mística, absorbe energía y protege parcialmente al portador a cambio de alimentar una sed de batalla constante.',
        'Accomplished physicist and geneticist as well as an elite swordsman. The Ebony Blade cleaves through nearly any armor or mystic barrier, absorbs energy, and sustains its wielder at the cost of a relentless bloodlust.',
        'EVALUACIÓN DE CAMPO: Dualista implacable contra objetivos blindados. La Hoja de Ébano (Alcance 0, 2 dados, 3+) reduce la Resistencia enemiga en -1 y repite fallos, mientras Maldición de Sangre le cura al abatir Héroes Zombis si mantiene la presión ofensiva. Resistencia: 3.',
        'FIELD DOSSIER: Relentless duelist against armored targets. Ebony Blade (Range 0, 2 dice, 3+) lowers enemy Toughness by -1 with rerolls, while Blood Curse heals him upon eliminating Zombie Heroes if he keeps attacking. Toughness: 3.'
    ),
    blade: entry(
        'Eric Brooks nació en Londres mientras el vampiro Deacon Frost atacaba a su madre, convirtiéndolo en un dhampiro inmune al sol y a la mordedura vampírica. Tras décadas cazando criaturas nocturnas por todo el globo, el apocalipsis zombi es simplemente una nueva plaga de muertos vivientes que exterminar.',
        'Eric Brooks was born in London as the vampire Deacon Frost attacked his mother, making him a dhampir immune to sunlight and vampire bites. After decades hunting the undead worldwide, the zombie outbreak is simply another plague to purge.',
        'Fuerza, velocidad, agilidad, sentidos y factor de curación sobrehumanos propios de un Caminante del Día. Maestro absoluto en katana, armas blancas, combate táctico y caza de depredadores sobrenaturales.',
        'Superhuman strength, speed, agility, senses, and healing factor of a Daywalker. Absolute master of the katana, bladed weapons, tactical combat, and hunting supernatural predators.',
        'EVALUACIÓN DE CAMPO: Cazador de Héroes Zombis de altísima autonomía. Su Katana (Alcance 0, 2 dados, 3+) roba Rasgos Heroicos al eliminar Brutos o Jefes (Convicción), reacciona gratis a apariciones con Caminante del Día y regenera toda su Salud en cada Fase Final. Resistencia: 3.',
        'FIELD DOSSIER: Highly autonomous Zombie Hero hunter. His Katana (Range 0, 2 dice, 3+) draws Heroic Traits on Brute/Boss kills (Conviction), reacts free to spawns via Daywalker, and restores full Health every End Phase. Toughness: 3.'
    ),
    bullseye: entry(
        'Lester —su nombre real sigue envuelto en expedientes clasificados— es un sociópata asesino a sueldo con una precisión antinatural que sirvió durante años como sicario estrella de Wilson Fisk. En el Imperio de la Carne de Contagio Cero, su puntería letal convierte cualquier objeto cotidiano en un proyectil mortal.',
        'Lester—his true identity buried in redacted files—is a sociopathic contract killer with uncanny accuracy who served for years as Wilson Fisk\'s premier assassin. In the Empire of Meat, his lethality turns any everyday object into a deadly projectile.',
        'Puntería prácticamente infalible capaz de calcular trayectorias, rebotes y puntos vitales al instante con cuchillos, cartas o escombros. Esqueleto reforzado en puntos clave con adamantium y gran destreza en combate cercano.',
        'Virtually infallible marksmanship able to calculate trajectories, ricochets, and vital spots instantly with knives, cards, or debris. Key bones laced with adamantium and formidable close-combat skill.',
        'EVALUACIÓN DE CAMPO: Francotirador táctico que ignora Prioridad de Objetivos. Sus Cuchillos Arrojadizos (Alcance 0-1, 2 dados, 3+) ganan alcance sin Línea de Visión directa y reducen Resistencia enemiga con Tirador Mortal. Como amenaza ataca con alcance ilimitado en Línea de Visión. Resistencia: 3.',
        'FIELD DOSSIER: Tactical sniper who ignores Target Priority. Throwing Knives (Range 0-1, 2 dice, 3+) gain extended corner-bending range and -1 Toughness with Deadly Marksman. As an enemy he strikes at unlimited Range in Line of Sight. Toughness: 3.'
    ),
    captainmarvel: entry(
        'Carol Danvers pasó de piloto de combate de élite y jefa de seguridad espacial a una de las defensoras más poderosas del universo cuando el Psyche-Magnitron Kree fusionó su ADN con el de Mar-Vell. Caída durante el brote inicial de los Vengadores, su poder cósmico la convierte en una de las amenazas más temidas si no es purificada.',
        'Carol Danvers rose from elite combat pilot and space security chief to one of the universe\'s mightiest defenders when a Kree Psyche-Magnitron fused her DNA with Mar-Vell\'s. Fallen during the initial Avengers outbreak, her cosmic might makes her a premier threat until cured.',
        'Fuerza física colosal, vuelo hipersónico incluso en el vacío espacial, resistencia extrema y capacidad de absorber y proyectar enormes cantidades de energía fotónica, alcanzando su estado Binario devastador.',
        'Colossal strength, hypersonic flight even in deep space, extreme durability, and the power to absorb and project vast photonic energy bursts, peaking in her devastating Binary state.',
        'EVALUACIÓN DE CAMPO: Vanguardia cósmica de choque y limpieza masiva. Sus Golpes Poderosos (Alcance 0, 2 dados, 3+) reducen Resistencia con Enfoque Energético, asaltan a 2 Zonas con Especial de Danvers y rematan grupos con Explosión Binaria. Resistencia: 4.',
        'FIELD DOSSIER: Cosmic shock vanguard and crowd clearer. Mighty Punches (Range 0, 2 dice, 3+) cut Toughness with Energy Focus, dive 2 Zones via Danvers\' Special, and detonate hordes with Binary Explosion. Toughness: 4.'
    ),
    carnage: entry(
        'Cletus Kasady, asesino en serie internado en Ryker\'s Island junto a Eddie Brock, se vinculó con el vástago carmesí del simbionte Venom durante una fuga. Más rápido, fuerte e inestable que su progenitor, Carnage abraza el apocalipsis zombi como un festín de caos absoluto.',
        'Cletus Kasady, a serial killer sharing a cell with Eddie Brock on Ryker\'s Island, bonded with Venom\'s crimson offspring during a prison break. Faster, stronger, and far more unhinged than his progenitor, Carnage treats the zombie apocalypse as pure mayhem.',
        'Simbionte fusionado directamente con su torrente sanguíneo que le otorga fuerza superior a la de Spider-Man y Venom juntos, regeneración acelerada, sentido de peligro y la capacidad de moldear hachas, lanzas y zarcillos letales desde cualquier parte del cuerpo.',
        'A symbiote fused directly into his bloodstream granting strength surpassing Spider-Man and Venom combined, rapid healing, danger sense, and shapeshifted axes, spears, and deadly tendrils.',
        'EVALUACIÓN DE CAMPO: Berserker descontrolado de daño explosivo. Sus Zarcillos (Alcance 0, 3 dados, 4+) multiplican ataques al matar enemigos y generan dados extra a costa de asumir riesgo constante en primera línea. Resistencia: 3.',
        'FIELD DOSSIER: Unhinged berserker built for chain kills. His Tendrils (Range 0, 3 dice, 4+) chain bonus attacks on eliminations and spike dice volume at close quarters. Toughness: 3.'
    ),
    crossbones: entry(
        'Brock Rumlow surgió de las bandas callejeras de Nueva York hasta convertirse en el mercenario de confianza y jefe de operaciones tácticas de Cráneo Rojo e Hydra. Sin superpoderes, compensa con brutalidad calculada, entrenamiento paramilitar extremo y lealtad fanática a la supervivencia del más fuerte.',
        'Brock Rumlow rose from New York street gangs to become Red Skull and Hydra\'s most ruthless field commander and enforcer. Lacking superpowers, he compensates with calculated brutality, elite paramilitary training, and survivalist fanaticism.',
        'Condición física al límite humano, experto en combate cuerpo a cuerpo, demoliciones, armamento pesado militar y guanteletes con cuchillas retráctiles de combate cercano.',
        'Peak human conditioning, expert in close-quarters combat, demolitions, heavy military weaponry, and gauntlets fitted with retractable combat blades.',
        'EVALUACIÓN DE CAMPO: Soldado de asalto y fuego de supresión. Sus Armas Pesadas (Alcance 0-1, 3 dados, 4+) mantienen presión constante sobre hordas de Caminantes y Brutos con fuego sostenido y ventaja en enfrentamientos directos. Resistencia: 4.',
        'FIELD DOSSIER: Assault trooper and suppressive fire specialist. His Heavy Weapons (Range 0-1, 3 dice, 4+) sustain heavy pressure against Walkers and Brutes in direct firefights. Toughness: 4.'
    ),
    cyclops: entry(
        'Scott Summers fue el primer estudiante reclutado por Charles Xavier y el comandante de campo histórico de los X-Men. Disciplinado hasta la obsesión, carga con la responsabilidad de proteger a su especie incluso cuando el liderazgo le cuesta todo. En Contagio Cero, su caída al bando del Culto de Magneto sería una tragedia táctica.',
        'Scott Summers was Charles Xavier\'s first student and the longtime field commander of the X-Men. Disciplined to a fault, he shoulders the burden of protecting mutantkind even at devastating personal cost.',
        'Sus ojos actúan como portales interdimensionales que emiten rayos ópticos de pura fuerza cinética concusiva, controlados mediante su visor de cuarzo rubí. Posee un sentido espacial innato para rebotes geométricos y es uno de los mejores estrategas de campo de Marvel.',
        'His eyes act as interdimensional apertures emitting beams of pure concussive force, regulated by his ruby-quartz visor. He has an innate geometric sense for ricochets and ranks among Marvel\'s finest field tacticians.',
        'EVALUACIÓN DE CAMPO: Líder táctico y artillero de precisión a distancia. Su Rayo Óptico (Alcance 0-1, 2 dados, 3+) barre filas enteras en Línea de Visión y sus habilidades de liderazgo coordinan acciones gratuitas del escuadrón. Resistencia: 3.',
        'FIELD DOSSIER: Tactical leader and precision ranged striker. Optic Blast (Range 0-1, 2 dice, 3+) sweeps lines of sight while his leadership skills coordinate free squad actions. Toughness: 3.'
    ),
    daredevil: entry(
        'Matt Murdock perdió la vista de niño al salvar a un anciano de un camión cargado de residuos radiactivos, accidente que agudizó el resto de sus sentidos a niveles sobrehumanos. Abogado en Hell\'s Kitchen de día y vigilante de noche, es el enemigo histórico del imperio criminal de Wilson Fisk.',
        'Matt Murdock lost his sight as a boy saving an elderly man from a truck carrying radioactive waste, an accident that heightened his remaining senses to superhuman levels. Lawyer in Hell\'s Kitchen by day and vigilante by night, he is Wilson Fisk\'s lifelong nemesis.',
        'Sentido de radar de 360 grados que cartografía su entorno al instante, oído capaz de detectar latidos cardíacos y mentiras, equilibrio acrobático supremo, maestría en artes marciales y su icónico bastón multifunción con cable extensible.',
        '360-degree radar sense mapping his surroundings instantly, hearing acute enough to read heartbeats, supreme acrobatic balance, martial arts mastery, and his signature multi-function billy club.',
        'EVALUACIÓN DE CAMPO: Combatiente cercano ultra-ágil que domina espacios cerrados. Su Bastón (Alcance 0, 2 dados, 3+) y Sentido de Radar le permiten esquivar heridas, atravesar zonas congestionadas y neutralizar amenazas prioritarias en el Imperio de la Carne. Resistencia: 3.',
        'FIELD DOSSIER: Ultra-agile close-quarters fighter built for tight interiors. His Billy Club (Range 0, 2 dice, 3+) and Radar Sense let him evade wounds, slip past swarms, and neutralize priority threats in Fisk\'s territory. Toughness: 3.'
    ),
    daredevilartist: entry(
        'Versión Edición Especial de Artista de Matt Murdock, el Hombre sin Miedo de Hell\'s Kitchen. Endurecido por años de guerra urbana contra La Mano y Kingpin, esta variante representa a un Daredevil más agresivo, quirúrgico y acostumbrado a luchar en completa oscuridad contra oleadas imposibles.',
        'Artist\'s Special Edition variant of Matt Murdock, the Man Without Fear of Hell\'s Kitchen. Hardened by years of urban warfare against The Hand and Kingpin, this incarnation embodies a sharper, more relentless Daredevil.',
        'Combina el sentido de radar supersensorial y la acrobacia callejera clásica con un enfoque de combate táctico enfocado en la intercepción rápida y el castigo encadenado con su bastón billy club.',
        'Combines supersensory radar and street acrobatics with a surgical combat stance focused on rapid interception and chained billy-club strikes.',
        'EVALUACIÓN DE CAMPO: Variante de artista centrada en movilidad agresiva y contraataque en interiores. Consulta la ficha oficial de Edición Especial para sus habilidades específicas de nivel Azul, Naranja y Rojo. Resistencia: 3.',
        'FIELD DOSSIER: Artist Edition variant focused on aggressive indoor mobility and counter-striking. Refer to the official Artist Edition sheet for its specialized Blue, Orange, and Red skills. Toughness: 3.'
    ),
    daredevilelektra: entry(
        'Cuando Matt Murdock fue encarcelado, Elektra Natchios asumió el manto del Diablo de Hell\'s Kitchen para demostrar que podía proteger el barrio sin recurrir a la ejecución indiscriminada. En medio de la plaga de Contagio Cero, une su entrenamiento letal de La Mano con el código protector de Daredevil.',
        'When Matt Murdock was imprisoned, Elektra Natchios took up the mantle of the Devil of Hell\'s Kitchen to prove she could defend the neighborhood without indiscriminate killing. In Contagio Cero, she merges Hand lethality with Daredevil\'s protective code.',
        'Maestra asesina entrenada por Stick y La Mano, agilidad acrobática de élite, resistencia mental avanzada y dominio total de sus sais gemelos adaptados al combate defensivo y de ruptura.',
        'Master assassin trained by Stick and The Hand, elite acrobatics, advanced mental discipline, and complete mastery of her twin sais adapted for defensive and breakthrough combat.',
        'EVALUACIÓN DE CAMPO: Dualista veloz de inserción y control de multitudes cercanas. Combina el estilo letal de sus sais con desplazamiento evasivo para entrar, limpiar objetivos clave y replegarse antes de la Fase de Enemigos. Resistencia: 3.',
        'FIELD DOSSIER: Swift insertion duelist and close-quarters crowd controller. Pairs lethal twin-sai strikes with evasive repositioning to eliminate key targets before the Enemy Phase. Toughness: 3.'
    ),
    darkphoenix: entry(
        'Jean Grey, telépata de nivel Omega y miembro fundadora de los X-Men, se fusionó con la entidad cósmica conocida como la Fuerza Fénix para salvar a sus compañeros durante una tormenta solar. Cuando la corrupción o el Hambre rompen su autocontrol, surge Fénix Oscura: una fuerza capaz de consumir estrellas enteras.',
        'Jean Grey, Omega-level telepath and founding X-Men member, bonded with the cosmic Phoenix Force to save her teammates from a solar storm. When corruption or the Hunger shatters her restraint, Dark Phoenix emerges—a force capable of consuming stars.',
        'Telepatía y telequinesis a escala cósmica, manipulación subatómica de la materia, vuelo interestelar, resurrección ígnea y explosiones de fuego cósmico capaces de incinerar hordas completas al instante.',
        'Cosmic-scale telepathy and telekinesis, subatomic matter manipulation, interstellar flight, fiery resurrection, and cosmic flame detonations capable of incinerating entire hordes instantaneously.',
        'EVALUACIÓN DE CAMPO: Cañón de destrucción masiva de nivel Omega. Sus Llamas Cósmicas (Alcance 0-1, 3 dados, 4+) arrasan zonas saturadas y renace de sus cenizas si cae en el momento crítico. Como enemigo es una de las apariciones más letales del mazo. Resistencia: 4.',
        'FIELD DOSSIER: Omega-level mass-destruction powerhouse. Cosmic Flames (Range 0-1, 3 dice, 4+) vaporize crowded zones and allow fiery resilience under pressure. As an enemy she ranks among the deadliest spawns in the deck. Toughness: 4.'
    ),
    deadpool: entry(
        'Wade Wilson, exmercenario canadiense afectado por un cáncer terminal, se sometió al programa experimental Arma X, obteniendo un factor curativo derivado del de Wolverine a costa de su cordura y su piel. Caótico e impredecible, incluso en medio del fin del mundo rompe la tensión con humor macabro y lluvia de balas.',
        'Wade Wilson, a former Canadian mercenary diagnosed with terminal cancer, entered the experimental Weapon X program, gaining a healing factor derived from Wolverine\'s at the cost of his sanity and skin. Chaotic and unpredictable, he meets the apocalypse with gallows humor and relentless gunfire.',
        'Factor de curación hiperactivo prácticamente imposible de anular, inmunidad a toxinas y telepatía por su mente fracturada, maestría experta en katanas, pistolas y explosivos, además de reflejos de combate de primer orden.',
        'Hyperactive healing factor nearly impossible to overcome, resistance to toxins and telepathy due to his fractured mind, mastery of katanas, firearms, and explosives, plus elite combat reflexes.',
        'EVALUACIÓN DE CAMPO: Combatiente híbrido impredecible de altísima supervivencia. Su arsenal (Alcance 0-1, 3 dados, 4+) combina daño constante con regeneración y mecánicas caóticas que castigan a los enemigos que intentan frenarlo. Resistencia: 3.',
        'FIELD DOSSIER: Unpredictable hybrid fighter with top-tier survivability. His arsenal (Range 0-1, 3 dice, 4+) pairs sustained damage with regeneration and chaotic counter-play. Toughness: 3.'
    ),
    doctordoom: entry(
        'Victor Von Doom, monarca absoluto de Latveria y rival eterno de Reed Richards, domina con igual genialidad la ciencia más avanzada y las artes arcanas más prohibidas. En Contagio Cero, Doom ha convertido el sudeste norteamericano en Doomsberg (Nueva Latveria) y ha encadenado al Doctor Strange en un ritual arcano para escalar hacia un poder digno de Battleworld.',
        'Victor Von Doom, absolute monarch of Latveria and eternal rival of Reed Richards, commands both supreme science and forbidden sorcery with equal mastery. In Contagio Cero, Doom has forged Doomsberg (New Latveria) across the American Southeast, chaining Doctor Strange in an arcane ritual aiming for Battleworld-tier supremacy.',
        'Intelecto científico de nivel genio rivalizando con Reed Richards, hechicería avanzada capaz de conjurar demonios y portales dimensionales, y su armadura de titanio encantada con campos de fuerza, rayos repulsores y legiones de Doombots.',
        'Genius intellect rivaling Reed Richards, high sorcery capable of summoning demons and dimensional rifts, and enchanted titanium armor armed with force fields, energy blasts, and legions of Doombots.',
        'EVALUACIÓN DE CAMPO: Jefe Supremo del arco Doomsberg (MHD1–MHD4). Su Furia Arcana y tecnología latveriana controlan el campo de batalla a distancia, protegiéndose tras campos de fuerza y manipulando el ritmo de la partida. Bloqueado en reclutamiento inicial por protocolo narrativo. Resistencia: 5.',
        'FIELD DOSSIER: Supreme Boss of the Doomsberg arc (MHD1–MHD4). His arcane fury and Latverian tech dominate ranged engagements behind force fields while warping match tempo. Story-locked at campaign start. Toughness: 5.'
    ),
    doctoroctopus: entry(
        'El doctor Otto Octavius era un brillante físico nuclear cuya vida se quebró cuando una explosión de laboratorio fusionó permanentemente su sistema nervioso con un arnés de cuatro tentáculos mecánicos de titanio. Fundador de los Seis Siniestros, combina arrogancia intelectual con un control letal del espacio cercano.',
        'Doctor Otto Octavius was a brilliant nuclear physicist whose life shattered when a lab explosion permanently fused his nervous system to a harness of four titanium mechanical arms. Founder of the Sinister Six, he combines intellectual arrogance with lethal close-range control.',
        'Cuatro brazos telescópicos de titanio-acero controlados telepáticamente, capaces de levantar toneladas, escalar edificios, bloquear ataques simultáneos y operar instrumentos científicos con precisión milimétrica.',
        'Four telepathically controlled titanium-steel telescoping tentacles capable of lifting tons, scaling structures, blocking simultaneous attacks, and performing pinpoint scientific manipulation.',
        'EVALUACIÓN DE CAMPO: Controlador de área y experto táctico de corto alcance. Sus Tentáculos (Alcance 0, 3 dados, 4+) permiten atacar múltiples direcciones, interactuar con objetivos sin perder ritmo y aprovechar el entorno urbano. Resistencia: 3.',
        'FIELD DOSSIER: Area controller and close-range tactician. His Tentacles (Range 0, 3 dice, 4+) strike from multiple angles, manipulate objectives efficiently, and punish crowded streets. Toughness: 3.'
    ),
    electro: entry(
        'Max Dillon era un técnico de líneas eléctricas alcanzado por un rayo mientras manipulaba cables de alta tensión, lo que transformó su cuerpo en un condensador viviente de electricidad pura. En el Imperio de la Carne de Kingpin, Fisk lo capturó y encadenó como batería humana involuntaria en la central eléctrica de Manhattan (MH3).',
        'Max Dillon was a power-line worker struck by lightning while repairing high-voltage cables, turning his body into a living capacitor of pure electricity. In Kingpin\'s Empire of Flesh, Fisk captured and chained him as an involuntary living battery inside the Manhattan power grid (MH3).',
        'Generación, absorción y proyección de millones de voltios de energía eléctrica; puede desplazarse a través de tendidos eléctricos, sobrecargar sistemas electrónicos y desatar arcos voltaicos en cadena.',
        'Generation, absorption, and projection of millions of volts of electricity; able to travel along power grids, overload electronics, and unleash chaining arc lightning.',
        'EVALUACIÓN DE CAMPO: Artillero eléctrico de daño en cadena (lugarteniente clave en MH3). Sus Descargas Eléctricas (Alcance 0-1, 3 dados, 4+) saltan entre enemigos agrupados y sobrecargan las zonas adyacentes cuando acumula Poder. Resistencia: 3.',
        'FIELD DOSSIER: Chain-lightning artillery specialist (key lieutenant in MH3). His Lightning Blasts (Range 0-1, 3 dice, 4+) arc across clustered enemies and overload adjacent zones when powered up. Toughness: 3.'
    ),
    elektra: entry(
        'Elektra Natchios, hija de un diplomático griego asesinado ante sus ojos, abandonó su vida académica para entrenarse con Stick y más tarde con la secta ninja de La Mano. Asesina legendaria y antigua aliada de Matt Murdock, se mueve como un espectro mortal entre las ruinas infestadas.',
        'Elektra Natchios, daughter of a Greek diplomat murdered before her eyes, abandoned academia to train under Stick and later the ninja cult known as The Hand. A legendary assassin and former ally of Matt Murdock, she moves like a deadly phantom through the ruins.',
        'Perfección marcial en ninjutsu, sigilo absoluto, velocidad y precisión letales con sus sais gemelos, además de técnicas psíquicas menores aprendidas en La Mano como el silencio mental y el control del dolor.',
        'Mastery of ninjutsu, near-invisible stealth, lethal speed and accuracy with her twin sais, plus minor Hand psychic techniques including mental shielding and pain control.',
        'EVALUACIÓN DE CAMPO: Asesina de alta prioridad diseñada para neutralizar objetivos concretos. Sus Sais (Alcance 0, 2 dados, 3+) eliminan Caminantes y Brutos con eficacia quirúrgica y aprovechan su movilidad para atacar y replegarse. Resistencia: 3.',
        'FIELD DOSSIER: Precision assassin built to eliminate high-priority targets. Her Sais (Range 0, 2 dice, 3+) cut down Walkers and Brutes surgically while leveraging mobility to strike and vanish. Toughness: 3.'
    ),
    emmafrost: entry(
        'Emma Frost, la Reina Blanca del Club Fuego Infernal convertida en codirectora y estratega implacable de los X-Men, combina aristocracia fría con una mente telepática de primer orden. En Contagio Cero, como "La Casa del Velo" (MHM2) bajo la órbita de Magneto, teje ilusiones psíquicas sobre Oregón para ocultar los refugios del Nuevo Edén.',
        'Emma Frost, White Queen of the Hellfire Club turned uncompromising X-Men strategist, combines icy elegance with top-tier telepathy. In Contagio Cero, as "The House of the Veil" (MHM2) under Magneto\'s banner, she weaves psychic illusions across Oregon to conceal New Eden\'s sanctuaries.',
        'Telépata de nivel Alfa capaz de leer mentes, proyectar ilusiones masivas, sedar objetivos y coordinar escuadrones mentalmente; además posee una mutación secundaria que transforma su cuerpo entero en diamante orgánico casi indestructible (anulando su telepatía mientras dura).',
        'Alpha-level telepath capable of mind reading, mass illusions, psychic sedation, and mental squad coordination; also possesses a secondary mutation transforming her body into nearly indestructible organic diamond.',
        'EVALUACIÓN DE CAMPO: Controladora psíquica y tanque situacional (apóstol clave en MHM2). Alterna el control mental a distancia sobre el mazo/enemigos con su Forma de Diamante para absorber impactos críticos sin caer. Resistencia: 4.',
        'FIELD DOSSIER: Psychic controller and situational tank (key apostle in MHM2). Alternates ranged mental control over enemies with Diamond Form to shrug off critical wounds. Toughness: 4.'
    ),
    ghostrider: entry(
        'Johnny Blaze vendió su alma al demonio Mephisto para salvar a su padre adoptivo de la muerte, quedando vinculado al Espíritu de la Venganza Zarathos. Cuando cae la noche o surge el mal absoluto, su carne arde en Fuego Infernal y cabalga en su motocicleta llameante para cobrar el precio de los pecados.',
        'Johnny Blaze sold his soul to Mephisto to save his foster father from death, binding himself to the Spirit of Vengeance, Zarathos. When evil rises, his flesh ignites in Hellfire and he rides his blazing motorcycle to exact vengeance.',
        'Cuerpo imbuido de Fuego Infernal que calcina tanto la carne como el alma, fuerza demoníaca, resistencia casi total a heridas convencionales, cadena mística extensible y la temible Mirada de Penitencia.',
        'Body wreathed in Hellfire that burns flesh and soul alike, demonic strength, near-total immunity to conventional harm, an enchanted chain, and the dreaded Penance Stare.',
        'EVALUACIÓN DE CAMPO: Exterminador implacable de fuego infernal y terror en masa. Su Cadena de Fuego (Alcance 0-1, 3 dados, 4+) castiga hordas enteras y sus habilidades sobrenaturales arrasan tanto Brutos como Héroes Zombis de alta Resistencia. Resistencia: 4.',
        'FIELD DOSSIER: Relentless Hellfire exterminator built to purge heavy threats. His Hellfire Chain (Range 0-1, 3 dice, 4+) scorches clustered swarms and punishes high-Toughness Brutes and Zombie Heroes. Toughness: 4.'
    ),
    giantman: entry(
        'El doctor Henry "Hank" Pym, bioquímico brillante, descubridor de las Partículas Pym y miembro fundador de los Vengadores, fue uno de los primeros genios en sucumbir al Hambre durante el estallido original. Transformado en un coloso necrótico de veinte metros, su mero paso reduce edificios enteros a escombros.',
        'Doctor Henry "Hank" Pym—brilliant biochemist, discoverer of Pym Particles, and founding Avenger—was among the first geniuses to succumb to the Hunger during the original outbreak. Transformed into a towering necrotic giant, his stride reduces buildings to rubble.',
        'Manipulación de Partículas Pym para crecer hasta alturas colosales multiplicando exponencialmente su masa, alcance y fuerza física, acompañado de un intelecto científico enciclopédico en robótica, bioquímica y entomología.',
        'Pym Particle manipulation allowing colossal size growth that exponentially multiplies his mass, reach, and strength, backed by an encyclopedic mind in robotics and biochemistry.',
        'EVALUACIÓN DE CAMPO: Coloso de choque con 5 de Salud y Resistencia 5. Su Pisotón Gigante (Alcance 0, 3 dados, 4+) alcanza por encima de obstáculos con Tamaño Colosal y multiplica dados por enemigo con Impacto Sísmico. Amenaza extrema en exteriores. Resistencia: 5.',
        'FIELD DOSSIER: Towering shock colossus with 5 Health and Toughness 5. Giant Stomp (Range 0, 3 dice, 4+) strikes over obstacles via Colossal Size and scales dice per enemy with Seismic Slam. Extreme outdoor threat. Toughness: 5.'
    ),
    greengoblin: entry(
        'Norman Osborn, industrial multimillonario y fundador de Oscorp, se inyectó el Suero Duende experimental buscando poder absoluto, lo que multiplicó su fuerza e intelecto a cambio de fracturar su cordura. En un mundo devastado por la plaga, su risa maníaca resuena sobre las calles entre llamas y bombas calabaza.',
        'Norman Osborn, billionaire industrialist and founder of Oscorp, injected the experimental Goblin Formula seeking ultimate power, amplifying his strength and intellect while shattering his sanity. Over a ruined world, his manic laughter echoes above burning streets.',
        'Fuerza, velocidad, reflejos y factor de curación mejorados por el Suero Duende. Vuela sobre el Deslizador Duende armado con bombas calabaza incendiarias, murciélagos afilados y guantes con descargas de energía.',
        'Strength, speed, reflexes, and healing enhanced by the Goblin Formula. Flies atop the Goblin Glider armed with incendiary pumpkin bombs, razor bats, and spark-blasting gloves.',
        'EVALUACIÓN DE CAMPO: Bombardero aéreo móvil especialista en golpes y retirada. Sus Bombas Calabaza (Alcance 0-1, 3 dados, 4+) limpian concentraciones de enemigos mientras su Deslizador le permite reposicionarse sin quedar atrapado. Resistencia: 4.',
        'FIELD DOSSIER: Mobile aerial bomber built for hit-and-run devastation. Pumpkin Bombs (Range 0-1, 3 dice, 4+) clear dense enemy clusters while the Goblin Glider keeps him out of traps. Toughness: 4.'
    ),
    iceman: entry(
        'Robert "Bobby" Drake, el benjamín de los X-Men originales de Xavier, escondió durante años bajo un humor despreocupado el hecho de ser uno de los mutantes de nivel Omega más poderosos del planeta. Cuando libera todo su potencial criocinético, puede congelar ciudades enteras o reconstruir su cuerpo a partir de la humedad ambiental.',
        'Robert "Bobby" Drake, the youngest of Xavier\'s original X-Men, spent years masking his status as one of Earth\'s most powerful Omega-level mutants behind quick humor. At full cryokinetic potential, he can flash-freeze entire cities or reform his body from ambient moisture.',
        'Termocinesis de nivel Omega que le permite descender temperaturas hasta el cero absoluto, recubrirse de hielo orgánico blindado, deslizarse sobre toboganes helados a gran velocidad y crear constructos sólidos de hielo.',
        'Omega-level thermokinesis capable of plunging temperatures toward absolute zero, sheathing himself in organic ice armor, riding high-speed ice slides, and sculpting solid ice constructs.',
        'EVALUACIÓN DE CAMPO: Controlador táctico a distancia de gran movilidad. Sus Proyectiles de Hielo (Alcance 0-1, 2 dados, 3+) ralentizan e inmovilizan oleadas enemigas mientras sus deslizadores helados cruzan zonas infestadas sin fricción. Resistencia: 3.',
        'FIELD DOSSIER: Highly mobile ranged crowd controller. His Ice Blasts (Range 0-1, 2 dice, 3+) slow and lock down advancing waves while ice slides carry him effortlessly across infested zones. Toughness: 3.'
    ),
    jessicajones: entry(
        'Jessica Jones adquirió sus poderes tras chocar el coche de su familia contra un convoy militar con químicos experimentales. Tras un pasado traumático como la heroína Jewel bajo el control del Hombre Púrpura, abrió la agencia de detectives Alias Investigations en Nueva York, combatiendo la corrupción callejera junto a Luke Cage.',
        'Jessica Jones gained her powers after her family car collided with a military convoy carrying experimental chemicals. After a traumatic past as the hero Jewel under Purple Man\'s control, she founded Alias Investigations in New York alongside Luke Cage.',
        'Fuerza física sobrehumana capaz de levantar automóviles, alta resistencia a impactos y traumas, capacidad de vuelo desgarbado pero eficaz, e instinto detectivesco afilado para desentrañar conspiraciones urbanas.',
        'Superhuman strength capable of lifting cars, high resistance to blunt trauma, rough-edged flight capability, and sharp detective instincts for unraveling urban conspiracies.',
        'EVALUACIÓN DE CAMPO: Investigadora de choque cuerpo a cuerpo y rescate rápido. Sus Golpes Directos (Alcance 0, 2 dados, 3+) abren paso a través de barricadas e interiores mientras su temple resiste el desgaste de las misiones largas. Resistencia: 3.',
        'FIELD DOSSIER: Close-quarters brawler and rapid-rescue investigator. Her direct strikes (Range 0, 2 dice, 3+) smash through indoor ambushes while her grit sustains long urban operations. Toughness: 3.'
    ),
    juggernaut: entry(
        'Cain Marko, hermanastro resentido de Charles Xavier, descubrió durante la guerra de Corea el Templo Perdido de Cyttorak y reclamó el Rubí Carmesí. Sin ser mutante, se convirtió en el avatar viviente de una deidad mística destructiva: una fuerza física que, una vez en movimiento, nada en la Tierra puede detener.',
        'Cain Marko, resentful stepbrother of Charles Xavier, discovered the Lost Temple of Cyttorak during the Korean War and claimed the Crimson Gem. Not a mutant, he became the living avatar of a destructive mystic deity—an unstoppable force once in motion.',
        'Fuerza física titánica, invulnerabilidad casi absoluta mediante un campo de fuerza místico de Cyttorak, resistencia total a ataques psíquicos gracias a su casco blindado e impulso cinético imparable.',
        'Titanic physical strength, near-absolute invulnerability powered by Cyttorak\'s mystic force field, psychic immunity via his armored helmet, and unstoppable kinetic momentum.',
        'EVALUACIÓN DE CAMPO: Ariete blindado de demolición total (Salud alta y Resistencia 5). Su Carga Imparable ignora enemigos al desplazarse, derriba obstáculos y pulveriza líneas enteras de defensa al entrar en la zona objetivo. Resistencia: 5.',
        'FIELD DOSSIER: Armored demolition juggernaut (high Health and Toughness 5). His Unstoppable Charge barrels through enemies, shatters lines, and crushes clustered targets on impact. Toughness: 5.'
    ),
    kingpin: entry(
        'Wilson Fisk se alzó desde la pobreza extrema de Nueva York hasta convertirse en el Rey del Crimen de toda la Costa Este mediante brutalidad física y genialidad organizativa. En Contagio Cero, Fisk no cayó en la locura salvaje: convirtió el noreste en el "Imperio de la Carne", un feudalismo de mataderos, extorsión y racionamiento bajo su puño de hierro.',
        'Wilson Fisk rose from extreme poverty in New York to become the Kingpin of Crime across the East Coast through physical brutality and organizational genius. In Contagio Cero, Fisk forged the Northeast into the "Empire of Meat," a ruthless feudal domain of slaughterhouses and rationing.',
        'A pesar de carecer de superpoderes, su masa corporal está compuesta casi por completo de músculo denso capaz de aplastar huesos y enfrentarse a superhumanos. Maestro del sumo y la lucha callejera, porta su bastón destructor láser y controla redes logísticas enteras.',
        'Despite lacking superpowers, his massive frame is almost pure dense muscle capable of crushing bones and trading blows with superhumans. A master of sumo and street fighting, he wields an obliterator cane and commands vast criminal networks.',
        'EVALUACIÓN DE CAMPO: Jefe Supremo del arco Imperio de la Carne (MH1–MHK2). Tanque colosal con bastón táctico y mando sobre esbirros; impone tributo de acción y castiga cualquier error posicional en su fortaleza. Bloqueado en reclutamiento inicial por protocolo narrativo. Resistencia: 5.',
        'FIELD DOSSIER: Supreme Boss of the Empire of Meat arc (MH1–MHK2). Colossal tank wielding his obliterator cane and commanding enforcers; punishes positional mistakes inside his stronghold. Story-locked at campaign start. Toughness: 5.'
    ),
    kittypryde: entry(
        'Katherine "Kitty" Pryde se unió a los X-Men con apenas trece años, convirtiéndose en el corazón empático del equipo y posteriormente en una guerrera ninja entrenada en Japón y capitana de campo. Su capacidad para atravesar paredes la hace insustituible en operaciones de rescate e infiltración.',
        'Katherine "Kitty" Pryde joined the X-Men at just thirteen, becoming the team\'s empathetic heart and later a Japan-trained ninja warrior and field captain. Her phasing power makes her irreplaceable in rescue and infiltration ops.',
        'Intangibilidad mutante que permite que sus moléculas atraviesen materia sólida, muros, puertas cerradas y ataques físicos, además de inutilizar sistemas electrónicos al pasar a través de ellos y extender su fase a aliados en contacto.',
        'Mutant intangibility letting her molecules pass through solid walls, locked doors, and physical attacks, disrupting electronics on contact and extending phasing to touched allies.',
        'EVALUACIÓN DE CAMPO: Infiltradora definitiva para objetivos tras muros cerrados. Su Fase Intocable ignora paredes, puertas y enemigos al moverse, rescatando Transeúntes o activando generadores donde ningún otro héroe podría llegar a tiempo. Resistencia: 3.',
        'FIELD DOSSIER: Ultimate infiltrator for objectives behind locked walls. Her Phasing ignores walls, doors, and enemies while moving, rescuing Bystanders or triggering generators faster than any other hero. Toughness: 3.'
    ),
    kraven: entry(
        'Sergei Kravinoff, aristócrata ruso exiliado tras la revolución, dedicó su vida a rastrear y someter con sus propias manos a las bestias más feroces del planeta hasta fijar su obsesión en Spider-Man. En Contagio Cero, como cazador estrella de Kingpin en MH1 (La Caza Mayor de Kraven), acecha el Metro sin descanso como depredador inmortal.',
        'Sergei Kravinoff, an exiled Russian aristocrat, spent his life hunting Earth\'s deadliest beasts bare-handed before fixating on Spider-Man. In Contagio Cero, serving as Kingpin\'s premier hunter in MH1 (Kraven\'s Last Hunt), he stalks the Subway tirelessly as an immortal predator.',
        'Pócimas herbales místicas de la jungla que potencian su fuerza, velocidad, sentidos animales y longevidad a niveles sobrehumanos. Maestro en trampas, redes de captura, lanzas de caza y combate cuerpo a cuerpo salvaje.',
        'Mystic jungle potions boosting his strength, speed, animal senses, and longevity to superhuman levels. Master of snares, hunting spears, tracking, and savage hand-to-hand combat.',
        'EVALUACIÓN DE CAMPO: Cazador implacable de persecución y derribo (antagonista icónico de MH1). Sus armas de caza y trampas priorizan a objetivos aislados o escoltas, presionando continuamente los corredores de evacuación. Resistencia: 4.',
        'FIELD DOSSIER: Relentless pursuit hunter (signature antagonist of MH1). His hunting spears and traps prioritize isolated targets or escorts, putting constant pressure on extraction corridors. Toughness: 4.'
    ),
    lizard: entry(
        'El doctor Curt Connors, cirujano militar que perdió el brazo derecho en combate, investigó la regeneración de reptiles para recuperar su extremidad y ayudar a otros amputados. El suero funcionó, pero despertó una personalidad reptiliana salvaje que busca erradicar la debilidad mamífera.',
        'Doctor Curt Connors, a military surgeon who lost his right arm in combat, studied reptilian regeneration to regrow his limb and help fellow amputees. The serum worked—at the cost of unleashing a savage reptilian persona.',
        'Fuerza física brutal, piel escamosa blindada, garras y colmillos venenosos, cola látigo de gran potencia, factor regenerativo capaz de recomponer miembros y agilidad depredadora en alcantarillas y entornos cerrados.',
        'Brutal strength, armored scaly hide, razor claws and fangs, a whip-strong tail, limb-regrowing healing factor, and predatory agility in sewers and tight corridors.',
        'EVALUACIÓN DE CAMPO: Depredador regenerativo de corto alcance. Sus Garras y Cola (Alcance 0, 3 dados, 4+) castigan a grupos en cuerpo a cuerpo mientras su regeneración reptiliana lo mantiene en pie turno tras turno. Resistencia: 4.',
        'FIELD DOSSIER: Regenerative close-range predator. His Claws and Tail (Range 0, 3 dice, 4+) shred melee clusters while reptilian regeneration keeps him standing round after round. Toughness: 4.'
    ),
    loki: entry(
        'Loki Laufeyson, hijo de los Gigantes de Hielo de Jotunheim criado por Odín como príncipe adoptivo de Asgard, es el eterno Dios del Engaño. Dividido entre la envidia hacia Thor y su propia ambición cósmica, sobrevive a cualquier catástrofe manipulando la realidad y enfrentando a sus enemigos entre sí.',
        'Loki Laufeyson, son of Jotunheim\'s Frost Giants raised by Odin as an adopted prince of Asgard, is the eternal God of Mischief. Torn between envy of Thor and cosmic ambition, he survives any catastrophe by bending reality and pitting foes against one another.',
        'Fisiología divina asgardiana/gigante de hielo con gran fuerza y resistencia, sumada a una hechicería magistral: ilusiones indistinguibles de la realidad, cambio de forma, teletransporte y manipulación de energía mística.',
        'Asgardian/Frost Giant physiology granting superhuman strength and durability, paired with master sorcery: seamless illusions, shapeshifting, teleportation, and mystic energy manipulation.',
        'EVALUACIÓN DE CAMPO: Tramposo táctico experto en desorientación y control del tablero. Sus Ilusiones y Cetro Místico (Alcance 0-1, 2 dados, 3+) desvían ataques enemigos, reposicionan piezas y explotan aperturas tácticas con precisión cruel. Resistencia: 3.',
        'FIELD DOSSIER: Tactical trickster specializing in misdirection and board control. His Illusions and Mystic Scepter (Range 0-1, 2 dice, 3+) redirect enemy attacks, reposition units, and exploit openings. Toughness: 3.'
    ),
    lukecage: entry(
        'Carl Lucas fue encarcelado injustamente en la prisión de Seagate, donde aceptó someterse a una variante experimental del suero del supersoldado que le otorgó piel impenetrable. Adoptando el nombre de Luke Cage (Power Man), se convirtió en el protector inquebrantable de Harlem y cofundador de Héroes de Alquiler.',
        'Carl Lucas was wrongfully imprisoned at Seagate Penitentiary, where an experimental super-soldier procedure granted him impenetrable skin. Adopting the name Luke Cage (Power Man), he became Harlem\'s unbreakable protector and co-founder of Heroes for Hire.',
        'Piel y tejidos densificados a prueba de balas, cuchillas, mordeduras convencionales y explosiones; fuerza física sobrehumana capaz de atravesar muros de hormigón y resistencia sobresaliente al cansancio.',
        'Densified skin and tissues impervious to bullets, blades, conventional bites, and blasts; superhuman strength able to smash concrete walls and extraordinary stamina.',
        'EVALUACIÓN DE CAMPO: Muralla viviente de primera línea (Salud 5). Sus Puñetazos Demoledores (Alcance 0, 2 dados, 3+) y su Piel Impenetrable le permiten aguantar oleadas completas de Caminantes y Brutos protegiendo a aliados frágiles. Resistencia: 5.',
        'FIELD DOSSIER: Living front-line bulwark (5 Health). His Heavy Punches (Range 0, 2 dice, 3+) and Unbreakable Skin let him tank full waves of Walkers and Brutes while shielding fragile teammates. Toughness: 5.'
    ),
    marshallbullseye: entry(
        'Encarnación de las Tierras Baldías del universo Old Man Logan: Lester convertido en el implacable Marshall Bullseye, brazo armado ejecutor de un país fracturado por supervillanos. Frío, metódico y letal a cualquier distancia, impone su propia ley a golpe de plomo y acero.',
        'Wastelands incarnation from the Old Man Logan universe: Lester reborn as the ruthless Marshall Bullseye, enforcing a brutal frontier order across a nation carved up by supervillains. Cold, methodical, and lethal at any range.',
        'Conserva la puntería sobrehumana absoluta de Bullseye adaptada a revólveres, rifles fronterizos y cuchillos de caza, con reflejos de pistolero capaces de abatir objetivos antes de que desenfunden.',
        'Retains Bullseye\'s absolute superhuman accuracy adapted to frontier revolvers, rifles, and hunting blades, with quick-draw reflexes that drop targets before they react.',
        'EVALUACIÓN DE CAMPO: Variante Edición Especial de Artista orientada al fuego selectivo implacable y ejecución de objetivos prioritarios desde distancia segura. Resistencia: 3.',
        'FIELD DOSSIER: Artist\'s Special Edition variant specializing in relentless precision gunfire and executing high-priority threats from safe distance. Toughness: 3.'
    ),
    milesmorales: entry(
        'Miles Morales, joven prodigio de Brooklyn, fue picado por una araña genéticamente modificada de Oscorp y heredó el manto de Spider-Man tras la caída de Peter Parker en su realidad original. Valiente e ingenioso, aporta sangre nueva y recursos únicos al Escuadrón Aesir en las horas más oscuras.',
        'Miles Morales, a gifted Brooklyn teenager bitten by an Oscorp-engineered spider, inherited the Spider-Man mantle after Peter Parker fell in his home reality. Brave and resourceful, he brings fresh energy and unique tricks to Squad Aesir.',
        'Además de fuerza arácnida, agilidad, adherencia y sentido arácnido, Miles posee camuflaje óptico casi perfecto y el "Venom Strike": una descarga bioeléctrica paralizante devastadora contra objetivos blindados.',
        'Alongside spider-strength, agility, wall-crawling, and spider-sense, Miles possesses near-total optical camouflage and the bioelectric "Venom Strike" capable of paralyzing armored foes.',
        'EVALUACIÓN DE CAMPO: Explorador sigiloso de rescate y golpe eléctrico. Su Camuflaje evita activaciones enemigas críticas mientras el Golpe Veneno (Alcance 0, 2 dados, 3+) tumba Brutos y Héroes Zombis sin quedarse atascado. Resistencia: 3.',
        'FIELD DOSSIER: Stealth scout built for rescues and bioelectric bursts. Camouflage avoids critical enemy activations while Venom Strike (Range 0, 2 dice, 3+) drops Brutes and Zombie Heroes cleanly. Toughness: 3.'
    ),
    moonknight: entry(
        'Marc Spector, exmarine y mercenario dado por muerto en el desierto de Egipto, fue resucitado ante la estatua del dios lunar Khonshu para convertirse en su Puño de la Venganza. Fragmentado entre múltiples identidades, patrulla la noche vestido de blanco para que sus enemigos lo vean venir.',
        'Marc Spector, a former Marine and mercenary left for dead in the Egyptian desert, was resurrected before the statue of the moon god Khonshu to serve as his Fist of Vengeance. Fractured across multiple identities, he wears white so his enemies see him coming.',
        'Combatiente despiadado de altísima tolerancia al dolor —a menudo prefiere encajar un golpe con tal de devolver uno mortal—, experto en armas arrojadizas (dardos crecientes), bastones de combate, armadura de carbonadium y bendiciones lunares.',
        'Relentless fighter with extreme pain tolerance—often trading blows to land lethal counters—armed with crescent darts, truncheons, carbonadium armor, and lunar blessings.',
        'EVALUACIÓN DE CAMPO: Guerrero nocturno de contraataque y presión constante. Sus Dardos Crecientes y combate cercano escalan bajo presión, castigando enemigos agresivos mientras mantiene ritmo con ataques gratuitos. Resistencia: 4.',
        'FIELD DOSSIER: Nocturnal brawler built for counter-attacks and relentless pressure. Crescent Darts and close combat scale under fire, punishing aggressive enemies with free follow-up strikes. Toughness: 4.'
    ),
    morbius: entry(
        'El doctor Michael Morbius, bioquímico ganador del Premio Nobel afectado por una rara enfermedad sanguínea, intentó curarse mediante un tratamiento experimental con murciélagos vampiro y electrochoque. El resultado lo transformó en un "vampiro viviente" atormentado por una sed de sangre que lucha por controlar.',
        'Doctor Michael Morbius, a Nobel Prize-winning biochemist afflicted by a rare blood disorder, attempted an experimental cure using vampire bat DNA and electroshock. The result turned him into a "living vampire" tormented by a bloodlust he struggles to restrain.',
        'Fuerza, velocidad y agilidad sobrehumanas, planeo mediante corrientes de aire, colmillos y garras capaces de drenar vitalidad, sentidos nocturnos hipersensibles y una mente científica prodigiosa en hematología.',
        'Superhuman strength, speed, and agility, gliding on air currents, fangs and claws capable of draining vitality, hypersensitive night senses, and a brilliant scientific mind in hematology.',
        'EVALUACIÓN DE CAMPO: Acechador móvil con autosustento en combate. Sus Garras Vampíricas (Alcance 0, 2 dados, 3+) le permiten recuperar Salud al eliminar objetivos mientras entra y sale rápidamente de las zonas calientes. Resistencia: 3.',
        'FIELD DOSSIER: Mobile stalker with in-combat sustain. His Vampiric Claws (Range 0, 2 dice, 3+) restore Health on takedowns while letting him dart in and out of hot zones. Toughness: 3.'
    ),
    multipleman: entry(
        'Jamie Madrox, mutante capaz de duplicarse con cada impacto cinético, pasó de investigador privado de Factor-X a sujeto de pruebas involuntario en el laboratorio de la Tríada, donde sus duplicados confirmaron la replicación exponencial del Pulso Nulificador antes del Día Cero.',
        'Jamie Madrox, a mutant able to duplicate upon every kinetic impact, went from X-Factor private investigator to an involuntary test subject inside the Triad\'s laboratory, where his duplicates proved the exponential replication of the Nullifier Pulse before Day Zero.',
        'Duplicación cinética instantánea capaz de crear decenas de clones autónomos con recuerdos y habilidades compartidas que reabsorbe al contacto, abrumando defensas por pura superioridad numérica.',
        'Instant kinetic duplication creating dozens of autonomous clones with shared skills and memories that reabsorb on contact, overwhelming defenses through sheer numbers.',
        'EVALUACIÓN DE CAMPO: Amenaza multiplicadora de enjambre. Su Asalto en Enjambre (Alcance 0, 3 dados, 4+) genera dados explosivos en cada 6 y como enemigo genera Caminantes adicionales si no cae de un solo golpe. Resistencia: 3.',
        'FIELD DOSSIER: Swarm-multiplying close-combat threat. Swarm Assault (Range 0, 3 dice, 4+) explodes with bonus dice on 6s, and as an enemy he spawns extra Walkers whenever left standing after an attack. Toughness: 3.'
    ),
    mysterio: entry(
        'Quentin Beck, genio de los efectos especiales y especialista cinematográfico frustrado por no recibir reconocimiento en Hollywood, aplicó su talento a la criminalidad bajo el manto de Mysterio. Maestro del engaño sensorial, convierte cualquier calle en un laberinto de gas alucinógeno y hologramas.',
        'Quentin Beck, a special effects wizard and stuntman bitter over Hollywood obscurity, turned his craft to crime as Mysterio. A master of sensory deception, he transforms any street into a labyrinth of hallucinogenic mist and holograms.',
        'Traje presurizado con casco unidireccional lleno de proyectores holográficos, láseres, emisores de sonar y gases alucinógenos capaces de anular incluso el sentido arácnido y desorientar a escuadrones enteros.',
        'Pressurized suit with one-way fishbowl helmet packed with holographic projectors, lasers, sonar jammers, and hallucinogenic gases capable of fooling even Spider-Man\'s spider-sense.',
        'EVALUACIÓN DE CAMPO: Especialista en sabotaje sensorial y control de línea de visión. Sus Ilusiones (Alcance 0-1, 2 dados, 3+) obligan a los enemigos a dispersarse o fallar ataques clave mientras protege a aliados vulnerables. Resistencia: 3.',
        'FIELD DOSSIER: Sensory sabotage and line-of-sight controller. His Illusions (Range 0-1, 2 dice, 3+) scatter enemy formations and disrupt key attacks while shielding vulnerable allies. Toughness: 3.'
    ),
    nana: entry(
        'Nana es una unidad Centinela reprogramada y humanizada que rompió su directiva original de exterminio mutante para proteger a los supervivientes en lugar de cazarlos. En un mundo devastado por la plaga zombi, su blindaje pesado de aleación y sus sensores tácticos son un salvavidas para la Resistencia.',
        'Nana is a reprogrammed, humanized Sentinel unit that broke away from its original mutant-hunting directive to protect survivors instead. In a world ravaged by the zombie plague, its heavy alloy armor and tactical sensors are a lifeline for the Resistance.',
        'Chasis blindado de Centinela de combate resistente a mordeduras y fuego pesado, propulsores de vuelo, escáneres de detección biométrica de amplio espectro y cañones de plasma integrados en las palmas.',
        'Armored Sentinel combat chassis impervious to bites and heavy fire, flight thrusters, wide-spectrum biometric scanners, and palm-mounted plasma blasters.',
        'EVALUACIÓN DE CAMPO: Escolta blindada y plataforma de fuego pesado (Ataque Centinela). Combina alta resistencia con disparos de energía y apoyo táctico defensivo para abrir pasillos seguros de extracción. Resistencia: 4.',
        'FIELD DOSSIER: Armored escort and heavy fire platform (Sentinel Strike). Combines high durability with energy fire and defensive support to carve safe extraction corridors. Toughness: 4.'
    ),
    nightcrawler: entry(
        'Kurt Wagner nació en Alemania con aspecto demoníaco —piel azul índigo, cola prensil y tres dedos—, pero con un corazón profundamente compasivo y espíritu aventurero. Acróbata circense rescatado por Charles Xavier, es uno de los X-Men más leales y el rescatador más veloz del Escuadrón Aesir.',
        'Kurt Wagner was born in Germany with a demonic appearance—indigo fur, prehensile tail, and three-fingered hands—yet a deeply compassionate heart and swashbuckling spirit. A circus acrobat rescued by Charles Xavier, he is Squad Aesir\'s swiftest rescuer.',
        'Teletransporte instantáneo a través de la dimensión de azufre con un característico "¡BAMF!", agilidad sobrehumana, adherencia a superficies, invisibilidad parcial en sombras y dominio magistral de la esgrima con sable.',
        'Instantaneous teleportation via the Brimstone Dimension with a signature "BAMF!", superhuman agility, wall-crawling, shadow blending, and master-level cutlass fencing.',
        'EVALUACIÓN DE CAMPO: Especialista supremo en rescate de Transeúntes y objetivos imposibles. Su ¡BAMF! teletransporta a través de muros y zonas bloqueadas (incluso llevando aliados) mientras su esgrima despeja el aterrizaje. Resistencia: 3.',
        'FIELD DOSSIER: Premier specialist for Bystander rescues and impossible objectives. His BAMF! teleports through walls and blocked zones—even ferrying allies—while his fencing clears the landing zone. Toughness: 3.'
    ),
    oldmanhawkeye: entry(
        'Clint Barton décadas después de la caída de los héroes en las Tierras Baldías: casi completamente ciego por un glaucoma irreversible, pero impulsado por una última misión de redención antes de perder el último hilo de luz. Cada flecha que dispara lleva el peso de toda una vida de supervivencia.',
        'Clint Barton decades after the fall of heroes in the Wastelands: nearly blind from irreversible glaucoma, yet driven by one final mission of redemption before darkness closes in completely. Every arrow carries the weight of a lifetime of survival.',
        'Puntería legendaria sostenida mediante memoria muscular, oído entrenado al extremo y flechas tácticas trucadas, demostrando que incluso con la vista quebrada sigue siendo uno de los arqueros más peligrosos de la Tierra.',
        'Legendary marksmanship sustained through muscle memory, razor-sharp hearing, and trick arrows—proving that even with failing sight he remains one of Earth\'s deadliest archers.',
        'EVALUACIÓN DE CAMPO: Variante Edición Especial de Artista centrada en disparos de precisión a larga distancia y apoyo quirúrgico desde la retaguardia. Resistencia: 3.',
        'FIELD DOSSIER: Artist\'s Special Edition variant focused on long-range precision volleys and surgical rear-line support. Toughness: 3.'
    ),
    oldmanlogan: entry(
        'Logan envejecido tras cincuenta años de pesadilla en las Tierras Baldías, donde juró no volver a sacar sus garras jamás después de una tragedia orquestada por los villanos. Cuando la supervivencia de los inocentes lo exige, el viejo lobo vuelve a desatar el adamantium con una furia fría y definitiva.',
        'An aged Logan after fifty nightmare years in the Wastelands, where he swore never to pop his claws again following a villain-engineered tragedy. When innocent lives are on the line, the old wolf unleashes his adamantium with cold, final fury.',
        'Factor de curación más lento que en su juventud pero todavía formidable, esqueleto y garras de adamantium intactos, instinto de supervivencia curtido en décadas de desolación y brutal experiencia en combate.',
        'A slower yet still formidable healing factor, intact adamantium skeleton and claws, decades of Wastelands survival instinct, and brutal combat experience.',
        'EVALUACIÓN DE CAMPO: Variante Edición Especial de Artista enfocada en resistencia brutal en primera línea y daño cuerpo a cuerpo sostenido cuando el combate se prolonga. Resistencia: 4.',
        'FIELD DOSSIER: Artist\'s Special Edition variant built for gritty front-line endurance and sustained melee carnage in prolonged fights. Toughness: 4.'
    ),
    psylocke: entry(
        'Elizabeth "Betsy" Braddock, antigua piloto, modelo y agente británica de S.T.R.I.K.E., unió sus dones telepáticos a las artes marciales ninja tras un complejo intercambio corporal y espiritual en Japón. Ninja psíquica de los X-Men, combina elegancia letal con cuchillas de pura energía mental.',
        'Elizabeth "Betsy" Braddock, former pilot, model, and British S.T.R.I.K.E. agent, fused her telepathic gifts with ninja martial arts after a harrowing transformation in Japan. An X-Men psychic ninja, she pairs lethal grace with blades of pure mental energy.',
        'Telepatía y telequinesis ofensiva canalizadas en forma de katana telequinética y cuchillo psíquico capaz de cortar armaduras o colapsar sistemas nerviosos al contacto, junto a maestría acrobática y sigilo ninja.',
        'Offensive telepathy and telekinesis focused into a telekinetic katana and psychic knife able to shear armor or stun nervous systems on contact, backed by elite ninja acrobatics and stealth.',
        'EVALUACIÓN DE CAMPO: Asesina psíquica de alta precisión en cuerpo a cuerpo. Su Cuchillo Psíquico (Alcance 0, 2 dados, 3+) ignora resistencias convencionales y se reposiciona ágilmente entre objetivos clave. Resistencia: 3.',
        'FIELD DOSSIER: High-precision psychic melee assassin. Her Psychic Knife (Range 0, 2 dice, 3+) bypasses conventional defenses while she weaves effortlessly between priority targets. Toughness: 3.'
    ),
    rhino: entry(
        'Aleksei Sytsevich, matón inmigrante ruso que aceptó someterse a un experimento de radiación gamma y polímeros sintéticos en busca de fortuna, quedó fusionado permanentemente a un exoesqueleto blindado con forma de rinoceronte. Simple pero devastador, arrolla todo lo que se interpone en su línea recta.',
        'Aleksei Sytsevich, a Russian enforcer who underwent gamma radiation and synthetic polymer treatments for a payday, was permanently bonded to an armored rhinoceros hide. Direct and devastating, he flattens anything standing in his path.',
        'Fuerza física colosal capaz de derribar edificios pequeños, traje de polímero impenetrable a balas y fuego extremo, cuerno capaz de atravesar tanques y velocidad de embestida arrolladora.',
        'Colossal strength capable of toppling structures, polymer hide impervious to bullets and intense heat, an armor-piercing horn, and devastating charging momentum.',
        'EVALUACIÓN DE CAMPO: Tanque de carga directa (Salud 5). Su Embestida (Alcance 0, 2 dados, 3+) abre brechas en hordas densas y resiste el castigo de los combates más cerrados sin retroceder. Resistencia: 5.',
        'FIELD DOSSIER: Straight-line charge tank (5 Health). His Stampede (Range 0, 2 dice, 3+) smashes straight through dense swarms while shrugging off heavy punishment. Toughness: 5.'
    ),
    sandman: entry(
        'William Baker, delincuente común huido de prisión, quedó atrapado en un experimento nuclear en una playa que fusionó su estructura molecular con la arena. Alternando entre miembro de los Seis Siniestros y aliado ocasional de los Vengadores, es casi imposible de contener o herir por medios convencionales.',
        'William Baker, an escaped convict caught in a beachside nuclear test, had his molecular structure permanently fused with sand. Shifting between Sinister Six mainstay and occasional Avenger ally, he is nearly impossible to contain or harm conventionally.',
        'Cuerpo completamente compuesto de arena maleable controlada por un grano cerebral maestro; puede moldear martillos gigantes, dispersarse en tormentas cegadoras, colarse por rendijas y endurecerse como piedra.',
        'Body composed entirely of malleable sand governed by a master soul grain; able to form giant hammers, disperse into blinding sandstorms, slip through cracks, and harden like stone.',
        'EVALUACIÓN DE CAMPO: Controlador y tanque amorfo de altísima resistencia. Sus Mazas de Arena (Alcance 0, 3 dados, 4+) barren enemigos en su zona y su cuerpo granular absorbe impactos que derribarían a cualquier humano. Resistencia: 4.',
        'FIELD DOSSIER: Amorphous crowd controller and durable front-liner. His Sand Mallets (Range 0, 3 dice, 4+) sweep his zone while his granular body absorbs punishment that would fell ordinary heroes. Toughness: 4.'
    ),
    scorpion: entry(
        'Mac Gargan, investigador privado contratado por J. Jonah Jameson, se prestó a un experimento mutagénico diseñado para crear un depredador superior a Spider-Man. El proceso le dio fuerza descomunal y una armadura cibernética con cola mecánica, pero fracturó gravemente su estabilidad mental.',
        'Mac Gargan, a private eye hired by J. Jonah Jameson, underwent a mutagenic experiment engineered to create a predator stronger than Spider-Man. It granted him massive strength and a cybernetic scorpion tail, at the cost of his sanity.',
        'Fuerza, agilidad y reflejos superiores a los de Spider-Man, armadura blindada verde y una cola cibernética articulada de dos metros capaz de golpear a distancia y disparar descargas ácidas o eléctricas.',
        'Strength, agility, and reflexes exceeding Spider-Man\'s, armored green plating, and a seven-foot cybernetic tail capable of long-reach strikes and acid or energy blasts.',
        'EVALUACIÓN DE CAMPO: Hostigador agresivo de alcance medio. Su Cola de Escorpión (Alcance 0-1, 3 dados, 4+) empala objetivos clave gratis con Empalar y barre zonas saturadas con Barrido de Cola. Como enemigo inflige hasta 3 Heridas por activación. Resistencia: 3.',
        'FIELD DOSSIER: Aggressive mid-range harasser. Scorpion\'s Tail (Range 0-1, 3 dice, 4+) auto-eliminates targets via Impale and sweeps crowded zones with Tail Sweep. As an enemy he deals up to 3 Wounds per activation. Toughness: 3.'
    ),
    spidermanartist: entry(
        'Versión Edición Especial de Artista de Peter Parker, el asombroso Spider-Man. Retrata al trepamuros en su faceta más heroica y coordinada como pivote de equipo, combinando el despliegue táctico de redes con liderazgo instintivo en las calles arrasadas de Nueva York.',
        'Artist\'s Special Edition incarnation of Peter Parker, the Amazing Spider-Man. Highlights the wall-crawler as a coordinated team pivot, blending tactical web control with instinctive street-level leadership across ruined New York.',
        'Conserva todos los poderes arácnidos de Peter Parker —fuerza, agilidad extrema, sentido arácnido y lanzatelarañas— potenciados con sinergias tácticas de apoyo directo a sus compañeros de escuadrón.',
        'Retains all of Peter Parker\'s arachnid powers—strength, extreme agility, spider-sense, and web-shooters—tuned for direct tactical synergy with fellow squadmates.',
        'EVALUACIÓN DE CAMPO: Variante de artista centrada en control de hordas (Lanzatelarañas), reacción inmediata (Sentido Arácnido) y sinergia de equipo (Jugador de Equipo). Resistencia: 4.',
        'FIELD DOSSIER: Artist Edition variant centered on crowd lockdown (Web-Shooters), instant spawn reaction (Spidey-Sense), and squad synergy (Team Player). Toughness: 4.'
    ),
    superskrull: entry(
        'Kl\'rt, guerrero condecorado del Imperio Skrull, fue sometido a ingeniería genética suprema para replicar y amplificar simultáneamente los poderes combinados de los Cuatro Fantásticos. Orgulloso, honorable y letal, incluso ante la plaga zombi lucha con la ferocidad de un campeón imperial.',
        'Kl\'rt, decorated champion of the Skrull Empire, underwent supreme genetic engineering to replicate and amplify all four powers of the Fantastic Four simultaneously. Proud, honorable, and lethal, he fights the zombie plague with imperial ferocity.',
        'Combina el cambio de forma Skrull con la elasticidad de Reed Richards, las llamas y vuelo de la Antorcha Humana, los campos de fuerza e invisibilidad de Sue Storm y la fuerza rocosa de La Cosa, además de hipnosis ocular.',
        'Combines Skrull shapeshifting with Reed Richards\' elasticity, Human Torch\'s flames and flight, Invisible Woman\'s force fields and invisibility, The Thing\'s rocky strength, plus hypnotic gaze.',
        'EVALUACIÓN DE CAMPO: Polivalente de élite capaz de cubrir cualquier rol táctico. Su Mimetismo Cósmico (Alcance 0, 3 dados, 4+) estira su alcance rodeando esquinas, vuela en llamas limpiando zombis y bloquea dos zonas enteras con Campo de Fuerza. Resistencia: 4.',
        'FIELD DOSSIER: Elite all-rounder able to fill any tactical role. Cosmic Mimicry (Range 0, 3 dice, 4+) bends range around corners, Fire Flight clears Walkers in transit, and Forcefield locks down two entire zones. Toughness: 4.'
    ),
    thanos: entry(
        'Thanos de Titán, Eterno nacido con el gen Desviante, obsesionado durante siglos con el equilibrio cósmico y el cortejo de la propia Muerte. Portador del Guantelete del Infinito en las horas finales del universo, su mera presencia en la Tierra presagia la extinción de cualquier resistencia viva o muerta.',
        'Thanos of Titan, an Eternal born with the Deviant gene, obsessed for centuries with cosmic balance and courting Death itself. Wielding the Infinity Gauntlet in the universe\'s twilight, his presence on Earth heralds extinction for living and undead alike.',
        'Fuerza física de nivel cósmico comparable a Hulk y Thor, resistencia casi divina, intelecto estratégico milenario, proyección de energía cósmica y el poder omnipotente de las Gemas del Infinito para alterar espacio, realidad y existencia.',
        'Cosmic-tier strength rivaling Hulk and Thor, near-godlike durability, millennial strategic intellect, cosmic energy blasts, and the omnipotent might of the Infinity Stones over space, reality, and existence.',
        'EVALUACIÓN DE CAMPO: Amenaza cósmica suprema (Salud 5, Resistencia 5). Su Guantelete del Infinito (Alcance 0-1, 3 dados, 3+) reduce Resistencia enemiga, se teletransporta 3 Zonas ignorando muros y diezma hordas enteras con El Chasquido. Resistencia: 5.',
        'FIELD DOSSIER: Supreme cosmic threat (5 Health, Toughness 5). His Infinity Gauntlet (Range 0-1, 3 dice, 3+) reduces enemy Toughness, teleports 3 Zones through walls, and halves entire hordes with The Snap. Toughness: 5.'
    ),
    venom: entry(
        'Eddie Brock, periodista caído en desgracia, se unió al simbionte alienígena rechazado por Peter Parker, dando origen a Venom. Tras años de obsesión vengativa contra Spider-Man, evolucionó hacia un "Protector Letal" que protege a los inocentes con métodos brutales y hambre feroz.',
        'Eddie Brock, a disgraced journalist, bonded with the alien symbiote rejected by Peter Parker to become Venom. After years of obsessive vengeance against Spider-Man, he evolved into a "Lethal Protector" defending the innocent with brutal methods.',
        'Fuerza física superior a la de Spider-Man, garras y zarcillos simbiontes, telaraña orgánica ilimitada, invisibilidad ante el sentido arácnido, camuflaje adaptativo y regeneración biológica constante.',
        'Strength surpassing Spider-Man\'s, symbiote claws and tendrils, unlimited organic webbing, immunity to Spider-Man\'s spider-sense, adaptive camouflage, and constant biological regeneration.',
        'EVALUACIÓN DE CAMPO: Depredador autosuficiente de primera línea. Sus Garras Desgarradoras (Alcance 0, 2 dados, 3+) reducen Resistencia y le curan cada Fase Final, atraen objetivos desde Alcance 2 con Latigazo y reaccionan a apariciones con Sentido del Peligro. Resistencia: 4.',
        'FIELD DOSSIER: Self-sustaining front-line predator. Rending Claws (Range 0, 2 dice, 3+) cut Toughness and heal every End Phase, Tendril Lash pulls targets from Range 2, and Danger Sense reacts to spawns. Toughness: 4.'
    )
};

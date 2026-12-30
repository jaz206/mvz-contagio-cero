import { Mission } from '../types';

/**
 * Canonical Hero Mode mission IDs (Prologue + Fisk + Magneto + Doom + Hulk Gamma + 12 Optional S.H.I.E.L.D. Bases = 30 missions).
 * Used as the single source of truth when cleaning and synchronizing Hero Mode in Firestore.
 */
export const CANONICAL_HERO_MISSION_IDS: ReadonlySet<string> = new Set([
    'm_intro_0',
    'm_kraven',
    'm_flesh',
    'm_mh3',
    'm_mh4',
    'm_mhk1',
    'm_mhk2',
    'm_mhm1',
    'm_mhm2',
    'm_mhm3',
    'm_mhm4',
    'm_mhmm1',
    'm_mhmm2',
    'm_mhd1',
    'm_mhd2',
    'm_mhd3',
    'm_mhd4',
    'm_hulk_gamma',
    'm_sh01',
    'm_sh02',
    'm_sh03',
    'm_sh04',
    'm_sh05',
    'm_sh06',
    'm_sh07',
    'm_sh08',
    'm_sh09',
    'm_sh10',
    'm_sh11',
    'm_sh12'
]);

/**
 * Returns the canonical mission repository for Contagio Cero:
 * - 18 main/special Hero Mode missions (MH0 Prologue + Fisk, Magneto, Doom arcs + MH-GAMMA).
 * - 12 optional S.H.I.E.L.D. Base raids (SH01–SH12, 3 per territory) for uncertain Vials (up to 15/15 cap), living hero rescues, and zombie captures.
 * - Preserved Zombie Mode starter mission and optional Galactus dynamic events.
 */
export const getInitialMissions = (t: any): Mission[] => [
    // =========================================================================
    // PRÓLOGO — OHIO (BÚNKER ARGUS)
    // =========================================================================
    {
        id: 'm_intro_0',
        title: 'MH0: CADENAS ROTAS',
        description: [
            'El zumbido sordo en vuestros oídos apenas logra tapar los gritos de los moribundos. El transporte blindado de la Tríada que os llevaba al matadero es ahora un amasijo de metal ardiendo en la noche. Iban a venderos, a usaros como cobayas o como espectáculo. El impacto ha roto sus planes.',
            'Llevas la mano al cuello. El collar inhibidor sigue ahí, pero la luz roja se ha apagado. Por primera vez en mucho tiempo, estáis libres. En este mundo roto, sin embargo, la libertad dura poco: habéis dejado de ser prisioneros para convertiros en presas.',
            'El humo del choque se alza como una baliza. El metal crujiendo y las sirenas de la Tríada atraen a todo lo que se mueve en kilómetros a la redonda. Los primeros gruñidos ya emergen de la oscuridad.',
            'Entonces una figura avanza entre las llamas, aparta restos del fuselaje y os tiende una mano manchada de grasa y pólvora. Es Black Widow. El refugio está cerca, pero antes habrá que rescatar al compañero caído, devolver la energía al búnker y abrirse paso hasta la compuerta EXIT.'
        ],
        objectives: [
            { title: '1. Sobrevivir a la Conmoción', desc: 'Superar la Ronda 1 bajo los efectos del choque (-1 Acción y sin generar ni gastar Poder).' },
            { title: '2. Contención (Punto A)', desc: 'Capturar con Agarre (Res × 2 = 6 fichas) al Compañero Caído (Res 3) sin matarlo y escoltarlo con vida.' },
            { title: '3. Estabilización Energética', desc: 'Reparar los 3 Generadores (1 Acción cada uno) para desbloquear las Puertas Rojas del Búnker.' },
            { title: '4. Hackeo de la IA (Panel Azul)', desc: 'Alcanzar el Panel de Mando y superar una tirada de 4+ (1–3: aparece 1 Caminante) para abrir la Puerta Azul.' },
            { title: '5. Entrar al Búnker (EXIT)', desc: 'Reunir en la Zona EXIT a todos los Héroes vivos, Black Widow (Escolta Táctica) y el prisionero. Recompensa: 1.º Vial de Cura (1/15) en la Nevera Omega.' }
        ],
        setupInstructions: [
            'Losetas (2×3): 5V, 8V, 6R, 9V, 1R, 3R (Caja Base).',
            'Héroes y Black Widow: Todos los Superhéroes y Black Widow (Transeúnte de Combate, 3 Salud) inician en START.',
            'Generadores (x3): Coloca los 3 Generadores Rojos en 1R, 9V y 3R.',
            'El Búnker (5V): Coloca Panel de Mando (Objetivo Azul), EXIT, Puertas Rojas cerradas y Puerta Azul cerrada.',
            'Compañero Caído (Punto A): Elige al azar 1 Héroe Zombi jugable de Resistencia 3 disponible en tus cajas (Caja Base: Captain America, Deadpool o Wasp; nunca un jefe o lugarteniente de campaña) en el Punto A.',
            'El Bloqueo (Punto B): Roba 1 carta de Aparición (Nivel Azul) y colócala en el Punto B.',
            'Puntos de Aparición: 2 Spawns Rojos (8V y 9V/3R) + Spawn Verde (1R) solo con 5–6 jugadores.'
        ],
        specialRules: [
            'Conmoción Cerebral (Ronda 1): -1 Acción y sin generar ni gastar Poder durante la Ronda 1.',
            'Black Widow (Escolta Táctica, 3 HP): Acompaña automáticamente al Héroe escolta (relevo gratis en misma Zona; no ocupa hueco). Apoyo de Fuego: 1 vez/ronda en misma Zona que un Héroe, 4+ elimina 1 Caminante adyacente. 0 Salud = derrota inmediata.',
            'Protocolo de Rescate (Punto A): Si el Héroe Zombi del Punto A muere, derrota inmediata. Captura con Agarre (1 Acción a Alcance 0, umbral Res × 2 = 6 fichas); traslado con Riesgo de Mordisco (1 en 1d6 al inicio de Fase de Enemigos → 1 Herida).',
            'Segunda Oportunidad: Un Héroe a 0 Salud pasa a Zombi recuperable 1 vez; la misión continúa mientras quede al menos 1 Héroe vivo.'
        ],
        location: { state: 'Ohio', coordinates: [-82.8, 40.2] },
        threatLevel: 'MEDIA (PRÓLOGO)',
        type: 'INTRODUCTORY',
        alignment: 'BOTH',
        prereqs: [],
        requirements: [],
        missionRole: 'PRIMARY',
        status: 'PUBLISHED',
        isIntroMission: true,
        isProtected: true,
        guaranteedCureVial: true,
        pdfUrl: '/docs/mh0-cadenas-rotas.docx',
        mapPosition: { x: 40, y: 420 },
        outcomeText: 'El pesado portón blindado choca contra el marco y los cerrojos encajan con un ruido sordo. El silencio que sigue es ensordecedor. Ya no hay gruñidos, solo vuestra propia respiración agitada y el hedor a sudor y sangre reseca.\n\nBlack Widow no lo celebra. Camina hacia la consola central, dejando marcas de sangre en el teclado al conectar un cable desde su muñequera.\n\n"La red principal lleva semanas corrupta bajo el Protocolo Purga", escupe, tecleando a toda velocidad. "Pero este búnker está aislado en circuito cerrado. Voy a forzar el arranque."\n\nUna voz sintética, desprovista de cualquier calidez, inunda el búnker:\n\n"Protocolo de Sucesión de Emergencia. Escaneando biometría... Director Fury: baja confirmada. Subdirectora Hill: baja confirmada. Cadena de mando destruida. Identidad reconocida: Natasha Romanoff. Sistema ARGUS en línea. Bienvenida al Proyecto Lázaro."\n\nEl centro de la sala cobra vida. Un inmenso mapa holográfico tiñe vuestros rostros de un rojo enfermizo. Tres alertas parpadean a la vez: un transporte idéntico al vuestro entrando en un matadero del Noreste; tres asentamientos del Oeste vacíos sin una sola gota de sangre; y una baliza arcana de Stephen Strange rodeada de drones de S.H.I.E.L.D. en el Sureste.\n\nJunto a la consola, la Nevera Omega se ilumina con vuestro 1.º Vial de Cura azul (1/15) —sellado por Reed Richards—, listo para purificar al Compañero Caído del Punto A.\n\n"A partir de hoy, vosotros sois los Aesir. Limpiaos la sangre, tocad la cicatriz del collar si necesitáis recordar por qué lucháis, y elegid vuestro primer frente: Fisk, Magneto o Doctor Doom."'
    },

    // =========================================================================
    // ARCO 1 — IMPERIO DE LA CARNE (WILSON FISK · NORESTE)
    // =========================================================================
    {
        id: 'm_kraven',
        title: 'MH1: LA CAZA MAYOR DE KRAVEN',
        description: [
            'No hay órdenes. Solo el rastro de los gritos y la desesperación. Kraven el Cazador, el predador zombi de Fisk, ha marcado estas ruinas urbanas como su coto de caza personal. Es una purga activa para asegurar la "mercancía" viva.',
            'Vuestro acceso es el túnel inestable del Metro, vuestra única entrada y salida segura. Los pocos supervivientes serán forzados a salir de sus escondites a lo largo de los asaltos.',
            'El tiempo se agota. Debéis interceptar, proteger y evacuar a los supervivientes por el Metro antes de que Kraven complete su cuota de 2 víctimas. ¡Salid a las calles y detened la Caza Mayor de Kraven!'
        ],
        objectives: [
            { title: '1. ¡Detén la Cacería!', desc: 'Rescatar y evacuar por el Metro (EXIT) a 3/5 supervivientes (1–4 Héroes) o 4/5 supervivientes (5–6 Héroes) antes de que Kraven devore 2.' },
            { title: '2. Escapar por el Metro (EXIT)', desc: 'Una vez completada la cuota, todos los Superhéroes vivos escapan gratis por EXIT al final de su turno sin enemigos en ella.' }
        ],
        setupInstructions: [
            'Losetas (2×3): 2V, 8V, 1V, 6V, 3R, 9R (Caja Base).',
            'Puntos de Aparición: 2 Spawns Rojos en Norte (2V/8V) y Este (6V/9R) + 1 Spawn Verde en Oeste (2V/1V) para 5–6 jugadores. (Sin Spawn en 3R/9R junto al Metro).',
            'Héroes: Todos inician en la Estación de Metro (START / EXIT, Loseta 3R).',
            'Kraven: Coloca a Kraven el Cazador en el Punto A (Cruce Central Norte). Sustituto Caja Base: Héroe Zombi Res. 3 al azar (p. ej. Captain America o Wasp).',
            'Transeúntes (x5): 1 Transeúnte en cada uno de los 5 edificios marcados (2V, 8V, 1V, 6V y 9R).'
        ],
        specialRules: [
            'Kraven el Cazador (Res 3 · 1 Acción · Incapturable): Persigue siempre al Héroe escolta más cercano (o al de mayor PX si nadie escolta).',
            'Inmortalidad (Reagrupamiento): Al ser abatido (3 impactos), otorga 1 PX y se tumba perdiendo su activación de esta ronda. En la Fase Final se repliega herido y reaparece en el Punto A.',
            'Condición de Derrota (Presa): Devora al instante a un Transeúnte sin escolta. Si un Héroe lo escolta, el Héroe recibe la Herida primero para protegerlo (solo devora si el Héroe cae). Derrota inmediata si Kraven devora 2 Transeúntes.',
            'Puesto Médico del Metro: Entregar un Transeúnte en EXIT (sin enemigos) cuesta 0 Acciones, libera hueco, otorga +1 PX y cura +1 Herida al Héroe escolta.',
            'Segunda Oportunidad: Aplica la regla canónica de campaña.'
        ],
        location: { state: 'Pennsylvania', coordinates: [-78.3, 41.0] },
        threatLevel: 'INTERMEDIA',
        type: 'STANDARD',
        alignment: 'ALIVE',
        prereqs: ['m_intro_0'],
        requirements: [],
        missionRole: 'PRIMARY',
        status: 'PUBLISHED',
        mapPosition: { x: 300, y: 160 },
        outcomeText: 'El eco de los disparos y los rugidos de Kraven se apagan al sellar las compuertas del Metro. Entre los rescatados, un antiguo contable de Wilson Fisk cubierto de quemaduras de frío se agarra a vuestras armaduras temblando.\n\n"Kraven solo es el recolector. Se llevan a cientos cada día a la antigua prisión estatal: La Nevera. Clasifican la carne en cámaras frigoríficas según el viejo pacto de los Tres Tronos... y tienen a dos de los vuestros encerrados en el bloque de alta seguridad."\n\nPara derribar el Imperio de la Carne habrá que arrancar sus tres pilares en el Noreste: su logística (MH2 — La Nevera), su energía (MH3 — Alta Tensión) y sus engaños (MH4 — El Teatro de la Carne).'
    },
    {
        id: 'm_flesh',
        title: 'MH2: EL MATADERO DEL KINGPIN (LA NEVERA)',
        description: [
            'La antigua prisión estatal reconvertida en central frigorífica industrial de Wilson Fisk. El frío corta la respiración incluso antes de cruzar los portones de carga.',
            'Los sensores biométricos de ARGUS confirman el peor aviso del contable: dos firmas heroicas vivas siguen encerradas en el bloque de alta seguridad, separadas por un circuito hidráulico trucado.'
        ],
        objectives: [
            { title: '1. Sabotear la Maquinaria', desc: 'Destruir los 4 ganchos y terminales de carga de Fisk (4 Fichas Rojas).' },
            { title: '2. Liberar a los Civiles', desc: 'Rescatar a los Transeúntes ocultos en las salas laterales de control.' },
            { title: '3. El Dilema de la Celda Doble', desc: 'Abrir UNA de las dos celdas acorazadas para salvar a un Héroe (se une al roster) y condenar automáticamente al otro, resistiendo la emboscada final de Kraven hasta EXIT. Recompensa: 1 Vial de Cura (Reserva Arco Fisk).' }
        ],
        setupInstructions: [
            'Losetas (2×3): 2V, 8V, 1V, 6V, 3R, 9R (validada en simulador: 44% 4p / 49% 6p).',
            'Terminales de Fisk: 4 Fichas Rojas en pasillos industriales (maquinaria de carga).',
            'Dilema de la Celda Doble: 2 cartas de Héroes cautivos (Celda Azul / Celda Verde) + 2 Héroes Zombis bloqueados tras las compuertas contiguas.',
            'Transeúntes: Civiles ocultos en salas laterales de control.',
            'Kraven (Némesis — Emboscada): No comienza en el tablero; entra en escena al activarse la Celda Doble para rematar al compañero sacrificado y cortar la retirada (si cae abatido aquí, huye malherido hacia la Torre Fisk). Sustituto Caja Base: Héroe Zombi Res. 3 al azar.'
        ],
        specialRules: [
            'Circuito Hidráulico Trucado: Tras destruir los 4 Tokens Rojos, gastar 1 Acción en la consola central abre la Celda Azul o la Verde. El Héroe elegido se salva; la compuerta opuesta se abre contra su Héroe Zombi, devorando al compañero sacrificado y disparando la emboscada de Kraven en la salida.',
            'Segunda Oportunidad: Aplica la regla canónica de campaña.'
        ],
        location: { state: 'Virginia', coordinates: [-78.4, 37.7] },
        threatLevel: 'INTERMEDIA',
        type: 'STANDARD',
        alignment: 'ALIVE',
        prereqs: ['m_kraven'],
        requirements: [],
        missionRole: 'PRIMARY',
        status: 'PUBLISHED',
        guaranteedCureVial: true,
        mapPosition: { x: 560, y: 40 },
        outcomeText: 'La Nevera arde tras vuestras espaldas. Habéis salvado a un hermano y asegurado un Vial de Cura en las cámaras criogénicas, pero el grito del que quedó atrás en manos de Kraven os perseguirá toda la campaña.\n\nPISTA HACIA MHK2: En los servidores del matadero recuperáis un manifiesto clasificado: "Envío VIP #00 — corte sin procesar para la mesa de La Reina", la primera señal de que Wilson Fisk mantiene a alguien vivo en la Torre Fisk.'
    },
    {
        id: 'm_mh3',
        title: 'MH3: ALTA TENSIÓN (ELECTRO)',
        description: [
            'Fisk no sostiene su imperio con lealtad, sino con energía. En el centro de la plaza, rodeado de arcos voltaicos, Max Dillon (Electro) sigue vivo y encadenado a la red eléctrica como una batería humana que grita estática pura.',
            'Volar sus reguladores dejará sin suministro la línea de alta tensión de Nueva York que alimenta la fortaleza de Fisk en el norte y cegará sus defensas electrónicas... pero también abrirá la puerta a salvar o perder a Max Dillon.'
        ],
        objectives: [
            { title: '1. Demolición del Complejo', desc: 'Destruir los 4 Reguladores perimetrales (1 Acción cada uno sin enemigos) para provocar el apagón de la red eléctrica del Noreste.' },
            { title: '2. Extracción de Max (Opcional)', desc: 'Escoltar a Max Dillon agotado hasta EXIT antes de que lo devoren (recluta a Electro y activa Venganza de Alto Voltaje en MHK2).' },
            { title: '3. Fuga por EXIT', desc: 'Escapar todos los Superhéroes vivos por EXIT.' }
        ],
        setupInstructions: [
            'Losetas (2×2): 8V, 2V, 9V, 4V (validada en simulador: 63% 4p / 65% 6p).',
            'El Núcleo: Coloca a Electro (Max Dillon) en la Zona Central abierta. Sustituto Caja Base: Transeúnte especial (recluta 1 Héroe Vivo de tus cajas al rescatarlo).',
            'Los Reguladores: Coloca 4 Fichas de Objetivo perimetrales que alimentan su Jaula Electromagnética.'
        ],
        specialRules: [
            'Jaula Electromagnética: Mientras quede 1 Regulador activo, Max es intocable y entrar en su Zona inflige 1 Herida inevitable al final de la activación.',
            'Batería Agotada & Doble Desenlace: Al caer el 4.º Regulador, Max pasa a Transeúnte sin combate. Si muere, la misión NO fracasa pero pierdes la oportunidad de reclutar a Electro.',
            'Impacto en Campaña (Misión Opcional): Completar MH3 desactiva permanentemente la regla "Solo Nunca es Seguro" en MHK1 y permite reclutar a Electro si evacua con vida.',
            'Segunda Oportunidad: Aplica la regla canónica de campaña.'
        ],
        location: { state: 'New York', coordinates: [-75.8, 43.1] },
        threatLevel: 'INTERMEDIA (OPCIONAL)',
        type: 'STANDARD',
        alignment: 'ALIVE',
        prereqs: ['m_kraven'],
        requirements: [],
        missionRole: 'OPTIONAL',
        status: 'PUBLISHED',
        mapPosition: { x: 560, y: 160 },
        outcomeText: 'Las detonaciones C4 apagan el corredor eléctrico de Nueva York y ciegan las defensas del Kingpin en un chispazo azul.\n\nSi lograsteis evacuar con vida a Max Dillon, Electro abandona la central entre chispas azules con una deuda saldada hacia los Aesir; si cayó durante el asalto, su último arco voltaico funde definitivamente los condensadores de Fisk.\n\nPISTA HACIA MHK1: Al caer la red hacia el norte, los sensores orbitales de ARGUS detectan un único perímetro en Nueva Inglaterra que NO se apaga gracias a generadores subterráneos privados: el Barrio Fantasma (MHK1) alrededor del bastión de la Torre Fisk queda al descubierto y sin vigilancia electrónica.'
    },
    {
        id: 'm_mh4',
        title: 'MH4: EL TEATRO DE LA CARNE (MYSTERIO)',
        description: [
            'Un supuesto "Centro de Ayuda Civil" emite promesas de sopa caliente y huele a pan recién horneado gracias a los proyectores holográficos conectados al cerebro podrido de Mysterio.',
            'Al otro lado de la ilusión esperan ganchos y sierras circulares. Civiles hipnotizados caminan en fila hacia la picadora mientras la niebla verde de Quentin Beck envuelve cada esquina.'
        ],
        objectives: [
            { title: '1. Romper la Ilusión', desc: 'Sabotear los 4 Repetidores de frecuencia interiores (+5 PX cada uno).' },
            { title: '2. Contener la Picadora', desc: 'Despertar (1 Acc.) y asegurar hasta EXIT al menos 3 Transeúntes (derrota si 3 entran en la zona M).' },
            { title: '3. Apagar a Mysterio y Evacuar', desc: 'Derrotar a Mysterio (aparece en M al caer el 4.º Repetidor; limita Línea de Visión a 1) y extraer por EXIT. Recompensa: 1 Vial de Cura (Reserva Arco Fisk).' }
        ],
        setupInstructions: [
            'Losetas (2×3): 1V, 2V, 4V, 6V, 3R, 5R (validada en simulador: 34% 4p / 33% 6p). Sustituto Caja Base para Mysterio: Héroe Zombi Res. 3 al azar (aplicando Niebla LdV 1).',
            'Mazo de Pánico y Puertas de Color: 6 cartas de civiles marchan hipnotizados hacia la Puerta Verde (4V) o Azul (2V) rumbo a la zona M.',
            'Repetidores (x4): 4 Fichas Rojas interiores a sabotear.',
            'EXIT: Habitación trasera del edificio independiente (5R).'
        ],
        specialRules: [
            'El Cebo de Beck: Transeúntes hipnotizados avanzan 1 Zona/ronda ignorados por zombis hasta despertar. Al caer el 4.º Repetidor, despiertan todos y los zombis pasan a atacarlos.',
            'Niebla Mental de Mysterio: Mientras Mysterio esté en el tablero, la Línea de Visión máxima queda reducida a 1 Zona.',
            'Segunda Oportunidad: Aplica la regla canónica de campaña.'
        ],
        location: { state: 'New Jersey', coordinates: [-74.5, 39.8] },
        threatLevel: 'INTERMEDIA',
        type: 'STANDARD',
        alignment: 'ALIVE',
        prereqs: ['m_kraven'],
        requirements: [],
        missionRole: 'PRIMARY',
        status: 'PUBLISHED',
        guaranteedCureVial: true,
        mapPosition: { x: 560, y: 280 },
        outcomeText: 'El casco de Mysterio se agrieta entre chispas verdes y Quentin Beck escapa malherido hacia los niveles inferiores rumbo a la Torre Fisk.\n\nPISTA HACIA MHK1 Y MHK2: La telemetría residual de su visor fracturado triangula el corredor privado hacia el Barrio Fantasma (MHK1) alrededor de la Torre Fisk —incluso si omitisteis Alta Tensión—. Además, de sus proyectores rotos recuperáis un Vial de Cura intacto y una grabación holográfica: un salón de cena de aniversario y la voz rota de Vanessa suplicando que la maten antes de que el Kingpin la obligue a "cenar" de nuevo.'
    },
    {
        id: 'm_mhk1',
        title: 'MHK1: EL BARRIO FANTASMA',
        description: [
            'El perímetro silencioso y militarizado en Nueva Inglaterra que oculta la nueva Torre Fisk —construida lejos del cráter inhabitable de Manhattan—, localizado mediante la telemetría de Mysterio (MH4) o el apagón eléctrico (MH3). Las calles vacías zumban con energía subterránea mientras patrullas de Brutos protegen cada cruce.',
            'Sus generadores de respaldo sostienen el bloqueo electrónico que sella la alcantarilla privada hacia el patio interior blindado de la base de la Torre Fisk.'
        ],
        objectives: [
            { title: '1. Sobrecargar la Red', desc: 'Desactivar simultáneamente los 3 Terminales Auxiliares sorteando el Cortafuegos Hidráulico (cuenta atrás de 3 rondas que invoca Brutos).' },
            { title: '2. Infiltración Total', desc: 'Localizar la Alcantarilla Verdadera (Ficha Azul) entre las 3 fichas del asfalto, abrirla y terminar todos los Superhéroes vivos dentro.' }
        ],
        setupInstructions: [
            'Losetas (3×3): 3R, 7R, 4R, 9R, 5R, 6R, 8V, 2V, 1R (100% Caja Base · validada en simulador: 29% 4p / 35% 6p).',
            'Reglas Activas: REGLAS FISK (Modo SIN Kingpin). Si completasteis MH3, "Solo Nunca es Seguro" queda DESACTIVADA.',
            '3 Terminales Auxiliares: 3 Fichas Rojas interiores que requieren gastar Poder (2+ → 0) para sobrecargar.',
            'Laberinto del Asfalto: 3 fichas boca abajo en calle (Azul = Alcantarilla Verdadera; Roja = 1 Caminante; Verde = 1 Héroe Zombi).'
        ],
        specialRules: [
            'REGLAS FISK — Regresa la Banda (Sin Kingpin): Los Brutos tienen +1 Resistencia (Resistencia 3).',
            'REGLAS FISK — Solo Nunca es Seguro (Sin Kingpin): Si MH3 NO se completó, al final de la Fase de Jugadores aparece 1 Caminante junto a cada Héroe que termine solo. (DESACTIVADA si completasteis MH3).',
            'Sobrecarga Metahumana: 1 Acción con Poder ≥ 2 (cae a 0) para apagar un Terminal (+3 PX).',
            'Cortafuegos Hidráulico: Tras apagar el 1.º Terminal, cuenta atrás de 3 rondas; al llegar a 0 aparece 1 Bruto en cada Terminal aún activo.',
            'Segunda Oportunidad: Aplica la regla canónica de campaña.'
        ],
        location: { state: 'Massachusetts', coordinates: [-71.7, 42.4] },
        threatLevel: 'DIFÍCIL',
        type: 'STANDARD',
        alignment: 'ALIVE',
        prereqs: ['m_flesh', 'm_mh4'],
        requirements: [],
        missionRole: 'PRIMARY',
        status: 'PUBLISHED',
        mapPosition: { x: 820, y: 160 },
        outcomeText: 'La compuerta del asfalto cede con un golpe metálico. Descendéis a los túneles privados reforzados con fibra óptica blindada bajo los cimientos de la Torre Fisk.\n\nAl final del corredor brilla en verde la escotilla hacia el patio interior blindado. Arriba, en el Penthouse, Wilson Fisk os espera con la mesa puesta: MHK2 — El Banquete del Rey.'
    },
    {
        id: 'm_mhk2',
        title: 'MHK2: EL BANQUETE DEL REY (WILSON FISK)',
        description: [
            'Desde el patio blindado del bastión en la costa de Maine subís al Penthouse de la Torre Fisk: huele a lavanda industrial y carne cocinada.',
            'En el ala oeste, Mysterio sostiene su niebla verde; en el ala este, Kraven aguarda el cierre definitivo de su cacería; y al fondo, Wilson Fisk preside su cena macabra junto a Vanessa, encerrada viva en su bodega de cristal blindado.'
        ],
        objectives: [
            { title: '1. Romper el Bucle de Ilusiones', desc: 'Derrotar a Mysterio para disipar el Velo (LdV 1), retirar la inmortalidad a Kraven y obtener la Llave Maestra (desactiva automáticamente 1 de los 3 sellos de la bóveda).' },
            { title: '2. Sabotear la Bóveda de Cristal', desc: 'Sabotear los 2 mecanismos electrónicos restantes (4+; 1–3 = 1 Herida + 1 Bruto) para abrir la jaula de Vanessa.' },
            { title: '3. Ejecutar al Kingpin y Salvar a Vanessa', desc: 'Acabar con Wilson Fisk (3 Heridas; Res 4 con Brutos / Res 3 sin Escudo) sin que Vanessa sufra daño (0 Daños Colaterales). Recompensa: 1 Vial de Cura (3/3 Arco Fisk).' }
        ],
        setupInstructions: [
            'Losetas (2×3): 8R, 2R, 7V, 3V, 4V, 9V (Caja Base · balance extremo validado en simulador).',
            'Reglas Activas: REGLAS FISK (Modo CON Kingpin) + Ficha de Jefe Único Wilson Fisk.',
            'El Infierno Triple: Mysterio (8R cerrado), Kraven (2R, inmortal mientras Mysterio viva), Wilson Fisk + 2–4 Brutos Élite (4V) y Vanessa en su Jaula de Cristal (4V, intocable hasta sabotear los mecanismos). Sustituto Caja Base: Hulk Zombi (Fisk), 2 Héroes Zombis Res. 3 (Mysterio/Kraven) y 1 Transeúnte (Vanessa).'
        ],
        specialRules: [
            'Wilson Fisk — Fase 1 (El Empresario Intacto · 3 Heridas · Res 4 / Res 3 sin Brutos · Incapturable): 2 Acciones (1 Herida) mientras aguarda en 4V. Escudo de Brutos (inmune mientras haya 1 Bruto en su Zona; Brutos en su Zona tienen Res 3), Masa Implacable (lanza 1 Héroe a Zona adyacente; +1 Herida si choca con muro/puerta) y Cierre Corporativo (cierra 1 puerta a Alcance 0–2 al final de Fase Enemigos).',
            'Wilson Fisk — Fase 2 (La Furia del Viudo — al abrirse la jaula de Vanessa o quedar con 1 Herida): Pierde escudo y cierre de puertas; pasa a Res 3, gana 3 Acciones con ataques de 2 Heridas y Obsesión por Vanessa (avanza hacia Vanessa, pero cualquier Héroe en su Zona le obliga a atacar primero → barrera humana).',
            'El Teatro de Mysterio: Al atacarle, 1d6: con 4+ intercambia posición con un Caminante/Bruto a Alcance 0–1 antes del daño.',
            'Sinergia de Campaña — Venganza de Alto Voltaje: Si rescatasteis a Electro en MH3 y lo desplegáis aquí, gana +1 dado permanente contra Fisk y puede gastar 1 Poder para ignorar Masa Implacable.',
            'Segunda Oportunidad: Aplica la regla canónica de campaña.'
        ],
        location: { state: 'Maine', coordinates: [-69.1, 45.1] },
        threatLevel: 'EXTREMA (JEFE DE ARCO)',
        type: 'BOSS_KINGPIN',
        alignment: 'ALIVE',
        prereqs: ['m_mhk1'],
        requirements: [],
        missionRole: 'PRIMARY',
        status: 'PUBLISHED',
        guaranteedCureVial: true,
        mapPosition: { x: 1080, y: 160 },
        outcomeText: 'El gigante cae estirando una mano podrida hacia Vanessa. El mismo imperio que os llevaba encadenados al matadero ha sido decapitado.\n\nAl abrirse la jaula blindada, Vanessa no llora ni da las gracias; mira el cadáver de Fisk y susurra con la voz vacía: «No me habéis salvado. Solo habéis cambiado la jaula». El Quinjet furtivo os recoge en la azotea con Vanessa bajo custodia médica, el Vial de Cura de la Torre y los servidores completos descargados en ARGUS.\n\nLas rutas logísticas del Noreste quedan desmanteladas para siempre: el pilar económico del Acuerdo de los Tres Tronos ha caído. (Nota: abatir a Kraven o Mysterio aquí no los desbloquea automáticamente; solo una captura válida registrada permite reclutarlos).'
    },

    // =========================================================================
    // ARCO 2 — EDÉN ROTO (MAGNETO · OESTE: WA / OR / ID / CA)
    // =========================================================================
    {
        id: 'm_mhm1',
        title: 'MHM1: EL REBAÑO PERDIDO',
        description: [
            'La lluvia de Washington es una cortina gélida que golpea el asfalto con un repiqueteo sordo. El aire aquí no huele a putrefacción; huele a vacío. No hay lucha, no hay gritos, no hay defensa. Tres asentamientos enteros han desaparecido. No han huido. Han marchado.',
            '«Las huellas apuntan al claro del bosque», susurra Black Widow por la radio. «Miles de pasos. Disciplinados. Registrad el sector. Si alguien sigue con vida, traedlo de vuelta».',
            'En el último búnker encontráis a un grupo de mutantes rodeando a una figura que les sonríe con una paz aterradora: El Reclutador. El fin no está viniendo a por ellos; ellos están yendo al encuentro del fin.'
        ],
        objectives: [
            { title: '1. Investigar el Éxodo', desc: 'Recoger las 4 Fichas de Objetivo Rojas repartidas en los 4 edificios de los asentamientos (+5 PX cada una).' },
            { title: '2. Interceptar el Claro del Umbral (EXIT)', desc: 'Al recoger el 4.º Objetivo Rojo se abre el Umbral Norte: terminar una ronda con todos los Héroes vivos en EXIT (sin enemigos) tras brotar El Heraldo.' },
            { title: '3. (Secundario) Apresar al Reclutador', desc: 'Terminar la misión llevando al Reclutador prisionero (1 Acción). Ventaja en MHM2: +1 Poder inicial para todos y anular 1 Control Mental de Emma Frost.' }
        ],
        setupInstructions: [
            'Losetas (2×2): 4V (NO), 9V (NE), 2V (SO), 8V (SE). Compatible con Core Box o X-Men Resistance.',
            'Héroes (START): Todos comienzan en el extremo Sur de la avenida central (entre 2V y 8V).',
            'Puntos de Aparición: Primer Spawn Rojo (1) en brazo Oeste (4V/2V), Spawn Rojo en brazo Este (9V/8V) y Spawn Verde (5–6 jug.) en Sur junto a START.',
            '4 Asentamientos: 4 Fichas de Objetivo Rojas en la sala más profunda de cada edificio (4V, 9V, 2V, 8V).',
            'Claro del Umbral (EXIT + Marcador Azul): En el extremo Norte (4V/9V), INACTIVO hasta recoger los 4 Objetivos Rojos (el marcador Azul indica dónde brota El Heraldo; NO es 3.er Spawn permanente).',
            'Punto A — El Reclutador: En el Cruce Central con 1 carta de Transeúnte especial (o Mystique), sin escolta inicial.'
        ],
        specialRules: [
            'El Éxodo Silencioso: Al final de cada Fase de Jugadores, si el Reclutador no ha sido apresado, avanza 1 Zona hacia el Norte (EXIT), ignorando y siendo ignorado por zombis.',
            'Apresar al Reclutador: 1 Acción de Interactuar en su Zona (+2 PX; sin tirada de Agarre). Traslado con riesgo de forcejeo (1 en 1d6 al inicio de Fase de Enemigos → 1 Herida). Si escapa por el Umbral abierto, la misión NO fracasa pero pierdes su ventaja en MHM2.',
            'El Despertar del Umbral y El Heraldo: Al recoger el 4.º Objetivo Rojo, EXIT se activa y brota El Heraldo (1 Héroe Zombi Mutante en 1–4 jug.; 2 en 5–6 jug. — Sustituto Caja Base: Héroe Zombi que NO esté en AESIR ni curado en el Búnker) en el marcador Azul del Norte.',
            'Marea del Umbral: Con el Umbral abierto, el nivel mínimo de Aparición pasa a ser AMARILLO.',
            'Segunda Oportunidad: Aplica la regla canónica de campaña.'
        ],
        location: { state: 'Washington', coordinates: [-120.5, 47.4] },
        threatLevel: 'MEDIA',
        type: 'STANDARD',
        alignment: 'ALIVE',
        prereqs: ['m_intro_0'],
        requirements: [],
        missionRole: 'PRIMARY',
        status: 'PUBLISHED',
        mapPosition: { x: 300, y: 560 },
        outcomeText: 'Corréis por el asfalto bajo el aguacero hasta el Claro del Umbral. Una brecha rosada y magnética rasga la noche mientras los supervivientes entran en fila.\n\nAntes de desaparecer, El Heraldo os mira con lucidez aterradora: «El Profeta nos ha enseñado el camino. En el Nuevo Edén no hay miedo. Solo una Ascensión unida bajo el hambre purificadora».\n\nDESBLOQUEO DE CAMPAÑA (OREGÓN): Las coordenadas residuales señalan las tres Casas de los Apóstoles: La Casa del Velo (MHM2), El Corredor del Umbral (MHM3 — Opcional) y La Casa del Caos (MHM4).'
    },
    {
        id: 'm_mhm2',
        title: 'MHM2: LA CASA DEL VELO (EMMA FROST)',
        description: [
            'Un viejo enclave de salones aristocráticos reconvertido en el primer santuario de Oregón. Antes de aterrizar el Quinjet, una voz fría y perfecta resuena dentro de vuestras cabezas: «Bienvenidos, reliquias. Aquí nadie grita. Aquí nadie recuerda el hambre».',
            'En la gran avenida os espera la Reina Blanca —el Primer Apóstol del Profeta—, flanqueada por civiles hipnotizados y un Vial del Suero Omega sujeto a su cintura. Su mente golpea vuestros pensamientos… y su piel se cristaliza en diamante puro.'
        ],
        objectives: [
            { title: '1. Quebrar a la Reina Blanca (3 Heridas)', desc: 'Infligir 3 Heridas a Emma Frost (Res 3, incapturable) explotando el ciclo Telepatía (Impares) ↔ Diamante (Pares). Al caer suelta el Vial.' },
            { title: '2. Recuperar el Suero y Evacuar (EXIT)', desc: 'Recoger el Vial de Cura donde cayó Emma (1 Acción sin enemigos) y evacuar todos los Héroes vivos por EXIT Sur. Recompensa: 1 Vial (Reserva Arco Magneto).' }
        ],
        setupInstructions: [
            'Losetas (2×2): 1V (NO), 5V (NE), 2R (SO), 9V rot. 180° (SE). Apóstol: Emma Frost (SG) / Sustituto Caja Base: Wasp o Captain Marvel Zombi con perfil de Emma Frost.',
            'Héroes (START / EXIT): Extremo Sur de la avenida central (entre 2R y 9V).',
            'Puntos de Aparición: Spawn Rojo 1 en brazo Oeste (2R), Spawn Rojo 2 en brazo Este (9V), Spawn Verde (5–6 jug.) en extremo Norte (1V/5V).',
            'Emma Frost (3 Heridas): En la avenida Norte (1V/5V) con ficha de dos caras (Telepatía Impares / Diamante Pares).',
            'Peones del Velo (2 Transeúntes Hipnotizados): En los vestíbulos enfrentados de 1V y 5V.',
            'Ventaja de MHM1 (si apresasteis al Reclutador): Cada Héroe empieza con +1 Poder y el equipo puede anular 1 vez el Control Mental de Emma.'
        ],
        specialRules: [
            'Doble Naturaleza — Rondas Impares (REINA TELEPÁTICA): Vulnerable normal (Res 3), pero en Línea de Visión bloquea el gasto de Poder y en su activación ejecuta Control Mental (fuerza a un Héroe en LdV a moverse o atacar a un aliado).',
            'Doble Naturaleza — Rondas Pares (FORMA DE DIAMANTE): Telepatía apagada (Poder libre), pero inmune a ataques ordinarios: solo recibe 1 Herida si el ataque gasta ≥2 Poder o si 2 Héroes distintos logran 3+ impactos en la misma Fase de Jugadores.',
            'Peones del Velo (Escudo Humano): Avanzan 1 Zona/ronda hacia Emma. Si hay un Peón en su Zona, absorbe la Herida de Emma. 1 Acción en su Zona despierta y evacua al Peón (+3 PX).',
            'Impacto en Campaña (Casa Obligatoria): Completar MHM2 desactiva el Sello del Velo y despeja la ruta hacia California (junto con MHM4).',
            'Segunda Oportunidad: Aplica la regla canónica de campaña.'
        ],
        location: { state: 'Oregon', coordinates: [-122.6, 44.3] },
        threatLevel: 'INTERMEDIA',
        type: 'STANDARD',
        alignment: 'ALIVE',
        prereqs: ['m_mhm1'],
        requirements: [],
        missionRole: 'PRIMARY',
        status: 'PUBLISHED',
        guaranteedCureVial: true,
        mapPosition: { x: 560, y: 440 },
        outcomeText: 'La piel de diamante de Emma Frost se resquebraja con un sonido cristalino sobre el mármol. La voz helada que oprimía vuestras sienes se apaga de golpe y los supervivientes recuperan el aliento.\n\nEl Primer Apóstol ha caído y el Vial del santuario entra en la Nevera Omega. El Sello del Velo queda desactivado permanentemente, despejando la niebla mental hacia California.'
    },
    {
        id: 'm_mhm3',
        title: 'MHM3: EL CORREDOR DEL UMBRAL (BESTIA OSCURA)',
        description: [
            'En un polígono industrial del interior, el antiguo genio mutante Hank McCoy —Bestia Oscura, Segundo Apóstol del Profeta— ha levantado un corredor de aceleradores magnéticos que abre portales de refuerzo hacia California.',
            'Al bajar del Quinjet, el extremo oeste de la avenida empieza a colapsar en relámpagos violetas: Bestia ha invertido el túnel para tragaros vivos desde atrás. Solo hay una regla: correr hacia el Este, volar las compuertas a puñetazos y abatir a Bestia antes del colapso.'
        ],
        objectives: [
            { title: '1. Romper las 2 Compuertas Blindadas', desc: 'Derribar en combate las 2 Puertas Rojas (Resistencia 3 y Resistencia 4) para abrir brecha hasta la Bóveda 6V.' },
            { title: '2. Abatir a Bestia Oscura y Recuperar el Vial', desc: 'Derrotar a Bestia Oscura (Res 3, incapturable) para apagar los Portales y recoger el Vial de Cura en 6V (1 Acción). Recompensa: 1 Vial (Opcional Arco Magneto).' },
            { title: '3. Escapar por EXIT (6V)', desc: 'Evacuar todos los Superhéroes vivos por EXIT (6V, sin enemigos).' }
        ],
        setupInstructions: [
            'Losetas (Fila Recta 1×4 — Formato Único): 1R (rot. -90°), 4R (0°), 3V (0°), 6V (rot. -90°). Apóstol: Bestia Zombi (SG) / Sustituto Caja Base: Deadpool o Captain America Zombi con perfil de Bestia Oscura.',
            'Héroes (START): Avenida Norte de 1R.',
            'Spawn Móvil Perseguidor: Primer Spawn Rojo (1) en borde Oeste de 1R (a vuestra espalda) + Spawn Verde (5–6 jug.) en calle Sur de 4R.',
            'Compuertas Blindadas: Puerta Roja 1 (Res 3) entre 3V y 6V; Puerta Roja 2 (Res 4) sellando la Bóveda 6V.',
            'Bóveda 6V: Bestia Oscura en el centro, 2.º Vial de Cura en sala Suroeste y EXIT en sala Sureste.'
        ],
        specialRules: [
            'La Marea del Umbral (Colapso cada 2 Rondas): Al final de R2, R4 y R6 colapsa la loseta más atrasada (1R → 4R → 3V) y el Spawn Rojo avanza al nuevo borde Oeste. Héroes atrapados sufren 1 Herida inevitable y son empujados hacia delante; enemigos pasan al nuevo Spawn.',
            'Compuertas Blindadas (Combate): Las 2 Puertas Rojas NO se abren con Interactuar; deben ser atacadas desde Zona adyacente logrando 3 impactos (Compuerta 1) o 4 impactos (Compuerta 2) en un ataque.',
            'Bestia Oscura — Agilidad Bestial (Res 3 · Incapturable): Ataques a Alcance 0 sufren -1 a los dados; si sobrevive a un ataque salta gratis 1 Zona adyacente dentro de 6V. Mientras viva, EXIT permanece bloqueado.',
            'Impacto en Campaña (Misión Opcional — Sello del Umbral): Completar MHM3 otorga 1 Vial (Opcional Arco Magneto) y APAGA permanentemente el Spawn Azul de refuerzo en MHMM1 y MHMM2.',
            'Segunda Oportunidad: Aplica la regla canónica de campaña.'
        ],
        location: { state: 'Oregon', coordinates: [-120.8, 43.9] },
        threatLevel: 'INTERMEDIA (OPCIONAL)',
        type: 'STANDARD',
        alignment: 'ALIVE',
        prereqs: ['m_mhm1'],
        requirements: [],
        missionRole: 'OPTIONAL',
        status: 'PUBLISHED',
        guaranteedCureVial: true,
        mapPosition: { x: 560, y: 560 },
        outcomeText: 'Las turbinas de los laboratorios estallan en una lluvia de chispas azules mientras Bestia Oscura cae sobre la consola. Con el Vial de la bóveda asegurado, saltáis al Quinjet justo cuando el túnel entero se hunde en el vacío magnético.\n\nARGUS confirma la desconexión: los portales de refuerzo de California (Spawn Azul en MHMM1 y MHMM2) se han apagado permanentemente.'
    },
    {
        id: 'm_mhm4',
        title: 'MHM4: LA CASA DEL CAOS (SCARLET WITCH)',
        description: [
            'El cielo sobre el sur de Oregón sangra luz magenta. Los tejados parecen respirar y las puertas se abren y cierran solas como si el barrio entero estuviera atrapado en una pesadilla.',
            'Dentro de la Mansión de la Grieta arde el corazón del resplandor rosado que abría los portales en Washington: Wanda Maximoff, la propia hija de Magneto, llorando lágrimas negras mientras desgarra la realidad para proteger el Edén de su padre.'
        ],
        objectives: [
            { title: '1. Cerrar la Grieta Escarlata (Doble Vía)', desc: 'Dentro de la Mansión de la Grieta (7V): (A) COMBATE — infligir 3 Heridas (Res 3) a Scarlet Witch (si muere, NO se desbloquea); o (B) SALVAR A WANDA — capturarla viva con Agarre (Res 3 = 6 fichas en la misma fase) y escoltarla a EXIT para ingresarla en la Cárcel ARGUS (curable con 1 Vial).' },
            { title: '2. Evacuar por EXIT (Norte)', desc: 'Con Scarlet Witch caída o apresada, terminar una ronda con todos los Superhéroes vivos en EXIT Norte (sin enemigos) para abrir el acceso a California.' }
        ],
        setupInstructions: [
            'Losetas (2×2): 4V (NO, rot. +90°), 9V (NE, rot. -90°), 2R (SO, 0°), 7V (SE, 0° — Mansión de la Grieta). Apóstol: Scarlet Witch Zombi (SG) / Sustituto Caja Base: Captain Marvel o Wasp Zombi con perfil de Wanda.',
            'Héroes (START / EXIT): Extremo Norte de la avenida central (entre 4V y 9V).',
            'Puntos de Aparición: Spawn Rojo 1 en Oeste (4V/2R), Spawn Rojo 2 en Este (9V/7V), Spawn Verde (5–6 jug.) en calle Sur junto a 2R.',
            'Scarlet Witch: En la escalinata central de 7V sosteniendo la Grieta Escarlata.'
        ],
        specialRules: [
            'El Dado del Caos (1d6 al final de cada Fase de Enemigos): (1–2) FRACTURA DE PUERTAS: se cierran todas las puertas abiertas (sin re-generar !) y el jugador inicial abre 1 gratis; (3–4) PROBABILIDAD CORRUPTA: hasta 2 Caminantes de la Zona más poblada mutan en Corredores; (5–6) SALTO ESCARLATA: los 2 Superhéroes más alejados intercambian Zonas al instante.',
            'Maldición de Probabilidad (Hex): Al atacar la Zona de Scarlet Witch, repite todos los dados que hayan sacado un 6.',
            'Impacto en Campaña: Al caer o ser capturada Wanda, la barrera de la Costa Oeste colapsa y desbloquea California (MHMM1 y MHMM2).',
            'Segunda Oportunidad: Aplica la regla canónica de campaña.'
        ],
        location: { state: 'Oregon', coordinates: [-118.5, 42.4] },
        threatLevel: 'DIFÍCIL',
        type: 'STANDARD',
        alignment: 'ALIVE',
        prereqs: ['m_mhm1'],
        requirements: [],
        missionRole: 'PRIMARY',
        status: 'PUBLISHED',
        mapPosition: { x: 560, y: 680 },
        outcomeText: 'Al romperse el hechizo de Wanda, el resplandor rosado del cielo se parte en mil fragmentos silenciosos. Si lograsteis inmovilizarla viva, los arneses de contención sellan la grieta mientras el Quinjet traslada a Wanda a la Cárcel de Seguridad del Búnker ARGUS (+ CAPTURA · 1 Vial para purificarla); si no hubo otra salida que abatirla, el silencio que queda sobre Oregón pesa como una sentencia.\n\nPor primera vez desde Washington, el horizonte hacia California aparece despejado, teñido del rojo oxidado de miles de toneladas de acero flotando sobre la costa. El camino hacia el Profeta está abierto: MHMM1 — El Bosque de Chatarra.'
    },
    {
        id: 'm_mhmm1',
        title: 'MHMM1: EL BOSQUE DE CHATARRA',
        description: [
            'La frontera de California ya no tiene árboles: solo un bosque retorcido de coches empalados en vertical, vigas de puentes y restos de Centinelas suspendidos a diez metros del suelo como una catedral de óxido.',
            'Una muralla magnética sella el acceso a la Catedral del Profeta. Aguantad la baliza de calibración en la estación central durante cuatro ciclos —o aprovechad la Mano de Centinela del almacén— mientras los edificios os cubren del pulso magnético.'
        ],
        objectives: [
            { title: '1. Calibrar la Baliza (4 Rondas — "King of the Hill")', desc: 'Mantener al menos 1 Superhéroe dentro de la estación central 3R (con 0 enemigos al final de la Fase de Jugadores) durante 4 Rondas para abrir EXIT.' },
            { title: '2. (Opcional) Mano de Centinela (6V)', desc: 'Gastar 1 Acción + 2 Poder en el almacén 6V para disparar el Cañón de Plasma: limpia Caminantes/Corredores en una calle entera y descuenta 1 Ronda de la Baliza (1 uso).' },
            { title: '3. Abrir Brecha hacia la Catedral (EXIT)', desc: 'Escapar todos los Superhéroes vivos por EXIT Norte (sin enemigos).' }
        ],
        setupInstructions: [
            'Losetas (2×2): 2V (NO, rot. -90°), 6V (NE, 0° — Almacén), 3R (SO, 0° — Estación Central), 8V (SE, rot. +90°).',
            'Reglas Activas: REGLAS MAGNETO (Pulso de Polaridad en calles + Sellos del Culto de MHM2/MHM3).',
            'Héroes (START) y EXIT: START al Sur de 3R; EXIT en el extremo Norte (2V/6V), bloqueado hasta completar 4 rondas de Baliza.',
            'Baliza (3R) y Mano de Centinela (6V): Baliza en 3R; Mano de Centinela (o ficha A en Core Box) dentro de 6V.',
            'Puntos de Aparición: Spawn Rojo 1 en Oeste (2V/3R), Spawn Rojo 2 en Este (8V), Spawn Verde (5–6 jug.) en 8V Sur y Spawn Azul en el Cruce Central (SOLO activo si NO completasteis MHM3).'
        ],
        specialRules: [
            'Pulso de Polaridad: Al final de cada Fase de Enemigos, 1d6 afecta a Héroes en CALLE: 1–3 atrae 1 Zona al centro; 4–6 repele 1 Zona al borde (1 Herida si choca contra pared/borde). Estar dentro de edificios protege completamente.',
            'Sello del Umbral (MHM3 Opcional): Si omitisteis MHM3, el Spawn Azul central permanece activo desde Ronda 1 (MHM2 es obligatoria y su sello ya está desactivado).',
            'Segunda Oportunidad: Aplica la regla canónica de campaña.'
        ],
        location: { state: 'California', coordinates: [-121.3, 38.4] },
        threatLevel: 'DIFÍCIL',
        type: 'STANDARD',
        alignment: 'ALIVE',
        prereqs: ['m_mhm2', 'm_mhm4'],
        requirements: [],
        missionRole: 'PRIMARY',
        status: 'PUBLISHED',
        mapPosition: { x: 820, y: 560 },
        outcomeText: 'La cuarta descarga de la baliza rasga el muro de chatarra con un estruendo ensordecedor. Coches y vigas se desploman abriendo un corredor humeante entre el acero retorcido.\n\nAl otro lado se alza intacta una vieja catedral rodeada de siluetas inmóviles. Flotando entre relámpagos púrpuras, un anciano con casco carmesí extiende los brazos para recibiros: MHMM2 — El Evangelio del Hambre.'
    },
    {
        id: 'm_mhmm2',
        title: 'MHMM2: EL EVANGELIO DEL HAMBRE (MAGNETO)',
        description: [
            'Las puertas de roble de la Catedral saltan en astillas antes de que las toquéis. Sobre el altar dorado flota Erik Lehnsherr —Magneto, el Profeta del Metal—, con el rostro demacrado por la necrosis pero la mirada tan indomable como siempre.',
            '«Nosotros no somos cadáveres: somos la evolución definitiva. Y mientras estos tres pilares sostengan mi santuario, ningún arma mortal podrá tocarme». A su lado brilla el 3.º Vial del Suero Omega.'
        ],
        objectives: [
            { title: '1. Derribar los 3 Pilares Magnéticos (Combate)', desc: 'Destruir en combate los 3 Pilares (Resistencia 3 cada uno, +3 PX c/u) en 4R, 1R y 5R para colapsar la Cúpula de Magneto.' },
            { title: '2. Abatir al Profeta del Metal (3 Heridas · Res 4)', desc: 'Infligir 3 Heridas a Magneto atravesando Fase 1 (Escudo del Profeta) y Fase 2 (La Ira del Mártir).' },
            { title: '3. Recuperar el Vial y Evacuar (EXIT)', desc: 'Recoger el Vial de Cura del altar de la Catedral (1 Acción) y escapar todos por EXIT Sur. Recompensa: 1 Vial (Cierre Arco Magneto).' }
        ],
        setupInstructions: [
            'Losetas (2×2): 4R (NO), 9R (NE — La Catedral), 1R (SO), 5R (SE). Jefe Único: Magneto (X-Men Resistance) / Sustituto Core Box: Iron Man o Hulk Zombi con perfil de Jefe Magneto.',
            'Reglas Activas: REGLAS MAGNETO + Ficha de Jefe Único Magneto (validada en simulador: 27% 4p / 41% 6p).',
            'Héroes (START / EXIT): Avenida Sur central (entre 1R y 5R).',
            'Magneto y 3.º Vial (9R): Magneto (3 Heridas · Res 4 con Cúpula / Res 3 al caer los 3 Pilares · Incapturable) en el altar de 9R junto al Vial.',
            '3 Pilares Magnéticos: 3 Fichas Rojas interiores en 4R, 1R y 5R (Resistencia 3 cada una).',
            'Puntos de Aparición: Spawn Rojo 1 en Oeste (4R/1R), Spawn Rojo 2 en Este (9R/5R), Spawn Verde (5–6 jug.) en 4R Norte y Spawn Azul en Norte central (SOLO activo si NO completasteis MHM3).'
        ],
        specialRules: [
            'Magneto — Fase 1 (Escudo del Profeta · 3 Heridas · Res 4 / Res 3 sin Pilares · Incapturable): 2 Acciones mientras defiende el Altar, inmune a ataques a distancia hasta destruir los 3 Pilares; Atracción del Profeta (arrastra 1 Héroe a Alcance 1–2 hacia su Zona).',
            'Magneto — Fase 2 (La Ira del Mártir — al quedar con 1 Herida): Cúpula cae (Res 3), gana 3 Acciones (2 Heridas c/u) y desata Tormenta de Acero (pulso adicional sobre Héroes en calle en LdV).',
            'REGLAS MAGNETO: Pulso de Polaridad activo en calles y Sello del Umbral según si se completó MHM3.',
            'Segunda Oportunidad: Aplica la regla canónica de campaña.'
        ],
        location: { state: 'California', coordinates: [-117.6, 34.0] },
        threatLevel: 'EXTREMA (JEFE DE ARCO)',
        type: 'BOSS_MAGNETO',
        alignment: 'ALIVE',
        prereqs: ['m_mhmm1'],
        requirements: [],
        missionRole: 'PRIMARY',
        status: 'PUBLISHED',
        guaranteedCureVial: true,
        mapPosition: { x: 1080, y: 560 },
        outcomeText: 'El casco carmesí rueda por las escaleras del altar con un eco metálico. Antes de apagarse, Erik Lehnsherr alza la vista hacia el techo roto: si Wanda fue capturada o purificada, exhala un alivio casi humano («…al menos ella vive…»); si cayó en Oregón, su último susurro se quiebra en culpa («…perdóname, Wanda»).\n\nToda la chatarra suspendida sobre California se desploma a la vez. El Edén Roto ha terminado y el Vial del altar queda asegurado en la Nevera Omega.\n\nEn el púlpito halláis los comunicadores cifrados del Acuerdo de los Tres Tronos: grabaciones del pacto original que revelan hasta qué punto Fisk y Doom despreciaban el fanatismo de Erik mientras tejían sus propios imperios.'
    },

    // =========================================================================
    // ARCO 3 — DOOMSBERG / NUEVA LATVERIA (DOCTOR DOOM · SURESTE)
    // =========================================================================
    {
        id: 'm_mhd1',
        title: 'MHD1: LA VISIÓN DEL SAGRARIO (DOOM FASE I)',
        description: [
            'Entrar en Doomsberg no se parece a nada del resto del país: avenidas barridas, cadáveres patrullando en filas militares y drones blindados de Latveria zumbando en las nubes.',
            'Detrás de una barrera azul impenetrable en el Relé del Sagrario de la frontera norte, suspendido entre cadenas doradas, está Doctor Strange —o más bien su proyección astral cautiva, canalizada en directo desde la Ciudadela Central del sur para sostener la cúpula de Nueva Latveria. Antes de poder retroceder, una figura de capa verde y acero bruñido aterriza en el cruce central: «Doom desea medir vuestra valía personalmente».'
        ],
        objectives: [
            { title: '1. Escanear la Proyección de Strange (LdV)', desc: 'Alcanzar la calle del Punto de Escaneo frente a 7V (sin enemigos) y gastar 1 Acción para rastrear la señal hacia el sur y triangular los 2 Anclajes que retienen su cuerpo físico (+5 PX).' },
            { title: '2. Abatir a Doom Fase I (El Observador)', desc: 'Derrotar a Doctor Doom — Fase I (Resistencia 4) para abrir el paso y descargar su módulo táctico.' },
            { title: '3. Recuperar el 1.º Vial (3R) y Evacuar', desc: 'Recoger el 1.º Vial de Cura en 3R (1 Acción) y escapar todos por EXIT Norte. Recompensa: 1 Vial (1/4 Arco Doom).' }
        ],
        setupInstructions: [
            'Losetas (2×2): 4V (NO, rot. +90°), 9V (NE, rot. -90°), 3R (SO, 0°), 7V (SE, 0° — Relé del Sagrario). 100% Caja Base (Sustituto Doom: Iron Man o Hulk Zombi con perfil Doom I–IV).',
            'Héroes (START / EXIT): Extremo Norte de la avenida central (entre 4V y 9V).',
            'Proyección de Doctor Strange (7V — Intocable aún): Strange (proyección astral cautiva) dentro de 7V tras 1 Puerta Azul CERRADA e INDESTRUCTIBLE en esta misión. Marca la calle frente a 7V como Punto de Escaneo.',
            '1.º Vial (3R) y Doom Fase I (Centro): Vial en estación 3R; Doctor Doom Fase I (Doombot Observador, Res 4) en el Cruce Central.',
            'Puntos de Aparición: Spawn Rojo 1 en Oeste (4V/3R), Spawn Rojo 2 en Este (9V/7V), Spawn Verde (5–6 jug.) en 3R Sur.'
        ],
        specialRules: [
            'Doctor Doom — Fase I: El Observador (Res 4 · Incapturable): HABILIDAD I (Armadura de Latveria) — ataca con Rayos a Alcance 0–1 (1 Herida); mientras haya al menos 1 Bruto (Doombot) en su Zona, Doom es el último en Prioridad de Objetivos (Escudo Doombot).',
            'Barrera del Sagrario: La Puerta Azul de 7V no puede abrirse ni atacarse aún en MHD1.',
            'Segunda Oportunidad: Aplica la regla canónica de campaña.'
        ],
        location: { state: 'Tennessee', coordinates: [-86.6, 35.8] },
        threatLevel: 'MEDIA',
        type: 'STANDARD',
        alignment: 'ALIVE',
        prereqs: ['m_intro_0'],
        requirements: [],
        missionRole: 'PRIMARY',
        status: 'PUBLISHED',
        guaranteedCureVial: true,
        mapPosition: { x: 300, y: 840 },
        outcomeText: 'Cuando el último golpe parte el pecho de Doom no brota sangre, sino chispas verdes y servomotores rotos: era un Doombot de reconocimiento. Su voz grabada retumba fría: «Datos de combate registrados. La próxima vez no cometeréis el error de sobrevivir».\n\nAl completar el escaneo, ARGUS confirma la verdad: el Strange tras la barrera es una proyección astral sólida drenada desde el cuerpo físico real de Stephen en la Ciudadela de Florida. Antes de desvanecerse, la proyección señala los planos descargados por ARGUS: los dos anclajes que alimentan su prisión al sur son La Bóveda Baxter en Alabama (MHD2) y El Nexo Arcano en Georgia (MHD3).'
    },
    {
        id: 'm_mhd2',
        title: 'MHD2: LA BÓVEDA BAXTER (DOOM FASE II)',
        description: [
            'El primer anclaje no es magia: es pura ciencia robada. Doom desmontó los laboratorios del Edificio Baxter de Reed Richards y los reconstruyó en Doomsberg. Allí guarda una reserva sellada de Viales del Suero Omega… y los servidores secuestrados del Protocolo Purga de S.H.I.E.L.D.',
            '«Era él», confirma Natasha leyendo el pulso orbital. «Doom reprogramó nuestros satélites para limpiar el tablero. Aguantad tres rondas dentro de la bóveda mientras borro sus servidores y voláis el anclaje de Reed».'
        ],
        objectives: [
            { title: '1. Destruir el 1.º Anclaje Tecnológico (3V)', desc: 'Derribar en combate el Anclaje interior de 3V (Resistencia 4; +5 PX) para debilitar la prisión de Strange y desbloquear la Puerta Azul de la Bóveda 6V.' },
            { title: '2. Aguantar la Bóveda ("Hold the Vault" — 3 Rondas)', desc: 'Mantener al menos 1 Superhéroe dentro de la Bóveda 6V (con 0 enemigos al final de la Fase de Jugadores) durante 3 Rondas para sabotear el Protocolo Purga y extraer 2 Viales de Cura.' },
            { title: '3. Escapar por EXIT (Sur)', desc: 'Evacuar todos los Héroes vivos por EXIT Sur (sin enemigos). Recompensa: +2 Viales de Cura (se añaden automáticamente a la Nevera Omega en una sola concesión).' }
        ],
        setupInstructions: [
            'Losetas (2×2): 3V (NO, rot. 180° — Laboratorios Baxter), 6V (NE, rot. +90° — La Bóveda), 1R (SO, 0°), 5R (SE, 0°). Opcional: Ascensor Baxter (F4) / Base: Puerta Azul.',
            'Héroes (START / EXIT): Extremo Sur de la avenida central (entre 1R y 5R).',
            'Bóveda 6V y Anclaje 1 (3V): Puerta Azul sellando 6V (consola Protocolo Purga + 2 Viales); 1.º Anclaje Tecnológico (Res 4) dentro de 3V.',
            'Doom Fase II (Centro): Doctor Doom Fase II (Doombot Táctico Adaptado, Res 4) en el Cruce Central.',
            'Puntos de Aparición: Spawn Rojo 1 en Oeste (3V/1R), Spawn Rojo 2 en Este (6V/5R), Spawn Verde (5–6 jug.) en 1R Suroeste.'
        ],
        specialRules: [
            'Doctor Doom — Fase II: El Adaptado (Res 4 · Incapturable): Conserva HABILIDAD I (Rayos 0–1 + Escudo Doombot) y SUMA HABILIDAD II (Protocolo de Adaptación): (a) al eliminar un Bruto/Doombot, 1d6: con 5–6 explota infligiendo 1 Herida a todos los Héroes en su Zona; (b) en cada Fase Final, todas las cartas de ¡Activación Extra! descartadas se barajan de nuevo en el mazo de Aparición.',
            'Segunda Oportunidad: Aplica la regla canónica de campaña.'
        ],
        location: { state: 'Alabama', coordinates: [-86.9, 32.6] },
        threatLevel: 'DIFÍCIL',
        type: 'STANDARD',
        alignment: 'ALIVE',
        prereqs: ['m_mhd1'],
        requirements: [],
        missionRole: 'PRIMARY',
        status: 'PUBLISHED',
        guaranteedCureVial: true,
        mapPosition: { x: 560, y: 840 },
        outcomeText: 'El servidor local del Protocolo Purga en la Bóveda Baxter arde en humo negro; la red satelital pasa a modo de emergencia obedeciendo únicamente a la señal maestra del Salón del Trono de Doom. En vuestras manos brillan dos Viales intactos del Suero Omega —el mayor botín de toda la campaña.\n\nEntre las ruinas de 3V halláis una grabación final de Reed Richards: «Victor no quiere curar la Tierra… quiere desgarrar la membrana entre realidades usando a Stephen Strange para convertirse en dios de un mundo remendado. Detened el Nexo Arcano». Próximo objetivo: MHD3 — El Nexo Arcano.'
    },
    {
        id: 'm_mhd3',
        title: 'MHD3: EL NEXO ARCANO (DOOM FASE III)',
        description: [
            'Una grieta vertical de luz esmeralda vibra sobre dos torres enfrentadas que canalizan la magia extraída de Doctor Strange hacia la ciudadela de Victor Von Doom.',
            'Los dos conductos arcanos están entrelazados en espejo: si destruís uno solo, el opuesto lo regenera al instante. Tendréis que dividir el escuadrón y colapsar las dos salas exactamente al mismo tiempo mientras el Hechicero de Hierro absorbe vuestro poder.'
        ],
        objectives: [
            { title: '1. Sobrecarga Simultánea del 2.º Anclaje', desc: 'En la MISMA Fase de Jugadores, tener al menos 1 Héroe en Nexo Oeste (7V) y 1 en Nexo Este (1V), ambos con 0 enemigos en su sala, gastando 1 Acción cada uno para colapsar el Anclaje Místico (+5 PX c/u).' },
            { title: '2. Evacuar por EXIT (Sur)', desc: 'Una vez colapsado el Nexo Arcano, evacuar todos los Superhéroes vivos por EXIT Sur (sin enemigos) para dejar vulnerable la prisión de Strange en MHD4.' }
        ],
        setupInstructions: [
            'Losetas (2×2): 7V (NO, rot. 180° — Nexo Oeste), 1V (NE, rot. -90° — Nexo Este), 2R (SO, 0°), 8V (SE, rot. +90°). 100% Caja Base.',
            'Héroes (START / EXIT): Extremo Sur de la avenida central (entre 2R y 8V).',
            '2 Salas del Nexo: Sala central de 7V y salón principal de 1V (sobrecarga simultánea obligatoria).',
            'Doom Fase III (Centro): Armadura Arcana de Doom — Fase III (Proyección Remota del Hechicero de Hierro, Res 5) en el Cruce Central.',
            'Puntos de Aparición: Spawn Rojo 1 en Oeste (7V/2R), Spawn Rojo 2 en Este (1V/8V), Spawn Verde (5–6 jug.) en calle Sur junto a START.'
        ],
        specialRules: [
            'Doctor Doom — Fase III: Armadura Arcana Remota (Res 5 · Incapturable): Proyección arcana pilotada a distancia desde la Ciudadela (sin cuerpo físico dentro). Conserva HABILIDAD I (Rayos 0–1 + Escudo Doombot) y HABILIDAD II (Doombots explosivos 5–6 + Activaciones Extra recicladas) y SUMA HABILIDAD III (Drenaje Arcano): al inicio de su activación, cada Héroe a Alcance 0–1 pierde 1 Poder y el grupo de zombis más cercano en Zona adyacente avanza gratis 1 Zona hacia Doom.',
            'Reinicio si falla la Sincronización: Si solo 1 sala realiza la Acción sin la opuesta en la misma Fase de Jugadores, el circuito se regenera al final de la ronda.',
            'Segunda Oportunidad: Aplica la regla canónica de campaña.'
        ],
        location: { state: 'Georgia', coordinates: [-83.2, 32.7] },
        threatLevel: 'DIFÍCIL',
        type: 'STANDARD',
        alignment: 'ALIVE',
        prereqs: ['m_mhd2'],
        requirements: [],
        missionRole: 'PRIMARY',
        status: 'PUBLISHED',
        mapPosition: { x: 820, y: 840 },
        outcomeText: 'Las dos torres estallan al unísono en un relámpago verde. La Armadura Arcana vacía se desintegra en una onda de retroceso mientras la voz real de Victor retumba desde la ciudadela interior: «Suficiente. Habéis ganado el honor de morir ante el verdadero Victor Von Doom».\n\nEn el cielo, los sellos alrededor de Doctor Strange caen uno tras otro. Todo termina en el Salón del Trono: MHD4 — El Dios de las Cenizas.'
    },
    {
        id: 'm_mhd4',
        title: 'MHD4: EL DIOS DE LAS CENIZAS (DOOM FASE IV)',
        description: [
            'El Salón del Trono de Doomsberg arde bajo una tormenta imposible. Sobre la cúpula partida, la grieta multiversal ya tiene el tamaño de un estadio y a través de ella se vislumbran fragmentos de otros mundos fundidos en acero y ceniza.',
            'Al oeste espera el verdadero Victor Von Doom con el 4.º Vial del arco de Doomsberg; al este, por fin ante vosotros, el cuerpo físico real de Doctor Strange lucha por mantenerse consciente detrás del último sello debilitado. «¡Arrodillaos ante el Dios Emperador… o desapareced con la Tierra-616!»'
        ],
        objectives: [
            { title: '1. (Opcional Vital) Rescatar a Doctor Strange (7V)', desc: 'Gastar 3 puntos de Poder en total en la Puerta Azul de 7V en la misma ronda para liberar a Strange: se une a la batalla, ANULA el Drenaje Arcano y REDUCE la Resistencia de Doom de 5 a 4.' },
            { title: '2. Destronar al Verdadero Doctor Doom (3 Heridas)', desc: 'Infligir 3 Heridas al Verdadero Doctor Doom (Res 5 — o Res 4 con Strange libre) superando sus 4 Habilidades acumulativas.' },
            { title: '3. Recuperar el 4.º Vial de Doomsberg y Evacuar (3R)', desc: 'Recoger el 4.º Vial del arco en 5V (1 Acción) y escapar todos por EXIT en 3R. Recompensa: 4.º Vial (4/4 Arco Doom) + Fin del Protocolo Purga.' }
        ],
        setupInstructions: [
            'Losetas (2×3 — Gran Ciudadela Final): Norte 5V (rot. +90° — Salón del Trono) y 7V (rot. 180° — Prisión de Strange); Centro 1R (0°) y 6R (180°); Sur 3R (0° — START/EXIT) y 4R (0°). 100% Caja Base.',
            'Héroes (START / EXIT): Estación 3R.',
            'El Verdadero Doctor Doom (5V) y 4.º Vial: Doom Fase IV (3 Heridas · Res 5 · Incapturable) en el Salón del Trono 5V junto al 4.º Vial del arco.',
            'Rescate de Doctor Strange (7V): Strange dentro de 7V tras 1 Puerta Azul cerrada (sello final).',
            'Puntos de Aparición: Spawn Rojo 1 en Oeste (5V/1R), Spawn Rojo 2 en Este (7V/6R), Spawn Verde (5–6 jug.) en 4R Noreste.'
        ],
        specialRules: [
            'El Verdadero Doctor Doom — Fase IV (3 Heridas · Res 5 [4 con Strange] · Incapturable): Reúne HABILIDAD I (Rayos 0–1 + Escudo Doombot), HABILIDAD II (Doombots explosivos 5–6 + Activaciones Extra recicladas), HABILIDAD III (Drenaje Arcano — ANULADA al rescatar a Strange) y DESBLOQUEA HABILIDAD IV (La Voluntad del Soberano — al quedar con 1 Herida): 2 Acciones por Fase de Enemigos, ataques de 2 Heridas a Alcance 0–1 y sella 1 puerta abierta al final de cada ronda.',
            'Doctor Strange Rescatado: Entra en juego con 3 Salud y 2 Poder usando su carta oficial (o 2 Acciones gratis al final de la Fase de Jugadores si ya sois 6) y se une permanentemente al roster del Búnker.',
            'Segunda Oportunidad: Aplica la regla canónica de campaña.'
        ],
        location: { state: 'Florida', coordinates: [-81.4, 28.1] },
        threatLevel: 'EXTREMA (JEFE DE ARCO)',
        type: 'BOSS_DOOM',
        alignment: 'ALIVE',
        prereqs: ['m_mhd3'],
        requirements: [],
        missionRole: 'PRIMARY',
        status: 'PUBLISHED',
        guaranteedCureVial: true,
        mapPosition: { x: 1080, y: 840 },
        outcomeText: 'El golpe final parte la máscara de hierro por la mitad. Con la caída de Victor Von Doom, las consolas de Doomsberg colapsan y una señal limpia recorre todo el continente: el Protocolo Purga global de S.H.I.E.L.D. se ha apagado para siempre (solo quedarán subrutinas locales desconectadas en bases aisladas).\n\nAseguráis el 4.º Vial de Doomsberg (4/4 del arco) y el Sureste queda libre bajo balizas ARGUS.\n\nAVISO DE DOCTOR STRANGE (SEMILLA DE BATTLEWORLD): Mientras el Quinjet despega, Doctor Strange contempla el cielo nocturno donde acaba de cerrarse la herida verde: «Hemos cerrado su grieta… pero estuvo abierta siete segundos. Lo suficiente para que algo al otro lado nos viera. Caiga o no el resto de la Tríada, esto no habrá terminado: Doom solo estaba llamando a la puerta de Battleworld».'
    },

    // =========================================================================
    // MISIÓN ESPECIAL DE CONTENCIÓN GAMMA — HULK (CERRADA Y VALIDADA EN SIMULADOR)
    // =========================================================================
    {
        id: 'm_hulk_gamma',
        title: 'MH-GAMMA: EL PACIENTE CERO (CONTENCIÓN DE HULK)',
        description: [
            'En el corazón de las Tierras Baldías resuenan los impactos sísmicos del origen de todo: Bruce Banner. Hulk Zombi no gobierna ningún imperio; es una catástrofe andante cuya sangre gamma quema cualquier dosis simple del Suero Omega.',
            'Natasha ha localizado dos balizas de auxilio de Superhéroes Vivos atrapados en el cráter de contención mientras el coloso merodea la zona. Recuperad el Maletín de 3 Cargas Sedantes del laboratorio 3V, rescatad a los 2 supervivientes y sedad al Paciente Cero en tres fases para trasladarlo a la Cárcel del Búnker ARGUS.'
        ],
        objectives: [
            { title: '1. Recuperar el Maletín Sedante (3V) y Rescatar a 2 Superhéroes Vivos', desc: 'Recoger el Maletín de 3 Cargas Sedantes en 3V (1 Acción) y despejar los 2 refugios opuestos (2V Puerta Azul y 9R Puerta Verde) para liberar hasta 2 Superhéroes Vivos (los que evacuen vivos se unen al Escuadrón AESIR).' },
            { title: '2. Contener y Capturar a Hulk (3 Cargas Sedantes)', desc: 'Hulk (Res 5 · Inmune a muerte normal) debe ser aturdido (5+ impactos en un ataque o 6 impactos/fichas acumuladas en la misma Fase) para inyectarle 1 Carga Sedante a Alcance 0, repitiendo 3 veces (1/3 → 2/3 → 3/3).' },
            { title: '3. Evacuar por EXIT (3R) y Purificar en el Búnker (3 Viales)', desc: 'Al aplicar la 3.ª carga, Hulk cae inconsciente y se abre EXIT (3R). HULK (Z) ingresa automáticamente en la Cárcel del Búnker: inyectarle 3 Viales Omega dispara el Ritual de Cura Genética (+ hasta 2 Héroes Vivos rescatados).' }
        ],
        setupInstructions: [
            'Losetas (2×3 · 100% Caja Base · validada en simulador: 45% 4p / 59% 6p): Norte 2V (Refugio Héroe 1 tras Puerta Azul) y 8V; Centro 6V y 3V (Maletín de 3 Cargas Sedantes); Sur 3R (START / EXIT) y 9R (Refugio Héroe 2 tras Puerta Verde).',
            'Hulk Zombi (Paciente Cero · Punto A): En la Avenida Central (entre 6V y 3V). Miniatura: Hulk Zombi (Core Box).',
            'Puntos de Aparición: 2 Spawns Rojos en Norte (2V/8V) y Este (3V/9R) + 1 Spawn Azul en Oeste (2V/6V, se activa SOLO tras la Carga Sedante 2/3) + 1 Spawn Verde (5–6 jug.) en Sur (3R/9R).',
            'Purificación en el Búnker: Al completar esta misión, HULK (Z) entra automáticamente en la Cárcel de Seguridad del Búnker ARGUS (requiere 3 Viales disponibles en la Nevera Omega para curarlo).'
        ],
        specialRules: [
            'Paciente Cero (Hulk · Res 5 · 3 Cargas Sedantes): No muere por daño convencional. Una vez recogido el Maletín de 3V, cuando un ataque alcanza 5+ impactos (o el equipo acumula 6 impactos/fichas de Agarre en la misma Fase de Jugadores), Hulk queda Aturdido hasta final de fase para inyectarle 1 Carga Sedante (1 Acción a Alcance 0).',
            'Onda Expansiva Gamma (tras Carga 1/3 y 2/3): Al recibir Carga 1/3 o 2/3, Hulk ruge y salta 2 Zonas hacia el Héroe más cercano, infligiendo 1 Herida al Héroe más próximo en su Zona. Tras la Carga 2/3, se enciende el Spawn Azul (Oeste) y el nivel mínimo pasa a AMARILLO.',
            'Rescate en Fuego Cruzado: Los 2 Superhéroes Vivos rescatados en 2V y 9R apoyan con +1 dado en combate al escuadrón y se incorporan permanentemente al Búnker si sobreviven y evacuan por EXIT.',
            'Sustituto Caja Base: Si no poseéis la miniatura/carta de Hulk Vivo (Stretch Goals), Bruce Banner se une al Búnker como Científico Jefe (1 repetición gratuita de carta de Aparición por misión).'
        ],
        location: { state: 'Kansas', coordinates: [-98.5, 39.2] },
        threatLevel: 'EXTREMA (3 VIALES)',
        type: 'BOSS_HULK',
        alignment: 'ALIVE',
        prereqs: ['m_intro_0'],
        requirements: [],
        missionRole: 'OPTIONAL',
        status: 'PUBLISHED',
        mapPosition: { x: 560, y: 660 },
        outcomeText: 'La tercera carga sedante tumba finalmente al coloso entre nubes de vapor gamma. Los arneses magnéticos del transporte pesado aseguran a Hulk Zombi mientras los dos Superhéroes rescatados cubren el perímetro de extracción.\n\nLas Tierras Baldías quedan en silencio por primera vez desde el Día Cero. HULK (Z) queda confinado en la Cárcel de Seguridad del Búnker ARGUS: cuando reunáis 3 Viales del Suero Omega en la Nevera, podréis activar el Ritual de Cura Genética para recuperar a Bruce Banner para el Escuadrón AESIR.'
    },

    // =========================================================================
    // BASES S.H.I.E.L.D. OPCIONALES (SH01–SH12 · 3 POR TERRITORIO · NO HISTORIA)
    // =========================================================================
    {
        id: 'm_sh01',
        title: 'SH01: PUESTO ALPHA — EL REFUGIO SELLADO',
        description: [
            'Un búnker subterráneo de enlace de S.H.I.E.L.D. sellado desde el Día Cero emite un pulso SOS intermitente. Los sensores de ARGUS detectan 1 firma vital humana atrapada en la sala de comunicaciones rodeada de hordas.',
            'El sistema de soporte vital falla en cinco ciclos: abrid las compuertas de seguridad y sacad al agente con vida antes de que se corte el oxígeno.'
        ],
        objectives: [
            { title: '1. Romper el Sellado', desc: 'Abrir las 2 puertas de seguridad blindadas (2 Acciones o 1 Acción con 4+) antes del final de la Ronda 5.' },
            { title: '2. Rescatar al Superhéroe Vivo', desc: 'Alcanzar al Superhéroe Vivo atrapado en la sala interior y evacuarlo junto al escuadrón por EXIT (sin enemigos).' },
            { title: '3. Botín Posible (Base S.H.I.E.L.D.)', desc: 'Superhéroe Vivo al roster AESIR (si evacua vivo) + 25% probabilidad de Vial Omega en botiquín de emergencia.' }
        ],
        setupInstructions: [
            'Losetas (2×2): 5V, 8V, 1R, 4R (100% Caja Base · ~35 min).',
            'Héroes (START / EXIT): Extremo Sur de la avenida central.',
            'Superhéroe Atrapado: Elige al azar 1 Superhéroe Vivo disponible de tus cajas (no bloqueado por historia) en la sala más profunda de 5V tras 2 puertas de seguridad.',
            'Puntos de Aparición: 2 Spawns Rojos en laterales Oeste y Este (+1 Spawn Verde en 5–6 jug.).'
        ],
        specialRules: [
            'Fallo de Soporte Vital (5 Rondas): Si al final de la Ronda 5 no se ha abierto la sala interior de 5V, el agente atrapado perece y se pierde el rescate (podéis evacuar igualmente).',
            'Superhéroe Rescatado: Al abrir su sala, escoltadlo hasta EXIT como Transeúnte especial (o con su carta); si sobrevive, añádelo al Escuadrón AESIR en el Búnker.',
            'Base S.H.I.E.L.D. Opcional: 25% de probabilidad de Vial al reportar éxito (tope global 15/15). Segunda Oportunidad activa.'
        ],
        location: { state: 'Connecticut', coordinates: [-72.7, 41.6] },
        threatLevel: 'MEDIA (OPCIONAL)',
        type: 'SHIELD_BASE',
        alignment: 'ALIVE',
        prereqs: ['m_intro_0'],
        requirements: [],
        missionRole: 'OPTIONAL',
        status: 'PUBLISHED',
        cureVialChance: 25,
        mapPosition: { x: 180, y: 120 },
        outcomeText: 'Las compuertas del Puesto Alpha se cierran tras vuestro paso mientras el Quinjet despega entre ráfagas de humo.\n\nARGUS registra el inventario recuperado del refugio. Si el Superhéroe atrapado logró evacuar con vida, regístralo en el Búnker ARGUS (+ AÑADIR) para sumarlo al Escuadrón AESIR.'
    },
    {
        id: 'm_sh02',
        title: 'SH02: CONVOY OMEGA-4 — PUENTE COLAPSADO',
        description: [
            'Un transporte blindado de S.H.I.E.L.D. que evacuaba muestras del Edificio Baxter quedó volcado a mitad de un viaducto atestado de Corredores.',
            'No hay supervivientes a bordo, pero tres cajas fuertes criogénicas siguen emitiendo señal débil sobre el asfalto. Entrad, forzadas todas las que podáis y salid corriendo antes de que la horda cierre el viaducto.'
        ],
        objectives: [
            { title: '1. Saquear las Cajas Fuertes', desc: 'Forzar las 3 Fichas de Objetivo Rojas repartidas a lo largo del viaducto (1 Acción cada una sin enemigos; +5 PX).' },
            { title: '2. Regresar al Quinjet (EXIT)', desc: 'Volver a la zona START/EXIT antes de quedar cercados por el Spawn trasero.' },
            { title: '3. Botín Posible (Base S.H.I.E.L.D.)', desc: '65% de probabilidad de hallar 1 Vial Omega intacto al abrir las 3 cajas (sin rescate de héroes).' }
        ],
        setupInstructions: [
            'Losetas (Fila Recta 1×3): 1R, 4R, 3R (100% Caja Base · ~35 min).',
            'Héroes (START / EXIT): Extremo Oeste de 1R.',
            '3 Cajas Fuertes del Convoy: 1 Ficha Roja en cada loseta a lo largo de la avenida central.',
            'Puntos de Aparición: 1 Spawn Rojo en extremo Este de 3R + 1 Spawn Rojo trasero en 1R que se activa al abrir la 1.ª Caja Fuerte (+ Spawn Verde en 5–6 jug.).'
        ],
        specialRules: [
            'Alarma del Viaducto: En cuanto se recoge la 1.ª Caja Fuerte, se activa permanentemente el Spawn Rojo trasero a vuestra espalda.',
            'Extracción Táctica: Si os veis superados tras recoger 1 o 2 cajas, podéis evacuar por EXIT, aunque las probabilidades de hallar un cilindro intacto caen drásticamente.',
            'Base S.H.I.E.L.D. Opcional: 65% de probabilidad de Vial al reportar éxito (tope global 15/15). Segunda Oportunidad activa.'
        ],
        location: { state: 'Maryland', coordinates: [-76.6, 39.0] },
        threatLevel: 'DIFÍCIL (OPCIONAL)',
        type: 'SHIELD_BASE',
        alignment: 'ALIVE',
        prereqs: ['m_intro_0'],
        requirements: [],
        missionRole: 'OPTIONAL',
        status: 'PUBLISHED',
        cureVialChance: 65,
        mapPosition: { x: 240, y: 210 },
        outcomeText: 'El viaducto tiembla bajo decenas de pasos rápidos mientras la rampa del Quinjet se cierra con las cajas criogénicas a bordo.\n\nAl forzar los sellos de titanio en vuelo, Natasha inspecciona el estado térmico de los cilindros del Convoy Omega-4.'
    },
    {
        id: 'm_sh03',
        title: 'SH03: CELDA DE CONTENCIÓN B-12',
        description: [
            'Una instalación clandestina de contención metahumana de S.H.I.E.L.D. ha perdido la energía principal. Los pasillos interiores están a oscuras y una cámara de seguridad captó a un Héroe Zombi desorientado vagando entre los mamparos.',
            'Aquí no hay Viales de Cura: el único objetivo es una captura quirúrgica en la oscuridad para traer un prisionero vivo a la Cárcel de Seguridad del Búnker.'
        ],
        objectives: [
            { title: '1. Captura Quirúrgica (Sin Matar)', desc: 'Localizar al Héroe Zombi (Resistencia 3) dentro del complejo y capturarlo usando Agarre (6 fichas en la misma fase).' },
            { title: '2. Extracción del Prisionero (EXIT)', desc: 'Trasladar al Héroe Zombi hasta EXIT soportando el Riesgo de Mordisco (1 en 1d6).' },
            { title: '3. Botín Posible (Base S.H.I.E.L.D.)', desc: '1 Héroe Zombi capturado para la Cárcel del Búnker (0% Vial; si muere en combate, os vais sin captura).' }
        ],
        setupInstructions: [
            'Losetas (2×2): 6V, 9V, 2R, 8V (100% Caja Base · ~40 min).',
            'Héroes (START / EXIT): Extremo Sur de la avenida central.',
            'Objetivo de Captura (Punto A): Sortea 1 Héroe Zombi jugable de Resistencia 3 disponible en tus cajas (no jefe de campaña) dentro del edificio Norte.',
            'Puntos de Aparición: 2 Spawns Rojos en laterales (+1 Spawn Verde en 5–6 jug.).'
        ],
        specialRules: [
            'Apagón de Emergencia: Dentro de edificios, la Línea de Visión queda reducida a 1 Zona.',
            'Prohibido Exceso de Fuerza: Si el Héroe Zombi del Punto A muere por daño, la misión puede evacuarse igualmente, pero pierdes la captura.',
            'Base S.H.I.E.L.D. Opcional: 0% Vial; recompensa exclusiva de captura para purificar en el Búnker. Segunda Oportunidad activa.'
        ],
        location: { state: 'West Virginia', coordinates: [-80.5, 38.6] },
        threatLevel: 'MEDIA-DIFÍCIL (OPCIONAL)',
        type: 'SHIELD_BASE',
        alignment: 'ALIVE',
        prereqs: ['m_intro_0'],
        requirements: [],
        missionRole: 'OPTIONAL',
        status: 'PUBLISHED',
        cureVialChance: 0,
        mapPosition: { x: 300, y: 260 },
        outcomeText: 'Los arneses de contención sellan la camilla mientras las puertas de B-12 ceden detrás de vosotros.\n\nSi lograsteis inmovilizar y extraer al Héroe Zombi sin abatirlo, ingrésalo ahora en la Cárcel de Seguridad del Búnker ARGUS (+ CAPTURA) para poder purificarlo con un Vial Omega.'
    },
    {
        id: 'm_sh04',
        title: 'SH04: ESTACIÓN DE RADAR «CASCADA»',
        description: [
            'Una estación de escucha enterrada en el desierto de Nevada conserva balizas de agentes perdidos y un compartimento criogénico bloqueado por una subrutina local desconectada del Protocolo Purga.',
            'Al entrar en el perímetro se dispara el borrado automático: solo tendréis tiempo de hackear dos de las tres salas antes de que el servidor se funda por completo, sin saber de antemano qué guarda cada cámara.'
        ],
        objectives: [
            { title: '1. Incursión «Caja Negra» (Máx. 2 Cámaras)', desc: 'Coloca 3 Fichas de Objetivo boca abajo en 3 edificios (1 Datos/Vacía, 1 Cápsula Criogénica, 1 Señal de Héroe Vivo). Hackead hasta 2 antes del final de la Ronda 5.' },
            { title: '2. Evacuación antes del Colapso', desc: 'Escapar todos los Héroes vivos por EXIT antes de que el borrado cierre las compuertas.' },
            { title: '3. Botín Posible (Base S.H.I.E.L.D.)', desc: 'Incierto según fichas reveladas: 45% Vial Omega y/o 1 Superhéroe Vivo (puede salir vacío).' }
        ],
        setupInstructions: [
            'Losetas (2×2): 4V, 9V, 2V, 8V (100% Caja Base · ~35 min).',
            'Héroes (START / EXIT): Avenida Sur.',
            '3 Cámaras Boca Abajo: Mezcla 3 fichas de objetivo (Roja = Datos vacíos +5 PX, Azul = Cápsula Criogénica, Verde = Superhéroe Vivo atrapado) en 3 edificios distintos.',
            'Puntos de Aparición: 2 Spawns Rojos en Oeste y Este (+1 Spawn Verde en 5–6 jug.).'
        ],
        specialRules: [
            'Borrado Automático (Ronda 5): Al final de la Ronda 5 todas las cámaras no abiertas se bloquean permanentemente.',
            'Resolución de Fichas: Si reveláis la ficha Verde, aparece 1 Superhéroe Vivo que debéis escoltar hasta EXIT. Si reveláis la Azul, recogéis el contenedor criogénico para analizarlo en el Búnker.',
            'Base S.H.I.E.L.D. Opcional: 45% de probabilidad de Vial al reportar éxito (tope global 15/15). Segunda Oportunidad activa.'
        ],
        location: { state: 'Nevada', coordinates: [-116.8, 39.3] },
        threatLevel: 'MEDIA (OPCIONAL)',
        type: 'SHIELD_BASE',
        alignment: 'ALIVE',
        prereqs: ['m_intro_0'],
        requirements: [],
        missionRole: 'OPTIONAL',
        status: 'PUBLISHED',
        cureVialChance: 45,
        mapPosition: { x: 180, y: 520 },
        outcomeText: 'Las antenas parabólicas de Cascada se apagan en una columna de humo eléctrico mientras despegáis sobre el desierto.\n\nSolo ahora, lejos de las hordas, comprobáis si las cámaras elegidas ocultaban un premio real o simples discos calcinados.'
    },
    {
        id: 'm_sh05',
        title: 'SH05: HANGAR DE PRUEBAS «ÍCARO»',
        description: [
            'Un hangar aeronáutico de S.H.I.E.L.D. en Arizona donde dos agentes intentaron despegar un Quinjet averiado. Uno sigue resistiendo en la torre de control; el otro cayó infectado en la pista opuesta.',
            'Dos Spawns Rojos parten el hangar por la mitad: rescatar a uno es arriesgado; intentar sacar a ambos a la vez es una maniobra límite.'
        ],
        objectives: [
            { title: '1. Torre de Control (Superhéroe Vivo)', desc: 'Abrir la torre en el ala Oeste y escoltar al Superhéroe Vivo hasta EXIT (se añade al roster AESIR si sobrevive).' },
            { title: '2. Pista Este (Héroe Zombi Capturable)', desc: 'Opcional: aplicar Agarre (Res × 2) al Héroe Zombi (Res 3–4) de la pista Este y extraerlo a la Cárcel del Búnker.' },
            { title: '3. Botín Posible (Base S.H.I.E.L.D.)', desc: 'Hasta 1 Superhéroe Vivo y/o 1 Héroe Zombi capturable (0% Vial; podéis elegir solo 1 objetivo).' }
        ],
        setupInstructions: [
            'Losetas (2×2): 1V, 5V, 3R, 6V (100% Caja Base · ~45 min).',
            'Héroes (START / EXIT): Extremo Sur de la avenida central.',
            'Dilema del Hangar: Coloca 1 Superhéroe Vivo al azar en el edificio Oeste (1V) y 1 Héroe Zombi jugable (Res 3–4) en el hangar Este (5V/6V).',
            'Puntos de Aparición: 2 Spawns Rojos en el cruce central Norte y lateral Este (+1 Spawn Verde en 5–6 jug.).'
        ],
        specialRules: [
            'Extracción Flexible: Podéis completar la misión tras asegurar solo 1 de los dos objetivos si la presión zombi os impide cruzar todo el hangar.',
            'Héroe Zombi en Pista: Si muere por daño, se pierde su captura pero el escuadrón sigue operando.',
            'Base S.H.I.E.L.D. Opcional: 0% Vial; enfocada a ampliar el roster vivo y/o la Cárcel del Búnker. Segunda Oportunidad activa.'
        ],
        location: { state: 'Arizona', coordinates: [-111.7, 34.2] },
        threatLevel: 'DIFÍCIL (OPCIONAL)',
        type: 'SHIELD_BASE',
        alignment: 'ALIVE',
        prereqs: ['m_intro_0'],
        requirements: [],
        missionRole: 'OPTIONAL',
        status: 'PUBLISHED',
        cureVialChance: 0,
        mapPosition: { x: 240, y: 640 },
        outcomeText: 'Las compuertas del Hangar Ícaro retumban tras el despegue.\n\nRegistra en el Búnker ARGUS al Superhéroe Vivo que logró subir al Quinjet (+ AÑADIR) y/o al Héroe Zombi inmovilizado en la pista (+ CAPTURA).'
    },
    {
        id: 'm_sh06',
        title: 'SH06: CRIPTA MÉDICA DELTA',
        description: [
            'Un laboratorio de cuarentena excavado en las montañas de Montana fue diseñado para conservar contramedidas biológicas. Sus válvulas de gas paralizante siguen disparándose en ciclos regulares.',
            'La cámara criogénica central permanece sellada, pero nadie sabe si el suministro eléctrico mantuvo intacto el Suero Omega.'
        ],
        objectives: [
            { title: '1. Alcanzar la Cámara Fría', desc: 'Atravesar el laboratorio gestionando puertas para esquivar las fugas de gas y forzar la cámara central (1 Acción, 4+).' },
            { title: '2. Extraer el Contenedor (EXIT)', desc: 'Volver con el contenedor criogénico por EXIT Sur.' },
            { title: '3. Botín Posible (Base S.H.I.E.L.D.)', desc: '55% de probabilidad de Vial Omega intacto (sin rescate de héroes).' }
        ],
        setupInstructions: [
            'Losetas (2×2): 8V, 3V, 2R, 4R (100% Caja Base · ~35 min).',
            'Héroes (START / EXIT): Calle Sur.',
            'Cámara Fría: Ficha de Objetivo Azul en la sala más profunda de 3V tras puerta cerrada.',
            'Puntos de Aparición: 2 Spawns Rojos en laterales Norte y Este (+1 Spawn Verde en 5–6 jug.).'
        ],
        specialRules: [
            'Ciclo de Gas Paralizante (Rondas Pares): Al final de cada ronda par, cualquier Superhéroe que se encuentre en una habitación con al menos 1 puerta abierta sufre 1 Herida (cerrar una puerta cuesta 1 Acción; estar en calle protege).',
            'Cerradura Criogénica: Abrir la Cámara Fría requiere 4+ (1–3 genera 1 Corredor en el Spawn más cercano).',
            'Base S.H.I.E.L.D. Opcional: 55% de probabilidad de Vial al reportar éxito (tope global 15/15). Segunda Oportunidad activa.'
        ],
        location: { state: 'Montana', coordinates: [-109.6, 46.9] },
        threatLevel: 'MEDIA (OPCIONAL)',
        type: 'SHIELD_BASE',
        alignment: 'ALIVE',
        prereqs: ['m_intro_0'],
        requirements: [],
        missionRole: 'OPTIONAL',
        status: 'PUBLISHED',
        cureVialChance: 55,
        mapPosition: { x: 240, y: 440 },
        outcomeText: 'El aire helado de las montañas limpia el rastro químico de vuestros trajes cuando salís de Cripta Delta.\n\nEn el compartimento de carga del Quinjet comprobáis la presión interna del cilindro médico recuperado.'
    },
    {
        id: 'm_sh07',
        title: 'SH07: SUBESTACIÓN ORBITAL «VIGÍA»',
        description: [
            'Un nodo terrestre de S.H.I.E.L.D. en Carolina del Sur sigue custodiado por torretas automáticas en bucle local (subrutina aislada del antiguo Protocolo Purga) que barren la avenida central contra todo lo que se mueva.',
            'Bajo la sala de servidores se esconde una caja médica de emergencia de acceso Omega.'
        ],
        objectives: [
            { title: '1. Apagar las Torretas', desc: 'Alcanzar la consola de seguridad (Ficha Roja) moviéndoos por interiores para desactivar el barrido de la avenida (+5 PX).' },
            { title: '2. Extraer la Cápsula Omega', desc: 'Recoger la cápsula médica del sótano (Ficha Azul) y evacuar por EXIT.' },
            { title: '3. Botín Posible (Base S.H.I.E.L.D.)', desc: '60% de probabilidad de Vial Omega intacto (sin rescate de héroes).' }
        ],
        setupInstructions: [
            'Losetas (2×2): 5R, 6R, 1R, 9V (100% Caja Base · ~40 min).',
            'Héroes (START / EXIT): Extremo Sur de la avenida central.',
            'Consola de Torretas y Cápsula: Ficha Roja (torretas) en edificio Oeste; Ficha Azul (cápsula) en edificio Noreste.',
            'Puntos de Aparición: 2 Spawns Rojos en Norte y Este (+1 Spawn Verde en 5–6 jug.).'
        ],
        specialRules: [
            'Fuego Cruzado de Torretas: Mientras la consola Roja siga activa, al final de cada Fase de Enemigos las torretas barren la avenida central: cada Héroe en calle sufre 1 Herida y se eliminan 2 Caminantes de la calle.',
            'Base S.H.I.E.L.D. Opcional: 60% de probabilidad de Vial al reportar éxito (tope global 15/15). Segunda Oportunidad activa.'
        ],
        location: { state: 'South Carolina', coordinates: [-80.9, 33.9] },
        threatLevel: 'DIFÍCIL (OPCIONAL)',
        type: 'SHIELD_BASE',
        alignment: 'ALIVE',
        prereqs: ['m_intro_0'],
        requirements: [],
        missionRole: 'OPTIONAL',
        status: 'PUBLISHED',
        cureVialChance: 60,
        mapPosition: { x: 420, y: 780 },
        outcomeText: 'Los cañones automáticos de Vigía se inclinan humeantes hacia el asfalto mientras escapáis con el maletín blindado.\n\nARGUS analiza en directo si el sello térmico de la cápsula sobrevivió al corte de red.'
    },
    {
        id: 'm_sh08',
        title: 'SH08: BARRACÓN FANTASMA «SIERRA»',
        description: [
            'Un cuartel secundario de reclutas de S.H.I.E.L.D. parece completamente silencioso desde el aire. En cuanto se abre la primera puerta, el silencio se rompe en una emboscada cerrada.',
            'En el patio interior merodea un Héroe Zombi aislado (Resistencia 3) cerca de un armario médico de campaña.'
        ],
        objectives: [
            { title: '1. Capturar al Objetivo (Opcional)', desc: 'Inmovilizar con Agarre (6 fichas) al Héroe Zombi del patio interior sin matarlo y escoltarlo hasta EXIT.' },
            { title: '2. Registrar el Armario Médico y Evacuar', desc: 'Recoger la Ficha Roja del armario médico (1 Acción) y evacuar todos por EXIT.' },
            { title: '3. Botín Posible (Base S.H.I.E.L.D.)', desc: '1 Héroe Zombi para la Cárcel del Búnker (si se extrae vivo) + 30% de probabilidad de Vial Omega.' }
        ],
        setupInstructions: [
            'Losetas (2×2): 2V, 7R, 8R, 4V (100% Caja Base · ~35 min).',
            'Héroes (START / EXIT): Avenida Oeste.',
            'Objetivo y Armario: 1 Héroe Zombi jugable de Resistencia 3 en el patio Este + 1 Ficha Roja (armario médico) en el edificio Norte.',
            'Puntos de Aparición: 2 Spawns Rojos en Norte y Sur (+1 Spawn Verde en 5–6 jug.).'
        ],
        specialRules: [
            'Emboscada Cerrada: El primer edificio que abráis en la partida roba 2 cartas de Aparición en lugar de 1 (tensión inmediata).',
            'Base S.H.I.E.L.D. Opcional: 30% de probabilidad de Vial al reportar éxito (tope global 15/15) + captura de Héroe Zombi si sobrevivió al Agarre. Segunda Oportunidad activa.'
        ],
        location: { state: 'Mississippi', coordinates: [-89.7, 32.7] },
        threatLevel: 'MEDIA (OPCIONAL)',
        type: 'SHIELD_BASE',
        alignment: 'ALIVE',
        prereqs: ['m_intro_0'],
        requirements: [],
        missionRole: 'OPTIONAL',
        status: 'PUBLISHED',
        cureVialChance: 30,
        mapPosition: { x: 480, y: 900 },
        outcomeText: 'El Barracón Sierra queda atrás envuelto en polvo y casquillos.\n\nSi lograsteis extraer vivo al Héroe Zombi del patio, ingrésalo en la Cárcel de Seguridad del Búnker (+ CAPTURA).'
    },
    {
        id: 'm_sh09',
        title: 'SH09: REFUGIO COSTERO «TRIDENTE»',
        description: [
            'Un puesto portuario de S.H.I.E.L.D. parcialmente anegado en Luisiana emite una señal de bengala azul: un Superhéroe Vivo sin munición resiste en el edificio del muelle sin vía de escape por tierra.',
            'El Quinjet solo puede descender cuando despejéis el helipuerto y aguantéis tres rondas de aproximación.'
        ],
        objectives: [
            { title: '1. Enlazar con el Superhéroe Vivo', desc: 'Alcanzar el edificio del muelle y recoger al Superhéroe Vivo sitiado.' },
            { title: '2. Defensa del Helipuerto (3 Rondas)', desc: 'Mantener al Superhéroe rescatado y al menos 1 agente en la Zona EXIT (sin enemigos al final de la Fase de Jugadores) durante 3 Rondas.' },
            { title: '3. Botín Posible (Base S.H.I.E.L.D.)', desc: '1 Superhéroe Vivo al Escuadrón AESIR (si sobrevive las 3 rondas) + 20% de probabilidad de Vial Omega.' }
        ],
        setupInstructions: [
            'Losetas (2×2): 6V, 9R, 1V, 2R (100% Caja Base · ~40 min).',
            'Héroes (START / EXIT): Helipuerto en el cruce central Sur.',
            'Superhéroe Sitiado: 1 Superhéroe Vivo al azar de tus cajas en el edificio Norte (6V/1V).',
            'Puntos de Aparición: 2 Spawns Rojos en extremos Oeste y Este (+1 Spawn Verde en 5–6 jug.).'
        ],
        specialRules: [
            'Aproximación del Quinjet (3 Rondas): El contador solo avanza tras haber enlazado con el Superhéroe sitiado. Si el Superhéroe rescatado cae a 0 Salud, se pierde el reclutamiento.',
            'Base S.H.I.E.L.D. Opcional: 20% de probabilidad de Vial al reportar éxito (tope global 15/15). Segunda Oportunidad activa.'
        ],
        location: { state: 'Louisiana', coordinates: [-92.0, 31.0] },
        threatLevel: 'MEDIA-DIFÍCIL (OPCIONAL)',
        type: 'SHIELD_BASE',
        alignment: 'ALIVE',
        prereqs: ['m_intro_0'],
        requirements: [],
        missionRole: 'OPTIONAL',
        status: 'PUBLISHED',
        cureVialChance: 20,
        mapPosition: { x: 420, y: 940 },
        outcomeText: 'Los motores del Quinjet levantan una cortina de agua sucia sobre el muelle de Tridente mientras izáis la rampa.\n\nSi el Superhéroe del muelle sobrevivió a las tres rondas de extracción, añádelo al Escuadrón AESIR en el Búnker (+ AÑADIR).'
    },
    {
        id: 'm_sh10',
        title: 'SH10: LABORATORIO MÓVIL DE REED',
        description: [
            'Un convoy científico blindado que Reed Richards envió hacia el centro del país antes de la caída de Nueva York quedó varado en las llanuras de Nebraska con el reactor auxiliar en llamas.',
            'Solo queda energía suficiente para abrir UNA de las dos alas acorazadas antes de que el fuego selle la otra para siempre: la Cámara Criogénica o la Cámara de Estasis.'
        ],
        objectives: [
            { title: '1. Restaurar Energía Auxiliar', desc: 'Activar los 2 Terminales Rojos perimetrales (1 Acción cada uno sin enemigos) para desbloquear el selector de alas.' },
            { title: '2. Decisión de Doble Cámara (Solo 1 Ala)', desc: 'Elegir abrir (A) CÁMARA CRIOGÉNICA (70% Vial Omega) o (B) CÁMARA DE ESTASIS (libera 1 Héroe Zombi Res 4 capturable con Agarre = 8 fichas).' },
            { title: '3. Evacuar por EXIT', desc: 'Extraer por EXIT con el contenedor o con el prisionero inmovilizado.' }
        ],
        setupInstructions: [
            'Losetas (2×2): 3V, 6V, 4R, 8V (100% Caja Base · ~45 min).',
            'Héroes (START / EXIT): Avenida Sur.',
            'Doble Cámara: Puerta Azul en 3V (Cámara Criogénica) y Puerta Verde en 6V (Cámara de Estasis con 1 Héroe Zombi Res 4 de tus cajas). 2 Terminales Rojos en 4R y 8V.',
            'Puntos de Aparición: 2 Spawns Rojos en Oeste y Este (+1 Spawn Verde en 5–6 jug.).'
        ],
        specialRules: [
            'Bloqueo Mutuo por Incendio: Al abrir la Puerta Azul o la Puerta Verde, la puerta opuesta queda soldada permanentemente y no puede abrirse en esta misión.',
            'Nota de Recompensa en Web: Si elegisteis el Ala B (Estasis) en lugar de la Criogénica, ignorad el posible Vial o utilizadlo solo si abristeis el Ala A (70% Vial).',
            'Base S.H.I.E.L.D. Opcional: Elección entre alta probabilidad de Vial (70%) o captura de Héroe Zombi Res 4. Segunda Oportunidad activa.'
        ],
        location: { state: 'Nebraska', coordinates: [-99.8, 41.5] },
        threatLevel: 'DIFÍCIL (OPCIONAL)',
        type: 'SHIELD_BASE',
        alignment: 'ALIVE',
        prereqs: ['m_intro_0'],
        requirements: [],
        missionRole: 'OPTIONAL',
        status: 'PUBLISHED',
        cureVialChance: 70,
        mapPosition: { x: 520, y: 540 },
        outcomeText: 'El ala descartada del laboratorio móvil estalla en llamas azules al despegar.\n\nSi elegisteis abrir la Cámara de Estasis y extrajisteis vivo al Héroe Zombi, regístralo en la Cárcel del Búnker (+ CAPTURA); si elegisteis la Cámara Criogénica, ARGUS verifica el estado del cilindro de Reed.'
    },
    {
        id: 'm_sh11',
        title: 'SH11: BÚNKER DE RESERVA «VALKIRIA»',
        description: [
            'Un puesto de reserva del Medio Oeste conectado por línea directa con el Búnker ARGUS de Ohio. Sus compuertas se cerraron automáticamente cuando la primera gran horda cruzó las llanuras, dejando a un Superhéroe Vivo atrapado dentro de la armería.',
            'Es una incursión relámpago de treinta minutos… siempre que consigáis salir vivos cuando salte la alarma sonora de la armería.'
        ],
        objectives: [
            { title: '1. Abrir la Armería', desc: 'Alcanzar la habitación blindada (Puerta Azul) y liberar al Superhéroe Vivo atrapado.' },
            { title: '2. Fuga bajo Alarma Sonora', desc: 'Abrir paso hasta EXIT con el Superhéroe rescatado mientras todos los zombis del tablero convergen en la armería.' },
            { title: '3. Botín Posible (Base S.H.I.E.L.D.)', desc: '1 Superhéroe Vivo al Escuadrón AESIR (si evacua vivo) + 15% de probabilidad de Vial Omega.' }
        ],
        setupInstructions: [
            'Losetas (2×2): 1R, 2R, 5V, 9V (100% Caja Base · ~30 min).',
            'Héroes (START / EXIT): Avenida Este.',
            'Armería (5V): Coloca 1 Superhéroe Vivo al azar tras Puerta Azul cerrada.',
            'Puntos de Aparición: 2 Spawns Rojos en Norte y Sur (SIN Spawn Verde — incursión rápida).'
        ],
        specialRules: [
            'Alarma Sonora de Valkiria: En cuanto se abre la Puerta Azul de la armería, coloca 3 fichas de Ruido permanentes en esa sala y roba inmediatamente 1 carta de Aparición extra en el Spawn más cercano.',
            'Base S.H.I.E.L.D. Opcional: 15% de probabilidad de Vial al reportar éxito (tope global 15/15). Segunda Oportunidad activa.'
        ],
        location: { state: 'Iowa', coordinates: [-93.5, 42.0] },
        threatLevel: 'MEDIA (OPCIONAL)',
        type: 'SHIELD_BASE',
        alignment: 'ALIVE',
        prereqs: ['m_intro_0'],
        requirements: [],
        missionRole: 'OPTIONAL',
        status: 'PUBLISHED',
        cureVialChance: 15,
        mapPosition: { x: 600, y: 540 },
        outcomeText: 'El ruido ensordecedor de las sirenas de Valkiria se desvanece bajo el rugido del Quinjet rumbo a Ohio.\n\nSi el Superhéroe de la armería llegó vivo hasta EXIT, añádelo al Escuadrón AESIR en el Búnker (+ AÑADIR).'
    },
    {
        id: 'm_sh12',
        title: 'SH12: SILO CRIOGÉNICO «OMEGA-CERO»',
        description: [
            'Un silo militar abandonado en Texas almacena contenedores de cuarentena Nivel 5. Los sensores de largo alcance de ARGUS confirman a la vez energía criogénica activa y una firma hostil de Resistencia 4 custodiando la compuerta.',
            'Máximo riesgo, máxima recompensa: tres Spawns Rojos activos desde la Ronda 1 y la opción de abatir al guardián o arriesgarlo todo para capturarlo vivo junto al contenedor.'
        ],
        objectives: [
            { title: '1. Superar al Guardián (Matar o Capturar)', desc: 'Neutralizar al Héroe Zombi Guardián (Resistencia 4): eliminarlo despeja la compuerta; capturarlo con Agarre (8 fichas) permite llevarlo a la Cárcel del Búnker.' },
            { title: '2. Extraer el Contenedor Nivel 5 (EXIT)', desc: 'Recoger la Ficha Azul del silo central (1 Acción sin enemigos) y evacuar todos por EXIT.' },
            { title: '3. Botín Posible (Base S.H.I.E.L.D.)', desc: '75% de probabilidad de Vial Omega + 1 Héroe Zombi Res 4 capturable (si sobrevive al Agarre).' }
        ],
        setupInstructions: [
            'Losetas (2×2): 3R, 6R, 7V, 9R (100% Caja Base · ~45 min).',
            'Héroes (START / EXIT): Avenida Sur.',
            'Silo Central (7V/9R): Ficha Azul (Contenedor Criogénico) custodiada por 1 Héroe Zombi jugable de Resistencia 4 (no jefe de campaña).',
            'Puntos de Aparición: 3 Spawns Rojos activos desde Ronda 1 (Norte, Oeste y Este) + 1 Spawn Verde en 5–6 jug.'
        ],
        specialRules: [
            'Cuarentena Nivel 5 (Presión Extrema): Los 3 Spawns Rojos están activos desde el inicio; la nivelación mínima pasa a AMARILLO al recoger el Contenedor Azul.',
            'Doble Premio Épico: Si lográis aplicar 8 fichas de Agarre al Guardián y sacarlo junto al contenedor, obtenéis a la vez la tirada de Vial (75%) y el prisionero en el Búnker.',
            'Base S.H.I.E.L.D. Opcional: 75% de probabilidad de Vial al reportar éxito (tope global 15/15). Segunda Oportunidad activa.'
        ],
        location: { state: 'Texas', coordinates: [-99.3, 31.5] },
        threatLevel: 'EXTREMA (OPCIONAL)',
        type: 'SHIELD_BASE',
        alignment: 'ALIVE',
        prereqs: ['m_intro_0'],
        requirements: [],
        missionRole: 'OPTIONAL',
        status: 'PUBLISHED',
        cureVialChance: 75,
        mapPosition: { x: 540, y: 760 },
        outcomeText: 'El Silo Omega-Cero retumba bajo una marea de cadáveres mientras el Quinjet asciende en vertical con el contenedor Nivel 5 asegurado.\n\nSi lograsteis capturar vivo al Guardián Zombi de Resistencia 4, regístralo en la Cárcel del Búnker (+ CAPTURA) mientras Natasha abre la cápsula criogénica.'
    },

    // =========================================================================
    // MODO ZOMBI Y EVENTO DINÁMICO GALACTUS (PRESERVADOS INTACTOS)
    // =========================================================================
    {
        id: 'm_zombie_feast',
        title: 'EL FESTIN DE LOS MUTANTES',
        description: ['La Escuela de Xavier esta fortificada.', 'Cerebro detecta mucha carne fresca dentro.'],
        objectives: [{ title: 'Romper las defensas', desc: 'Destruir los muros.' }],
        location: { state: 'New York', coordinates: [-73.8, 41.0] },
        threatLevel: 'EXTREMA',
        type: 'STANDARD',
        alignment: 'ZOMBIE',
        prereqs: ['m_intro_0'],
        requirements: [],
        missionRole: 'PRIMARY',
        status: 'PUBLISHED',
        mapPosition: { x: 300, y: 1020 }
    },
    {
        id: 'm_surfer',
        type: 'GALACTUS',
        triggerStage: 'SURFER',
        title: 'MS1: LA CAÍDA DEL HERALDO',
        description: [
            'Un cometa de plata líquida perforó la estratosfera sobre Kansas y fue derribado en pleno vuelo por la plaga gamma de las Tierras Baldías. Los sensores de ARGUS confirman el peor escenario: Norrin Radd ha sido infectado por el Hambre… pero su mente cósmica aún busca emitir la baliza de llamada hacia Galactus.',
            'Esta operación de intercepción opcional NO acelera el reloj de Galactus. Si conseguís repelerlo o capturarlo antes de que abandone la atmósfera, ganaréis 1 misión adicional de margen antes de la llegada del Devorador.'
        ],
        objectives: [
            { title: '1. Interceptar al Heraldo Infectado', desc: 'Derrotar en combate a Silver Surfer Zombi (Resistencia 4) para repelerlo y retrasar la llegada de Galactus +1 misión adicional.' },
            { title: '2. (Opcional Épico) Capturar a Silver Surfer', desc: 'Aplicar Protocolo de Agarre (Res 4 = 8 fichas en la misma Fase): si lo capturáis y evacuáis, NO aparecerá como Heraldo enemigo en El Juicio Final y podréis purificarlo en el Búnker con 1 Vial Omega.' },
            { title: '3. Retirar su carta del Mazo', desc: 'Al completar esta misión, Silver Surfer abandona la atmósfera: retira su carta del Mazo de Aparición en todas las misiones siguientes.' }
        ],
        setupInstructions: [
            'Expansión requerida: Galactus the Devourer (miniaturas y cartas de Silver Surfer).',
            'Tablero: Monta el escenario de intercepción oficial de Silver Surfer (o 4 losetas 2×2 abiertas en Kansas con 2 Spawns Rojos y Punto A central).',
            'Despliegue: Coloca a Silver Surfer Zombi en el centro del tablero (Punto A) y al escuadrón en el extremo Sur (START / EXIT).'
        ],
        specialRules: [
            'No acelera a Galactus: Completar MS1 no suma al contador de misiones de campaña; al contrario, otorga +1 misión de margen extra antes de El Juicio Final.',
            'Heraldo Infectado (Res 4): Al activarse, Silver Surfer ignora terreno difícil y se desplaza 2 Zonas hacia el Héroe con más Poder.',
            'Captura Cósmica (Opcional): Si lográis 8 fichas de Agarre sobre Silver Surfer y lo trasladáis al Quinjet, queda disponible como prisionero en la Cárcel del Búnker (1 Vial para curarlo) y Galactus lucha SIN Heraldo.'
        ],
        location: { state: 'Kansas', coordinates: [-98.0, 38.0] },
        threatLevel: 'OMEGA',
        alignment: 'BOTH',
        prereqs: [],
        requirements: ['galactus'],
        missionRole: 'OPTIONAL',
        status: 'PUBLISHED',
        mapPosition: { x: 560, y: 1020 },
        outcomeText: '(Si fue repelido) El destello plateado desgarra las nubes sobre Kansas: Silver Surfer abandona la atmósfera —retirad su carta del Mazo de Aparición— y su llamada resuena en el vacío, pero habéis ganado 1 misión adicional de margen antes de que llegue el Devorador.\n\n(Si fue capturado con Agarre) Los arneses de contención sellan a Norrin Radd en la bodega del Quinjet antes de que complete su transmisión: retirad su carta del Mazo de Aparición, Galactus descenderá sin su Heraldo y Silver Surfer queda disponible en la Cárcel del Búnker (1 Vial Omega para purificarlo).'
    },
    {
        id: 'boss-galactus',
        type: 'GALACTUS',
        triggerStage: 'GALACTUS',
        title: t.missions.galactus.title,
        description: [
            'La sombra colosal de Galactus ha eclipsado el sol sobre Norteamérica. Sus sifones de plasma desgarran la corteza terrestre en el corazón de Kansas mientras el cielo arde en violeta.',
            'No es una batalla más contra la Tríada: es la supervivencia del planeta. Todos los héroes disponibles convergen en el epicentro para detener al Devorador de Mundos antes de que el conteo planetario llegue a cero.'
        ],
        objectives: [
            { title: '1. Resistir el Sifón Cósmico', desc: 'Superar las fases oficiales del tablero de Galactus coordinando ataques sobre sus zonas vulnerables.' },
            { title: '2. Derrotar o Repeler a Galactus', desc: 'Reducir a Galactus según las reglas de la expansión Galactus the Devourer para despejar la órbita terrestre.' },
            { title: '3. Recompensa de Campaña (Sin alterar el tope de 15 Viales)', desc: 'Modo Héroe: todos los Héroes empiezan con +1 Poder inicial durante las próximas 3 misiones. Modo Zombi: Hambre 0 y +1 Rasgo durante 3 misiones.' }
        ],
        setupInstructions: [
            'Expansión requerida: Galactus the Devourer (figura colosal, tablero y cartas de Galactus).',
            'Retira a Silver Surfer del Mazo de Aparición ordinario (solo entra en escena si escapó libre durante la fase de caza; si fue capturado en MS1 o en combate, NO actúa como Heraldo enemigo).',
            'Si repelisteis a Silver Surfer previamente, cada Héroe comienza esta batalla con +1 Poder adicional en Ronda 1.'
        ],
        specialRules: [
            'Protocolo de Retirada de Heraldo: Silver Surfer ya no pertenece al mazo de Aparición normal.',
            'Bono de Intercepción: Si Silver Surfer fue CAPTURADO, Galactus combate sin su Heraldo. Si fue REPELIDO, los Héroes ganan +1 Poder en Ronda 1.',
            'Válvula de Seguridad: Si el grupo necesitaba rematar una misión de la Tríada antes de esta batalla, puede usarse una única vez el botón "Posponer 1 misión" en el mapa táctico.',
            'Presupuesto de Viales: Esta misión otorga poder cósmico residual (+1 Poder × 3 misiones) y mantiene intacto el límite canónico de 15 Viales de la campaña.'
        ],
        location: { state: 'Kansas', coordinates: [-98.0, 38.0] },
        threatLevel: 'OMEGA++',
        alignment: 'BOTH',
        prereqs: [],
        requirements: ['galactus'],
        missionRole: 'PRIMARY',
        status: 'PUBLISHED',
        mapPosition: { x: 820, y: 1020 },
        outcomeText: 'El coloso retrocede entre relámpagos violetas hasta disolverse más allá de la estratosfera. Los sifones se apagan, la tierra deja de temblar y la luz vuelve a tocar las llanuras de Kansas. El planeta ha ganado un respiro... y el eco del Poder Cósmico impulsa a vuestro escuadrón durante las próximas 3 operaciones.'
    }
];

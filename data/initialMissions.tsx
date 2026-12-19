import { Mission } from '../types';

// Recibe `t` para mantener el resto de misiones en el idioma activo.
export const getInitialMissions = (t: any): Mission[] => [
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
            { title: 'Sobrevivir a la Conmoción', desc: 'Superar la Ronda 1 bajo los efectos del choque (-1 Acción y sin generar ni gastar Poder).' },
            { title: 'Contención (Punto A)', desc: 'Capturar con Agarre (Res × 2 = 6 fichas) al Compañero Caído (Res 3) sin matarlo y escoltarlo con vida.' },
            { title: 'Estabilización Energética', desc: 'Reparar los 3 Generadores (1 Acción cada uno) para desbloquear las Puertas Rojas del Búnker.' },
            { title: 'Hackeo de la IA (Panel Azul)', desc: 'Alcanzar el Panel de Mando y superar una tirada de 4+ (1–3: aparece 1 Caminante) para abrir la Puerta Azul.' },
            { title: 'Entrar al Búnker (EXIT)', desc: 'Reunir en la Zona EXIT a todos los Héroes vivos, Black Widow (Escolta Táctica) y el prisionero. Recompensa: 1.º Vial de Cura en la Nevera Omega.' }
        ],
        location: { state: 'Ohio', coordinates: [-82.5, 40.2] },
        threatLevel: 'INMINENTE',
        type: 'INTRODUCTORY',
        alignment: 'BOTH',
        guaranteedCureVial: true,
        pdfUrl: '/docs/mh0-cadenas-rotas.docx',
        outcomeText: 'El pesado portón blindado choca contra el marco y los cerrojos encajan con un ruido sordo. El silencio que sigue es ensordecedor. Ya no hay gruñidos, solo vuestra propia respiración agitada y el hedor a sudor y sangre reseca.\n\nBlack Widow no lo celebra. Camina hacia la consola central, dejando marcas de sangre en el teclado al conectar un cable desde su muñequera.\n\n"La red principal lleva días corrupta bajo el Protocolo Purga", escupe, tecleando a toda velocidad. "Pero este búnker está aislado en circuito cerrado. Voy a forzar el arranque."\n\nUna voz sintética, desprovista de cualquier calidez, inunda el búnker:\n\n"Protocolo de Sucesión de Emergencia. Escaneando biometría... Director Fury: baja confirmada. Subdirectora Hill: baja confirmada. Cadena de mando destruida. Identidad reconocida: Natasha Romanoff. Sistema ARGUS en línea. Bienvenida al Proyecto Lázaro."\n\nEl centro de la sala cobra vida. Un inmenso mapa holográfico tiñe vuestros rostros de un rojo enfermizo. No hay puntos de resistencia. El mundo entero es de la Tríada.\n\nBlack Widow se queda mirando el mapa. Sus hombros caen una fracción de segundo antes de volver a tensarse, endurecidos. Se gira hacia vosotros. La mirada de la espía ha desaparecido; ahora solo hay una superviviente acorralada.\n\n"No va a venir nadie", dice, con una voz más fría que el acero del portón. "Los salvadores que debían sacarnos de esta están ahí fuera, intentando comernos."\n\nPulsa un botón en la consola y la pantalla parpadea, abriendo un archivo clasificado en negro y rojo.\n\n"S.H.I.E.L.D. tenía un último plan de contingencia para el fin de todo. El Proyecto Lázaro: recuperar lo que aún pueda salvarse y devolver a los caídos de entre los muertos. Un equipo táctico diseñado para operar sin apoyo, sin reglas y en medio del infierno. El nombre en clave del escuadrón era Aesir."\n\nJunto a la consola, una compuerta criogénica se ilumina con un zumbido eléctrico: la Nevera Omega. En su interior brilla un único Vial de Cura azul —el último prototipo del Suero Omega que Reed Richards logró sellar antes de que cayera el Edificio Baxter.\n\nCoge un cargador, lo golpea contra la mesa para asentar las balas y lo mete en su arma. El chasquido metálico corta el aire.\n\n"Se suponía que los Aesir iban a ser los héroes más grandes del planeta. Leyendas de póster y semidioses. Pero ahora solo son estómagos vacíos buscando carne fresca. Así que me conformo con lo que tengo delante. A partir de hoy, vosotros sois los Aesir. Limpiaos la sangre y recargad las armas. Solo acabamos de empezar."'
    },
    {
        id: 'm_kraven',
        title: t.missions.kraven.title,
        description: t.missions.kraven.description,
        objectives: t.missions.kraven.objectives,
        location: { state: 'New York', coordinates: [-74.006, 40.7128] },
        threatLevel: 'ALTA',
        type: 'STANDARD',
        alignment: 'ALIVE',
        prereqs: ['m_intro_0']
    },
    {
        id: 'm_zombie_feast',
        title: 'EL FESTIN DE LOS MUTANTES',
        description: ['La Escuela de Xavier esta fortificada.', 'Cerebro detecta mucha carne fresca dentro.'],
        objectives: [{ title: 'Romper las defensas', desc: 'Destruir los muros.' }],
        location: { state: 'New York', coordinates: [-73.8, 41.0] },
        threatLevel: 'EXTREMA',
        type: 'STANDARD',
        alignment: 'ZOMBIE',
        prereqs: ['m_intro_0']
    },
    {
        id: 'm_flesh',
        title: t.missions.fleshSleeps.title,
        description: t.missions.fleshSleeps.description,
        objectives: t.missions.fleshSleeps.objectives,
        location: { state: 'New Jersey', coordinates: [-74.4, 40.2] },
        threatLevel: 'MEDIA',
        type: 'STANDARD',
        alignment: 'BOTH',
        prereqs: ['m_kraven']
    },
    {
        id: 'm_base_alpha',
        title: t.missions.bases.alpha,
        description: [t.missions.bases.desc],
        objectives: [{ title: t.missions.bases.objSecure, desc: t.missions.bases.objRetrieve }],
        location: { state: 'Colorado', coordinates: [-104.9903, 39.7392] },
        threatLevel: 'BAJA',
        type: 'SHIELD_BASE',
        alignment: 'BOTH'
    },
    {
        id: 'm_surfer',
        type: 'GALACTUS',
        triggerStage: 'SURFER',
        title: t.events.surfer.alive.title,
        description: [t.events.surfer.alive.desc],
        objectives: [{ title: 'Interceptar', desc: 'Detener al Heraldo.' }],
        location: { state: 'Kansas', coordinates: [-98.0, 38.0] },
        threatLevel: 'OMEGA',
        alignment: 'BOTH'
    },
    {
        id: 'boss-galactus',
        type: 'GALACTUS',
        triggerStage: 'GALACTUS',
        title: t.missions.galactus.title,
        description: t.missions.galactus.description,
        objectives: t.missions.galactus.objectives,
        location: { state: 'Kansas', coordinates: [-98.0, 38.0] },
        threatLevel: 'OMEGA++',
        alignment: 'BOTH'
    }
];

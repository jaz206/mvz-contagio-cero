export type Language = 'es' | 'en';

export const translations = {
    es: {
        header: {
            project: "PROYECTO: LÁZARO",
            failure: "FALLO DE CONTENCIÓN",
            biohazard: "PELIGRO BIOLÓGICO",
            clearance: "NIVEL DE ACCESO: OMEGA",
            saving: "GUARDANDO...",
            saved: "GUARDADO",
            logout: "SALIR",
            ticker: {
                scanning: "[ESCANEANDO FRECUENCIAS DE EMERGENCIA...]",
                intel: "[RECUPERANDO INTEL DE S.H.I.E.L.D....]",
                threat: "[ALERTA: NIVEL DE AMENAZA EN AUMENTO]",
                survivors: "[SEÑALES DE VIDA DETECTADAS EN SECTOR 4]",
                hulk: "[ADVERTENCIA: RADIACIÓN GAMMA DETECTADA EN KANSAS]",
                galactus: "[EL CIELO SE VUELVE PÚRPURA... EL FIN SE ACERCA]"
            }
        },
        sidebar: {
            threatLevelTitle: "NIVEL DE AMENAZA",
            threatLevelValue: "CRÍTICO",
            infectionRate: "TASA DE INFECCIÓN: 89%",
            hiveBtn: "ACCESO COLMENA",
            bunkerBtn: "ACCESO BÚNKER",
            campaignMode: "MODO CAMPAÑA",
            activeMissions: "MISIONES ACTIVAS",
            noMissions: "NO HAY MISIONES DISPONIBLES",
            replayStory: "REPETIR INTRO"
        },
        map: {
            sector: "SECTOR",
            loading: "CARGANDO DATOS SATELITALES...",
            error: "ERROR DE CONEXIÓN",
            hive: "COLMENA",
            bunker: "BÚNKER"
        },
        factions: {
            magneto: { name: "Edén Roto (Magneto)" },
            kingpin: { name: "Imperio de la Carne (Kingpin)" },
            hulk: { name: "Tierras Baldías (Hulk)" },
            doom: { name: "Doomsberg (Nueva Latveria)" },
            neutral: { name: "Zona Neutral" }
        },
        login: {
            title: "SHIELD OS",
            subtitle: "SISTEMA DE RESPUESTA A ZOMBIES",
            clearance: "AUTORIZACIÓN REQUERIDA",
            idPrompt: "ESCANEAR IDENTIFICACIÓN BIOMÉTRICA",
            scanning: "ESCANEANDO...",
            granted: "ACCESO CONCEDIDO",
            scanBtn: "INICIAR ESCANEO DE RETINA",
            localBtn: "MODO LOCAL",
            scanHelp: "CONECTA TU CUENTA GOOGLE PARA GUARDAR EN LA NUBE (ADMIN/EDITOR DETECTADO AUTOMÁTICAMENTE).",
            localHelp: "ACCESO LOCAL SIN CUENTA. GUARDA EL PROGRESO EN ESTE NAVEGADOR.",
            accessUnavailable: "ACCESO CON CUENTA NO DISPONIBLE",
            editorPass: "CONTRASEÑA DE MANDO",
            error: "ERROR DE AUTENTICACIÓN",
            passError: "CONTRASEÑA INCORRECTA"
        },
        missionModal: {
            title: "ARCHIVO DE MISIÓN",
            threat: "NIVEL DE AMENAZA",
            briefing: "INFORME DE MISIÓN",
            objectives: "OBJETIVOS PRIMARIOS",
            downloadPdf: "DESCARGAR INFORME TÁCTICO COMPLETO",
            cancel: "CANCELAR",
            reactivate: "REACTIVAR",
            sending: "ENVIANDO...",
            sent: "INFORME ENVIADO",
            complete: "REPORTAR ÉXITO",
            accept: "ACEPTAR MISIÓN",
            outcomeTitle: "INFORME DE DESENLACE",
            closeReport: "ARCHIVAR INFORME"
        },
        bunker: {
            title: "PUESTO DE MANDO AVANZADO",
            hiveTitle: "NEXO DE LA COLMENA",
            return: "VOLVER AL MAPA",
            roster: "LISTA DE ACTIVOS",
            recruit: "RECLUTAR",
            currentStory: "ESTADO ACTUAL",
            objectives: "OBJETIVOS PERSONALES",
            status: "ESTADO",
            unassign: "RETIRAR",
            assign: "ASIGNAR A MISIÓN",
            viewFile: "VER FICHA TÉCNICA",
            manageSquad: "GESTIONAR ESCUADRÓN",
            assignModalTitle: "SELECCIONAR MISIÓN",
            squadModalTitle: "ASIGNACIÓN DE ESCUADRÓN",
            addToMission: "AÑADIR A MISIÓN",
            removeFromMission: "RETIRAR DE MISIÓN",
            noMissions: "NO HAY MISIONES DISPONIBLES",
            cancel: "CANCELAR",
            maxHeroes: "CAPACIDAD MÁXIMA ALCANZADA",
            omega: {
                title: "VIALES DE CURA (NEVERA OMEGA)",
                desc: "Suero Omega desarrollado por Reed Richards: nanobots reprogramados capaces de revertir el bio-patógeno.",
                empty: "RESERVAS AGOTADAS",
                find: "BUSCAR SUMINISTROS",
                found: "¡VIAL DE CURA ENCONTRADO!",
                notFound: "BÚSQUEDA FALLIDA"
            },
            rooms: {
                command: "SALA DE GUERRA",
                commandDesc: "Misiones activas y despliegue táctico.",
                barracks: "BARRACONES",
                barracksDesc: "Agentes en reserva listos para el servicio.",
                medbay: "ALA MÉDICA / CONTENCIÓN",
                medbayDesc: "Tratamiento y escaneo de nuevos sujetos.",
                cerebro: "INTERFAZ CEREBRO",
                cerebroDesc: "Búsqueda y reclutamiento global."
            }
        },
        recruit: {
            title: "RECLUTAMIENTO DE HÉROES",
            selectDb: "BASE DE DATOS DE S.H.I.E.L.D.",
            loadingDb: "ACCEDIENDO A ARCHIVOS...",
            alias: "NOMBRE EN CLAVE",
            name: "NOMBRE REAL",
            fileUrl: "URL DE FICHA (IMAGEN/PDF)",
            scanZombie: "ESCANEAR: SEÑALES ZOMBIE (CURAR)",
            scanHuman: "ESCANEAR: CARNE FRESCA (INFECTAR)",
            adminSeed: "ADMIN: REINICIAR DB",
            seedSuccess: "DB REINICIADA",
            submit: "RECLUTAR AGENTE"
        },
        missionEditor: {
            title: "EDITOR DE MISIONES",
            missionTitle: "TÍTULO DE LA MISIÓN",
            location: "UBICACIÓN (ESTADO)",
            threat: "NIVEL DE AMENAZA",
            type: "TIPO DE MISIÓN",
            prereq: "CONTINUACIÓN DE (REQUISITO)",
            pdfUrl: "URL DEL PDF (OPCIONAL)",
            description: "DESCRIPCIÓN",
            outcome: "DESENLACE (OPCIONAL)",
            objectives: "OBJETIVOS",
            addObjective: "AÑADIR OBJETIVO",
            objTitle: "Título del Objetivo",
            objDesc: "Descripción del Objetivo",
            cancel: "CANCELAR",
            save: "GUARDAR CAMBIOS"
        },
        events: {
            anomaly: {
                alive: {
                    title: "ANOMALÍA CÓSMICA DETECTADA",
                    desc: "LOS SATÉLITES DE ARGUS REGISTRAN UNA PERTURBACIÓN GRAVITATORIA IMPOSIBLE EN EL ESPACIO PROFUNDO. NATASHA ROMANOFF CONFIRMA DESDE EL BÚNKER: UN PLANETA DEL SISTEMA VEGA HA SIDO REDUCIDO A POLVO INSTANTÁNEAMENTE... Y EL RASTRO APUNTA A LA TIERRA.",
                    ack: "CONTINUAR MONITORIZACIÓN"
                },
                zombie: {
                    title: "COMPETENCIA DETECTADA",
                    desc: "EL HAMBRE SIENTE UNA PERTURBACIÓN. HANK PYM (ZOMBIE) INFORMA: ALGO MÁS ESTÁ DEVORANDO PLANETAS EN EL ESPACIO PROFUNDO. ¿ES COMIDA O UN RIVAL?",
                    ack: "RASTREAR PRESA"
                }
            },
            surfer: {
                alive: {
                    title: "LA CAÍDA DEL HERALDO",
                    desc: "OBJETO PLATEADO ENTRÓ EN LA ATMÓSFERA SOBRE KANSAS Y FUE INFECTADO POR LA PLAGA GAMMA DE LAS TIERRAS BALDÍAS. EL VÍDEO CONFIRMA LA INFECCIÓN: SILVER SURFER HA CAÍDO ANTE EL HAMBRE. A PARTIR DE AHORA, AÑADE A SILVER SURFER ZOMBI AL MAZO DE APARICIÓN EN TUS PRÓXIMAS MISIONES.",
                    ack: "ACTIVAR PROTOCOLO OMEGA",
                    image: "https://i.pinimg.com/1200x/ed/22/4b/ed224b12777f7372e1a4b6ca74912cf9.jpg"
                },
                zombie: {
                    title: "COMIDA A DOMICILIO",
                    desc: "UN SER DE PLATA HA ENTRADO EN LA ATMÓSFERA. TIENE SABOR A PODER CÓSMICO. HULK YA LE HA DADO EL PRIMER MORDISCO. AÑADE A SILVER SURFER AL MAZO DE ENEMIGOS DE TUS PRÓXIMAS MISIONES.",
                    ack: "CONSUMIR PODER",
                    image: "https://i.pinimg.com/1200x/ed/22/4b/ed224b12777f7372e1a4b6ca74912cf9.jpg"
                }
            },
            surfer_departed: {
                alive: {
                    title: "EL HERALDO HA INVOCADO A SU AMO",
                    desc: "LA FIRMA DE SILVER SURFER HA DESAPARECIDO DE LA ATMÓSFERA TERRESTRE EN DIRECCIÓN AL ESPACIO PROFUNDO. YA NO VAGA POR NUESTRAS CALLES: HA IDO A GUIAR A GALACTUS HASTA KANSAS. RETIRA A SILVER SURFER DEL MAZO DE APARICIÓN INMEDIATAMENTE.",
                    ack: "ENTENDIDO // RETIRAR DEL MAZO",
                    image: "https://i.pinimg.com/1200x/ed/22/4b/ed224b12777f7372e1a4b6ca74912cf9.jpg"
                },
                zombie: {
                    title: "EL HERALDO HA ESCAPADO AL CIELO",
                    desc: "EL SER DE PLATA HA DESPEGADO HACIA LA ÓRBITA PARA LLAMAR A SU AMO GIGANTE. RETIRA A SILVER SURFER DEL MAZO DE ENEMIGOS: MUY PRONTO EL BANQUETE PRINCIPAL BAJARÁ DE LAS ESTRELLAS.",
                    ack: "RETIRAR DEL MAZO // PREPARAR BANQUETE",
                    image: "https://i.pinimg.com/1200x/ed/22/4b/ed224b12777f7372e1a4b6ca74912cf9.jpg"
                }
            },
            galactus: {
                alive: {
                    title: "LLEGADA DE GALACTUS",
                    desc: "EL DEVORADOR DE MUNDOS HA ECLIPSADO EL SOL SOBRE KANSAS. EL CIELO ARDE EN PÚRPURA Y SUS SIFONES YA DRENAN LA CORTEZA TERRESTRE. NO VIENE A SALVARNOS: VIENE A CONSUMIR EL PLANETA. TODAS LAS OPERACIONES QUEDAN SUPEDITADAS AL JUICIO FINAL.",
                    ack: "PREPARARSE PARA EL JUICIO FINAL",
                    image: "https://i.pinimg.com/736x/03/c7/6c/03c76c56fccbdc6bc57aff5c1b506089.jpg"
                },
                zombie: {
                    title: "EL PLATO PRINCIPAL",
                    desc: "GALACTUS HA LLEGADO. ES GIGANTE. ESTÁ LLENO DE ENERGÍA CÓSMICA. SI NOS COMEMOS A ESTE DIOS ESPACIAL, NUNCA MÁS TENDREMOS HAMBRE. ¡A LA MESA!",
                    ack: "DEVORAR AL DEVORADOR",
                    image: "https://i.pinimg.com/736x/03/c7/6c/03c76c56fccbdc6bc57aff5c1b506089.jpg"
                }
            },
            galactus_defeated: {
                alive: {
                    title: "EL DEVORADOR HA SIDO REPELIDO",
                    desc: "LA SILUETA COLOSAL SE DESVANECE EN EL VACÍO Y EL CIELO RECUPERA SU COLOR SOBRE KANSAS. LA RADIACIÓN RESIDUAL DEL PODER CÓSMICO IMPULSA A VUESTRO ESCUADRÓN: TODOS LOS HÉROES COMIENZAN CON +1 DE PODER INICIAL DURANTE LAS PRÓXIMAS 3 MISIONES.",
                    ack: "CONTINUAR CAMPAÑA",
                    image: "https://i.pinimg.com/736x/03/c7/6c/03c76c56fccbdc6bc57aff5c1b506089.jpg"
                },
                zombie: {
                    title: "PODER CÓSMICO ASIMILADO",
                    desc: "EL DIOS ESPACIAL HA CAÍDO ANTE EL HAMBRE. SU ENERGÍA CORRE POR VUESTRAS VENAS NECRÓTICAS: COMENZÁIS CON HAMBRE 0 Y 1 RASGO ADICIONAL DURANTE LAS PRÓXIMAS 3 MISIONES.",
                    ack: "DOMINAR LA TIERRA",
                    image: "https://i.pinimg.com/736x/03/c7/6c/03c76c56fccbdc6bc57aff5c1b506089.jpg"
                }
            }
        },
        missions: {
            kraven: {
                title: "MH1: LA CAZA MAYOR DE KRAVEN",
                description: [
                    "Kraven el Cazador, el predador zombi de Wilson Fisk, ha marcado las ruinas del sector como su coto de caza personal para asegurar 'mercancía' viva.",
                    "Vuestro único acceso seguro es el túnel del Metro. Debéis evacuar a los supervivientes escondidos antes de que Kraven cobre 2 víctimas y escapar por el Metro."
                ],
                objectives: [
                    { title: "¡Detén la cacería!", desc: "Rescatar y evacuar por el Metro a 3/5 supervivientes (1–4 Héroes) o 4/5 (5–6 Héroes). Entregar un civil en EXIT es gratis y cura +1 Salud." },
                    { title: "Sobrevivir a Kraven (Inmortal)", desc: "Kraven (Res 3, 1 Acc., no capturable) caza a los escoltas y vuelve al Punto A al ser abatido. Derrota si devora 2 Transeúntes." },
                    { title: "Escapar por el Metro (EXIT)", desc: "Una vez completada la cuota, todos los Superhéroes vivos escapan por la Zona EXIT sin enemigos." }
                ]
            },
            fleshSleeps: {
                title: "MH2: EL MATADERO DEL KINGPIN (LA NEVERA)",
                description: ["El testimonio del contable rescatado en el metro nos lleva a 'La Nevera', la antigua prisión reconvertida en central frigorífica de Wilson Fisk para los envíos del pacto de la Tríada.", "Dos de los nuestros siguen encerrados dentro y Kraven bloquea la retirada."],
                objectives: [
                    { title: "Sabotear la maquinaria", desc: "Destruir los 4 ganchos de carga y terminales de Fisk." },
                    { title: "El Dilema de la Celda Doble", desc: "Liberar a los civiles y abrir una de las dos celdas acorazadas." }
                ]
            },
            bases: {
                alpha: "BASE ALPHA",
                beta: "BASE BETA",
                gamma: "BASE GAMMA",
                delta: "BASE DELTA",
                epsilon: "BASE EPSILON",
                zeta: "BASE ZETA",
                desc: "Antigua base de operaciones de S.H.I.E.L.D. bloqueada por el Protocolo Purga. Puede contener suministros vitales.",
                objSecure: "Asegurar el perímetro",
                objRetrieve: "Recuperar datos"
            },
            galactus: {
                title: "EL JUICIO FINAL",
                description: ["Galactus ha comenzado a alimentarse. Debemos detenerlo o la Tierra será destruida.", "Todos los héroes disponibles deben converger en su posición."],
                objectives: [
                    { title: "Atacar a Galactus", desc: "Coordinar un ataque masivo." },
                    { title: "Salvar la Tierra", desc: "Evitar la destrucción total." }
                ]
            }
        },
        heroes: {
            hawkeye: { alias: "HAWKEYE", bio: "Maestro arquero y asesino. Nunca falla." },
            lukecage: { alias: "LUKE CAGE", bio: "Piel impenetrable y fuerza sobrehumana." },
            daredevil: { alias: "DAREDEVIL", bio: "El hombre sin miedo. Sentidos aumentados." },
            thor: { alias: "THOR", bio: "Dios del Trueno. Posee el poder de Mjolnir." },
            storm: { alias: "STORM", bio: "Controla el clima. Una diosa entre mortales." }
        },

        introSequence: {
            alive: [
                {
                    text: "El zumbido en tus oídos es lo único que ahoga los gritos de los moribundos. Sientes sabor a cobre; sangre. El transporte blindado de la Tríada, esa jaula con ruedas que os llevaba al matadero, es ahora un amasijo de metal retorcido y carne quemada. Iban a venderos, a usaros como cobayas o entretenimiento... pero el destino ha tirado los dados.",
                    image: "https://i.postimg.cc/s2krL4L6/Video-con-humo-llamas-y-nubes-1.gif"
                },
                {
                    text: "Te tocas el cuello. El piloto LED del collar inhibidor está apagado. El impacto ha frito los circuitos. Estáis libres. Pero en este mundo, la libertad tiene un precio: ahora sois presas. El humo negro es una baliza; el ruido del choque, una campana de cena para cada mordedor hambriento en cinco kilómetros a la redonda. Ya puedes oír sus gruñidos mezclándose con sirenas distantes.",
                    image: "https://i.postimg.cc/JnyLZtZn/Animacion-realista-de-imagen-estatica.gif"
                },
                {
                    text: "Una figura aparece recortada por las llamas. No lleva el uniforme de la Tríada. Os tiende una mano llena de cicatrices y grasa. “Podéis quedaros ahí tirados y ser el aperitivo, o podéis levantaros y ser los que aprietan el gatillo. El refugio está cerca… pero el asfalto se va a teñir de rojo antes de que lleguemos.”",
                    image: "https://i.postimg.cc/4xpjWHtk/Mind-Video-20251212162510-850.gif"
                }
            ],
            zombie: [
                {
                    text: "Nosotros no fuimos a pelear una guerra. Fuimos a terminar con una. Jennifer Walters (She-Hulk) nos había llamado a gritos. La Tríada (Doom, Magneto, Fisk) había secuestrado a Bruce Banner. Su plan: usar el 'Pulso Nulificador' para convertir a los superhumanos en esclavos. Nuestra misión era sencilla: infiltrarnos en ese laboratorio de hormigón, liberar a Bruce y desmantelar el arma. Estábamos allí, apretando los dientes, listos para la pelea... Pero no pudimos llegar. El Pulso se activó, y todo fue demasiado rápido. Un segundo de retraso fue nuestra condena. El arma falló.",
                    image: "https://i.postimg.cc/m2jR0zNC/Animacion-sutil-de-imagen-original.gif"
                },
                {
                    text: "Cuando las alarmas sonaron, ya estábamos en los pasillos, y el color verde lo inundó todo. El virus nos tocó. Y, en lugar de matarnos, nos despertó. El dolor se desvaneció, y en su lugar llegó el Hambre. No como un grito, sino como un frío constante, un vacío que ningún poder puede apagar. Éramos héroes, y ahora somos el error. El laboratorio es ahora nuestro matadero personal. Y en el corazón del complejo, lo oímos. Hulk no murió. El monstruo despertó. Sin alma, sin freno. Cada latido suyo extiende la plaga Gamma. Ahora entendemos: Hulk es el origen, y lo último que intentamos fue lo que desató la catástrofe.",
                    image: "https://i.postimg.cc/RhvyRdYX/Animacion-sutil-de-vineta-comica.gif"
                },
                {
                    text: "S.H.I.E.L.D. llegó tarde. Sellaron el complejo, bombardearon las coordenadas. Llaman a nuestra casa 'Zona Perdida'. El mundo exterior aún cree que puede contener esto, que puede revertirlo. No saben que el origen sigue rugiendo. No saben que el virus nos ha otorgado un poder que nunca conocimos. Ya no se trata de salvación. Se trata de expansión. Hemos aprendido a caminar con este vacío. Hemos aprendido a usar esta rabia. El virus aprendió a caminar. Y nosotros... vamos a cazarlo todo.",
                    // IMAGEN ACTUALIZADA CON EL NUEVO GIF
                    image: "https://i.postimg.cc/nhGFfZgp/Image-to-Video-(1).gif"
                }
            ]
        },
        story: {
            loading: {
                line1: "INICIALIZANDO...",
                line2: "CARGANDO ARCHIVOS...",
                line3: "ACCEDIENDO A MEMORIA...",
                line4: "SISTEMA LISTO"
            },
            slides: [
                { text: "No hubo trompetas. No hubo cielos rojos ni profecías antiguas cumpliéndose. El fin del mundo no vino del espacio exterior, ni de una dimensión oscura.\nLo construimos nosotros. Aquí. En casa. O mejor dicho, lo construyeron ellos.", image: "https://i.pinimg.com/1200x/18/99/ec/1899ec756f8731e015eb941d7122fbec.jpg" },
                { text: "Fue en un laboratorio estéril. Tres hombres se reunieron allí: Victor Von Doom, Magneto y Wilson Fisk.\nDecidieron que la humanidad era demasiado caótica. Su solución fue la ciencia fría y dura: el Pulso Nulificador, un bio-patógeno nanotecnológico activado por pulso neural para apagar el libre albedrío y convertir a los dioses en soldados obedientes.", image: "https://i.pinimg.com/1200x/71/06/7d/71067db72856dfd6ca03d0d51a679bd6.jpg" },
                { text: "Necesitaban cuerpos para afinar la fórmula. Usaron a Jamie Madrox para multiplicar la replicación celular de la cepa. Usaron a los Reavers para ver si el metal y la carne cibernética podían enfermar. Y funcionó.", image: "https://i.pinimg.com/1200x/99/80/1e/99801e7603e4a770127ce29530f13f87.jpg" },
                { text: "Pero la arrogancia es una pistola cargada que siempre apunta hacia atrás.\nDecidieron probar su obra maestra en Bruce Banner. Buscaban un reactor biológico infinito; lo que consiguieron fue una bomba de extinción.", image: "https://i.pinimg.com/1200x/19/26/53/1926533335a2b27c4a79c9d2632ec83d.jpg" },
                { text: "Cuando el virus tocó la sangre gamma, no obedeció. Se enfureció. La radiación quemó los protocolos de control y mutó la fórmula en necrosis viva y hambre insaciable.", image: "https://i.pinimg.com/1200x/b2/06/15/b20615925dfa53cdf9622fb596cdd5e3.jpg" },
                { text: "Banner no cayó. La cosa que despertó ya no tenía a nadie al volante.\nEl estallido no fue de fuego, fue de contagio. Hulk rugió, y en ese rugido viajaba el fin del mundo.", image: "https://i.pinimg.com/1200x/a8/e9/b7/a8e9b76d6a9a87de0cfba509d5fef534.jpg" },
                { text: "En cuestión de horas, Nueva York era un matadero. Los Vengadores cayeron primero, destrozados por los amigos que intentaban salvar. Los X-Men aguantaron un poco más, solo para ver cómo su escuela se convertía en un buffet libre.", image: "https://i.pinimg.com/1200x/eb/db/e8/ebdbe8d5738acd105654dc8ddad8216f.jpg" },
                { text: "¿Y la Tríada? Doom, Magneto y Fisk fueron alcanzados por su propia creación.\nPero el destino tiene un sentido del humor cruel: sus contramedidas parciales contra el pulso salvaron sus mentes, pero no sus cuerpos.", image: "https://i.pinimg.com/1200x/b9/0a/18/b90a18369639b131f91273f019b699cd.jpg" },
                { text: "La piel se les cayó a tiras y el hambre los devoró por dentro, pero su intelecto permaneció intacto. Ahora se sientan en tronos de huesos, gobernando facciones de pesadilla: Doomsberg, el Edén Roto y el Imperio de la Carne.", image: "https://i.pinimg.com/1200x/e1/02/86/e102864e130bfa5b5f2ffc5a9d9ed9c0.jpg" },
                { text: "Pero hay algo más ahí fuera. S.H.I.E.L.D. sigue activo bajo el Protocolo Purga.\nNo es una agencia; es un fantasma armado cuyos satélites barren la Tierra desde órbita sin descanso.", image: "https://i.pinimg.com/1200x/e2/5c/3a/e25c3ac26e5fc65f9119b6073912e856.jpg" },
                { text: "Una IA paranoica cuyos drones 'Mata-Capas' y androides LMD patrullan las ruinas y blindan las antiguas bases tácticas. No les importa si tu corazón late o si estás podrido: eliminan todo lo que se mueva.", image: "https://i.pinimg.com/1200x/39/c8/cd/39c8cde0a5b56acc78b41c4eecf91f0a.jpg" },
                { text: "Así que aquí estás. De pie sobre las cenizas. Ya no se trata de salvar el mundo. Se trata de ver quién queda en pie.", image: "https://i.pinimg.com/1200x/45/7d/c5/457dc515c61d470eb26cf1727ebd67ea.jpg" },
                { text: "Dime, superviviente... en esta nueva era de monstruos y máquinas: ¿QUÉ ERES TÚ?", image: "https://i.pinimg.com/1200x/18/85/ee/1885ee42132b6976d36896a81f33ad8c.jpg" }
            ],
            choose: "ELIGE TU DESTINO",
            optionA: "SUPERVIVIENTE",
            optionB: "ZOMBIE",
            skip: "OMITIR",
            prev: "ANTERIOR",
            next: "SIGUIENTE"
        },
        tutorial: {
            welcome: { title: "BIENVENIDO A SHIELD", text: "El mundo ha caído, pero la resistencia continúa. Esta es tu interfaz de mando." },
            map_zones: { title: "ZONAS DE CONTROL", text: "El mapa muestra los territorios controlados por las facciones. Ten cuidado al desplegar tus agentes." },
            hulk: { title: "AMENAZA MÓVIL", text: "Hulk Zombie vaga por el mapa. Evita el contacto directo a menos que estés preparado." },
            missions: { title: "MISIONES ACTIVAS", text: "Aquí aparecerán las misiones disponibles. Complétalas para obtener recursos y avanzar en la historia." },
            bunker_entry: { title: "ACCESO AL BÚNKER", text: "Gestiona tu equipo, recluta nuevos héroes y revisa el estado de tus agentes aquí." },
            roster: { title: "LISTA DE AGENTES", text: "Tus héroes disponibles. Haz clic para ver detalles y asignar misiones." },
            file: { title: "EXPEDIENTE", text: "Información detallada del agente. Aquí puedes ver su historia y objetivos personales." },
            recruit: { title: "RECLUTAMIENTO", text: "Busca y recluta nuevos héroes de la base de datos de SHIELD." },
            finish: { title: "LISTO PARA EL COMBATE", text: "Buena suerte, Comandante. La humanidad depende de ti." },
            finishBtn: "FINALIZAR",
            skip: "OMITIR",
            next: "SIGUIENTE"
        }
    },
    en: {
        header: {
            project: "PROJECT: LAZARUS",
            failure: "CONTAINMENT FAILURE",
            biohazard: "BIOHAZARD",
            clearance: "CLEARANCE: OMEGA",
            saving: "SAVING...",
            saved: "SAVED",
            logout: "LOGOUT",
            ticker: {
                scanning: "[SCANNING EMERGENCY FREQUENCIES...]",
                intel: "[RETRIEVING S.H.I.E.L.D. INTEL...]",
                threat: "[ALERT: THREAT LEVEL INCREASING]",
                survivors: "[LIFE SIGNALS DETECTED IN SECTOR 4]",
                hulk: "[WARNING: GAMMA RADIATION DETECTED IN KANSAS]",
                galactus: "[THE SKY TURNS PURPLE... THE END IS NEAR]"
            }
        },
        sidebar: {
            threatLevelTitle: "THREAT LEVEL",
            threatLevelValue: "CRITICAL",
            infectionRate: "INFECTION RATE: 89%",
            hiveBtn: "HIVE ACCESS",
            bunkerBtn: "BUNKER ACCESS",
            campaignMode: "CAMPAIGN MODE",
            activeMissions: "ACTIVE MISSIONS",
            noMissions: "NO MISSIONS AVAILABLE",
            replayStory: "REPLAY INTRO"
        },
        map: {
            sector: "SECTOR",
            loading: "LOADING SATELLITE DATA...",
            error: "CONNECTION ERROR",
            hive: "HIVE",
            bunker: "BUNKER"
        },
        factions: {
            magneto: { name: "Broken Eden (Magneto)" },
            kingpin: { name: "Empire of Flesh (Kingpin)" },
            hulk: { name: "Hulk's Wasteland" },
            doom: { name: "Doomsberg (New Latveria)" },
            neutral: { name: "Neutral Zone" }
        },
        login: {
            title: "SHIELD OS",
            subtitle: "ZOMBIE RESPONSE SYSTEM",
            clearance: "AUTHORIZATION REQUIRED",
            idPrompt: "SCAN BIOMETRIC ID",
            scanning: "SCANNING...",
            granted: "ACCESS GRANTED",
            scanBtn: "INITIATE RETINA SCAN",
            localBtn: "LOCAL MODE",
            scanHelp: "SIGN IN WITH GOOGLE FOR CLOUD SYNC (ADMIN/EDITOR DETECTED AUTOMATICALLY).",
            localHelp: "LOCAL ACCESS WITHOUT ACCOUNT. PROGRESS IS SAVED IN THIS BROWSER.",
            accessUnavailable: "ACCOUNT ACCESS NOT AVAILABLE",
            editorPass: "COMMAND PASSWORD",
            error: "AUTHENTICATION ERROR",
            passError: "INCORRECT PASSWORD"
        },
        missionModal: {
            title: "MISSION FILE",
            threat: "THREAT LEVEL",
            briefing: "MISSION BRIEFING",
            objectives: "PRIMARY OBJECTIVES",
            downloadPdf: "DOWNLOAD FULL TACTICAL REPORT",
            cancel: "CANCEL",
            reactivate: "REACTIVATE",
            sending: "SENDING...",
            sent: "REPORT SENT",
            complete: "REPORT SUCCESS",
            accept: "ACCEPT MISSION",
            outcomeTitle: "MISSION DEBRIEF",
            closeReport: "ARCHIVE REPORT"
        },
        bunker: {
            title: "FORWARD COMMAND POST",
            hiveTitle: "HIVE NEXUS",
            return: "RETURN TO MAP",
            roster: "ASSET LIST",
            recruit: "RECRUIT",
            currentStory: "CURRENT STATUS",
            objectives: "PERSONAL OBJECTIVES",
            status: "STATUS",
            unassign: "WITHDRAW",
            assign: "ASSIGN TO MISSION",
            viewFile: "VIEW PERSONNEL FILE",
            manageSquad: "MANAGE SQUAD",
            assignModalTitle: "SELECT MISSION",
            squadModalTitle: "SQUAD ASSIGNMENT",
            addToMission: "ADD TO MISSION",
            removeFromMission: "REMOVE FROM MISSION",
            noMissions: "NO MISSIONS AVAILABLE",
            cancel: "CANCEL",
            maxHeroes: "MAXIMUM CAPACITY REACHED",
            omega: {
                title: "CURE VIALS (OMEGA VAULT)",
                desc: "Omega Serum developed by Reed Richards: reprogrammed nanobots capable of reversing the bio-pathogen.",
                empty: "RESERVES DEPLETED",
                find: "SCAVENGE SUPPLIES",
                found: "CURE VIAL FOUND!",
                notFound: "SEARCH FAILED"
            },
            rooms: {
                command: "WAR ROOM",
                commandDesc: "Active missions and tactical deployment.",
                barracks: "BARRACKS",
                barracksDesc: "Reserve agents ready for deployment.",
                medbay: "MEDBAY / CONTAINMENT",
                medbayDesc: "Treatment and scanning of new subjects.",
                cerebro: "CEREBRO INTERFACE",
                cerebroDesc: "Global search and recruitment."
            }
        },
        recruit: {
            title: "HERO RECRUITMENT",
            selectDb: "S.H.I.E.L.D. DATABASE",
            loadingDb: "ACCESSING FILES...",
            alias: "CODENAME",
            name: "REAL NAME",
            fileUrl: "FILE URL (IMAGE/PDF)",
            scanZombie: "SCAN: ZOMBIE SIGNALS (CURE)",
            scanHuman: "SCAN: FRESH MEAT (INFECT)",
            adminSeed: "ADMIN: RESET DB",
            seedSuccess: "DB RESET",
            submit: "RECLUTAR AGENTE"
        },
        missionEditor: {
            title: "MISSION EDITOR",
            missionTitle: "MISSION TITLE",
            location: "LOCATION (STATE)",
            threat: "THREAT LEVEL",
            type: "MISSION TYPE",
            prereq: "PREREQUISITE MISSION",
            pdfUrl: "PDF URL (OPTIONAL)",
            description: "DESCRIPTION",
            outcome: "OUTCOME TEXT (OPTIONAL)",
            objectives: "OBJECTIVES",
            addObjective: "ADD OBJECTIVE",
            objTitle: "Objective Title",
            objDesc: "Objective Description",
            cancel: "CANCEL",
            save: "SAVE CHANGES"
        },
        events: {
            anomaly: {
                alive: {
                    title: "COSMIC ANOMALY DETECTED",
                    desc: "ARGUS SATELLITES DETECT AN IMPOSSIBLE GRAVITATIONAL SPIKE IN DEEP SPACE. NATASHA ROMANOFF CONFIRMS FROM THE BUNKER: A PLANET IN THE VEGA SYSTEM VANISHED INSTANTANEOUSLY — AND THE TRAIL LEADS STRAIGHT TO EARTH.",
                    ack: "CONTINUE MONITORING"
                },
                zombie: {
                    title: "COMPETITION DETECTED",
                    desc: "THE HUNGER SENSES A DISTURBANCE. ZOMBIE PYM REPORTS: SOMETHING ELSE IS DEVOURING PLANETS IN DEEP SPACE. IS IT FOOD OR A RIVAL?",
                    ack: "TRACK PREY"
                }
            },
            surfer: {
                alive: {
                    title: "FALL OF THE HERALD",
                    desc: "SILVER OBJECT ENTERED ATMOSPHERE OVER KANSAS AND WAS INFECTED BY THE BADLANDS GAMMA PLAGUE. FOOTAGE CONFIRMS INFECTION: SILVER SURFER HAS FALLEN TO THE HUNGER. ADD ZOMBIE SILVER SURFER TO YOUR SPAWN DECK FOR UPCOMING MISSIONS.",
                    ack: "ACTIVATE OMEGA PROTOCOL",
                    image: "https://i.pinimg.com/1200x/ed/22/4b/ed224b12777f7372e1a4b6ca74912cf9.jpg"
                },
                zombie: {
                    title: "FAST FOOD DELIVERY",
                    desc: "A SILVER BEING HAS ENTERED THE ATMOSPHERE. TASTES LIKE COSMIC POWER. HULK HAS ALREADY TAKEN A BITE. ADD SILVER SURFER TO THE ENEMY DECK FOR UPCOMING MISSIONS.",
                    ack: "CONSUME POWER",
                    image: "https://i.pinimg.com/1200x/ed/22/4b/ed224b12777f7372e1a4b6ca74912cf9.jpg"
                }
            },
            surfer_departed: {
                alive: {
                    title: "THE HERALD HAS SUMMONED HIS MASTER",
                    desc: "SILVER SURFER'S SIGNATURE HAS VANISHED FROM EARTH'S ATMOSPHERE, ASCENDING INTO DEEP SPACE. HE NO LONGER STALKS OUR STREETS — HE HAS GONE TO GUIDE GALACTUS TO KANSAS. REMOVE SILVER SURFER FROM THE SPAWN DECK IMMEDIATELY.",
                    ack: "UNDERSTOOD // REMOVE FROM DECK",
                    image: "https://i.pinimg.com/1200x/ed/22/4b/ed224b12777f7372e1a4b6ca74912cf9.jpg"
                },
                zombie: {
                    title: "THE HERALD FLED TO ORBIT",
                    desc: "THE SILVER ONE HAS LAUNCHED INTO DEEP SPACE TO CALL HIS GIANT MASTER. REMOVE SILVER SURFER FROM THE ENEMY DECK — THE MAIN COURSE DESCENDS SOON.",
                    ack: "REMOVE FROM DECK // PREPARE FEAST",
                    image: "https://i.pinimg.com/1200x/ed/22/4b/ed224b12777f7372e1a4b6ca74912cf9.jpg"
                }
            },
            galactus: {
                alive: {
                    title: "ARRIVAL OF GALACTUS",
                    desc: "THE DEVOURER OF WORLDS HAS ECLIPSED THE SUN OVER KANSAS. THE SKY BURNS VIOLET AS HIS SIPHONS DRAIN EARTH'S CRUST. HE IS NOT HERE TO SAVE US — HE IS HERE TO FEED. ALL OPERATIONS CONVERGE ON JUDGMENT DAY.",
                    ack: "PREPARE FOR JUDGMENT",
                    image: "https://i.pinimg.com/736x/03/c7/6c/03c76c56fccbdc6bc57aff5c1b506089.jpg"
                },
                zombie: {
                    title: "THE MAIN COURSE",
                    desc: "GALACTUS IS HERE. HE IS GIANT. HE IS FULL OF COSMIC ENERGY. IF WE EAT THIS SPACE GOD, WE WILL NEVER HUNGER AGAIN. DINNER IS SERVED!",
                    ack: "DEVOUR THE DEVOURER",
                    image: "https://i.pinimg.com/736x/03/c7/6c/03c76c56fccbdc6bc57aff5c1b506089.jpg"
                }
            },
            galactus_defeated: {
                alive: {
                    title: "THE DEVOURER HAS BEEN REPELLED",
                    desc: "THE COLOSSAL SILHOUETTE RECEDES INTO THE VOID AND THE SKY CLEARS OVER KANSAS. RESIDUAL POWER COSMIC EMPOWERS YOUR SQUAD: ALL HEROES START WITH +1 POWER FOR THE NEXT 3 MISSIONS.",
                    ack: "CONTINUE CAMPAIGN",
                    image: "https://i.pinimg.com/736x/03/c7/6c/03c76c56fccbdc6bc57aff5c1b506089.jpg"
                },
                zombie: {
                    title: "POWER COSMIC ASSIMILATED",
                    desc: "THE SPACE GOD HAS FALLEN TO THE HUNGER. HIS ENERGY SURGES THROUGH YOUR NECROTIC VEINS: START AT HUNGER 0 WITH 1 EXTRA TRAIT FOR THE NEXT 3 MISSIONS.",
                    ack: "CONQUER EARTH",
                    image: "https://i.pinimg.com/736x/03/c7/6c/03c76c56fccbdc6bc57aff5c1b506089.jpg"
                }
            }
        },
        missions: {
            kraven: {
                title: "MH1: KRAVEN'S GREAT HUNT",
                description: [
                    "Kraven the Hunter, Wilson Fisk's undead predator, has marked these urban ruins as his personal hunting ground to harvest live 'merchandise'.",
                    "Your only safe entry is the unstable Subway tunnel. Evacuate the trapped survivors before Kraven claims 2 victims and escape through the Subway."
                ],
                objectives: [
                    { title: "Stop the Hunt", desc: "Rescue and evacuate via Subway EXIT 3/5 survivors (1–4 Heroes) or 4/5 (5–6 Heroes). Dropping off a civilian at EXIT is free and heals +1 Wound." },
                    { title: "Survive Immortal Kraven", desc: "Kraven (Toughness 3, 1 Action, uncapturable) hunts escorts and respawns at Point A when downed. Defeat if he devours 2 Bystanders." },
                    { title: "Escape via Subway (EXIT)", desc: "Once quota is met, all living Super Heroes escape through the clear EXIT Zone." }
                ]
            },
            fleshSleeps: {
                title: "MH2: KINGPIN'S SLAUGHTERHOUSE (THE FRIDGE)",
                description: ["The accountant rescued in the subway led us to 'The Fridge', an old prison turned into Wilson Fisk's cold-storage hub built for the Triad's supply network.", "Two of our own are locked inside and Kraven is blocking the exit."],
                objectives: [
                    { title: "Sabotage the Machinery", desc: "Destroy the 4 loading hooks and Fisk terminals." },
                    { title: "The Twin Cell Dilemma", desc: "Rescue the civilians and open one of the two armored cells." }
                ]
            },
            bases: {
                alpha: "BASE ALPHA",
                beta: "BASE BETA",
                gamma: "BASE GAMMA",
                delta: "BASE DELTA",
                epsilon: "BASE EPSILON",
                zeta: "BASE ZETA",
                desc: "Former S.H.I.E.L.D. operating base locked down by the Purge Protocol. May contain vital supplies.",
                objSecure: "Secure the perimeter",
                objRetrieve: "Retrieve data"
            },
            galactus: {
                title: "JUDGMENT DAY",
                description: ["Galactus has begun to feed. We must stop him or Earth will be destroyed.", "All available heroes must converge on his position."],
                objectives: [
                    { title: "Attack Galactus", desc: "Coordinate a massive attack." },
                    { title: "Save Earth", desc: "Prevent total destruction." }
                ]
            }
        },
        heroes: {
            hawkeye: { alias: "HAWKEYE", bio: "Master archer and assassin. Never misses." },
            lukecage: { alias: "LUKE CAGE", bio: "Unbreakable skin and superhuman strength." },
            daredevil: { alias: "DAREDEVIL", bio: "The Man Without Fear. Heightened senses." },
            thor: { alias: "THOR", bio: "God of Thunder. Wields the power of Mjolnir." },
            storm: { alias: "STORM", bio: "Controls the weather. A goddess among mortals." }
        },

        introSequence: {
            alive: [
                {
                    text: "The ringing in your ears is the only thing drowning out the screams of the dying. You taste copper; blood. The Triad's armored transport, that cage on wheels taking you to the slaughterhouse, is now a twisted mass of metal and burnt flesh. They were going to sell you, use you as guinea pigs or entertainment... but fate has rolled the dice.",
                    image: "https://i.postimg.cc/s2krL4L6/Video-con-humo-llamas-y-nubes-1.gif"
                },
                {
                    text: "You touch your neck. The inhibitor collar's LED is off. The impact fried the circuits. You are free. But in this world, freedom comes at a price: now you are prey. The black smoke is a beacon; the crash noise, a dinner bell for every hungry biter within five kilometers. You can already hear their growls mixing with distant sirens.",
                    image: "https://i.postimg.cc/JnyLZtZn/Animacion-realista-de-imagen-estatica.gif"
                },
                {
                    text: "A figure appears silhouetted by the flames. She doesn't wear the Triad uniform. She extends a hand covered in scars and grease. 'You can stay there lying down and be the appetizer, or you can get up and be the ones pulling the trigger. The shelter is close... but the asphalt is going to run red before we get there.'",
                    image: "https://i.postimg.cc/4xpjWHtk/Mind-Video-20251212162510-850.gif"
                }
            ],
            zombie: [
                {
                    text: "We didn't go to fight a war. We went to end one. Jennifer Walters (She-Hulk) had screamed for us. The Triad (Doom, Magneto, Fisk) had kidnapped Bruce Banner. Their plan: use the 'Nullifier Pulse' to turn superhumans into slaves. Our mission was simple: infiltrate that concrete lab, free Bruce, and dismantle the weapon. We were there, gritting our teeth, ready for the fight... But we couldn't make it. The Pulse activated, and everything happened too fast. A second of delay was our doom. The weapon failed.",
                    image: "https://i.postimg.cc/m2jR0zNC/Animacion-sutil-de-imagen-original.gif"
                },
                {
                    text: "When the alarms rang, we were already in the hallways, and the green color flooded everything. The virus touched us. And, instead of killing us, it woke us up. The pain vanished, and in its place came the Hunger. Not like a scream, but like a constant cold, a void that no power can quench. We were heroes, and now we are the mistake. The lab is now our personal slaughterhouse. And in the heart of the complex, we hear him. Hulk didn't die. The monster woke up. Soulless, unrestrained. Every beat of his heart spreads the Gamma plague. Now we understand: Hulk is the origin, and the last thing we tried was what unleashed the catastrophe.",
                    image: "https://i.postimg.cc/RhvyRdYX/Animacion-sutil-de-vineta-comica.gif"
                },
                {
                    text: "S.H.I.E.L.D. arrived too late. They sealed the complex, bombed the coordinates. They call our home 'Lost Zone'. The outside world still believes it can contain this, that it can reverse it. They don't know the origin is still roaring. They don't know the virus has granted us a power we never knew. It's no longer about salvation. It's about expansion. We have learned to walk with this void. We have learned to use this rage. The virus learned to walk. And we... are going to hunt it all.",
                    image: "https://i.postimg.cc/nhGFfZgp/Image-to-Video-(1).gif"
                }
            ]
        },
        story: {
            loading: {
                line1: "INITIALIZING...",
                line2: "LOADING FILES...",
                line3: "ACCESSING MEMORY...",
                line4: "SYSTEM READY"
            },
            slides: [
                { text: "There were no trumpets. No red skies or ancient prophecies being fulfilled. The end of the world didn't come from outer space, nor from a dark dimension.\nWe built it. Here. At home. Or rather, they built it.", image: "https://i.pinimg.com/1200x/18/99/ec/1899ec756f8731e015eb941d7122fbec.jpg" },
                { text: "It happened in a sterile laboratory. Three men met there: Victor Von Doom, Magneto, and Wilson Fisk.\nThey decided that humanity was too chaotic. Their solution was cold, hard science: the Nullifier Pulse, a nanotech bio-pathogen triggered by a neural pulse to shut down free will and turn gods into obedient soldiers.", image: "https://i.pinimg.com/1200x/71/06/7d/71067db72856dfd6ca03d0d51a679bd6.jpg" },
                { text: "They needed bodies to fine-tune the formula. They used Jamie Madrox to multiply cellular replication of the strain. They used the Reavers to see if metal and cybernetic flesh could get sick. And it worked.", image: "https://i.pinimg.com/1200x/99/80/1e/99801e7603e4a770127ce29530f13f87.jpg" },
                { text: "But arrogance is a loaded gun that always points back at you.\nThey decided to test their masterpiece on Bruce Banner. They sought an infinite biological reactor; what they got was an extinction bomb.", image: "https://i.pinimg.com/1200x/19/26/53/1926533335a2b27c4a79c9d2632ec83d.jpg" },
                { text: "When the virus touched the gamma blood, it didn't obey. It became enraged. Radiation burned away the control protocols and mutated the formula into living necrosis and insatiable hunger.", image: "https://i.pinimg.com/1200x/b2/06/15/b20615925dfa53cdf9622fb596cdd5e3.jpg" },
                { text: "Banner didn't fall. The thing that woke up had no one at the wheel anymore.\nThe blast wasn't fire, it was contagion. Hulk roared, and the end of the world traveled in that roar.", image: "https://i.pinimg.com/1200x/a8/e9/b7/a8e9b76d6a9a87de0cfba509d5fef534.jpg" },
                { text: "In a matter of hours, New York was a slaughterhouse. The Avengers fell first, torn apart by the friends they were trying to save. The X-Men held out a little longer, only to watch their school turn into an open buffet.", image: "https://i.pinimg.com/1200x/eb/db/e8/ebdbe8d5738acd105654dc8ddad8216f.jpg" },
                { text: "And the Triad? Doom, Magneto, and Fisk were caught by their own creation.\nBut fate has a cruel sense of humor: their partial countermeasures against the pulse saved their minds, but not their bodies.", image: "https://i.pinimg.com/1200x/b9/0a/18/b90a18369639b131f91273f019b699cd.jpg" },
                { text: "Their flesh rotted away and hunger hollowed them out, yet their intellect remained intact. Now they sit on thrones of bone, ruling nightmare factions: Doomsberg, Broken Eden, and the Empire of Flesh.", image: "https://i.pinimg.com/1200x/e1/02/86/e102864e130bfa5b5f2ffc5a9d9ed9c0.jpg" },
                { text: "But there is something else out there. S.H.I.E.L.D. is still active under the Purge Protocol.\nIt is not an agency; it is a weaponized ghost whose satellites sweep the Earth relentlessly from orbit.", image: "https://i.pinimg.com/1200x/e2/5c/3a/e25c3ac26e5fc65f9119b6073912e856.jpg" },
                { text: "A paranoid AI whose 'Cape-Killer' drones and LMD androids patrol the ruins and lock down old tactical bases. They don't care whether your heart beats or your flesh is rotten: they eliminate everything that moves.", image: "https://i.pinimg.com/1200x/39/c8/cd/39c8cde0a5b56acc78b41c4eecf91f0a.jpg" },
                { text: "So here you are. Standing on the ashes. It's no longer about saving the world. It's about seeing who is left standing.", image: "https://i.pinimg.com/1200x/45/7d/c5/457dc515c61d470eb26cf1727ebd67ea.jpg" },
                { text: "Tell me, survivor... in this new era of monsters and machines: WHAT ARE YOU?", image: "https://i.pinimg.com/1200x/18/85/ee/1885ee42132b6976d36896a81f33ad8c.jpg" }
            ],
            choose: "CHOOSE YOUR DESTINY",
            optionA: "SURVIVOR",
            optionB: "ZOMBIE",
            skip: "SKIP",
            prev: "PREV",
            next: "NEXT"
        },
        tutorial: {
            welcome: { title: "WELCOME TO SHIELD", text: "The world has fallen, but the resistance continues. This is your command interface." },
            map_zones: { title: "CONTROL ZONES", text: "The map shows territories controlled by factions. Be careful when deploying your agents." },
            hulk: { title: "MOBILE THREAT", text: "Zombie Hulk roams the map. Avoid direct contact unless you are prepared." },
            missions: { title: "ACTIVE MISSIONS", text: "Available missions will appear here. Complete them to gain resources and advance the story." },
            bunker_entry: { title: "BUNKER ACCESS", text: "Manage your team, recruit new heroes, and check the status of your agents here." },
            roster: { title: "AGENT LIST", text: "Your available heroes. Click to view details and assign missions." },
            file: { title: "DOSSIER", text: "Detailed agent information. Here you can view their history and personal objectives." },
            recruit: { title: "RECRUITMENT", text: "Search and recruit new heroes from the SHIELD database." },
            finish: { title: "READY FOR COMBAT", text: "Good luck, Commander. Humanity depends on you." },
            finishBtn: "FINISH",
            skip: "SKIP",
            next: "NEXT"
        }
    }
};

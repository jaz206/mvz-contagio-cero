import React, { useEffect, useState } from 'react';
import { Language } from '../translations';

interface RulesQuickRefModalProps {
    isOpen: boolean;
    onClose: () => void;
    language: Language;
    totalVialsFound: number;
    omegaCylinders: number;
    /** When true, exposes the conditional COSMIC tab for Silver Surfer & Galactus tabletop rules. */
    hasGalactusExpansion?: boolean;
    /** When true, highlights the optional Doom Bots of Latveria module as active. */
    hasDoomBotsModule?: boolean;
}

type RulesTab = 'CORE' | 'SETUP' | 'FISK' | 'MAGNETO' | 'DOOM' | 'COSMIC';

/**
 * Interactive tabletop quick-reference modal for Contagio Cero house rules
 * (Capture, Bite Risk, 15 Omega Vials, Second Chance, and Faction Rules for Fisk, Magneto, and Doom).
 * Designed to be consulted mid-session without leaving the tactical USA map.
 */
export const RulesQuickRefModal: React.FC<RulesQuickRefModalProps> = ({
    isOpen,
    onClose,
    language,
    totalVialsFound,
    omegaCylinders,
    hasGalactusExpansion = false,
    hasDoomBotsModule = false
}) => {
    const [activeTab, setActiveTab] = useState<RulesTab>('CORE');

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const tabs: { id: RulesTab; label: string; accent: string }[] = [
        { id: 'CORE', label: language === 'es' ? 'REGLAS BASE' : 'CORE RULES', accent: 'border-cyan-400 text-cyan-300 bg-cyan-950/50' },
        { id: 'SETUP', label: language === 'es' ? 'CAJA BASE / EXTRAS' : 'CORE BOX / EXTRAS', accent: 'border-emerald-400 text-emerald-300 bg-emerald-950/50' },
        { id: 'FISK', label: 'FISK (NE)', accent: 'border-purple-400 text-purple-300 bg-purple-950/50' },
        { id: 'MAGNETO', label: 'MAGNETO (O)', accent: 'border-red-400 text-red-300 bg-red-950/50' },
        { id: 'DOOM', label: 'DOOM (SE)', accent: 'border-sky-400 text-sky-300 bg-sky-950/50' },
        ...(hasGalactusExpansion
            ? [{ id: 'COSMIC' as RulesTab, label: language === 'es' ? 'CÓSMICO' : 'COSMIC', accent: 'border-fuchsia-400 text-fuchsia-300 bg-fuchsia-950/50' }]
            : [])
    ];

    return (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Referencia rápida de reglas Contagio Cero">
            <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-md" onClick={onClose} />

            <div className="relative w-full max-w-4xl max-h-[88vh] flex flex-col glass-panel border border-cyan-500/50 shadow-[0_0_60px_rgba(6,182,212,0.2)] rounded-sm overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-cyan-900/60 bg-slate-900/70">
                    <div>
                        <div className="text-[10px] font-mono font-bold uppercase tracking-[0.35em] text-cyan-500">
                            ARGUS // MANUAL TÁCTICO DE MESA
                        </div>
                        <h2 className="text-lg md:text-xl font-black uppercase tracking-widest text-white">
                            {language === 'es' ? 'Reglas Caseras — Contagio Cero' : 'House Rules — Contagio Cero'}
                        </h2>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 border border-cyan-800/70 bg-cyan-950/40 font-mono text-[11px] text-cyan-200 tabular-nums">
                            <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                            <span>VIALES: {totalVialsFound}/15</span>
                            <span className="text-slate-500">|</span>
                            <span className="text-emerald-300">NEVERA: {omegaCylinders}</span>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-3 py-1.5 border border-red-800/70 text-red-300 hover:bg-red-950/50 text-xs font-mono font-black uppercase tracking-widest transition-colors"
                        >
                            ESC
                        </button>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2 px-6 py-3 border-b border-slate-800 bg-slate-950/60">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-4 py-2 text-[11px] font-mono font-black uppercase tracking-widest border transition-all ${
                                activeTab === tab.id
                                    ? tab.accent
                                    : 'border-slate-800 text-slate-400 hover:text-white hover:border-slate-600 bg-slate-900/40'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="p-6 overflow-y-auto space-y-5 font-sans text-sm text-slate-200 scrollbar-thin scrollbar-thumb-cyan-900">
                    {activeTab === 'CORE' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <section className="p-4 bg-slate-900/60 border border-cyan-900/50 rounded-sm space-y-2">
                                <h3 className="text-xs font-mono font-black uppercase tracking-[0.2em] text-cyan-400">
                                    1. Protocolo de Captura (Agarre Simple)
                                </h3>
                                <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                                    <li><strong className="text-white">Coste y alcance:</strong> 1 Acción a <strong>Alcance 0</strong> (melé o distancia sin penalizador, usando Poder normal, sin causar daño).</li>
                                    <li><strong className="text-white">Umbral (en la misma Fase):</strong> <strong>Resistencia × 2</strong> fichas entre todo el equipo (<span className="font-mono text-cyan-300">Res 3 → 6</span> · <span className="font-mono text-cyan-300">Res 4 → 8</span> · <span className="font-mono text-cyan-300">Res 5 → 10</span>).</li>
                                    <li><strong className="text-white">Si no llegáis:</strong> Al final de la Fase de Jugadores se zafa y se retiran todas las fichas.</li>
                                    <li><strong className="text-white">Éxito:</strong> Retira la miniatura. Quien pone la última ficha gana <strong>+2 PX</strong> (+3 PX si Res 5+). No aplicable a Jefes únicos.</li>
                                </ul>
                            </section>

                            <section className="p-4 bg-slate-900/60 border border-amber-900/50 rounded-sm space-y-2">
                                <h3 className="text-xs font-mono font-black uppercase tracking-[0.2em] text-amber-400">
                                    2. Traslado, Relevo y Riesgo de Mordisco
                                </h3>
                                <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                                    <li><strong className="text-white">Carga física:</strong> Ocupa el hueco de Transeúnte del captor (o de un aliado en la misma Zona con hueco libre).</li>
                                    <li><strong className="text-white">Relevo / Soltar:</strong> 1 Acción para pasarlo a un aliado en tu Zona. Soltarlo es gratis (vuelve en pie a esa Zona).</li>
                                    <li><strong className="text-white">Forcejeo / Mordisco:</strong> Al inicio de cada <strong>Fase de Enemigos</strong>, el captor lanza <span className="font-mono text-amber-300">1d6</span>: con un <strong>1</strong>, sufre <strong>1 Herida</strong>.</li>
                                    <li><strong className="text-white">Extracción:</strong> Debes salir con él por EXIT o finalizar la misión llevándolo.</li>
                                </ul>
                            </section>

                            <section className="p-4 bg-slate-900/60 border border-emerald-900/50 rounded-sm space-y-2">
                                <h3 className="text-xs font-mono font-black uppercase tracking-[0.2em] text-emerald-400">
                                    3. Nevera Omega — Límite de 15 Viales
                                </h3>
                                <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                                    <li><strong className="text-white">Stock irrepetible:</strong> Solo existen <strong>15 Viales del Suero Omega</strong> en toda la campaña.</li>
                                    <li><strong className="text-white">Reparto oficial:</strong> <span className="font-mono text-emerald-300">1</span> Prólogo + <span className="font-mono text-purple-300">3</span> Fisk + <span className="font-mono text-red-300">3</span> Magneto + <span className="font-mono text-sky-300">4</span> Doom + <span className="font-mono text-cyan-300">4</span> Bases S.H.I.E.L.D. = <strong>15</strong>.</li>
                                    <li><strong className="text-white">Uso en Búnker:</strong> 1 Vial cura a 1 prisionero capturado. Ritual Paciente Cero (Hulk): requiere <strong>3 Viales</strong>.</li>
                                </ul>
                            </section>

                            <section className="p-4 bg-slate-900/60 border border-red-900/50 rounded-sm space-y-2">
                                <h3 className="text-xs font-mono font-black uppercase tracking-[0.2em] text-red-400">
                                    4. Segunda Oportunidad (0 de Salud)
                                </h3>
                                <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                                    <li><strong className="text-white">Sin derrota instantánea:</strong> Que un Héroe llegue a 0 Salud NO termina la misión mientras quede al menos 1 Héroe en pie.</li>
                                    <li><strong className="text-white">1.ª caída (Recuperable):</strong> Sale del roster y entra al mazo enemigo como Zombi. Puede recapturarse y curarse <strong>1 sola vez</strong>.</li>
                                    <li><strong className="text-white">2.ª caída (Irreversible):</strong> Su cuerpo rechaza el Suero Omega y queda <strong>Zombi para siempre</strong>.</li>
                                </ul>
                            </section>

                            <section className="md:col-span-2 p-4 bg-slate-950/75 border border-cyan-500/45 rounded-sm space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="text-xs font-mono font-black uppercase tracking-[0.2em] text-cyan-300">
                                        {language === 'es' ? 'Ejemplo Paso a Paso de Agarre (Cap. América Z · Res 3 → 6 Fichas)' : 'Step-by-Step Grab Example (Zombie Cap · Toughness 3 → 6 Tokens)'}
                                    </h3>
                                    <span className="text-[9.5px] font-mono text-slate-400 uppercase">COOPERATIVO EN MISMA FASE</span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-[11px] text-slate-300 leading-snug">
                                    <div className="p-2.5 bg-slate-900/80 border border-cyan-900/60 rounded-sm">
                                        <div className="text-[10px] font-mono font-black text-cyan-300 mb-1">1. SPIDEY (3/6)</div>
                                        Gasta 1 Acción de Agarre en Zona A (Alcance 0). Saca 3 impactos → coloca <strong>3 fichas</strong> (sin dañar).
                                    </div>
                                    <div className="p-2.5 bg-slate-900/80 border border-emerald-900/60 rounded-sm">
                                        <div className="text-[10px] font-mono font-black text-emerald-300 mb-1">2. PANTHER (6/6)</div>
                                        En la misma Fase entra y suma +3 impactos → <strong>6/6 ¡Capturado!</strong> Gana <strong>+2 PX</strong> y lo carga en su hueco civil.
                                    </div>
                                    <div className="p-2.5 bg-slate-900/80 border border-amber-900/60 rounded-sm">
                                        <div className="text-[10px] font-mono font-black text-amber-300 mb-1">3. 1D6 Y RELEVO</div>
                                        Inicio Fase Enemigos: tira <strong>1d6</strong> (1 = 1 Herida). En su turno gasta <strong>1 Acción</strong> para pasarlo a Thor en su Zona.
                                    </div>
                                    <div className="p-2.5 bg-slate-900/80 border border-sky-900/60 rounded-sm">
                                        <div className="text-[10px] font-mono font-black text-sky-300 mb-1">4. EXIT → BÚNKER</div>
                                        Salen por <strong>EXIT</strong> con él → entra a la Cárcel ARGUS. Allí <strong>1 Vial Omega</strong> lo cura y lo une a AESIR.
                                    </div>
                                </div>
                                <div className="text-[10.5px] text-slate-400 leading-relaxed border-t border-slate-800 pt-2">
                                    <strong className="text-slate-200">FAQ rápido:</strong> No aplicable a Jefes Únicos (Fisk, Magneto, Doom), Silver Surfer ni Apóstoles sin ficha jugable. Si faltan fichas al cerrar la Fase se zafa y se retiran todas. Si el portador cae a 0 HP, el prisionero queda suelto en esa Zona.
                                </div>
                            </section>
                        </div>
                    )}

                    {activeTab === 'SETUP' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <section className="p-4 bg-emerald-950/20 border border-emerald-700/50 rounded-sm space-y-2">
                                    <h3 className="text-xs font-mono font-black uppercase tracking-[0.2em] text-emerald-300">
                                        {language === 'es' ? '1. Jugar SOLO con la Caja Base' : '1. Playing with Core Box ONLY'}
                                    </h3>
                                    <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                                        <li><strong className="text-white">Losetas 100% Caja Base:</strong> Todas las 30 misiones usan únicamente las 9 losetas (1R–9V) de <em>Marvel Zombies: A Zombicide Game</em>.</li>
                                        <li><strong className="text-white">Escuadrón inicial (4 Héroes):</strong> Arrancas con <strong>Black Panther, Ms. Marvel, Spider-Man y Thor</strong> (Strange y Scarlet Witch se desbloquean por historia). Con <em>X-Men Resistance</em> eliges hasta 6.</li>
                                        <li><strong className="text-white">Escáner Biométrico:</strong> Marca solo <code>Core Box</code>; los zombis sorteados saldrán solo de tu caja. Si se agotan los vivos rescatables, usa un Transeúnte Aliado.</li>
                                    </ul>
                                </section>

                                <section className="p-4 bg-cyan-950/20 border border-cyan-700/50 rounded-sm space-y-2">
                                    <h3 className="text-xs font-mono font-black uppercase tracking-[0.2em] text-cyan-300">
                                        {language === 'es' ? '2. Expansiones Oficiales y Extras' : '2. Official Expansions & Extras'}
                                    </h3>
                                    <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                                        <li><strong className="text-white">Expansiones Oficiales:</strong> Marca las cajas que posees en el selector ARGUS. La Web amplía el Escuadrón AESIR, el Escáner Biométrico y activa <strong>Silver Surfer → Galactus</strong> si tienes Galactus.</li>
                                        <li><strong className="text-white">Módulos Opcionales (3D / Custom):</strong> Activa <strong>Doom Bots de Latveria</strong> en el selector de expansiones para desplegar su Guardia Blindada (Setup Turno 1 + 8 cartas) en todo el reino de Doomsberg (<code>MHD1–MHD4</code> y <code>SH07–SH09</code>).</li>
                                    </ul>
                                </section>
                            </div>

                            <section className={`p-4 rounded-sm space-y-2.5 border ${hasDoomBotsModule ? 'bg-emerald-950/30 border-emerald-400/70' : 'bg-slate-900/70 border-slate-700/70'}`}>
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="text-xs font-mono font-black uppercase tracking-[0.2em] text-emerald-300">
                                        🤖 {language === 'es' ? 'Módulo Opcional: Doom Bots de Latveria (MHD1–MHD4 · SH07–SH09)' : 'Optional Module: Doom Bots of Latveria (MHD1–MHD4 · SH07–SH09)'}
                                    </h3>
                                    <span className={`px-2 py-0.5 text-[9px] font-mono font-black uppercase border rounded-sm ${hasDoomBotsModule ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-slate-600 bg-slate-950/60 text-slate-400'}`}>
                                        {hasDoomBotsModule ? (language === 'es' ? 'ACTIVO EN TU CAMPAÑA' : 'ACTIVE') : (language === 'es' ? 'OPCIONAL (8–10 MINIS)' : 'OPTIONAL (8–10 MINIS)')}
                                    </span>
                                </div>
                                <div className="flex flex-col sm:flex-row items-start gap-3">
                                    <img
                                        src="/images/doombot-card-base.jpg"
                                        alt="Carta Doom Bots"
                                        className="w-20 h-[122px] object-cover rounded-[4px] border border-emerald-400/70 shadow-lg shrink-0"
                                    />
                                    <div className="space-y-2 flex-1 min-w-0">
                                        <p className="text-xs text-slate-300 leading-relaxed">
                                            <strong className="text-white">Perfil Unificado:</strong> 1 Acción · <strong className="text-emerald-300">Res 2</strong> · <strong className="text-cyan-300">Rayo Repulsor Alcance 0–1</strong> (1 Herida; sin LdV avanza hacia el <strong>Superhéroe más cercano</strong>) · <strong className="text-amber-300">+2 PX</strong>. <strong className="text-white">Setup Turno 1:</strong> 2 en Zona de Doom (<code>MHD1–4</code>) o 1 en Spawn cercano (<code>SH07–09</code>). Prioridad 1 junto a Brutos · <strong>Escudo Doombot</strong> · Adaptación (<code>MHD2–4</code>): 1d6 con <strong>6</strong> explota (1 Herida).
                                        </p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] font-mono text-slate-300">
                                            <div className="p-2 bg-slate-950/60 border border-slate-800 rounded-sm"><strong className="text-emerald-300">#DB1–#DB3 Patrulla (×3):</strong> Az 1 · Am 1 · Na 2 · Ro 2</div>
                                            <div className="p-2 bg-slate-950/60 border border-slate-800 rounded-sm"><strong className="text-emerald-300">#DB4–#DB6 Repulsor (×3):</strong> Az 1 · Am 2 · Na 2 · Ro 3</div>
                                            <div className="p-2 bg-slate-950/60 border border-slate-800 rounded-sm"><strong className="text-emerald-300">#DB7 Escolta (×1):</strong> Az 1 · Am 1(+1 Doom) · Na 2(+1) · Ro 2(+2)</div>
                                            <div className="p-2 bg-slate-950/60 border border-slate-800 rounded-sm"><strong className="text-amber-300">#DB8 Avance Impetuoso (×1):</strong> Aparecen y luego se activan</div>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <section className="p-4 bg-slate-900/70 border border-slate-700/70 rounded-sm space-y-2.5">
                                <h3 className="text-xs font-mono font-black uppercase tracking-[0.2em] text-amber-300">
                                    {language === 'es' ? '3. Tabla de Proxies (Solo Caja Base)' : '3. Core Box Proxy Reference'}
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
                                    <div className="p-2.5 bg-slate-950/60 border border-slate-800 rounded-sm">
                                        <span className="font-mono text-emerald-300 font-bold">Hulk · Scarlet Witch · Strange:</span> Ya incluidos en Caja Base.
                                    </div>
                                    <div className="p-2.5 bg-slate-950/60 border border-slate-800 rounded-sm">
                                        <span className="font-mono text-purple-300 font-bold">Wilson Fisk (MHK2):</span> Bruto destacado o Hulk Zombi + Hoja de Jefe.
                                    </div>
                                    <div className="p-2.5 bg-slate-950/60 border border-slate-800 rounded-sm">
                                        <span className="font-mono text-red-300 font-bold">Magneto (MHMM2):</span> Captain America Zombi o Iron Man Zombi + Hoja de Jefe.
                                    </div>
                                    <div className="p-2.5 bg-slate-950/60 border border-slate-800 rounded-sm">
                                        <span className="font-mono text-sky-300 font-bold">Doctor Doom (MHD1–MHD4):</span> Iron Man Zombi + Hoja Progresiva I–IV.
                                    </div>
                                    <div className="p-2.5 bg-slate-950/60 border border-slate-800 rounded-sm sm:col-span-2">
                                        <span className="font-mono text-amber-300 font-bold">Lugartenientes (Kraven · Electro · Mysterio · Emma · Bestia):</span> Cualquier Héroe Zombi libre de Caja Base (Deadpool, Capt. Marvel, Wasp…) usando el perfil de la misión.
                                    </div>
                                </div>
                            </section>
                        </div>
                    )}

                    {activeTab === 'FISK' && (
                        <div className="space-y-4">
                            <div className="p-4 bg-purple-950/25 border border-purple-700/50 rounded-sm">
                                <h3 className="text-xs font-mono font-black uppercase tracking-[0.2em] text-purple-300 mb-2">
                                    REGLAS FISK — Activas en MHK1 y MHK2
                                </h3>
                                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                                    <li><strong className="text-white">Regresa la Banda:</strong> En MHK1 los Brutos tienen <strong>Resistencia 3</strong>. En MHK2 (Fase 1), mientras haya 1 Bruto en la Zona de Fisk, Fisk es <strong>inmune al daño</strong> y esos Brutos tienen Res 3.</li>
                                    <li><strong className="text-white">Solo Nunca es Seguro (fin Fase Jugadores):</strong> En MHK1, cada Héroe solo invoca 1 Caminante adyacente (<strong>DESACTIVADA si completasteis MH3</strong>). En MHK2, Fisk y su Zona avanzan 1 Zona gratis hacia el Héroe solitario más cercano.</li>
                                </ul>
                            </div>
                            <div className="p-4 bg-slate-900/70 border border-purple-900/50 rounded-sm">
                                <h3 className="text-xs font-mono font-black uppercase tracking-[0.2em] text-white mb-2">
                                    JEFE ÚNICO: WILSON FISK (MHK2 · 3 Heridas · Res 4 · Incapturable)
                                </h3>
                                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                                    <li><strong className="text-purple-300">Fase 1 (Empresario Intacto):</strong> 2 Acciones (1 Herida), Escudo de Brutos, <em>Masa Implacable</em> (empuja 1 Zona; +1 Herida si choca contra pared/puerta cerrada) y <em>Cierre Corporativo</em> (cierra 1 puerta a Alcance 0–2).</li>
                                    <li><strong className="text-red-300">Fase 2 (La Furia del Viudo — al abrirse la jaula o 1 Herida):</strong> Pierde escudo/cierres; gana <strong>3 Acciones</strong> y ataques de <strong>2 Heridas</strong>. Avanza hacia Vanessa, pero un Héroe en su Zona le obliga a atacar primero (barrera humana).</li>
                                    <li><strong className="text-amber-300">Sinergia Electro (MH3):</strong> Si salvasteis a Max y lo desplegáis, gana +1 dado vs Fisk y puede gastar 1 Poder para ignorar Masa Implacable.</li>
                                </ul>
                            </div>
                        </div>
                    )}

                    {activeTab === 'MAGNETO' && (
                        <div className="space-y-4">
                            <div className="p-4 bg-red-950/25 border border-red-700/50 rounded-sm">
                                <h3 className="text-xs font-mono font-black uppercase tracking-[0.2em] text-red-300 mb-2">
                                    REGLAS MAGNETO — Activas en MHMM1 y MHMM2
                                </h3>
                                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                                    <li><strong className="text-white">Pulso de Polaridad (fin Fase Enemigos — solo en CALLE):</strong> Lanza <span className="font-mono text-red-300">1d6</span> → <strong>1–3</strong> atrae 1 Zona al centro; <strong>4–6</strong> repele 1 Zona al borde (1 Herida si choca). Estar en interiores protege totalmente.</li>
                                    <li><strong className="text-white">Sello del Umbral (MHM3 Opcional):</strong> MHM2 y MHM4 son obligatorias; si saltasteis <strong>MHM3</strong> (Opcional) → Spawn Azul de refuerzo activo desde Ronda 1 en MHMM1 y MHMM2.</li>
                                </ul>
                            </div>
                            <div className="p-4 bg-slate-900/70 border border-red-900/50 rounded-sm">
                                <h3 className="text-xs font-mono font-black uppercase tracking-[0.2em] text-white mb-2">
                                    JEFE ÚNICO: MAGNETO — EL PROFETA DEL METAL (MHMM2 · 3 Heridas · Res 4)
                                </h3>
                                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                                    <li><strong className="text-red-300">Fase 1 (Escudo del Profeta):</strong> 2 Acciones, inmune a distancia hasta derribar los 3 Pilares Magnéticos (Res 3 c/u); <em>Atracción del Profeta</em> arrastra 1 Héroe a Alcance 1–2 a su Zona.</li>
                                    <li><strong className="text-amber-300">Fase 2 (La Ira del Mártir — al quedar con 1 Herida):</strong> Cae la Cúpula; gana <strong>3 Acciones</strong>, ataques de <strong>2 Heridas</strong> y <em>Tormenta de Acero</em> contra calles en Línea de Visión.</li>
                                </ul>
                            </div>
                        </div>
                    )}

                    {activeTab === 'DOOM' && (
                        <div className="space-y-4">
                            <div className="p-4 bg-sky-950/25 border border-sky-700/50 rounded-sm">
                                <h3 className="text-xs font-mono font-black uppercase tracking-[0.2em] text-sky-300 mb-2">
                                    REGLAS DOOM — Escalado Progresivo (Sin Lugartenientes · Fases I → IV)
                                </h3>
                                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                                    <li><strong className="text-white">Fase I (MHD1 · Res 4):</strong> <em>Armadura de Latveria</em> — Rayos 0–1 (1 Herida) y Escudo Doombot (Doom es último en Prioridad mientras haya 1 Bruto en su Zona).</li>
                                    <li><strong className="text-white">Fase II (MHD2 · Res 4):</strong> Suma <em>Protocolo de Adaptación</em> — Brutos explotan con 5–6 (1 Herida en Zona) y las cartas de ¡Activación Extra! descartadas se barajan de nuevo cada Fase Final.</li>
                                    <li><strong className="text-white">Fase III (MHD3 · Res 5):</strong> Suma <em>Drenaje Arcano</em> — Héroes a Alcance 0–1 pierden 1 Poder al inicio de su activación y el grupo de zombis adyacente más cercano avanza hacia Doom.</li>
                                    <li><strong className="text-emerald-300">Fase IV (MHD4 · 3 Heridas · Res 5 → 4 con Strange):</strong> Reúne I+II+III y con 1 Herida desbloquea <em>La Voluntad del Soberano</em> (2 Acciones, 2 Heridas, sella 1 puerta/ronda). Rescatar a <strong>Doctor Strange</strong> en 7V (3 Poder) ANULA Drenaje Arcano y baja la Res. de Doom a 4.</li>
                                </ul>
                            </div>
                        </div>
                    )}

                    {activeTab === 'COSMIC' && (
                        <div className="space-y-4">
                            <div className="p-4 bg-fuchsia-950/25 border border-fuchsia-700/55 rounded-sm">
                                <h3 className="text-xs font-mono font-black uppercase tracking-[0.2em] text-fuchsia-300 mb-2">
                                    ARCO CÓSMICO — SILVER SURFER Y EL DEVORADOR DE MUNDOS
                                </h3>
                                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                                    <li><strong className="text-amber-300">1. Anomalía Orbital (Sombra 16%):</strong> Aviso de espacio profundo. Aún no cambia el mazo de mesa.</li>
                                    <li><strong className="text-lime-300">2. Heraldo en Caza (3 misiones · Sombra 30%→48%):</strong> Tras ser mordido por Hulk en Kansas, <strong>AÑADE A SILVER SURFER (ESTELA PLATEADA) ZOMBI</strong> al Mazo de Aparición de tus próximas 3 misiones (si tienes la expansión Galactus). También puedes interceptarlo en <strong>MS1: La Caída del Heraldo</strong> (no acelera a Galactus).</li>
                                    <li><strong className="text-cyan-300">3. Repeler al Heraldo (Incapturable en Modo Héroe):</strong> Silver Surfer no puede ser agarrado ni reclutado en Modo Héroe. Abatirlo/repelerlo otorga <strong>+1 misión de margen</strong> antes de Galactus y <strong>+1 Poder inicial en Ronda 1</strong> durante El Juicio Final.</li>
                                    <li><strong className="text-fuchsia-300">4. Heraldo en Órbita (2–3 misiones · Sombra 72%→86%):</strong> Al cumplirse las 3 misiones o tras MS1, Surfer asciende al espacio a llamar a su amo. <strong>RETIRA A SILVER SURFER DEL MAZO DE APARICIÓN</strong> inmediatamente.</li>
                                    <li><strong className="text-white">5. El Juicio Final — Galactus (Eclipse 100%):</strong> Todas las operaciones convergen en Kansas (puedes usar 1 sola vez <em>Posponer 1 misión</em>). Vencer a Galactus otorga <strong>+1 Poder inicial durante 3 misiones</strong> (Modo Héroe) o <strong>Hambre 0 + 1 Rasgo</strong> (Modo Zombi), sin alterar el límite de 15 Viales.</li>
                                </ul>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

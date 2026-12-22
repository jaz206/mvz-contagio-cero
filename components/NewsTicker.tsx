import React, { useEffect, useState } from 'react';
import { WorldStage } from '../types';

interface NewsTickerProps {
    alignment: 'ALIVE' | 'ZOMBIE';
    worldStage: WorldStage;
    urgentMessage?: string | null;
    controlledZones?: {
        kingpin: boolean;
        magneto: boolean;
        doom: boolean;
        hulk: boolean;
    };
}

const buildAliveNews = (zones?: NewsTickerProps['controlledZones']) => [
    zones?.kingpin
        ? "✓ SECTOR NORESTE ASEGURADO: Balizas ARGUS operativas tras la caída del Imperio de la Carne."
        : "⚠ ALERTA: Horda masiva detectada moviéndose por el Imperio de la Carne (Costa Este).",
    "📡 ARGUS: Ventana de vuelo ciego del Quinjet disponible para despliegues en mundo abierto.",
    "🧪 NEVERA OMEGA: Recuerda el límite máximo de 15 Viales del Suero Omega en toda la campaña.",
    zones?.magneto
        ? "✓ SECTOR OESTE ASEGURADO: Interferencias psíquicas y magnéticas del Edén Roto neutralizadas."
        : "🛡️ ARGUS: Se buscan reclutas con inmunidad psíquica para operación en el Edén Roto (Oeste).",
    zones?.hulk
        ? "✓ TIERRAS BALDÍAS ESTABILIZADAS: Paciente Cero contenido en el Búnker ARGUS."
        : "⚠ URGENTE: Evacuar sector central, Hulk Zombi ha sido avistado en las Tierras Baldías.",
    zones?.doom
        ? "✓ PROTOCOLO PURGA APAGADO: Los satélites hostiles de Doomsberg han quedado desconectados."
        : "👁️ VIGILANCIA: Satélites del Protocolo Purga detectan anomalías en Doomsberg (Sureste).",
    "💊 SUMINISTROS: Convoy de medicinas emboscado en la Ruta 66."
];

const NEWS_ZOMBIE = [
    "🧠 HAMBRE: La reserva de carne en Nueva York se agota.",
    "🍖 CAZA: Detectado asentamiento humano en los túneles de Morlock.",
    "👑 KINGPIN: Ofrece recompensa por la cabeza de Punisher (preferiblemente cruda).",
    "⚠ PELIGRO: Magneto está fortificando la atmósfera. Difícil acceso aéreo.",
    "🩸 FESTÍN: Las ruinas de Westchester aún atraen carroñeros y supervivientes.",
    "🧟 EVOLUCIÓN: Nuevas cepas detectadas. El virus se adapta."
];

const NEWS_ANOMALY = [
    "🛰️ ARGUS ESPACIO PROFUNDO: Perturbación gravitatoria imposible detectada en el sistema Vega.",
    "⚠ ALERTA ORBITAL: Natasha Romanoff mantiene los satélites de largo alcance fijados al horizonte norte.",
    "🌌 SENSOR OMEGA: Una masa planetaria anómala atraviesa la nube de Oort a velocidad superlumínica."
];

const NEWS_SURFER_HUNTING = [
    "☄ HERALDO INFECTADO: Silver Surfer ha caído ante la plaga gamma en Kansas — AÑADE SU CARTA AL MAZO DE APARICIÓN.",
    "⚡ PODER CÓSMICO NECRO: Estelas verde-plateadas cruzan el cielo norteamericano a Mach 42.",
    "🛡️ ARGUS: Intercepta a Silver Surfer en MS1 (Kansas) o repélelo en combate para ganar +1 misión de margen.",
    "⚠ PROTOCOLO DE CAPTURA: Agarre Res 4 (8 fichas) sobre Silver Surfer elimina al Heraldo de El Juicio Final."
];

const NEWS_SURFER_DEPARTED = [
    "🚨 ACCIÓN EN MESA: RETIRA A SILVER SURFER DEL MAZO DE APARICIÓN — YA HA ABANDONADO LA ATMÓSFERA.",
    "🌌 BALIZA CÓSMICA ACTIVA: Silver Surfer ha ascendido a órbita para guiar a Galactus hasta Kansas.",
    "🌑 ECLIPSE EN PROGRESO: La sombra del Devorador oscurece el cielo del norte mientras se acerca."
];

const NEWS_GALACTUS = [
    "🌌 ALERTA OMEGA: EL DEVORADOR DE MUNDOS HA ECLIPSADO NORTEAMÉRICA.",
    "💀 CIELOS PÚRPURAS: La radiación cósmica aumenta un 500% sobre Kansas.",
    "⚠ PRIORIDAD ABSOLUTA: Todas las operaciones convergen en EL JUICIO FINAL.",
    "🌍 FIN DEL MUNDO: Sifones planetarios drenando la corteza terrestre hacia Kansas.",
    "🛡️ ARGUS: Protocolo 'Juicio Final' activado. Puedes usar 'Posponer 1 misión' una sola vez si es crítico."
];

const NEWS_GALACTUS_DEFEATED = [
    "✨ ÓRBITA DESPEJADA: Galactus ha sido repelido — el cielo vuelve a brillar sobre Kansas.",
    "⚡ PODER CÓSMICO RESIDUAL: Bonificación de campaña activa durante las próximas 3 misiones.",
    "🛡️ ARGUS: Reanudando operaciones contra los tronos restantes de la Tríada."
];

export const NewsTicker: React.FC<NewsTickerProps> = ({ alignment, worldStage, urgentMessage, controlledZones }) => {
    const [displayMessage, setDisplayMessage] = useState<string | null>(null);

    useEffect(() => {
        if (urgentMessage) {
            setDisplayMessage(urgentMessage);
            const timer = setTimeout(() => setDisplayMessage(null), 10000);
            return () => clearTimeout(timer);
        }
    }, [urgentMessage]);

    let activeNews = alignment === 'ALIVE' ? buildAliveNews(controlledZones) : NEWS_ZOMBIE;
    let colorClass = alignment === 'ALIVE' ? 'text-cyan-400 bg-cyan-950/90 border-cyan-800' : 'text-lime-400 bg-lime-950/90 border-lime-800';
    let label = "EN DIRECTO";
    let dotColor = "text-red-500";

    if (worldStage === 'ANOMALY') {
        activeNews = NEWS_ANOMALY;
        colorClass = 'text-amber-200 bg-amber-950/90 border-amber-500/70 shadow-[0_0_20px_rgba(245,158,11,0.3)]';
        label = "ANOMALÍA ORBITAL";
        dotColor = "text-amber-400";
    } else if (worldStage === 'SURFER_HUNTING') {
        activeNews = NEWS_SURFER_HUNTING;
        colorClass = 'text-slate-100 bg-slate-900/95 border-lime-400/75 shadow-[0_0_25px_rgba(132,204,22,0.35)]';
        label = "HERALDO EN CAZA";
        dotColor = "text-lime-400";
    } else if (worldStage === 'SURFER_DEPARTED') {
        activeNews = NEWS_SURFER_DEPARTED;
        colorClass = 'text-fuchsia-100 bg-purple-950/90 border-purple-400/80 shadow-[0_0_28px_rgba(168,85,247,0.5)]';
        label = "HERALDO EN ÓRBITA";
        dotColor = "text-fuchsia-400";
    } else if (worldStage === 'GALACTUS') {
        activeNews = NEWS_GALACTUS;
        colorClass = 'text-fuchsia-200 bg-purple-950/95 border-fuchsia-500 shadow-[0_0_35px_rgba(192,38,211,0.65)]';
        label = "EXTINCIÓN OMEGA";
        dotColor = "text-fuchsia-400";
    } else if (worldStage === 'GALACTUS_DEFEATED') {
        activeNews = NEWS_GALACTUS_DEFEATED;
        colorClass = 'text-emerald-200 bg-emerald-950/90 border-emerald-500/70 shadow-[0_0_20px_rgba(16,185,129,0.35)]';
        label = "ÓRBITA DESPEJADA";
        dotColor = "text-emerald-400";
    }

    if (displayMessage) {
        if (worldStage === 'GALACTUS') {
            colorClass = 'text-white bg-gradient-to-r from-purple-900 via-fuchsia-700 to-purple-900 border-fuchsia-400 shadow-[0_0_30px_rgba(217,70,239,0.85)]';
            label = "EXTINCIÓN OMEGA";
            dotColor = "text-fuchsia-200";
        } else if (worldStage === 'SURFER_DEPARTED') {
            colorClass = 'text-white bg-gradient-to-r from-slate-900 via-purple-700 to-slate-900 border-fuchsia-300 shadow-[0_0_25px_rgba(168,85,247,0.75)]';
            label = "RETIRAR DEL MAZO";
            dotColor = "text-fuchsia-200";
        } else if (worldStage === 'SURFER_HUNTING') {
            colorClass = 'text-slate-950 bg-gradient-to-r from-slate-200 via-lime-200 to-cyan-200 border-white shadow-[0_0_25px_rgba(132,204,22,0.75)]';
            label = "HERALDO EN CAZA";
            dotColor = "text-lime-700";
        } else {
            colorClass = 'text-white bg-blue-600 border-blue-400 shadow-[0_0_20px_rgba(37,99,235,0.8)]';
            label = "ÚLTIMA HORA";
            dotColor = "text-white";
        }
    }

    return (
        <div className={`w-full flex-none relative h-8 ${colorClass} border-t flex items-center overflow-hidden z-50 select-none shadow-[0_-5px_20px_rgba(0,0,0,0.5)] transition-all duration-500`}>
            <div className="flex items-center gap-2 px-4 bg-slate-900 h-full z-10 border-r border-inherit shrink-0">
                <span className={`animate-pulse ${dotColor}`}>●</span>
                <span className="text-[10px] font-bold tracking-widest uppercase">{label}</span>
            </div>
            <div className="whitespace-nowrap overflow-hidden flex-1 relative flex items-center">
                {displayMessage ? (
                    <div className="w-full text-center font-bold tracking-[0.16em] text-xs animate-pulse px-4 truncate">
                        {displayMessage}
                    </div>
                ) : (
                    <div className="inline-block animate-[ticker_120s_linear_infinite] pl-[100%]">
                        {activeNews.map((item, i) => (
                            <span key={i} className="mx-8 text-xs font-mono tracking-wide uppercase">
                                {item} <span className="opacity-50 mx-2">///</span>
                            </span>
                        ))}
                        {activeNews.map((item, i) => (
                            <span key={`dup-${i}`} className="mx-8 text-xs font-mono tracking-wide uppercase">
                                {item} <span className="opacity-50 mx-2">///</span>
                            </span>
                        ))}
                    </div>
                )}
            </div>

            <style>{`
                @keyframes ticker {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-100%); }
                }
            `}</style>
        </div>
    );
};

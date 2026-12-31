import React, { useRef, useEffect, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { feature } from 'topojson-client';
import { fetchUSATopoJSON } from '../services/topojsonService';
import { CosmicArcState, USATopoJSON, Mission, WorldStage } from '../types';
import { translations, Language } from '../translations';
import { GITHUB_ZOMBIE_LOGO_URL, GITHUB_SHIELD_LOGO_URL } from '../services/characterGithubImageService';
import { computeGalactusEmergence, SURFER_HUNTING_MAX_TURNS } from '../utils/cosmicStateMachine';
import { useViewportMode } from '../hooks/useViewportMode';
import {
    playAnomalyPulse,
    playGalactusDefeated,
    playGalactusHorn,
    playSurferAscent,
    playSurferEntry,
    playSurferInfectionClash,
    setGalactusRumble
} from '../services/cosmicAudioService';

interface USAMapProps {
    language: Language;
    missions: Mission[];
    completedMissionIds: Set<string>;
    onMissionComplete: (id: string) => void;
    onMissionSelect: (mission: Mission) => void;
    onBunkerClick: () => void;
    factionStates: {
        magneto: Set<string>;
        kingpin: Set<string>;
        hulk: Set<string>;
        doom: Set<string>;
    };
    playerAlignment?: 'ALIVE' | 'ZOMBIE' | null;
    worldStage: WorldStage;
    surferTurnCount?: number;
    cosmicArc?: CosmicArcState;
    /** Increments whenever EventModal closes so map reveal VFX trigger after modal dismissal. */
    revealEpoch?: number;
    /** Optional callback for the one-time "Posponer 1 misión" safety valve during GALACTUS. */
    onPostponeGalactus?: () => void;
    controlledZones: {
        magneto: boolean;
        kingpin: boolean;
        hulk: boolean;
        doom: boolean;
    };
}

interface SurferRenderTarget {
    px: [number, number];
    infected: boolean;
    ascending?: boolean;
    clashAtTarget?: boolean;
}

export const USAMap: React.FC<USAMapProps> = ({
    language,
    missions,
    completedMissionIds,
    onMissionSelect,
    onBunkerClick,
    factionStates,
    playerAlignment,
    worldStage,
    surferTurnCount = 0,
    cosmicArc,
    revealEpoch = 0,
    onPostponeGalactus,
    controlledZones
}) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const gMapRef = useRef<d3.Selection<SVGGElement, unknown, null, undefined> | null>(null);
    const gMissionsRef = useRef<d3.Selection<SVGGElement, unknown, null, undefined> | null>(null);
    const gTokensRef = useRef<d3.Selection<SVGGElement, unknown, null, undefined> | null>(null);
    const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
    const galactusShadowLayerRef = useRef<HTMLDivElement | null>(null);
    const projectionRef = useRef<d3.GeoProjection | null>(null);
    const [isZoomed, setIsZoomed] = useState(false);
    const [showMobileLegend, setShowMobileLegend] = useState(false);
    const { isMobile, isTouch } = useViewportMode();
    const [isRevealShaking, setIsRevealShaking] = useState(false);

    const galactusEmergence = useMemo(() => {
        if (cosmicArc) return computeGalactusEmergence(cosmicArc);
        if (worldStage === 'GALACTUS') return 1.0;
        if (worldStage === 'SURFER_DEPARTED') return 0.35;
        return 0;
    }, [cosmicArc, worldStage, surferTurnCount]);

    const galactusShadowPct = Math.round(galactusEmergence * 100);
    const surferTurnsRemaining = Math.max(1, SURFER_HUNTING_MAX_TURNS - (cosmicArc?.surferHuntingTurns ?? surferTurnCount));
    const galactusMissionsRemaining = cosmicArc
        ? Math.max(1, cosmicArc.surferDepartedThreshold - cosmicArc.surferDepartedTurns)
        : 2;

    const COMPACT_STATE_LABELS: Record<string, string> = {
        'New York': 'NY',
        'Pennsylvania': 'PA',
        'New Jersey': 'NJ',
        'Massachusetts': 'MA',
        'Connecticut': 'CT',
        'Rhode Island': 'RI',
        'Vermont': 'VT',
        'New Hampshire': 'NH',
        'Maryland': 'MD',
        'Delaware': 'DE',
        'District of Columbia': '',
        'West Virginia': 'WV',
        'Virginia': 'VA',
        'Mississippi': 'MS',
        'Alabama': 'AL',
        'South Carolina': 'SC',
        'North Carolina': 'NC',
        'Indiana': 'IN',
        'Illinois': 'IL',
        'Ohio': 'OH',
        'Kentucky': 'KY',
        'Tennessee': 'TN',
        'Louisiana': 'LA',
        'Hawaii': 'HI',
        'Maine': 'ME',
        'Georgia': 'GA',
        'Florida': 'FL'
    };

    const extractMissionCode = (mission: Mission): string => {
        if (mission.id === 'm_surfer') return 'SURFER';
        if (mission.id === 'boss-galactus') return 'GALACTUS';
        if (mission.id === 'm_hulk_gamma') return 'GAMMA';
        const title = mission.title || '';
        const match = title.match(/^([A-Z]{2,4}\d+)\b/i);
        return match ? match[1].toUpperCase() : title.slice(0, 4).toUpperCase();
    };

    const animatedRoutesRef = useRef<Set<string>>(new Set());
    const previousControlledZonesRef = useRef(controlledZones);

    const [usData, setUsData] = useState<USATopoJSON | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

    const [tooltip, setTooltip] = useState<{ x: number, y: number, mission: Mission, factionName: string } | null>(null);
    const [hoveredSector, setHoveredSector] = useState<{ stateName: string; factionKey: 'magneto' | 'kingpin' | 'hulk' | 'doom' | null; factionName: string } | null>(null);

    const [hulkLocation, setHulkLocation] = useState<[number, number]>([-98.5, 39.8]);
    const [surferTarget, setSurferTarget] = useState<SurferRenderTarget | null>(null);

    const hulkTimerRef = useRef<NodeJS.Timeout | null>(null);
    const surferTimerRef = useRef<NodeJS.Timeout | null>(null);
    const surferFollowupTimerRef = useRef<NodeJS.Timeout | null>(null);

    const hulkCurrentLocRef = useRef<[number, number]>([-98.5, 39.8]);
    const meetingInProgressRef = useRef(false);
    const surferInfectedRef = useRef(false);
    const lastSurferPxRef = useRef<[number, number] | null>(null);

    const t = translations[language];

    // --- DEFINICIÓN DE ANIMACIONES CSS ---
    useEffect(() => {
        const styleId = 'map-animations';
        if (!document.getElementById(styleId)) {
            const style = document.createElement('style');
            style.id = styleId;
            style.innerHTML = `
            @keyframes dash-flow { to { stroke-dashoffset: -20; } }
            .line-flowing { animation: dash-flow 1s linear infinite; }

            @keyframes pulse-ring {
                0% { transform: scale(1); opacity: 0.8; stroke-width: 2px; }
                100% { transform: scale(2.5); opacity: 0; stroke-width: 0px; }
            }
            .shield-pulse {
                transform-box: fill-box; transform-origin: center;
                animation: pulse-ring 2s cubic-bezier(0, 0, 0.2, 1) infinite;
                pointer-events: none;
            }
          `;
            document.head.appendChild(style);
        }
    }, []);

    useEffect(() => {
        hulkCurrentLocRef.current = hulkLocation;
    }, [hulkLocation]);

    // Post-modal reveal choreography + optional Web Audio cosmic SFX
    useEffect(() => {
        setGalactusRumble(worldStage === 'GALACTUS');
        return () => {
            if (worldStage === 'GALACTUS') setGalactusRumble(false);
        };
    }, [worldStage]);

    useEffect(() => {
        if (revealEpoch <= 0) return;
        if (worldStage === 'ANOMALY') {
            playAnomalyPulse();
        } else if (worldStage === 'SURFER_HUNTING') {
            playSurferEntry();
        } else if (worldStage === 'SURFER_DEPARTED') {
            playSurferAscent();
        } else if (worldStage === 'GALACTUS') {
            playGalactusHorn();
            setIsRevealShaking(true);
            const tmr = setTimeout(() => setIsRevealShaking(false), 900);
            return () => clearTimeout(tmr);
        } else if (worldStage === 'GALACTUS_DEFEATED') {
            playGalactusDefeated();
        }
    }, [revealEpoch, worldStage]);

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const data = await fetchUSATopoJSON();
                if (!data || !data.objects || !data.objects.states) throw new Error("Formato TopoJSON inválido");
                setUsData(data);
            } catch (err: any) {
                setError(`ERROR DE DATOS: ${err.message}`);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;

        const updateFromRect = (rect: { width: number; height: number }) => {
            if (rect.width > 0 && rect.height > 0) {
                setDimensions((prev) =>
                    Math.abs(prev.width - rect.width) < 1 && Math.abs(prev.height - rect.height) < 1
                        ? prev
                        : { width: rect.width, height: rect.height }
                );
            }
        };

        updateFromRect(el.getBoundingClientRect());

        const observer = new ResizeObserver((entries) => {
            window.requestAnimationFrame(() => {
                if (!Array.isArray(entries) || !entries.length) return;
                updateFromRect(entries[0].contentRect);
            });
        });
        observer.observe(el);
        return () => observer.disconnect();
    }, [loading, error]);

    const { projection, pathGenerator } = useMemo(() => {
        if (!usData || !usData.objects || !usData.objects.states || dimensions.width === 0 || dimensions.height === 0) {
            return { projection: null, pathGenerator: null };
        }
        try {
            const statesFeatureCollection = feature(usData as any, usData.objects.states as any);
            const padX = dimensions.width < 640 ? 10 : 0;
            const padY = dimensions.width < 640 ? 12 : 0;
            const proj = d3.geoAlbersUsa().fitExtent(
                [[padX, padY], [Math.max(padX + 10, dimensions.width - padX), Math.max(padY + 10, dimensions.height - padY)]],
                statesFeatureCollection as any
            );
            const path = d3.geoPath().projection(proj);
            return { projection: proj, pathGenerator: path };
        } catch (e) {
            return { projection: null, pathGenerator: null };
        }
    }, [usData, dimensions]);

    useEffect(() => {
        projectionRef.current = projection;
    }, [projection]);

    // --- LÓGICA DE DESBLOQUEO DE ZONAS (HELPER) ---
    const isZoneUnlocked = (zone: 'magneto' | 'kingpin' | 'hulk' | 'doom') => {
        if (playerAlignment !== 'ZOMBIE') return true;

        const unlocks = {
            magneto: false,
            kingpin: false,
            hulk: false,
            doom: false
        };
        return unlocks[zone];
    };

    const isControlledState = (stateName: string) => {
        if (factionStates.magneto.has(stateName)) return controlledZones.magneto;
        if (factionStates.kingpin.has(stateName)) return controlledZones.kingpin;
        if (factionStates.hulk.has(stateName)) return controlledZones.hulk;
        if (factionStates.doom.has(stateName)) return controlledZones.doom;
        return false;
    };

    const getControlledZoneKey = (stateName: string): 'magneto' | 'kingpin' | 'hulk' | 'doom' | null => {
        if (factionStates.magneto.has(stateName)) return 'magneto';
        if (factionStates.kingpin.has(stateName)) return 'kingpin';
        if (factionStates.hulk.has(stateName)) return 'hulk';
        if (factionStates.doom.has(stateName)) return 'doom';
        return null;
    };

    const getFactionName = (state: string) => {
        if (playerAlignment === 'ZOMBIE') {
            if (factionStates.magneto.has(state) && isZoneUnlocked('magneto')) return t.factions.magneto.name;
            if (factionStates.kingpin.has(state) && isZoneUnlocked('kingpin')) return t.factions.kingpin.name;
            if (factionStates.hulk.has(state) && isZoneUnlocked('hulk')) return t.factions.hulk.name;
            if (factionStates.doom.has(state) && isZoneUnlocked('doom')) return t.factions.doom.name;

            return "TERRITORIO DE CAZA (EEUU)";
        }

        if (factionStates.magneto.has(state)) return t.factions.magneto.name;
        if (factionStates.kingpin.has(state)) return t.factions.kingpin.name;
        if (factionStates.hulk.has(state)) return t.factions.hulk.name;
        if (factionStates.doom.has(state)) return t.factions.doom.name;
        return t.factions.neutral.name;
    };

    // --- LÓGICA DE MOVIMIENTO DE HULK (Pausada durante GALACTUS o si el Paciente Cero ya fue contenido) ---
    useEffect(() => {
        if (!usData || !pathGenerator || !projection || worldStage === 'GALACTUS' || completedMissionIds.has('m_hulk_gamma')) return;
        const getDistance = (a: [number, number], b: [number, number]) => Math.sqrt(Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2));
        const jumpHulk = () => {
            if (meetingInProgressRef.current) { hulkTimerRef.current = setTimeout(jumpHulk, 1000); return; }
            const statesFeatureCollection = feature(usData as any, usData!.objects.states as any) as any;

            let validStates = statesFeatureCollection.features;
            if (playerAlignment === 'ALIVE') {
                validStates = statesFeatureCollection.features.filter((f: any) => factionStates.hulk.has(f.properties.name));
            }

            if (validStates.length > 0) {
                const candidates: { coords: [number, number], dist: number }[] = [];
                const currentLoc = hulkCurrentLocRef.current;
                validStates.forEach((state: any) => {
                    const centroid = pathGenerator.centroid(state);
                    if (projection.invert && centroid && !isNaN(centroid[0])) {
                        const coords = projection.invert(centroid) as [number, number];
                        if (coords) { const dist = getDistance(currentLoc, coords); if (dist > 0.5) candidates.push({ coords, dist }); }
                    }
                });

                if (playerAlignment === 'ZOMBIE') {
                    candidates.sort(() => Math.random() - 0.5);
                } else {
                    candidates.sort((a, b) => a.dist - b.dist);
                }

                const poolSize = Math.min(candidates.length, 4);
                if (poolSize > 0) {
                    const randomIndex = Math.floor(Math.random() * poolSize);
                    setHulkLocation(candidates[randomIndex].coords);
                    hulkTimerRef.current = setTimeout(jumpHulk, 6000);
                } else { hulkTimerRef.current = setTimeout(jumpHulk, 3000); }
            }
        };
        if (hulkTimerRef.current) clearTimeout(hulkTimerRef.current);
        hulkTimerRef.current = setTimeout(jumpHulk, 2400);
        return () => { if (hulkTimerRef.current) clearTimeout(hulkTimerRef.current); };
    }, [worldStage, completedMissionIds, usData, pathGenerator, projection, factionStates, playerAlignment]);

    // --- 4-ACT SILVER SURFER PIXEL-SPACE VISUAL ARC ---
    useEffect(() => {
        if (surferTimerRef.current) clearTimeout(surferTimerRef.current);
        if (surferFollowupTimerRef.current) clearTimeout(surferFollowupTimerRef.current);

        if (!usData || !pathGenerator || !projection || dimensions.width === 0 || dimensions.height === 0) {
            return;
        }

        const getRandomStatePx = (): [number, number] => {
            const statesFeatureCollection = feature(usData as any, usData!.objects.states as any) as any;
            const featuresList = statesFeatureCollection.features || [];
            for (let attempt = 0; attempt < 8; attempt += 1) {
                const randomFeature = featuresList[Math.floor(Math.random() * featuresList.length)];
                const centroid = pathGenerator.centroid(randomFeature);
                if (centroid && !Number.isNaN(centroid[0]) && !Number.isNaN(centroid[1])) {
                    return [centroid[0], centroid[1]];
                }
            }
            const fallback = projection([-98.5, 39.8]);
            return fallback || [dimensions.width * 0.5, dimensions.height * 0.5];
        };

        let roamInterval: ReturnType<typeof setInterval> | null = null;

        if (worldStage === 'SURFER_HUNTING') {
            if (surferTurnCount === 0) {
                // Act 1: Pure liquid chrome entry from upper sky -> Act 2: Collision & clash with Hulk -> Mutation to infected silver-violet -> Continuous comic surfing!
                meetingInProgressRef.current = true;
                surferInfectedRef.current = false;
                const entryPx: [number, number] = [dimensions.width * 0.12, -42];
                const hulkPx = projection(hulkCurrentLocRef.current) || [dimensions.width * 0.5, dimensions.height * 0.52];
                setSurferTarget({ px: entryPx, infected: false });

                surferTimerRef.current = setTimeout(() => {
                    setSurferTarget({ px: [hulkPx[0], hulkPx[1]], infected: false, clashAtTarget: true });

                    surferFollowupTimerRef.current = setTimeout(() => {
                        meetingInProgressRef.current = false;
                        surferInfectedRef.current = true;
                        setSurferTarget({ px: getRandomStatePx(), infected: true });
                        roamInterval = setInterval(() => {
                            setSurferTarget({ px: getRandomStatePx(), infected: true });
                        }, 6800);
                    }, 4600);
                }, 420);
            } else {
                // Act 3: Infected Surfer continuously surfing across the U.S.A. during the 3 hunting missions
                meetingInProgressRef.current = false;
                surferInfectedRef.current = true;
                setSurferTarget({ px: getRandomStatePx(), infected: true });
                roamInterval = setInterval(() => {
                    setSurferTarget({ px: getRandomStatePx(), infected: true });
                }, 6800);
            }
        } else if (worldStage === 'SURFER_DEPARTED') {
            // Act 4: Infected Surfer launches skyward to summon Galactus
            meetingInProgressRef.current = false;
            surferInfectedRef.current = true;
            const startPx = lastSurferPxRef.current || projection([-98.0, 38.0]) || [dimensions.width * 0.5, dimensions.height * 0.5];
            setSurferTarget({ px: startPx, infected: true });

            surferTimerRef.current = setTimeout(() => {
                setSurferTarget({
                    px: [dimensions.width * 0.5, -85],
                    infected: true,
                    ascending: true
                });
                surferFollowupTimerRef.current = setTimeout(() => {
                    setSurferTarget(null);
                }, 3600);
            }, 350);
        } else {
            meetingInProgressRef.current = false;
            surferInfectedRef.current = false;
            setSurferTarget(null);
        }

        return () => {
            if (surferTimerRef.current) clearTimeout(surferTimerRef.current);
            if (surferFollowupTimerRef.current) clearTimeout(surferFollowupTimerRef.current);
            if (roamInterval) clearInterval(roamInterval);
        };
    }, [worldStage, surferTurnCount, revealEpoch, usData, pathGenerator, projection, dimensions.width, dimensions.height]);


    useEffect(() => {
        if (!usData || !svgRef.current || !projection || !pathGenerator) return;

        const svg = d3.select(svgRef.current);
        const defs = svg.select('defs');

        if (svg.select('g.layer-map').empty()) {
            svg.selectAll('*').remove();
            const defs = svg.append("defs");

            const createGlowFilter = (id: string, color: string) => {
                const filter = defs.append("filter").attr("id", id).attr("x", "-50%").attr("y", "-50%").attr("width", "200%").attr("height", "200%");
                filter.append("feGaussianBlur").attr("stdDeviation", "3").attr("result", "coloredBlur");
                const feMerge = filter.append("feMerge");
                feMerge.append("feMergeNode").attr("in", "coloredBlur");
                feMerge.append("feMergeNode").attr("in", "SourceGraphic");
                filter.append("feDropShadow").attr("dx", 0).attr("dy", 0).attr("stdDeviation", 4).attr("flood-color", color).attr("flood-opacity", 0.8);
            };

            createGlowFilter("glow-magneto", "#ef4444");
            createGlowFilter("glow-kingpin", "#d946ef");
            createGlowFilter("glow-hulk", "#84cc16");
            createGlowFilter("glow-doom", "#06b6d4");
            createGlowFilter("glow-neutral", "#fbbf24");
            createGlowFilter("glow-boss", "#9333ea");
            createGlowFilter("glow-shield", "#06b6d4");
            createGlowFilter("glow-surfer", "#e2e8f0");

            defs.append("clipPath").attr("id", "bunker-clip").append("circle").attr("cx", 0).attr("cy", 0).attr("r", 12);

            const surferGrad = defs.append('radialGradient').attr('id', 'surfer-chrome').attr('cx', '35%').attr('cy', '30%').attr('r', '70%');
            surferGrad.append('stop').attr('offset', '0%').attr('stop-color', '#ffffff');
            surferGrad.append('stop').attr('offset', '55%').attr('stop-color', '#cbd5e1');
            surferGrad.append('stop').attr('offset', '100%').attr('stop-color', '#64748b');

            const surferInfectedGrad = defs.append('radialGradient').attr('id', 'surfer-infected').attr('cx', '35%').attr('cy', '30%').attr('r', '70%');
            surferInfectedGrad.append('stop').attr('offset', '0%').attr('stop-color', '#ecfccb');
            surferInfectedGrad.append('stop').attr('offset', '48%').attr('stop-color', '#84cc16');
            surferInfectedGrad.append('stop').attr('offset', '100%').attr('stop-color', '#3f6212');

            // Diagonal tactical hatch patterns for liberated / assimilated territories (unmistakable vs Doomsberg, zero glare)
            const heroSafePattern = defs.append('pattern')
                .attr('id', 'safe-zone-hatch-hero')
                .attr('width', 10)
                .attr('height', 10)
                .attr('patternUnits', 'userSpaceOnUse')
                .attr('patternTransform', 'rotate(45)');
            heroSafePattern.append('rect').attr('width', 10).attr('height', 10).attr('fill', 'rgba(6, 78, 59, 0.44)');
            heroSafePattern.append('line').attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', 10).attr('stroke', 'rgba(52, 211, 153, 0.28)').attr('stroke-width', 2);

            const zombieSafePattern = defs.append('pattern')
                .attr('id', 'safe-zone-hatch-zombie')
                .attr('width', 10)
                .attr('height', 10)
                .attr('patternUnits', 'userSpaceOnUse')
                .attr('patternTransform', 'rotate(45)');
            zombieSafePattern.append('rect').attr('width', 10).attr('height', 10).attr('fill', 'rgba(26, 46, 5, 0.52)');
            zombieSafePattern.append('line').attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', 10).attr('stroke', 'rgba(163, 230, 53, 0.28)').attr('stroke-width', 2);

            const gMain = svg.append('g').attr('class', 'g-main');
            gMapRef.current = gMain.append('g').attr('class', 'layer-map');
            gMissionsRef.current = gMain.append('g').attr('class', 'layer-missions');
            gTokensRef.current = gMain.append('g').attr('class', 'layer-tokens');

            const computeMarkerScale = (k: number) => (1 + Math.min(0.35, Math.max(0, k - 1) * 0.08)) / k;

            const zoom = d3.zoom<SVGSVGElement, unknown>()
                .scaleExtent([1, 8])
                .on('zoom', (event) => {
                    gMain.attr('transform', event.transform.toString());
                    if (galactusShadowLayerRef.current) {
                        galactusShadowLayerRef.current.style.transform = `translate3d(${event.transform.x}px, ${event.transform.y}px, 0) scale(${event.transform.k})`;
                    }
                    const k = event.transform.k;
                    const mScale = computeMarkerScale(k);
                    setIsZoomed(k > 1.08);

                    svg.selectAll('.bunker').attr('transform', function () {
                        const coords = d3.select(this).attr('data-coords')?.split(',').map(Number) || [0, 0];
                        return `translate(${coords[0]},${coords[1]}) scale(${mScale})`;
                    });

                    svg.selectAll('text.label').style('font-size', `${Math.max(4.5, 8.5 / Math.pow(k, 0.85))}px`);

                    if (gMissionsRef.current && projectionRef.current) {
                        const activeProj = projectionRef.current;
                        gMissionsRef.current.selectAll('g.mission-marker').attr('transform', function (d: any) {
                            const coords = activeProj(d.location.coordinates);
                            return coords ? `translate(${coords[0]}, ${coords[1]}) scale(${mScale})` : 'translate(-100,-100)';
                        });
                    }

                    if (gTokensRef.current) {
                        gTokensRef.current.selectAll('.token-group').each(function () {
                            const sel = d3.select(this);
                            const transform = sel.attr('transform');
                            if (transform) {
                                const translateMatch = transform.match(/translate\(([^)]+)\)/);
                                if (translateMatch) {
                                    sel.attr('transform', `${translateMatch[0]} scale(${mScale})`);
                                }
                            }
                        });
                    }
                });

            zoomBehaviorRef.current = zoom;
            svg.call(zoom);
        }

        const gMap = gMapRef.current;
        if (!gMap) return;

        const statesFeatureCollection = feature(usData as any, usData.objects.states as any) as any;
        const statesFeatures = statesFeatureCollection.features;

        const getFactionStyle = (stateName: string) => {
            // --- MODO ZOMBIE: EVOLUCIÓN DEL MAPA ---
            if (playerAlignment === 'ZOMBIE') {
                // 1. Si la zona está desbloqueada, mostramos su color
                if (factionStates.magneto.has(stateName) && isZoneUnlocked('magneto')) return 'fill-red-900/60 stroke-red-500 stroke-[1px] hover:fill-red-700 hover:stroke-red-300 hover:stroke-[2px]';
                if (factionStates.kingpin.has(stateName) && isZoneUnlocked('kingpin')) return 'fill-purple-900/60 stroke-purple-500 stroke-[1px] hover:fill-purple-700 hover:stroke-purple-300 hover:stroke-[2px]';
                if (factionStates.hulk.has(stateName) && isZoneUnlocked('hulk')) return 'fill-lime-900/40 stroke-lime-700 stroke-[1px] hover:fill-lime-900/70 hover:stroke-lime-400 hover:stroke-[2px]';
                if (factionStates.doom.has(stateName) && isZoneUnlocked('doom')) return 'fill-cyan-900/40 stroke-cyan-700 stroke-[1px] hover:fill-cyan-900/70 hover:stroke-cyan-400 hover:stroke-[2px]';

                // 2. Si no está desbloqueada, estilo unificado oscuro
                return 'fill-slate-900/90 stroke-slate-700 stroke-[1px] hover:fill-lime-900/30 hover:stroke-lime-500 hover:stroke-[2px]';
            }

            // --- MODO ALIVE: SIEMPRE MUESTRA FACCIONES ---
            if (factionStates.magneto.has(stateName)) return 'fill-red-900/60 stroke-red-500 stroke-[1px] hover:fill-red-700 hover:stroke-red-300 hover:stroke-[2px]';
            if (factionStates.kingpin.has(stateName)) return 'fill-purple-900/60 stroke-purple-500 stroke-[1px] hover:fill-purple-700 hover:stroke-purple-300 hover:stroke-[2px]';
            if (factionStates.hulk.has(stateName)) return 'fill-lime-900/40 stroke-lime-700 stroke-[1px] hover:fill-lime-900/70 hover:stroke-lime-400 hover:stroke-[2px]';
            if (factionStates.doom.has(stateName)) return 'fill-cyan-900/40 stroke-cyan-700 stroke-[1px] hover:fill-cyan-900/70 hover:stroke-cyan-400 hover:stroke-[2px]';

            // Neutral
            return 'fill-slate-800/60 stroke-slate-600 stroke-[1px] hover:fill-slate-700 hover:stroke-slate-400 hover:stroke-[2px]';
        };

        gMap.selectAll('path.state')
            .data(statesFeatures)
            .join('path')
            .attr('class', (d: any) => `state ${getFactionStyle(d.properties.name)} transition-all duration-200 cursor-crosshair`)
            .attr('d', pathGenerator as any)
            .attr('data-controlled', (d: any) => (isControlledState(d.properties.name) ? 'true' : 'false'))
            .style('filter', 'none')
            .style('stroke-width', (d: any) => (isControlledState(d.properties.name) ? 1.4 : 1))
            .on('mouseenter', (_event, d: any) => {
                const stateName = d?.properties?.name || '';
                const factionKey = getControlledZoneKey(stateName);
                setHoveredSector({
                    stateName,
                    factionKey,
                    factionName: getFactionName(stateName)
                });
            })
            .on('mouseleave', () => {
                setHoveredSector(null);
            })
            .on('click', (event, d: any) => {
                event.stopPropagation();
                const bounds = pathGenerator.bounds(d);
                const dx = bounds[1][0] - bounds[0][0];
                const dy = bounds[1][1] - bounds[0][1];
                const x = (bounds[0][0] + bounds[1][0]) / 2;
                const y = (bounds[0][1] + bounds[1][1]) / 2;
                const scale = Math.max(1, Math.min(8, 0.9 / Math.max(dx / dimensions.width, dy / dimensions.height)));
                const translate = [dimensions.width / 2 - scale * x, dimensions.height / 2 - scale * y];
                const svg = d3.select(svgRef.current);
                if (zoomBehaviorRef.current) {
                    svg.transition().duration(700).call(
                        zoomBehaviorRef.current.transform,
                        d3.zoomIdentity.translate(translate[0], translate[1]).scale(scale)
                    );
                }
            });

        const newlyControlledZoneKeys = (['magneto', 'kingpin', 'hulk', 'doom'] as const).filter((zoneKey) => {
            return controlledZones[zoneKey] && !previousControlledZonesRef.current[zoneKey];
        });

        const controlledFeatures = statesFeatures.filter((d: any) => isControlledState(d.properties.name));
        const safeHatchUrl = playerAlignment === 'ZOMBIE' ? 'url(#safe-zone-hatch-zombie)' : 'url(#safe-zone-hatch-hero)';
        const safeStrokeColor = playerAlignment === 'ZOMBIE' ? 'rgba(163, 230, 53, 0.62)' : 'rgba(52, 211, 153, 0.62)';
        const controlledOverlay = gMap.selectAll('g.controlled-zone-overlay')
            .data(controlledFeatures, (d: any) => d.properties.name)
            .join(
                (enter) => {
                    const group = enter.append('g').attr('class', 'controlled-zone-overlay pointer-events-none');

                    group.append('path')
                        .attr('class', 'controlled-zone-fill')
                        .attr('d', pathGenerator as any)
                        .style('fill', safeHatchUrl)
                        .style('stroke', safeStrokeColor)
                        .style('stroke-width', 1.25)
                        .style('stroke-dasharray', 'none');

                    group.append('path')
                        .attr('class', 'controlled-zone-border')
                        .attr('d', pathGenerator as any)
                        .style('fill', 'none')
                        .style('stroke', playerAlignment === 'ZOMBIE' ? 'rgba(217, 249, 157, 0.25)' : 'rgba(167, 243, 208, 0.25)')
                        .style('stroke-width', 0.8)
                        .style('stroke-dasharray', '4 6');

                    return group;
                },
                (update) => {
                    update.select('path.controlled-zone-fill')
                        .attr('d', pathGenerator as any)
                        .style('fill', safeHatchUrl)
                        .style('stroke', safeStrokeColor);
                    update.select('path.controlled-zone-border')
                        .attr('d', pathGenerator as any);
                    return update;
                },
                (exit) => exit.remove()
            );

        controlledOverlay.each(function (d: any) {
            const group = d3.select(this as SVGGElement);
            const pathNode = group.select<SVGPathElement>('path.controlled-zone-fill').node();
            if (!pathNode) return;

            const zoneKey = getControlledZoneKey(d.properties.name);
            const shouldExpand = zoneKey ? newlyControlledZoneKeys.includes(zoneKey) : false;

            group.selectAll('circle.zone-node').remove();

            const centroid = pathGenerator.centroid(d);
            const cx = centroid?.[0];
            const cy = centroid?.[1];
            if (!shouldExpand || cx === undefined || cy === undefined || Number.isNaN(cx) || Number.isNaN(cy)) return;

            const bounds = pathGenerator.bounds(d);
            const maxRadius = Math.max(
                Math.abs(bounds[1][0] - cx),
                Math.abs(bounds[1][1] - cy),
                Math.abs(bounds[0][0] - cx),
                Math.abs(bounds[0][1] - cy)
            ) + 12;

            const clipId = `controlled-zone-clip-${d.properties.name.replace(/\s+/g, '-').toLowerCase()}`;
            defs.select(`#${clipId}`).remove();
            const clipPath = defs.append('clipPath')
                .attr('id', clipId);

            const clipCircle = clipPath.append('circle')
                .attr('cx', cx)
                .attr('cy', cy)
                .attr('r', 0);

            group.select('path.controlled-zone-fill')
                .attr('clip-path', `url(#${clipId})`)
                .style('fill', safeHatchUrl)
                .style('opacity', 1);

            clipCircle
                .transition()
                .duration(3400)
                .ease(d3.easeCubicOut)
                .attr('r', maxRadius);
        });

        const zoneCoreData = (['magneto', 'kingpin', 'hulk', 'doom'] as const)
            .filter((zoneKey) => controlledZones[zoneKey])
            .map((zoneKey) => ({
                zoneKey,
                features: statesFeatures.filter((feature: any) => factionStates[zoneKey].has(feature.properties.name))
            }))
            .filter((entry) => entry.features.length > 0);

        const controlledZoneCore = gMap.selectAll('g.controlled-zone-core')
            .data(zoneCoreData, (d: any) => d.zoneKey)
            .join(
                (enter) => enter.append('g').attr('class', 'controlled-zone-core pointer-events-none'),
                (update) => update,
                (exit) => exit.remove()
            );

        controlledZoneCore.each(function (d: any) {
            const group = d3.select(this as SVGGElement);
            const centroids = d.features
                .map((feature: any) => pathGenerator.centroid(feature))
                .filter((centroid: [number, number]) => centroid && !Number.isNaN(centroid[0]) && !Number.isNaN(centroid[1]));

            if (!centroids.length) return;

            const cx = d3.mean(centroids, (item: [number, number]) => item[0]);
            const cy = d3.mean(centroids, (item: [number, number]) => item[1]);
            if (cx === undefined || cy === undefined) return;

            group.attr('transform', `translate(${cx},${cy})`);
            group.selectAll('*').remove();

            const isZombieMode = playerAlignment === 'ZOMBIE';
            const coreStroke = isZombieMode ? 'rgba(163, 230, 53, 0.72)' : 'rgba(52, 211, 153, 0.72)';
            const coreAccent = isZombieMode ? '#bef264' : '#6ee7b7';
            const pillFill = isZombieMode ? 'rgba(20, 38, 4, 0.92)' : 'rgba(2, 44, 34, 0.92)';
            const outerRadius = Math.max(24, Math.min(32, 18 + d.features.length * 1.4));

            group.append('circle')
                .attr('r', outerRadius)
                .style('fill', isZombieMode ? 'rgba(26, 46, 5, 0.55)' : 'rgba(6, 78, 59, 0.55)')
                .style('stroke', coreStroke)
                .style('stroke-width', 1.4)
                .style('stroke-dasharray', '6 4');

            group.append('circle')
                .attr('r', outerRadius + 6)
                .style('fill', 'none')
                .style('stroke', coreStroke)
                .style('stroke-width', 0.9)
                .style('stroke-dasharray', '3 7')
                .style('opacity', 0.6);

            const scanner = group.append('g')
                .attr('class', 'zone-scanner');

            scanner.append('line')
                .attr('x1', 0)
                .attr('y1', 0)
                .attr('x2', 0)
                .attr('y2', -(outerRadius + 5))
                .style('stroke', coreAccent)
                .style('stroke-width', 1.3)
                .style('stroke-linecap', 'round')
                .style('opacity', 0.75);

            scanner.append('animateTransform')
                .attr('attributeName', 'transform')
                .attr('attributeType', 'XML')
                .attr('type', 'rotate')
                .attr('from', '0 0 0')
                .attr('to', '360 0 0')
                .attr('dur', '12s')
                .attr('repeatCount', 'indefinite');

            group.append('image')
                .attr('href', isZombieMode ? GITHUB_ZOMBIE_LOGO_URL : GITHUB_SHIELD_LOGO_URL)
                .attr('x', -14)
                .attr('y', -14)
                .attr('width', 28)
                .attr('height', 28)
                .attr('opacity', 0.95);

            // Crisp tactical status pill below emblem so liberated status is readable at a glance
            const badgeText = isZombieMode
                ? (language === 'es' ? '☣ SECTOR ASIMILADO' : '☣ SECTOR ASSIMILATED')
                : (language === 'es' ? '✓ SECTOR ASEGURADO' : '✓ SECTOR SECURED');
            const pillW = 112;
            const pillH = 17;
            const pillY = outerRadius + 9;
            group.append('rect')
                .attr('x', -pillW / 2)
                .attr('y', pillY)
                .attr('width', pillW)
                .attr('height', pillH)
                .attr('rx', 2)
                .style('fill', pillFill)
                .style('stroke', coreStroke)
                .style('stroke-width', 1);
            group.append('text')
                .attr('x', 0)
                .attr('y', pillY + 11.5)
                .attr('text-anchor', 'middle')
                .style('fill', coreAccent)
                .style('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
                .style('font-size', '7.5px')
                .style('font-weight', '800')
                .style('letter-spacing', '0.1em')
                .text(badgeText);
        });

        previousControlledZonesRef.current = { ...controlledZones };

        gMap.selectAll('text.label')
            .data(statesFeatures)
            .join('text')
            .attr('class', 'label pointer-events-none font-mono select-none tracking-wider font-semibold')
            .attr('transform', (d: any) => {
                const centroid = pathGenerator.centroid(d);
                if (!centroid || isNaN(centroid[0]) || isNaN(centroid[1])) return 'translate(-1000,-1000)';
                return `translate(${centroid[0]},${centroid[1]})`;
            })
            .attr('text-anchor', 'middle')
            .attr('dominant-baseline', 'central')
            .style('fill', (d: any) => isControlledState(d.properties.name)
                ? (playerAlignment === 'ZOMBIE' ? 'rgba(217, 249, 157, 0.9)' : 'rgba(209, 250, 229, 0.88)')
                : 'rgba(226, 232, 240, 0.56)')
            .style('font-size', '8.5px')
            .style('paint-order', 'stroke fill')
            .style('stroke', 'rgba(2, 6, 23, 0.92)')
            .style('stroke-width', '2.5px')
            .style('stroke-linejoin', 'round')
            .text((d: any) => {
                const rawName = d.properties.name || '';
                if (rawName in COMPACT_STATE_LABELS) return COMPACT_STATE_LABELS[rawName];
                return rawName.toUpperCase();
            })
            .raise();

        controlledZoneCore.raise();

        // --- LÓGICA DEL BÚNKER CORREGIDA ---
        const bunkerCoords = projection([-82.9, 40.0]);

        // Definir assets dinámicos fuera del bloque de creación
        const bunkerLogo = playerAlignment === 'ZOMBIE'
            ? GITHUB_ZOMBIE_LOGO_URL
            : GITHUB_SHIELD_LOGO_URL;
        const bunkerColor = playerAlignment === 'ZOMBIE' ? '#65a30d' : '#06b6d4';

        if (bunkerCoords) {
            // 1. Seleccionar el grupo del búnker (si existe)
            let bunkerGroup = gMap.select<SVGGElement>('.bunker');

            // 2. Si no existe, crearlo (ENTER)
            if (bunkerGroup.empty()) {
                bunkerGroup = gMap.append('g')
                    .attr('class', 'bunker cursor-pointer hover:opacity-100')
                    .on('click', (e) => { e.stopPropagation(); onBunkerClick(); });

                bunkerGroup.append('circle')
                    .attr('r', 12)
                    .attr('fill', 'none')
                    .attr('stroke-width', 1)
                    .append('animate')
                    .attr('attributeName', 'r')
                    .attr('from', '12')
                    .attr('to', '25')
                    .attr('dur', '2s')
                    .attr('repeatCount', 'indefinite');

                bunkerGroup.append('image')
                    .attr('x', -12)
                    .attr('y', -12)
                    .attr('width', 24)
                    .attr('height', 24)
                    .attr('clip-path', 'url(#bunker-clip)')
                    .attr('referrerpolicy', 'no-referrer');
            }

            // 3. ACTUALIZAR SIEMPRE (UPDATE)
            // Esto asegura que si cambia el bando, cambie el logo y el color
            bunkerGroup
                .attr('transform', `translate(${bunkerCoords[0]}, ${bunkerCoords[1]})`)
                .attr('data-coords', `${bunkerCoords[0]},${bunkerCoords[1]}`);

            bunkerGroup.select('circle').attr('stroke', bunkerColor);
            bunkerGroup.select('image').attr('href', bunkerLogo);

            bunkerGroup.raise();
        }

    }, [usData, dimensions, projection, pathGenerator, factionStates, playerAlignment, completedMissionIds]);

    useEffect(() => {
        if (!projection || !gMissionsRef.current || !gTokensRef.current || !svgRef.current) return;

        const gMissions = gMissionsRef.current;
        const gTokens = gTokensRef.current;

        const currentZoom = d3.zoomTransform(svgRef.current).k || 1;
        const currentMarkerScale = (1 + Math.min(0.35, Math.max(0, currentZoom - 1) * 0.08)) / currentZoom;

        const validMissions = missions.filter(m => {
            if (!m || !m.id || !m.location || !m.location.coordinates) return false;
            // While Hulk is roaming the Badlands, his moving token IS the clickable marker for m_hulk_gamma
            if (m.id === 'm_hulk_gamma' && !completedMissionIds.has('m_hulk_gamma') && worldStage !== 'GALACTUS') return false;
            const [x, y] = m.location.coordinates;
            return x !== 0 && y !== 0 && !isNaN(x) && !isNaN(y);
        });

        const connections: { source: string; target: string; isShieldTarget: boolean; isOptionalTarget: boolean; isBossTarget: boolean }[] = [];
        validMissions.forEach(m => {
            const prereqs = m.prereqs || (m.prereq ? [m.prereq] : []);
            const isShieldTarget = m.type === 'SHIELD_BASE';
            const isOptionalTarget = (m.missionRole || 'PRIMARY') === 'OPTIONAL';
            const isBossTarget = Boolean(m.type && (m.type === 'BOSS' || m.type.startsWith('BOSS_') || m.type === 'GALACTUS'));
            prereqs.forEach(pid => connections.push({ source: pid, target: m.id, isShieldTarget, isOptionalTarget, isBossTarget }));
        });

        // Sort so SHIELD secondary links render underneath main golden story routes
        connections.sort((a, b) => Number(b.isShieldTarget) - Number(a.isShieldTarget));

        // --- LÍNEAS DE CONEXIÓN DIFERENCIADAS (HISTORIA DORADA vs S.H.I.E.L.D. CIAN RADAR) ---
        gMissions.selectAll('path.mission-line')
            .data(connections, (d: any) => `${d.source}-${d.target}`)
            .join(
                enter => enter.append('path').attr('class', 'mission-line'),
                update => update,
                exit => exit.remove()
            )
            .attr('data-target', (d) => d.target)
            .attr('vector-effect', 'non-scaling-stroke')
            .attr('stroke-linecap', 'round')
            .attr('d', (d) => {
                const startMission = missions.find(m => m.id === d.source);
                const endMission = missions.find(m => m.id === d.target);
                if (!startMission || !endMission) return null;
                const start = projection(startMission.location.coordinates);
                const end = projection(endMission.location.coordinates);
                if (!start || !end) return null;
                const dr = Math.sqrt(Math.pow(end[0] - start[0], 2) + Math.pow(end[1] - start[1], 2)) * (d.isShieldTarget ? 1.35 : 1.0);
                return `M${start[0]},${start[1]}A${dr},${dr} 0 0,1 ${end[0]},${end[1]}`;
            })
            .attr('fill', 'none')
            .each(function (d) {
                const path = d3.select(this);
                const isSourceComplete = completedMissionIds.has(d.source);
                const isTargetComplete = completedMissionIds.has(d.target);
                const routeKey = `${d.source}-${d.target}`;

                if (d.isShieldTarget) {
                    // Secondary S.H.I.E.L.D. radar link: thin cyan dotted line (low visual noise, brightens on hover)
                    path.classed('line-flowing', false)
                        .classed('animating', false)
                        .attr('stroke-width', isTargetComplete ? 1.2 : 1.25)
                        .style('stroke-dasharray', isTargetComplete ? 'none' : '2,5')
                        .attr('stroke', isTargetComplete ? '#14b8a6' : '#38bdf8')
                        .attr('opacity', isTargetComplete ? 0.32 : 0.38);
                    return;
                }

                // Primary Story / Arc Boss route: bold golden/purple trajectory
                if (isSourceComplete && isTargetComplete) {
                    path.classed('line-flowing', false)
                        .classed('animating', false)
                        .attr('stroke-width', 2.2)
                        .style('stroke-dasharray', 'none')
                        .attr('stroke', '#10b981')
                        .attr('opacity', 0.72);
                }
                else if (isSourceComplete && !isTargetComplete) {
                    const activeColor = d.isBossTarget ? '#c084fc' : '#fbbf24';
                    const activeWidth = d.isBossTarget ? 2.6 : 2.3;
                    const activeDash = d.isOptionalTarget ? '4,5' : '8,4';
                    const activeOpacity = d.isOptionalTarget ? 0.75 : 0.96;

                    path.attr('stroke-width', activeWidth);

                    if (!animatedRoutesRef.current.has(routeKey)) {
                        const totalLength = (this as SVGPathElement).getTotalLength();
                        path.classed('animating', true)
                            .attr('stroke-dasharray', `${totalLength} ${totalLength}`)
                            .attr('stroke-dashoffset', totalLength)
                            .attr('opacity', activeOpacity)
                            .attr('stroke', activeColor)
                            .transition()
                            .duration(1600)
                            .ease(d3.easeLinear)
                            .attr('stroke-dashoffset', 0)
                            .on('end', () => {
                                animatedRoutesRef.current.add(routeKey);
                                path.classed('animating', false)
                                    .classed('line-flowing', true)
                                    .style('stroke-dasharray', activeDash);
                            });
                    } else {
                        path.classed('line-flowing', true)
                            .style('stroke-dasharray', activeDash)
                            .attr('stroke', activeColor)
                            .attr('opacity', activeOpacity);
                    }
                }
                else {
                    path.classed('line-flowing', false)
                        .classed('animating', false)
                        .attr('stroke-width', 1.4)
                        .style('stroke-dasharray', '4,4')
                        .attr('stroke', '#475569')
                        .attr('opacity', 0.35);
                }
            });

        // --- GRUPOS DE MISIONES (ICONOS GEOMÉTRICOS VECTORIALES NÍTIDOS A CUALQUIER ZOOM) ---
        const missionGroups = gMissions.selectAll('g.mission-marker')
            .data(validMissions, (d: any) => d.id)
            .join(
                enter => {
                    const grp = enter.append('g').attr('class', 'mission-marker cursor-pointer hover:opacity-100');
                    grp.append('circle').attr('class', 'mission-halo');
                    grp.append('circle').attr('class', 'effect-shield-pulse');
                    grp.append('path').attr('class', 'mission-ring');
                    grp.append('path').attr('class', 'mission-shape');
                    grp.append('path').attr('class', 'mission-emblem pointer-events-none');
                    grp.append('rect').attr('class', 'mission-tag-bg pointer-events-none');
                    grp.append('text').attr('class', 'mission-tag-text pointer-events-none font-mono select-none');
                    return grp;
                }
            )
            .attr('class', d => `mission-marker cursor-pointer hover:opacity-100 ${(d as any).factionId === 'UNDEAD' ? 'animate-glitch' : ''}`)
            .attr('transform', (d) => {
                const coords = projection(d.location.coordinates);
                return coords ? `translate(${coords[0]}, ${coords[1]}) scale(${currentMarkerScale})` : 'translate(-100,-100)';
            })
            .on('click', (e, d) => {
                e.stopPropagation();
                const isBossType = d.type === 'BOSS' || (d.type && d.type.startsWith('BOSS_'));
                if (
                    worldStage === 'GALACTUS'
                    && (cosmicArc?.galactusPostponeRemaining || 0) === 0
                    && !isBossType
                    && d.type !== 'GALACTUS'
                    && !completedMissionIds.has(d.id)
                ) return;
                onMissionSelect(d);
            })
            .on('mouseenter', (event, d) => {
                if (isTouch || isMobile) return;
                const factionName = getFactionName(d.location.state);
                setTooltip({ x: event.clientX, y: event.clientY, mission: d, factionName });
                gMissions.selectAll(`path.mission-line[data-target="${d.id}"]`)
                    .attr('opacity', 1)
                    .attr('stroke-width', d.type === 'SHIELD_BASE' ? 2.2 : 3.2);
            })
            .on('mousemove', (event) => setTooltip(prev => prev ? { ...prev, x: event.clientX, y: event.clientY } : null))
            .on('mouseleave', (_event, d) => {
                setTooltip(null);
                const isDone = completedMissionIds.has(d.id);
                const isShield = d.type === 'SHIELD_BASE';
                const isBoss = Boolean(d.type && (d.type === 'BOSS' || d.type.startsWith('BOSS_') || d.type === 'GALACTUS'));
                gMissions.selectAll(`path.mission-line[data-target="${d.id}"]`)
                    .attr('opacity', isShield ? (isDone ? 0.32 : 0.38) : (isDone ? 0.72 : 0.96))
                    .attr('stroke-width', isShield ? 1.25 : (isBoss ? 2.6 : 2.3));
            });

        // Vector icon paths (centered at 0,0)
        const STORY_DIAMOND_PATH = 'M 0,-8.5 L 8.5,0 L 0,8.5 L -8.5,0 Z';
        const STORY_OUTER_RING = 'M 0,-12 L 12,0 L 0,12 L -12,0 Z';
        const SHIELD_HEX_PATH = 'M 0,-8.5 L 7,-4.5 L 7,2 L 0,8.5 L -7,2 L -7,-4.5 Z';
        const SHIELD_OUTER_PATH = 'M 0,-11 L 9.2,-5.8 L 9.2,2.6 L 0,11 L -9.2,2.6 L -9.2,-5.8 Z';
        const BOSS_STAR_PATH = 'M 0,-11 L 3.2,-4.2 L 10.5,-3.2 L 5.2,2 L 6.5,9.5 L 0,6 L -6.5,9.5 L -5.2,2 L -10.5,-3.2 L -3.2,-4.2 Z';
        const BOSS_OUTER_RING = 'M 0,-14.5 A 14.5,14.5 0 1,0 0,14.5 A 14.5,14.5 0 1,0 0,-14.5 Z';
        const CHECK_EMBLEM_PATH = 'M -3.5,0.2 L -1,2.8 L 4,-2.6';
        const SHIELD_CROSS_PATH = 'M 0,-3.8 L 0,3.8 M -3.5,0 L 3.5,0';
        const STORY_CORE_PATH = 'M 0,-2.8 L 2.8,0 L 0,2.8 L -2.8,0 Z';

        // --- ESTILOS DE MISIONES (SILUETAS DIFERENCIADAS) ---
        missionGroups.each(function (d: any) {
            const grp = d3.select(this);
            const isCompleted = completedMissionIds.has(d.id);
            const isShield = d.type === 'SHIELD_BASE';
            const isBoss = Boolean(d.type && (d.type === 'BOSS' || d.type.startsWith('BOSS_')));
            const isGalactus = d.type === 'GALACTUS';
            const isOptional = (d.missionRole || 'PRIMARY') === 'OPTIONAL';

            // Outer Glow Halo (Bosses & Active Main Story)
            grp.select('.mission-halo')
                .style('display', (isBoss || isGalactus || (!isShield && !isCompleted)) ? 'block' : 'none')
                .attr('r', isBoss || isGalactus ? 15 : 11)
                .attr('fill', isCompleted ? '#10b981' : (isBoss || isGalactus ? '#a855f7' : '#f59e0b'))
                .attr('fill-opacity', isBoss || isGalactus ? 0.18 : 0.14)
                .attr('stroke', 'none')
                .style('filter', isCompleted ? 'url(#glow-hulk)' : (isBoss || isGalactus ? 'url(#glow-boss)' : 'none'));

            // Outer Tactical Ring (Matches icon geometry)
            if (isBoss || isGalactus) {
                grp.select('.mission-ring')
                    .style('display', 'block')
                    .attr('d', BOSS_OUTER_RING)
                    .attr('fill', 'none')
                    .attr('stroke', isCompleted ? '#34d399' : '#e879f9')
                    .attr('stroke-width', 1.8)
                    .attr('stroke-dasharray', isCompleted ? 'none' : '4,2');
            } else if (isShield) {
                grp.select('.mission-ring')
                    .style('display', 'block')
                    .attr('d', SHIELD_OUTER_PATH)
                    .attr('fill', 'none')
                    .attr('stroke', isCompleted ? '#14b8a6' : '#22d3ee')
                    .attr('stroke-width', 1.1)
                    .attr('stroke-opacity', isCompleted ? 0.55 : 0.75)
                    .attr('stroke-dasharray', isCompleted ? 'none' : '2,2');
            } else {
                // Main Story Diamond Outer Frame
                grp.select('.mission-ring')
                    .style('display', 'block')
                    .attr('d', STORY_OUTER_RING)
                    .attr('fill', 'none')
                    .attr('stroke', isCompleted ? '#34d399' : '#fde047')
                    .attr('stroke-width', 1.2)
                    .attr('stroke-opacity', isCompleted ? 0.6 : 0.85)
                    .attr('stroke-dasharray', isOptional && !isCompleted ? '3,2' : 'none');
            }

            // Main Vector Icon Silhouette
            const shapePath = isBoss || isGalactus
                ? BOSS_STAR_PATH
                : isShield
                    ? SHIELD_HEX_PATH
                    : STORY_DIAMOND_PATH;
            const shapeFill = isCompleted
                ? '#065f46'
                : isBoss || isGalactus
                    ? '#581c87'
                    : isShield
                        ? '#082f49'
                        : '#78350f';
            const shapeStroke = isCompleted
                ? '#34d399'
                : isBoss || isGalactus
                    ? '#f0abfc'
                    : isShield
                        ? '#38bdf8'
                        : '#facc15';

            grp.select('.mission-shape')
                .attr('d', shapePath)
                .attr('fill', shapeFill)
                .attr('stroke', shapeStroke)
                .attr('stroke-width', isBoss || isGalactus ? 2 : 1.8)
                .attr('stroke-linejoin', 'round');

            // Center Vector Emblem (✓ if completed, + shield cross for SHIELD, bright diamond core for Story)
            grp.select('.mission-emblem')
                .attr('d', isCompleted ? CHECK_EMBLEM_PATH : (isShield ? SHIELD_CROSS_PATH : STORY_CORE_PATH))
                .attr('fill', !isCompleted && !isShield ? (isBoss || isGalactus ? '#faf5ff' : '#fef08a') : 'none')
                .attr('stroke', isCompleted ? '#6ee7b7' : (isShield ? '#7dd3fc' : 'none'))
                .attr('stroke-width', isCompleted ? 2 : 1.5)
                .attr('stroke-linecap', 'round')
                .attr('stroke-linejoin', 'round');

            // Subtle pulse ring for active Bosses & uncompleted Story nodes (NO noisy pulse on 12 SHIELD bases)
            if ((isBoss || isGalactus) && !isCompleted) {
                grp.select('.effect-shield-pulse')
                    .style('display', 'block')
                    .attr('r', 13)
                    .attr('fill', 'none')
                    .attr('stroke', '#e879f9')
                    .attr('class', 'effect-shield-pulse shield-pulse');
            } else if (!isShield && !isCompleted && d.id !== 'm_intro_0') {
                grp.select('.effect-shield-pulse')
                    .style('display', 'block')
                    .attr('r', 10)
                    .attr('fill', 'none')
                    .attr('stroke', '#fbbf24')
                    .attr('class', 'effect-shield-pulse shield-pulse');
            } else {
                grp.select('.effect-shield-pulse').style('display', 'none');
            }

            // Crisp Code Pill (Distinct colors: Gold=Story, Cyan=SHIELD Base, Purple=Boss, Emerald=Completed)
            const codeLabel = extractMissionCode(d);
            const showTag = Boolean(codeLabel) && d.id !== 'm_intro_0';
            const tagWidth = Math.max(28, codeLabel.length * 6.4 + 9);
            const tagY = isBoss || isGalactus ? 15.5 : 12.5;
            const tagBg = isCompleted
                ? 'rgba(6, 78, 59, 0.92)'
                : isBoss || isGalactus
                    ? 'rgba(59, 7, 100, 0.94)'
                    : isShield
                        ? 'rgba(8, 47, 73, 0.92)'
                        : 'rgba(15, 23, 42, 0.94)';
            const tagBorder = isCompleted
                ? '#34d399'
                : isBoss || isGalactus
                    ? '#e879f9'
                    : isShield
                        ? '#38bdf8'
                        : '#facc15';
            const tagText = isCompleted
                ? '#a7f3d0'
                : isBoss || isGalactus
                    ? '#fae8ff'
                    : isShield
                        ? '#bae6fd'
                        : '#fef08a';

            grp.select('.mission-tag-bg')
                .style('display', showTag ? 'block' : 'none')
                .attr('x', -tagWidth / 2)
                .attr('y', tagY)
                .attr('width', tagWidth)
                .attr('height', 12.5)
                .attr('rx', 2)
                .attr('fill', tagBg)
                .attr('stroke', tagBorder)
                .attr('stroke-width', isShield ? 0.9 : 1.15);

            grp.select('.mission-tag-text')
                .style('display', showTag ? 'block' : 'none')
                .attr('x', 0)
                .attr('y', tagY + 9)
                .attr('text-anchor', 'middle')
                .attr('font-size', '7.5px')
                .attr('font-weight', '900')
                .attr('letter-spacing', '0.07em')
                .attr('fill', tagText)
                .text(codeLabel);
        });
    }, [missions, completedMissionIds, worldStage, cosmicArc?.galactusPostponeRemaining, projection]);

    // --- EFFECT B: HULK & 4-ACT SILVER SURFER TOKENS ---
    useEffect(() => {
        if (!projection || !gTokensRef.current || !svgRef.current) return;
        const gTokens = gTokensRef.current;
        const currentZoom = d3.zoomTransform(svgRef.current).k || 1;

        let hulkRenderCoords = projection(hulkLocation);
        let surferRenderCoords: [number, number] | null = surferTarget ? [...surferTarget.px] : null;

        if (hulkRenderCoords && surferRenderCoords && !surferTarget?.ascending) {
            const dist = Math.sqrt(Math.pow(hulkRenderCoords[0] - surferRenderCoords[0], 2) + Math.pow(hulkRenderCoords[1] - surferRenderCoords[1], 2));
            if (dist < 22) {
                hulkRenderCoords = [hulkRenderCoords[0] - 16, hulkRenderCoords[1]];
                surferRenderCoords = [surferRenderCoords[0] + 16, surferRenderCoords[1]];
            }
        }

        const isHulkContained = completedMissionIds.has('m_hulk_gamma');
        if (hulkRenderCoords && worldStage !== 'GALACTUS' && !isHulkContained) {
            const hulkMission = missions.find((m) => m.id === 'm_hulk_gamma');
            let hulkGroup = gTokens.select('.hulk-token');
            if (hulkGroup.empty()) {
                hulkGroup = gTokens.append('g')
                    .attr('class', 'token-group hulk-token cursor-pointer')
                    .attr('transform', `translate(${hulkRenderCoords[0]}, ${hulkRenderCoords[1]}) scale(${1 / currentZoom})`);
                hulkGroup.append('circle').attr('r', 15).attr('fill', '#65a30d').attr('stroke', '#365314').attr('stroke-width', 2).style('filter', 'url(#glow-hulk)');
                hulkGroup.append('text').text('HULK').attr('dy', 4).attr('text-anchor', 'middle').attr('font-size', '8px').attr('font-weight', 'bold').attr('fill', 'white');
            }

            hulkGroup
                .on('click', (e) => {
                    e.stopPropagation();
                    if (hulkMission) onMissionSelect(hulkMission);
                })
                .on('mouseenter', (event) => {
                    if (!hulkMission) return;
                    setTooltip({
                        x: event.clientX,
                        y: event.clientY,
                        mission: hulkMission,
                        factionName: language === 'es' ? 'TIERRAS BALDÍAS (CLIC PARA INTERCEPTAR)' : 'BADLANDS (CLICK TO INTERCEPT)'
                    });
                })
                .on('mousemove', (event) => setTooltip((prev) => prev ? { ...prev, x: event.clientX, y: event.clientY } : null))
                .on('mouseleave', () => setTooltip(null));

            const currentTransform = hulkGroup.attr('transform');
            const currentCoords = currentTransform.match(/translate\(([^)]+)\)/);
            const [oldX, oldY] = currentCoords ? currentCoords[1].split(',').map(Number) : [0, 0];
            const dist = Math.sqrt(Math.pow(hulkRenderCoords[0] - oldX, 2) + Math.pow(hulkRenderCoords[1] - oldY, 2));

            if (dist > 10) {
                const iX = d3.interpolateNumber(oldX, hulkRenderCoords[0]);
                const iY = d3.interpolateNumber(oldY, hulkRenderCoords[1]);
                const baseScale = 1 / currentZoom;
                const landX = hulkRenderCoords[0];
                const landY = hulkRenderCoords[1];

                hulkGroup.transition().duration(2000).ease(d3.easeQuadInOut).attrTween('transform', function () {
                    return function (t) {
                        const x = iX(t);
                        const y = iY(t);
                        const jumpHeight = Math.sin(t * Math.PI) * 2;
                        const currentScale = baseScale * (1 + jumpHeight);
                        return `translate(${x},${y}) scale(${currentScale})`;
                    };
                })
                    .on('end', function () {
                        d3.select(this).attr('transform', `translate(${landX}, ${landY}) scale(${baseScale})`);
                        // Expanding gamma shockwave ring
                        d3.select(this).append('circle')
                            .attr('r', 15)
                            .attr('fill', 'none')
                            .attr('stroke', '#84cc16')
                            .attr('stroke-width', 3)
                            .attr('opacity', 1)
                            .transition()
                            .duration(650)
                            .attr('r', 58)
                            .attr('opacity', 0)
                            .remove();

                        // Persistent temporary impact crater & radial tectonic cracks fading over ~15s
                        const existingCraters = gTokens.selectAll('.hulk-crater');
                        if (existingCraters.size() >= 4) {
                            existingCraters.filter((_, idx) => idx === 0).remove();
                        }

                        const crater = gTokens.insert('g', '.hulk-token')
                            .attr('class', 'hulk-crater pointer-events-none')
                            .attr('transform', `translate(${landX}, ${landY}) scale(${baseScale})`)
                            .attr('opacity', 0.95);

                        // Dark sunken depression core
                        crater.append('ellipse')
                            .attr('rx', 13)
                            .attr('ry', 9.5)
                            .attr('fill', 'rgba(2, 6, 12, 0.72)')
                            .attr('stroke', 'rgba(132, 204, 22, 0.45)')
                            .attr('stroke-width', 1.2);

                        // Inner fracture ring
                        crater.append('ellipse')
                            .attr('rx', 19)
                            .attr('ry', 14)
                            .attr('fill', 'none')
                            .attr('stroke', 'rgba(15, 23, 42, 0.8)')
                            .attr('stroke-width', 1)
                            .attr('stroke-dasharray', '4 3');

                        // 7 jagged radial fissures with hot gamma glow that cools into dark cracks
                        const crackCount = 7;
                        for (let c = 0; c < crackCount; c += 1) {
                            const angle = (c / crackCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
                            const len1 = 10 + Math.random() * 6;
                            const len2 = 22 + Math.random() * 14;
                            const jitterA = angle + (Math.random() - 0.5) * 0.35;
                            const jitterB = angle + (Math.random() - 0.5) * 0.4;
                            const x1 = Math.cos(jitterA) * len1;
                            const y1 = Math.sin(jitterA) * len1 * 0.78;
                            const x2 = Math.cos(jitterB) * len2;
                            const y2 = Math.sin(jitterB) * len2 * 0.78;
                            const crackD = `M0,0 L${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`;

                            crater.append('path')
                                .attr('d', crackD)
                                .attr('fill', 'none')
                                .attr('stroke', '#020617')
                                .attr('stroke-width', 2.4)
                                .attr('stroke-linecap', 'round')
                                .attr('stroke-linejoin', 'round');

                            crater.append('path')
                                .attr('d', crackD)
                                .attr('fill', 'none')
                                .attr('stroke', '#a3e635')
                                .attr('stroke-width', 1.05)
                                .attr('stroke-linecap', 'round')
                                .attr('opacity', 0.9)
                                .transition()
                                .duration(2200)
                                .attr('stroke', '#475569')
                                .attr('opacity', 0.55);
                        }

                        // Fade out the impact crater slowly so last 2-3 landings trace Hulk's path
                        crater.transition()
                            .delay(11000)
                            .duration(4500)
                            .ease(d3.easeQuadOut)
                            .attr('opacity', 0)
                            .remove();
                    });
            } else {
                hulkGroup.attr('transform', `translate(${hulkRenderCoords[0]}, ${hulkRenderCoords[1]}) scale(${1 / currentZoom})`);
            }
        } else {
            gTokens.selectAll('.hulk-token').remove();
        }

        // --- PERMANENT DAY ZERO GROUND ZERO CRATER (MANHATTAN, NY) ---
        const groundZeroPx = projection([-74.0, 40.7]);
        if (groundZeroPx) {
            let gzGroup = gTokens.select<SVGGElement>('.day-zero-crater');
            if (gzGroup.empty()) {
                gzGroup = gTokens.insert('g', ':first-child')
                    .attr('class', 'day-zero-crater cursor-help');
                gzGroup.append('title').text(
                    language === 'es'
                        ? 'ZONA CERO · MANHATTAN — Epicentro del Pulso Nulificador y rugido original de Hulk (Día 0)'
                        : 'GROUND ZERO · MANHATTAN — Epicenter of the Nullifier Pulse & Hulk\'s original roar (Day 0)'
                );
                gzGroup.append('ellipse')
                    .attr('rx', 15)
                    .attr('ry', 9.5)
                    .attr('fill', 'rgba(2, 6, 23, 0.72)')
                    .attr('stroke', 'rgba(132, 204, 22, 0.35)')
                    .attr('stroke-width', 1.1);
                gzGroup.append('ellipse')
                    .attr('rx', 8)
                    .attr('ry', 5)
                    .attr('fill', 'rgba(132, 204, 22, 0.14)')
                    .attr('stroke', 'rgba(163, 230, 53, 0.4)')
                    .attr('stroke-width', 0.8);
                [-140, -75, -15, 45, 115, 175].forEach((deg) => {
                    const rad = (deg * Math.PI) / 180;
                    const len = 16 + ((Math.abs(deg) % 3) * 3);
                    const mx = Math.cos(rad) * (len * 0.55);
                    const my = Math.sin(rad) * (len * 0.38);
                    const ex = Math.cos(rad) * len;
                    const ey = Math.sin(rad) * (len * 0.65);
                    gzGroup.append('path')
                        .attr('d', `M 0 0 L ${mx.toFixed(1)} ${my.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)}`)
                        .attr('fill', 'none')
                        .attr('stroke', 'rgba(15, 23, 42, 0.9)')
                        .attr('stroke-width', 1.6)
                        .attr('stroke-linecap', 'round');
                    gzGroup.append('path')
                        .attr('d', `M 0 0 L ${mx.toFixed(1)} ${my.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)}`)
                        .attr('fill', 'none')
                        .attr('stroke', 'rgba(163, 230, 53, 0.35)')
                        .attr('stroke-width', 0.65)
                        .attr('stroke-linecap', 'round');
                });
            }
            gzGroup.attr('transform', `translate(${groundZeroPx[0]}, ${groundZeroPx[1]}) scale(${1 / currentZoom})`);
        }

        if (surferRenderCoords && surferTarget) {
            lastSurferPxRef.current = surferRenderCoords;
            const isInfected = surferTarget.infected;
            // Liquid silver chrome always (pure silver-cyan before clash, metallic silver with subtle cosmic-violet rim when infected — never green like Hulk!)
            const fillGrad = 'url(#surfer-chrome)';
            const ringColor = isInfected ? '#c084fc' : '#38bdf8';
            const trailColor = surferTarget.ascending ? '#e879f9' : (isInfected ? '#bae6fd' : '#f8fafc');
            const filterGlow = 'url(#glow-surfer)';

            let surferGroup = gTokens.select('.surfer-token');
            if (surferGroup.empty()) {
                surferGroup = gTokens.append('g')
                    .attr('class', 'token-group surfer-token cursor-pointer')
                    .attr('transform', `translate(${surferRenderCoords[0]}, ${surferRenderCoords[1]}) scale(${1 / currentZoom})`);

                surferGroup.append('circle')
                    .attr('class', 'surfer-orbit animate-cosmic-spin')
                    .attr('r', 21)
                    .attr('fill', isInfected ? 'rgba(192,132,252,0.12)' : 'rgba(186,230,253,0.14)')
                    .attr('stroke', ringColor)
                    .attr('stroke-width', 1.4)
                    .attr('stroke-dasharray', '6 4');
                surferGroup.append('circle')
                    .attr('class', 'surfer-core')
                    .attr('r', 13.5)
                    .attr('fill', fillGrad)
                    .attr('stroke', isInfected ? '#e9d5ff' : '#ffffff')
                    .attr('stroke-width', 2)
                    .style('filter', filterGlow);
                surferGroup.append('text')
                    .attr('class', 'surfer-label')
                    .text(isInfected ? 'ESTELA-Z' : 'ESTELA')
                    .attr('dy', 3)
                    .attr('text-anchor', 'middle')
                    .attr('font-size', '5.5px')
                    .attr('font-weight', '900')
                    .attr('letter-spacing', '0.04em')
                    .attr('fill', '#0f172a');
            } else {
                surferGroup.select('.surfer-orbit')
                    .attr('stroke', ringColor)
                    .attr('fill', isInfected ? 'rgba(192,132,252,0.12)' : 'rgba(186,230,253,0.14)');
                surferGroup.select('.surfer-core')
                    .attr('fill', fillGrad)
                    .attr('stroke', isInfected ? '#e9d5ff' : '#ffffff')
                    .style('filter', filterGlow);
                surferGroup.select('.surfer-label')
                    .text(isInfected ? 'ESTELA-Z' : 'ESTELA');

                const currentTransform = surferGroup.attr('transform');
                const currentCoords = currentTransform.match(/translate\(([^)]+)\)/);
                const [oldX, oldY] = currentCoords ? currentCoords[1].split(',').map(Number) : [0, 0];
                const dist = Math.sqrt(Math.pow(surferRenderCoords[0] - oldX, 2) + Math.pow(surferRenderCoords[1] - oldY, 2));

                if (dist > 5) {
                    const baseScale = 1 / currentZoom;
                    const duration = surferTarget.ascending ? 2600 : (dist > 220 ? 2800 : 2100);

                    // Comic-book graceful curved flight path (quadratic Bezier arc) — token rides the curve itself!
                    const midX = (oldX + surferRenderCoords[0]) / 2;
                    const midY = (oldY + surferRenderCoords[1]) / 2;
                    const dx = surferRenderCoords[0] - oldX;
                    const dy = surferRenderCoords[1] - oldY;
                    const bend = Math.min(110, Math.max(36, dist * 0.28));
                    const nx = dist > 0 ? -dy / dist : 0;
                    const ny = dist > 0 ? dx / dist : -1;
                    const ctrlX = midX + nx * bend;
                    const ctrlY = midY + ny * bend;

                    const pathD = surferTarget.ascending
                        ? `M${oldX},${oldY}Q${midX + 45},${midY - 30} ${surferRenderCoords[0]},${surferRenderCoords[1]}`
                        : `M${oldX},${oldY}Q${ctrlX},${ctrlY} ${surferRenderCoords[0]},${surferRenderCoords[1]}`;

                    const trailPath = gTokens.insert('path', '.surfer-token')
                        .attr('class', 'surfer-trail pointer-events-none')
                        .attr('d', pathD)
                        .attr('fill', 'none')
                        .attr('stroke', trailColor)
                        .attr('stroke-width', surferTarget.ascending ? 4.8 : 3.4)
                        .attr('stroke-linecap', 'round')
                        .style('filter', surferTarget.ascending ? 'url(#glow-boss)' : filterGlow)
                        .attr('opacity', 0.92);

                    const pathNode = trailPath.node() as SVGPathElement | null;
                    const totalLen = pathNode ? pathNode.getTotalLength() : dist;
                    if (pathNode && totalLen > 0) {
                        trailPath
                            .attr('stroke-dasharray', `${totalLen} ${totalLen}`)
                            .attr('stroke-dashoffset', totalLen)
                            .transition()
                            .duration(duration)
                            .ease(surferTarget.ascending ? d3.easeCubicIn : d3.easeCubicInOut)
                            .attr('stroke-dashoffset', 0)
                            .transition()
                            .duration(2200)
                            .ease(d3.easeQuadOut)
                            .attr('opacity', 0)
                            .attr('stroke-width', 0.5)
                            .remove();
                    } else {
                        trailPath.transition().duration(duration + 1800).ease(d3.easeQuadOut).attr('opacity', 0).remove();
                    }

                    const shouldClash = Boolean(surferTarget.clashAtTarget);
                    surferGroup.transition()
                        .duration(duration)
                        .ease(surferTarget.ascending ? d3.easeCubicIn : d3.easeCubicInOut)
                        .attrTween('transform', function () {
                            return function (t) {
                                if (pathNode && totalLen > 0) {
                                    const pt = pathNode.getPointAtLength(t * totalLen);
                                    return `translate(${pt.x},${pt.y}) scale(${baseScale})`;
                                }
                                const x = oldX + dx * t;
                                const y = oldY + dy * t;
                                return `translate(${x},${y}) scale(${baseScale})`;
                            };
                        })
                        .on('end', function () {
                            const sel = d3.select(this);
                            sel.attr('transform', `translate(${surferRenderCoords![0]}, ${surferRenderCoords![1]}) scale(${baseScale})`);
                            if (shouldClash) {
                                // Live Act 2 clash with Hulk: silver + gamma shockwave burst & transition to corrupted silver-violet!
                                playSurferInfectionClash();
                                sel.select('.surfer-core').attr('fill', 'url(#surfer-chrome)').attr('stroke', '#e9d5ff').style('filter', 'url(#glow-surfer)');
                                sel.select('.surfer-orbit').attr('stroke', '#c084fc').attr('fill', 'rgba(192,132,252,0.16)');
                                sel.select('.surfer-label').text('ESTELA-Z');
                                sel.append('circle').attr('r', 14).attr('fill', 'none').attr('stroke', '#84cc16').attr('stroke-width', 4.5).attr('opacity', 1).transition().duration(1100).attr('r', 82).attr('opacity', 0).remove();
                                sel.append('circle').attr('r', 12).attr('fill', 'none').attr('stroke', '#f8fafc').attr('stroke-width', 3).attr('opacity', 1).transition().duration(850).attr('r', 58).attr('opacity', 0).remove();
                                sel.append('circle').attr('r', 10).attr('fill', 'none').attr('stroke', '#c084fc').attr('stroke-width', 2).attr('opacity', 0.9).transition().duration(1300).attr('r', 96).attr('opacity', 0).remove();
                            } else {
                                sel.append('circle')
                                    .attr('r', 13.5)
                                    .attr('fill', 'none')
                                    .attr('stroke', ringColor)
                                    .attr('stroke-width', 2.2)
                                    .attr('opacity', 0.85)
                                    .transition()
                                    .duration(850)
                                    .attr('r', 48)
                                    .attr('opacity', 0)
                                    .remove();
                            }
                        });
                } else {
                    surferGroup.attr('transform', `translate(${surferRenderCoords[0]}, ${surferRenderCoords[1]}) scale(${1 / currentZoom})`);
                }
            }
        } else {
            gTokens.selectAll('.surfer-token, .surfer-trail').remove();
        }
    }, [worldStage, projection, hulkLocation, surferTarget, missions, completedMissionIds, language]);

    // --- EFFECT C: GALACTUS PLANETARY SIPHON VORTEX (Isolated so it NEVER resets on Hulk ticks) ---
    useEffect(() => {
        if (!projection || !gTokensRef.current) return;
        const gTokens = gTokensRef.current;

        if (worldStage === 'GALACTUS') {
            const galactusOrigin = projection([-98.0, 38.0]);
            if (galactusOrigin) {
                let vortexGroup = gTokens.select<SVGGElement>('.galactus-vortex');
                if (vortexGroup.empty()) {
                    vortexGroup = gTokens.insert('g', ':first-child')
                        .attr('class', 'galactus-vortex pointer-events-none');
                }
                vortexGroup.selectAll('*').remove();

                const siphonSources: [number, number][] = [
                    [-121.0, 46.5],
                    [-118.5, 34.5],
                    [-74.0, 41.2],
                    [-81.5, 28.5],
                    [-99.5, 29.8],
                    [-93.5, 46.5]
                ];

                siphonSources.forEach((coords, idx) => {
                    const src = projection(coords);
                    if (!src) return;
                    const dx = galactusOrigin[0] - src[0];
                    const dy = galactusOrigin[1] - src[1];
                    const dr = Math.sqrt(dx * dx + dy * dy) * 1.15;
                    const sweep = idx % 2 === 0 ? 1 : 0;

                    vortexGroup.append('path')
                        .attr('d', `M${src[0]},${src[1]}A${dr},${dr} 0 0,${sweep} ${galactusOrigin[0]},${galactusOrigin[1]}`)
                        .attr('fill', 'none')
                        .attr('stroke', idx % 2 === 0 ? '#f0abfc' : '#c084fc')
                        .attr('stroke-width', 2.6)
                        .attr('opacity', 0.92)
                        .attr('class', 'siphon-beam')
                        .style('filter', 'url(#glow-boss)');
                });

                const coreGroup = vortexGroup.append('g')
                    .attr('transform', `translate(${galactusOrigin[0]}, ${galactusOrigin[1]})`);

                coreGroup.append('circle').attr('r', 36).attr('fill', 'none').attr('stroke', '#f5d0fe').attr('class', 'galactus-shockwave');
                coreGroup.append('circle').attr('r', 36).attr('fill', 'none').attr('stroke', '#c084fc').attr('class', 'galactus-shockwave').style('animation-delay', '1.7s');

                coreGroup.append('circle')
                    .attr('r', 68)
                    .attr('fill', 'rgba(147, 51, 234, 0.2)')
                    .attr('stroke', '#e879f9')
                    .attr('stroke-width', 2.2)
                    .attr('stroke-dasharray', '14 7')
                    .attr('class', 'animate-cosmic-spin')
                    .style('filter', 'url(#glow-boss)');

                coreGroup.append('circle')
                    .attr('r', 46)
                    .attr('fill', 'rgba(217, 70, 239, 0.22)')
                    .attr('stroke', '#fae8ff')
                    .attr('stroke-width', 1.8)
                    .attr('stroke-dasharray', '6 5')
                    .attr('class', 'animate-cosmic-spin-reverse');

                coreGroup.append('circle')
                    .attr('r', 24)
                    .attr('fill', 'rgba(240, 171, 252, 0.35)')
                    .attr('stroke', '#ffffff')
                    .attr('stroke-width', 2)
                    .style('filter', 'url(#glow-boss)');
            }
        } else {
            gTokens.selectAll('.galactus-vortex').remove();
        }
    }, [worldStage, projection, revealEpoch]);

    // --- EFFECT D: LIGHTWEIGHT <CANVAS> KANSAS PLASMA SIPHON & PROCEDURAL FORKED LIGHTNING ---
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || dimensions.width === 0 || dimensions.height === 0) return;

        const isStormActive = worldStage === 'GALACTUS' || worldStage === 'SURFER_DEPARTED';
        if (!isStormActive) {
            const ctx = canvas.getContext('2d');
            if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
            return;
        }

        const prefersReduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.floor(dimensions.width * dpr);
        canvas.height = Math.floor(dimensions.height * dpr);

        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.scale(dpr, dpr);

        const origin = (projection && projection([-98.0, 38.0])) || [dimensions.width * 0.5, dimensions.height * 0.52];
        const isFullGalactus = worldStage === 'GALACTUS';
        const particleCount = prefersReduced ? 0 : (isFullGalactus ? 56 : 22);

        const particles = Array.from({ length: particleCount }, () => {
            const angle = Math.random() * Math.PI * 2;
            const radius = 90 + Math.random() * Math.max(dimensions.width, dimensions.height) * 0.55;
            return {
                x: origin[0] + Math.cos(angle) * radius,
                y: origin[1] + Math.sin(angle) * radius,
                speed: (isFullGalactus ? 1.4 : 0.75) + Math.random() * 1.6,
                size: 1.4 + Math.random() * 2.4,
                hue: Math.random() > 0.45 ? '#f0abfc' : '#a855f7'
            };
        });

        let boltTimer = isFullGalactus ? 90 : 180;
        let activeBolt: { points: [number, number][]; alpha: number } | null = null;
        let rafId = 0;

        const createBolt = (): { points: [number, number][]; alpha: number } => {
            const startX = dimensions.width * (0.18 + Math.random() * 0.64);
            const points: [number, number][] = [[startX, 0]];
            let cx = startX;
            let cy = 0;
            const targetX = origin[0] + (Math.random() - 0.5) * 140;
            const targetY = origin[1] * (0.65 + Math.random() * 0.35);
            const steps = 8;
            for (let i = 1; i <= steps; i += 1) {
                const t = i / steps;
                cx = startX + (targetX - startX) * t + (Math.random() - 0.5) * 56;
                cy = targetY * t;
                points.push([cx, cy]);
            }
            return { points, alpha: 0.9 };
        };

        const renderFrame = () => {
            ctx.clearRect(0, 0, dimensions.width, dimensions.height);

            // Inward plasma siphon particles pulled straight into Kansas
            for (let i = 0; i < particles.length; i += 1) {
                const p = particles[i];
                const dx = origin[0] - p.x;
                const dy = origin[1] - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 18) {
                    const angle = Math.random() * Math.PI * 2;
                    const radius = 140 + Math.random() * Math.max(dimensions.width, dimensions.height) * 0.5;
                    p.x = origin[0] + Math.cos(angle) * radius;
                    p.y = origin[1] + Math.sin(angle) * radius;
                } else {
                    const pull = p.speed * (1 + 85 / (dist + 40));
                    p.x += (dx / dist) * pull - (dy / dist) * 0.35;
                    p.y += (dy / dist) * pull + (dx / dist) * 0.35;
                }

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = p.hue;
                ctx.globalAlpha = Math.min(0.85, dist / 220);
                ctx.fill();
            }

            // Procedural forked cosmic lightning
            if (!prefersReduced) {
                boltTimer -= 1;
                if (boltTimer <= 0) {
                    activeBolt = createBolt();
                    boltTimer = isFullGalactus ? 130 + Math.floor(Math.random() * 140) : 240 + Math.floor(Math.random() * 180);
                }

                if (activeBolt && activeBolt.alpha > 0.02) {
                    ctx.save();
                    ctx.globalAlpha = activeBolt.alpha;
                    ctx.strokeStyle = '#fae8ff';
                    ctx.shadowColor = '#d946ef';
                    ctx.shadowBlur = 16;
                    ctx.lineWidth = 2.2;
                    ctx.beginPath();
                    activeBolt.points.forEach(([bx, by], idx) => {
                        if (idx === 0) ctx.moveTo(bx, by);
                        else ctx.lineTo(bx, by);
                    });
                    ctx.stroke();
                    ctx.restore();
                    activeBolt.alpha *= 0.86;
                }
            }

            ctx.globalAlpha = 1;
            rafId = window.requestAnimationFrame(renderFrame);
        };

        if (!prefersReduced) {
            rafId = window.requestAnimationFrame(renderFrame);
        }

        return () => {
            if (rafId) window.cancelAnimationFrame(rafId);
        };
    }, [worldStage, dimensions.width, dimensions.height, projection]);

    if (loading) return <div ref={containerRef} className="flex flex-col items-center justify-center w-full h-full text-cyan-500 font-mono"><div className="animate-spin text-4xl">✇</div><div>{t.map.loading}</div></div>;
    if (error) return <div ref={containerRef} className="flex flex-col items-center justify-center w-full h-full text-red-500 font-mono border border-red-900 bg-red-900/20 p-4"><div className="text-2xl mb-2">⚠ SYSTEM FAILURE</div><div className="text-xs">{error}</div></div>;

    return (
        <div ref={containerRef} className={`w-full h-full relative bg-transparent overflow-hidden group ${isRevealShaking ? 'animate-galactus-shake' : ''}`}>
            {/* Progressive Cosmic Sky Bruising Backdrop (Scales smoothly 16% -> 100%) */}
            {galactusEmergence > 0 && (
                <div
                    className="absolute inset-0 z-[5] pointer-events-none transition-opacity duration-[2000ms]"
                    style={{
                        opacity: galactusEmergence,
                        background: worldStage === 'GALACTUS'
                            ? 'radial-gradient(circle at 50% 48%, rgba(168,85,247,0.34) 0%, rgba(88,28,135,0.52) 52%, rgba(9,3,20,0.92) 100%)'
                            : 'radial-gradient(ellipse 85% 58% at 50% 8%, rgba(126,34,206,0.42) 0%, rgba(59,7,100,0.28) 55%, rgba(2,6,23,0) 100%)'
                    }}
                />
            )}

            {/* PASS A: Progressive Towering Galactus Eclipse Shadow OVER the USA Map (scales & pans 1:1 with D3 zoom) */}
            {galactusEmergence > 0 && (
                <div
                    className="absolute inset-0 z-[15] pointer-events-none overflow-hidden"
                    style={{ mixBlendMode: 'multiply' }}
                >
                    <div
                        ref={galactusShadowLayerRef}
                        className="absolute inset-0 flex items-center justify-center will-change-transform"
                        style={{ transformOrigin: '0 0' }}
                    >
                        <div
                            className="w-[122%] h-[122%] absolute flex items-center justify-center"
                            style={{
                                opacity: Math.min(0.92, 0.14 + galactusEmergence * 0.78),
                                transform: `translate3d(0, ${Math.round((1 - galactusEmergence) * -36)}%, 0) scale(${(0.76 + galactusEmergence * 0.44).toFixed(3)})`,
                                transition: 'transform 2.4s cubic-bezier(0.22, 1, 0.36, 1), opacity 2s ease',
                                maskImage: 'radial-gradient(ellipse 38% 44% at 50% 48%, black 36%, transparent 86%)',
                                WebkitMaskImage: 'radial-gradient(ellipse 38% 44% at 50% 48%, black 36%, transparent 86%)'
                            }}
                        >
                            <img
                                src="https://i.pinimg.com/736x/7d/99/05/7d9905d417620745edc2c724f94e56c8.jpg"
                                className={`w-full h-full object-contain contrast-150 brightness-110 ${worldStage === 'GALACTUS' ? 'animate-breathing' : ''}`}
                                referrerPolicy="no-referrer"
                                alt=""
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Northern Sky Summoning Pillar during SURFER_DEPARTED */}
            {worldStage === 'SURFER_DEPARTED' && (
                <div className="absolute inset-x-0 top-0 h-[55%] z-[17] pointer-events-none flex justify-center overflow-hidden">
                    <div
                        className="w-16 h-full surfer-summon-pillar"
                        style={{
                            background: 'linear-gradient(to bottom, rgba(240,171,252,0.75) 0%, rgba(168,85,247,0.42) 45%, rgba(132,204,22,0.12) 80%, transparent 100%)',
                            filter: 'blur(8px)'
                        }}
                    />
                </div>
            )}

            {/* Single Lightweight <canvas> Layer for Kansas Inward Plasma Siphon & Procedural Forked Lightning */}
            <canvas
                ref={canvasRef}
                className="absolute inset-0 z-20 w-full h-full pointer-events-none"
            />

            {/* Foreground Cosmic Vignette & Periodic Lightning Flash on Full GALACTUS */}
            {worldStage === 'GALACTUS' && (
                <div className="absolute inset-0 z-[19] pointer-events-none overflow-hidden">
                    <div
                        className="absolute inset-0"
                        style={{
                            background: 'radial-gradient(circle at 50% 50%, transparent 45%, rgba(59,7,100,0.42) 84%, rgba(15,5,30,0.78) 100%)'
                        }}
                    />
                    <div className="absolute inset-0 bg-fuchsia-400/20 mix-blend-screen animate-cosmic-lightning" />
                </div>
            )}

            {/* Cosmic Stage Tactical HUD Banner (Top-Center of Map) */}
            {worldStage === 'ANOMALY' && (
                <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex items-center gap-2.5 bg-slate-950/90 backdrop-blur-md border border-amber-500/70 px-4 py-1.5 rounded-sm shadow-[0_0_25px_rgba(245,158,11,0.3)] font-mono">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                    <span className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-200">
                        {language === 'es' ? 'ANOMALÍA ORBITAL · SEÑAL PLATEADA EN APROXIMACIÓN' : 'ORBITAL ANOMALY · SILVER SIGNAL APPROACHING'}
                    </span>
                </div>
            )}

            {worldStage === 'SURFER_HUNTING' && (
                <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center justify-center gap-3 bg-slate-950/92 backdrop-blur-md border border-slate-300/80 px-4 py-2 rounded-sm shadow-[0_0_30px_rgba(226,232,240,0.28)] font-mono max-w-[92%]">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-200 shadow-[0_0_10px_#f8fafc] animate-pulse shrink-0" />
                    <div className="flex flex-col leading-tight">
                        <span className="text-[10px] font-black uppercase tracking-[0.18em] text-white">
                            {language === 'es' ? 'ESTELA PLATEADA EN CAZA · AÑADE A SILVER SURFER AL MAZO' : 'SILVER SURFER HUNTING · ADD TO SPAWN DECK'}
                        </span>
                        <div className="flex items-center gap-2 mt-0.5 text-[9px] text-cyan-200 tracking-wider">
                            <span>{language === 'es' ? `RESTAN ${surferTurnsRemaining}/${SURFER_HUNTING_MAX_TURNS} MISIONES` : `${surferTurnsRemaining}/${SURFER_HUNTING_MAX_TURNS} MISSIONS LEFT`}</span>
                            <span className="inline-flex items-center gap-1">
                                {[0, 1, 2].map((pip) => (
                                    <span
                                        key={pip}
                                        className={`w-2 h-2 rounded-full border ${pip < surferTurnsRemaining ? 'bg-slate-200 border-white' : 'bg-slate-800 border-slate-600'}`}
                                    />
                                ))}
                            </span>
                            <span className="text-red-300">· {language === 'es' ? 'INCAPTURABLE' : 'UNCAPTURABLE'}</span>
                        </div>
                    </div>
                </div>
            )}

            {worldStage === 'SURFER_DEPARTED' && (
                <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center justify-center gap-3 bg-[#140524]/92 backdrop-blur-md border-2 border-fuchsia-400/80 px-4 py-2 rounded-sm shadow-[0_0_35px_rgba(168,85,247,0.45)] font-mono max-w-[92%]">
                    <span className="w-2.5 h-2.5 rounded-full bg-fuchsia-400 shadow-[0_0_12px_#e879f9] animate-ping shrink-0" />
                    <div className="flex flex-col leading-tight">
                        <span className="text-[10px] font-black uppercase tracking-[0.18em] text-fuchsia-200">
                            {language === 'es' ? 'HERALDO EN ÓRBITA · RETIRA A SILVER SURFER DEL MAZO' : 'HERALD IN ORBIT · REMOVE SILVER SURFER FROM DECK'}
                        </span>
                        <span className="text-[9px] text-purple-200 tracking-wider mt-0.5">
                            {language === 'es'
                                ? `ECLIPSE DE GALACTUS AL ${galactusShadowPct}% · IMPACTO EN ${galactusMissionsRemaining} MISIÓN(ES)`
                                : `GALACTUS ECLIPSE AT ${galactusShadowPct}% · ARRIVAL IN ${galactusMissionsRemaining} MISSION(S)`}
                        </span>
                    </div>
                </div>
            )}

            {worldStage === 'GALACTUS' && (
                <div className="absolute top-2 sm:top-3 left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center justify-center gap-2 sm:gap-3 bg-[#120420]/92 backdrop-blur-md border border-fuchsia-500/80 px-3 sm:px-5 py-1.5 sm:py-2.5 rounded-sm shadow-[0_0_45px_rgba(217,70,239,0.55)] font-mono max-w-[94%]">
                    <span className="w-3 h-3 rounded-full bg-fuchsia-400 shadow-[0_0_12px_#e879f9] animate-ping shrink-0" />
                    <div className="flex flex-col leading-tight">
                        <span className="text-[11px] font-black uppercase tracking-[0.22em] text-fuchsia-200">
                            {language === 'es' ? 'ALERTA OMEGA: GALACTUS EN LA TIERRA (100%)' : 'OMEGA ALERT: GALACTUS HAS ARRIVED (100%)'}
                        </span>
                        <span className="text-[9px] text-purple-300 tracking-widest">
                            {(cosmicArc?.galactusPostponeRemaining || 0) > 0
                                ? (language === 'es' ? 'CONTINGENCIA ACTIVA: 1 MISIÓN DESBLOQUEADA ANTES DEL JUICIO FINAL' : 'CONTINGENCY ACTIVE: 1 MISSION UNLOCKED BEFORE JUDGMENT DAY')
                                : (language === 'es' ? 'SIFÓN PLANETARIO ACTIVO EN KANSAS · RADIACIÓN +500%' : 'PLANETARY SIPHON ACTIVE IN KANSAS · RADIATION +500%')}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        {missions.find((m) => m.id === 'boss-galactus') && (
                            <button
                                type="button"
                                onClick={() => {
                                    const galactusMission = missions.find((m) => m.id === 'boss-galactus');
                                    if (galactusMission) onMissionSelect(galactusMission);
                                }}
                                className="px-3.5 py-1.5 bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:brightness-110 border border-fuchsia-300 text-white text-[10px] font-black uppercase tracking-widest transition-all shadow-[0_0_18px_rgba(217,70,239,0.6)] rounded-sm"
                            >
                                ⚔ {language === 'es' ? 'ENFRENTAR A GALACTUS' : 'CONFRONT GALACTUS'}
                            </button>
                        )}
                        {onPostponeGalactus && cosmicArc && !cosmicArc.galactusPostponedUsed && (
                            <button
                                type="button"
                                onClick={onPostponeGalactus}
                                className="px-2.5 py-1.5 border border-amber-400/70 bg-amber-950/60 hover:bg-amber-900/70 text-amber-200 text-[9px] font-black uppercase tracking-wider transition-colors rounded-sm"
                                title={language === 'es' ? 'Desbloquea 1 última misión de campaña antes de combatir a Galactus (1 solo uso)' : 'Unlock 1 final campaign mission before fighting Galactus (one-time use)'}
                            >
                                {language === 'es' ? 'POSPONER 1 MISIÓN' : 'POSTPONE 1 MISSION'}
                            </button>
                        )}
                    </div>
                </div>
            )}

            {worldStage === 'GALACTUS_DEFEATED' && (cosmicArc?.galactusVictoryBuffMissions || 0) > 0 && (
                <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex items-center gap-2.5 bg-emerald-950/88 backdrop-blur-md border border-emerald-400/70 px-4 py-1.5 rounded-sm shadow-[0_0_25px_rgba(16,185,129,0.3)] font-mono">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-200">
                        {language === 'es'
                            ? `GALACTUS REPELIDO · +1 PODER INICIAL (${cosmicArc?.galactusVictoryBuffMissions}/3 MISIONES)`
                            : `GALACTUS REPELLED · +1 STARTING POWER (${cosmicArc?.galactusVictoryBuffMissions}/3 MISSIONS)`}
                    </span>
                </div>
            )}

            {/* Infection / Static Noise Overlay */}
            {playerAlignment === 'ZOMBIE' && (
                <div className="absolute inset-0 z-20 pointer-events-none opacity-[0.05] bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] animate-pulse"></div>
            )}

            <div className={`absolute inset-0 z-0 pointer-events-none transition-opacity duration-1000 ${playerAlignment === 'ZOMBIE' ? 'opacity-40' : 'opacity-10'}`}
                style={{
                    backgroundImage: playerAlignment === 'ZOMBIE'
                        ? 'radial-gradient(circle, #84cc16 1px, transparent 1px)'
                        : 'radial-gradient(circle, #0e7490 1px, transparent 1px)',
                    backgroundSize: '30px 30px'
                }}>
            </div>

            <svg ref={svgRef} className="w-full h-full relative z-10"></svg>

            {/* Quick Reset Map Zoom button */}
            {isZoomed && (
                <button
                    type="button"
                    onClick={() => {
                        if (!svgRef.current || !zoomBehaviorRef.current) return;
                        d3.select(svgRef.current)
                            .transition()
                            .duration(500)
                            .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
                    }}
                    className="absolute top-3 right-3 z-30 bg-slate-950/85 hover:bg-cyan-950/90 backdrop-blur-md border border-cyan-500/60 px-3 py-1.5 rounded-sm font-mono text-[10px] font-black uppercase tracking-widest text-cyan-200 shadow-lg transition-colors"
                >
                    ⌖ {language === 'es' ? 'CENTRAR MAPA' : 'RESET ZOOM'}
                </button>
            )}

            {/* Live hovered sector HUD */}
            {hoveredSector && !tooltip && (
                <div className="absolute top-3 left-3 z-30 pointer-events-none bg-slate-950/80 backdrop-blur-md border border-slate-700/70 px-3 py-2 rounded-sm shadow-lg font-mono">
                    <div className="text-[9px] uppercase tracking-[0.25em] text-slate-400">
                        {t.map.sector} // {hoveredSector.stateName}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-white">
                        <span
                            className={`inline-block w-2 h-2 rounded-full ${
                                hoveredSector.factionKey === 'magneto'
                                    ? 'bg-red-500'
                                    : hoveredSector.factionKey === 'kingpin'
                                    ? 'bg-purple-500'
                                    : hoveredSector.factionKey === 'hulk'
                                    ? 'bg-lime-500'
                                    : hoveredSector.factionKey === 'doom'
                                    ? 'bg-cyan-500'
                                    : 'bg-slate-500'
                            }`}
                        />
                        <span>{hoveredSector.factionName}</span>
                    </div>
                </div>
            )}

            {/* Mobile Compact Legend Toggle Button (< 640px) */}
            <div className="sm:hidden absolute bottom-3 left-3 z-30 flex flex-col items-start gap-2 font-mono">
                {showMobileLegend && (
                    <div className="bg-slate-950/95 backdrop-blur-md border border-cyan-700/70 px-3 py-2.5 rounded-sm shadow-2xl text-[10px] space-y-1.5 min-w-[205px]">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-1 text-[9px] font-black uppercase tracking-widest text-cyan-400">
                            <span>{language === 'es' ? 'LEYENDA MAPA' : 'MAP LEGEND'}</span>
                            <button type="button" onClick={() => setShowMobileLegend(false)} className="text-slate-400 px-1">✕</button>
                        </div>
                        <div className="flex items-center gap-2 text-yellow-200">
                            <span className="text-yellow-400">◆</span>
                            <span>{language === 'es' ? 'Historia Principal' : 'Main Story'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sky-300">
                            <span className="text-sky-400">⬡</span>
                            <span>{language === 'es' ? 'Base S.H.I.E.L.D. (Opc.)' : 'S.H.I.E.L.D. Base'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-fuchsia-300">
                            <span className="text-fuchsia-400">★</span>
                            <span>{language === 'es' ? 'Jefe de Arco / Omega' : 'Arc / Omega Boss'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-emerald-300">
                            <span className="text-emerald-400">✓</span>
                            <span>{language === 'es' ? 'Sector Seguro / Completada' : 'Secured / Completed'}</span>
                        </div>
                    </div>
                )}
                <button
                    type="button"
                    onClick={() => setShowMobileLegend((prev) => !prev)}
                    className="px-2.5 py-1.5 bg-slate-950/90 border border-cyan-600/70 text-cyan-200 text-[10px] font-black uppercase tracking-wider rounded-sm shadow-lg"
                >
                    ⓘ {language === 'es' ? 'LEYENDA' : 'LEGEND'}
                </button>
            </div>

            {/* Compact tactical territory legend */}
            <div className="hidden sm:flex flex-col gap-1.5 absolute bottom-4 right-4 z-30 pointer-events-none bg-slate-950/75 backdrop-blur-md border border-slate-700/60 px-3 py-2.5 rounded-sm shadow-xl font-mono text-[10px]">
                <div className="text-[9px] font-black uppercase tracking-[0.22em] text-cyan-400/90 border-b border-slate-800 pb-1 mb-0.5">
                    {language === 'es' ? 'TERRITORIOS // EE. UU.' : 'TERRITORIES // U.S.A.'}
                </div>
                {(
                    [
                        { key: 'kingpin' as const, dot: 'bg-purple-500', label: t.factions.kingpin.name },
                        { key: 'magneto' as const, dot: 'bg-red-500', label: t.factions.magneto.name },
                        { key: 'doom' as const, dot: 'bg-cyan-500', label: t.factions.doom.name },
                        { key: 'hulk' as const, dot: 'bg-lime-500', label: t.factions.hulk.name },
                    ]
                ).map((item) => {
                    const lockedInZombie = playerAlignment === 'ZOMBIE' && !isZoneUnlocked(item.key);
                    const isLiberated = controlledZones[item.key];
                    const isActive = hoveredSector?.factionKey === item.key;
                    return (
                        <div
                            key={item.key}
                            className={`flex items-center justify-between gap-2 transition-opacity ${
                                lockedInZombie ? 'opacity-35' : isActive ? 'text-white font-bold' : isLiberated ? 'text-emerald-300' : 'text-slate-300'
                            }`}
                        >
                            <div className="flex items-center gap-2 min-w-0">
                                <span className={`w-2 h-2 rounded-full shrink-0 ${isLiberated ? 'bg-emerald-400' : item.dot}`} />
                                <span className={`truncate ${isLiberated ? 'line-through decoration-emerald-500/70' : ''}`}>{item.label}</span>
                            </div>
                            {isLiberated && (
                                <span className="text-[8px] font-black text-emerald-300 border border-emerald-500/60 bg-emerald-950/70 px-1 py-0.2 rounded-sm shrink-0">
                                    ✓ {language === 'es' ? 'SEGURO' : 'SAFE'}
                                </span>
                            )}
                        </div>
                    );
                })}
                <div className="flex items-center gap-2 pt-1 mt-0.5 border-t border-slate-800/80 text-emerald-300">
                    <span
                        className="w-2.5 h-2.5 rounded-[2px] border border-emerald-400/70 shrink-0"
                        style={{ backgroundImage: 'repeating-linear-gradient(45deg, rgba(52,211,153,0.45) 0 2px, rgba(6,78,59,0.75) 2px 4px)' }}
                    />
                    <span>{playerAlignment === 'ZOMBIE' ? (language === 'es' ? 'Sector Asimilado' : 'Assimilated Sector') : (language === 'es' ? 'Sector Seguro (S.H.I.E.L.D.)' : 'Secured Sector (S.H.I.E.L.D.)')}</span>
                </div>
                <div className="pt-1 mt-0.5 border-t border-slate-800/80 space-y-1 text-[9.5px]">
                    <div className="flex items-center gap-2 text-yellow-200">
                        <svg viewBox="-10 -10 20 20" className="w-3 h-3 shrink-0" aria-hidden="true">
                            <path d="M 0,-8 L 8,0 L 0,8 L -8,0 Z" fill="#78350f" stroke="#facc15" strokeWidth="2" />
                            <path d="M 0,-2.5 L 2.5,0 L 0,2.5 L -2.5,0 Z" fill="#fef08a" />
                        </svg>
                        <span>{language === 'es' ? 'Historia Principal' : 'Main Story'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sky-300">
                        <svg viewBox="-10 -10 20 20" className="w-3 h-3 shrink-0" aria-hidden="true">
                            <path d="M 0,-8 L 7,-4 L 7,2 L 0,8 L -7,2 L -7,-4 Z" fill="#082f49" stroke="#38bdf8" strokeWidth="2" />
                            <path d="M 0,-3.5 L 0,3.5 M -3.5,0 L 3.5,0" stroke="#7dd3fc" strokeWidth="1.6" />
                        </svg>
                        <span>{language === 'es' ? 'Base S.H.I.E.L.D. (Opc.)' : 'S.H.I.E.L.D. Base (Opt.)'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-fuchsia-300">
                        <svg viewBox="-12 -12 24 24" className="w-3 h-3 shrink-0" aria-hidden="true">
                            <path d="M 0,-10 L 3,-4 L 10,-3 L 5,2 L 6,9 L 0,5.5 L -6,9 L -5,2 L -10,-3 L -3,-4 Z" fill="#581c87" stroke="#f0abfc" strokeWidth="1.8" />
                        </svg>
                        <span>{language === 'es' ? 'Jefe de Arco / Omega' : 'Arc / Omega Boss'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400">
                        <span className={`w-2 h-2 rounded-full shrink-0 ml-0.5 ${playerAlignment === 'ZOMBIE' ? 'bg-lime-400' : 'bg-cyan-400'}`} />
                        <span>{playerAlignment === 'ZOMBIE' ? `${t.map.hive} (Ohio)` : `${t.map.bunker} (Ohio)`}</span>
                    </div>
                </div>
            </div>

            {tooltip && (
                <div className="fixed z-50 pointer-events-none p-4 shadow-2xl rounded-sm min-w-[260px] max-w-[320px] font-sans animate-fade-in border border-cyan-500/70 backdrop-blur-md" style={{ backgroundColor: 'rgba(2, 6, 23, 0.96)', left: Math.min(tooltip.x + 16, window.innerWidth - 335), top: Math.min(tooltip.y + 16, window.innerHeight - 190) }}>
                    <div className="flex justify-between items-start gap-2 mb-2 border-b border-cyan-500/20 pb-2">
                        <div className="text-[10px] font-mono font-black text-cyan-400 uppercase tracking-[0.18em]">{tooltip.factionName}</div>
                        <div className={`text-[9px] font-mono font-black px-2 py-0.5 rounded-sm border shrink-0 ${tooltip.mission.threatLevel?.includes('EXTREMA') ? 'bg-purple-950/60 text-purple-200 border-purple-400/60' : 'bg-amber-950/50 text-amber-300 border-amber-500/50'}`}>
                            {tooltip.mission.threatLevel}
                        </div>
                    </div>
                    <div className="text-sm font-black text-white mb-2.5 tracking-tight uppercase leading-snug">{tooltip.mission.title}</div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                        <span className={`text-[9px] font-mono font-black px-2 py-0.5 border rounded-sm ${((tooltip.mission.missionRole || 'PRIMARY') === 'OPTIONAL') ? 'border-amber-500/60 bg-amber-950/40 text-amber-300' : 'border-sky-500/50 bg-sky-950/40 text-sky-300'}`}>
                            {((tooltip.mission.missionRole || 'PRIMARY') === 'OPTIONAL')
                                ? (language === 'es' ? 'OPCIONAL' : 'OPTIONAL')
                                : (language === 'es' ? 'PRINCIPAL' : 'MAIN')}
                        </span>
                        {tooltip.mission.guaranteedCureVial ? (
                            <span className="text-[9px] font-mono font-black px-2 py-0.5 border border-cyan-400/60 bg-cyan-950/50 text-cyan-200 rounded-sm">
                                {language === 'es' ? 'VIAL DE CURA' : 'CURE VIAL'}
                            </span>
                        ) : (tooltip.mission.cureVialChance || 0) > 0 ? (
                            <span className="text-[9px] font-mono font-black px-2 py-0.5 border border-amber-400/60 bg-amber-950/50 text-amber-200 rounded-sm">
                                VIAL {tooltip.mission.cureVialChance}%
                            </span>
                        ) : null}
                        {tooltip.mission.type?.startsWith('BOSS') && (
                            <span className="text-[9px] font-mono font-black px-2 py-0.5 border border-purple-400/70 bg-purple-950/60 text-purple-200 rounded-sm">
                                {language === 'es' ? 'JEFE DE ARCO' : 'ARC BOSS'}
                            </span>
                        )}
                        {completedMissionIds.has(tooltip.mission.id) && (
                            <span className="text-[9px] font-mono font-black px-2 py-0.5 border border-emerald-400/60 bg-emerald-950/50 text-emerald-300 rounded-sm">
                                ✓ {language === 'es' ? 'COMPLETADA' : 'COMPLETED'}
                            </span>
                        )}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                        {language === 'es' ? 'CLIC PARA ABRIR EXPEDIENTE →' : 'CLICK TO OPEN DOSSIER →'}
                    </div>
                </div>
            )}
        </div>
    );
};

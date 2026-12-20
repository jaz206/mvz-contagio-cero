import React, { useRef, useEffect, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { feature } from 'topojson-client';
import { fetchUSATopoJSON } from '../services/topojsonService';
import { USATopoJSON, Mission, WorldStage } from '../types';
import { translations, Language } from '../translations';
import { GITHUB_ZOMBIE_LOGO_URL, GITHUB_SHIELD_LOGO_URL } from '../services/characterGithubImageService';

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
    controlledZones: {
        magneto: boolean;
        kingpin: boolean;
        hulk: boolean;
        doom: boolean;
    };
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
    controlledZones
}) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const gMapRef = useRef<d3.Selection<SVGGElement, unknown, null, undefined> | null>(null);
    const gMissionsRef = useRef<d3.Selection<SVGGElement, unknown, null, undefined> | null>(null);
    const gTokensRef = useRef<d3.Selection<SVGGElement, unknown, null, undefined> | null>(null);
    const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
    const [isZoomed, setIsZoomed] = useState(false);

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

    const extractMissionCode = (title?: string): string => {
        if (!title) return '';
        const match = title.match(/^([A-Z]{2,4}\d+)\b/i);
        return match ? match[1].toUpperCase() : title.slice(0, 4).toUpperCase();
    };

    const animatedRoutesRef = useRef<Set<string>>(new Set());
    const previousControlledZonesRef = useRef(controlledZones);

    const [usData, setUsData] = useState<USATopoJSON | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

    const [tokensReleased, setTokensReleased] = useState(false);
    const [tooltip, setTooltip] = useState<{ x: number, y: number, mission: Mission, factionName: string } | null>(null);
    const [hoveredSector, setHoveredSector] = useState<{ stateName: string; factionKey: 'magneto' | 'kingpin' | 'hulk' | 'doom' | null; factionName: string } | null>(null);

    const [hulkLocation, setHulkLocation] = useState<[number, number]>([-98.5, 39.8]);
    const [surferLocation, setSurferLocation] = useState<[number, number] | null>(null);

    const hulkTimerRef = useRef<NodeJS.Timeout | null>(null);
    const surferTimerRef = useRef<NodeJS.Timeout | null>(null);
    const releaseTimerRef = useRef<NodeJS.Timeout | null>(null);

    const hulkCurrentLocRef = useRef<[number, number]>([-98.5, 39.8]);
    const meetingInProgressRef = useRef(false);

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

    useEffect(() => {
        if (worldStage === 'SURFER') {
            setTokensReleased(false);
            if (releaseTimerRef.current) clearTimeout(releaseTimerRef.current);
            releaseTimerRef.current = setTimeout(() => setTokensReleased(true), 1500);
        } else {
            setTokensReleased(true);
            meetingInProgressRef.current = false;
        }
        return () => {
            if (releaseTimerRef.current) clearTimeout(releaseTimerRef.current);
        };
    }, [worldStage]);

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
        if (!containerRef.current) return;
        const observer = new ResizeObserver(entries => {
            window.requestAnimationFrame(() => {
                if (!Array.isArray(entries) || !entries.length) return;
                const entry = entries[0];
                const { width, height } = entry.contentRect;
                if (width > 0 && height > 0) {
                    setDimensions({ width, height });
                }
            });
        });
        observer.observe(containerRef.current);
        return () => observer.disconnect();
    }, []);

    const { projection, pathGenerator } = useMemo(() => {
        if (!usData || !usData.objects || !usData.objects.states || dimensions.width === 0 || dimensions.height === 0) {
            return { projection: null, pathGenerator: null };
        }
        try {
            const statesFeatureCollection = feature(usData as any, usData.objects.states as any);
            const proj = d3.geoAlbersUsa().fitSize([dimensions.width, dimensions.height], statesFeatureCollection as any);
            const path = d3.geoPath().projection(proj);
            return { projection: proj, pathGenerator: path };
        } catch (e) {
            return { projection: null, pathGenerator: null };
        }
    }, [usData, dimensions]);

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

    // --- LÓGICA DE MOVIMIENTO DE TOKENS (HULK/SURFER) ---
    useEffect(() => {
        if (!tokensReleased || !usData || !pathGenerator || !projection) return;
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
        hulkTimerRef.current = setTimeout(jumpHulk, 2000);
        return () => { if (hulkTimerRef.current) clearTimeout(hulkTimerRef.current); };
    }, [tokensReleased, usData, pathGenerator, projection, factionStates, playerAlignment]);

    useEffect(() => {
        if (worldStage !== 'SURFER' || !usData || !pathGenerator || !projection) { setSurferLocation(null); meetingInProgressRef.current = false; return; }
        const getRandomStateCoords = () => {
            const statesFeatureCollection = feature(usData as any, usData!.objects.states as any) as any;
            const randomFeature = statesFeatureCollection.features[Math.floor(Math.random() * statesFeatureCollection.features.length)];
            const centroid = pathGenerator.centroid(randomFeature);
            if (projection.invert && centroid && !isNaN(centroid[0])) { return projection.invert(centroid) as [number, number]; }
            return [-98.5, 39.8] as [number, number];
        };
        if (surferTimerRef.current) clearTimeout(surferTimerRef.current);
        if (surferTurnCount === 0) {
            meetingInProgressRef.current = true;
            if (!surferLocation) {
                setSurferLocation([-130, 60]);
                surferTimerRef.current = setTimeout(() => {
                    setSurferLocation(hulkCurrentLocRef.current);
                    surferTimerRef.current = setTimeout(() => {
                        meetingInProgressRef.current = false;
                        const scatterCoords = getRandomStateCoords();
                        setSurferLocation(scatterCoords);
                    }, 20000);
                }, 500);
            } else { meetingInProgressRef.current = true; setSurferLocation(hulkCurrentLocRef.current); }
        } else if (surferTurnCount > 0 && surferTurnCount <= 2) {
            meetingInProgressRef.current = false;
            const newCoords = getRandomStateCoords();
            setSurferLocation(newCoords);
        } else if (surferTurnCount > 2) {
            meetingInProgressRef.current = false;
            setSurferLocation([-60, 20]);
        }
        return () => { if (surferTimerRef.current) clearTimeout(surferTimerRef.current); };
    }, [worldStage, surferTurnCount, usData, pathGenerator, projection]);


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

            const gMain = svg.append('g').attr('class', 'g-main');
            gMapRef.current = gMain.append('g').attr('class', 'layer-map');
            gMissionsRef.current = gMain.append('g').attr('class', 'layer-missions');
            gTokensRef.current = gMain.append('g').attr('class', 'layer-tokens');

            const zoom = d3.zoom<SVGSVGElement, unknown>()
                .scaleExtent([1, 8])
                .on('zoom', (event) => {
                    gMain.attr('transform', event.transform.toString());
                    const k = event.transform.k;
                    setIsZoomed(k > 1.08);

                    svg.selectAll('.bunker').attr('transform', function () {
                        const coords = d3.select(this).attr('data-coords')?.split(',').map(Number) || [0, 0];
                        return `translate(${coords[0]},${coords[1]}) scale(${1 / k})`;
                    });

                    svg.selectAll('text.label').style('font-size', `${Math.max(5.5, 8.5 / k)}px`);

                    if (gMissionsRef.current) {
                        gMissionsRef.current.selectAll('g.mission-marker').attr('transform', function (d: any) {
                            const coords = projection(d.location.coordinates);
                            return coords ? `translate(${coords[0]}, ${coords[1]}) scale(${1 / k})` : 'translate(-100,-100)';
                        });
                    }

                    if (gTokensRef.current) {
                        gTokensRef.current.selectAll('.token-group').each(function () {
                            const sel = d3.select(this);
                            const transform = sel.attr('transform');
                            if (transform) {
                                const translateMatch = transform.match(/translate\(([^)]+)\)/);
                                if (translateMatch) {
                                    sel.attr('transform', `${translateMatch[0]} scale(${1 / k})`);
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
            .style('filter', (d: any) => {
                if (!isControlledState(d.properties.name)) return 'none';
                if (factionStates.magneto.has(d.properties.name)) return 'drop-shadow(0 0 10px rgba(248,113,113,0.45))';
                if (factionStates.kingpin.has(d.properties.name)) return 'drop-shadow(0 0 10px rgba(216,180,254,0.45))';
                if (factionStates.hulk.has(d.properties.name)) return 'drop-shadow(0 0 10px rgba(190,242,100,0.45))';
                if (factionStates.doom.has(d.properties.name)) return 'drop-shadow(0 0 10px rgba(125,211,252,0.45))';
                return 'none';
            })
            .style('stroke-width', (d: any) => (isControlledState(d.properties.name) ? 2.5 : 1))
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
        const controlledOverlay = gMap.selectAll('g.controlled-zone-overlay')
            .data(controlledFeatures, (d: any) => d.properties.name)
            .join(
                (enter) => {
                    const group = enter.append('g').attr('class', 'controlled-zone-overlay pointer-events-none');

                    group.append('path')
                        .attr('class', 'controlled-zone-fill')
                        .attr('d', pathGenerator as any)
                        .style('fill', 'rgba(34, 211, 238, 0.78)')
                        .style('stroke', '#a5f3fc')
                        .style('stroke-width', 2)
                        .style('stroke-dasharray', '7 6')
                        .style('filter', 'drop-shadow(0 0 16px rgba(34,211,238,0.75))');

                    group.append('path')
                        .attr('class', 'controlled-zone-border')
                        .attr('d', pathGenerator as any)
                        .style('fill', 'none')
                        .style('stroke', '#cffafe')
                        .style('stroke-width', 1.2)
                        .style('stroke-dasharray', '2 10')
                        .style('filter', 'drop-shadow(0 0 8px rgba(34,211,238,0.85))');

                    return group;
                },
                (update) => update,
                (exit) => exit.remove()
            );

        controlledOverlay.each(function (d: any) {
            const group = d3.select(this as SVGGElement);
            const pathNode = group.select<SVGPathElement>('path.controlled-zone-fill').node();
            if (!pathNode) return;

            const zoneKey = getControlledZoneKey(d.properties.name);
            const shouldExpand = zoneKey ? newlyControlledZoneKeys.includes(zoneKey) : false;

            const length = pathNode.getTotalLength();
            const samples = [0.1, 0.32, 0.54, 0.76, 0.92]
                .map((ratio) => pathNode.getPointAtLength(length * ratio))
                .filter(Boolean);

            group.selectAll('circle.zone-node').remove();
            samples.forEach((point) => {
                group.append('circle')
                    .attr('class', 'zone-node')
                    .attr('cx', point.x)
                    .attr('cy', point.y)
                    .attr('r', 3.5)
                    .style('fill', '#ccfbf1')
                    .style('stroke', '#06b6d4')
                    .style('stroke-width', 1)
                    .style('filter', 'drop-shadow(0 0 6px rgba(34,211,238,0.8))');
            });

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
                .style('fill', 'rgba(34, 211, 238, 0.9)')
                .style('opacity', 1);

            clipCircle
                .transition()
                .duration(5200)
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

            const outerRadius = Math.max(36, Math.min(62, 24 + d.features.length * 4));

            group.append('circle')
                .attr('r', outerRadius)
                .style('fill', 'rgba(34, 211, 238, 0.08)')
                .style('stroke', '#67e8f9')
                .style('stroke-width', 2)
                .style('stroke-dasharray', '9 7')
                .style('filter', 'drop-shadow(0 0 16px rgba(34,211,238,0.95))');

            group.append('circle')
                .attr('r', outerRadius + 10)
                .style('fill', 'none')
                .style('stroke', '#22d3ee')
                .style('stroke-width', 1.5)
                .style('stroke-dasharray', '4 8')
                .style('opacity', 0.85)
                .style('filter', 'drop-shadow(0 0 10px rgba(34,211,238,0.75))');

            const scanner = group.append('g')
                .attr('class', 'zone-scanner')
                .style('filter', 'drop-shadow(0 0 10px rgba(34,211,238,0.8))');

            scanner.append('line')
                .attr('x1', 0)
                .attr('y1', 0)
                .attr('x2', 0)
                .attr('y2', -(outerRadius + 14))
                .style('stroke', '#22d3ee')
                .style('stroke-width', 2)
                .style('stroke-linecap', 'round');

            scanner.append('circle')
                .attr('r', outerRadius + 12)
                .style('fill', 'none')
                .style('stroke', '#22d3ee')
                .style('stroke-width', 1)
                .style('stroke-dasharray', '4 7')
                .style('opacity', 0.95);

            scanner.append('image')
                .attr('href', GITHUB_SHIELD_LOGO_URL)
                .attr('x', -18)
                .attr('y', -18)
                .attr('width', 36)
                .attr('height', 36)
                .attr('opacity', 0.98);

            scanner.append('animateTransform')
                .attr('attributeName', 'transform')
                .attr('attributeType', 'XML')
                .attr('type', 'rotate')
                .attr('from', '0 0 0')
                .attr('to', '360 0 0')
                .attr('dur', '9s')
                .attr('repeatCount', 'indefinite');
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
            .style('fill', 'rgba(226, 232, 240, 0.56)')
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

        const validMissions = missions.filter(m => {
            if (!m || !m.id || !m.location || !m.location.coordinates) return false;
            const [x, y] = m.location.coordinates;
            return x !== 0 && y !== 0 && !isNaN(x) && !isNaN(y);
        });

        const connections: { source: string, target: string }[] = [];
        validMissions.forEach(m => {
            const prereqs = m.prereqs || (m.prereq ? [m.prereq] : []);
            prereqs.forEach(pid => connections.push({ source: pid, target: m.id }));
        });

        // --- LÍNEAS DE CONEXIÓN ---
        gMissions.selectAll('path.mission-line')
            .data(connections, (d: any) => `${d.source}-${d.target}`)
            .join(
                enter => enter.append('path').attr('class', 'mission-line'),
                update => update,
                exit => exit.remove()
            )
            .attr('d', (d) => {
                const startMission = missions.find(m => m.id === d.source);
                const endMission = missions.find(m => m.id === d.target);
                if (!startMission || !endMission) return null;
                const start = projection(startMission.location.coordinates);
                const end = projection(endMission.location.coordinates);
                if (!start || !end) return null;
                const dr = Math.sqrt(Math.pow(end[0] - start[0], 2) + Math.pow(end[1] - start[1], 2));
                return `M${start[0]},${start[1]}A${dr},${dr} 0 0,1 ${end[0]},${end[1]}`;
            })
            .attr('fill', 'none')
            .attr('stroke-width', (d) => {
                const isSourceComplete = completedMissionIds.has(d.source);
                return isSourceComplete ? 2 : 1.5;
            })
            .each(function (d) {
                const path = d3.select(this);
                const isSourceComplete = completedMissionIds.has(d.source);
                const isTargetComplete = completedMissionIds.has(d.target);
                const routeKey = `${d.source}-${d.target}`;

                if (isSourceComplete && isTargetComplete) {
                    path.classed('line-flowing', false)
                        .classed('animating', false)
                        .style('stroke-dasharray', 'none')
                        .attr('stroke', '#10b981')
                        .attr('opacity', 0.6);
                }
                else if (isSourceComplete && !isTargetComplete) {
                    if (!animatedRoutesRef.current.has(routeKey)) {
                        const totalLength = (this as SVGPathElement).getTotalLength();
                        path.classed('animating', true)
                            .attr('stroke-dasharray', `${totalLength} ${totalLength}`)
                            .attr('stroke-dashoffset', totalLength)
                            .attr('opacity', 1)
                            .attr('stroke', '#fbbf24')
                            .transition()
                            .duration(2000)
                            .ease(d3.easeLinear)
                            .attr('stroke-dashoffset', 0)
                            .on('end', () => {
                                animatedRoutesRef.current.add(routeKey);
                                path.classed('animating', false)
                                    .classed('line-flowing', true)
                                    .style('stroke-dasharray', '4,4');
                            });
                    } else {
                        path.classed('line-flowing', true)
                            .style('stroke-dasharray', '4,4')
                            .attr('stroke', '#fbbf24')
                            .attr('opacity', 1);
                    }
                }
                else {
                    path.classed('line-flowing', false)
                        .classed('animating', false)
                        .style('stroke-dasharray', '4,4')
                        .attr('stroke', '#475569')
                        .attr('opacity', 0.4);
                }
            });

        // --- GRUPOS DE MISIONES (SIMPLIFICADO) ---
        const missionGroups = gMissions.selectAll('g.mission-marker')
            .data(validMissions, (d: any) => d.id)
            .join(
                enter => {
                    const grp = enter.append('g').attr('class', 'mission-marker cursor-pointer hover:opacity-100');
                    grp.append('circle').attr('class', 'mission-halo');
                    grp.append('circle').attr('class', 'effect-shield-pulse');
                    grp.append('circle').attr('class', 'mission-ring');
                    grp.append('circle').attr('class', 'mission-dot');
                    grp.append('rect').attr('class', 'mission-tag-bg pointer-events-none');
                    grp.append('text').attr('class', 'mission-tag-text pointer-events-none font-mono select-none');
                    return grp;
                }
            )
            .attr('class', d => `mission-marker cursor-pointer hover:opacity-100 ${(d as any).factionId === 'UNDEAD' ? 'animate-glitch' : ''}`)
            .attr('transform', (d) => {
                const coords = projection(d.location.coordinates);
                return coords ? `translate(${coords[0]}, ${coords[1]}) scale(${1 / currentZoom})` : 'translate(-100,-100)';
            })
            .on('click', (e, d) => {
                e.stopPropagation();
                if (worldStage === 'GALACTUS' && d.type !== 'BOSS' && d.type !== 'GALACTUS') return;
                onMissionSelect(d);
            })
            .on('mouseenter', (event, d) => {
                const factionName = getFactionName(d.location.state);
                setTooltip({ x: event.clientX, y: event.clientY, mission: d, factionName });
            })
            .on('mousemove', (event) => setTooltip(prev => prev ? { ...prev, x: event.clientX, y: event.clientY } : null))
            .on('mouseleave', () => setTooltip(null));

        // --- ESTILOS DE MISIONES ---
        missionGroups.each(function (d: any) {
            const grp = d3.select(this);
            const isCompleted = completedMissionIds.has(d.id);
            const isShield = d.type === 'SHIELD_BASE';
            const isBoss = d.type && d.type.startsWith('BOSS');
            const isGalactus = d.type === 'GALACTUS';
            const isOptional = (d.missionRole || 'PRIMARY') === 'OPTIONAL';

            let dotColor = '#eab308';
            let dotStroke = '#ca8a04';

            if (isCompleted) {
                dotColor = '#10b981';
                dotStroke = '#059669';
            }

            if (isCompleted) {
                dotColor = '#10b981';
                dotStroke = '#059669';
            } else if (isShield) {
                dotColor = '#06b6d4';
                dotStroke = '#0891b2';
            } else if (isBoss || isGalactus) {
                dotColor = '#9333ea';
                dotStroke = '#7e22ce';
            }

            grp.select('.mission-halo')
                .style('display', isBoss || isGalactus ? 'block' : 'none')
                .attr('r', isBoss || isGalactus ? 14 : 0)
                .attr('fill', isCompleted ? '#d1fae5' : '#ffffff')
                .attr('fill-opacity', isCompleted ? 0.14 : 0.12)
                .attr('stroke', isCompleted ? '#34d399' : '#f5f3ff')
                .attr('stroke-width', isBoss || isGalactus ? 2.5 : 0)
                .style('filter', isCompleted ? 'url(#glow-hulk)' : 'url(#glow-boss)');

            grp.select('.mission-dot')
                .attr('r', isOptional ? 4 : (isShield ? 4.5 : (isBoss || isGalactus ? 5.5 : 5)))
                .attr('fill', isCompleted ? '#10b981' : (isShield ? '#0f172a' : (isBoss || isGalactus ? '#faf5ff' : dotColor)))
                .attr('stroke', dotStroke)
                .attr('stroke-width', isBoss || isGalactus ? 2.5 : 2);

            if (isShield || isOptional) {
                grp.select('.mission-ring')
                    .style('display', 'block')
                    .attr('r', isOptional ? 7 : 8)
                    .attr('fill', 'none')
                    .attr('stroke', isOptional ? '#f59e0b' : '#06b6d4')
                    .attr('stroke-width', 1.5)
                    .attr('stroke-dasharray', isCompleted ? 'none' : (isOptional ? '3,2' : '2,1'));
            } else if (isBoss || isGalactus) {
                grp.select('.mission-ring')
                    .style('display', 'block')
                    .attr('r', 10)
                    .attr('fill', 'none')
                    .attr('stroke', isCompleted ? '#34d399' : '#f5d0fe')
                    .attr('stroke-width', 2)
                    .attr('stroke-dasharray', 'none');
            } else {
                grp.select('.mission-ring').style('display', 'none');
            }

            if (isShield && !isCompleted) {
                grp.select('.effect-shield-pulse')
                    .style('display', 'block')
                    .attr('r', 8)
                    .attr('fill', 'none')
                    .attr('stroke', '#06b6d4')
                    .attr('class', 'effect-shield-pulse shield-pulse');
            } else if (isBoss || isGalactus) {
                grp.select('.effect-shield-pulse')
                    .style('display', 'block')
                    .attr('r', 12)
                    .attr('fill', 'none')
                    .attr('stroke', isCompleted ? '#34d399' : '#f5d0fe')
                    .attr('class', 'effect-shield-pulse shield-pulse');
            } else {
                grp.select('.effect-shield-pulse').style('display', 'none');
            }

            const codeLabel = extractMissionCode(d.title);
            const showTag = Boolean(codeLabel) && d.id !== 'm_intro_0';
            const tagWidth = Math.max(26, codeLabel.length * 6.2 + 8);
            const tagY = isBoss || isGalactus ? 15 : 10;
            const tagBorder = isCompleted
                ? '#10b981'
                : isBoss || isGalactus
                    ? '#c084fc'
                    : isOptional
                        ? '#f59e0b'
                        : '#facc15';
            const tagText = isCompleted
                ? '#6ee7b7'
                : isBoss || isGalactus
                    ? '#f3e8ff'
                    : isOptional
                        ? '#fde68a'
                        : '#fef08a';

            grp.select('.mission-tag-bg')
                .style('display', showTag ? 'block' : 'none')
                .attr('x', -tagWidth / 2)
                .attr('y', tagY)
                .attr('width', tagWidth)
                .attr('height', 12)
                .attr('rx', 2)
                .attr('fill', 'rgba(2, 6, 23, 0.88)')
                .attr('stroke', tagBorder)
                .attr('stroke-width', 0.9);

            grp.select('.mission-tag-text')
                .style('display', showTag ? 'block' : 'none')
                .attr('x', 0)
                .attr('y', tagY + 8.5)
                .attr('text-anchor', 'middle')
                .attr('font-size', '7.5px')
                .attr('font-weight', '800')
                .attr('letter-spacing', '0.06em')
                .attr('fill', tagText)
                .text(codeLabel);
        });

        // ... (Resto de tokens Hulk/Surfer) ...
        let hulkRenderCoords = projection(hulkLocation);
        let surferRenderCoords = surferLocation ? projection(surferLocation) : null;

        if (hulkRenderCoords && surferRenderCoords) {
            const dist = Math.sqrt(Math.pow(hulkRenderCoords[0] - surferRenderCoords[0], 2) + Math.pow(hulkRenderCoords[1] - surferRenderCoords[1], 2));
            if (dist < 20) {
                hulkRenderCoords = [hulkRenderCoords[0] - 15, hulkRenderCoords[1]];
                surferRenderCoords = [surferRenderCoords[0] + 15, surferRenderCoords[1]];
            }
        }

        if (tokensReleased && hulkRenderCoords) {
            let hulkGroup = gTokens.select('.hulk-token');
            if (hulkGroup.empty()) {
                hulkGroup = gTokens.append('g').attr('class', 'token-group hulk-token cursor-pointer').attr('transform', `translate(${hulkRenderCoords[0]}, ${hulkRenderCoords[1]}) scale(${1 / currentZoom})`);
                hulkGroup.append('circle').attr('r', 15).attr('fill', '#65a30d').attr('stroke', '#365314').attr('stroke-width', 2).style('filter', 'url(#glow-hulk)');
                hulkGroup.append('text').text('HULK').attr('dy', 4).attr('text-anchor', 'middle').attr('font-size', '8px').attr('font-weight', 'bold').attr('fill', 'white');
            } else {
                const currentTransform = hulkGroup.attr('transform');
                const currentCoords = currentTransform.match(/translate\(([^)]+)\)/);
                const [oldX, oldY] = currentCoords ? currentCoords[1].split(',').map(Number) : [0, 0];
                const dist = Math.sqrt(Math.pow(hulkRenderCoords[0] - oldX, 2) + Math.pow(hulkRenderCoords[1] - oldY, 2));

                if (dist > 10) {
                    const iX = d3.interpolateNumber(oldX, hulkRenderCoords[0]);
                    const iY = d3.interpolateNumber(oldY, hulkRenderCoords[1]);
                    const baseScale = 1 / currentZoom;
                    hulkGroup.transition().duration(2000).ease(d3.easeQuadInOut).attrTween("transform", function () {
                        return function (t) {
                            const x = iX(t);
                            const y = iY(t);
                            const jumpHeight = Math.sin(t * Math.PI) * 2;
                            const currentScale = baseScale * (1 + jumpHeight);
                            return `translate(${x},${y}) scale(${currentScale})`;
                        };
                    })
                        .on("end", function () {
                            d3.select(this).attr('transform', `translate(${hulkRenderCoords![0]}, ${hulkRenderCoords![1]}) scale(${baseScale})`);
                            d3.select(this).append("circle").attr("r", 15).attr("fill", "none").attr("stroke", "#65a30d").attr("stroke-width", 3).attr("opacity", 1).transition().duration(600).attr("r", 60).attr("opacity", 0).remove();
                        });
                } else {
                    hulkGroup.attr('transform', `translate(${hulkRenderCoords[0]}, ${hulkRenderCoords[1]}) scale(${1 / currentZoom})`);
                }
            }
        } else {
            gTokens.selectAll('.hulk-token').remove();
        }

        if (surferRenderCoords) {
            let surferGroup = gTokens.select('.surfer-token');
            if (surferGroup.empty()) {
                surferGroup = gTokens.append('g')
                    .attr('class', 'token-group surfer-token cursor-pointer')
                    .attr('transform', `translate(${surferRenderCoords[0]}, ${surferRenderCoords[1]}) scale(${1 / currentZoom})`);

                surferGroup.append('circle').attr('r', 12).attr('fill', '#e2e8f0').attr('stroke', '#94a3b8').attr('stroke-width', 2).style('filter', 'url(#glow-surfer)');
                surferGroup.append('text').text('SURFER').attr('dy', 4).attr('text-anchor', 'middle').attr('font-size', '6px').attr('font-weight', 'bold').attr('fill', '#1e293b');
            } else {
                const currentTransform = surferGroup.attr('transform');
                const currentCoords = currentTransform.match(/translate\(([^)]+)\)/);
                const [oldX, oldY] = currentCoords ? currentCoords[1].split(',').map(Number) : [0, 0];

                const dist = Math.sqrt(Math.pow(surferRenderCoords[0] - oldX, 2) + Math.pow(surferRenderCoords[1] - oldY, 2));

                if (dist > 5) {
                    const iX = d3.interpolateNumber(oldX, surferRenderCoords[0]);
                    const iY = d3.interpolateNumber(oldY, surferRenderCoords[1]);
                    const baseScale = 1 / currentZoom;
                    const duration = dist > 200 ? 5000 : 3000;

                    surferGroup.transition()
                        .duration(duration)
                        .ease(d3.easeCubicInOut)
                        .attrTween("transform", function () {
                            return function (t) {
                                const x = iX(t);
                                const y = iY(t);
                                return `translate(${x},${y}) scale(${baseScale})`;
                            };
                        })
                        .on("end", function () {
                            d3.select(this).attr('transform', `translate(${surferRenderCoords![0]}, ${surferRenderCoords![1]}) scale(${baseScale})`);
                        });
                } else {
                    surferGroup.attr('transform', `translate(${surferRenderCoords[0]}, ${surferRenderCoords[1]}) scale(${1 / currentZoom})`);
                }
            }
        } else {
            gTokens.selectAll('.surfer-token').remove();
        }

    }, [missions, completedMissionIds, worldStage, tokensReleased, projection, hulkLocation, surferLocation]);

    if (loading) return <div ref={containerRef} className="flex flex-col items-center justify-center w-full h-full text-cyan-500 font-mono"><div className="animate-spin text-4xl">✇</div><div>{t.map.loading}</div></div>;
    if (error) return <div ref={containerRef} className="flex flex-col items-center justify-center w-full h-full text-red-500 font-mono border border-red-900 bg-red-900/20 p-4"><div className="text-2xl mb-2">⚠ SYSTEM FAILURE</div><div className="text-xs">{error}</div></div>;

    return (
        <div ref={containerRef} className="w-full h-full relative bg-transparent overflow-hidden group">
            {worldStage === 'GALACTUS' && (
                <div className="absolute inset-0 z-30 pointer-events-none overflow-hidden flex items-center justify-center">
                    <div className="absolute inset-0 bg-purple-900/30 mix-blend-overlay animate-pulse-slow"></div>
                    <div className="w-[120%] h-[120%] absolute animate-breathing opacity-60 flex items-center justify-center" style={{ mixBlendMode: 'hard-light', maskImage: 'radial-gradient(circle, black 40%, transparent 80%)', WebkitMaskImage: 'radial-gradient(circle, black 40%, transparent 80%)' }}>
                        <img
                            src="https://i.pinimg.com/736x/7d/99/05/7d9905d417620745edc2c724f94e56c8.jpg"
                            className="w-full h-full object-contain"
                            referrerPolicy="no-referrer"
                        />
                    </div>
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
                    const isActive = hoveredSector?.factionKey === item.key;
                    return (
                        <div
                            key={item.key}
                            className={`flex items-center gap-2 transition-opacity ${
                                lockedInZombie ? 'opacity-35' : isActive ? 'text-white font-bold' : 'text-slate-300'
                            }`}
                        >
                            <span className={`w-2 h-2 rounded-full shrink-0 ${item.dot}`} />
                            <span className="truncate">{item.label}</span>
                        </div>
                    );
                })}
                <div className="flex items-center gap-2 pt-1 mt-0.5 border-t border-slate-800/80 text-slate-400">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${playerAlignment === 'ZOMBIE' ? 'bg-lime-400' : 'bg-cyan-400'}`} />
                    <span>{playerAlignment === 'ZOMBIE' ? `${t.map.hive} (Ohio)` : `${t.map.bunker} (Ohio)`}</span>
                </div>
            </div>

            {tooltip && (
                <div className="fixed z-50 pointer-events-none glass-panel p-4 shadow-2xl rounded-sm min-w-[260px] max-w-[320px] font-sans animate-fade-in border-cyan-500/50 bg-slate-950/92" style={{ left: Math.min(tooltip.x + 16, window.innerWidth - 335), top: Math.min(tooltip.y + 16, window.innerHeight - 190) }}>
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
                        {tooltip.mission.guaranteedCureVial && (
                            <span className="text-[9px] font-mono font-black px-2 py-0.5 border border-cyan-400/60 bg-cyan-950/50 text-cyan-200 rounded-sm">
                                {language === 'es' ? 'VIAL DE CURA' : 'CURE VIAL'}
                            </span>
                        )}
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

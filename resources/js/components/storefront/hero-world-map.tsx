import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

export interface HeroWorldMapProps {
    className?: string;
}

interface MapDestination {
    readonly code: string;
    readonly lon: number;
    readonly lat: number;
    readonly curveLift: number;
}

const VIEWBOX_WIDTH = 1000;
const VIEWBOX_HEIGHT = 500;

function project(lon: number, lat: number): [number, number] {
    const x = 20 + ((lon + 170) / 350) * 960;
    const y = 20 + ((75 - lat) / 130) * 450;

    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

const ORIGIN_HUB = {
    code: 'CGK',
    city: 'Jakarta',
    lon: 106.85,
    lat: -6.2,
} as const;

const DESTINATIONS: readonly MapDestination[] = [
    {
        code: 'TYO',
        lon: 139.69,
        lat: 35.68,
        curveLift: 58,
    },
    {
        code: 'ICN',
        lon: 126.98,
        lat: 37.57,
        curveLift: 50,
    },
    {
        code: 'SIN',
        lon: 103.82,
        lat: 1.35,
        curveLift: 24,
    },
    {
        code: 'CDG',
        lon: 2.35,
        lat: 48.86,
        curveLift: 112,
    },
    {
        code: 'JED',
        lon: 39.83,
        lat: 21.42,
        curveLift: 68,
    },
] as const;

/**
 * Simplified geographic continent polygons in [lon, lat] degrees
 * for rendering an editorial dotted world map without external dependencies.
 */
const CONTINENT_POLYGONS: readonly (readonly [number, number][])[] = [
    // North America
    [
        [-166, 65],
        [-152, 70],
        [-130, 70],
        [-95, 70],
        [-78, 63],
        [-60, 52],
        [-66, 44],
        [-76, 36],
        [-81, 25],
        [-88, 22],
        [-83, 10],
        [-78, 8],
        [-85, 11],
        [-96, 17],
        [-106, 21],
        [-114, 31],
        [-124, 41],
        [-130, 54],
        [-150, 60],
    ],
    // Greenland
    [
        [-52, 60],
        [-42, 62],
        [-22, 71],
        [-24, 75],
        [-52, 74],
        [-58, 67],
    ],
    // South America
    [
        [-80, 9],
        [-68, 11],
        [-52, 5],
        [-35, -6],
        [-39, -18],
        [-49, -28],
        [-58, -38],
        [-66, -53],
        [-73, -52],
        [-72, -35],
        [-71, -18],
        [-81, -5],
    ],
    // Europe (Mainland + Scandinavia)
    [
        [-9, 37],
        [-9, 43],
        [-1, 44],
        [-4, 48],
        [4, 52],
        [9, 55],
        [5, 61],
        [15, 69],
        [30, 70],
        [42, 67],
        [44, 54],
        [38, 46],
        [29, 41],
        [23, 37],
        [16, 40],
        [12, 44],
        [5, 43],
        [-5, 36],
    ],
    // UK & Ireland
    [
        [-9, 52],
        [-6, 55],
        [-2, 58],
        [1, 52],
        [-5, 50],
    ],
    // Africa
    [
        [-17, 15],
        [-13, 28],
        [-5, 35],
        [10, 37],
        [25, 32],
        [33, 31],
        [40, 18],
        [51, 11],
        [42, -2],
        [40, -16],
        [33, -27],
        [20, -35],
        [14, -23],
        [9, -4],
        [2, 6],
        [-10, 6],
    ],
    // Madagascar
    [
        [44, -25],
        [49, -13],
        [50, -18],
        [46, -25],
    ],
    // Middle East & Arabian Peninsula
    [
        [34, 36],
        [46, 38],
        [52, 29],
        [59, 22],
        [52, 16],
        [44, 13],
        [39, 20],
        [34, 29],
    ],
    // Asia (Russia, Central Asia, India, China, Korea, Mainland SE Asia)
    [
        [42, 67],
        [70, 72],
        [110, 73],
        [150, 70],
        [176, 66],
        [162, 55],
        [142, 53],
        [135, 44],
        [129, 35],
        [125, 38],
        [122, 31],
        [119, 24],
        [109, 20],
        [109, 12],
        [103, 9],
        [102, 2],
        [99, 7],
        [96, 17],
        [90, 22],
        [81, 13],
        [77, 8],
        [72, 21],
        [66, 25],
        [56, 26],
        [46, 38],
        [44, 54],
    ],
    // Japan
    [
        [130, 31],
        [136, 34],
        [141, 38],
        [145, 44],
        [141, 44],
        [137, 37],
        [131, 34],
    ],
    // Philippines
    [
        [120, 18],
        [124, 14],
        [126, 7],
        [122, 7],
        [119, 13],
    ],
    // Indonesia (Sumatra, Java, Kalimantan, Sulawesi, Papua)
    [
        [95, 5],
        [101, 1],
        [105, -6],
        [102, -6],
        [97, 0],
    ],
    [
        [105, -6],
        [115, -8],
        [114, -9],
        [106, -8],
    ],
    [
        [109, 2],
        [118, 5],
        [118, -3],
        [110, -3],
    ],
    [
        [119, 1],
        [125, 1],
        [123, -5],
        [119, -5],
    ],
    [
        [131, -2],
        [141, -3],
        [146, -9],
        [139, -8],
        [132, -5],
    ],
    // Australia
    [
        [114, -22],
        [123, -16],
        [136, -12],
        [143, -12],
        [153, -27],
        [149, -37],
        [139, -36],
        [129, -32],
        [115, -34],
        [113, -27],
    ],
    // New Zealand
    [
        [173, -35],
        [178, -38],
        [172, -44],
        [167, -46],
        [170, -41],
    ],
];

function isPointInPolygon(
    x: number,
    y: number,
    polygon: readonly [number, number][],
): boolean {
    let inside = false;

    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const [xi, yi] = polygon[i];
        const [xj, yj] = polygon[j];

        const intersects =
            yi > y !== yj > y &&
            x < ((xj - xi) * (y - yi)) / (yj - yi + Number.EPSILON) + xi;

        if (intersects) {
            inside = !inside;
        }
    }

    return inside;
}

function buildWorldDotsPaths(): { basePath: string; focusPath: string } {
    const projectedPolygons = CONTINENT_POLYGONS.map((poly) =>
        poly.map(([lon, lat]) => project(lon, lat)),
    );
    const focalPoints: [number, number][] = [
        project(ORIGIN_HUB.lon, ORIGIN_HUB.lat),
        ...DESTINATIONS.map((dest) => project(dest.lon, dest.lat)),
    ];

    const step = 11.5;
    const radius = 1.8;
    const focusRadius = 96;
    const baseSegments: string[] = [];
    const focusSegments: string[] = [];

    for (let y = 26; y <= VIEWBOX_HEIGHT - 22; y += step) {
        for (let x = 24; x <= VIEWBOX_WIDTH - 20; x += step) {
            const isLand = projectedPolygons.some((poly) =>
                isPointInPolygon(x, y, poly),
            );

            if (isLand) {
                const cx = Number(x.toFixed(1));
                const cy = Number(y.toFixed(1));
                const dotSegment = `M${cx - radius},${cy}a${radius},${radius} 0 1,0 ${radius * 2},0a${radius},${radius} 0 1,0 -${radius * 2},0`;
                const isNearHub = focalPoints.some(
                    ([fx, fy]) => Math.hypot(cx - fx, cy - fy) <= focusRadius,
                );

                if (isNearHub) {
                    focusSegments.push(dotSegment);
                } else {
                    baseSegments.push(dotSegment);
                }
            }
        }
    }

    return {
        basePath: baseSegments.join(''),
        focusPath: focusSegments.join(''),
    };
}

const { basePath: WORLD_DOTS_BASE_PATH, focusPath: WORLD_DOTS_FOCUS_PATH } =
    buildWorldDotsPaths();
const [ORIGIN_X, ORIGIN_Y] = project(ORIGIN_HUB.lon, ORIGIN_HUB.lat);
const ORIGIN_LEFT_PCT = (ORIGIN_X / VIEWBOX_WIDTH) * 100;
const ORIGIN_TOP_PCT = (ORIGIN_Y / VIEWBOX_HEIGHT) * 100;

function buildFlightArcPath(
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    lift: number,
): string {
    const midX = (startX + endX) / 2;
    const midY = Math.min(startY, endY) - lift;

    return `M ${startX} ${startY} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${endX} ${endY}`;
}

const DESTINATION_NODES = DESTINATIONS.map((dest) => {
    const [x, y] = project(dest.lon, dest.lat);

    return {
        ...dest,
        x,
        y,
        arcPath: buildFlightArcPath(ORIGIN_X, ORIGIN_Y, x, y, dest.curveLift),
    };
});

export function HeroWorldMap({ className }: HeroWorldMapProps) {
    const parallaxContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (
            typeof window === 'undefined' ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        let rafId: number | null = null;

        const updateParallax = () => {
            rafId = null;

            if (!parallaxContainerRef.current) {
                return;
            }

            const scrollY = Math.max(0, window.scrollY);
            const offset = Math.min(24, scrollY * 0.08);
            parallaxContainerRef.current.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        };

        const handleScroll = () => {
            if (rafId === null) {
                rafId = window.requestAnimationFrame(updateParallax);
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        updateParallax();

        return () => {
            window.removeEventListener('scroll', handleScroll);

            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
            }
        };
    }, []);

    return (
        <div
            ref={parallaxContainerRef}
            aria-hidden="true"
            className={cn(
                'pointer-events-none relative z-10 w-full will-change-transform select-none',
                className,
            )}
        >
            {/* Frameless World Map Container */}
            <div className="relative w-full">
                {/* Ambient Radial Glow behind Asia & Jakarta (CGK) Hub */}
                <div
                    className="pointer-events-none absolute -inset-6"
                    style={{
                        background: `radial-gradient(56% 58% at 72% 48%, rgba(56, 189, 248, 0.14) 0%, rgba(56, 189, 248, 0) 70%), radial-gradient(28% 34% at ${ORIGIN_LEFT_PCT.toFixed(1)}% ${ORIGIN_TOP_PCT.toFixed(1)}%, rgba(251, 191, 36, 0.08) 0%, rgba(251, 191, 36, 0) 72%)`,
                    }}
                />

                {/* Dotted World Map Canvas */}
                <div className="relative z-20 aspect-[2/1] w-full">
                    {/* Dotted World Map & Flight Arcs SVG */}
                    <svg
                        viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
                        fill="none"
                        className="h-full w-full overflow-visible"
                    >
                        {/* Subtle Equatorial & Meridian Hairlines */}
                        <g stroke="#7DD3FC" strokeOpacity="0.1" strokeWidth="1">
                            <line x1="20" y1="260" x2="980" y2="260" />
                            <line x1="20" y1="150" x2="980" y2="150" />
                            <line x1="20" y1="370" x2="980" y2="370" />
                        </g>

                        {/* Editorial Dotted Continents */}
                        <path
                            d={WORLD_DOTS_BASE_PATH}
                            fill="#7DD3FC"
                            fillOpacity="0.38"
                        />
                        <path
                            d={WORLD_DOTS_FOCUS_PATH}
                            fill="#38BDF8"
                            fillOpacity="0.62"
                        />

                        {/* Flight Arcs from Jakarta (CGK) */}
                        {DESTINATION_NODES.map((dest, index) => (
                            <g key={dest.code}>
                                {/* Base trajectory */}
                                <path
                                    d={dest.arcPath}
                                    stroke="#38BDF8"
                                    strokeOpacity={0.24}
                                    strokeWidth={1.2}
                                />

                                {/* Animated dashed flight path */}
                                <path
                                    d={dest.arcPath}
                                    stroke="#FBBF24"
                                    strokeOpacity={0.78}
                                    strokeWidth={1.6}
                                    strokeDasharray="5 7"
                                    className="animate-flight-dash"
                                    style={{
                                        animationDelay: `${-index * 3.2}s`,
                                    }}
                                />
                            </g>
                        ))}

                        {/* Origin Hub: Jakarta (CGK) */}
                        <g>
                            <circle
                                cx={ORIGIN_X}
                                cy={ORIGIN_Y}
                                r="11"
                                fill="#FBBF24"
                                fillOpacity="0.35"
                                className="animate-beacon-pulse"
                            />
                            <circle
                                cx={ORIGIN_X}
                                cy={ORIGIN_Y}
                                r="5"
                                fill="#FBBF24"
                                stroke="#FFFFFF"
                                strokeWidth="1.8"
                            />
                        </g>

                        {/* Destination Pin Dots inside SVG (crisp vector anchors) */}
                        {DESTINATION_NODES.map((dest) => (
                            <g key={`${dest.code}-dot`}>
                                <circle
                                    cx={dest.x}
                                    cy={dest.y}
                                    r={7.5}
                                    fill="#38BDF8"
                                    fillOpacity={0.22}
                                />
                                <circle
                                    cx={dest.x}
                                    cy={dest.y}
                                    r={3.8}
                                    fill="#FFFFFF"
                                    stroke="#38BDF8"
                                    strokeWidth={1.8}
                                />
                            </g>
                        ))}
                    </svg>
                </div>
            </div>
        </div>
    );
}

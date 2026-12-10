import { useEffect, useMemo, useRef } from 'react';
import { cn } from '@/lib/utils';
import {
    formatIdr,
    isPackageProduct,
    type ProductItem,
} from '@/types/storefront';

export interface HeroWorldMapProps {
    products: ProductItem[];
    highlightedDestination: string | null;
    onHoverDestination: (destination: string | null) => void;
    onSelectDestination: (destination: string) => void;
    className?: string;
}

interface MapDestination {
    readonly code: string;
    readonly city: string;
    readonly label: string;
    readonly query: string;
    readonly lon: number;
    readonly lat: number;
    readonly curveLift: number;
    readonly tooltipAlign: 'left' | 'right' | 'center';
    readonly codePositionClass: string;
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
        city: 'Tokyo',
        label: 'Jepang',
        query: 'Jepang',
        lon: 139.69,
        lat: 35.68,
        curveLift: 58,
        tooltipAlign: 'right',
        codePositionClass: 'left-full top-1/2 ml-0.5 -translate-y-1/2',
    },
    {
        code: 'ICN',
        city: 'Seoul',
        label: 'Korea Selatan',
        query: 'Korea Selatan',
        lon: 126.98,
        lat: 37.57,
        curveLift: 50,
        tooltipAlign: 'right',
        codePositionClass: '-top-4 left-1/2 -translate-x-1/2',
    },
    {
        code: 'SIN',
        city: 'Singapura',
        label: 'Asia Tenggara',
        query: 'Asia Tenggara',
        lon: 103.82,
        lat: 1.35,
        curveLift: 24,
        tooltipAlign: 'left',
        codePositionClass: 'right-full top-1/2 mr-0.5 -translate-y-1/2',
    },
    {
        code: 'CDG',
        city: 'Paris',
        label: 'Eropa',
        query: 'Eropa',
        lon: 2.35,
        lat: 48.86,
        curveLift: 112,
        tooltipAlign: 'center',
        codePositionClass: '-top-4 left-1/2 -translate-x-1/2',
    },
    {
        code: 'JED',
        city: 'Makkah',
        label: 'Arab Saudi',
        query: 'Arab Saudi',
        lon: 39.83,
        lat: 21.42,
        curveLift: 68,
        tooltipAlign: 'center',
        codePositionClass: '-top-4 left-1/2 -translate-x-1/2',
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

function buildWorldDotsPath(): string {
    const projectedPolygons = CONTINENT_POLYGONS.map((poly) =>
        poly.map(([lon, lat]) => project(lon, lat)),
    );

    const step = 11.5;
    const radius = 1.65;
    const segments: string[] = [];

    for (let y = 26; y <= VIEWBOX_HEIGHT - 22; y += step) {
        for (let x = 24; x <= VIEWBOX_WIDTH - 20; x += step) {
            const isLand = projectedPolygons.some((poly) =>
                isPointInPolygon(x, y, poly),
            );

            if (isLand) {
                const cx = Number(x.toFixed(1));
                const cy = Number(y.toFixed(1));
                segments.push(
                    `M${cx - radius},${cy}a${radius},${radius} 0 1,0 ${radius * 2},0a${radius},${radius} 0 1,0 -${radius * 2},0`,
                );
            }
        }
    }

    return segments.join('');
}

const WORLD_DOTS_PATH = buildWorldDotsPath();
const [ORIGIN_X, ORIGIN_Y] = project(ORIGIN_HUB.lon, ORIGIN_HUB.lat);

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

export function HeroWorldMap({
    products,
    highlightedDestination,
    onHoverDestination,
    onSelectDestination,
    className,
}: HeroWorldMapProps) {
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

    const destinationNodes = useMemo(() => {
        return DESTINATIONS.map((dest) => {
            const [x, y] = project(dest.lon, dest.lat);
            const queryLower = dest.query.toLowerCase();

            const matchingProducts = products.filter((product) => {
                const searchable = [
                    product.name,
                    product.country,
                    product.quota_label,
                    product.specs?.coverage_summary ?? '',
                    product.specs?.network ?? '',
                ]
                    .join(' ')
                    .toLowerCase();

                return searchable.includes(queryLower);
            });

            const cheapestProduct =
                matchingProducts.length > 0
                    ? matchingProducts.reduce((min, curr) =>
                          curr.price_per_day_idr < min.price_per_day_idr
                              ? curr
                              : min,
                      )
                    : null;

            return {
                ...dest,
                x,
                y,
                leftPct: (x / VIEWBOX_WIDTH) * 100,
                topPct: (y / VIEWBOX_HEIGHT) * 100,
                arcPath: buildFlightArcPath(
                    ORIGIN_X,
                    ORIGIN_Y,
                    x,
                    y,
                    dest.curveLift,
                ),
                minPriceFormatted: cheapestProduct
                    ? formatIdr(cheapestProduct.price_per_day_idr)
                    : null,
                minPriceUnit: cheapestProduct
                    ? isPackageProduct(cheapestProduct)
                        ? '/paket'
                        : '/hari'
                    : '/hari',
            };
        });
    }, [products]);

    const originLeftPct = (ORIGIN_X / VIEWBOX_WIDTH) * 100;
    const originTopPct = (ORIGIN_Y / VIEWBOX_HEIGHT) * 100;

    return (
        <div
            ref={parallaxContainerRef}
            className={cn(
                'relative will-change-transform select-none',
                className,
            )}
        >
            <div className="relative aspect-[2/1] w-full">
                {/* Dotted World Map & Flight Arcs SVG */}
                <svg
                    viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
                    fill="none"
                    aria-hidden="true"
                    className="h-full w-full overflow-visible"
                >
                    {/* Subtle Equatorial & Meridian Hairlines */}
                    <g stroke="#BAE6FD" strokeOpacity="0.08" strokeWidth="1">
                        <line x1="20" y1="260" x2="980" y2="260" />
                        <line x1="20" y1="150" x2="980" y2="150" />
                        <line x1="20" y1="370" x2="980" y2="370" />
                    </g>

                    {/* Editorial Dotted Continents */}
                    <path
                        d={WORLD_DOTS_PATH}
                        fill="#BAE6FD"
                        fillOpacity="0.24"
                    />

                    {/* Flight Arcs from Jakarta (CGK) */}
                    {destinationNodes.map((dest, index) => {
                        const isHighlighted =
                            highlightedDestination === dest.query;
                        const hasOtherHighlight =
                            highlightedDestination !== null && !isHighlighted;

                        return (
                            <g key={dest.code}>
                                {/* Base faint trajectory */}
                                <path
                                    d={dest.arcPath}
                                    stroke={
                                        isHighlighted ? '#FBBF24' : '#BAE6FD'
                                    }
                                    strokeOpacity={
                                        isHighlighted
                                            ? 0.5
                                            : hasOtherHighlight
                                              ? 0.1
                                              : 0.2
                                    }
                                    strokeWidth={isHighlighted ? 2 : 1.1}
                                    className="transition-all duration-300"
                                />

                                {/* Animated dashed flight path */}
                                <path
                                    d={dest.arcPath}
                                    stroke={
                                        isHighlighted ? '#FDE047' : '#7DD3FC'
                                    }
                                    strokeOpacity={
                                        isHighlighted
                                            ? 1
                                            : hasOtherHighlight
                                              ? 0.2
                                              : 0.55
                                    }
                                    strokeWidth={isHighlighted ? 2.4 : 1.4}
                                    strokeDasharray="5 7"
                                    className="animate-flight-dash transition-all duration-300"
                                    style={{
                                        animationDelay: `${-index * 3.2}s`,
                                    }}
                                />
                            </g>
                        );
                    })}

                    {/* Origin Hub: Jakarta (CGK) */}
                    <g>
                        <circle
                            cx={ORIGIN_X}
                            cy={ORIGIN_Y}
                            r="11"
                            fill="#FBBF24"
                            fillOpacity="0.3"
                            className="animate-beacon-pulse"
                        />
                        <circle
                            cx={ORIGIN_X}
                            cy={ORIGIN_Y}
                            r="5"
                            fill="#FBBF24"
                            stroke="#FFFFFF"
                            strokeWidth="1.6"
                        />
                    </g>

                    {/* Destination Pin Dots inside SVG (crisp vector anchors) */}
                    {destinationNodes.map((dest) => {
                        const isHighlighted =
                            highlightedDestination === dest.query;

                        return (
                            <g key={`${dest.code}-dot`}>
                                <circle
                                    cx={dest.x}
                                    cy={dest.y}
                                    r={isHighlighted ? 12 : 7}
                                    fill={isHighlighted ? '#FBBF24' : '#38BDF8'}
                                    fillOpacity={isHighlighted ? 0.35 : 0.16}
                                    className="transition-all duration-200"
                                />
                                <circle
                                    cx={dest.x}
                                    cy={dest.y}
                                    r={isHighlighted ? 5.2 : 3.6}
                                    fill={isHighlighted ? '#FFFFFF' : '#7DD3FC'}
                                    stroke={
                                        isHighlighted ? '#FBBF24' : '#38BDF8'
                                    }
                                    strokeWidth={isHighlighted ? 2.2 : 1.2}
                                    className="transition-all duration-200"
                                />
                            </g>
                        );
                    })}
                </svg>

                {/* Jakarta (CGK) Origin Label (Desktop) */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute hidden -translate-x-1/2 translate-y-2.5 lg:block"
                    style={{
                        left: `${originLeftPct}%`,
                        top: `${originTopPct}%`,
                    }}
                >
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/50 bg-[#0C1E35]/90 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-amber-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                        CGK
                    </span>
                </div>

                {/* Interactive Destination Pins & Floating Tooltips (Desktop) */}
                {destinationNodes.map((dest) => {
                    const isHighlighted = highlightedDestination === dest.query;

                    const tooltipPositionClass =
                        dest.tooltipAlign === 'right'
                            ? 'right-0 translate-x-2'
                            : dest.tooltipAlign === 'left'
                              ? 'left-0 -translate-x-2'
                              : 'left-1/2 -translate-x-1/2';

                    return (
                        <div
                            key={`${dest.code}-interactive`}
                            className="absolute hidden -translate-x-1/2 -translate-y-1/2 lg:block"
                            style={{
                                left: `${dest.leftPct}%`,
                                top: `${dest.topPct}%`,
                                zIndex: isHighlighted ? 30 : 10,
                            }}
                        >
                            <button
                                type="button"
                                onMouseEnter={() =>
                                    onHoverDestination(dest.query)
                                }
                                onMouseLeave={() => onHoverDestination(null)}
                                onFocus={() => onHoverDestination(dest.query)}
                                onBlur={() => onHoverDestination(null)}
                                onClick={() => onSelectDestination(dest.query)}
                                aria-label={`Filter paket ${dest.label} (${dest.city})`}
                                className={cn(
                                    'group relative flex h-7 w-7 items-center justify-center rounded-full transition-transform duration-200 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-1 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none',
                                    isHighlighted
                                        ? 'scale-110'
                                        : 'hover:scale-110',
                                )}
                            >
                                <span className="sr-only">
                                    {dest.city} ({dest.code})
                                </span>

                                {/* Compact IATA Tag */}
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        'pointer-events-none absolute font-mono text-[10px] font-medium tracking-wider whitespace-nowrap transition-colors duration-200',
                                        dest.codePositionClass,
                                        isHighlighted
                                            ? 'text-amber-300'
                                            : 'text-sky-200/60 group-hover:text-amber-300',
                                    )}
                                >
                                    {dest.code}
                                </span>
                            </button>

                            {/* Floating Tooltip on Hover / Synced Chip Hover */}
                            <div
                                role="tooltip"
                                className={cn(
                                    'pointer-events-none absolute bottom-full mb-3 rounded-lg border border-amber-400/45 bg-[#0C1E35]/95 px-2.5 py-1.5 text-left whitespace-nowrap shadow-md transition-all duration-200',
                                    tooltipPositionClass,
                                    isHighlighted
                                        ? 'translate-y-0 opacity-100'
                                        : 'translate-y-1 opacity-0',
                                )}
                            >
                                <div className="flex items-center gap-1.5 text-xs font-medium text-white">
                                    <span className="font-mono text-[10px] font-semibold text-amber-300">
                                        {dest.code}
                                    </span>
                                    <span>{dest.label}</span>
                                    {dest.minPriceFormatted && (
                                        <>
                                            <span className="text-amber-300/60">
                                                &bull;
                                            </span>
                                            <span className="font-semibold text-amber-300 tabular-nums">
                                                Mulai {dest.minPriceFormatted}
                                                {dest.minPriceUnit}
                                            </span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

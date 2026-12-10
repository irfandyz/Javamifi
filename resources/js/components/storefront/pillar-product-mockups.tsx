import { cn } from '@/lib/utils';

interface MockupProps {
    className?: string;
}

const ESIM_QR_MODULES: readonly [number, number][] = [
    [4, 0],
    [5, 0],
    [4, 1],
    [4, 2],
    [5, 2],
    [0, 4],
    [1, 4],
    [3, 4],
    [5, 4],
    [7, 4],
    [8, 4],
    [1, 5],
    [2, 5],
    [6, 5],
    [8, 5],
    [4, 6],
    [5, 6],
    [7, 6],
    [4, 7],
    [6, 7],
    [8, 7],
    [4, 8],
    [5, 8],
    [7, 8],
    [8, 8],
];

/**
 * Vector mockup for JavaMifi Pocket WiFi Cloud SIM modem.
 * Tilted slightly counter-clockwise (-rotate-3) for card top-right pop-out.
 */
export function PocketWifiMockup({ className }: MockupProps) {
    return (
        <svg
            viewBox="0 0 120 144"
            fill="none"
            aria-hidden="true"
            className={cn(
                'h-auto w-[104px] -rotate-3 drop-shadow-xl sm:w-[116px]',
                className,
            )}
        >
            <defs>
                <linearGradient
                    id="pocket-wifi-body"
                    x1="14"
                    y1="8"
                    x2="106"
                    y2="136"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop offset="0%" stopColor="#38BDF8" />
                    <stop offset="48%" stopColor="#0EA5E9" />
                    <stop offset="100%" stopColor="#0284C7" />
                </linearGradient>
                <linearGradient
                    id="pocket-wifi-sheen"
                    x1="20"
                    y1="10"
                    x2="82"
                    y2="68"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>
            </defs>

            {/* Side hardware power notch */}
            <rect x="105" y="38" width="4" height="16" rx="2" fill="#0369A1" />

            {/* Main rounded modem chassis */}
            <rect
                x="14"
                y="6"
                width="92"
                height="132"
                rx="22"
                fill="url(#pocket-wifi-body)"
            />

            {/* Subtle top glass sheen */}
            <rect
                x="16"
                y="8"
                width="88"
                height="60"
                rx="20"
                fill="url(#pocket-wifi-sheen)"
            />

            {/* Outer chamfer highlight */}
            <rect
                x="15"
                y="7"
                width="90"
                height="130"
                rx="21"
                stroke="#BAE6FD"
                strokeOpacity="0.55"
                strokeWidth="1.5"
            />

            {/* Dark OLED status screen */}
            <rect
                x="23"
                y="18"
                width="74"
                height="78"
                rx="13"
                fill="#0C1E35"
                stroke="#7DD3FC"
                strokeOpacity="0.3"
                strokeWidth="1.2"
            />

            {/* Signal bars inside screen (top-left) */}
            <rect x="31" y="32" width="3" height="5" rx="1" fill="#38BDF8" />
            <rect x="36" y="30" width="3" height="7" rx="1" fill="#38BDF8" />
            <rect
                x="41"
                y="27.5"
                width="3"
                height="9.5"
                rx="1"
                fill="#7DD3FC"
            />
            <rect x="46" y="25" width="3" height="12" rx="1" fill="#FFE600" />

            {/* 5G + battery status (top-right) */}
            <text
                x="63"
                y="34"
                fill="#7DD3FC"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fontSize="7"
                fontWeight="700"
            >
                5G
            </text>
            <rect
                x="76"
                y="27"
                width="13"
                height="7.5"
                rx="2"
                stroke="#94A3B8"
                strokeWidth="1"
            />
            <rect
                x="78"
                y="29"
                width="8.5"
                height="3.5"
                rx="0.8"
                fill="#34D399"
            />
            <rect
                x="89.5"
                y="29.5"
                width="1.5"
                height="2.5"
                rx="0.5"
                fill="#94A3B8"
            />

            {/* Divider line */}
            <line
                x1="31"
                y1="43"
                x2="89"
                y2="43"
                stroke="#1E3A5F"
                strokeWidth="1"
            />

            {/* Brand label */}
            <text
                x="60"
                y="59"
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily="Sora, DM Sans, system-ui, sans-serif"
                fontSize="10.5"
                fontWeight="800"
                letterSpacing="1.1"
            >
                JAVAMIFI
            </text>

            {/* Unlimited indicator pill */}
            <rect
                x="33"
                y="67"
                width="54"
                height="16"
                rx="8"
                fill="#0EA5E9"
                fillOpacity="0.2"
                stroke="#38BDF8"
                strokeOpacity="0.45"
                strokeWidth="0.9"
            />
            <circle cx="42" cy="75" r="2.2" fill="#34D399" />
            <text
                x="63.5"
                y="77.8"
                textAnchor="middle"
                fill="#E0F2FE"
                fontFamily="DM Sans, system-ui, sans-serif"
                fontSize="7.5"
                fontWeight="700"
            >
                Unlimited
            </text>

            {/* Bottom thin circular white button */}
            <circle
                cx="60"
                cy="117"
                r="10.5"
                fill="#FFFFFF"
                fillOpacity="0.14"
                stroke="#FFFFFF"
                strokeOpacity="0.85"
                strokeWidth="1.6"
            />
            <circle
                cx="60"
                cy="117"
                r="3.2"
                stroke="#FFFFFF"
                strokeOpacity="0.9"
                strokeWidth="1.3"
            />
        </svg>
    );
}

/**
 * Vector mockup for Java eSIM smartphone installation screen.
 * Tilted slightly clockwise (rotate-3) for card top-right pop-out.
 */
export function JavaEsimPhoneMockup({ className }: MockupProps) {
    return (
        <svg
            viewBox="0 0 116 146"
            fill="none"
            aria-hidden="true"
            className={cn(
                'h-auto w-[100px] rotate-3 drop-shadow-xl sm:w-[112px]',
                className,
            )}
        >
            <defs>
                <linearGradient
                    id="esim-phone-screen"
                    x1="20"
                    y1="14"
                    x2="96"
                    y2="132"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop offset="0%" stopColor="#0EA5E9" />
                    <stop offset="100%" stopColor="#0284C7" />
                </linearGradient>
            </defs>

            {/* Side buttons */}
            <rect x="97" y="34" width="3" height="16" rx="1.5" fill="#1E293B" />
            <rect x="16" y="30" width="3" height="11" rx="1.5" fill="#1E293B" />
            <rect x="16" y="45" width="3" height="11" rx="1.5" fill="#1E293B" />

            {/* Slim dark smartphone bezel */}
            <rect
                x="18"
                y="6"
                width="80"
                height="134"
                rx="17"
                fill="#0C1E35"
                stroke="#334155"
                strokeWidth="1.5"
            />

            {/* Bright blue display */}
            <rect
                x="23"
                y="11"
                width="70"
                height="124"
                rx="12.5"
                fill="url(#esim-phone-screen)"
            />

            {/* Top dynamic notch */}
            <rect
                x="46"
                y="14.5"
                width="24"
                height="4.5"
                rx="2.25"
                fill="#0C1E35"
            />

            {/* Header: Java eSIM */}
            <text
                x="58"
                y="31"
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily="Sora, DM Sans, system-ui, sans-serif"
                fontSize="8.8"
                fontWeight="800"
                letterSpacing="0.2"
            >
                Java eSIM
            </text>

            {/* Yellow 5G READY badge */}
            <rect
                x="35.5"
                y="35.5"
                width="45"
                height="12"
                rx="6"
                fill="#FFE600"
            />
            <text
                x="58"
                y="43.8"
                textAnchor="middle"
                fill="#0C1E35"
                fontFamily="DM Sans, system-ui, sans-serif"
                fontSize="6.4"
                fontWeight="800"
                letterSpacing="0.4"
            >
                5G READY
            </text>

            {/* Crisp white QR Code container */}
            <rect x="32" y="53" width="52" height="52" rx="8" fill="#FFFFFF" />

            {/* QR Finder patterns */}
            <g transform="translate(37.5 58.5)">
                {/* Top-left finder */}
                <rect
                    x="0"
                    y="0"
                    width="12"
                    height="12"
                    rx="1.8"
                    stroke="#0C1E35"
                    strokeWidth="2.2"
                />
                <rect
                    x="3.5"
                    y="3.5"
                    width="5"
                    height="5"
                    rx="0.8"
                    fill="#0C1E35"
                />

                {/* Top-right finder */}
                <rect
                    x="29"
                    y="0"
                    width="12"
                    height="12"
                    rx="1.8"
                    stroke="#0C1E35"
                    strokeWidth="2.2"
                />
                <rect
                    x="32.5"
                    y="3.5"
                    width="5"
                    height="5"
                    rx="0.8"
                    fill="#0C1E35"
                />

                {/* Bottom-left finder */}
                <rect
                    x="0"
                    y="29"
                    width="12"
                    height="12"
                    rx="1.8"
                    stroke="#0C1E35"
                    strokeWidth="2.2"
                />
                <rect
                    x="3.5"
                    y="32.5"
                    width="5"
                    height="5"
                    rx="0.8"
                    fill="#0C1E35"
                />

                {/* Geometric QR data modules */}
                {ESIM_QR_MODULES.map(([col, row]) => (
                    <rect
                        key={`${col}-${row}`}
                        x={col * 4.5 + 0.4}
                        y={row * 4.5 + 0.4}
                        width="3.2"
                        height="3.2"
                        rx="0.6"
                        fill="#0C1E35"
                    />
                ))}

                {/* Center brand accent */}
                <rect
                    x="17"
                    y="17"
                    width="7"
                    height="7"
                    rx="1.8"
                    fill="#009FE3"
                />
                <circle cx="20.5" cy="20.5" r="1.8" fill="#FFE600" />
            </g>

            {/* Tap to Install pill */}
            <rect
                x="31"
                y="111.5"
                width="54"
                height="13.5"
                rx="6.75"
                fill="#0C1E35"
            />
            <text
                x="58"
                y="120.5"
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily="DM Sans, system-ui, sans-serif"
                fontSize="6.6"
                fontWeight="700"
            >
                Tap to Install
            </text>

            {/* Bottom home gesture indicator */}
            <rect
                x="47"
                y="129.5"
                width="22"
                height="2.2"
                rx="1.1"
                fill="#E0F2FE"
                fillOpacity="0.85"
            />
        </svg>
    );
}

/**
 * Vector mockup for JavaSIM physical prepaid SIM pack layered with gold-chip Nano SIM.
 * Tilted slightly counter-clockwise (-rotate-3) for card top-right pop-out.
 */
export function JavaSimCardMockup({ className }: MockupProps) {
    return (
        <svg
            viewBox="0 0 132 136"
            fill="none"
            aria-hidden="true"
            className={cn(
                'h-auto w-[112px] -rotate-3 drop-shadow-xl sm:w-[124px]',
                className,
            )}
        >
            <defs>
                <linearGradient
                    id="javasim-pack-bg"
                    x1="10"
                    y1="8"
                    x2="104"
                    y2="112"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop offset="0%" stopColor="#0C1E35" />
                    <stop offset="55%" stopColor="#0369A1" />
                    <stop offset="100%" stopColor="#009FE3" />
                </linearGradient>
                <linearGradient
                    id="javasim-gold-chip"
                    x1="74"
                    y1="72"
                    x2="108"
                    y2="108"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop offset="0%" stopColor="#FDE68A" />
                    <stop offset="50%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#D97706" />
                </linearGradient>
            </defs>

            {/* Back JavaSIM Pack Card */}
            <g>
                <rect
                    x="10"
                    y="10"
                    width="90"
                    height="108"
                    rx="13"
                    fill="url(#javasim-pack-bg)"
                    stroke="#BAE6FD"
                    strokeOpacity="0.45"
                    strokeWidth="1.4"
                />

                {/* Yellow signature top accent strip */}
                <path
                    d="M23 10.7H87C93.8 10.7 99.3 16.2 99.3 23V27H10.7V23C10.7 16.2 16.2 10.7 23 10.7Z"
                    fill="#FFE600"
                />
                <text
                    x="20"
                    y="21.5"
                    fill="#0C1E35"
                    fontFamily="Sora, DM Sans, system-ui, sans-serif"
                    fontSize="8.5"
                    fontWeight="800"
                    letterSpacing="0.3"
                >
                    JavaSIM
                </text>

                {/* Signal arcs icon (top-right inside card) */}
                <g stroke="#0C1E35" strokeWidth="1.4" strokeLinecap="round">
                    <path d="M84 21.5A3 3 0 0 1 88.5 21.5" />
                    <path d="M81.5 18.8A6.5 6.5 0 0 1 91 18.8" />
                    <circle
                        cx="86.25"
                        cy="23.3"
                        r="0.9"
                        fill="#0C1E35"
                        stroke="none"
                    />
                </g>

                {/* Subtle signal waves behind skyline */}
                <path
                    d="M22 44A18 18 0 0 1 44 37"
                    stroke="#7DD3FC"
                    strokeOpacity="0.4"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                />
                <path
                    d="M24 50A12 12 0 0 1 39 45"
                    stroke="#FFE600"
                    strokeOpacity="0.7"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                />

                {/* Crisp white city skyline silhouette */}
                <path
                    d="M15 92V76H22V67H27V73H31V57L34.5 51L38 57V72H43V62H51V74H55V60H62V69H67V54H72V74H79V66H85V78H95V92H15Z"
                    fill="#FFFFFF"
                    fillOpacity="0.92"
                />
                {/* Tiny skyline windows */}
                <rect x="45.5" y="66" width="2" height="2.5" fill="#0284C7" />
                <rect x="45.5" y="71" width="2" height="2.5" fill="#0284C7" />
                <rect x="57.5" y="64" width="2" height="2.5" fill="#0284C7" />
                <rect x="68.5" y="59" width="2" height="2.5" fill="#0284C7" />

                {/* Bottom yellow travel strip */}
                <rect
                    x="15"
                    y="92"
                    width="80"
                    height="3.2"
                    rx="1.6"
                    fill="#FFE600"
                />
                <text
                    x="19"
                    y="107"
                    fill="#E0F2FE"
                    fontFamily="DM Sans, system-ui, sans-serif"
                    fontSize="6.5"
                    fontWeight="700"
                    letterSpacing="0.5"
                >
                    PREPAID 5G
                </text>
            </g>

            {/* Layered Front White/Yellow Nano-SIM Card with Gold Chip */}
            <g transform="translate(62 56) rotate(8)">
                {/* Cut-corner Nano SIM outer body */}
                <path
                    d="M10 0H48C51.3 0 54 2.7 54 6V60C54 63.3 51.3 66 48 66H6C2.7 66 0 63.3 0 60V12L10 0Z"
                    fill="#FFFFFF"
                    stroke="#FFE600"
                    strokeWidth="2.4"
                />

                {/* Top SIM notch accent */}
                <path
                    d="M12.5 5H46.5C47.9 5 49 6.1 49 7.5V12.5H7.5V10.5L12.5 5Z"
                    fill="#FFE600"
                />
                <text
                    x="28"
                    y="10.8"
                    textAnchor="middle"
                    fill="#0C1E35"
                    fontFamily="Sora, DM Sans, system-ui, sans-serif"
                    fontSize="5.4"
                    fontWeight="800"
                >
                    NANO SIM
                </text>

                {/* Gold SIM contact chip */}
                <rect
                    x="10"
                    y="19"
                    width="34"
                    height="38"
                    rx="6"
                    fill="url(#javasim-gold-chip)"
                    stroke="#B45309"
                    strokeWidth="1.2"
                />

                {/* Metallic chip contact lines */}
                <line
                    x1="21.5"
                    y1="19.5"
                    x2="21.5"
                    y2="56.5"
                    stroke="#B45309"
                    strokeWidth="1.1"
                />
                <line
                    x1="32.5"
                    y1="19.5"
                    x2="32.5"
                    y2="56.5"
                    stroke="#B45309"
                    strokeWidth="1.1"
                />
                <line
                    x1="10.5"
                    y1="31.5"
                    x2="21.5"
                    y2="31.5"
                    stroke="#B45309"
                    strokeWidth="1.1"
                />
                <line
                    x1="10.5"
                    y1="44"
                    x2="21.5"
                    y2="44"
                    stroke="#B45309"
                    strokeWidth="1.1"
                />
                <line
                    x1="32.5"
                    y1="31.5"
                    x2="43.5"
                    y2="31.5"
                    stroke="#B45309"
                    strokeWidth="1.1"
                />
                <line
                    x1="32.5"
                    y1="44"
                    x2="43.5"
                    y2="44"
                    stroke="#B45309"
                    strokeWidth="1.1"
                />
                <rect
                    x="23.5"
                    y="32"
                    width="7"
                    height="12"
                    rx="1.5"
                    fill="#FEF3C7"
                    fillOpacity="0.6"
                />
            </g>
        </svg>
    );
}

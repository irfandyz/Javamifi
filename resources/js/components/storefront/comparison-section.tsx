import {
    CheckCircle2,
    Cpu,
    ShieldCheck,
    Signal,
    Smartphone,
    Truck,
    Users,
    Wifi,
    Zap,
} from 'lucide-react';
import { Reveal } from '@/components/storefront/reveal';

const COMPARISON_ROWS = [
    {
        aspect: 'Skema Harga & Kelas',
        icon: Zap,
        wifi: 'Sewa harian (min. 3 hari) • Kelas 4G Savvy, 4G Plus & Ultra 5G (Regional/Global)',
        esim: 'Beli putus per paket (5–30 hari) • Kelas GO, MAX & ULTRA',
        javasim:
            'Beli putus per paket (7–30 hari) • Domestik, Jepang & Asia–Australia',
    },
    {
        aspect: 'Target Pengguna',
        icon: Users,
        wifi: 'Keluarga, rombongan wisata, & perjalanan bisnis multi-perangkat',
        esim: 'Solo traveler & pengguna smartphone modern pendukung eSIM',
        javasim: 'Pelancong dengan ponsel non-eSIM tanpa butuh modem tambahan',
    },
    {
        aspect: 'Cara Pakai / Aktivasi',
        icon: Smartphone,
        wifi: 'Nyalakan perangkat di negara tujuan, otomatis pilih operator terbaik',
        esim: 'Pindai kode QR (LPA) dari email & aktifkan Data Roaming',
        javasim: 'Pasang kartu SIM fisik di slot ponsel saat tiba di tujuan',
    },
    {
        aspect: 'Jumlah Perangkat',
        icon: Signal,
        wifi: 'Berbagi hingga 5 perangkat (4G) atau 16 perangkat (Ultra 5G)',
        esim: '1 smartphone pendukung eSIM (terpasang digital di perangkat)',
        javasim:
            '1 smartphone ber-slot SIM fisik (dapat tethering sesuai ponsel)',
    },
    {
        aspect: 'Logistik / Pengembalian',
        icon: Truck,
        wifi: 'Airport Pickup 24 Jam / Kurir H-1; dikembalikan via booth, kurir, atau gerai mitra',
        esim: 'Instan via email tanpa pengiriman maupun pengembalian fisik',
        javasim: 'Dikirim H-1 / Pickup Bandara; beli putus tanpa return',
    },
    {
        aspect: 'Ketentuan Deposit',
        icon: ShieldCheck,
        wifi: 'Deposit Refundable Rp 500.000 (dikembalikan pasca-return unit)',
        esim: 'Tidak ada',
        javasim: 'Tidak ada',
    },
] as const;

export function ComparisonSection() {
    return (
        <section
            id="perbandingan"
            className="scroll-mt-20 overflow-hidden bg-white py-12 sm:py-16 lg:py-20"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="relative">
                    {/* Subtle Offset Golden Amber Depth Layer */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 translate-x-2 translate-y-2 rounded-tl-[2.5rem] rounded-tr-2xl rounded-br-[2.5rem] rounded-bl-2xl bg-amber-400/90 sm:translate-x-3 sm:translate-y-3 sm:rounded-tl-[4rem] sm:rounded-br-[4rem]"
                    />

                    {/* Main Asymmetrical Solid Deep Maritime Navy Block */}
                    <div className="relative overflow-hidden rounded-tl-[2.5rem] rounded-tr-2xl rounded-br-[2.5rem] rounded-bl-2xl bg-[#0C1E35] px-5 py-10 text-white shadow-xl shadow-slate-900/15 sm:rounded-tl-[4rem] sm:rounded-br-[4rem] sm:px-10 sm:py-12 lg:px-12 lg:py-14">
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 right-10 left-14 h-1 rounded-b-full bg-amber-400 sm:left-20"
                        />

                        <Reveal>
                            <div className="max-w-2xl">
                                <div className="inline-flex items-center gap-3">
                                    <span
                                        aria-hidden="true"
                                        className="h-px w-8 bg-amber-400"
                                    />
                                    <p className="text-xs font-semibold tracking-wider text-amber-300 uppercase">
                                        Perbandingan 3 Solusi
                                    </p>
                                </div>
                                <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                                    Pocket WiFi, Java eSIM, atau JavaSIM?
                                </h2>
                                <p className="mt-2 text-base leading-relaxed text-sky-100/85">
                                    Bandingkan karakteristik ketiga layanan
                                    konektivitas JavaMifi dalam sekejap agar
                                    sesuai dengan gaya perjalanan Anda.
                                </p>
                            </div>
                        </Reveal>

                        {/* Desktop & Tablet 3-Product Table */}
                        <Reveal delayMs={80} className="mt-10 hidden lg:block">
                            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-lg">
                                <table className="w-full border-collapse text-left">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50/70">
                                            <th
                                                scope="col"
                                                className="w-[22%] px-5 py-4 text-xs font-semibold tracking-wider text-slate-500 uppercase"
                                            >
                                                Aspek
                                            </th>
                                            <th
                                                scope="col"
                                                className="w-[26%] border-l border-slate-200 px-5 py-4"
                                            >
                                                <div className="flex items-center gap-2.5">
                                                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white">
                                                        <Wifi
                                                            className="h-4 w-4"
                                                            aria-hidden="true"
                                                        />
                                                    </span>
                                                    <div>
                                                        <p className="text-sm font-semibold text-slate-900">
                                                            Pocket WiFi
                                                        </p>
                                                        <p className="text-xs font-medium text-slate-500">
                                                            4G &amp; Ultra 5G
                                                        </p>
                                                    </div>
                                                </div>
                                            </th>
                                            <th
                                                scope="col"
                                                className="w-[26%] border-l border-slate-200 bg-sky-50/70 px-5 py-4"
                                            >
                                                <div className="flex items-center gap-2.5">
                                                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-700 text-white">
                                                        <Smartphone
                                                            className="h-4 w-4"
                                                            aria-hidden="true"
                                                        />
                                                    </span>
                                                    <div>
                                                        <p className="text-sm font-semibold text-slate-900">
                                                            Java eSIM
                                                        </p>
                                                        <p className="text-xs font-medium text-sky-700">
                                                            Terlaris • Solo
                                                            Traveler
                                                        </p>
                                                    </div>
                                                </div>
                                            </th>
                                            <th
                                                scope="col"
                                                className="w-[26%] border-l border-slate-200 px-5 py-4"
                                            >
                                                <div className="flex items-center gap-2.5">
                                                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
                                                        <Cpu
                                                            className="h-4 w-4"
                                                            aria-hidden="true"
                                                        />
                                                    </span>
                                                    <div>
                                                        <p className="text-sm font-semibold text-slate-900">
                                                            JavaSIM
                                                        </p>
                                                        <p className="text-xs font-medium text-amber-700">
                                                            Prabayar Fisik •
                                                            Non-eSIM
                                                        </p>
                                                    </div>
                                                </div>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200 text-sm">
                                        {COMPARISON_ROWS.map((row) => {
                                            const Icon = row.icon;

                                            return (
                                                <tr key={row.aspect}>
                                                    <th
                                                        scope="row"
                                                        className="px-5 py-4 font-medium text-slate-900"
                                                    >
                                                        <div className="flex items-center gap-2.5">
                                                            <Icon
                                                                className="h-4 w-4 shrink-0 text-sky-600"
                                                                aria-hidden="true"
                                                            />
                                                            <span>
                                                                {row.aspect}
                                                            </span>
                                                        </div>
                                                    </th>
                                                    <td className="border-l border-slate-200 px-5 py-4 leading-relaxed text-slate-700 tabular-nums">
                                                        {row.wifi}
                                                    </td>
                                                    <td className="border-l border-slate-200 bg-sky-50/30 px-5 py-4 leading-relaxed text-slate-700 tabular-nums">
                                                        {row.esim}
                                                    </td>
                                                    <td className="border-l border-slate-200 px-5 py-4 leading-relaxed text-slate-600 tabular-nums">
                                                        {row.javasim}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </Reveal>

                        {/* Mobile & Tablet Stacked Cards */}
                        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3 lg:hidden">
                            <Reveal delayMs={60}>
                                <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-lg">
                                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                                            <Wifi
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <div>
                                            <h3 className="text-base font-semibold text-slate-900">
                                                Pocket WiFi
                                            </h3>
                                            <p className="text-xs font-medium text-slate-500">
                                                4G &amp; Ultra 5G
                                            </p>
                                        </div>
                                    </div>
                                    <dl className="mt-4 space-y-3 text-sm">
                                        {COMPARISON_ROWS.map((row) => (
                                            <div key={`wifi-${row.aspect}`}>
                                                <dt className="text-xs font-medium text-slate-500">
                                                    {row.aspect}
                                                </dt>
                                                <dd className="mt-0.5 flex items-start gap-2 text-slate-700 tabular-nums">
                                                    <CheckCircle2
                                                        className="mt-0.5 h-4 w-4 shrink-0 text-slate-700"
                                                        aria-hidden="true"
                                                    />
                                                    <span>{row.wifi}</span>
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                </div>
                            </Reveal>

                            <Reveal delayMs={120}>
                                <div className="flex h-full flex-col rounded-2xl border border-sky-200 bg-white p-5 text-slate-900 shadow-lg">
                                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-700 text-white">
                                            <Smartphone
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <div>
                                            <h3 className="text-base font-semibold text-slate-900">
                                                Java eSIM
                                            </h3>
                                            <p className="text-xs font-medium text-sky-700">
                                                Terlaris • Solo Traveler
                                            </p>
                                        </div>
                                    </div>
                                    <dl className="mt-4 space-y-3 text-sm">
                                        {COMPARISON_ROWS.map((row) => (
                                            <div key={`esim-${row.aspect}`}>
                                                <dt className="text-xs font-medium text-slate-500">
                                                    {row.aspect}
                                                </dt>
                                                <dd className="mt-0.5 flex items-start gap-2 text-slate-700 tabular-nums">
                                                    <CheckCircle2
                                                        className="mt-0.5 h-4 w-4 shrink-0 text-sky-600"
                                                        aria-hidden="true"
                                                    />
                                                    <span>{row.esim}</span>
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                </div>
                            </Reveal>

                            <Reveal delayMs={180}>
                                <div className="flex h-full flex-col rounded-2xl border border-amber-200 bg-white p-5 text-slate-900 shadow-lg">
                                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                                            <Cpu
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <div>
                                            <h3 className="text-base font-semibold text-slate-900">
                                                JavaSIM
                                            </h3>
                                            <p className="text-xs font-medium text-amber-700">
                                                Prabayar Fisik • Non-eSIM
                                            </p>
                                        </div>
                                    </div>
                                    <dl className="mt-4 space-y-3 text-sm">
                                        {COMPARISON_ROWS.map((row) => (
                                            <div key={`javasim-${row.aspect}`}>
                                                <dt className="text-xs font-medium text-slate-500">
                                                    {row.aspect}
                                                </dt>
                                                <dd className="mt-0.5 flex items-start gap-2 text-slate-700 tabular-nums">
                                                    <CheckCircle2
                                                        className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                                                        aria-hidden="true"
                                                    />
                                                    <span>{row.javasim}</span>
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                </div>
                            </Reveal>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

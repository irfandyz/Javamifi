import { Link } from '@inertiajs/react';
import { Building2, Cpu, Smartphone, Wifi } from 'lucide-react';
import { home } from '@/routes';
import { esim, javasim, pocketWifi, track } from '@/routes/storefront';

interface StorefrontFooterProps {
    isHome?: boolean;
}

export function StorefrontFooter({ isHome = false }: StorefrontFooterProps) {
    const anchorHref = (hash: string): string =>
        isHome ? hash : `${home.url()}${hash}`;

    return (
        <div
            className={
                isHome
                    ? 'overflow-x-clip bg-white'
                    : 'overflow-x-clip bg-slate-50'
            }
        >
            <footer className="relative overflow-hidden rounded-t-[2.5rem] border-t-2 border-amber-400/60 bg-[#0C1E35] text-slate-300 sm:rounded-t-[4rem]">
                <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
                        <div className="space-y-4">
                            <Link
                                href={home()}
                                className="inline-flex items-center rounded-xl focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none"
                            >
                                <img
                                    src="/assets/image/javamifi-logo.png"
                                    alt="JavaMifi"
                                    className="h-9 w-auto object-contain"
                                />
                            </Link>
                            <p className="max-w-sm text-sm leading-relaxed text-slate-300">
                                Solusi konektivitas internet perjalanan
                                internasional di lebih dari 200 negara dan
                                destinasi. Tersedia pilihan Pocket WiFi Cloud
                                SIM, Java eSIM, serta JavaSIM.
                            </p>
                        </div>

                        <div className="space-y-3">
                            <h3 className="text-xs font-semibold tracking-wider text-sky-300 uppercase">
                                Kategori &amp; Akses Cepat
                            </h3>
                            <ul className="space-y-2.5 text-sm">
                                <li>
                                    <Link
                                        href={pocketWifi()}
                                        className="transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none"
                                    >
                                        Pocket WiFi (4G &amp; Ultra 5G)
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href={esim()}
                                        className="transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none"
                                    >
                                        Java eSIM
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href={javasim()}
                                        className="transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none"
                                    >
                                        JavaSIM (Physical SIM)
                                    </Link>
                                </li>
                                <li>
                                    <a
                                        href={anchorHref('#perbandingan')}
                                        className="transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none"
                                    >
                                        Bandingkan 3 Solusi
                                    </a>
                                </li>
                                <li>
                                    <Link
                                        href={track()}
                                        className="transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none"
                                    >
                                        Lacak Status Pesanan
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div className="space-y-3">
                            <h3 className="text-xs font-semibold tracking-wider text-sky-300 uppercase">
                                Ringkasan Layanan
                            </h3>
                            <ul className="space-y-3 text-sm text-slate-300">
                                <li className="flex items-start gap-2.5">
                                    <Wifi
                                        className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
                                        aria-hidden="true"
                                    />
                                    <span>
                                        Pocket WiFi 4G &amp; Ultra 5G — Berbagi
                                        hingga 16 perangkat
                                    </span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <Smartphone
                                        className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
                                        aria-hidden="true"
                                    />
                                    <span>
                                        Java eSIM — Aktivasi QR instan langsung
                                        ke email tanpa ongkos kirim
                                    </span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <Cpu
                                        className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
                                        aria-hidden="true"
                                    />
                                    <span>
                                        JavaSIM — Kartu fisik prabayar beli
                                        putus dikirim H-1 atau pickup bandara
                                        tanpa deposit
                                    </span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <Building2
                                        className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
                                        aria-hidden="true"
                                    />
                                    <span>
                                        Airport Pickup Soekarno-Hatta 24 Jam
                                        &amp; Kurir H-1
                                    </span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
                        <p>
                            &copy; {new Date().getFullYear()} JavaMifi Connect.
                            Global Travel Connectivity Portal.
                        </p>
                        <p>
                            Pemesanan Tanpa Akun &bull; Pembayaran DOKU
                            Terenkripsi
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}

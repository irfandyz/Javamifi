import { Form, Head, Link } from '@inertiajs/react';
import {
    Activity,
    ArrowLeft,
    ArrowRight,
    Package,
    ShieldCheck,
} from 'lucide-react';
import InputError from '@/components/input-error';
import PasskeyVerify from '@/components/passkey-verify';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { home } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

const CAPABILITIES = [
    {
        icon: Package,
        title: '3 Pilar Produk Terintegrasi',
        description: 'Pocket WiFi, Java eSIM, dan JavaSIM dalam satu katalog.',
    },
    {
        icon: ShieldCheck,
        title: 'Verifikasi Pembayaran DOKU',
        description: 'Pembaruan status transaksi & deposit secara otomatis.',
    },
    {
        icon: Activity,
        title: 'Audit Trail Webhook Real-time',
        description: 'Pantau pengiriman n8n dan status pemenuhan pesanan.',
    },
] as const;

export default function Login({ status, canResetPassword }: Props) {
    return (
        <>
            <Head title="Masuk Admin CMS" />

            <div className="flex min-h-screen flex-col bg-white lg:flex-row">
                {/* Left Brand Panel (Desktop) */}
                <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0C1E35] via-[#0E3156] to-[#0369A1] p-12 text-white lg:flex lg:w-[46%]">
                    {/* Subtle Ocean Sky Radial Glow */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#0EA5E9]/25 blur-3xl"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#0EA5E9]/15 blur-3xl"
                    />

                    {/* Subtle Latitude / Longitude SVG Grid */}
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 800 800"
                        fill="none"
                        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.08]"
                    >
                        <circle
                            cx="400"
                            cy="400"
                            r="320"
                            stroke="currentColor"
                            strokeWidth="1.2"
                        />
                        <circle
                            cx="400"
                            cy="400"
                            r="220"
                            stroke="currentColor"
                            strokeWidth="1"
                            strokeDasharray="6 6"
                        />
                        <ellipse
                            cx="400"
                            cy="400"
                            rx="150"
                            ry="320"
                            stroke="currentColor"
                            strokeWidth="1"
                        />
                        <ellipse
                            cx="400"
                            cy="400"
                            rx="260"
                            ry="320"
                            stroke="currentColor"
                            strokeWidth="1"
                        />
                        <line
                            x1="80"
                            y1="400"
                            x2="720"
                            y2="400"
                            stroke="currentColor"
                            strokeWidth="1"
                        />
                        <line
                            x1="120"
                            y1="260"
                            x2="680"
                            y2="260"
                            stroke="currentColor"
                            strokeWidth="1"
                            strokeDasharray="4 6"
                        />
                        <line
                            x1="120"
                            y1="540"
                            x2="680"
                            y2="540"
                            stroke="currentColor"
                            strokeWidth="1"
                            strokeDasharray="4 6"
                        />
                        <line
                            x1="400"
                            y1="80"
                            x2="400"
                            y2="720"
                            stroke="currentColor"
                            strokeWidth="1"
                        />
                    </svg>

                    {/* Top Brand Logo */}
                    <div className="relative z-10">
                        <img
                            src="/assets/image/javamifi-logo.png"
                            alt="JavaMifi"
                            className="h-9 w-auto object-contain"
                        />
                    </div>

                    {/* Middle Editorial Copy + Capabilities */}
                    <div className="relative z-10 my-auto py-10">
                        <div className="flex items-center gap-3">
                            <span
                                aria-hidden="true"
                                className="h-px w-8 bg-amber-400"
                            />
                            <span className="text-xs font-semibold tracking-widest text-amber-300 uppercase">
                                PORTAL OPERASIONAL
                            </span>
                        </div>

                        <h1 className="mt-4 font-display text-3xl leading-tight font-bold tracking-tight text-white xl:text-4xl">
                            Pusat Kendali Konektivitas Global JavaMifi Connect.
                        </h1>

                        <p className="mt-4 max-w-md text-sm leading-relaxed text-sky-100/85">
                            Kelola katalog Pocket WiFi, Java eSIM, dan JavaSIM
                            beserta verifikasi transaksi &amp; fulfillment
                            pelanggan dalam satu workspace terpadu.
                        </p>

                        <ul className="mt-8 space-y-4">
                            {CAPABILITIES.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <li
                                        key={item.title}
                                        className="flex items-start gap-3.5"
                                    >
                                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                                            <Icon
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <div>
                                            <p className="text-sm font-semibold text-white">
                                                {item.title}
                                            </p>
                                            <p className="mt-0.5 text-xs leading-relaxed text-sky-100/75">
                                                {item.description}
                                            </p>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>

                    {/* Bottom Footer */}
                    <div className="relative z-10 text-xs text-sky-100/70">
                        JavaMifi Connect • Internal Admin Portal
                    </div>
                </aside>

                {/* Right Form Panel */}
                <main className="flex flex-1 flex-col justify-between bg-white px-6 py-8 sm:px-12">
                    {/* Top Bar: Mobile Brand Strip + Storefront Back Link */}
                    <div className="mx-auto w-full max-w-md space-y-4 lg:max-w-none">
                        <div className="flex items-center justify-between rounded-2xl bg-[#0C1E35] px-4 py-3 text-white lg:hidden">
                            <img
                                src="/assets/image/javamifi-logo.png"
                                alt="JavaMifi"
                                className="h-7 w-auto object-contain"
                            />
                            <span className="inline-flex items-center rounded-full border border-amber-400/35 bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-amber-300 uppercase">
                                Admin CMS
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <Link
                                href={home()}
                                className="inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-slate-600 transition-colors hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none"
                            >
                                <ArrowLeft
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                <span>Kembali ke Storefront</span>
                            </Link>
                        </div>
                    </div>

                    {/* Centered Login Form */}
                    <div className="mx-auto my-auto w-full max-w-md py-8">
                        <div className="mb-7">
                            <span className="inline-flex items-center rounded-full border border-amber-300/60 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-amber-800 uppercase">
                                Admin CMS
                            </span>
                            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900">
                                Masuk ke JavaMifi Connect
                            </h2>
                            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                                Kelola katalog eSIM, Pocket WiFi, pesanan
                                pelanggan, dan log sistem.
                            </p>
                        </div>

                        <PasskeyVerify />

                        {status && (
                            <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-sm font-medium text-emerald-700">
                                {status}
                            </div>
                        )}

                        <Form
                            {...store.form()}
                            resetOnSuccess={['password']}
                            className="flex flex-col gap-5"
                        >
                            {({ processing, errors }) => (
                                <div className="grid gap-4">
                                    <div className="grid gap-2">
                                        <Label
                                            htmlFor="email"
                                            className="text-sm font-medium text-slate-700"
                                        >
                                            Alamat Email
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            name="email"
                                            required
                                            autoFocus
                                            tabIndex={1}
                                            autoComplete="email"
                                            placeholder="admin@javamifi.com"
                                            className="h-11 rounded-xl border-slate-200 bg-slate-50/60 text-slate-900 placeholder:text-slate-400 focus:bg-white focus-visible:border-sky-600 focus-visible:ring-sky-500/20"
                                        />
                                        <InputError message={errors.email} />
                                    </div>

                                    <div className="grid gap-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <Label
                                                htmlFor="password"
                                                className="text-sm font-medium text-slate-700"
                                            >
                                                Kata Sandi
                                            </Label>
                                            {canResetPassword && (
                                                <TextLink
                                                    href={request()}
                                                    className="text-xs font-medium text-sky-700 hover:text-sky-600"
                                                    tabIndex={5}
                                                >
                                                    Lupa kata sandi?
                                                </TextLink>
                                            )}
                                        </div>
                                        <PasswordInput
                                            id="password"
                                            name="password"
                                            required
                                            tabIndex={2}
                                            autoComplete="current-password"
                                            placeholder="Masukkan kata sandi"
                                            className="h-11 rounded-xl border-slate-200 bg-slate-50/60 text-slate-900 placeholder:text-slate-400 focus:bg-white focus-visible:border-sky-600 focus-visible:ring-sky-500/20"
                                        />
                                        <InputError message={errors.password} />
                                    </div>

                                    <div className="flex items-center space-x-2.5 pt-1">
                                        <Checkbox
                                            id="remember"
                                            name="remember"
                                            tabIndex={3}
                                        />
                                        <Label
                                            htmlFor="remember"
                                            className="cursor-pointer text-sm font-normal text-slate-600"
                                        >
                                            Ingat sesi masuk saya
                                        </Label>
                                    </div>

                                    <Button
                                        type="submit"
                                        className="mt-2 h-11 w-full rounded-xl bg-[#0C1E35] text-sm font-semibold text-white shadow-xs transition-colors hover:bg-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
                                        tabIndex={4}
                                        disabled={processing}
                                        data-test="login-button"
                                    >
                                        {processing && <Spinner />}
                                        <span>
                                            {processing
                                                ? 'Memverifikasi...'
                                                : 'Masuk ke Admin CMS'}
                                        </span>
                                        {!processing && (
                                            <ArrowRight
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        )}
                                    </Button>
                                </div>
                            )}
                        </Form>
                    </div>

                    {/* Subtle Bottom Spacer / Mobile Portal Note */}
                    <div className="mx-auto w-full max-w-md text-center text-xs text-slate-400 lg:max-w-none lg:text-right">
                        Portal Internal JavaMifi Connect
                    </div>
                </main>
            </div>
        </>
    );
}

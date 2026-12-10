import { Link } from '@inertiajs/react';
import { ArrowLeft, Globe, ShieldCheck } from 'lucide-react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-[#F8FAFC] px-4 py-10 text-slate-900 antialiased sm:px-6">
            <div className="w-full max-w-md">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-900/5">
                    <div className="h-1.5 w-full bg-[#0C1E35]" />

                    <div className="p-6 sm:p-8">
                        <div className="mb-7 flex flex-col items-center text-center">
                            <Link
                                href={home()}
                                className="inline-flex items-center gap-2.5 rounded-xl focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                            >
                                <span className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-700 text-white shadow-xs">
                                    <Globe
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                    <span
                                        aria-hidden="true"
                                        className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-white"
                                    />
                                </span>
                                <span className="flex items-baseline gap-1 text-lg tracking-tight">
                                    <span className="font-semibold text-slate-900">
                                        JavaMifi
                                    </span>
                                    <span className="font-medium text-sky-700">
                                        Connect
                                    </span>
                                </span>
                            </Link>

                            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800">
                                <ShieldCheck
                                    className="h-3.5 w-3.5 text-sky-700"
                                    aria-hidden="true"
                                />
                                <span>Portal Admin CMS</span>
                            </span>

                            <div className="mt-5 space-y-1.5">
                                <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
                                    {title}
                                </h1>
                                <p className="text-sm leading-relaxed text-slate-500">
                                    {description}
                                </p>
                            </div>
                        </div>

                        {children}
                    </div>
                </div>

                <div className="mt-6 text-center">
                    <Link
                        href={home()}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                    >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Kembali ke Storefront JavaMifi Connect</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}

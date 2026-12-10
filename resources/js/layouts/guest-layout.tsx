import type { ReactNode } from 'react';
import { StorefrontFooter } from '@/components/storefront/storefront-footer';
import { StorefrontNavbar } from '@/components/storefront/storefront-navbar';

interface GuestLayoutProps {
    children: ReactNode;
    isHome?: boolean;
}

export default function GuestLayout({
    children,
    isHome = false,
}: GuestLayoutProps) {
    return (
        <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased">
            <StorefrontNavbar isHome={isHome} />
            <main className="flex-1">{children}</main>
            <StorefrontFooter isHome={isHome} />
        </div>
    );
}

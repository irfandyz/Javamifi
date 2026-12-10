import { cn } from '@/lib/utils';

export interface InitialsAvatarProps {
    name: string;
    className?: string;
}

const AVATAR_TONES = [
    'border-sky-200 bg-sky-50 text-sky-800',
    'border-slate-200 bg-slate-100 text-slate-700',
    'border-teal-200 bg-teal-50 text-teal-800',
    'border-amber-200 bg-amber-50 text-amber-800',
    'border-[#0C1E35]/15 bg-[#0C1E35]/8 text-[#0C1E35]',
] as const;

function extractInitials(name: string): string {
    const words = name
        .trim()
        .split(/\s+/)
        .map((word) => word.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, ''))
        .filter(Boolean);

    if (words.length === 0) {
        return 'JM';
    }

    if (words.length === 1) {
        return words[0].slice(0, 2).toUpperCase();
    }

    return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

function resolveTone(name: string): string {
    const normalized = name.trim().toLowerCase();

    if (normalized.length === 0) {
        return AVATAR_TONES[0];
    }

    let hash = 0;

    for (let index = 0; index < normalized.length; index += 1) {
        hash = (hash * 31 + normalized.charCodeAt(index)) % AVATAR_TONES.length;
    }

    return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}

export function InitialsAvatar({ name, className }: InitialsAvatarProps) {
    const initials = extractInitials(name);
    const toneClass = resolveTone(name);

    return (
        <span
            aria-hidden="true"
            className={cn(
                'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold tracking-tight select-none',
                toneClass,
                className,
            )}
        >
            {initials}
        </span>
    );
}

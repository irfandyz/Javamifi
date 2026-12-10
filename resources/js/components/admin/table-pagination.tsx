import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useId } from 'react';

export interface TablePaginationProps {
    currentPage: number;
    totalItems: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
    pageSizeOptions?: ReadonlyArray<number>;
    itemLabel?: string;
}

type PaginationToken = number | 'ellipsis-left' | 'ellipsis-right';

const DEFAULT_PAGE_SIZE_OPTIONS: ReadonlyArray<number> = [10, 25, 50];

function getPaginationTokens(
    currentPage: number,
    totalPages: number,
): ReadonlyArray<PaginationToken> {
    if (totalPages <= 5) {
        return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    if (currentPage <= 3) {
        return [1, 2, 3, 4, 'ellipsis-right', totalPages];
    }

    if (currentPage >= totalPages - 2) {
        return [
            1,
            'ellipsis-left',
            totalPages - 3,
            totalPages - 2,
            totalPages - 1,
            totalPages,
        ];
    }

    return [
        1,
        'ellipsis-left',
        currentPage - 1,
        currentPage,
        currentPage + 1,
        'ellipsis-right',
        totalPages,
    ];
}

export function TablePagination({
    currentPage,
    totalItems,
    pageSize,
    onPageChange,
    onPageSizeChange,
    pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
    itemLabel = 'item',
}: TablePaginationProps) {
    const pageSizeSelectId = useId();

    if (totalItems === 0) {
        return null;
    }

    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
    const startItem = (safeCurrentPage - 1) * pageSize + 1;
    const endItem = Math.min(safeCurrentPage * pageSize, totalItems);
    const pageTokens = getPaginationTokens(safeCurrentPage, totalPages);

    const handlePageChange = (page: number) => {
        const clamped = Math.min(Math.max(1, page), totalPages);

        if (clamped !== safeCurrentPage) {
            onPageChange(clamped);
        }
    };

    return (
        <div className="flex flex-col gap-2.5 border-t border-slate-200 bg-slate-50/50 px-4 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between">
            <p className="text-slate-500 tabular-nums">
                Menampilkan{' '}
                <strong className="font-semibold text-slate-900">
                    {startItem.toLocaleString('id-ID')}–
                    {endItem.toLocaleString('id-ID')}
                </strong>{' '}
                dari{' '}
                <strong className="font-semibold text-slate-900">
                    {totalItems.toLocaleString('id-ID')}
                </strong>{' '}
                {itemLabel}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
                <div className="flex items-center gap-1.5">
                    <label
                        htmlFor={pageSizeSelectId}
                        className="font-medium text-slate-500"
                    >
                        Baris:
                    </label>
                    <select
                        id={pageSizeSelectId}
                        value={pageSize}
                        onChange={(e) =>
                            onPageSizeChange(Number(e.target.value))
                        }
                        aria-label={`Jumlah baris ${itemLabel} per halaman`}
                        className="h-7 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 tabular-nums transition-colors focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none"
                    >
                        {pageSizeOptions.map((size) => (
                            <option key={size} value={size}>
                                {size}
                            </option>
                        ))}
                    </select>
                </div>

                <nav
                    aria-label={`Navigasi halaman daftar ${itemLabel}`}
                    className="flex items-center gap-1"
                >
                    <button
                        type="button"
                        onClick={() => handlePageChange(safeCurrentPage - 1)}
                        disabled={safeCurrentPage <= 1}
                        aria-label="Halaman sebelumnya"
                        className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 disabled:pointer-events-none disabled:opacity-50"
                    >
                        <ChevronLeft
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                        />
                        <span className="hidden sm:inline">Sebelumnya</span>
                    </button>

                    <div className="flex items-center gap-1">
                        {pageTokens.map((token) => {
                            if (typeof token !== 'number') {
                                return (
                                    <span
                                        key={token}
                                        aria-hidden="true"
                                        className="inline-flex h-7 min-w-5 items-center justify-center text-xs text-slate-400 select-none"
                                    >
                                        …
                                    </span>
                                );
                            }

                            const isActive = token === safeCurrentPage;

                            return (
                                <button
                                    key={token}
                                    type="button"
                                    onClick={() => handlePageChange(token)}
                                    aria-label={`Halaman ${token}`}
                                    aria-current={isActive ? 'page' : undefined}
                                    className={`inline-flex h-7 min-w-7 items-center justify-center rounded-lg border px-1.5 text-xs font-medium tabular-nums transition-colors ${
                                        isActive
                                            ? 'border-[#0C1E35] bg-[#0C1E35] text-white'
                                            : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700'
                                    }`}
                                >
                                    {token.toLocaleString('id-ID')}
                                </button>
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        onClick={() => handlePageChange(safeCurrentPage + 1)}
                        disabled={safeCurrentPage >= totalPages}
                        aria-label="Halaman berikutnya"
                        className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 disabled:pointer-events-none disabled:opacity-50"
                    >
                        <span className="hidden sm:inline">Berikutnya</span>
                        <ChevronRight
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                        />
                    </button>
                </nav>
            </div>
        </div>
    );
}

import React from 'react';

interface SkeletonProps {
    className?: string;
}

/**
 * Base animated skeleton placeholder block.
 */
export const Skeleton: React.FC<SkeletonProps> = ({ className = 'h-4 w-full' }) => (
    <div
        className={`animate-pulse rounded-lg bg-gray-200/80 ${className}`}
        aria-hidden="true"
    />
);

/**
 * Skeleton placeholder matching luxury KPI metric cards.
 */
export const SkeletonMetricCard: React.FC<{ className?: string }> = ({ className = '' }) => (
    <div className={`theme-card-luxury p-5 animate-pulse ${className}`} aria-hidden="true">
        <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-gray-200/80 shrink-0" />
                <div className="space-y-2">
                    <div className="h-3 w-24 rounded bg-gray-200/80" />
                    <div className="h-6 w-16 rounded-md bg-gray-200" />
                </div>
            </div>
            <div className="w-8 h-8 rounded-lg bg-gray-100 shrink-0" />
        </div>
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between gap-3">
            <div className="h-2.5 w-16 rounded bg-gray-100" />
            <div className="h-2 flex-1 rounded-full bg-gray-200/70" />
        </div>
    </div>
);

interface SkeletonTableRowsProps {
    rows?: number;
    columns?: number;
}

/**
 * Renders animated skeleton table rows inside a <tbody>.
 */
export const SkeletonTableRows: React.FC<SkeletonTableRowsProps> = ({ rows = 5, columns = 5 }) => (
    <>
        {Array.from({ length: rows }).map((_, rowIdx) => (
            <tr key={rowIdx} className="animate-pulse border-b border-gray-100/80 last:border-0">
                {Array.from({ length: columns }).map((__, colIdx) => (
                    <td key={colIdx} className="p-4">
                        {colIdx === 0 ? (
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-gray-200/80 shrink-0" />
                                <div className="space-y-1.5 flex-1">
                                    <div className="h-3.5 w-28 rounded bg-gray-200" />
                                    <div className="h-2.5 w-20 rounded bg-gray-100" />
                                </div>
                            </div>
                        ) : colIdx === columns - 1 ? (
                            <div className="h-7 w-16 rounded-xl bg-gray-200/80 mx-auto" />
                        ) : (
                            <div className="h-3.5 w-20 rounded bg-gray-200/80" />
                        )}
                    </td>
                ))}
            </tr>
        ))}
    </>
);

/**
 * Skeleton placeholder for a list of items with avatar/icon and text lines.
 */
export const SkeletonList: React.FC<{ rows?: number; className?: string }> = ({
    rows = 4,
    className = 'p-4 space-y-3',
}) => (
    <div className={`animate-pulse ${className}`} aria-hidden="true">
        {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="flex items-center justify-between gap-3 py-1.5">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-9 h-9 rounded-xl bg-gray-200/80 shrink-0" />
                    <div className="space-y-1.5 flex-1">
                        <div className="h-3.5 w-3/5 rounded bg-gray-200" />
                        <div className="h-2.5 w-2/5 rounded bg-gray-100" />
                    </div>
                </div>
                <div className="h-5 w-12 rounded-full bg-gray-200/70 shrink-0" />
            </div>
        ))}
    </div>
);

/**
 * Skeleton placeholder for a responsive grid of cards.
 */
export const SkeletonCardGrid: React.FC<{
    count?: number;
    columnsClass?: string;
    cardHeightClass?: string;
}> = ({
    count = 6,
    columnsClass = 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    cardHeightClass = 'h-44',
}) => (
    <div className={`grid ${columnsClass} gap-5`} aria-hidden="true">
        {Array.from({ length: count }).map((_, idx) => (
            <div
                key={idx}
                className={`theme-card-luxury p-5 animate-pulse flex flex-col justify-between ${cardHeightClass}`}
            >
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-gray-200/80 shrink-0" />
                        <div className="space-y-2">
                            <div className="h-4 w-32 rounded bg-gray-200" />
                            <div className="h-3 w-20 rounded bg-gray-100" />
                        </div>
                    </div>
                    <div className="h-6 w-16 rounded-full bg-gray-200/70" />
                </div>
                <div className="space-y-2 my-3">
                    <div className="h-3 w-full rounded bg-gray-100" />
                    <div className="h-3 w-4/5 rounded bg-gray-100" />
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className="h-3 w-24 rounded bg-gray-200/70" />
                    <div className="h-7 w-20 rounded-xl bg-gray-200/80" />
                </div>
            </div>
        ))}
    </div>
);

/**
 * Skeleton placeholder for circular donut charts with legend.
 */
export const SkeletonDonutChart: React.FC<{ legendRows?: number }> = ({ legendRows = 3 }) => (
    <div className="flex-1 flex items-center justify-between gap-4 animate-pulse" aria-hidden="true">
        <div className="relative w-36 h-36 flex-shrink-0 flex items-center justify-center">
            <div className="w-32 h-32 rounded-full border-[14px] border-gray-200/80 flex flex-col items-center justify-center gap-1.5">
                <div className="h-5 w-8 rounded bg-gray-200" />
                <div className="h-2.5 w-12 rounded bg-gray-100" />
            </div>
        </div>
        <div className="flex-1 space-y-3 min-w-0">
            {Array.from({ length: legendRows }).map((_, idx) => (
                <div key={idx} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1">
                        <div className="w-3 h-3 rounded-full bg-gray-200 shrink-0" />
                        <div className="h-3 w-24 rounded bg-gray-200/80" />
                    </div>
                    <div className="h-3 w-12 rounded bg-gray-100 shrink-0" />
                </div>
            ))}
        </div>
    </div>
);

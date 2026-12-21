
import React from 'react';
import './Table.css';
import { SkeletonTableRows } from '../Skeleton/Skeleton';

interface Column<T> {
    header: string;
    accessorKey?: keyof T;
    cell?: (item: T) => React.ReactNode;
    className?: string;
}

interface TableProps<T> {
    data: T[];
    columns: Column<T>[];
    keyExtractor: (item: T) => string | number;
    isLoading?: boolean;
    emptyMessage?: string;
}

export const Table = <T,>({
    data,
    columns,
    keyExtractor,
    isLoading = false,
    emptyMessage = 'No hay datos disponibles'
}: TableProps<T>) => {

    if (isLoading) {
        return (
            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            {columns.map((col, index) => (
                                <th key={index} className={col.className}>{col.header}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        <SkeletonTableRows rows={5} columns={columns.length} />
                    </tbody>
                </table>
            </div>
        );
    }

    if (data.length === 0) {
        return (
            <div className="table-container" style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
                {emptyMessage}
            </div>
        );
    }

    return (
        <div className="table-container">
            <table className="table">
                <thead>
                    <tr>
                        {columns.map((col, index) => (
                            <th key={index} className={col.className}>{col.header}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data.map((item) => (
                        <tr key={keyExtractor(item)}>
                            {columns.map((col, index) => (
                                <td key={index} className={col.className}>
                                    {col.cell
                                        ? col.cell(item)
                                        : (col.accessorKey ? String(item[col.accessorKey]) : '-')}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

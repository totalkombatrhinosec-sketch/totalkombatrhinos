import { envConfig } from '../config/env.config';

export const isMySqlDialect = (): boolean => envConfig.db.type === 'mysql';

/**
 * Formats a date/timestamp column as YYYY-MM-DD ('day') or YYYY-MM ('month')
 * for both PostgreSQL (primary) and MySQL (fallback).
 */
export const sqlDateFormat = (columnExpr: string, granularity: 'day' | 'month'): string => {
    if (isMySqlDialect()) {
        const fmt = granularity === 'day' ? '%Y-%m-%d' : '%Y-%m';
        return `DATE_FORMAT(${columnExpr}, '${fmt}')`;
    }
    const fmt = granularity === 'day' ? 'YYYY-MM-DD' : 'YYYY-MM';
    return `TO_CHAR(${columnExpr}, '${fmt}')`;
};

/**
 * Case-insensitive LIKE expression compatible with PostgreSQL and MySQL.
 */
export const sqlLikeInsensitive = (columnExpr: string, paramName: string): string => {
    if (isMySqlDialect()) {
        return `LOWER(${columnExpr}) LIKE LOWER(:${paramName})`;
    }
    return `${columnExpr} ILIKE :${paramName}`;
};

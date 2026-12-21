
import React from 'react';
import { Button } from '../Button/Button';

interface EmptyStateProps {
    title: string;
    description: string;
    icon?: React.ReactNode;
    actionLabel?: string;
    onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
    title,
    description,
    icon,
    actionLabel,
    onAction
}) => {
    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '3rem 1rem',
            textAlign: 'center',
            color: 'var(--color-text-secondary)',
            backgroundColor: 'var(--color-bg-card)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            borderStyle: 'dashed'
        }}>
            {icon && (
                <div style={{
                    fontSize: '3rem',
                    marginBottom: '1rem',
                    color: 'var(--color-text-muted)',
                    opacity: 0.5
                }}>
                    {icon}
                </div>
            )}
            <h3 style={{
                fontSize: '1.25rem',
                fontWeight: 600,
                color: 'var(--color-text-primary)',
                marginBottom: '0.5rem'
            }}>
                {title}
            </h3>
            <p style={{ maxWidth: '400px', marginBottom: '1.5rem' }}>
                {description}
            </p>
            {actionLabel && onAction && (
                <Button onClick={onAction} variant="outline" size="sm">
                    {actionLabel}
                </Button>
            )}
        </div>
    );
};

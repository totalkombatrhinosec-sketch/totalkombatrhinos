
import React from 'react';
import './Badge.css';

export interface BadgeProps {
    variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'gray';
    children: React.ReactNode;
    className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ variant = 'primary', children, className = '' }) => {
    return <span className={`badge badge--${variant} ${className}`}>{children}</span>;
};

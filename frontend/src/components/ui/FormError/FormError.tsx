import React from 'react';
import './FormError.css';

interface FormErrorProps {
    message?: string;
}

export const FormError: React.FC<FormErrorProps> = ({ message }) => {
    if (!message) return null;

    return (
        <div className="form-error animate-fadeIn">
            <span className="form-error__icon">⚠</span>
            <span className="form-error__text">{message}</span>
        </div>
    );
};

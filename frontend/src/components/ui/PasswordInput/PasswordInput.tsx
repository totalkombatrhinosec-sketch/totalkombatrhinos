import React, { useState, forwardRef } from 'react';
import { HiEye, HiEyeOff } from 'react-icons/hi';
import { Input } from '../Input/Input';

interface PasswordInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
    label?: string;
    error?: string;
    helperText?: string;
    leftIcon?: React.ReactNode;
    fullWidth?: boolean;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
    ({ label = 'Contraseña', ...props }, ref) => {
        const [showPassword, setShowPassword] = useState(false);

        const toggleVisibility = () => setShowPassword((prev) => !prev);

        return (
            <Input
                ref={ref}
                type={showPassword ? 'text' : 'password'}
                label={label}
                rightIcon={
                    <span
                        onClick={toggleVisibility}
                        role="button"
                        tabIndex={0}
                        aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                        onKeyDown={(e) => e.key === 'Enter' && toggleVisibility()}
                        style={{ cursor: 'pointer', display: 'flex' }}
                    >
                        {showPassword ? <HiEyeOff size={20} /> : <HiEye size={20} />}
                    </span>
                }
                {...props}
            />
        );
    }
);

PasswordInput.displayName = 'PasswordInput';

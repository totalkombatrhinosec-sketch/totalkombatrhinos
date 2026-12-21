import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FiCheck, FiChevronDown } from 'react-icons/fi';

interface ParsedOption {
    value: string;
    label: string;
    disabled?: boolean;
}

export interface PremiumSelectProps {
    value?: string | number;
    defaultValue?: string | number;
    onChange?: (event: React.ChangeEvent<HTMLSelectElement>) => void;
    children?: React.ReactNode;
    className?: string;
    disabled?: boolean;
    required?: boolean;
    id?: string;
    name?: string;
    title?: string;
    'aria-label'?: string;
    placeholder?: string;
    style?: React.CSSProperties;
}

const extractText = (node: React.ReactNode): string => {
    if (node === null || node === undefined || typeof node === 'boolean') return '';
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(extractText).join('');
    if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
        return extractText(node.props.children);
    }
    return '';
};

const parseOptions = (children: React.ReactNode): ParsedOption[] => {
    const options: ParsedOption[] = [];
    React.Children.forEach(children, (child) => {
        if (!React.isValidElement(child)) return;
        if (child.type === 'option') {
            const props = child.props as React.OptionHTMLAttributes<HTMLOptionElement>;
            const label = extractText(props.children).trim();
            const val = props.value !== undefined ? String(props.value) : label;
            options.push({
                value: val,
                label: label || val,
                disabled: Boolean(props.disabled),
            });
        } else if (child.type === 'optgroup') {
            const props = child.props as React.OptgroupHTMLAttributes<HTMLOptGroupElement>;
            options.push(...parseOptions(props.children));
        } else if (child.type === React.Fragment) {
            const props = child.props as { children?: React.ReactNode };
            options.push(...parseOptions(props.children));
        }
    });
    return options;
};

export const PremiumSelect: React.FC<PremiumSelectProps> = ({
    value,
    defaultValue,
    onChange,
    children,
    className = '',
    disabled = false,
    required = false,
    id,
    name,
    title,
    'aria-label': ariaLabel,
    placeholder = 'Seleccionar...',
    style,
}) => {
    const options = useMemo(() => parseOptions(children), [children]);
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState<string>(() =>
        defaultValue !== undefined ? String(defaultValue) : (options[0]?.value ?? '')
    );

    const currentValue = isControlled ? String(value) : internalValue;
    const selectedOption = options.find((opt) => opt.value === currentValue) || options[0];

    const [isOpen, setIsOpen] = useState(false);
    const [coords, setCoords] = useState<{ top: number; left: number; width: number; openUp: boolean }>({
        top: 0,
        left: 0,
        width: 200,
        openUp: false,
    });

    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const menuRef = useRef<HTMLDivElement | null>(null);

    const updatePosition = () => {
        const el = triggerRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const openUp = spaceBelow < 240 && rect.top > spaceBelow;
        setCoords({
            top: openUp ? rect.top - 6 : rect.bottom + 6,
            left: Math.min(rect.left, window.innerWidth - Math.max(rect.width, 180) - 12),
            width: rect.width,
            openUp,
        });
    };

    useEffect(() => {
        if (!isOpen) return;
        updatePosition();

        const handleOutside = (e: MouseEvent) => {
            const target = e.target as Node;
            if (
                triggerRef.current &&
                !triggerRef.current.contains(target) &&
                menuRef.current &&
                !menuRef.current.contains(target)
            ) {
                setIsOpen(false);
            }
        };

        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIsOpen(false);
        };

        const handleReposition = () => updatePosition();

        document.addEventListener('mousedown', handleOutside);
        document.addEventListener('keydown', handleKey);
        window.addEventListener('resize', handleReposition);
        window.addEventListener('scroll', handleReposition, true);

        return () => {
            document.removeEventListener('mousedown', handleOutside);
            document.removeEventListener('keydown', handleKey);
            window.removeEventListener('resize', handleReposition);
            window.removeEventListener('scroll', handleReposition, true);
        };
    }, [isOpen]);

    const handleSelect = (opt: ParsedOption) => {
        if (opt.disabled) return;
        if (!isControlled) {
            setInternalValue(opt.value);
        }
        setIsOpen(false);

        if (onChange) {
            const syntheticEvent = {
                target: { value: opt.value, name: name || '' },
                currentTarget: { value: opt.value, name: name || '' },
            } as unknown as React.ChangeEvent<HTMLSelectElement>;
            onChange(syntheticEvent);
        }
    };

    return (
        <div className="relative inline-block w-full sm:w-auto">
            {required && (
                <input
                    tabIndex={-1}
                    aria-hidden="true"
                    required
                    value={currentValue}
                    onChange={() => {}}
                    className="sr-only pointer-events-none"
                />
            )}
            <button
                ref={triggerRef}
                type="button"
                id={id}
                title={title}
                style={style}
                disabled={disabled}
                aria-label={ariaLabel}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                onClick={() => !disabled && setIsOpen((prev) => !prev)}
                className={`${className || 'bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-700'} flex items-center justify-between gap-2.5 text-left cursor-pointer transition-all focus:outline-none ${
                    isOpen
                        ? '!border-[var(--theme-primary)] ring-2 ring-[var(--theme-primary)]/15'
                        : 'hover:border-gray-300'
                } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
                <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
                <FiChevronDown
                    className={`shrink-0 text-sm transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[var(--theme-primary)]' : 'text-gray-400'
                    }`}
                />
            </button>

            {isOpen &&
                createPortal(
                    <div
                        ref={menuRef}
                        role="listbox"
                        style={{
                            position: 'fixed',
                            top: coords.top,
                            left: Math.max(12, coords.left),
                            minWidth: Math.max(coords.width, 180),
                            transform: coords.openUp ? 'translateY(-100%)' : undefined,
                            zIndex: 9999,
                        }}
                        className="bg-white rounded-2xl border border-gray-200/90 shadow-[0_14px_40px_rgba(15,23,42,0.14)] overflow-hidden"
                    >
                        <span
                            className="block h-[2px] w-full bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                            aria-hidden="true"
                        />
                        <div className="max-h-64 overflow-y-auto py-1.5 bg-white">
                            {options.length === 0 ? (
                                <div className="px-4 py-2.5 text-xs text-gray-400">Sin opciones</div>
                            ) : (
                                options.map((opt, idx) => {
                                    const isSelected = opt.value === currentValue;
                                    return (
                                        <button
                                            key={`${opt.value}-${idx}`}
                                            type="button"
                                            role="option"
                                            aria-selected={isSelected}
                                            disabled={opt.disabled}
                                            onClick={() => handleSelect(opt)}
                                            className={`w-full px-3.5 py-2.5 text-sm text-left flex items-center justify-between gap-3 transition-colors ${
                                                opt.disabled
                                                    ? 'text-gray-300 cursor-not-allowed bg-white'
                                                    : isSelected
                                                      ? 'bg-red-50/90 text-[var(--theme-primary)] font-bold'
                                                      : 'bg-white text-gray-700 font-medium hover:bg-red-50/60 hover:text-[var(--theme-primary)] cursor-pointer'
                                            }`}
                                        >
                                            <span className="truncate">{opt.label}</span>
                                            {isSelected && (
                                                <FiCheck className="text-[var(--theme-primary)] shrink-0 text-sm" />
                                            )}
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    </div>,
                    document.body
                )}
        </div>
    );
};

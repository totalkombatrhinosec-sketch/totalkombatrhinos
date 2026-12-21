import React, { useState, useEffect } from 'react';
import { beltsService, Belt } from '../../../services/belts.service';

export type BeltColor = 'blanco' | 'amarillo' | 'naranja' | 'verde' | 'azul' | 'rojo' | 'negro';

interface BeltIconProps {
    color?: string;
    name?: string;
    size?: string;
    className?: string; // Allows overriding size and rotation (e.g., w-8 h-2.5 -rotate-12)
}

const BELT_STYLES: Record<string, { bg: string, stitch: string, border: string }> = {
    blanco: { 
        bg: 'bg-gradient-to-b from-white via-gray-50 to-gray-200', 
        stitch: 'border-gray-300', 
        border: 'border-gray-300',
    },
    amarillo: { 
        bg: 'bg-gradient-to-b from-yellow-300 via-yellow-400 to-yellow-500', 
        stitch: 'border-yellow-600/40', 
        border: 'border-yellow-600',
    },
    naranja: { 
        bg: 'bg-gradient-to-b from-orange-400 via-orange-500 to-orange-600', 
        stitch: 'border-orange-700/40', 
        border: 'border-orange-600'
    },
    verde: { 
        bg: 'bg-gradient-to-b from-green-500 via-green-600 to-green-700', 
        stitch: 'border-green-800/40', 
        border: 'border-green-700'
    },
    azul: { 
        bg: 'bg-gradient-to-b from-blue-500 via-blue-600 to-blue-800', 
        stitch: 'border-blue-900/40', 
        border: 'border-blue-800'
    },
    rojo: { 
        bg: 'bg-gradient-to-b from-red-500 via-red-600 to-red-800', 
        stitch: 'border-red-900/40', 
        border: 'border-red-800'
    },
    negro: { 
        bg: 'bg-gradient-to-b from-gray-700 via-gray-900 to-black', 
        stitch: 'border-gray-500/30', 
        border: 'border-gray-950'
    },
};

// Simple cache to prevent N+1 queries when rendering multiple icons
let cachedBeltsPromise: Promise<Belt[]> | null = null;

export const BeltIcon: React.FC<BeltIconProps> = ({ color, name, className = 'w-8 h-2.5 transform -rotate-12' }) => {
    const [belts, setBelts] = useState<Belt[]>([]);

    useEffect(() => {
        let isMounted = true;
        if (!cachedBeltsPromise) {
            cachedBeltsPromise = beltsService.getAll().then(res => res.data);
        }
        cachedBeltsPromise.then(data => {
            if (isMounted) setBelts(data);
        }).catch(() => {
            // Silently fail and fallback to default styles
            if (isMounted) setBelts([]);
        });
        return () => { isMounted = false; };
    }, []);

    const safeColorName = (color || name || 'blanco').toLowerCase();
    
    // Find matching belt from database
    const dynamicBelt = belts?.find(b => b.name.toLowerCase() === safeColorName);

    // Fallback to old mapping if not found or no custom colors
    const fallbackStyle = BELT_STYLES[safeColorName] || BELT_STYLES['blanco'];

    // If dynamic belt has a secondary color, use linear gradient
    const customStyle: React.CSSProperties = {};
    let borderClass = fallbackStyle.border;
    let bgClass = fallbackStyle.bg;

    if (dynamicBelt?.color) {
        bgClass = ''; // Remove default background class
        borderClass = 'border-black/20'; // Neutral border
        
        if (dynamicBelt.secondaryColor) {
            customStyle.background = `linear-gradient(to bottom, ${dynamicBelt.color} 0%, ${dynamicBelt.color} 50%, ${dynamicBelt.secondaryColor} 50%, ${dynamicBelt.secondaryColor} 100%)`;
        } else {
            customStyle.backgroundColor = dynamicBelt.color;
        }
    }

    return (
        <div 
            className={`relative rounded-[2px] shadow-sm overflow-hidden flex items-center justify-center shrink-0 border ${borderClass} ${bgClass} ${className}`}
            style={Object.keys(customStyle).length > 0 ? customStyle : undefined}
        >
            {/* 3D Inner highlight for cylindrical effect */}
            <div className="absolute inset-x-0 top-0 h-[25%] bg-white/30 mix-blend-overlay"></div>
            <div className="absolute inset-x-0 bottom-0 h-[25%] bg-black/10 mix-blend-overlay"></div>
            
            {/* Belt Stitches (horizontal lines inside the belt) */}
            <div className={`absolute inset-x-0 h-[30%] border-y ${fallbackStyle.stitch} border-dashed opacity-80`}></div>
            
            {/* Subtle fabric texture */}
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSJub25lIi8+CjxwYXRoIGQ9Ik0wLDRMMSwzTDEsMkwyLDFMMiwxTDQsMEMzLjgxLDEuNzUgMy41MSwzLjcxIDMsNEwwLDRaIiBmaWxsPSIjMDAwIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KPC9zdmc+')] mix-blend-overlay"></div>
        </div>
    );
};

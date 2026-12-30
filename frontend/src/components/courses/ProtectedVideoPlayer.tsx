import React, { useEffect, useState } from 'react';
import { FiPlayCircle, FiExternalLink } from 'react-icons/fi';

interface ProtectedVideoPlayerProps {
    videoUrl?: string | null;
    title: string;
    watermarkText?: string;
    allowExternalFallback?: boolean;
}

const getProtectedEmbed = (
    rawUrl?: string | null
): { type: 'iframe' | 'video' | 'external'; src: string } | null => {
    const url = rawUrl?.trim();
    if (!url) return null;

    const ytMatch = url.match(
        /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    if (ytMatch) {
        return {
            type: 'iframe',
            src: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3`,
        };
    }

    const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeoMatch) {
        return {
            type: 'iframe',
            src: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1&dnt=1`,
        };
    }

    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
        return { type: 'video', src: url };
    }

    return { type: 'external', src: url };
};

const WATERMARK_POSITIONS = [
    'top-4 left-4',
    'top-4 right-4',
    'bottom-14 left-4',
    'bottom-14 right-4',
    'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
];

export const ProtectedVideoPlayer: React.FC<ProtectedVideoPlayerProps> = ({
    videoUrl,
    title,
    watermarkText,
    allowExternalFallback = false,
}) => {
    const [wmIndex, setWmIndex] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const embed = getProtectedEmbed(videoUrl);

    useEffect(() => {
        setIsLoading(Boolean(embed && embed.type !== 'external'));
    }, [videoUrl]);

    useEffect(() => {
        if (!watermarkText) return;
        const timer = window.setInterval(() => {
            setWmIndex((prev) => (prev + 1) % WATERMARK_POSITIONS.length);
        }, 8000);
        return () => window.clearInterval(timer);
    }, [watermarkText]);

    return (
        <div
            className="relative aspect-video w-full bg-[#09070a] flex items-center justify-center overflow-hidden select-none"
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
        >
            {/* Premium Loading Overlay while iframe / video buffers */}
            {isLoading && embed && embed.type !== 'external' && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#130b0f] via-[#09070a] to-[#16110a]">
                    <div className="relative w-14 h-14 flex items-center justify-center">
                        <span className="absolute inset-0 rounded-full border-[3px] border-white/10" />
                        <span className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-[#ef4444] border-r-[#fbd36a] animate-spin" />
                        <FiPlayCircle className="text-xl text-[#fbd36a]" />
                    </div>
                    <div className="text-center">
                        <p className="text-sm font-extrabold text-white tracking-wide">Cargando video...</p>
                        <p className="text-[11px] text-gray-400 mt-0.5">Preparando reproducción segura</p>
                    </div>
                </div>
            )}

            {embed?.type === 'iframe' ? (
                <iframe
                    src={embed.src}
                    title={title}
                    onLoad={() => setIsLoading(false)}
                    className={`w-full h-full border-0 transition-opacity duration-300 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                />
            ) : embed?.type === 'video' ? (
                <video
                    src={embed.src}
                    controls
                    autoPlay
                    onLoadedData={() => setIsLoading(false)}
                    onCanPlay={() => setIsLoading(false)}
                    controlsList="nodownload noremoteplayback"
                    disablePictureInPicture
                    onContextMenu={(e) => e.preventDefault()}
                    className={`w-full h-full object-contain bg-black transition-opacity duration-300 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
                />
            ) : (
                <div className="p-8 text-center space-y-4">
                    <FiPlayCircle className="text-5xl text-[#fbd36a] mx-auto" />
                    <p className="text-sm text-gray-300 max-w-md mx-auto">
                        {allowExternalFallback
                            ? 'Este enlace de video no permite reproducción embebida directa.'
                            : 'El video de este curso aún no está disponible para reproducción.'}
                    </p>
                    {allowExternalFallback && videoUrl && (
                        <a
                            href={videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#dc2626] to-[#991b1b] text-white text-sm font-bold"
                        >
                            <FiExternalLink />
                            <span>Abrir video</span>
                        </a>
                    )}
                </div>
            )}

            {/* Dynamic Anti-Leak Watermark (does not block player controls) */}
            {watermarkText && embed && embed.type !== 'external' && (
                <div
                    aria-hidden="true"
                    className={`pointer-events-none select-none absolute ${WATERMARK_POSITIONS[wmIndex]} transition-all duration-1000 px-2.5 py-1 rounded bg-black/25 text-white/45 text-[11px] font-bold tracking-wide backdrop-blur-[1px]`}
                >
                    {watermarkText}
                </div>
            )}
        </div>
    );
};

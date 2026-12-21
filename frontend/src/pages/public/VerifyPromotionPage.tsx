import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiCheckCircle, FiShield, FiXCircle, FiAward, FiCalendar, FiUser, FiHash } from 'react-icons/fi';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import api from '../../services/api';
import { BeltIcon } from '../../components/ui';

interface VerifiedPromotionData {
    valid: boolean;
    id: string;
    folio: string;
    hash: string;
    studentName: string;
    fromBelt?: string | null;
    toBelt: string;
    date: string;
    notes?: string | null;
    clubName: string;
    clubLogo?: string | null;
    clubAddress?: string | null;
    clubPhone?: string | null;
    clubEmail?: string | null;
}

const VerifyPromotionPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [data, setData] = useState<VerifiedPromotionData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!id) {
            setError('Código de certificado no proporcionado.');
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        setError(null);
        api.get(`/taekwondo/promotions/verify/${encodeURIComponent(id)}`)
            .then((res) => {
                setData(res.data?.data || null);
            })
            .catch(() => {
                setError('El certificado no existe en nuestros registros o ha sido alterado.');
            })
            .finally(() => setIsLoading(false));
    }, [id]);

    const resolvedLogoUrl = (() => {
        if (!data?.clubLogo) return null;
        if (data.clubLogo.startsWith('http') || data.clubLogo.startsWith('data:')) return data.clubLogo;
        const base = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')).replace('/api', '');
        return `${base}${data.clubLogo.startsWith('/') ? '' : '/'}${data.clubLogo}`;
    })();

    return (
        <div className="min-h-screen bg-[#f4f7fb] flex flex-col items-center justify-center p-4 sm:p-8">
            <div className="w-full max-w-2xl theme-card-luxury p-6 sm:p-8">
                <span
                    className="pointer-events-none absolute top-0 left-0 h-[3px] w-40 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent"
                    aria-hidden="true"
                />

                {isLoading ? (
                    <div className="animate-pulse space-y-6 py-4">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-gray-200" />
                            <div className="space-y-2 flex-1">
                                <div className="h-5 w-48 rounded bg-gray-200" />
                                <div className="h-3.5 w-32 rounded bg-gray-100" />
                            </div>
                        </div>
                        <div className="h-24 rounded-2xl bg-gray-100" />
                        <div className="grid grid-cols-2 gap-4">
                            <div className="h-16 rounded-xl bg-gray-100" />
                            <div className="h-16 rounded-xl bg-gray-100" />
                        </div>
                    </div>
                ) : error || !data ? (
                    <div className="text-center py-8">
                        <div className="w-16 h-16 rounded-2xl bg-red-50 border border-red-200 text-[var(--theme-primary)] flex items-center justify-center mx-auto mb-4">
                            <FiXCircle className="text-3xl" />
                        </div>
                        <h1 className="text-xl font-black text-gray-900">Certificado No Válido</h1>
                        <p className="text-sm text-gray-500 mt-2 max-w-md mx-auto">
                            {error || 'No se pudo verificar la autenticidad de este documento.'}
                        </p>
                        <Link
                            to="/club/login"
                            className="inline-flex items-center justify-center mt-6 px-5 py-2.5 rounded-xl theme-btn-primary text-white text-sm font-bold"
                        >
                            Ir al portal del club
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Club Header */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-100">
                            <div className="flex items-center gap-3.5">
                                {resolvedLogoUrl ? (
                                    <img
                                        src={resolvedLogoUrl}
                                        alt={data.clubName}
                                        className="w-14 h-14 rounded-2xl object-contain border border-amber-200/70 bg-white p-1 shadow-xs"
                                    />
                                ) : (
                                    <div className="theme-squircle-red w-14 h-14 rounded-2xl text-white flex items-center justify-center">
                                        <FiAward className="text-2xl" />
                                    </div>
                                )}
                                <div>
                                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#b47b16]">
                                        Registro Oficial de Grado
                                    </p>
                                    <h1 className="text-lg font-extrabold text-gray-900">{data.clubName}</h1>
                                </div>
                            </div>

                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-b from-[#065f46] to-[#022c22] border border-[#10b981]/50 text-[#a7f3d0] text-xs font-bold shadow-sm self-start sm:self-center">
                                <FiCheckCircle className="text-[#34d399]" />
                                Certificado Auténtico
                            </span>
                        </div>

                        {/* Student + Belt Highlight */}
                        <div className="rounded-2xl bg-gradient-to-br from-red-50/60 via-white to-amber-50/50 border border-amber-200/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                                    <FiUser className="text-[var(--theme-primary)]" /> Alumno Certificado
                                </p>
                                <p className="text-2xl font-black text-gray-900 mt-1">{data.studentName}</p>
                                {data.fromBelt && (
                                    <p className="text-xs text-gray-500 mt-1">
                                        Promovido desde: <span className="font-semibold text-gray-700">{data.fromBelt}</span>
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center gap-3 bg-white px-4 py-3 rounded-xl border border-gray-100 shadow-xs shrink-0">
                                <BeltIcon color={data.toBelt} className="w-10 h-3 transform -rotate-12" />
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Grado Obtenido</p>
                                    <p className="text-base font-black text-[var(--theme-primary)]">{data.toBelt}</p>
                                </div>
                            </div>
                        </div>

                        {/* Security & Metadata Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                            <div className="p-3.5 rounded-xl bg-gray-50/70 border border-gray-100">
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                                    <FiHash className="text-[var(--theme-primary)]" /> Folio Oficial
                                </p>
                                <p className="text-sm font-extrabold text-gray-900 mt-1">{data.folio}</p>
                            </div>
                            <div className="p-3.5 rounded-xl bg-gray-50/70 border border-gray-100">
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                                    <FiCalendar className="text-[#b47b16]" /> Fecha de Obtención
                                </p>
                                <p className="text-sm font-extrabold text-gray-900 mt-1 capitalize">
                                    {format(parseISO(String(data.date)), "dd 'de' MMM, yyyy", { locale: es })}
                                </p>
                            </div>
                            <div className="p-3.5 rounded-xl bg-gray-50/70 border border-gray-100">
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                                    <FiShield className="text-emerald-600" /> Huella SHA-256
                                </p>
                                <p className="text-xs font-mono font-bold text-gray-800 mt-1.5 truncate" title={data.hash}>
                                    {data.hash}
                                </p>
                            </div>
                        </div>

                        {data.notes && (
                            <p className="text-xs text-gray-500 italic border-t border-gray-100 pt-3">
                                Observaciones: “{data.notes}”
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default VerifyPromotionPage;

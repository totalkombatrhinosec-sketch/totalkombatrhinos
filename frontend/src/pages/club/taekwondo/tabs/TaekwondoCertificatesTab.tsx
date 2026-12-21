import React, { useEffect, useState } from 'react';
import { FiSearch, FiAward, FiCheckCircle } from 'react-icons/fi';
import { taekwondoService } from '../../../../services/taekwondo.service';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { SkeletonCardGrid } from '../../../../components/ui';

export const TaekwondoCertificatesTab: React.FC = () => {
    const [certs, setCerts] = useState<any[]>([]);
    const [search, setSearch] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        taekwondoService.getCertificates()
            .then(res => setCerts(res.data || []))
            .catch(err => console.error('Error loading certificates:', err))
            .finally(() => setIsLoading(false));
    }, []);

    const filteredCerts = certs.filter(cert => {
        const studentName = cert.student?.user ? `${cert.student.user.firstName} ${cert.student.user.lastName}` : '';
        const code = cert.certificateCode || '';
        const course = cert.course?.title || '';
        return !search ||
            studentName.toLowerCase().includes(search.toLowerCase()) ||
            code.toLowerCase().includes(search.toLowerCase()) ||
            course.toLowerCase().includes(search.toLowerCase());
    });

    return (
        <div className="space-y-6">
            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row justify-between gap-4">
                <div className="flex flex-1 gap-3 max-w-xl">
                    <div className="relative flex-1">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar por código de certificado o alumno..."
                            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-all shadow-sm"
                        />
                    </div>
                </div>
            </div>

            {isLoading ? (
                <SkeletonCardGrid count={3} columnsClass="grid-cols-1 md:grid-cols-2 lg:grid-cols-3" cardHeightClass="h-44" />
            ) : filteredCerts.length === 0 ? (
                <div className="theme-card-luxury p-12 text-center">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="theme-squircle-gold w-12 h-12 rounded-xl text-gray-950 flex items-center justify-center mx-auto mb-3 -rotate-3">
                        <FiAward className="text-2xl" />
                    </div>
                    <p className="text-sm font-semibold text-gray-600">No hay certificados emitidos aún.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredCerts.map(cert => {
                        const studentName = cert.student?.user
                            ? `${cert.student.user.firstName} ${cert.student.user.lastName}`
                            : 'Alumno';
                        return (
                            <div key={cert.id} className="theme-card-luxury overflow-hidden flex flex-col group">
                                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-24 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent z-10" aria-hidden="true" />
                                <div className="h-40 bg-gradient-to-b from-gray-50 to-white border-b border-gray-100 p-4 relative overflow-hidden flex flex-col items-center justify-center">
                                    <div className="absolute inset-2 border-2 border-[var(--theme-gold)]/30 rounded-lg"></div>
                                    <div className="theme-squircle-red w-11 h-11 rounded-xl flex items-center justify-center text-white mb-2 -rotate-3">
                                        <FiAward className="text-xl" />
                                    </div>
                                    <p className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">Certificado Oficial</p>
                                    <p className="text-xs font-bold text-gray-800 mt-1">{cert.certificateCode}</p>
                                </div>
                                <div className="p-5 space-y-2">
                                    <div className="flex items-center justify-between">
                                        <h4 className="font-bold text-gray-900">{studentName}</h4>
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">
                                            <FiCheckCircle /> Emitido
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500">{cert.course?.title || 'Curso / Grado'}</p>
                                    <p className="text-[11px] text-gray-400">
                                        Emitido: {cert.issuedAt ? format(new Date(cert.issuedAt), 'dd MMM yyyy', { locale: es }) : '-'}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

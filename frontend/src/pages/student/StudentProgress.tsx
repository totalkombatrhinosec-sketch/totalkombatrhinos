import React, { useEffect, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import {
    FiAward,
    FiDownload,
    FiFileText,
    FiFolder,
    FiStar,
    FiCheckCircle,
    FiClock,
    FiXCircle,
    FiExternalLink,
} from 'react-icons/fi';
import { StudentLayout, useStudentPortal } from '../../components/layout/StudentLayout';
import { BeltIcon } from '../../components/ui/BeltIcon';
import { Skeleton } from '../../components/ui';
import { useUrlTab } from '../../hooks/useUrlTab';
import { taekwondoService } from '../../services/taekwondo.service';
import { studentPortalService } from '../../services/studentPortal.service';
import { generateBeltPromotionCertificatePdf } from '../../utils/beltCertificatePdf';
import { useAuthStore } from '../../store/auth.store';
import type { BeltPromotion } from '../../types/taekwondo.types';

const API_BASE = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')).replace(/\/api\/?$/, '');

const StudentProgress: React.FC = () => {
    const { user } = useAuthStore();
    const { student, club } = useStudentPortal();
    const [activeTab, setActiveTab] = useUrlTab<'cinturones' | 'examenes' | 'puntos' | 'documentos'>(
        'cinturones',
        ['cinturones', 'examenes', 'puntos', 'documentos']
    );

    const [promotions, setPromotions] = useState<BeltPromotion[]>([]);
    const [exams, setExams] = useState<any[]>([]);
    const [pointsHistory, setPointsHistory] = useState<any[]>([]);
    const [documents, setDocuments] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [downloadingId, setDownloadingId] = useState<string | null>(null);

    useEffect(() => {
        setIsLoading(true);
        Promise.allSettled([
            taekwondoService.getPromotions().then((res) => setPromotions(res.data || [])),
            taekwondoService.getExams().then((res) => setExams(res.data || [])),
            studentPortalService.getMyDocuments().then(setDocuments),
            student?.id
                ? studentPortalService.getMyPointsHistory(student.id).then(setPointsHistory)
                : Promise.resolve(),
        ]).finally(() => setIsLoading(false));
    }, [student?.id]);

    const fullName = `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Alumno';

    const handleDownloadPdf = async (promo: BeltPromotion) => {
        setDownloadingId(promo.id);
        try {
            await generateBeltPromotionCertificatePdf(promo, fullName, club);
        } finally {
            setDownloadingId(null);
        }
    };

    const tabs = [
        { id: 'cinturones', label: 'Cinturones', icon: FiAward },
        { id: 'examenes', label: 'Exámenes', icon: FiFileText },
        { id: 'puntos', label: 'Puntos', icon: FiStar },
        { id: 'documentos', label: 'Documentos', icon: FiFolder },
    ] as const;

    const formatDate = (val?: string | Date) => {
        if (!val) return '—';
        try {
            const d = typeof val === 'string' ? parseISO(val) : val;
            return format(d, 'dd MMM yyyy', { locale: es });
        } catch {
            return String(val);
        }
    };

    return (
        <StudentLayout>
            <div className="space-y-5">
                {/* Header */}
                <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">Mi Progreso Taekwondo</h1>
                        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                            Cinturones, certificados oficiales, exámenes y puntos acumulados.
                        </p>
                    </div>
                    <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-gray-50 border border-gray-200/80 self-start sm:self-auto">
                        <BeltIcon name={student?.beltLevel || 'Blanco'} size="sm" />
                        <div>
                            <p className="text-[10px] uppercase font-bold text-gray-400">Grado Actual</p>
                            <p className="text-sm font-extrabold text-gray-900">{student?.beltLevel || 'Blanco'}</p>
                        </div>
                    </div>
                </div>

                {/* Scrollable Touch Tabs */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 hide-scrollbar">
                    {tabs.map(({ id, label, icon: Icon }) => {
                        const active = activeTab === id;
                        return (
                            <button
                                key={id}
                                type="button"
                                onClick={() => setActiveTab(id)}
                                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                                    active
                                        ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                                        : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                                }`}
                            >
                                <Icon />
                                <span>{label}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Tab Content */}
                {isLoading ? (
                    <div className="space-y-3">
                        <Skeleton className="h-24 w-full rounded-2xl" />
                        <Skeleton className="h-24 w-full rounded-2xl" />
                        <Skeleton className="h-24 w-full rounded-2xl" />
                    </div>
                ) : activeTab === 'cinturones' ? (
                    <div className="space-y-3">
                        {promotions.length === 0 ? (
                            <div className="bg-white rounded-2xl p-8 text-center text-sm text-gray-500 border border-gray-100">
                                Aún no tienes promociones de cinturón registradas.
                            </div>
                        ) : (
                            promotions.map((promo) => (
                                <div
                                    key={promo.id}
                                    className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                >
                                    <div className="flex items-start sm:items-center gap-3.5">
                                        <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 shrink-0">
                                            <BeltIcon name={promo.toBelt?.name || 'Blanco'} size="md" />
                                        </div>
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="font-extrabold text-base text-gray-900">
                                                    Cinturón {promo.toBelt?.name || 'Grado'}
                                                </h3>
                                                {promo.fromBelt?.name && (
                                                    <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-medium">
                                                        Desde {promo.fromBelt.name}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-gray-500 mt-1">
                                                Obtenido el {formatDate(promo.date)}
                                            </p>
                                            {promo.notes && (
                                                <p className="text-xs text-gray-600 italic mt-1">"{promo.notes}"</p>
                                            )}
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleDownloadPdf(promo)}
                                        disabled={downloadingId === promo.id}
                                        className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition-colors disabled:opacity-50 shrink-0"
                                    >
                                        <FiDownload />
                                        <span>{downloadingId === promo.id ? 'Generando...' : 'Certificado PDF'}</span>
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                ) : activeTab === 'examenes' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {exams.length === 0 ? (
                            <div className="md:col-span-2 bg-white rounded-2xl p-8 text-center text-sm text-gray-500 border border-gray-100">
                                No tienes exámenes registrados o programados.
                            </div>
                        ) : (
                            exams.map((exam) => {
                                const isPassed = exam.status === 'PASSED';
                                const isFailed = exam.status === 'FAILED';
                                return (
                                    <div key={exam.id} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-3">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <p className="text-xs font-semibold text-gray-400">{formatDate(exam.date)}</p>
                                                <h3 className="font-extrabold text-base text-gray-900 mt-0.5">
                                                    Examen para {exam.targetBelt?.name || 'Siguiente Grado'}
                                                </h3>
                                            </div>
                                            <span
                                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                                                    isPassed
                                                        ? 'bg-emerald-50 text-emerald-700'
                                                        : isFailed
                                                        ? 'bg-red-50 text-red-700'
                                                        : 'bg-amber-50 text-amber-700'
                                                }`}
                                            >
                                                {isPassed ? <FiCheckCircle /> : isFailed ? <FiXCircle /> : <FiClock />}
                                                {isPassed ? 'Aprobado' : isFailed ? 'No aprobado' : 'Pendiente'}
                                            </span>
                                        </div>
                                        <div className="flex flex-wrap gap-3 text-xs text-gray-600 pt-1 border-t border-gray-100">
                                            {exam.score != null && (
                                                <span>
                                                    Puntaje: <strong className="text-gray-900">{exam.score}/100</strong>
                                                </span>
                                            )}
                                            {exam.evaluator && (
                                                <span>
                                                    Evaluador: <strong className="text-gray-900">{exam.evaluator}</strong>
                                                </span>
                                            )}
                                        </div>
                                        {exam.notes && <p className="text-xs text-gray-500">{exam.notes}</p>}
                                    </div>
                                );
                            })
                        )}
                    </div>
                ) : activeTab === 'puntos' ? (
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-100">
                        {pointsHistory.length === 0 ? (
                            <p className="p-8 text-center text-sm text-gray-500">
                                Aún no tienes movimientos de puntos registrados.
                            </p>
                        ) : (
                            pointsHistory.map((tx: any) => (
                                <div key={tx.id} className="p-4 flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">{tx.description || tx.type || 'Puntos'}</p>
                                        <p className="text-xs text-gray-400">{formatDate(tx.createdAt)}</p>
                                    </div>
                                    <span
                                        className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                                            Number(tx.points) >= 0
                                                ? 'bg-emerald-50 text-emerald-700'
                                                : 'bg-red-50 text-red-700'
                                        }`}
                                    >
                                        {Number(tx.points) >= 0 ? `+${tx.points}` : tx.points} pts
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {documents.length === 0 ? (
                            <div className="md:col-span-2 bg-white rounded-2xl p-8 text-center text-sm text-gray-500 border border-gray-100">
                                No tienes documentos cargados en tu expediente.
                            </div>
                        ) : (
                            documents.map((doc: any) => (
                                <a
                                    key={doc.id}
                                    href={`${API_BASE}/uploads/documents/${doc.fileName}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center justify-between gap-3 hover:border-red-200 transition-colors"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                                            <FiFolder />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold text-gray-900 truncate">{doc.title}</p>
                                            <p className="text-xs text-gray-400">
                                                {formatDate(doc.uploadedAt)} • {doc.fileSize ? `${Math.round(doc.fileSize / 1024)} KB` : 'Archivo'}
                                            </p>
                                        </div>
                                    </div>
                                    <FiExternalLink className="text-gray-400 shrink-0" />
                                </a>
                            ))
                        )}
                    </div>
                )}
            </div>
        </StudentLayout>
    );
};

export default StudentProgress;

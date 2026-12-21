import React, { useEffect, useState } from 'react';
import { FiSearch, FiAward, FiUser, FiCheckCircle } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { taekwondoService } from '../../../../services/taekwondo.service';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { SkeletonTableRows } from '../../../../components/ui';

export const EvaluationsTab: React.FC = () => {
    const [exams, setExams] = useState<any[]>([]);
    const [search, setSearch] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        taekwondoService.getExams()
            .then(res => setExams(res.data || []))
            .catch(err => console.error('Error loading evaluations:', err))
            .finally(() => setIsLoading(false));
    }, []);

    const evaluated = exams.filter(e => e.status !== 'PENDING');
    const passed = evaluated.filter(e => e.status === 'PASSED');
    const passRate = evaluated.length > 0 ? Math.round((passed.length / evaluated.length) * 100) : 0;
    const avgScore = evaluated.length > 0
        ? (evaluated.reduce((s, e) => s + Number(e.score || 0), 0) / evaluated.length).toFixed(1)
        : '0.0';

    const filtered = exams.filter(e => {
        const name = e.student?.user ? `${e.student.user.firstName} ${e.student.user.lastName}` : '';
        const belt = e.targetBelt?.name || '';
        return !search || name.toLowerCase().includes(search.toLowerCase()) || belt.toLowerCase().includes(search.toLowerCase());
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
                            placeholder="Buscar alumno o grado..."
                            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]/20 focus:border-[var(--theme-primary)] transition-all shadow-sm"
                        />
                    </div>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="theme-card-luxury p-5 flex items-center gap-4">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-gold)] via-[var(--theme-primary)] to-transparent" aria-hidden="true" />
                    <div className="theme-squircle-gold w-11 h-11 rounded-xl text-gray-950 flex items-center justify-center text-lg -rotate-3 shrink-0">
                        <FiCheckCircle />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-gray-500 mb-0.5">Tasa de Aprobación</p>
                        <p className="text-2xl font-black text-gray-900">{passRate}%</p>
                    </div>
                </div>
                <div className="theme-card-luxury p-5 flex items-center gap-4">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="theme-squircle-red w-11 h-11 rounded-xl text-white flex items-center justify-center text-lg -rotate-3 shrink-0">
                        <FiAward />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-gray-500 mb-0.5">Nota Promedio</p>
                        <p className="text-2xl font-black text-gray-900">{avgScore}</p>
                    </div>
                </div>
                <div className="theme-card-luxury p-5 flex items-center gap-4">
                    <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-20 bg-gradient-to-r from-[var(--theme-obsidian)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                    <div className="theme-squircle-dark w-11 h-11 rounded-xl text-white flex items-center justify-center text-lg -rotate-3 shrink-0">
                        <FiUser />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-gray-500 mb-0.5">Total Evaluados</p>
                        <p className="text-2xl font-black text-gray-900">{evaluated.length}</p>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="theme-card-luxury overflow-hidden">
                <span className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-28 bg-gradient-to-r from-[var(--theme-primary)] via-[var(--theme-gold)] to-transparent" aria-hidden="true" />
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50/50 border-b border-gray-100 text-xs uppercase text-gray-400">
                            <tr>
                                <th className="py-4 px-6">Alumno</th>
                                <th className="py-4 px-6">Grado Objetivo</th>
                                <th className="py-4 px-6">Fecha</th>
                                <th className="py-4 px-6 text-center">Nota</th>
                                <th className="py-4 px-6">Estado</th>
                                <th className="py-4 px-6 text-right">Acción</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {isLoading ? (
                                <SkeletonTableRows rows={5} columns={6} />
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={6} className="p-8 text-center text-gray-400">No hay evaluaciones registradas.</td></tr>
                            ) : (
                                filtered.map(ev => {
                                    const name = ev.student?.user ? `${ev.student.user.firstName} ${ev.student.user.lastName}` : 'Alumno';
                                    return (
                                        <tr key={ev.id} className="hover:bg-gray-50/50">
                                            <td className="py-4 px-6 font-bold text-gray-800">{name}</td>
                                            <td className="py-4 px-6 text-gray-600">{ev.targetBelt?.name || 'N/A'}</td>
                                            <td className="py-4 px-6 text-gray-500">
                                                {ev.date ? format(new Date(ev.date), 'dd MMM yyyy', { locale: es }) : '-'}
                                            </td>
                                            <td className="py-4 px-6 text-center font-bold">{ev.score ?? '—'}</td>
                                            <td className="py-4 px-6">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                                    ev.status === 'PASSED' ? 'bg-green-50 text-green-700' :
                                                    ev.status === 'FAILED' ? 'bg-red-50 text-red-700' :
                                                    'bg-gray-100 text-gray-600'
                                                }`}>
                                                    {ev.status === 'PASSED' ? 'Aprobado' : ev.status === 'FAILED' ? 'Reprobado' : 'Pendiente'}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 text-right">
                                                <Link to={`/club/taekwondo/exams/${ev.id}`} className="text-xs font-bold text-[var(--theme-primary)] hover:underline">
                                                    Ver detalle
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

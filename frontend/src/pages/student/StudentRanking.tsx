import React, { useEffect, useMemo, useState } from 'react';
import { FiAward, FiSearch, FiStar } from 'react-icons/fi';
import { StudentLayout, useStudentPortal } from '../../components/layout/StudentLayout';
import { BeltIcon } from '../../components/ui/BeltIcon';
import { Skeleton } from '../../components/ui';
import { useUrlTab } from '../../hooks/useUrlTab';
import { rankingService } from '../../services/ranking.service';

const StudentRanking: React.FC = () => {
    const { student } = useStudentPortal();
    const [activeTab, setActiveTab] = useUrlTab<'club' | 'global'>('club', ['club', 'global']);
    const [clubList, setClubList] = useState<any[]>([]);
    const [globalList, setGlobalList] = useState<any[]>([]);
    const [search, setSearch] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        Promise.allSettled([
            rankingService.getMyClubRanking(1, 100).then((res) => setClubList(res.data || [])),
            rankingService.getGlobalRanking(1, 100).then((res) => setGlobalList(res.data || [])),
        ]).finally(() => setIsLoading(false));
    }, []);

    const activeRows = activeTab === 'club' ? clubList : globalList;

    const filteredRows = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return activeRows;
        return activeRows.filter((item: any) => {
            const name = `${item.firstName || item.studentName || ''} ${item.lastName || ''} ${item.clubName || ''}`.toLowerCase();
            return name.includes(q);
        });
    }, [activeRows, search]);

    return (
        <StudentLayout>
            <div className="space-y-5">
                <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 flex items-center gap-2">
                            <FiAward className="text-amber-500" />
                            <span>Ranking de Taekwondo</span>
                        </h1>
                        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                            Tabla de posiciones por puntos acumulados en el dojo y global.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setActiveTab('club')}
                            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                                activeTab === 'club'
                                    ? 'bg-red-600 text-white shadow-sm'
                                    : 'bg-white text-gray-600 border border-gray-200'
                            }`}
                        >
                            Mi Club
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('global')}
                            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                                activeTab === 'global'
                                    ? 'bg-red-600 text-white shadow-sm'
                                    : 'bg-white text-gray-600 border border-gray-200'
                            }`}
                        >
                            Global
                        </button>
                    </div>

                    <div className="relative w-full sm:w-64">
                        <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar alumno..."
                            className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                        />
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-100">
                    {isLoading ? (
                        <div className="p-4 space-y-3">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <Skeleton key={i} className="h-14 w-full rounded-xl" />
                            ))}
                        </div>
                    ) : filteredRows.length === 0 ? (
                        <p className="p-8 text-center text-sm text-gray-500">No hay resultados en el ranking.</p>
                    ) : (
                        filteredRows.map((row: any, idx: number) => {
                            const rank = row.rank || idx + 1;
                            const isMe = student && (row.studentId === student.id || row.id === student.id);
                            const name = row.studentName || `${row.firstName || ''} ${row.lastName || ''}`.trim() || 'Atleta';
                            const belt = row.beltLevel || 'Blanco';

                            return (
                                <div
                                    key={row.studentId || row.id || idx}
                                    className={`p-4 flex items-center justify-between gap-3 ${
                                        isMe ? 'bg-amber-50/80 border-l-4 border-l-amber-500' : ''
                                    }`}
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <span
                                            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${
                                                rank === 1
                                                    ? 'bg-amber-400 text-gray-900'
                                                    : rank === 2
                                                    ? 'bg-gray-300 text-gray-800'
                                                    : rank === 3
                                                    ? 'bg-orange-200 text-orange-900'
                                                    : 'bg-gray-100 text-gray-600'
                                            }`}
                                        >
                                            #{rank}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold text-gray-900 truncate">
                                                {name} {isMe && <span className="text-amber-700 font-extrabold">(Tú)</span>}
                                            </p>
                                            <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                                                <BeltIcon name={belt} size="sm" />
                                                <span>{belt}</span>
                                                {row.clubName && activeTab === 'global' && (
                                                    <span className="truncate">• {row.clubName}</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-50 text-red-700 text-xs font-extrabold shrink-0">
                                        <FiStar />
                                        <span>{row.points ?? 0} pts</span>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </StudentLayout>
    );
};

export default StudentRanking;

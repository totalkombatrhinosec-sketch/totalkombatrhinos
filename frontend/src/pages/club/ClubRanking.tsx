
import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Card } from '../../components/ui/Card/Card';
import { SkeletonTableRows } from '../../components/ui';
import { rankingService } from '../../services/ranking.service';
import { StudentRankingItem } from '../../types/ranking.types';
import { HiChartBar, HiUserCircle } from 'react-icons/hi';
import './ClubRanking.css';

const ClubRanking: React.FC = () => {
    const [ranking, setRanking] = useState<StudentRankingItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchRanking = async () => {
            try {
                const response = await rankingService.getMyClubRanking();
                // Ensure data is array
                if (response.data && Array.isArray(response.data)) {
                    setRanking(response.data);
                } else if ((response as any).success && Array.isArray((response as any).data)) {
                    setRanking((response as any).data);
                } else {
                    setRanking([]);
                }
            } catch (error) {
                console.error('Error fetching internal ranking:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchRanking();
    }, []);

    const getMedalColor = (index: number) => {
        switch (index) {
            case 0: return 'text-yellow-400';
            case 1: return 'text-gray-400';
            case 2: return 'text-orange-400';
            default: return 'text-text-secondary';
        }
    };

    return (
        <DashboardLayout>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2.5">
                        <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[var(--theme-primary)] to-[var(--theme-gold)]" />
                        <span>Ranking Interno</span>
                    </h1>
                    <p className="text-text-secondary">Clasificación de alumnos del club por puntos</p>
                </div>
            </div>

            {isLoading ? (
                <Card className="ranking-card p-0 overflow-hidden border border-border shadow-lg">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <tbody>
                                <SkeletonTableRows rows={6} columns={4} />
                            </tbody>
                        </table>
                    </div>
                </Card>
            ) : ranking.length === 0 ? (
                <div className="empty-state-container">
                    <div className="empty-state-icon-wrapper">
                        <HiChartBar />
                    </div>
                    <h3 className="empty-state-title">No hay datos de puntos</h3>
                    <p className="empty-state-description">
                        El ranking se actualizará automáticamente cuando los alumnos comiencen a acumular puntos.
                    </p>
                </div>
            ) : (
                <Card className="ranking-card p-0 overflow-hidden border border-border shadow-lg">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-bg-secondary text-xs uppercase text-text-secondary font-semibold border-b border-border">
                                <tr>
                                    <th className="py-4 px-6 text-center w-16">#</th>
                                    <th className="py-4 px-6">Estudiante</th>
                                    <th className="py-4 px-6 text-center">Cinturón</th>
                                    <th className="py-4 px-6 text-right">Puntos Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {ranking.map((item, index) => (
                                    <tr key={index} className="hover:bg-white/5 transition-colors group">
                                        <td className="py-4 px-6 text-center">
                                            <div className="flex justify-center items-center">
                                                {index === 0 && <span className="text-3xl drop-shadow-md transform group-hover:scale-110 transition-transform">🥇</span>}
                                                {index === 1 && <span className="text-3xl drop-shadow-md transform group-hover:scale-110 transition-transform">🥈</span>}
                                                {index === 2 && <span className="text-3xl drop-shadow-md transform group-hover:scale-110 transition-transform">🥉</span>}
                                                {index > 2 && (
                                                    <span className="w-8 h-8 flex items-center justify-center rounded-full bg-bg-secondary text-text-muted font-bold text-sm">
                                                        {index + 1}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-accent-primary/10 border border-accent-primary/20 overflow-hidden flex items-center justify-center text-accent-primary flex-shrink-0">
                                                    {item.profileImage ? (
                                                        <img src={item.profileImage} alt={item.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <HiUserCircle className="text-2xl" />
                                                    )}
                                                </div>
                                                <span className="font-semibold text-text-primary text-base">
                                                    {item.name}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-center">
                                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-bg-secondary border border-border capitalize text-text-secondary inline-block min-w-[80px]">
                                                {item.beltLevel?.toLowerCase() || 'N/A'}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <div className="font-bold text-accent-primary text-xl flex items-center justify-end gap-2">
                                                {item.points}
                                                <HiChartBar className="text-lg opacity-70" />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}
        </DashboardLayout>
    );
};

export default ClubRanking;

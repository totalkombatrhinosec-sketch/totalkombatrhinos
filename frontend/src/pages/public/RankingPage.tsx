
import React, { useEffect, useState } from 'react';
import { MainLayout } from '../../components/layout/MainLayout';
import { Table } from '../../components/ui/Table/Table';
import { rankingService } from '../../services/ranking.service';
import type { GlobalRankingItem } from '../../types/ranking.types';

const RankingPage: React.FC = () => {
    const [rankingData, setRankingData] = useState<(GlobalRankingItem & { position: number })[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        rankingService.getGlobalRanking(1, 50)
            .then(res => {
                const list = Array.isArray(res.data) ? res.data : [];
                setRankingData(list.map((item, idx) => ({ ...item, position: idx + 1 })));
            })
            .catch(err => console.error('Error loading global ranking:', err))
            .finally(() => setIsLoading(false));
    }, []);

    const columns = [
        { header: '#', cell: (item: GlobalRankingItem & { position: number }) => item.position },
        { header: 'Nombre', accessorKey: 'name' as keyof (GlobalRankingItem & { position: number }) },
        { header: 'Club', accessorKey: 'clubName' as keyof (GlobalRankingItem & { position: number }) },
        { header: 'Cinturón', accessorKey: 'beltLevel' as keyof (GlobalRankingItem & { position: number }) },
        { header: 'Puntos', accessorKey: 'points' as keyof (GlobalRankingItem & { position: number }) },
    ];

    return (
        <MainLayout>
            <div className="container mx-auto p-6">
                <h1 className="text-3xl font-bold text-center mb-8 text-gradient-gold">Ranking Global</h1>
                <Table
                    data={rankingData}
                    columns={columns}
                    isLoading={isLoading}
                    keyExtractor={(item) => item.studentId || item.position}
                />
            </div>
        </MainLayout>
    );
};

export default RankingPage;

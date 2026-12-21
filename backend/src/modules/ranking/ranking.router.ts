import { Router } from 'express';
import { RankingController } from './ranking.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';

const router = Router();
const controller = new RankingController();

// 🥇 RANKING INTERNO (Por Club) - Protected
router.get(
    '/club',
    verifyToken,
    controller.getClubRanking
);

// 🌍 RANKING GLOBAL - Public
router.get(
    '/global',
    controller.getGlobalRanking
);

// 🏢 RANKING DE CLUBES - Public (assuming public visibility for overall club standing)
router.get(
    '/clubs',
    controller.getClubsRanking
);

export default router;

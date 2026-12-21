import { Router } from 'express';
import * as authController from './auth.controller';
import { verifyToken } from '../../middlewares/auth.middleware';
import { loginRateLimiter } from '../../middlewares/rate-limit.middleware';

const router = Router();

// Public routes
router.post('/register', loginRateLimiter, authController.register);
router.post('/login', loginRateLimiter, authController.login);
router.post('/refresh-token', authController.refreshToken);
router.post('/forgot-password', loginRateLimiter, authController.forgotPassword);
router.post('/reset-password', loginRateLimiter, authController.resetPassword);

// Protected routes
router.post('/logout', verifyToken, authController.logout);
router.post('/logout-all', verifyToken, authController.logoutAll);
router.get('/me', verifyToken, authController.getProfile);

export default router;

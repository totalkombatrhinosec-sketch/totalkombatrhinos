
import { Router } from 'express';
import multer from 'multer';
import { UploadController } from './upload.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { UserRole } from '../../entities/user.entity';

const router = Router();
const controller = new UploadController();

// Multer config for MemoryStorage (S3 upload needs buffer)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

router.use(verifyToken);

// Single file upload
router.post(
    '/',
    requireRole([UserRole.CLUB_OWNER]),
    upload.single('file'),
    controller.upload
);

export default router;

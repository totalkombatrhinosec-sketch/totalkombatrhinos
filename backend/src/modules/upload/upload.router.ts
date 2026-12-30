
import { Router } from 'express';
import multer from 'multer';
import { UploadController } from './upload.controller';
import { verifyToken, requireRole } from '../../middlewares/auth.middleware';
import { CLUB_STAFF_ROLES } from '../../config/roles.config';

const router = Router();
const controller = new UploadController();

// Multer config for MemoryStorage (S3 upload needs buffer)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

router.use(verifyToken);

// Single file upload
router.post(
    '/',
    requireRole(CLUB_STAFF_ROLES),
    upload.single('file'),
    controller.upload
);

export default router;

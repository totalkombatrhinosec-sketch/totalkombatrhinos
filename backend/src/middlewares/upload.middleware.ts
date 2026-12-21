import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Use /tmp on Vercel serverless (read-only /var/task), local uploads/ otherwise
const uploadDir = process.env.VERCEL
    ? '/tmp/uploads/documents'
    : path.join(__dirname, '../../uploads/documents');

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        try {
            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }
            cb(null, uploadDir);
        } catch (err: any) {
            cb(err, uploadDir);
        }
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    // Accept only PDFs and images for now
    if (file.mimetype === 'application/pdf' || file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF and image files are allowed.'));
    }
};

export const upload = multer({
    storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB max limit
    },
    fileFilter
});

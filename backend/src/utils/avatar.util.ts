import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import { AppError } from './app-error';

const AVATARS_DIR = process.env.VERCEL
    ? '/tmp/uploads/avatars'
    : path.join(__dirname, '../../uploads/avatars');
const AVATAR_PREFIX = '/uploads/avatars/';

export const avatarMemoryUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
        if (allowed.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new AppError('Formato inválido. Usa JPG, PNG, WebP o GIF.', 400) as any, false);
        }
    },
});

async function deletePreviousAvatar(previousUrl?: string | null): Promise<void> {
    if (!previousUrl || !previousUrl.startsWith(AVATAR_PREFIX)) return;
    const safeName = path.basename(previousUrl);
    if (!safeName || safeName.includes('..')) return;
    try {
        await fs.unlink(path.join(AVATARS_DIR, safeName));
    } catch {
        // Ignore if file already missing
    }
}

/**
 * Optimizes an uploaded profile photo to a 400x400 WebP image and removes
 * the previous avatar file from /uploads/avatars/ to avoid orphan files.
 */
export async function saveOptimizedAvatar(
    buffer: Buffer,
    userId: string,
    previousUrl?: string | null
): Promise<string> {
    if (process.env.VERCEL) {
        let outBuffer = buffer;
        let mime = 'image/webp';
        try {
            // eslint-disable-next-line @typescript-eslint/no-var-requires
            const sharp = require('sharp');
            outBuffer = await sharp(buffer)
                .rotate()
                .resize(400, 400, { fit: 'cover', position: 'center' })
                .webp({ quality: 82 })
                .toBuffer();
        } catch {
            // Fallback to original buffer as jpeg/png if sharp is unavailable
            mime = 'image/jpeg';
        }
        return `data:${mime};base64,${outBuffer.toString('base64')}`;
    }

    await fs.mkdir(AVATARS_DIR, { recursive: true });

    const filename = `avatar-${userId.slice(0, 8)}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}.webp`;
    const filePath = path.join(AVATARS_DIR, filename);

    try {
        // Lazy-load sharp so native addon issues never block serverless startup
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const sharp = require('sharp');
        await sharp(buffer)
            .rotate()
            .resize(400, 400, { fit: 'cover', position: 'center' })
            .webp({ quality: 82 })
            .toFile(filePath);
    } catch {
        await fs.writeFile(filePath, buffer);
    }

    await deletePreviousAvatar(previousUrl);

    return `${AVATAR_PREFIX}${filename}`;
}

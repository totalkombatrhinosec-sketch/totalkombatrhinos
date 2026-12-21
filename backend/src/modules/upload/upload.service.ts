
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs/promises';

export class UploadService {
    private s3Client: S3Client | null = null;
    private bucketName: string;

    constructor() {
        this.bucketName = process.env.AWS_BUCKET_NAME || 'tkd-saas-bucket';
        const useS3 = process.env.NODE_ENV === 'production' || process.env.FORCE_S3_UPLOAD === 'true';

        if (useS3 && process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
            this.s3Client = new S3Client({
                region: process.env.AWS_REGION || 'us-east-1',
                credentials: {
                    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
                    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
                }
            });
        }
    }

    async uploadFile(file: Express.Multer.File, clubId: string = 'global'): Promise<string> {
        if (!file) throw new Error('No file provided');

        // Validation
        const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
        if (!allowedMimeTypes.includes(file.mimetype)) {
            throw new Error('Invalid file type');
        }

        const maxSize = 5 * 1024 * 1024; // 5MB
        if (file.size > maxSize) {
            throw new Error('File too large (max 5MB)');
        }

        const fileExtension = path.extname(file.originalname);
        const uniqueFileName = `${uuidv4()}${fileExtension}`;
        // Pattern: clubs/{clubId}/{timestamp}_{uuid}.ext
        const key = `clubs/${clubId}/${Date.now()}_${uniqueFileName}`;

        if (this.s3Client) {
            try {
                const command = new PutObjectCommand({
                    Bucket: this.bucketName,
                    Key: key,
                    Body: file.buffer,
                    ContentType: file.mimetype,
                });

                await this.s3Client.send(command);
                return `https://${this.bucketName}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
            } catch (err) {
                console.warn('S3 upload failed, falling back to local storage:', err);
            }
        }

        if (process.env.VERCEL && file.mimetype.startsWith('image/')) {
            return `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
        }

        const uploadsRoot = process.env.VERCEL
            ? '/tmp/uploads'
            : path.join(__dirname, '../../../uploads');
        const localPath = path.join(uploadsRoot, key);
        await fs.mkdir(path.dirname(localPath), { recursive: true });
        await fs.writeFile(localPath, file.buffer);
        return `/uploads/${key}`;
    }

    async deleteFile(fileUrl?: string | null): Promise<void> {
        if (!fileUrl) return;

        if (fileUrl.startsWith('data:')) return;

        if (fileUrl.startsWith('/uploads/')) {
            const uploadsRoot = process.env.VERCEL
                ? path.resolve('/tmp/uploads')
                : path.resolve(__dirname, '../../../uploads');
            const relativePath = fileUrl.replace(/^\/uploads\//, '');
            const targetPath = path.resolve(uploadsRoot, relativePath);

            if (!targetPath.startsWith(uploadsRoot)) return;
            try {
                await fs.unlink(targetPath);
            } catch {
                // Ignore if file does not exist
            }
            return;
        }

        if (this.s3Client && fileUrl.includes('.amazonaws.com/')) {
            const key = fileUrl.split('.amazonaws.com/')[1];
            if (!key) return;
            try {
                await this.s3Client.send(
                    new DeleteObjectCommand({
                        Bucket: this.bucketName,
                        Key: key,
                    })
                );
            } catch {
                // Ignore cleanup failure
            }
        }
    }
}

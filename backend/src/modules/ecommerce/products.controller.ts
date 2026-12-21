
import { Request, Response } from 'express';
import { ProductsService } from './products.service';
import { CreateProductDto, UpdateProductDto } from './products.dto';

export class ProductsController {
    private service: ProductsService;

    constructor() {
        this.service = new ProductsService();
    }

    create = async (req: Request, res: Response) => {
        try {
            const data: CreateProductDto = req.body;
            const clubId = (req as any).user.clubId;
            const product = await this.service.create(data, clubId);
            res.status(201).json({ success: true, data: product });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    update = async (req: Request, res: Response) => {
        try {
            const id = String(req.params.id);
            const data: UpdateProductDto = req.body;
            const clubId = (req as any).user.clubId;
            const product = await this.service.update(id, data, clubId);
            res.status(200).json({ success: true, data: product });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    delete = async (req: Request, res: Response) => {
        try {
            const id = String(req.params.id);
            const clubId = (req as any).user.clubId;
            await this.service.delete(id, clubId);
            res.status(200).json({ success: true, message: 'Product deleted' });
        } catch (error) {
            if (error instanceof Error) {
                res.status(400).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    getAll = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            console.log('🛒 [GET /products] User requesting:', { id: user.userId, role: user.role, clubId: user.clubId });
            const clubId = user.clubId;
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;
            const category = req.query.category as string;

            const result = await this.service.findAll(clubId, page, limit, category);
            res.status(200).json({ success: true, ...result });
        } catch (error) {
            if (error instanceof Error) {
                res.status(500).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };

    getById = async (req: Request, res: Response) => {
        try {
            const id = String(req.params.id);
            const clubId = (req as any).user.clubId;
            const product = await this.service.findById(id, clubId);
            res.status(200).json({ success: true, data: product });
        } catch (error) {
            if (error instanceof Error) {
                res.status(404).json({ success: false, message: error.message });
            } else {
                res.status(500).json({ success: false, message: 'Internal server error' });
            }
        }
    };
}


import { AppDataSource } from '../../config/database.config';
import { Product } from '../../entities/product.entity';
import { CreateProductDto, UpdateProductDto } from './products.dto';
import { AppError } from '../../utils/app-error';

export class ProductsService {
    private productRepo = AppDataSource.getRepository(Product);

    async create(data: CreateProductDto, clubId: string): Promise<Product> {
        const product = this.productRepo.create({
            ...data,
            clubId
        });
        return await this.productRepo.save(product);
    }

    async update(id: string, data: UpdateProductDto, clubId: string): Promise<Product> {
        const product = await this.productRepo.findOne({ where: { id, clubId } });
        if (!product) throw new AppError('Product not found', 404);

        this.productRepo.merge(product, data);
        return await this.productRepo.save(product);
    }

    async delete(id: string, clubId: string): Promise<void> {
        const product = await this.productRepo.findOne({ where: { id, clubId } });
        if (!product) throw new AppError('Product not found', 404);

        await this.productRepo.softRemove(product);
    }

    async findAll(clubId: string, page: number = 1, limit: number = 10, category?: string) {
        const query = this.productRepo.createQueryBuilder('product')
            .where('product.clubId = :clubId', { clubId });

        if (category) {
            query.andWhere('product.category = :category', { category });
        }

        const [data, total] = await query
            .orderBy('product.createdAt', 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();

        return {
            data,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalItems: total,
            },
        };
    }

    async findById(id: string, clubId: string): Promise<Product> {
        const product = await this.productRepo.findOne({ where: { id, clubId } });
        if (!product) throw new AppError('Product not found', 404);
        return product;
    }
}

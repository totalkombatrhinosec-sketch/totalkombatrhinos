
import 'reflect-metadata';
import { AppDataSource } from '../config/database.config';
import { User } from '../entities/user.entity';
import { Product } from '../entities/product.entity';
import { Club } from '../entities/club.entity';

async function debugUserProducts() {
    try {
        await AppDataSource.initialize();
        const userRepo = AppDataSource.getRepository(User);
        const productRepo = AppDataSource.getRepository(Product);
        const clubRepo = AppDataSource.getRepository(Club);

        // Find "Alumno 1"
        const user = await userRepo.findOne({
            where: { firstName: 'Alumno 1' },
            relations: ['club']
        });

        if (!user) {
            console.error('❌ User "Alumno 1" not found');
            process.exit(1);
        }

        console.log(`👤 User: "${user.firstName} ${user.lastName}" (ID: ${user.id})`);
        console.log(`   Club ID: ${user.clubId}`);
        console.log(`   Club Name: "${user.club?.name}"`);
        console.log(`   Club Email: "${user.club?.email}"`);

        if (!user.clubId) {
            console.error('⚠️ User has no Club ID!');
        } else {
            // Count products for this club
            const count = await productRepo.count({ where: { clubId: user.clubId } });
            console.log(`📦 Products found for Club ID ${user.clubId}: ${count}`);

            if (count === 0) {
                console.log('⚠️ No products found for this club ID.');

                // Let's see if products exist for *any* club
                const totalProducts = await productRepo.count();
                console.log(`Total products in DB: ${totalProducts}`);

                if (totalProducts > 0) {
                    const sampleProduct = await productRepo.findOne({ relations: ['club'] });
                    console.log(`Sample product Club ID: ${sampleProduct?.clubId} (Club: ${sampleProduct?.club?.name})`);
                }
            } else {
                const products = await productRepo.find({ where: { clubId: user.clubId }, take: 3 });
                console.log('Sample products:', products.map(p => ({ id: p.id, name: p.name })));
            }
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

debugUserProducts();

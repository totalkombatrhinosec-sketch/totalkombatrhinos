
import 'reflect-metadata';
import { AppDataSource } from '../config/database.config';
import { Club } from '../entities/club.entity';
import { Product } from '../entities/product.entity';

async function listClubsAndProducts() {
    try {
        await AppDataSource.initialize();
        const clubRepo = AppDataSource.getRepository(Club);
        const productRepo = AppDataSource.getRepository(Product);

        const clubs = await clubRepo.find();
        console.log('📋 Existing Clubs:');
        for (const club of clubs) {
            const productCount = await productRepo.count({ where: { clubId: club.id } });
            console.log(`- ID: ${club.id}`);
            console.log(`  Name: "${club.name}"`);
            console.log(`  Email: ${club.email}`);
            console.log(`  Plan: ${club.planType}`);
            console.log(`  Products: ${productCount}`);
            console.log('-------------------');
        }
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

listClubsAndProducts();

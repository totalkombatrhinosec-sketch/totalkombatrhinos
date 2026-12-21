
import 'reflect-metadata';
import { AppDataSource } from '../config/database.config';
import { Club, PlanType } from '../entities/club.entity';
import { Product } from '../entities/product.entity';
import { Like } from 'typeorm';

async function forceSeedProducts() {
    try {
        await AppDataSource.initialize();
        const clubRepo = AppDataSource.getRepository(Club);
        const productRepo = AppDataSource.getRepository(Product);

        console.log('🔍 Searching for "Taekwondo Demo Club"...');

        // Find by name pattern just in case
        let club = await clubRepo.findOne({
            where: { name: Like('%Taekwondo Demo Club%') }
        });

        if (!club) {
            console.log('⚠️ Club not found by name. Trying email "contacto@tkddemo.com"...');
            club = await clubRepo.findOne({ where: { email: 'contacto@tkddemo.com' } });
        }

        if (!club) {
            console.error('❌ CRITICAL: Could not find "Taekwondo Demo Club"!');
            process.exit(1);
        }

        console.log(`✅ Found Club: "${club.name}" (ID: ${club.id})`);
        console.log(`Current Plan: ${club.planType}`);

        // Force Upgrade
        club.planType = PlanType.ELITE;
        await clubRepo.save(club);
        console.log('🚀 Upgraded Club to ELITE plan.');

        // Add Products
        const productsData = [
            {
                name: 'Dobok Oficial TKD - Demo',
                description: 'Uniforme completo de alta resistencia con bordados oficiales.',
                price: 1200,
                category: 'Uniforme',
                stock: 50,
                imageUrl: 'https://m.media-amazon.com/images/I/51p4L3-yVlL._AC_SL1000_.jpg'
            },
            {
                name: 'Guantes de Sparring - Demo',
                description: 'Protección de manos oficial para competencia.',
                price: 450,
                category: 'Equipo',
                stock: 30,
                imageUrl: 'https://m.media-amazon.com/images/I/71w+D+e+G+L._AC_SL1500_.jpg'
            },
            {
                name: 'Espinilleras - Demo',
                description: 'Protector de tibia y empeine ergonómico.',
                price: 550,
                category: 'Equipo',
                stock: 25,
                imageUrl: 'https://m.media-amazon.com/images/I/61k+d+e+G+L._AC_SL1200_.jpg'
            },
            {
                name: 'Casco Protector - Demo',
                description: 'Casco homologado para torneos nacionales.',
                price: 800,
                category: 'Equipo',
                stock: 15,
                imageUrl: 'https://m.media-amazon.com/images/I/81k+d+e+G+L._AC_SL1500_.jpg'
            },
            {
                name: 'Cinturón Bordado - Demo',
                description: 'Cinturón personalizado con nombre y grado.',
                price: 300,
                category: 'Accesorios',
                stock: 100,
                imageUrl: 'https://m.media-amazon.com/images/I/91k+d+e+G+L._AC_SL1500_.jpg'
            }
        ];

        let added = 0;
        for (const p of productsData) {
            // Check existence by name AND clubId
            const exists = await productRepo.findOne({ where: { name: p.name, clubId: club.id } });
            if (!exists) {
                const product = productRepo.create({
                    ...p,
                    clubId: club.id,
                    isExclusive: false
                });
                await productRepo.save(product);
                added++;
            }
        }

        console.log(`🎉 Successfully added ${added} new products to "${club.name}".`);
        process.exit(0);

    } catch (error) {
        console.error('❌ Error in Force Seed:', error);
        process.exit(1);
    }
}

forceSeedProducts();

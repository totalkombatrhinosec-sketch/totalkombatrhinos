
import 'reflect-metadata';
import { AppDataSource } from '../config/database.config';
import { Club, PlanType } from '../entities/club.entity';
import { Product } from '../entities/product.entity';
import { User, UserRole } from '../entities/user.entity';

async function seedProducts() {
    try {
        console.log('🛒 Iniciando Seed de Productos...');
        await AppDataSource.initialize();

        const clubRepo = AppDataSource.getRepository(Club);
        const productRepo = AppDataSource.getRepository(Product);

        // 1. Target the Demo Club (from original seed) which 'Alumno 1' belongs to
        let club = await clubRepo.findOne({ where: { email: 'contacto@tkddemo.com' } });

        // Fallback to analytics club if demo not found
        if (!club) {
            club = await clubRepo.findOne({ where: { email: 'club1@analytics.test' } });
        }

        if (!club) {
            console.error('❌ Club 1 no encontrado. Ejecuta primero seed-analytics.');
            process.exit(1);
        }

        console.log(`📦 Club encontrado: ${club.name} (Plan actual: ${club.planType})`);

        // Upgrade to ELITE to allow Store Access
        club.planType = PlanType.ELITE;
        await clubRepo.save(club);
        console.log('✅ Club actualizado a ELITE (Acceso a Tienda habilitado)');

        // 2. Create Products
        const productsData = [
            {
                name: 'Dobok Oficial TKD',
                description: 'Uniforme completo de alta resistencia con bordados oficiales.',
                price: 1200,
                category: 'Uniforme',
                stock: 50,
                imageUrl: 'https://m.media-amazon.com/images/I/51p4L3-yVlL._AC_SL1000_.jpg'
            },
            {
                name: 'Guantes de Sparring',
                description: 'Protección de manos oficial para competencia.',
                price: 450,
                category: 'Equipo',
                stock: 30,
                imageUrl: 'https://m.media-amazon.com/images/I/71w+D+e+G+L._AC_SL1500_.jpg'
            },
            {
                name: 'Espinilleras',
                description: 'Protector de tibia y empeine ergonómico.',
                price: 550,
                category: 'Equipo',
                stock: 25,
                imageUrl: 'https://m.media-amazon.com/images/I/61k+d+e+G+L._AC_SL1200_.jpg'
            },
            {
                name: 'Casco Protector',
                description: 'Casco homologado para torneos nacionales.',
                price: 800,
                category: 'Equipo',
                stock: 15,
                imageUrl: 'https://m.media-amazon.com/images/I/81k+d+e+G+L._AC_SL1500_.jpg'
            },
            {
                name: 'Cinturón Bordado',
                description: 'Cinturón personalizado con nombre y grado.',
                price: 300,
                category: 'Accesorios',
                stock: 100,
                imageUrl: 'https://m.media-amazon.com/images/I/91k+d+e+G+L._AC_SL1500_.jpg'
            }
        ];

        console.log('🛍️ Insertando productos...');
        for (const p of productsData) {
            // Check if exists to avoid duplicates
            const exists = await productRepo.findOne({ where: { name: p.name, clubId: club.id } });
            if (!exists) {
                const product = productRepo.create({
                    ...p,
                    clubId: club.id,
                    isExclusive: false
                });
                await productRepo.save(product);
            }
        }

        console.log(`✅ Se han agregado ${productsData.length} productos al Club 1.`);
        process.exit(0);

    } catch (error) {
        console.error('❌ Error en Seed Productos:', error);
        process.exit(1);
    }
}

seedProducts();

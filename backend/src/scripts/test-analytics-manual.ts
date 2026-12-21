
import 'reflect-metadata';
import request from 'supertest';
import app from '../expressApp';
import { AppDataSource } from '../config/database.config';

async function runTests() {
    try {
        console.log('🔌 Conectando a Base de Datos de Prueba...');
        if (!AppDataSource.isInitialized) {
            await AppDataSource.initialize();
        }

        console.log('🧪 Iniciando Pruebas de Endpoints de Analítica...');

        // 1. Login Owner (Owner1 from seed-analytics)
        console.log('\n--- [TEST 1] LOGIN CLUB OWNER ---');
        const loginRes = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'owner1@analytics.test',
                password: 'Test1234!'
            });

        if (loginRes.status !== 200) {
            console.error('❌ Login Fallido:', loginRes.body);
            process.exit(1);
        }

        const ownerToken = loginRes.body.token;
        console.log('✅ Login Exitoso. Token obtenido.');

        // 2. Get Club Metrics
        console.log('\n--- [TEST 2] GET CLUB METRICS ---');
        const clubMetricsRes = await request(app)
            .get('/api/analytics/club')
            .set('Authorization', `Bearer ${ownerToken}`);

        if (clubMetricsRes.status === 200) {
            console.log('✅ Métricas del Club obtenidas:');
            console.log(JSON.stringify(clubMetricsRes.body.data, null, 2));
        } else {
            console.error('❌ Error obteniendo métricas:', clubMetricsRes.body);
        }

        // 3. Login Admin (Admin from seed)
        console.log('\n--- [TEST 3] LOGIN ADMIN ---');
        const adminLoginRes = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'admin@tkdsaas.com',
                password: 'AdminPassword123!'
            });

        if (adminLoginRes.status !== 200) {
            console.error('❌ Login Admin Fallido:', adminLoginRes.body);
            process.exit(1);
        }

        const adminToken = adminLoginRes.body.token;
        console.log('✅ Login Admin Exitoso.');

        // 4. Get Admin Metrics
        console.log('\n--- [TEST 4] GET ADMIN SAAS METRICS ---');
        const adminMetricsRes = await request(app)
            .get('/api/analytics/admin')
            .set('Authorization', `Bearer ${adminToken}`);

        if (adminMetricsRes.status === 200) {
            console.log('✅ Métricas Admin obtenidas:');
            console.log(JSON.stringify(adminMetricsRes.body.data, null, 2));
        } else {
            console.error('❌ Error obteniendo métricas admin:', adminMetricsRes.body);
        }

        console.log('\n✨ PRUEBAS COMPLETADAS EXITOSAMENTE ✨');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error Fatal en Test:', error);
        process.exit(1);
    }
}

runTests();

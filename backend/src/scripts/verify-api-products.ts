
import axios from 'axios';

const API_URL = 'http://localhost:4000/api';

async function verifyProductsApi() {
    try {
        console.log('🔐 Logging in as "Alumno 1"...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'alumno1@demo.test', // Assuming this is the email, from seed-analytics.ts
            password: 'password123'
        });

        const token = loginRes.data.data.accessToken;
        const user = loginRes.data.data.user;
        console.log(`✅ Login successful for ${user.firstName}. Club ID: ${user.clubId}`);

        console.log('🛒 Fetching products...');
        const productsRes = await axios.get(`${API_URL}/products`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        if (productsRes.data.success) {
            console.log(`✅ Success! Found ${productsRes.data.data.length} products.`);
            productsRes.data.data.forEach((p: any) => console.log(`- ${p.name} ($${p.price})`));
        } else {
            console.error('❌ Failed to get products:', productsRes.data);
        }

    } catch (error: any) {
        console.error('❌ Error details:', error.response ? error.response.data : error.message);
        if (error.response?.data?.message === 'Credenciales inválidas') {
            // Try explicit demo email if analytics email fails
            console.log('⚠️ Trying alternate email...');
            // Need to know the exact email of Alumno 1. 
            // seed-analytics creates `student${i}@test.com` for club 1 etc.
        }
    }
}

// I need to know the actual email of "Alumno 1".
// In seed-analytics:
// Club 1 is created.
// Users are created.
// Let's first search for Alumno 1's email in the DB.

import { AppDataSource } from '../config/database.config';
import { User } from '../entities/user.entity';

async function findUserAndTest() {
    await AppDataSource.initialize();
    const userRepo = AppDataSource.getRepository(User);
    const user = await userRepo.findOne({ where: { firstName: 'Alumno 1' } });

    if (!user) {
        console.error('❌ User "Alumno 1" not found for testing.');
        process.exit(1);
    }

    console.log(`👤 Found user: ${user.email}`);

    // Now test API
    try {
        console.log('🔐 Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: user.email,
            password: 'password123' // Default password in seeds
        });

        const token = loginRes.data.data.accessToken;
        const loggedInUser = loginRes.data.data.user;
        console.log(`✅ Login successful. Token obtained.`);
        console.log(`   User Club ID in response: ${loggedInUser.clubId}`);

        console.log('🛒 Fetching products...');
        const productsRes = await axios.get(`${API_URL}/products`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log(`✅ Products API Response: ${productsRes.data.data.length} items.`);
        productsRes.data.data.forEach((p: any) => console.log(`   - ${p.name}`));

    } catch (error: any) {
        console.error('❌ API Error:', error.response ? error.response.data : error.message);
    }

    process.exit(0);
}

findUserAndTest();

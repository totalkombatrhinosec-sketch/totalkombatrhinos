
const http = require('http');

const userEmail = 'alumno1@tkddemo.com';
const passwords = ['password123'];

function tryLogin(index) {
    if (index >= passwords.length) {
        console.error('❌ All passwords failed.');
        return;
    }

    const password = passwords[index];
    console.log(`🔐 Trying password: ${password}`);

    const loginData = JSON.stringify({
        email: userEmail,
        password: password
    });

    const loginOptions = {
        hostname: 'localhost',
        port: 4000,
        path: '/api/auth/login',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': loginData.length
        }
    };

    const req = http.request(loginOptions, (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
            if (res.statusCode === 200 || res.statusCode === 201) {
                const response = JSON.parse(data);
                const token = response.data.accessToken;
                console.log('✅ Login successful!');
                console.log(`User Data via API: ClubID=${response.data.user.clubId}`);
                console.log(`Token: ${token.substring(0, 20)}...`);
                fetchProducts(token);
            } else {
                console.log(`❌ Failed with ${res.statusCode}.`);
                tryLogin(index + 1);
            }
        });
    });

    req.on('error', (e) => {
        console.error(`Problem: ${e.message}`);
    });

    req.write(loginData);
    req.end();
}

function fetchProducts(token) {
    const options = {
        hostname: 'localhost',
        port: 4000,
        path: '/api/payments',
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    };

    const req = http.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
            if (res.statusCode === 200) {
                const response = JSON.parse(data);
                if (response.data && response.data.length > 0) {
                    console.log(`✅ Success! Found ${response.data.length} payments.`);
                } else {
                    console.log('⚠️ Payments array is empty via API.');
                }
            } else {
                console.error('❌ Get Payments failed:', res.statusCode, data);
            }
        });
    });

    req.end();
}

tryLogin(0);

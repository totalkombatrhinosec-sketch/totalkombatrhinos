
import bcrypt from 'bcrypt';

async function verify() {
    const password = 'AdminPassword123!';
    const hash = '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW';

    const match = await bcrypt.compare(password, hash);
    console.log(`Password matches hash: ${match}`);

    if (!match) {
        const newHash = await bcrypt.hash(password, 12);
        console.log(`Correct hash for '${password}': ${newHash}`);
    }
}

verify();

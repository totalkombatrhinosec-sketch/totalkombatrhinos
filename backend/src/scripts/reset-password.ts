
import 'reflect-metadata';
import { AppDataSource } from '../config/database.config';
import { User } from '../entities/user.entity';
import bcrypt from 'bcrypt';

async function resetPassword() {
    try {
        await AppDataSource.initialize();
        const userRepo = AppDataSource.getRepository(User);
        const user = await userRepo.findOne({ where: { firstName: 'Alumno 1' } });

        if (!user) {
            console.error('User not found');
            process.exit(1);
        }

        const newPassword = await bcrypt.hash('password123', 10);
        user.password = newPassword;
        await userRepo.save(user); // Triggers subscribers if any? No, just saves.

        console.log(`✅ Password for ${user.email} reset to "password123"`);
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

resetPassword();

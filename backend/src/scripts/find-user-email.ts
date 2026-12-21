
import 'reflect-metadata';
import { AppDataSource } from '../config/database.config';
import { User } from '../entities/user.entity';

async function findUser() {
    try {
        await AppDataSource.initialize();
        const userRepo = AppDataSource.getRepository(User);
        const user = await userRepo.findOne({ where: { firstName: 'Alumno 1' } });

        if (user) {
            console.log(`FOUND_EMAIL: ${user.email}`);
            console.log(`FOUND_CLUB_ID: ${user.clubId}`);
        } else {
            console.log('USER_NOT_FOUND');
        }
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

findUser();

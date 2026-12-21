import 'reflect-metadata';
import { AppDataSource } from './config/database.config';
import { envConfig } from './config/env.config';
import app from './expressApp';

async function bootstrap(): Promise<void> {
    try {
        // Initialize database connection
        await AppDataSource.initialize();
        console.log('✅ Base de datos conectada exitosamente');

        // Start HTTP server
        app.listen(envConfig.port, () => {
            console.log(`🚀 Servidor corriendo en http://localhost:${envConfig.port}`);
            console.log(`📍 Entorno: ${envConfig.nodeEnv}`);
            console.log(`🔗 Frontend URL: ${envConfig.frontendUrl}`);
        });
    } catch (error) {
        console.error('❌ Error al iniciar el servidor:', error);
        process.exit(1);
    }
}

bootstrap();

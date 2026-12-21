
import * as fs from 'fs';
import * as path from 'path';

const modules = [
    'users',
    'clubs',
    'students',
    'attendance',
    'payments',
    'points',
    'ranking',
    'ecommerce',
    'courses',
    'events',
    'subscriptions'
];

const baseDir = path.join(__dirname, '..', 'modules');

if (!fs.existsSync(baseDir)) {
    fs.mkdirSync(baseDir);
}

modules.forEach(moduleName => {
    const moduleDir = path.join(baseDir, moduleName);
    if (!fs.existsSync(moduleDir)) {
        fs.mkdirSync(moduleDir);
        console.log(`Created directory: ${moduleDir}`);
    }

    const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
    const className = capitalize(moduleName);

    // Controller
    const controllerContent = `import { Request, Response } from 'express';
import { ${className}Service } from './${moduleName}.service';

export class ${className}Controller {
    private service: ${className}Service;

    constructor() {
        this.service = new ${className}Service();
    }

    // TODO: Implement controller methods
}
`;
    fs.writeFileSync(path.join(moduleDir, `${moduleName}.controller.ts`), controllerContent);

    // Service
    const serviceContent = `import { AppDataSource } from '../../config/database.config';

export class ${className}Service {
    // TODO: Implement service methods
}
`;
    fs.writeFileSync(path.join(moduleDir, `${moduleName}.service.ts`), serviceContent);

    // DTO
    const dtoContent = `import { IsString, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';

export class Create${className.slice(0, -1)}Dto {
    // TODO: Add properties
}

export class Update${className.slice(0, -1)}Dto {
    // TODO: Add properties
}
`;
    fs.writeFileSync(path.join(moduleDir, `${moduleName}.dto.ts`), dtoContent);

    // Router
    const routerContent = `import { Router } from 'express';
import { ${className}Controller } from './${moduleName}.controller';
// import { verifyToken, requireRole } from '../../middlewares/auth.middleware';

const router = Router();
const controller = new ${className}Controller();

// TODO: Define routes
// router.get('/', controller.getAll);

export default router;
`;
    fs.writeFileSync(path.join(moduleDir, `${moduleName}.router.ts`), routerContent);

    console.log(`Generated boilerplate for ${moduleName}`);
});

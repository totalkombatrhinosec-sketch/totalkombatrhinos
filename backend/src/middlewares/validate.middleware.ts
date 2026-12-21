import { NextFunction, Request, Response } from 'express';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

export function validateBody<T extends object>(DtoClass: new () => T) {
    return async (req: Request, res: Response, next: NextFunction) => {
        const dto = plainToInstance(DtoClass, req.body || {});
        const errors = await validate(dto, {
            whitelist: true,
            forbidUnknownValues: false,
        });

        if (errors.length > 0) {
            const messages = errors
                .map((err) =>
                    err.constraints ? Object.values(err.constraints).join(', ') : 'Campo inválido'
                )
                .join('; ');
            return res.status(400).json({ success: false, message: messages });
        }

        req.body = dto;
        return next();
    };
}

import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, Matches, MinLength } from 'class-validator';
import { UserRole } from '../../entities/user.entity';

export class RegisterDto {
    @IsEmail({}, { message: 'Debe ser un email válido' })
    @IsNotEmpty({ message: 'El email es obligatorio' })
    email: string;

    @IsString()
    @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
    @Matches(/[A-Z]/, { message: 'La contraseña debe contener al menos una mayúscula' })
    @Matches(/[0-9]/, { message: 'La contraseña debe contener al menos un número' })
    @Matches(/[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/~`]/, {
        message: 'La contraseña debe contener al menos un símbolo especial',
    })
    password: string;

    @IsString()
    @IsNotEmpty({ message: 'El nombre es obligatorio' })
    firstName: string;

    @IsString()
    @IsNotEmpty({ message: 'El apellido es obligatorio' })
    lastName: string;

    @IsEnum(UserRole, { message: 'Rol inválido' })
    @IsOptional()
    role?: UserRole;

    @IsString()
    @IsOptional()
    clubId?: string;
}

export class LoginDto {
    @IsEmail({}, { message: 'Debe ser un email válido' })
    @IsNotEmpty({ message: 'El email es obligatorio' })
    email: string;

    @IsString()
    @IsNotEmpty({ message: 'La contraseña es obligatoria' })
    password: string;
}

export class RefreshTokenDto {
    @IsString()
    @IsNotEmpty({ message: 'El refresh token es obligatorio' })
    refreshToken: string;
}

export class ForgotPasswordDto {
    @IsEmail({}, { message: 'Debe ser un email válido' })
    @IsNotEmpty({ message: 'El email es obligatorio' })
    email: string;
}

export class ResetPasswordDto {
    @IsString()
    @IsNotEmpty({ message: 'El token es obligatorio' })
    token: string;

    @IsString()
    @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
    @Matches(/[A-Z]/, { message: 'La contraseña debe contener al menos una mayúscula' })
    @Matches(/[0-9]/, { message: 'La contraseña debe contener al menos un número' })
    @Matches(/[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/~`]/, {
        message: 'La contraseña debe contener al menos un símbolo especial',
    })
    newPassword: string;
}

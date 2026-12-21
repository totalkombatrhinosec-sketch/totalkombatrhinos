import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateStoreSettingsDto {
    @IsBoolean()
    @IsOptional()
    payphoneEnabled?: boolean;

    @IsString()
    @IsOptional()
    payphoneStoreId?: string;

    @IsString()
    @IsOptional()
    payphoneToken?: string;

    @IsBoolean()
    @IsOptional()
    cashEnabled?: boolean;

    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    categories?: string[];

    @IsBoolean()
    @IsOptional()
    hideOutOfStock?: boolean;

    @IsBoolean()
    @IsOptional()
    allowReservations?: boolean;
}

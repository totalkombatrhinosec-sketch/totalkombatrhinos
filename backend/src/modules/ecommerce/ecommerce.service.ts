import { AppDataSource } from '../../config/database.config';
import { DEFAULT_STORE_CATEGORIES, StoreSettings } from '../../entities/store-settings.entity';
import { Order, OrderStatus } from '../../entities/order.entity';
import { OrdersService } from '../orders/orders.service';
import { AppError } from '../../utils/app-error';
import { UpdateStoreSettingsDto } from './ecommerce.dto';

export class EcommerceService {
    private settingsRepo = AppDataSource.getRepository(StoreSettings);

    async getSettings(clubId: string, includeSecrets: boolean = false): Promise<Partial<StoreSettings>> {
        let settings = await this.settingsRepo.findOne({ where: { clubId } });

        if (!settings) {
            settings = this.settingsRepo.create({
                clubId,
                payphoneEnabled: false,
                payphoneStoreId: '',
                payphoneToken: '',
                cashEnabled: true,
                categories: [...DEFAULT_STORE_CATEGORIES],
                hideOutOfStock: true,
                allowReservations: false,
            });
            settings = await this.settingsRepo.save(settings);
        }

        if (!includeSecrets) {
            const { payphoneToken, ...publicSettings } = settings;
            return publicSettings;
        }

        return settings;
    }

    async updateSettings(clubId: string, dto: UpdateStoreSettingsDto): Promise<StoreSettings> {
        let settings = await this.settingsRepo.findOne({ where: { clubId } });

        if (!settings) {
            settings = this.settingsRepo.create({
                clubId,
                payphoneEnabled: false,
                payphoneStoreId: '',
                payphoneToken: '',
                cashEnabled: true,
                categories: [...DEFAULT_STORE_CATEGORIES],
                hideOutOfStock: true,
                allowReservations: false,
            });
        }

        if (dto.payphoneEnabled !== undefined) settings.payphoneEnabled = dto.payphoneEnabled;
        if (dto.payphoneStoreId !== undefined) settings.payphoneStoreId = dto.payphoneStoreId.trim();
        if (dto.payphoneToken !== undefined) settings.payphoneToken = dto.payphoneToken.trim();
        if (dto.cashEnabled !== undefined) settings.cashEnabled = dto.cashEnabled;
        if (dto.categories !== undefined) {
            const normalized = Array.from(
                new Set(dto.categories.map((c) => c.trim()).filter(Boolean))
            );
            settings.categories = normalized;
        }
        if (dto.hideOutOfStock !== undefined) settings.hideOutOfStock = dto.hideOutOfStock;
        if (dto.allowReservations !== undefined) settings.allowReservations = dto.allowReservations;

        return await this.settingsRepo.save(settings);
    }

    async preparePayphonePayment(clubId: string, orderId: string) {
        const settings = await this.settingsRepo.findOne({ where: { clubId } });
        if (!settings || !settings.payphoneEnabled || !settings.payphoneStoreId || !settings.payphoneToken) {
            throw new AppError('PayPhone no está configurado o habilitado para este club', 400);
        }

        const order = await AppDataSource.getRepository(Order).findOne({ where: { id: orderId, clubId } });
        if (!order) throw new AppError('Orden no encontrada', 404);
        if (order.status !== OrderStatus.PENDING) throw new AppError('La orden no está pendiente de pago', 400);

        const amountCents = Math.round(Number(order.totalAmount) * 100);
        return {
            storeId: settings.payphoneStoreId,
            amount: amountCents,
            amountWithoutTax: amountCents,
            clientTransactionId: order.id,
            currency: 'USD',
        };
    }

    async confirmPayphonePayment(clubId: string, orderId: string, transactionId: string) {
        const settings = await this.settingsRepo.findOne({ where: { clubId } });
        if (!settings || !settings.payphoneToken) {
            throw new AppError('PayPhone no está configurado para este club', 400);
        }

        const response = await fetch('https://pay.payphonetodoesposible.com/api/button/V2/Confirm', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${settings.payphoneToken}`,
            },
            body: JSON.stringify({
                id: Number(transactionId),
                clientTxId: orderId,
            }),
        });

        const result: any = await response.json();
        if (!response.ok || result?.transactionStatus !== 'Approved') {
            throw new AppError(result?.message || 'Pago PayPhone no aprobado', 400);
        }

        const ordersService = new OrdersService();
        return await ordersService.confirmPayment(orderId, clubId);
    }
}

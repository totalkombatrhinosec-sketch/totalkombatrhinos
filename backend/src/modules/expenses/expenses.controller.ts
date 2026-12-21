import { Request, Response } from 'express';
import { AppDataSource } from '../../config/database.config';
import { Expense } from '../../entities/expense.entity';

export class ExpensesController {
    getAll = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const expenses = await AppDataSource.getRepository(Expense).find({
                where: { clubId },
                order: { date: 'DESC', createdAt: 'DESC' },
            });
            res.json({ success: true, data: expenses });
        } catch (error) {
            console.error('Error fetching expenses:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    create = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const { date, category, description, receipt, amount } = req.body;
            if (!description || amount === undefined) {
                return res.status(400).json({ success: false, message: 'Descripción y monto son obligatorios' });
            }

            const repo = AppDataSource.getRepository(Expense);
            const expense = repo.create({
                clubId,
                date: date ? new Date(date) : new Date(),
                category: category || 'General',
                description: String(description).trim(),
                receipt: receipt ? String(receipt).trim() : undefined,
                amount: Number(amount),
            });

            const saved = await repo.save(expense);
            res.status(201).json({ success: true, data: saved });
        } catch (error) {
            console.error('Error creating expense:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    };

    remove = async (req: Request, res: Response) => {
        try {
            const clubId = (req as any).user.clubId;
            const id = req.params.id as string;
            const repo = AppDataSource.getRepository(Expense);
            const expense = await repo.findOne({ where: { id, clubId } });
            if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });

            await repo.remove(expense);
            res.json({ success: true, message: 'Expense deleted' });
        } catch (error) {
            console.error('Error deleting expense:', error);
            res.status(500).json({ success: false, message: 'Server error' });
        }
    };
}

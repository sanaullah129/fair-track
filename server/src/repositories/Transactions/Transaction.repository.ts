import { ITransactionModel, TransactionType } from "../../models/IModels";
import TransactionModel from "../../models/Transaction.model";
import CategoryModel from "../../models/Category.model";
import { escapeRegex } from "../../helpers/ownership";
import type { ClientSession } from "mongoose";

export interface TransactionTotals {
    credit: number;
    debit: number;
}

class TransactionRepository {
    constructor() {}

    public async findTransactionById(id: string): Promise<ITransactionModel | null> {
        const transaction = await TransactionModel.findOne({ _id: id, deletedAt: null });
        return transaction;
    }

    public async findTransactionsByUserProfile(
        userId: string, 
        profileId: string,
        page: number = 1,
        limit: number = 10,
        search?: string
    ): Promise<{ transactions: ITransactionModel[]; total: number; totals: TransactionTotals }> {
        const skip = (page - 1) * limit;
        const searchTerm = search?.trim();
        let searchFilter = {};
        if (searchTerm) {
            const pattern = escapeRegex(searchTerm);
            const matchingCategories = await CategoryModel.find({
                userId,
                name: { $regex: pattern, $options: "i" },
                deletedAt: null,
            }).select("_id").lean();

            searchFilter = {
                $or: [
                    { category: { $regex: pattern, $options: "i" } },
                    { category: { $in: matchingCategories.map((category) => category._id.toString()) } },
                    { note: { $regex: pattern, $options: "i" } },
                ],
            };
        }
        const filter = { userId, profileId, deletedAt: null, ...searchFilter };
        const [transactions, total, sums] = await Promise.all([
            TransactionModel.find(filter)
                .sort({ date: -1, _id: -1 })
                .skip(skip)
                .limit(limit),
            TransactionModel.countDocuments(filter),
            // Credit/debit sums over every matching transaction, not just this page.
            TransactionModel.aggregate<{ _id: string; sum: number }>([
                { $match: filter },
                { $group: { _id: "$type", sum: { $sum: "$amount" } } },
            ]),
        ]);
        const totals: TransactionTotals = {
            credit: sums.find((row) => row._id === TransactionType.CREDIT)?.sum ?? 0,
            debit: sums.find((row) => row._id === TransactionType.DEBIT)?.sum ?? 0,
        };
        return { transactions, total, totals };
    }

    public async findTransactionsByUserAndCategory(
        userId: string,
        categoryId: string
    ): Promise<ITransactionModel[]> {
        const transactions = await TransactionModel.find({
            userId,
            category: categoryId,
            deletedAt: null,
        }).sort({ date: -1 });
        return transactions;
    }

    public async findTransactionsByUserAndType(
        userId: string,
        type: TransactionType
    ): Promise<ITransactionModel[]> {
        const transactions = await TransactionModel.find({
            userId,
            type,
            deletedAt: null,
        }).sort({ date: -1 });
        return transactions;
    }

    public async findTransactionsByUserAndDateRange(
        userId: string,
        startDate: Date,
        endDate: Date
    ): Promise<ITransactionModel[]> {
        const transactions = await TransactionModel.find({
            userId,
            date: {
                $gte: startDate,
                $lte: endDate,
            },
            deletedAt: null,
        }).sort({ date: -1 });
        return transactions;
    }

    public async createTransaction(
        transactionData: Partial<ITransactionModel>
    ): Promise<ITransactionModel> {
        const newTransaction = new TransactionModel(transactionData);
        const savedTransaction = await newTransaction.save();
        return savedTransaction.toObject();
    }

    public async updateTransaction(
        transactionId: string,
        userId: string,
        transactionData: Partial<ITransactionModel>
    ): Promise<ITransactionModel | null> {
        const allowedUpdateFields: Partial<ITransactionModel> = {};

        if (typeof transactionData.amount === "number") {
            allowedUpdateFields.amount = transactionData.amount;
        }
        if (transactionData.date) {
            allowedUpdateFields.date = transactionData.date;
        }
        if (transactionData.note !== undefined) {
            allowedUpdateFields.note = transactionData.note;
        }
        if (transactionData.type) {
            allowedUpdateFields.type = transactionData.type;
        }
        if (transactionData.category) {
            allowedUpdateFields.category = transactionData.category;
        }

        const updatedTransaction = await TransactionModel.findOneAndUpdate(
            { _id: transactionId, userId, deletedAt: null },
            allowedUpdateFields,
            { returnDocument: 'after', runValidators: true }
        );

        return updatedTransaction;
    }

    public async deleteTransaction(id: string, userId: string): Promise<ITransactionModel | null> {
        const deletedTransaction = await TransactionModel.findOneAndUpdate(
            { _id: id, userId, deletedAt: null },
            {
                deletedAt: new Date(),
                deletedBy: userId,
            },
            { returnDocument: 'after' }
        );
        return deletedTransaction;
    }

    public async updateTransactionProfile(
        oldProfileId: string,
        newProfileId: string,
        userId: string,
        session?: ClientSession
    ): Promise<{ modifiedCount: number }> {
        const result = await TransactionModel.updateMany(
            { profileId: oldProfileId, userId, deletedAt: null },
            { profileId: newProfileId },
            { session }
        );
        return { modifiedCount: result.modifiedCount };
    }
}

export default TransactionRepository;

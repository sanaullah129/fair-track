import { ITransactionModel, TransactionType } from "../../models/IModels";
import TransactionModel from "../../models/Transaction.model";
import CategoryModel from "../../models/Category.model";

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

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
    ): Promise<{ transactions: ITransactionModel[]; total: number }> {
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
        const [transactions, total] = await Promise.all([
            TransactionModel.find(filter)
                .sort({ date: -1 })
                .skip(skip)
                .limit(limit),
            TransactionModel.countDocuments(filter)
        ]);
        return { transactions, total };
    }

    public async findTransactionsByUserAndCategory(
        userId: string,
        categoryId: string
    ): Promise<ITransactionModel[]> {
        const transactions = await TransactionModel.find({
            userId,
            categoryId,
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
            { new: true }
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
            { new: true }
        );
        return deletedTransaction;
    }

    public async updateTransactionProfile(
        oldProfileId: string,
        newProfileId: string,
        userId: string
    ): Promise<{ modifiedCount: number }> {
        const result = await TransactionModel.updateMany(
            { profileId: oldProfileId, userId, deletedAt: null },
            { profileId: newProfileId }
        );
        return { modifiedCount: result.modifiedCount };
    }
}

export default TransactionRepository;

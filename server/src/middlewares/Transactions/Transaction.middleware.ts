import { Request, Response } from "express";
import { ITransactionModel } from "../../models/IModels";
import TransactionController from "../../controllers/Transactions/Transaction.controller";
import logger from "../../configs/loggerConfig";
import { validateCreateTransactionData, validateUpdateTransactionData } from "./validations";
import { ensureSameUser, isOwnedBy, requireObjectIdParam, requireUserId } from "../../helpers/ownership";

class TransactionMiddleware {
    private transactionController = new TransactionController();

    public createTransaction = async (
        req: Request,
        res: Response,
    ): Promise<void> => {
        try {
            logger.info("Create transaction request received");
            const userId = requireUserId(req, res);
            if (!userId) return;
            const { amount, type, category, profileId, note, date } = (req.body || {}) as any;

            // userId always comes from the token; a body userId is ignored.
            const transactionData = {
                amount,
                type,
                userId,
                category: typeof category === "string" ? category.trim() : category,
                profileId,
                note,
                date: date ? new Date(date) : undefined,
                createdBy: userId,
                updatedBy: userId,
            } as Partial<ITransactionModel>;

            if (!validateCreateTransactionData(transactionData)) {
                logger.warn({ userId, category }, "Invalid transaction data");
                res.status(400).json({ message: "Invalid transaction data" });
                return;
            }

            const newTransaction = await this.transactionController.createTransaction(transactionData);
            if (!newTransaction) {
                res.status(404).json({ message: "Profile not found" });
                return;
            }

            logger.info({ transactionId: (newTransaction as any)._id }, "Transaction created successfully");
            res.status(201).json({
                message: "Transaction created successfully",
                transaction: newTransaction,
            });
        } catch (error: any) {
            logger.error(
                { error: error.message },
                "Error in create transaction middleware"
            );
            res.status(500).json({
                message: "Internal server error",
                error: error.message,
            });
        }
    }

    public async getTransaction(
        req: Request,
        res: Response,
    ): Promise<void> {
        try {
            logger.info("Get transaction request received");
            const userId = requireUserId(req, res);
            if (!userId) return;
            const id = requireObjectIdParam(res, req.params.id, "transaction ID");
            if (!id) return;

            const transaction = await this.transactionController.getTransaction(id);
            if (!isOwnedBy(transaction, userId)) {
                logger.warn({ transactionId: id }, "Transaction not found");
                res.status(404).json({ message: "Transaction not found" });
                return;
            }

            logger.info({ transactionId: id }, "Transaction fetched successfully");
            res.status(200).json({
                message: "Transaction fetched successfully",
                transaction,
            });
        } catch (error: any) {
            logger.error(
                { error: error.message },
                "Error in get transaction middleware"
            );
            res.status(500).json({
                message: "Internal server error",
                error: error.message,
            });
        }
    }

    public async getTransactionsByUserProfile(
        req: Request,
        res: Response,
    ): Promise<void> {
        try {
            logger.info("Get transactions by user and profile request received");
            const { userId, profileId } = req.params;
            const page = Math.max(1, parseInt(req.query.page as string) || 1);
            const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 10));
            const search = typeof req.query.search === "string" ? req.query.search.trim() : undefined;

            if (!ensureSameUser(req, res, userId)) return;
            if (!profileId || Array.isArray(profileId)) {
                logger.warn("Profile ID not provided");
                res.status(400).json({ message: "Profile ID is required" });
                return;
            }

            const { transactions, total, totals } = await this.transactionController.getTransactionsByUserProfile(
                userId as string, 
                profileId as string,
                page,
                limit,
                search
            );

            logger.info({ userId, profileId, page, limit, search, total }, "Transactions fetched successfully");
            res.status(200).json({
                message: "Transactions fetched successfully",
                transactions,
                // Sums across all pages (respecting the search filter).
                totals,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit),
                },
            });
        } catch (error: any) {
            logger.error(
                { error: error.message },
                "Error in get transactions middleware"
            );
            res.status(500).json({
                message: "Internal server error",
                error: error.message,
            });
        }
    }

    public async getTransactionsByUserAndCategory(
        req: Request,
        res: Response,
    ): Promise<void> {
        try {
            logger.info("Get transactions by user and category request received");
            const { userId, categoryId } = req.params;

            if (!ensureSameUser(req, res, userId)) return;
            if (!categoryId || Array.isArray(categoryId)) {
                logger.warn("Category ID not provided");
                res.status(400).json({ message: "Category ID is required" });
                return;
            }

            const transactions = await this.transactionController.getTransactionsByUserAndCategory(userId as string, categoryId as string);

            logger.info({ userId, categoryId }, "Transactions fetched successfully");
            res.status(200).json({
                message: "Transactions fetched successfully",
                transactions,
            });
        } catch (error: any) {
            logger.error(
                { error: error.message },
                "Error in get transactions middleware"
            );
            res.status(500).json({
                message: "Internal server error",
                error: error.message,
            });
        }
    }

    public async getTransactionsByUserAndType(
        req: Request,
        res: Response,
    ): Promise<void> {
        try {
            logger.info("Get transactions by user and type request received");
            const { userId, type } = req.params;

            if (!ensureSameUser(req, res, userId)) return;
            if (!type || Array.isArray(type)) {
                logger.warn("Type not provided");
                res.status(400).json({ message: "Type is required" });
                return;
            }

            const transactions = await this.transactionController.getTransactionsByUserAndType(userId as string, type as string);

            logger.info({ userId, type }, "Transactions fetched successfully");
            res.status(200).json({
                message: "Transactions fetched successfully",
                transactions,
            });
        } catch (error: any) {
            logger.error(
                { error: error.message },
                "Error in get transactions middleware"
            );
            res.status(500).json({
                message: "Internal server error",
                error: error.message,
            });
        }
    }

    public async getTransactionsByUserAndDateRange(
        req: Request,
        res: Response,
    ): Promise<void> {
        try {
            logger.info("Get transactions by user and date range request received");
            const userId = requireUserId(req, res);
            if (!userId) return;
            const { startDate, endDate } = req.query;

            // userId in the query is optional (kept for existing clients) but must be the caller.
            if (req.query.userId !== undefined && !ensureSameUser(req, res, req.query.userId)) return;

            if (typeof startDate !== "string" || typeof endDate !== "string") {
                logger.warn("startDate or endDate not provided");
                res.status(400).json({ message: "startDate and endDate are required" });
                return;
            }

            const start = new Date(startDate as string);
            const end = new Date(endDate as string);

            if (isNaN(start.getTime()) || isNaN(end.getTime())) {
                logger.warn("Invalid date format");
                res.status(400).json({ message: "Invalid date format" });
                return;
            }

            const transactions = await this.transactionController.getTransactionsByUserAndDateRange(
                userId,
                start,
                end
            );

            logger.info({ userId, startDate, endDate }, "Transactions fetched successfully");
            res.status(200).json({
                message: "Transactions fetched successfully",
                transactions,
            });
        } catch (error: any) {
            logger.error(
                { error: error.message },
                "Error in get transactions middleware"
            );
            res.status(500).json({
                message: "Internal server error",
                error: error.message,
            });
        }
    }

    public async updateTransaction(
        req: Request,
        res: Response,
    ): Promise<void> {
        try {
            logger.info("Update transaction request received");
            const { transactionId } = req.params;
            const userId = req.user?.userId;
            const { amount, type, note, date, category } = (req.body || {}) as Partial<ITransactionModel>;

            if (!requireObjectIdParam(res, transactionId, "transaction ID")) return;

            if (!userId) {
                logger.warn({ transactionId }, "Unauthorized update transaction attempt");
                res.status(401).json({ message: "Unauthorized" });
                return;
            }

            const transactionData = {
                amount,
                type,
                note,
                category,
                date: date ? new Date(date) : undefined,
                updatedBy: userId,
            } as Partial<ITransactionModel>;

            if (!validateUpdateTransactionData(transactionData)) {
                logger.warn({ transactionId }, "Invalid update data");
                res.status(400).json({ message: "Invalid transaction data" });
                return;
            }

            const updatedTransaction = await this.transactionController.updateTransaction(
                transactionId as string,
                userId,
                transactionData
            );

            if (!updatedTransaction) {
                logger.warn({ transactionId }, "Transaction not found");
                res.status(404).json({ message: "Transaction not found" });
                return;
            }

            logger.info({ transactionId }, "Transaction updated successfully");
            res.status(200).json({
                message: "Transaction updated successfully",
                transaction: updatedTransaction,
            });
        } catch (error: any) {
            logger.error(
                { error: error.message },
                "Error in update transaction middleware"
            );
            res.status(500).json({
                message: "Internal server error",
                error: error.message,
            });
        }
    }

    public async deleteTransaction(
        req: Request,
        res: Response,
    ): Promise<void> {
        try {
            logger.info("Delete transaction request received");
            const { id: transactionId } = req.params;
            const deletedBy = req.user?.userId;

            if (!requireObjectIdParam(res, transactionId, "transaction ID")) return;

            if (!deletedBy) {
                logger.warn({ transactionId }, "Unauthorized delete transaction attempt");
                res.status(401).json({ message: "Unauthorized" });
                return;
            }

            const deletedTransaction = await this.transactionController.deleteTransaction(
                transactionId as string,
                deletedBy
            );

            if (!deletedTransaction) {
                logger.warn({ transactionId }, "Transaction not found");
                res.status(404).json({ message: "Transaction not found" });
                return;
            }

            logger.info({ transactionId }, "Transaction deleted successfully");
            res.status(200).json({
                message: "Transaction deleted successfully",
                transaction: deletedTransaction,
            });
        } catch (error: any) {
            logger.error(
                { error: error.message },
                "Error in delete transaction middleware"
            );
            res.status(500).json({
                message: "Internal server error",
                error: error.message,
            });
        }
    }
}

export default TransactionMiddleware;

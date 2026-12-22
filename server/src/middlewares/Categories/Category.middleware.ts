import { Request, Response } from "express";
import { ICategoryModel } from "../../models/IModels";
import CategoryController from "../../controllers/Categories/Category.controller";
import logger from "../../configs/loggerConfig";
import { validateCreateCategoryData, validateUpdateCategoryData } from "./validations";
import {
    ensureSameUser,
    isDuplicateKeyError,
    isOwnedBy,
    requireObjectIdParam,
    requireUserId,
} from "../../helpers/ownership";

class CategoryMiddleware {
    private categoryController = new CategoryController();

    private sendError(res: Response, error: any, context: string): void {
        if (isDuplicateKeyError(error)) {
            res.status(409).json({ message: "Category already exists" });
            return;
        }
        logger.error({ error: error.message }, `Error in ${context} middleware`);
        res.status(500).json({
            message: "Internal server error",
            error: error.message,
        });
    }

    /** Loads a category by id param and checks it belongs to the caller; sends 400/404 otherwise. */
    private async loadOwnedCategory(req: Request, res: Response, userId: string): Promise<ICategoryModel | null> {
        const id = requireObjectIdParam(res, req.params.id, "category ID");
        if (!id) return null;

        const category = await this.categoryController.getCategory(id);
        if (!isOwnedBy(category, userId)) {
            logger.warn({ categoryId: id, userId }, "Category not found");
            res.status(404).json({ message: "Category not found" });
            return null;
        }
        return category;
    }

    public async createCategory(
        req: Request,
        res: Response,
    ): Promise<void> {
        try {
            logger.info("Create category request received");
            const userId = requireUserId(req, res);
            if (!userId) return;

            if (!validateCreateCategoryData(req.body)) {
                logger.warn({ userId }, "Invalid category data");
                res.status(400).json({ message: "Invalid category data" });
                return;
            }

            const name = (req.body.name as string).trim();
            const description = typeof req.body.description === "string" ? req.body.description.trim() : undefined;

            const existingCategory = await this.categoryController.getCategoryByUserAndName(userId, name);
            if (existingCategory) {
                logger.warn({ name, userId }, "Category already exists for this user");
                res.status(409).json({ message: "Category already exists" });
                return;
            }

            // userId always comes from the token, never from the body.
            const newCategory = await this.categoryController.createCategory({
                name,
                description,
                userId,
                createdBy: userId,
                updatedBy: userId,
            });

            logger.info({ categoryId: (newCategory as any)._id }, "Category created successfully");
            res.status(201).json({
                message: "Category created successfully",
                category: newCategory,
            });
        } catch (error: any) {
            this.sendError(res, error, "create category");
        }
    }

    public async getCategory(
        req: Request,
        res: Response,
    ): Promise<void> {
        try {
            logger.info("Get category request received");
            const userId = requireUserId(req, res);
            if (!userId) return;

            const category = await this.loadOwnedCategory(req, res, userId);
            if (!category) return;

            res.status(200).json({
                message: "Category fetched successfully",
                category,
            });
        } catch (error: any) {
            this.sendError(res, error, "get category");
        }
    }

    public async getCategoriesByUser(
        req: Request,
        res: Response,
    ): Promise<void> {
        try {
            logger.info("Get categories by user request received");
            const { userId } = req.params;
            if (!ensureSameUser(req, res, userId)) return;

            const categories = await this.categoryController.getCategoriesByUser(userId as string);

            logger.info({ userId }, "Categories fetched successfully");
            res.status(200).json({
                message: "Categories fetched successfully",
                categories,
            });
        } catch (error: any) {
            this.sendError(res, error, "get categories");
        }
    }

    public async updateCategory(
        req: Request,
        res: Response,
    ): Promise<void> {
        try {
            logger.info("Update category request received");
            const userId = requireUserId(req, res);
            if (!userId) return;

            if (!validateUpdateCategoryData(req.body)) {
                logger.warn({ categoryId: req.params.id }, "Invalid update data");
                res.status(400).json({ message: "Invalid category data" });
                return;
            }

            const existingCategory = await this.loadOwnedCategory(req, res, userId);
            if (!existingCategory) return;
            const id = String((existingCategory as any)._id);

            const { name, description } = req.body as Partial<ICategoryModel>;
            const updatedData: Partial<ICategoryModel> = { updatedBy: userId };

            if (name !== undefined) {
                const trimmedName = name.trim();
                const clash = await this.categoryController.getCategoryByUserAndName(userId, trimmedName);
                if (clash && String((clash as any)._id) !== id) {
                    res.status(409).json({ message: "Category already exists" });
                    return;
                }
                updatedData.name = trimmedName;
            }
            // An empty string clears the description.
            if (typeof description === "string") updatedData.description = description.trim();

            const updatedCategory = await this.categoryController.updateCategory(id, updatedData);

            logger.info({ categoryId: id }, "Category updated successfully");
            res.status(200).json({
                message: "Category updated successfully",
                category: updatedCategory,
            });
        } catch (error: any) {
            this.sendError(res, error, "update category");
        }
    }

    public async deleteCategory(
        req: Request,
        res: Response,
    ): Promise<void> {
        try {
            logger.info("Delete category request received");
            const userId = requireUserId(req, res);
            if (!userId) return;

            const existingCategory = await this.loadOwnedCategory(req, res, userId);
            if (!existingCategory) return;
            const id = String((existingCategory as any)._id);

            await this.categoryController.deleteCategory(id, userId);

            logger.info({ categoryId: id }, "Category deleted successfully");
            res.status(200).json({
                message: "Category deleted successfully",
            });
        } catch (error: any) {
            this.sendError(res, error, "delete category");
        }
    }
}

export default CategoryMiddleware;

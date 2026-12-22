import { ICategoryModel } from "../../models/IModels";
import CategoryModel from "../../models/Category.model";
import { escapeRegex } from "../../helpers/ownership";

class CategoryRepository {
    constructor() {}

    public async findCategoryById(id: string): Promise<ICategoryModel | null> {
        const category = await CategoryModel.findOne({ _id: id, deletedAt: null });
        return category;
    }

    /**
     * Case-insensitive exact-name lookup among the user's active categories.
     * The name is escaped and anchored so "Food" does not match "Fast Food".
     */
    public async findCategoryByUserAndName(
        userId: string,
        name: string
    ): Promise<ICategoryModel | null> {
        const category = await CategoryModel.findOne({
            userId,
            name: { $regex: `^${escapeRegex(name)}$`, $options: "i" },
            deletedAt: null,
        });
        return category;
    }

    public async findCategoriesByUserId(userId: string): Promise<ICategoryModel[]> {
        const categories = await CategoryModel.find({ userId, deletedAt: null }).sort({ name: 1 });
        return categories;
    }

    public async createCategory(
        categoryData: Partial<ICategoryModel>
    ): Promise<ICategoryModel> {
        // The unique (name, userId) index also covers soft-deleted rows, so re-creating a
        // deleted category's name would fail. Restore the deleted row instead.
        const restored = await CategoryModel.findOneAndUpdate(
            { userId: categoryData.userId, name: categoryData.name, deletedAt: { $ne: null } },
            {
                $set: {
                    description: categoryData.description,
                    updatedBy: categoryData.updatedBy,
                    deletedAt: null,
                    deletedBy: null,
                },
            },
            { returnDocument: 'after' }
        );
        if (restored) {
            return restored.toObject();
        }

        const newCategory = new CategoryModel(categoryData);
        const savedCategory = await newCategory.save();
        return savedCategory.toObject();
    }

    public async updateCategory(
        id: string,
        categoryData: Partial<ICategoryModel>
    ): Promise<ICategoryModel | null> {
        const updatedCategory = await CategoryModel.findOneAndUpdate(
            { _id: id, deletedAt: null },
            categoryData,
            { returnDocument: 'after', runValidators: true }
        );
        return updatedCategory;
    }

    public async deleteCategory(id: string, deletedBy: string): Promise<boolean> {
        const result = await CategoryModel.findOneAndUpdate(
            { _id: id, deletedAt: null },
            {
                deletedAt: new Date(),
                deletedBy,
            },
            { returnDocument: 'after' }
        );
        return !!result;
    }
}

export default CategoryRepository;

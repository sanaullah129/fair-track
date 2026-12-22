import mongoose from "mongoose";
import { ICategoryModel } from "./IModels";
import baseFields from "./Base.model";
import type { Model } from "mongoose";

const CategorySchema = new mongoose.Schema<ICategoryModel>(
  {
    ...baseFields,
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    userId: {
      type: String,
      required: true,
      ref: "User",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Indexes for better query performance
CategorySchema.index({ userId: 1 });

/**
 * One active category per name per user, ignoring case ("Food" and "food" clash).
 * - collation strength 2 = case-insensitive comparison.
 * - partialFilterExpression: soft-deleted rows (deletedAt set) are not indexed, so a
 *   deleted name can be used again.
 * The old index (`name_1_userId_1`, case-sensitive, covered deleted rows) is dropped by
 * `pnpm migrate:category-index`; see scripts/migrate-category-index.ts.
 */
export const CATEGORY_NAME_INDEX = "uniq_active_category_name_per_user";
CategorySchema.index(
  { userId: 1, name: 1 },
  {
    name: CATEGORY_NAME_INDEX,
    unique: true,
    collation: { locale: "en", strength: 2 },
    partialFilterExpression: { deletedAt: { $type: "null" } },
  }
);

const CategoryModel: Model<ICategoryModel> = mongoose.model<ICategoryModel>(
  "Category",
  CategorySchema
);

export default CategoryModel;

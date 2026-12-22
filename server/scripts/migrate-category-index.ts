/**
 * One-off migration: replace the old case-sensitive category name index with the
 * case-insensitive, active-rows-only index declared in src/models/Category.model.ts.
 *
 * Run from the server folder (uses MONGODB_URI from .env):
 *   pnpm migrate:category-index            # report only, changes nothing
 *   pnpm migrate:category-index --apply    # drop the old index and build the new one
 *
 * The new index cannot be built while a user has two active categories whose names differ
 * only by case. Those are listed first; rename or delete one of each pair, then re-run.
 */
import mongoose from "mongoose";
import envConfig from "../src/configs/envConfig";
import CategoryModel, { CATEGORY_NAME_INDEX } from "../src/models/Category.model";

const OLD_INDEX = "name_1_userId_1";

async function main(): Promise<void> {
    const apply = process.argv.includes("--apply");
    await mongoose.connect(envConfig.mongodbUri);
    console.log(`Connected. Mode: ${apply ? "APPLY" : "report only (pass --apply to change)"}`);

    const duplicates = await CategoryModel.aggregate([
        { $match: { deletedAt: null } },
        { $group: { _id: { userId: "$userId", name: { $toLower: "$name" } }, count: { $sum: 1 }, names: { $push: "$name" }, ids: { $push: "$_id" } } },
        { $match: { count: { $gt: 1 } } },
    ]);

    if (duplicates.length > 0) {
        console.log(`\nFound ${duplicates.length} case-insensitive duplicate group(s). Fix these first:`);
        for (const group of duplicates) {
            console.log(`  user ${group._id.userId}: ${group.names.join(", ")}  (ids: ${group.ids.join(", ")})`);
        }
        await mongoose.disconnect();
        process.exitCode = 1;
        return;
    }
    console.log("No duplicate category names.");

    const indexes = await CategoryModel.collection.indexes();
    const hasOld = indexes.some((index) => index.name === OLD_INDEX);
    const hasNew = indexes.some((index) => index.name === CATEGORY_NAME_INDEX);
    console.log(`Old index ${OLD_INDEX}: ${hasOld ? "present" : "absent"}. New index: ${hasNew ? "present" : "absent"}.`);

    if (apply) {
        if (hasOld) {
            await CategoryModel.collection.dropIndex(OLD_INDEX);
            console.log(`Dropped ${OLD_INDEX}.`);
        }
        // Creates any index declared in the schema that is missing in the database.
        await CategoryModel.createIndexes();
        console.log(`Ensured ${CATEGORY_NAME_INDEX}.`);
    }

    await mongoose.disconnect();
}

main().catch(async (error) => {
    console.error("Migration failed:", error);
    await mongoose.disconnect();
    process.exit(1);
});

import { MongoMemoryReplSet, MongoMemoryServer } from "mongodb-memory-server";

/**
 * Runs once before all test files: starts a throwaway MongoDB and shares its URI with
 * the test workers through an environment variable.
 *
 * TEST_REPLSET=1 starts a one-node replica set instead, so code paths that use
 * multi-document transactions (profile delete) run inside a real transaction.
 */
export default async function globalSetup(): Promise<void> {
    const mongo = process.env.TEST_REPLSET
        ? await MongoMemoryReplSet.create({ replSet: { count: 1 } })
        : await MongoMemoryServer.create();
    (globalThis as any).__MONGO__ = mongo;
    process.env.TEST_MONGODB_URI = mongo.getUri("fair-track-test");
}

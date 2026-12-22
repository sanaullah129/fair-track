import type { MongoMemoryReplSet, MongoMemoryServer } from "mongodb-memory-server";

export default async function globalTeardown(): Promise<void> {
    const mongo = (globalThis as any).__MONGO__ as MongoMemoryServer | MongoMemoryReplSet | undefined;
    await mongo?.stop();
}

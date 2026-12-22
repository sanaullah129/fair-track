import mongoose, { ClientSession } from "mongoose";
import logger from "../configs/loggerConfig";

let transactionsSupported: boolean | undefined;

/**
 * Multi-document transactions need a replica set or sharded cluster (MongoDB Atlas always
 * is one). A plain local `mongod` is standalone and rejects them, so check once and cache.
 */
const supportsTransactions = async (): Promise<boolean> => {
    if (transactionsSupported !== undefined) return transactionsSupported;
    try {
        const hello = await mongoose.connection.db!.admin().command({ hello: 1 });
        transactionsSupported = Boolean(hello.setName || hello.msg === "isdbgrid");
    } catch {
        transactionsSupported = false;
    }
    logger.info({ transactionsSupported }, "MongoDB transaction support detected");
    return transactionsSupported;
};

/**
 * Runs `work` inside a transaction when the database supports it, so its writes commit or
 * roll back together. On a standalone server it runs without one: callers must keep each
 * step safe to repeat, so retrying a request that failed half-way finishes the job.
 *
 * `work` may be called more than once (the driver retries transient errors).
 */
export const runInTransaction = async <T>(
    work: (session?: ClientSession) => Promise<T>
): Promise<T> => {
    if (!(await supportsTransactions())) {
        return work(undefined);
    }

    const session = await mongoose.startSession();
    try {
        let result!: T;
        await session.withTransaction(async () => {
            result = await work(session);
        });
        return result;
    } finally {
        await session.endSession();
    }
};

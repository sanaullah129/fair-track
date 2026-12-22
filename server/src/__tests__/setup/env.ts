/**
 * Runs in every test worker before any test file is imported. envConfig reads and freezes
 * process.env at import time, so these must be set first.
 */
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret";
process.env.JWT_EXPIRE = "1h";
process.env.BCRYPT_ROUNDS = "4"; // fast hashing in tests
if (process.env.TEST_MONGODB_URI) {
    process.env.MONGODB_URI = process.env.TEST_MONGODB_URI;
}

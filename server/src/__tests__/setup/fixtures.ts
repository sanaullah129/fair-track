/**
 * Fake credentials for test users. They only ever exist in the throwaway in-memory
 * MongoDB that the test run creates and deletes; they are not real accounts.
 */
export const TEST_PASSWORD = "test-pass-1";
export const WRONG_TEST_PASSWORD = "test-pass-wrong";
export const TOO_SHORT_TEST_PASSWORD = "12345"; // one below the 6-character minimum

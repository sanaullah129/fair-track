import { validateLoginData, validateSignUpData } from "./validations";
import { TEST_PASSWORD, TOO_SHORT_TEST_PASSWORD } from "../../__tests__/setup/fixtures";

describe("validateSignUpData", () => {
    const valid = { username: "alice", email: "alice@example.com", password: TEST_PASSWORD };

    it("should accept a complete, well-formed sign-up", () => {
        expect(validateSignUpData(valid)).toBe(true);
    });

    it("should accept surrounding whitespace that the server trims", () => {
        expect(validateSignUpData({ ...valid, username: "  bob  ", email: " bob@example.com " })).toBe(true);
    });

    it.each([
        ["missing username", { ...valid, username: undefined }],
        ["short username", { ...valid, username: "ab" }],
        ["username of spaces", { ...valid, username: "      " }],
        ["long username", { ...valid, username: "x".repeat(51) }],
        ["bad email", { ...valid, email: "not-an-email" }],
        ["short password", { ...valid, password: TOO_SHORT_TEST_PASSWORD }],
        ["object username (query injection)", { ...valid, username: { $gt: "" } }],
        ["object email", { ...valid, email: { $ne: null } }],
    ])("should reject %s", (_label, data) => {
        expect(validateSignUpData(data)).toBe(false);
    });

    it("should reject a missing body", () => {
        expect(validateSignUpData(undefined)).toBe(false);
        expect(validateSignUpData(null)).toBe(false);
    });
});

describe("validateLoginData", () => {
    const valid = { usernameOrEmail: "alice", password: TEST_PASSWORD };

    it("should accept username or email with a password", () => {
        expect(validateLoginData(valid)).toBe(true);
        expect(validateLoginData({ ...valid, rememberMe: true })).toBe(true);
    });

    it.each([
        ["blank identifier", { ...valid, usernameOrEmail: "   " }],
        ["object identifier", { ...valid, usernameOrEmail: { $gt: "" } }],
        ["short password", { ...valid, password: "123" }],
        ["non-boolean rememberMe", { ...valid, rememberMe: "yes" }],
    ])("should reject %s", (_label, data) => {
        expect(validateLoginData(data)).toBe(false);
    });

    it("should reject a missing body", () => {
        expect(validateLoginData(undefined)).toBe(false);
    });
});

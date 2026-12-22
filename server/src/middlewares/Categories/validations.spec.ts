import { validateCreateCategoryData, validateUpdateCategoryData } from "./validations";

describe("validateCreateCategoryData", () => {
    it("should accept a name with an optional description", () => {
        expect(validateCreateCategoryData({ name: "Food" })).toBe(true);
        expect(validateCreateCategoryData({ name: "Food", description: "Groceries" })).toBe(true);
    });

    it.each([
        ["missing name", {}],
        ["one-letter name", { name: "F" }],
        ["name over 100 chars", { name: "x".repeat(101) }],
        ["non-string name", { name: 42 }],
        ["description over 500 chars", { name: "Food", description: "x".repeat(501) }],
        ["non-string description", { name: "Food", description: 5 }],
    ])("should reject %s", (_label, data) => {
        expect(validateCreateCategoryData(data)).toBe(false);
    });

    it("should reject a missing body", () => {
        expect(validateCreateCategoryData(undefined)).toBe(false);
    });
});

describe("validateUpdateCategoryData", () => {
    it("should accept partial updates, including clearing the description", () => {
        expect(validateUpdateCategoryData({})).toBe(true);
        expect(validateUpdateCategoryData({ description: "" })).toBe(true);
        expect(validateUpdateCategoryData({ name: "Travel" })).toBe(true);
    });

    it("should reject an invalid name when one is given", () => {
        expect(validateUpdateCategoryData({ name: "" })).toBe(false);
        expect(validateUpdateCategoryData({ name: "x" })).toBe(false);
    });
});

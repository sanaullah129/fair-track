import { validateCreateProfileData, validateUpdateProfileData } from "./validations";

describe("validateCreateProfileData", () => {
    it("should accept a valid name", () => {
        expect(validateCreateProfileData({ name: "Trip" })).toBe(true);
    });

    it.each([
        ["missing name", {}],
        ["short name", { name: "T" }],
        ["whitespace name", { name: "   " }],
        ["long name", { name: "x".repeat(101) }],
    ])("should reject %s", (_label, data) => {
        expect(validateCreateProfileData(data)).toBe(false);
    });
});

describe("validateUpdateProfileData", () => {
    it("should accept name and/or isActive changes", () => {
        expect(validateUpdateProfileData({ name: "Home" })).toBe(true);
        expect(validateUpdateProfileData({ isActive: false })).toBe(true);
        expect(validateUpdateProfileData({})).toBe(true);
    });

    it("should reject a non-boolean isActive", () => {
        expect(validateUpdateProfileData({ isActive: "false" })).toBe(false);
    });

    it("should reject an invalid name", () => {
        expect(validateUpdateProfileData({ name: "x" })).toBe(false);
    });
});

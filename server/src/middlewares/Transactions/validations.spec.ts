import { validateCreateTransactionData, validateUpdateTransactionData } from "./validations";
import { TransactionType } from "../../models/IModels";

const valid = {
    amount: 250,
    type: TransactionType.DEBIT,
    userId: "u1",
    category: "Food",
    profileId: "p1",
};

describe("validateCreateTransactionData", () => {
    it("should accept a complete transaction", () => {
        expect(validateCreateTransactionData(valid)).toBe(true);
    });

    it("should accept optional note and a valid date", () => {
        expect(validateCreateTransactionData({ ...valid, note: "lunch", date: new Date() })).toBe(true);
    });

    it("should accept fractional amounts", () => {
        expect(validateCreateTransactionData({ ...valid, amount: 0.5 })).toBe(true);
    });

    it.each([
        ["zero amount", { ...valid, amount: 0 }],
        ["negative amount", { ...valid, amount: -5 }],
        ["string amount", { ...valid, amount: "100" as any }],
        ["infinite amount", { ...valid, amount: Infinity }],
        ["unknown type", { ...valid, type: "refund" as any }],
        ["blank category", { ...valid, category: "  " }],
        ["missing profileId", { ...valid, profileId: undefined }],
        ["note too long", { ...valid, note: "x".repeat(501) }],
        ["invalid date", { ...valid, date: new Date("garbage") }],
    ])("should reject %s", (_label, data) => {
        expect(validateCreateTransactionData(data)).toBe(false);
    });
});

describe("validateUpdateTransactionData", () => {
    it("should accept an empty update", () => {
        expect(validateUpdateTransactionData({})).toBe(true);
    });

    it("should accept clearing the note with an empty string", () => {
        expect(validateUpdateTransactionData({ note: "" })).toBe(true);
    });

    it.each([
        ["amount 0", { amount: 0 }],
        ["negative amount", { amount: -1 }],
        ["unknown type", { type: "x" as any }],
        ["blank category", { category: " " }],
        ["invalid date", { date: new Date("nope") }],
    ])("should reject %s", (_label, data) => {
        expect(validateUpdateTransactionData(data)).toBe(false);
    });
});

import {
    ensureSameUser,
    escapeRegex,
    isDuplicateKeyError,
    isOwnedBy,
    requireObjectIdParam,
    requireUserId,
} from "./ownership";
import { mockRequest, mockResponse } from "../__mocks__/express.mock";

const USER_ID = "507f1f77bcf86cd799439011";

describe("requireUserId", () => {
    it("should return the user id when the request is authenticated", () => {
        const res = mockResponse();
        const result = requireUserId(mockRequest({ user: { userId: USER_ID } as any }), res);
        expect(result).toBe(USER_ID);
        expect(res.status).not.toHaveBeenCalled();
    });

    it("should send 401 and return null when there is no user", () => {
        const res = mockResponse();
        expect(requireUserId(mockRequest(), res)).toBeNull();
        expect(res.status).toHaveBeenCalledWith(401);
    });
});

describe("ensureSameUser", () => {
    const req = mockRequest({ user: { userId: USER_ID } as any });

    it("should allow the request when the id matches the caller", () => {
        const res = mockResponse();
        expect(ensureSameUser(req, res, USER_ID)).toBe(true);
        expect(res.status).not.toHaveBeenCalled();
    });

    it("should send 403 when the id belongs to someone else", () => {
        const res = mockResponse();
        expect(ensureSameUser(req, res, "someone-else")).toBe(false);
        expect(res.status).toHaveBeenCalledWith(403);
    });

    it("should send 403 when the id is not a string", () => {
        const res = mockResponse();
        expect(ensureSameUser(req, res, ["a", "b"])).toBe(false);
        expect(res.status).toHaveBeenCalledWith(403);
    });
});

describe("isOwnedBy", () => {
    it("should be true when userId matches, comparing as strings", () => {
        expect(isOwnedBy({ userId: { toString: () => USER_ID } }, USER_ID)).toBe(true);
    });

    it("should be false for another user's resource", () => {
        expect(isOwnedBy({ userId: "other" }, USER_ID)).toBe(false);
    });

    it("should be false when the resource is missing", () => {
        expect(isOwnedBy(null, USER_ID)).toBe(false);
        expect(isOwnedBy(undefined, USER_ID)).toBe(false);
    });
});

describe("requireObjectIdParam", () => {
    it("should return the id when it is a valid ObjectId", () => {
        const res = mockResponse();
        expect(requireObjectIdParam(res, USER_ID, "profile ID")).toBe(USER_ID);
    });

    it.each([["not-an-id"], [""], [undefined], [["x"]]])("should send 400 for %p", (value) => {
        const res = mockResponse();
        expect(requireObjectIdParam(res, value, "profile ID")).toBeNull();
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: "Valid profile ID is required" });
    });
});

describe("isDuplicateKeyError", () => {
    it("should detect MongoDB duplicate key errors", () => {
        expect(isDuplicateKeyError({ code: 11000 })).toBe(true);
    });

    it("should ignore other errors and non-errors", () => {
        expect(isDuplicateKeyError(new Error("boom"))).toBe(false);
        expect(isDuplicateKeyError(undefined)).toBe(false);
    });
});

describe("escapeRegex", () => {
    it("should make regex metacharacters match literally", () => {
        const pattern = new RegExp(`^${escapeRegex("a.b*(c)")}$`);
        expect(pattern.test("a.b*(c)")).toBe(true);
        expect(pattern.test("axbbbc")).toBe(false);
    });

    it("should leave plain text unchanged", () => {
        expect(escapeRegex("Groceries")).toBe("Groceries");
    });
});

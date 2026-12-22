import type { Request, Response } from "express";

/**
 * Minimal Express request/response fakes for unit-testing helpers that read `req.user` and
 * write `res.status(...).json(...)`.
 */
export const mockRequest = (overrides: Partial<Request> = {}): Request =>
    ({ params: {}, query: {}, body: {}, ...overrides }) as Request;

export interface MockResponse extends Response {
    status: jest.Mock;
    json: jest.Mock;
}

export const mockResponse = (): MockResponse => {
    const res = {} as MockResponse;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
};

import mongoose from "mongoose";
import request from "supertest";
import type { Express } from "express";
import envConfig from "../../configs/envConfig";
import Server from "../../Server";
import { TEST_PASSWORD } from "./fixtures";

/**
 * Shared helpers for API (integration) tests: a bootstrapped app against the in-memory
 * database, plus shortcuts for signing up and logging in.
 */
let app: Express | undefined;

export const getApp = async (): Promise<Express> => {
    if (!app) {
        const server = new Server(envConfig);
        await server.bootstrap();
        app = server.application;
    }
    return app;
};

export const resetDatabase = async (): Promise<void> => {
    await getApp(); // ensures the connection is open
    const collections = await mongoose.connection.db!.collections();
    await Promise.all(collections.map((collection) => collection.deleteMany({})));
};

export const closeDatabase = async (): Promise<void> => {
    await mongoose.disconnect();
    app = undefined;
};

export interface TestUser {
    id: string;
    token: string;
    selfProfileId: string;
}

/** Signs up and logs in a user; returns their id, bearer token and default profile id. */
export const createUser = async (username: string): Promise<TestUser> => {
    const api = request(await getApp());
    const password = TEST_PASSWORD;
    await api
        .post("/api/user/sign-up")
        .send({ username, email: `${username}@example.com`, password })
        .expect(201);
    const login = await api.post("/api/user/login").send({ usernameOrEmail: username, password }).expect(200);
    const id = login.body.user._id as string;
    const token = login.body.token as string;
    const profiles = await api.get(`/api/profile/user/${id}`).set("Authorization", `Bearer ${token}`).expect(200);
    return { id, token, selfProfileId: profiles.body.profiles[0]._id };
};

export const auth = (user: TestUser) => ({ Authorization: `Bearer ${user.token}` });

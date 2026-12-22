import request from "supertest";
import { auth, closeDatabase, createUser, getApp, resetDatabase } from "../setup/testServer";
import { TEST_PASSWORD, WRONG_TEST_PASSWORD } from "../setup/fixtures";

describe("Auth API", () => {
    beforeEach(resetDatabase);
    afterAll(closeDatabase);

    describe("POST /api/user/sign-up", () => {
        it("should create a normal user without returning the password", async () => {
            const res = await request(await getApp())
                .post("/api/user/sign-up")
                .send({ username: "alice", email: "Alice@Example.com", password: TEST_PASSWORD, type: "admin" })
                .expect(201);

            expect(res.body.user.type).toBe("user");
            expect(res.body.user.email).toBe("alice@example.com");
            expect(res.body.user).not.toHaveProperty("password");
        });

        it("should create the default Self profile", async () => {
            const user = await createUser("bob");
            const res = await request(await getApp()).get(`/api/profile/user/${user.id}`).set(auth(user)).expect(200);
            expect(res.body.profiles.map((p: { name: string }) => p.name)).toEqual(["Self"]);
        });

        it("should return 409 when the email exists in a different case", async () => {
            const api = request(await getApp());
            await api.post("/api/user/sign-up").send({ username: "alice", email: "alice@example.com", password: TEST_PASSWORD });
            await api
                .post("/api/user/sign-up")
                .send({ username: "alice2", email: "ALICE@example.com", password: TEST_PASSWORD })
                .expect(409);
        });

        it("should return 400 for query-operator objects instead of strings", async () => {
            await request(await getApp())
                .post("/api/user/sign-up")
                .send({ username: { $gt: "" }, email: "x@y.com", password: TEST_PASSWORD })
                .expect(400);
        });
    });

    describe("POST /api/user/login", () => {
        it("should log in with a mixed-case email and set a cookie matching the token lifetime", async () => {
            const api = request(await getApp());
            await api.post("/api/user/sign-up").send({ username: "carol", email: "carol@example.com", password: TEST_PASSWORD });

            const res = await api
                .post("/api/user/login")
                .send({ usernameOrEmail: "CAROL@example.com", password: TEST_PASSWORD })
                .expect(200);

            expect(res.body.token).toEqual(expect.any(String));
            expect(res.body.user).not.toHaveProperty("password");
            // JWT_EXPIRE is 1h in tests: Max-Age should be ~3600 seconds.
            expect(res.headers["set-cookie"][0]).toMatch(/Max-Age=3[56]\d\d/);
        });

        it("should return 401 for a wrong password", async () => {
            const api = request(await getApp());
            await api.post("/api/user/sign-up").send({ username: "dave", email: "dave@example.com", password: TEST_PASSWORD });
            await api.post("/api/user/login").send({ usernameOrEmail: "dave", password: WRONG_TEST_PASSWORD }).expect(401);
        });
    });

    describe("POST /api/user/logout", () => {
        it("should clear the token cookie", async () => {
            const res = await request(await getApp()).post("/api/user/logout").expect(200);
            expect(res.headers["set-cookie"][0]).toMatch(/^token=;/);
        });
    });

    describe("auth middleware", () => {
        it("should return 401 without a token", async () => {
            await request(await getApp()).get("/api/profile/user/anything").expect(401);
        });

        it("should return 401 for a forged token", async () => {
            await request(await getApp())
                .get("/api/profile/user/anything")
                .set("Authorization", "Bearer not.a.jwt")
                .expect(401);
        });
    });

    describe("error handling", () => {
        it("should answer malformed JSON with a JSON 400", async () => {
            const res = await request(await getApp())
                .post("/api/user/login")
                .set("Content-Type", "application/json")
                .send("{bad json")
                .expect(400);
            expect(res.headers["content-type"]).toMatch(/json/);
        });

        it("should return JSON 404 for unknown routes", async () => {
            await request(await getApp()).get("/api/nope").expect(404);
        });
    });
});

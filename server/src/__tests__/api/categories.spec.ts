import request from "supertest";
import { auth, closeDatabase, createUser, getApp, resetDatabase, TestUser } from "../setup/testServer";

describe("Categories API", () => {
    let alice: TestUser;
    let bob: TestUser;

    beforeEach(async () => {
        await resetDatabase();
        alice = await createUser("alice");
        bob = await createUser("bob");
    });
    afterAll(closeDatabase);

    const create = async (user: TestUser, body: object) =>
        request(await getApp()).post("/api/category").set(auth(user)).send(body);

    it("should own new categories by the token user, ignoring a body userId", async () => {
        const res = await create(alice, { name: "Food", userId: bob.id });
        expect(res.status).toBe(201);
        expect(res.body.category.userId).toBe(alice.id);
    });

    it("should allow 'Food' alongside 'Fast Food' but block a case-insensitive duplicate", async () => {
        expect((await create(alice, { name: "Fast Food" })).status).toBe(201);
        expect((await create(alice, { name: "Food" })).status).toBe(201);
        expect((await create(alice, { name: "food" })).status).toBe(409);
    });

    it("should let different users use the same name", async () => {
        expect((await create(alice, { name: "Food" })).status).toBe(201);
        expect((await create(bob, { name: "Food" })).status).toBe(201);
    });

    it("should restore a deleted category when its name is created again", async () => {
        const first = await create(alice, { name: "Travel" });
        const id = first.body.category._id;
        await request(await getApp()).delete(`/api/category/${id}`).set(auth(alice)).expect(200);

        const again = await create(alice, { name: "Travel", description: "trips" });
        expect(again.status).toBe(201);
        expect(again.body.category._id).toBe(id);
        expect(again.body.category.description).toBe("trips");
    });

    it("should clear the description when an empty string is sent", async () => {
        const created = await create(alice, { name: "Bills", description: "monthly" });
        const res = await request(await getApp())
            .put(`/api/category/${created.body.category._id}`)
            .set(auth(alice))
            .send({ description: "" })
            .expect(200);
        expect(res.body.category.description).toBe("");
    });

    it("should return 409 when renaming onto an existing name", async () => {
        await create(alice, { name: "Food" });
        const other = await create(alice, { name: "Rent" });
        await request(await getApp())
            .put(`/api/category/${other.body.category._id}`)
            .set(auth(alice))
            .send({ name: "FOOD" })
            .expect(409);
    });

    describe("ownership", () => {
        it("should hide another user's category (404) for get, update and delete", async () => {
            const created = await create(alice, { name: "Private" });
            const id = created.body.category._id;
            const api = request(await getApp());
            await api.get(`/api/category/${id}`).set(auth(bob)).expect(404);
            await api.put(`/api/category/${id}`).set(auth(bob)).send({ name: "Hacked" }).expect(404);
            await api.delete(`/api/category/${id}`).set(auth(bob)).expect(404);
        });

        it("should forbid listing another user's categories", async () => {
            await request(await getApp()).get(`/api/category/user/${alice.id}`).set(auth(bob)).expect(403);
        });

        it("should return 400 for a malformed id", async () => {
            await request(await getApp()).get("/api/category/not-an-id").set(auth(alice)).expect(400);
        });
    });
});

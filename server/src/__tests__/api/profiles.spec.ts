import request from "supertest";
import { auth, closeDatabase, createUser, getApp, resetDatabase, TestUser } from "../setup/testServer";

describe("Profiles API", () => {
    let alice: TestUser;
    let bob: TestUser;

    beforeEach(async () => {
        await resetDatabase();
        alice = await createUser("alice");
        bob = await createUser("bob");
    });
    afterAll(closeDatabase);

    const createProfile = async (user: TestUser, name: string) =>
        request(await getApp()).post("/api/profile").set(auth(user)).send({ name });

    describe("default Self profile", () => {
        it("should not be renamed, deactivated or deleted", async () => {
            const api = request(await getApp());
            const id = alice.selfProfileId;
            await api.put(`/api/profile/${id}`).set(auth(alice)).send({ name: "Main" }).expect(400);
            await api.put(`/api/profile/${id}`).set(auth(alice)).send({ isActive: false }).expect(400);
            await api.delete(`/api/profile/${id}`).set(auth(alice)).expect(400);
        });

        it("should not be duplicated by create or rename", async () => {
            expect((await createProfile(alice, "Self")).status).toBe(409);
            const trip = await createProfile(alice, "Trip");
            await request(await getApp())
                .put(`/api/profile/${trip.body.profile._id}`)
                .set(auth(alice))
                .send({ name: "Self" })
                .expect(409);
        });
    });

    it("should filter active profiles", async () => {
        const trip = await createProfile(alice, "Trip");
        const api = request(await getApp());
        await api.put(`/api/profile/${trip.body.profile._id}`).set(auth(alice)).send({ isActive: false }).expect(200);

        const active = await api.get(`/api/profile/user/${alice.id}/true`).set(auth(alice)).expect(200);
        expect(active.body.profiles.map((p: { name: string }) => p.name)).toEqual(["Self"]);
    });

    it("should move transactions to Self and rebuild its summary when a profile is deleted", async () => {
        const api = request(await getApp());
        const trip = (await createProfile(alice, "Trip")).body.profile._id;
        await api.post("/api/transaction").set(auth(alice))
            .send({ amount: 100, type: "credit", category: "Salary", profileId: alice.selfProfileId }).expect(201);
        await api.post("/api/transaction").set(auth(alice))
            .send({ amount: 30, type: "debit", category: "Hotel", profileId: trip }).expect(201);

        await api.delete(`/api/profile/${trip}`).set(auth(alice)).expect(200);

        const summary = await api.get(`/api/summary/${alice.selfProfileId}`).set(auth(alice)).expect(200);
        expect(summary.body.summary).toMatchObject({ currentBalance: 70, totalIncome: 100, totalExpense: 30 });
        await api.get(`/api/profile/${trip}`).set(auth(alice)).expect(404);
    });

    describe("ownership", () => {
        it("should forbid listing another user's profiles", async () => {
            await request(await getApp()).get(`/api/profile/user/${alice.id}`).set(auth(bob)).expect(403);
        });

        it("should hide another user's profile (404) for get, update and delete", async () => {
            const trip = (await createProfile(alice, "Trip")).body.profile._id;
            const api = request(await getApp());
            await api.get(`/api/profile/${trip}`).set(auth(bob)).expect(404);
            await api.put(`/api/profile/${trip}`).set(auth(bob)).send({ name: "Mine" }).expect(404);
            await api.delete(`/api/profile/${trip}`).set(auth(bob)).expect(404);
        });
    });
});

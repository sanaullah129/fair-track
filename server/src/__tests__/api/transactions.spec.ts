import request from "supertest";
import { auth, closeDatabase, createUser, getApp, resetDatabase, TestUser } from "../setup/testServer";

describe("Transactions & Summary API", () => {
    let alice: TestUser;
    let bob: TestUser;

    beforeEach(async () => {
        await resetDatabase();
        alice = await createUser("alice");
        bob = await createUser("bob");
    });
    afterAll(closeDatabase);

    const addTx = async (user: TestUser, body: object) =>
        request(await getApp())
            .post("/api/transaction")
            .set(auth(user))
            .send({ profileId: user.selfProfileId, ...body });

    const summaryOf = async (user: TestUser) =>
        (await request(await getApp()).get(`/api/summary/${user.selfProfileId}`).set(auth(user)).expect(200)).body.summary;

    it("should report a zero summary for a profile without transactions", async () => {
        expect(await summaryOf(alice)).toMatchObject({ currentBalance: 0, totalIncome: 0, totalExpense: 0 });
    });

    it("should keep the summary correct immediately after create, update and delete", async () => {
        const salary = (await addTx(alice, { amount: 100, type: "credit", category: "Salary" })).body.transaction;
        await addTx(alice, { amount: 30, type: "debit", category: "Food" });
        expect(await summaryOf(alice)).toMatchObject({ currentBalance: 70, totalIncome: 100, totalExpense: 30 });

        const api = request(await getApp());
        await api.put(`/api/transaction/${salary._id}`).set(auth(alice)).send({ amount: 150 }).expect(200);
        expect(await summaryOf(alice)).toMatchObject({ currentBalance: 120, totalIncome: 150 });

        await api.delete(`/api/transaction/${salary._id}`).set(auth(alice)).expect(200);
        expect(await summaryOf(alice)).toMatchObject({ currentBalance: -30, totalIncome: 0, totalExpense: 30 });
    });

    it("should stay consistent under concurrent creates", async () => {
        await Promise.all(
            Array.from({ length: 10 }, () => addTx(alice, { amount: 10, type: "credit", category: "Gift" }))
        );
        // Any later write recomputes from scratch; the last one sees all ten.
        await addTx(alice, { amount: 1, type: "debit", category: "Fee" });
        expect(await summaryOf(alice)).toMatchObject({ totalIncome: 100, totalExpense: 1, currentBalance: 99 });
    });

    it("should reject invalid amounts and dates", async () => {
        expect((await addTx(alice, { amount: 0, type: "debit", category: "x" })).status).toBe(400);
        expect((await addTx(alice, { amount: 5, type: "debit", category: "x", date: "garbage" })).status).toBe(400);

        const tx = (await addTx(alice, { amount: 5, type: "debit", category: "x" })).body.transaction;
        await request(await getApp()).put(`/api/transaction/${tx._id}`).set(auth(alice)).send({ amount: 0 }).expect(400);
    });

    describe("listing", () => {
        it("should paginate and return totals across all pages", async () => {
            for (let i = 0; i < 12; i++) {
                await addTx(alice, { amount: 10, type: i % 3 === 0 ? "credit" : "debit", category: "Misc" });
            }
            const res = await request(await getApp())
                .get(`/api/transaction/user/${alice.id}/${alice.selfProfileId}?page=2&limit=5`)
                .set(auth(alice))
                .expect(200);

            expect(res.body.transactions).toHaveLength(5);
            expect(res.body.pagination).toMatchObject({ page: 2, limit: 5, total: 12, pages: 3 });
            expect(res.body.totals).toEqual({ credit: 40, debit: 80 });
        });

        it("should search by note and by category name", async () => {
            const cat = await request(await getApp()).post("/api/category").set(auth(alice)).send({ name: "Groceries" });
            await addTx(alice, { amount: 5, type: "debit", category: cat.body.category._id });
            await addTx(alice, { amount: 7, type: "debit", category: "Fuel", note: "road trip" });

            const api = request(await getApp());
            const byCategory = await api
                .get(`/api/transaction/user/${alice.id}/${alice.selfProfileId}?search=grocer`)
                .set(auth(alice));
            expect(byCategory.body.transactions).toHaveLength(1);

            const byNote = await api
                .get(`/api/transaction/user/${alice.id}/${alice.selfProfileId}?search=TRIP`)
                .set(auth(alice));
            expect(byNote.body.totals).toEqual({ credit: 0, debit: 7 });
        });

        it("should filter by category id", async () => {
            await addTx(alice, { amount: 5, type: "debit", category: "cat-1" });
            await addTx(alice, { amount: 5, type: "debit", category: "cat-2" });
            const res = await request(await getApp())
                .get(`/api/transaction/user/${alice.id}/category/cat-1`)
                .set(auth(alice))
                .expect(200);
            expect(res.body.transactions).toHaveLength(1);
        });

        it("should use the token user for date ranges", async () => {
            await addTx(alice, { amount: 5, type: "debit", category: "x" });
            const res = await request(await getApp())
                .get("/api/transaction/user/date-range?startDate=2000-01-01&endDate=2100-01-01")
                .set(auth(alice))
                .expect(200);
            expect(res.body.transactions).toHaveLength(1);
        });
    });

    describe("ownership", () => {
        it("should not let a user add to someone else's profile", async () => {
            await request(await getApp())
                .post("/api/transaction")
                .set(auth(bob))
                .send({ amount: 5, type: "credit", category: "x", profileId: alice.selfProfileId, userId: alice.id })
                .expect(404);
        });

        it("should hide another user's transaction (404) for get, update and delete", async () => {
            const tx = (await addTx(alice, { amount: 5, type: "debit", category: "x" })).body.transaction;
            const api = request(await getApp());
            await api.get(`/api/transaction/${tx._id}`).set(auth(bob)).expect(404);
            await api.put(`/api/transaction/${tx._id}`).set(auth(bob)).send({ amount: 1 }).expect(404);
            await api.delete(`/api/transaction/${tx._id}`).set(auth(bob)).expect(404);
        });

        it("should forbid reading another user's lists and summary", async () => {
            const api = request(await getApp());
            await api.get(`/api/transaction/user/${alice.id}/${alice.selfProfileId}`).set(auth(bob)).expect(403);
            await api.get(`/api/transaction/user/${alice.id}/type/debit`).set(auth(bob)).expect(403);
            await api
                .get(`/api/transaction/user/date-range?userId=${alice.id}&startDate=2000-01-01&endDate=2100-01-01`)
                .set(auth(bob))
                .expect(403);
            await api.get(`/api/summary/${alice.selfProfileId}`).set(auth(bob)).expect(404);
        });
    });
});

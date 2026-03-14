import { describe, it, expect, beforeAll, afterAll } from "vitest";

const hasDatabase = !!process.env["DATABASE_URL"];

const describeWithDb = hasDatabase ? describe : describe.skip;

describeWithDb("Chat API (requires DB)", () => {
  let app: Awaited<ReturnType<typeof import("fastify")["default"]>>;

  beforeAll(async () => {
    const fastify = (await import("fastify")).default;
    app = fastify();

    const chatRoutes = (await import("../../src/api/chat.js")).default;
    await app.register(chatRoutes);
    await app.ready();
  });

  afterAll(async () => {
    if (app) await app.close();
  });

  it("POST /api/sessions without file returns 400", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/sessions",
      headers: { "content-type": "multipart/form-data; boundary=----test" },
      payload: "------test--\r\n",
    });
    expect(response.statusCode).toBe(400);
  });

  it("GET /api/sessions/:id/messages for non-existent session returns 404", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/sessions/00000000-0000-0000-0000-000000000000/messages",
    });
    expect(response.statusCode).toBe(404);
    const body = JSON.parse(response.body);
    expect(body.error).toContain("не найдена");
  });
});

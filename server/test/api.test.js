const assert = require("node:assert/strict");
const { after, before, beforeEach, describe, it } = require("node:test");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const Task = require("../src/models/Task");
const User = require("../src/models/User");

process.env.JWT_SECRET = "test-only-secret-that-is-never-used-outside-tests";
process.env.JWT_EXPIRES_IN = "1h";

let mongoServer;
let server;
let baseUrl;
let alice;
let bob;

async function request(path, { method = "GET", token, body } = {}) {
  const headers = {};
  if (body !== undefined) headers["content-type"] = "application/json";
  if (token) headers.authorization = `Bearer ${token}`;

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = response.status === 204 ? undefined : await response.json();
  return { data, status: response.status };
}

async function register(email, password = "safe-password-123") {
  return request("/api/auth/register", {
    method: "POST",
    body: { email, password },
  });
}

async function createTask(token, fields) {
  return request("/api/tasks", { method: "POST", token, body: fields });
}

describe("Smart Task Manager API", () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
    await Promise.all([User.init(), Task.init()]);
    server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  beforeEach(async () => {
    await Promise.all([User.deleteMany({}), Task.deleteMany({})]);
    const aliceResponse = await register("alice@example.com");
    const bobResponse = await register("bob@example.com");
    alice = aliceResponse.data;
    bob = bobResponse.data;
  });

  after(async () => {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
    await mongoose.disconnect();
    if (mongoServer) await mongoServer.stop();
  });

  it("preserves the health endpoint", async () => {
    const response = await request("/api/health");
    assert.equal(response.status, 200);
    assert.deepEqual(response.data, { status: "ok" });
  });

  it("registers accounts with hashed passwords and rejects duplicate email", async () => {
    const saved = await User.findOne({ email: "alice@example.com" }).select("+password");
    assert.notEqual(saved.password, "safe-password-123");

    const duplicate = await register("alice@example.com");
    assert.equal(duplicate.status, 409);
    assert.equal(duplicate.data.error, "An account with this email already exists");
    assert.ok(alice.token);
    assert.equal(alice.user.email, "alice@example.com");
  });

  it("validates registration and login input", async () => {
    const badEmail = await register("not-an-email");
    assert.equal(badEmail.status, 400);

    const shortPassword = await register("short@example.com", "short");
    assert.equal(shortPassword.status, 400);

    const longPassword = await register("long@example.com", "a".repeat(73));
    assert.equal(longPassword.status, 400);

    const badLogin = await request("/api/auth/login", {
      method: "POST",
      body: { email: "alice@example.com", password: "wrong-password" },
    });
    assert.equal(badLogin.status, 401);
  });

  it("logs in with valid credentials and issues an expiring JWT", async () => {
    const login = await request("/api/auth/login", {
      method: "POST",
      body: { email: "alice@example.com", password: "safe-password-123" },
    });
    assert.equal(login.status, 200);
    assert.equal(login.data.user.id, alice.user.id);

    const decoded = jwt.decode(login.data.token);
    assert.ok(decoded.exp > decoded.iat);
  });

  it("rejects missing, invalid, and expired bearer tokens", async () => {
    const missing = await request("/api/tasks");
    assert.equal(missing.status, 401);

    const invalid = await request("/api/tasks", { token: "not-a-jwt" });
    assert.equal(invalid.status, 401);

    const expiredToken = jwt.sign(
      { sub: alice.user.id },
      process.env.JWT_SECRET,
      { expiresIn: -1 },
    );
    const expired = await request("/api/tasks", { token: expiredToken });
    assert.equal(expired.status, 401);
  });

  it("creates, reads, updates, and deletes tasks", async () => {
    const created = await createTask(alice.token, {
      title: "Write API tests",
      description: "Cover the task endpoints",
      dueDate: "2027-01-15T12:00:00.000Z",
      status: "In Progress",
      priority: "High",
    });
    assert.equal(created.status, 201);
    assert.equal(created.data.task.title, "Write API tests");

    const id = created.data.task._id;
    const read = await request(`/api/tasks/${id}`, { token: alice.token });
    assert.equal(read.status, 200);
    assert.equal(read.data.task.status, "In Progress");

    const updated = await request(`/api/tasks/${id}`, {
      method: "PATCH",
      token: alice.token,
      body: { status: "Completed", title: "Complete API tests" },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.task.status, "Completed");
    assert.equal(updated.data.task.title, "Complete API tests");

    const deleted = await request(`/api/tasks/${id}`, {
      method: "DELETE",
      token: alice.token,
    });
    assert.equal(deleted.status, 204);
    assert.equal((await request(`/api/tasks/${id}`, { token: alice.token })).status, 404);
  });

  it("rejects invalid task input and filters by search, status, and priority", async () => {
    const invalid = await createTask(alice.token, {
      title: "Invalid task",
      status: "blocked",
    });
    assert.equal(invalid.status, 400);

    await createTask(alice.token, {
      title: "Prepare report",
      description: "Quarterly work",
      status: "Pending",
      priority: "High",
    });
    await createTask(alice.token, {
      title: "Review plan",
      description: "Project planning",
      status: "In Progress",
      priority: "Low",
    });

    const filtered = await request(
      "/api/tasks?q=report&status=Pending&priority=High",
      { token: alice.token },
    );
    assert.equal(filtered.status, 200);
    assert.equal(filtered.data.tasks.length, 1);
    assert.equal(filtered.data.tasks[0].title, "Prepare report");
  });

  it("prevents users from reading, changing, or deleting another user's tasks", async () => {
    const task = await createTask(alice.token, { title: "Private task" });
    const id = task.data.task._id;

    const read = await request(`/api/tasks/${id}`, { token: bob.token });
    assert.equal(read.status, 404);

    const update = await request(`/api/tasks/${id}`, {
      method: "PATCH",
      token: bob.token,
      body: { title: "Tampered task" },
    });
    assert.equal(update.status, 404);

    const remove = await request(`/api/tasks/${id}`, {
      method: "DELETE",
      token: bob.token,
    });
    assert.equal(remove.status, 404);
    assert.equal((await request(`/api/tasks/${id}`, { token: alice.token })).status, 200);
  });

  it("returns dashboard statistics scoped to each user", async () => {
    await createTask(alice.token, { title: "Pending item" });
    await createTask(alice.token, {
      title: "Active item",
      status: "In Progress",
      priority: "High",
    });
    await createTask(alice.token, {
      title: "Done item",
      status: "Completed",
      priority: "Low",
    });
    await createTask(bob.token, { title: "Bob's task" });

    const aliceStats = await request("/api/tasks/stats", { token: alice.token });
    assert.equal(aliceStats.status, 200);
    assert.deepEqual(aliceStats.data.stats, {
      total: 3,
      pending: 1,
      inProgress: 1,
      completed: 1,
      lowPriority: 1,
      mediumPriority: 1,
      highPriority: 1,
    });

    const bobStats = await request("/api/tasks/stats", { token: bob.token });
    assert.equal(bobStats.data.stats.total, 1);
  });
});

import assert from "node:assert/strict";
import { after, afterEach, before, mock, test } from "node:test";
import { once } from "node:events";

const TEST_ADMIN_EMAIL = "admin@example.test";
const TEST_ADMIN_PASSWORD = "test-password";

process.env.NODE_ENV = "test";
process.env.MONGO_URI = "mongodb://127.0.0.1:27017/pakuniinfo_test_never_connect";
process.env.JWT_SECRET = "test-only-jwt-secret-at-least-32-characters";
process.env.ADMIN_EMAIL = TEST_ADMIN_EMAIL;
process.env.ADMIN_PASSWORD = TEST_ADMIN_PASSWORD;
process.env.JWT_ISSUER = "pakuniinfo-test-api";
process.env.JWT_AUDIENCE = "pakuniinfo-test-admin";

const [{ createApp }, { default: University }] = await Promise.all([
  import("../app.js"),
  import("../models/University.js"),
]);

let server;
let baseUrl;

before(async () => {
  const app = createApp({ enableRequestLogging: false });
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterEach(() => {
  mock.restoreAll();
});

after(async () => {
  if (!server?.listening) return;

  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
});

const request = async (path, options) => {
  const response = await fetch(`${baseUrl}${path}`, options);
  const contentType = response.headers.get("content-type") || "";
  const body = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  return { response, body };
};

const jsonRequest = (method, body, headers = {}) => ({
  method,
  headers: {
    "content-type": "application/json",
    ...headers,
  },
  body: JSON.stringify(body),
});

test("GET /api/health reports that the API is running", async () => {
  const { response, body } = await request("/api/health");

  assert.equal(response.status, 200);
  assert.equal(body, "OK");
});

test("POST /api/admin/login accepts the configured test admin", async () => {
  const login = await request(
    "/api/admin/login",
    jsonRequest("POST", {
      email: TEST_ADMIN_EMAIL,
      password: TEST_ADMIN_PASSWORD,
    })
  );

  assert.equal(login.response.status, 200);
  assert.equal(typeof login.body.token, "string");
  assert.ok(login.body.token.length > 0);

  const me = await request("/api/admin/me", {
    headers: { authorization: `Bearer ${login.body.token}` },
  });

  assert.equal(me.response.status, 200);
  assert.deepEqual(me.body, {
    admin: {
      email: TEST_ADMIN_EMAIL,
      role: "admin",
    },
  });
});

test("POST /api/admin/login rejects incorrect credentials", async () => {
  const { response, body } = await request(
    "/api/admin/login",
    jsonRequest("POST", {
      email: TEST_ADMIN_EMAIL,
      password: "incorrect-password",
    })
  );

  assert.equal(response.status, 401);
  assert.deepEqual(body, { message: "Invalid credentials" });
});

test("POST /api/universities rejects requests without an admin token", async () => {
  const { response, body } = await request(
    "/api/universities",
    jsonRequest("POST", {
      name: "Test University",
      location: "Test City",
    })
  );

  assert.equal(response.status, 401);
  assert.deepEqual(body, { message: "No token, authorization denied" });
});

test("GET /api/universities rejects invalid query parameter values", async () => {
  const invalidSort = await request(
    "/api/universities?sortBy=not-a-supported-field"
  );
  assert.equal(invalidSort.response.status, 400);
  assert.match(invalidSort.body.message, /sortBy/);

  const repeatedName = await request(
    "/api/universities?name=first&name=second"
  );
  assert.equal(repeatedName.response.status, 400);
  assert.equal(
    repeatedName.body.message,
    'Query parameter "name" must be a single string value.'
  );
});

test("GET /api/universities rejects invalid pagination", async () => {
  const invalidPage = await request("/api/universities?page=-1");
  assert.equal(invalidPage.response.status, 400);
  assert.equal(
    invalidPage.body.message,
    'Query parameter "page" must be a positive integer.'
  );

  const excessiveLimit = await request("/api/universities?limit=101");
  assert.equal(excessiveLimit.response.status, 400);
  assert.equal(
    excessiveLimit.body.message,
    'Query parameter "limit" must not exceed 100.'
  );
});

test("GET /api/universities safely escapes regex-like search input", async () => {
  let countFilter;
  let findFilter;

  mock.method(University, "countDocuments", async (filter) => {
    countFilter = filter;
    return 0;
  });
  mock.method(University, "find", (filter) => {
    findFilter = filter;

    return {
      select() {
        return this;
      },
      sort() {
        return this;
      },
      skip() {
        return this;
      },
      limit() {
        return this;
      },
      async lean() {
        return [];
      },
    };
  });

  const params = new URLSearchParams({ search: "a.*(b+)$" });
  const { response, body } = await request(
    `/api/universities?${params.toString()}`
  );

  const expectedFilter = {
    name: {
      $regex: "a\\.\\*\\(b\\+\\)\\$",
      $options: "i",
    },
  };

  assert.equal(response.status, 200);
  assert.deepEqual(countFilter, expectedFilter);
  assert.deepEqual(findFilter, expectedFilter);
  assert.deepEqual(body, {
    currentPage: 1,
    totalPages: 0,
    totalResults: 0,
    results: [],
  });
});

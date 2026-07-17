import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const clientRoot = fileURLToPath(new URL("..", import.meta.url));
const TEST_API_BASE_URL = "https://api.example.test";

globalThis.process.env.VITE_API_BASE_URL = TEST_API_BASE_URL;

const createMemoryStorage = () => {
  const values = new Map();

  return {
    clear() {
      values.clear();
    },
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    removeItem(key) {
      values.delete(key);
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
  };
};

const localStorage = createMemoryStorage();
globalThis.localStorage = localStorage;
globalThis.window = {
  addEventListener() {},
  innerWidth: 1024,
  removeEventListener() {},
};

let vite;
let routesModule;
let renderModule;
let apiModule;
let shortlistModule;
let compareModule;

before(async () => {
  vite = await createServer({
    root: clientRoot,
    logLevel: "silent",
    appType: "custom",
    server: { middlewareMode: true },
  });

  [routesModule, renderModule, apiModule, shortlistModule, compareModule] =
    await Promise.all([
      vite.ssrLoadModule("/src/config/routes.js"),
      vite.ssrLoadModule("/tests/renderApp.jsx"),
      vite.ssrLoadModule("/src/config/api.js"),
      vite.ssrLoadModule("/src/utils/shortlist.js"),
      vite.ssrLoadModule("/src/utils/compare.js"),
    ]);
});

beforeEach(() => {
  localStorage.clear();
  shortlistModule.clearShortlist();
  compareModule.clearCompare();
});

after(async () => {
  await vite?.close();
  delete globalThis.localStorage;
  delete globalThis.window;
});

test("the app renders its home route", () => {
  const html = renderModule.renderAppRoute("/");

  assert.match(html, /PakUniInfo/);
  assert.match(html, /Find the right university/);
  assert.match(html, /Explore universities/);
});

test("the main frontend routes remain registered", () => {
  assert.deepEqual(routesModule.APP_ROUTE_PATHS, {
    home: "/",
    universities: "/universities",
    universityDetails: "/universities/:id",
    shortlist: "/shortlist",
    compare: "/compare",
    guidance: "/guidance",
    about: "/about",
    admin: "/admin",
    adminLogin: "/admin/login",
    adminUniversities: "/admin/universities",
    notFound: "*",
  });
});

test("shortlist utilities persist, deduplicate, and remove universities", () => {
  const university = {
    _id: "university-1",
    name: "Test University",
  };

  shortlistModule.addToShortlist(university);
  shortlistModule.addToShortlist(university);

  assert.deepEqual(shortlistModule.getShortlist(), [university]);
  assert.equal(shortlistModule.isInShortlist(university._id), true);
  assert.deepEqual(
    JSON.parse(localStorage.getItem("pakuniinfo_shortlist")),
    [university]
  );

  shortlistModule.removeFromShortlist(university._id);
  assert.deepEqual(shortlistModule.getShortlist(), []);
});

test("compare utilities persist safe records and enforce the three-item limit", () => {
  for (let index = 1; index <= 4; index += 1) {
    compareModule.addToCompare({
      _id: `university-${index}`,
      name: `University ${index}`,
      ranking: index,
      internalOnly: "not persisted",
    });
  }

  const compareList = compareModule.getCompareList();
  assert.equal(compareList.length, 3);
  assert.equal(compareModule.isInCompareList("university-1"), true);
  assert.equal(compareModule.isInCompareList("university-4"), false);
  assert.equal("internalOnly" in compareList[0], false);
  assert.deepEqual(
    JSON.parse(localStorage.getItem("pakuniinfo_compare")),
    JSON.parse(JSON.stringify(compareList))
  );

  compareModule.removeFromCompare("university-2");
  assert.deepEqual(
    compareModule.getCompareList().map((university) => university._id),
    ["university-1", "university-3"]
  );
});

test("API base URL uses the environment value with a localhost fallback", () => {
  assert.equal(apiModule.default, TEST_API_BASE_URL);
  assert.equal(apiModule.resolveApiBaseUrl(undefined), "http://localhost:5000");
  assert.equal(apiModule.resolveApiBaseUrl(""), "http://localhost:5000");
  assert.equal(
    apiModule.resolveApiBaseUrl(TEST_API_BASE_URL),
    TEST_API_BASE_URL
  );
});

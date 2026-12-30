import { readFileSync } from "node:fs";
import path from "node:path";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { deleteApp, initializeApp, type FirebaseApp } from "firebase/app";
import {
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDoc,
  getFirestore,
  setDoc,
  setLogLevel,
  type Firestore,
} from "firebase/firestore/lite";
import { doc as fullDoc, setDoc as fullSetDoc } from "firebase/firestore";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from "vitest";
import { saveProfile } from "@/lib/user-profile";

// The project `npm run test:rules` starts the emulator for; a demo- project
// can never reach a real one.
const PROJECT_ID = "demo-clusterflick";
const [HOST, PORT] = (
  process.env.FIRESTORE_EMULATOR_HOST ?? "127.0.0.1:8080"
).split(":");
const EMAIL = "demo@example.com";

let env: RulesTestEnvironment;
const apps: FirebaseApp[] = [];

/** Signed in as `alice`, with the claim scripts/demo-account.js sets or not. */
function signedIn(claims: Record<string, unknown> = {}): Firestore {
  const app = initializeApp({ projectId: PROJECT_ID }, `app-${apps.length}`);
  apps.push(app);
  const db = getFirestore(app);
  connectFirestoreEmulator(db, HOST, Number(PORT), {
    mockUserToken: {
      sub: "alice",
      user_id: "alice",
      email: EMAIL,
      email_verified: true,
      ...claims,
    },
  });
  return db;
}

/** Every document a reader can have, with what they could write to it. */
const DOCUMENTS: Record<string, Record<string, unknown>> = {
  "users/alice": { watchlist: {}, seen: {}, favouriteVenues: {} },
  "users/alice/meta/films": { films: {}, people: {} },
  "users/alice/meta/alerts": { enabled: false, alerts: [], email: EMAIL },
};
/** The ones a reader may only delete. */
const DELETE_ONLY = [
  "users/alice/meta/capabilities",
  "users/alice/meta/alert-ledger",
  "users/alice/meta/letterboxd",
  "users/alice/meta/letterboxd-ledger",
  "users/alice/meta/imdb",
  "users/alice/meta/imdb-ledger",
];

beforeAll(async () => {
  // Every refusal a test expects would otherwise be logged as an error.
  setLogLevel("silent");
  env = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      host: HOST,
      port: Number(PORT),
      rules: readFileSync(
        path.join(import.meta.dirname, "..", "firestore.rules"),
        "utf8",
      ),
    },
  });
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    for (const [docPath, data] of Object.entries(DOCUMENTS)) {
      await fullSetDoc(fullDoc(db, docPath), data);
    }
    for (const docPath of DELETE_ONLY)
      await fullSetDoc(fullDoc(db, docPath), {});
  });
});

afterAll(async () => {
  await Promise.all(apps.map((app) => deleteApp(app)));
  await env.cleanup();
});

describe("the demo account", () => {
  const all = [...Object.keys(DOCUMENTS), ...DELETE_ONLY];

  test.each(all)("can read %s, and not delete it", async (docPath) => {
    const demo = signedIn({ demo: true });
    expect((await getDoc(doc(demo, docPath))).exists()).toBe(true);
    await assertFails(deleteDoc(doc(demo, docPath)));
    // The same document, for a reader without the claim.
    await assertSucceeds(deleteDoc(doc(signedIn(), docPath)));
  });

  test.each(Object.entries(DOCUMENTS))(
    "can't write %s",
    async (docPath, data) => {
      await assertFails(setDoc(doc(signedIn({ demo: true }), docPath), data));
      await assertSucceeds(setDoc(doc(signedIn(), docPath), data));
    },
  );

  test("can't claim a handle", async () => {
    const profile = { handle: "alice", public: false };
    await assertFails(
      saveProfile(signedIn({ demo: true }), "alice", profile, null),
    );
    await assertSucceeds(saveProfile(signedIn(), "alice", profile, null));
  });
});

/* eslint-disable */
/**
 * Deletes the capabilities documents of deleted accounts. See "Capabilities"
 * in docs/personalisation.md.
 *
 *   npm run prune-orphaned-capabilities            # dry run: lists them
 *   npm run prune-orphaned-capabilities -- --write # deletes them
 *
 * Needs, in the environment or .env:
 *   GOOGLE_APPLICATION_CREDENTIALS  path to a service-account key JSON
 *                                   (Firebase console → Project settings →
 *                                   Service accounts → Generate new private key)
 *   NEXT_PUBLIC_FIREBASE_PROJECT_ID the project, as for the site
 *
 * The key can read and write every reader's data: keep it out of the
 * repository.
 *
 * Why there are any: a reader can't delete a capabilities document that
 * revokes a default, since that would lift the revoke, so deleting their
 * account leaves it behind. Once the account has gone nothing reads it (a uid
 * is never reused), and only the Admin SDK can delete it. The privacy page
 * promises it goes once the account has, so run this every so often.
 *
 * A document is deleted only when Firebase Auth says its uid has no account.
 * A reader part way through deleting theirs (their data gone, waiting on a
 * fresh sign-in) still has one, so their revoke stays until they finish.
 */
const {
  AUTH_LOOKUP_LIMIT,
  chunk,
  getOrphanedUids,
} = require("./lib/orphaned-capabilities");

function loadEnv() {
  try {
    process.loadEnvFile(".env");
  } catch {
    // No .env: the environment has to carry it all.
  }
}

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set; see the top of this script`);
  return value;
}

async function main() {
  const flags = process.argv.slice(2);
  const unknown = flags.filter((flag) => flag !== "--write");
  if (unknown.length > 0) {
    throw new Error(
      `Unknown option ${unknown.join(", ")}\nUsage: npm run prune-orphaned-capabilities [-- --write]`,
    );
  }
  const write = flags.includes("--write");
  loadEnv();
  requireEnv("GOOGLE_APPLICATION_CREDENTIALS");
  const projectId = requireEnv("NEXT_PUBLIC_FIREBASE_PROJECT_ID");

  const { initializeApp, applicationDefault } = require("firebase-admin/app");
  const { getAuth } = require("firebase-admin/auth");
  const { getFirestore } = require("firebase-admin/firestore");
  initializeApp({ credential: applicationDefault(), projectId });
  const db = getFirestore();

  // Every user, deleted ones included: `listDocuments` also returns a
  // document that's gone but still has subcollections, which is what a
  // deleted account with a capabilities document left behind looks like.
  const users = await db.collection("users").listDocuments();
  const refs = users.map((user) => user.collection("meta").doc("capabilities"));
  const candidates = [];
  // Read with an empty mask: only whether each exists matters.
  for (const run of chunk(refs, 300)) {
    const snapshots = await db.getAll(...run, { fieldMask: [] });
    for (const snapshot of snapshots) {
      if (snapshot.exists) candidates.push(snapshot.ref.parent.parent.id);
    }
  }

  const orphaned = [];
  for (const run of chunk(candidates, AUTH_LOOKUP_LIMIT)) {
    const { notFound } = await getAuth().getUsers(run.map((uid) => ({ uid })));
    orphaned.push(...getOrphanedUids(run, notFound));
  }

  console.log(
    `${projectId}: ${users.length} users, ${candidates.length} with capabilities, ` +
      `${orphaned.length} of them with no account.`,
  );
  if (orphaned.length === 0) return;
  for (const uid of orphaned) console.log(`  ${uid}`);
  if (!write) {
    console.log("Dry run: nothing deleted. Run with --write to delete them.");
    return;
  }
  for (const run of chunk(orphaned, 500)) {
    const batch = db.batch();
    for (const uid of run) {
      batch.delete(db.doc(`users/${uid}/meta/capabilities`));
    }
    await batch.commit();
  }
  console.log(`Deleted ${orphaned.length}.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

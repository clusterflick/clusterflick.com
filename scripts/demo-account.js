/* eslint-disable */
/**
 * Sets up and looks after the demo account: the one account that signs in with
 * a password, for the people who review Clusterflick's listing in an
 * assistant's directory and can't receive a sign-in link. See "The demo
 * account" in docs/personalisation.md.
 *
 *   npm run demo-account                            # dry run: writes nothing
 *   npm run demo-account -- --write                 # sets it up, or refreshes its lists
 *   npm run demo-account -- --new-password --write  # and changes the password
 *   npm run demo-account -- --off --write           # switches it off; --write alone puts it back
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
 * The password is made here and printed once, when the account is first set
 * up and whenever a new one is asked for. It's kept nowhere else: put it
 * straight into a password manager.
 *
 * The account's lists are films showing now, from the live site, so run it
 * again before each submission. Deploy firestore.rules first: the `demo` claim
 * this sets is what they refuse the account's own writes by.
 */
const { randomBytes } = require("node:crypto");
const {
  CURRENT_DATA_FILE,
  DATA_FORMAT_VERSION,
} = require("../packages/catalogue/src/data-format.mjs");
const { email } = require("../src/data/demo-account.json");
const {
  WATCHLIST_SIZE,
  parseArgs,
  restoreIds,
  pickFilms,
  buildDocuments,
  buildCapabilities,
} = require("./lib/demo-account");

const DATA_URL = "https://clusterflick.com/data";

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

async function fetchData(filename) {
  const response = await fetch(`${DATA_URL}/${filename}`);
  if (!response.ok) {
    throw new Error(`${DATA_URL}/${filename} answered ${response.status}`);
  }
  return response.json();
}

async function fetchListings() {
  const current = await fetchData(CURRENT_DATA_FILE);
  if (current.formatVersion !== DATA_FORMAT_VERSION) {
    throw new Error(
      `The live listings are in format ${current.formatVersion}, and this reads ${DATA_FORMAT_VERSION}`,
    );
  }
  const meta = await fetchData(current.meta);
  const chunks = await Promise.all(meta.filenames.map(fetchData));
  return { ...meta, movies: restoreIds(Object.assign({}, ...chunks)) };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  loadEnv();
  requireEnv("GOOGLE_APPLICATION_CREDENTIALS");
  const projectId = requireEnv("NEXT_PUBLIC_FIREBASE_PROJECT_ID");

  const { initializeApp, applicationDefault } = require("firebase-admin/app");
  const { getAuth } = require("firebase-admin/auth");
  const { getFirestore } = require("firebase-admin/firestore");
  initializeApp({ credential: applicationDefault(), projectId });
  const auth = getAuth();

  let user = await auth.getUserByEmail(email).catch((error) => {
    if (error.code === "auth/user-not-found") return null;
    throw error;
  });
  const documentsOf = (uid) => {
    const lists = getFirestore().collection("users").doc(uid);
    const meta = lists.collection("meta");
    return {
      lists,
      details: meta.doc("films"),
      capabilities: meta.doc("capabilities"),
    };
  };
  const state = !user
    ? "doesn't exist yet"
    : user.disabled
      ? "is switched off"
      : user.customClaims?.demo
        ? "is set up"
        : "is an ordinary account, which this makes the demo account";
  console.log(`${email} in ${projectId} ${state}.`);

  const now = Date.now();
  if (args.off) {
    if (!user) return;
    if (!user.customClaims?.demo) {
      throw new Error("Only the demo account can be switched off from here");
    }
    if (!args.write) {
      console.log("Dry run: would switch it off. Run with --write to apply.");
      return;
    }
    await documentsOf(user.uid).capabilities.set(buildCapabilities(true, now));
    await auth.updateUser(user.uid, { disabled: true });
    await auth.revokeRefreshTokens(user.uid);
    console.log(
      "Done: nobody can sign in to it, and assistants connected to it stop within five minutes.",
    );
    return;
  }

  const listings = await fetchListings();
  const picked = pickFilms(listings.movies, now);
  const { lists, details } = buildDocuments(picked, listings, now);
  picked.forEach(({ movie, weeks, showings }, index) => {
    if (index === 0) console.log("\nWatchlist:");
    if (index === WATCHLIST_SIZE) console.log("Seen:");
    console.log(
      `  ${movie.title} (${movie.year}, ${movie.classification}): ${showings} showings, in ${weeks} of the next 8 weeks`,
    );
  });
  console.log("My Venues:");
  for (const { name } of Object.values(lists.favouriteVenues)) {
    console.log(`  ${name}`);
  }
  console.log("");

  // Without the claim it has never finished being set up, so whatever
  // password it has was never shown to anyone.
  const setsPassword = args.newPassword || !user?.customClaims?.demo;
  if (!args.write) {
    console.log(
      `Dry run: would ${user ? "replace" : "create the account with"} these lists${setsPassword ? " and set a new password" : ", keeping its password"}. Run with --write to apply.`,
    );
    return;
  }

  // Verified, as an account made by a sign-in link is: the Workers refuse one
  // that isn't.
  user = user
    ? await auth.updateUser(user.uid, { disabled: false, emailVerified: true })
    : await auth.createUser({ email, emailVerified: true });
  const documents = documentsOf(user.uid);
  const batch = getFirestore().batch();
  batch.set(documents.lists, lists);
  batch.set(documents.details, details);
  batch.set(documents.capabilities, buildCapabilities(false, now));
  await batch.commit();

  let password;
  if (setsPassword) {
    password = randomBytes(24).toString("base64url");
    // Ends every session signed in with the old one, too.
    await auth.updateUser(user.uid, { password });
  }
  // Last, so a run that stops short makes a new password next time rather
  // than leaving one nobody saw.
  await auth.setCustomUserClaims(user.uid, {
    ...user.customClaims,
    demo: true,
  });

  console.log("Done.");
  if (password) {
    console.log(
      `\nThe password, shown only this once:\n\n  ${password}\n\nPut it in a password manager. If it's lost, run this with --new-password.`,
    );
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

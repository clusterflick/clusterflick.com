import { readFileSync } from "node:fs";
import { DEFAULT_CAPABILITY_IDS } from "@clusterflick/accounts/capability-ids.mjs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import {
  ALERT_TRIGGERS,
  ALERT_VENUE_SCOPES,
  MAX_ALERTS,
} from "@clusterflick/accounts/alerts";
import {
  DISPLAY_NAME_MAX_LENGTH,
  FAVOURITE_PATTERN_SOURCES,
  FAVOURITE_TITLE_MAX_LENGTH,
  FAVOURITES_MAX,
  getForbiddenNameClassForRules,
  LINK_PATTERN_SOURCES,
  PROFILE_LINK_IDS,
  PROFILE_SECTION_IDS,
  RESERVED_HANDLES,
  WEBSITE_MAX_LENGTH,
} from "@/lib/user-profile";

// The rules can't import the module, so they keep their own copy of the
// handle checks. These hold it to the module's.
describe("the rules' copy of the handle checks", () => {
  const rules = readFileSync(
    path.join(import.meta.dirname, "..", "firestore.rules"),
    "utf8",
  );
  const body = rules.match(/function isClaimableHandle[\s\S]*?\n {2}\}/)?.[0];

  test("has the same reserved handles", () => {
    const list = body?.match(/handle in \[([\s\S]*?)\]/)?.[1];
    const reserved = [...(list ?? "").matchAll(/'([^']+)'/g)].map(
      ([, handle]) => handle,
    );
    expect(reserved.sort()).toEqual([...RESERVED_HANDLES].sort());
  });

  test("has the same pattern and lengths", () => {
    expect(body).toContain("handle.matches('^[a-z0-9_-]{3,30}$')");
  });
});

describe("the rules' copy of the profile sections", () => {
  const rules = readFileSync(
    path.join(import.meta.dirname, "..", "firestore.rules"),
    "utf8",
  );
  const body = rules.match(/function isProfileSections[\s\S]*?\n {2}\}/)?.[0];
  const sorted = [...PROFILE_SECTION_IDS].sort();
  const listed = (method: string) =>
    [
      ...(
        body?.match(new RegExp(`keys\\(\\)\\.${method}\\(\\[(.*?)\\]`))?.[1] ??
        ""
      ).matchAll(/'([^']+)'/g),
    ]
      .map(([, id]) => id)
      .sort();

  test("allows exactly the module's sections, and requires them all", () => {
    expect(listed("hasOnly")).toEqual(sorted);
    expect(listed("hasAll")).toEqual(sorted);
  });

  test("requires each to be a boolean", () => {
    for (const id of sorted) expect(body).toContain(`sections.${id} is bool`);
  });
});

describe("the rules' copy of the display name and link checks", () => {
  const rules = readFileSync(
    path.join(import.meta.dirname, "..", "firestore.rules"),
    "utf8",
  );
  const nameBody = rules.match(/function isDisplayName[\s\S]*?\n {2}\}/)?.[0];
  const linksBody = rules.match(/function isProfileLinks[\s\S]*?\n {2}\}/)?.[0];

  test("refuses the same characters in a name", () => {
    expect(nameBody).toContain(
      `name.matches('[^${getForbiddenNameClassForRules()}]+')`,
    );
  });

  test("has the same name length", () => {
    expect(nameBody).toContain(`name.size() <= ${DISPLAY_NAME_MAX_LENGTH}`);
  });

  test("allows exactly the module's links", () => {
    const keys = [
      ...(linksBody?.match(/hasOnly\(\[(.*?)\]/)?.[1] ?? "").matchAll(
        /'([^']+)'/g,
      ),
    ].map(([, id]) => id);
    expect(keys.sort()).toEqual([...PROFILE_LINK_IDS].sort());
  });

  // A JavaScript pattern as the rules write it: whole-string already, and
  // inside a string, so each backslash doubled.
  const asRules = (source: string) =>
    source
      .replace(/^\^|\$$/g, "")
      .replace(/\\\//g, "/")
      .replace(/\\/g, "\\\\");

  test.each(PROFILE_LINK_IDS)("has the same pattern for %s", (id) => {
    expect(linksBody).toContain(
      `links.${id}.matches('${asRules(LINK_PATTERN_SOURCES[id])}')`,
    );
  });

  test("has the same website length", () => {
    expect(linksBody).toContain(
      `links.website.size() <= ${WEBSITE_MAX_LENGTH}`,
    );
  });
});

describe("the rules' copy of the favourite film checks", () => {
  const rules = readFileSync(
    path.join(import.meta.dirname, "..", "firestore.rules"),
    "utf8",
  );
  const listBody = rules.match(/function isFavourites\b[\s\S]*?\n {2}\}/)?.[0];
  const filmBody = rules.match(/function isFavouriteFilm[\s\S]*?\n {2}\}/)?.[0];

  test("allows the same number, and checks every place", () => {
    expect(listBody).toContain(`favourites.size() <= ${FAVOURITES_MAX}`);
    for (let index = 0; index < FAVOURITES_MAX; index++) {
      expect(listBody).toContain(`isFavouriteFilm(favourites[${index}])`);
    }
  });

  const asRules = (source: string) =>
    source.replace(/^\^|\$$/g, "").replace(/\\\//g, "/");

  test.each(Object.entries(FAVOURITE_PATTERN_SOURCES))(
    "has the same pattern for %s",
    (field, source) => {
      expect(filmBody).toContain(`film.${field}.matches('${asRules(source)}')`);
    },
  );

  test("has the same title length", () => {
    expect(filmBody).toContain(
      `film.title.size() <= ${FAVOURITE_TITLE_MAX_LENGTH}`,
    );
  });
});

describe("the rules' copy of the alert checks", () => {
  const rules = readFileSync(
    path.join(import.meta.dirname, "..", "firestore.rules"),
    "utf8",
  );
  const alerts = rules.match(/function isAlerts[\s\S]*?\n {2}\}/)?.[0];
  const watchlist = rules.match(
    /function isWatchlistAlert[\s\S]*?\n {2}\}/,
  )?.[0];

  test("allows the same number of alerts, and checks every place", () => {
    expect(alerts).toContain(`alerts.size() <= ${MAX_ALERTS}`);
    for (let place = 0; place < MAX_ALERTS; place++) {
      expect(alerts).toContain(`isWatchlistAlert(alerts[${place}])`);
    }
  });

  test("allows exactly the module's triggers", () => {
    const listed = [
      ...(watchlist?.match(/notify\.hasOnly\(\[(.*?)\]/)?.[1] ?? "").matchAll(
        /'([^']+)'/g,
      ),
    ].map(([, trigger]) => trigger);
    expect(listed.sort()).toEqual([...ALERT_TRIGGERS].sort());
  });

  test("allows exactly the module's new-venue scopes", () => {
    const listed = [
      ...(watchlist?.match(/newVenueScope in \[(.*?)\]/)?.[1] ?? "").matchAll(
        /'([^']+)'/g,
      ),
    ].map(([, scope]) => scope);
    expect(listed.sort()).toEqual([...ALERT_VENUE_SCOPES].sort());
  });
});

describe("the rules' copy of the default capabilities", () => {
  const rules = readFileSync(
    path.join(import.meta.dirname, "..", "firestore.rules"),
    "utf8",
  );
  const quoted = (list: string | undefined) =>
    [...(list ?? "").matchAll(/'([^']+)'/g)].map(([, id]) => id).sort();

  test("grants the same capabilities by default", () => {
    const body = rules.match(/function hasCapability[\s\S]*?\n {4}\}/)?.[0];
    expect(quoted(body?.match(/capability in \[(.*?)\]/)?.[1])).toEqual(
      [...DEFAULT_CAPABILITY_IDS].sort(),
    );
  });

  test("keeps a revoke of each of them from being deleted", () => {
    const body = rules.match(
      /match \/users\/\{userId\}\/meta\/capabilities \{[\s\S]*?\n {4}\}/,
    )?.[0];
    for (const id of DEFAULT_CAPABILITY_IDS) {
      expect(body).toContain(
        `'${id}' in resource.data\n          && 'revokedAt' in resource.data.${id}`,
      );
    }
  });
});

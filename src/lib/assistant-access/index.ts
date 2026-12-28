/**
 * Where a reader's AI assistant connects to search the listings: api-mcp, a
 * Worker on a host of its own, so its OAuth addresses (`/.well-known/…`)
 * stay clear of the site's. `NEXT_PUBLIC_MCP_ORIGIN` points a local build at
 * `wrangler dev`.
 */
export const MCP_ORIGIN =
  process.env.NEXT_PUBLIC_MCP_ORIGIN || "https://mcp.clusterflick.com";

/** The address a reader adds to their assistant. */
export const MCP_URL = `${MCP_ORIGIN}/mcp`;

/**
 * Links that open an assistant with the address filled in, for the reader to
 * confirm there: none of them adds anything by itself. The formats are each
 * assistant's own:
 *
 * - Claude: https://claude.com/docs/connectors/building/directory-vs-custom
 * - Grok Build, called Cursor until November 2026, whose link still says so:
 *   https://docs.grok.com/build/agents-window/mcp/install-links
 * - VS Code: https://code.visualstudio.com/api/extension-guides/ai/mcp
 *
 * ChatGPT, Grok, Mistral and Perplexity have no such link, so they get steps
 * instead.
 */
export function getInstallLinks(url: string) {
  const claude = new URLSearchParams({
    modal: "add-custom-connector",
    connectorName: "Clusterflick",
    connectorUrl: url,
  });
  const cursor = new URLSearchParams({
    name: "clusterflick",
    config: btoa(JSON.stringify({ url })),
  });
  const vsCode = JSON.stringify({ name: "clusterflick", type: "http", url });
  return {
    claude: `https://claude.ai/customize/connectors?${claude}`,
    cursor: `cursor://anysphere.cursor-deeplink/mcp/install?${cursor}`,
    vsCode: `vscode:mcp/install?${encodeURIComponent(vsCode)}`,
  };
}

/** The hash that opens /personalise/ on its AI assistant panel. */
export const ASSISTANT_PANEL_HASH = "assistant";

/**
 * The sign-in the Worker sent the reader here to finish, from /connect/'s
 * `state`: what the OAuth library hands out (32 random bytes, base64url), or
 * null for anything else. Checked so a crafted link can't put anything else
 * into the address the reader's sign-in is posted to.
 */
export function parseConnectState(search: string): string | null {
  const state = new URLSearchParams(search).get("state");
  return state && /^[A-Za-z0-9_-]{43}$/.test(state) ? state : null;
}

/**
 * Where /connect/ posts the reader's sign-in: always the Worker, never an
 * address taken from the link, so a link can't send it anywhere else.
 */
export function getConnectCallbackUrl(state: string): string {
  return `${MCP_ORIGIN}/callback?state=${encodeURIComponent(state)}`;
}

/** An assistant the reader has connected, as api-mcp describes it. */
export type Connection = {
  id: string;
  /** What the assistant calls itself. */
  name: string;
  /** For one that publishes its details: the domain it publishes them on. */
  domain?: string;
  /** Epoch milliseconds. */
  connectedAt: number;
  /** What the reader allowed it, as OAuth scopes. */
  scopes: string[];
};

/**
 * What each of api-mcp's scopes lets an assistant do, as the panel says it,
 * in order (api-mcp's `src/scopes.ts`). A connection keeps the scopes it was
 * given, so one made before a scope was added, or with it unticked, lacks it
 * until it's connected again; the panel says which.
 */
export const ASSISTANT_SCOPES = [
  {
    scope: "listings",
    can: "Searches the listings",
    cannot: "Can't search the listings",
  },
  {
    scope: "lists",
    can: "Sees your watchlist, Seen list and venues",
    cannot: "Can't see your watchlist, Seen list or venues",
  },
] as const;

/**
 * What a connection can do and what it can't, one line per scope in
 * `ASSISTANT_SCOPES`' order, each marked on or off for the panel to draw.
 */
export function describeScopes(scopes: string[]) {
  const granted = new Set(scopes);
  return ASSISTANT_SCOPES.map(({ scope, can, cannot }) => {
    const on = granted.has(scope);
    return { scope, on, label: on ? can : cannot };
  });
}

const CONNECTIONS_URL = `${MCP_ORIGIN}/connections`;

/** The reader's connected assistants, newest first. */
export async function listConnections(idToken: string): Promise<Connection[]> {
  const response = await fetch(CONNECTIONS_URL, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!response.ok) {
    throw new Error(`Listing connections failed: ${response.status}`);
  }
  return ((await response.json()) as { connections: Connection[] }).connections;
}

/**
 * Disconnects one assistant: its access ends at once, and it would have to
 * be signed in again.
 */
export async function disconnectAssistant(
  idToken: string,
  id: string,
): Promise<void> {
  const response = await fetch(`${CONNECTIONS_URL}/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!response.ok) {
    throw new Error(`Disconnecting failed: ${response.status}`);
  }
}

/**
 * Disconnects every assistant the reader has connected, which deleting their
 * account does first: the Worker keeps each connection under the reader's
 * id, and once the account is gone there's no ID token left to remove them
 * with. Throws if the Worker refuses, so the deletion stops with nothing yet
 * deleted rather than leaving connections behind.
 */
export async function disconnectAllAssistants(idToken: string): Promise<void> {
  const response = await fetch(CONNECTIONS_URL, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!response.ok) {
    throw new Error(`Disconnecting all failed: ${response.status}`);
  }
}

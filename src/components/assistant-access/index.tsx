"use client";

import { useEffect, useId, useState } from "react";
import clsx from "clsx";
import { formatDateLong } from "@clusterflick/catalogue/utils/format-date";
import Button, { ButtonAnchor } from "@/components/button";
import ReleaseDot from "@/components/release-dot";
import {
  describeScopes,
  disconnectAssistant,
  getInstallLinks,
  listConnections,
  MCP_URL,
  type Connection,
} from "@/lib/assistant-access";
import { useUserContext } from "@/state/user-context";
import { ChevronDownIcon } from "@/components/icons";
import OnOffList from "@/components/on-off-list";
import styles from "./assistant-access.module.css";

const INSTALL_LINKS = getInstallLinks(MCP_URL);

/**
 * Where a reader sets up their AI assistant, on /personalise/ and /assistant.
 * On the left, buttons that open an assistant ready to add Clusterflick, and
 * one that shows the address and how to add it for the rest; adding it signs
 * the reader in through /connect/ the first time. On the right, the
 * assistants they've connected, each saying what it can see, to disconnect.
 * What one can see is the connection's, chosen when it was connected, so the
 * panel doesn't describe it for them all.
 */
export default function AssistantAccess({ className }: { className?: string }) {
  const [copied, setCopied] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const stepsId = useId();

  const copy = () => {
    navigator.clipboard.writeText(MCP_URL).then(
      () => setCopied(true),
      (error) => console.error("Failed to copy the address", error),
    );
  };

  return (
    <div className={clsx(styles.panel, className)}>
      <section className={styles.section}>
        <h3 className={styles.title}>Connect your assistant</h3>
        <p className={styles.text}>
          Your AI assistant can search Clusterflick&apos;s listings for you: ask
          it what&apos;s on near you tonight, or when a film is showing. Add
          Clusterflick to it, and sign in here when it asks. You choose what
          each assistant can see when you connect it.
        </p>
        <div className={styles.actions}>
          <ButtonAnchor
            variant="secondary"
            size="sm"
            href={INSTALL_LINKS.claude}
            target="_blank"
            rel="noopener noreferrer"
          >
            Add to Claude
          </ButtonAnchor>
          {/* These two open the app itself, so there's no tab to open. */}
          <ButtonAnchor
            variant="secondary"
            size="sm"
            href={INSTALL_LINKS.cursor}
          >
            Add to Grok Build (Cursor)
          </ButtonAnchor>
          <ButtonAnchor
            variant="secondary"
            size="sm"
            href={INSTALL_LINKS.vsCode}
          >
            Add to VS Code
          </ButtonAnchor>
          {/* Named for ChatGPT, which has no link to fill the address in: its
              readers would otherwise see no button for them. */}
          <Button
            variant="secondary"
            size="sm"
            className={clsx(styles.toggle, showSteps && styles.toggleOpen)}
            onClick={() => setShowSteps(!showSteps)}
            aria-expanded={showSteps}
            aria-controls={stepsId}
          >
            ChatGPT or another
            <ChevronDownIcon size={14} aria-hidden="true" />
          </Button>
        </div>
      </section>
      {/* Between the two for reading order, and so it opens right under its
          button on a phone; the stylesheet gives it a row of its own beside
          them. */}
      <div id={stepsId} className={styles.manual} hidden={!showSteps}>
        <p className={styles.text}>
          Add this address yourself, for any other assistant or if a button
          doesn&apos;t fill it in.
        </p>
        <div className={styles.addressRow}>
          <input
            className={styles.address}
            type="text"
            readOnly
            value={MCP_URL}
            aria-label="The address to add to your assistant"
            onFocus={(event) => event.currentTarget.select()}
            onClick={(event) => event.currentTarget.select()}
          />
          <Button variant="secondary" size="sm" onClick={copy}>
            {copied ? "Copied" : "Copy address"}
          </Button>
        </div>
        <ul className={styles.steps}>
          <li className={styles.text}>
            <strong>ChatGPT</strong>, on the web: Plugins → + → Add custom MCP
            server, then paste the address. Not every plan has it.
          </li>
          <li className={styles.text}>
            <strong>Claude</strong>: use the button above, which opens{" "}
            <a
              href={INSTALL_LINKS.claude}
              target="_blank"
              rel="noopener noreferrer"
            >
              our page in its directory
            </a>
            . On a Team or Enterprise plan, an owner may have to add it first.
          </li>
          <li className={styles.text}>
            <strong>Claude Code</strong>: run{" "}
            <code>claude mcp add --transport http clusterflick {MCP_URL}</code>
          </li>
          <li className={styles.text}>
            <strong>Grok</strong>: at grok.com/connectors, New Connector →
            Custom, then paste the address.
          </li>
          <li className={styles.text}>
            <strong>Mistral</strong>: Connectors → Add Connector → Custom MCP
            Connector, then paste the address.
          </li>
          <li className={styles.text}>
            <strong>Perplexity</strong>: Plugins → Add custom → Connector → Add
            MCP connector → Remote, then paste the address and choose OAuth 2.0.
          </li>
          <li className={styles.text}>
            <strong>Any other assistant</strong> that supports remote MCP
            servers with sign-in: add the address as an MCP server.
          </li>
        </ul>
      </div>
      <ConnectedAssistants />
    </div>
  );
}

type ConnectionsState =
  | { step: "loading" }
  | { step: "failed" }
  | { step: "loaded"; connections: Connection[] };

/**
 * The assistants the reader has connected, each to disconnect: its access
 * ends at once, and it would have to be signed in again. When one was last
 * used isn't kept, so it isn't shown.
 */
function ConnectedAssistants() {
  const { getIdToken } = useUserContext();
  const [state, setState] = useState<ConnectionsState>({ step: "loading" });
  const [removing, setRemoving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getIdToken()
      .then(listConnections)
      .then(
        (connections) => {
          if (!cancelled) setState({ step: "loaded", connections });
        },
        (failure) => {
          console.error("Failed to load connected assistants", failure);
          if (!cancelled) setState({ step: "failed" });
        },
      );
    return () => {
      cancelled = true;
    };
  }, [getIdToken]);

  const disconnect = async (id: string) => {
    setRemoving(id);
    setError(null);
    try {
      await disconnectAssistant(await getIdToken(), id);
      setState((current) =>
        current.step === "loaded"
          ? {
              step: "loaded",
              connections: current.connections.filter((c) => c.id !== id),
            }
          : current,
      );
    } catch (failure) {
      console.error("Failed to disconnect an assistant", failure);
      setError("We couldn't disconnect it. Please try again.");
    } finally {
      setRemoving(null);
    }
  };

  return (
    <section className={styles.section}>
      <h3 className={styles.title}>Connected assistants</h3>
      {state.step === "loading" ? (
        <p className={styles.text}>Checking…</p>
      ) : state.step === "failed" ? (
        <p className={styles.text}>
          We couldn&apos;t load your connected assistants just now.
        </p>
      ) : state.connections.length === 0 ? (
        <p className={styles.text}>
          None yet. Once you&apos;ve added Clusterflick and signed in, your
          assistant shows here.
        </p>
      ) : (
        <ul className={styles.connections}>
          {state.connections.map((connection) => {
            const scopes = describeScopes(connection.scopes);
            return (
              <li key={connection.id} className={styles.connection}>
                <div className={styles.details}>
                  <span className={styles.text}>
                    <ReleaseDot />{" "}
                    <strong className={styles.name}>{connection.name}</strong>
                    {connection.domain && connection.domain !== connection.name
                      ? ` (${connection.domain})`
                      : ""}
                    , connected {formatDateLong(connection.connectedAt)}
                  </span>
                  <OnOffList
                    label="What it can see"
                    items={scopes.map(({ scope, on, label }) => ({
                      id: scope,
                      on,
                      label,
                    }))}
                  />
                  {scopes.some(({ on }) => !on) && (
                    <span className={styles.text}>
                      To allow more, disconnect it and connect it again.
                    </span>
                  )}
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={removing !== null}
                  onClick={() => disconnect(connection.id)}
                >
                  {removing === connection.id ? "Disconnecting…" : "Disconnect"}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </section>
  );
}

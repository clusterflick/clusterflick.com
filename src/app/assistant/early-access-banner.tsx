"use client";

import { ButtonAnchor } from "@/components/button";
import { useAssistantAccess } from "@/hooks/use-assistant-access";
import { ASSISTANT_PANEL_HREF } from "@/lib/assistant-access";
import styles from "./page.module.css";

const EARLY_ACCESS_HREF = `mailto:hello@clusterflick.com?subject=${encodeURIComponent(
  "Early access: AI assistant",
)}`;

/**
 * Asks for early access, unless the reader already has it: then it sends them
 * to the AI assistant panel on /personalise/, which has the address, how to
 * add it, and their connected assistants. The static HTML is the ask, which
 * is what most readers see, and the swap happens once their capabilities are
 * read.
 */
export default function EarlyAccessBanner() {
  const hasAccess = useAssistantAccess();

  return hasAccess ? (
    <div className={styles.banner}>
      <p className={styles.bannerText}>
        You have early access. Add Clusterflick to your assistant from your
        account.
      </p>
      {/* A full load rather than a <Link>: the panel is chosen from the
          address as /personalise/ mounts, and a client navigation can mount
          it before the address has changed. */}
      <ButtonAnchor href={ASSISTANT_PANEL_HREF} variant="primary">
        Set it up
      </ButtonAnchor>
    </div>
  ) : (
    <div className={styles.banner}>
      <p className={styles.bannerText}>
        Opening to everyone with a Clusterflick account in the new year.
      </p>
      <ButtonAnchor href={EARLY_ACCESS_HREF} variant="primary">
        Ask for early access
      </ButtonAnchor>
    </div>
  );
}

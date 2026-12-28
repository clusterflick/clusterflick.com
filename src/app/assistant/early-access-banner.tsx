"use client";

import { ButtonAnchor } from "@/components/button";
import { useAssistantAccess } from "@/hooks/use-assistant-access";
import { SET_UP_ID } from "./set-up";
import styles from "./page.module.css";

const EARLY_ACCESS_HREF = `mailto:hello@clusterflick.com?subject=${encodeURIComponent(
  "Early access: AI assistant",
)}`;

/**
 * Asks for early access, unless the reader already has it: then it leads to
 * the set-up section further down the page (`SetUp`). The static HTML is the
 * ask, which is what most readers see, and the swap happens once their
 * capabilities are read.
 */
export default function EarlyAccessBanner() {
  const hasAccess = useAssistantAccess();

  return hasAccess ? (
    <div className={styles.banner}>
      <p className={styles.bannerText}>
        You have early access. Add Clusterflick to your assistant below.
      </p>
      <ButtonAnchor href={`#${SET_UP_ID}`} variant="primary">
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

"use client";

import AssistantAccess from "@/components/assistant-access";
import LoadingIndicator from "@/components/loading-indicator";
import { useAssistantAccess } from "@/hooks/use-assistant-access";
import { useUserContext } from "@/state/user-context";
import SignInForm from "../personalise/sign-in-form";
import styles from "./page.module.css";

/**
 * The AI assistant panel from /personalise/, so a reader can connect from the
 * page that told them about it. It lists their connections, so it needs them
 * signed in: the form is here too, and its link comes back to this page.
 */
export default function SetUp() {
  const { status } = useUserContext();
  const hasAccess = useAssistantAccess();

  if (status === "unavailable") {
    return (
      <p className={styles.setUpText}>
        Signing in isn&apos;t switched on in this build.
      </p>
    );
  }
  if (status === "checking") {
    return <LoadingIndicator message="Checking whether you're signed in…" />;
  }
  if (status === "signed-out") {
    return (
      <>
        <p className={styles.setUpText}>
          You need a Clusterflick account, which is free. Sign in and we&apos;ll
          bring you back here to add Clusterflick to your assistant.
        </p>
        <SignInForm returnTo="/assistant/" />
      </>
    );
  }
  // Every account has it until it's taken away, so only a known no hides it.
  if (hasAccess === false) {
    return (
      <p className={styles.setUpText}>
        AI assistant access isn&apos;t available on your account.{" "}
        <a href="mailto:hello@clusterflick.com">Email us</a> if you think it
        should be.
      </p>
    );
  }
  return <AssistantAccess />;
}

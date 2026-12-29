"use client";

import AssistantAccess from "@/components/assistant-access";
import ContentSection from "@/components/content-section";
import { useAssistantAccess } from "@/hooks/use-assistant-access";

export const SET_UP_ID = "set-up";

/**
 * The AI assistant panel from /personalise/, for a reader who can use it, so
 * they can connect from the page that told them about it. Nothing for anyone
 * else: the banner above asks them for early access.
 */
export default function SetUp() {
  const hasAccess = useAssistantAccess();
  if (!hasAccess) return null;
  return (
    <ContentSection title="Set it up" id={SET_UP_ID}>
      <AssistantAccess />
    </ContentSection>
  );
}

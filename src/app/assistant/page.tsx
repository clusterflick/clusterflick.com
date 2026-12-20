import type { Metadata } from "next";
import HeroSection from "@/components/hero-section";
import StandardPageLayout from "@/components/standard-page-layout";
import OutlineHeading from "@/components/outline-heading";
import ContentSection from "@/components/content-section";
import ChatDemo from "@/components/chat-demo";
import Tag from "@/components/tag";
import { ButtonAnchor } from "@/components/button";
import { getStaticData } from "@/utils/get-static-data";
import { getAssistantDemo } from "@/utils/get-assistant-demo";
import { VENUE_COUNT_FLOOR } from "@/utils/venue-count";
import styles from "./page.module.css";

const EARLY_ACCESS_HREF = `mailto:hello@clusterflick.com?subject=${encodeURIComponent(
  "Early access: AI assistant",
)}`;

export const metadata: Metadata = {
  title: "Ask your AI assistant what's on in London",
  description:
    "Connect your AI assistant to Clusterflick and ask about films in London in your own words. Coming to Clusterflick accounts in the new year.",
  alternates: {
    canonical: "/assistant",
  },
  // Not linked from anywhere or in the sitemap until it opens to everyone
  // with an account; take this out then.
  robots: { index: false, follow: true },
};

function EarlyAccessButton() {
  return (
    <ButtonAnchor href={EARLY_ACCESS_HREF} variant="primary">
      Ask for early access
    </ButtonAnchor>
  );
}

export default async function AssistantPage() {
  const data = await getStaticData();
  const builtAt = new Date().toISOString();
  const scenarios = getAssistantDemo(data, Date.parse(builtAt));

  return (
    <StandardPageLayout
      hero={
        <HeroSection
          backgroundImage="/images/light-circles.jpg"
          backgroundImageAlt="Abstract blurred cinema lights"
          align="center"
          className={styles.hero}
        >
          <Tag color="pink" className={styles.comingSoon}>
            Coming soon
          </Tag>
          <OutlineHeading className={styles.title}>
            Ask your AI assistant
          </OutlineHeading>
          <p className={styles.tagline}>
            Connect your AI assistant to Clusterflick and ask what&apos;s on in
            your own words. It searches every listing at over{" "}
            {VENUE_COUNT_FLOOR} London venues, can check your watchlist, and
            links you straight to book.
          </p>
          <div className={styles.banner}>
            <p className={styles.bannerText}>
              Opening to everyone with a Clusterflick account in the new year.
            </p>
            <EarlyAccessButton />
          </div>
        </HeroSection>
      }
    >
      <ContentSection title="See it in action">
        <ChatDemo scenarios={scenarios} builtAt={builtAt} />
        <p className={styles.caption}>
          The films, times and venues are real, from today&apos;s listings. The
          questions are examples, and so is the watchlist.
        </p>
      </ContentSection>

      <ContentSection title="What it can do">
        <ul className={styles.features}>
          <li>
            <h3>Search every listing</h3>
            <p>
              By place, day, time, format, rating, occasion, accessibility,
              director or cast, all in one sentence. It asks Clusterflick rather
              than guessing, so what it tells you is what&apos;s listed.
            </p>
          </li>
          <li>
            <h3>Know your lists, if you let it</h3>
            <p>
              Your watchlist, Seen list and venues, so it can find what you want
              to see near where you&apos;ll be and skip what you&apos;ve seen.
              You choose whether it can see them when you connect it.
            </p>
          </li>
          <li>
            <h3>Send you to book</h3>
            <p>
              Every answer links to the film on Clusterflick and to the
              venue&apos;s own booking page.
            </p>
          </li>
        </ul>
      </ContentSection>

      <ContentSection title="What it can't do">
        <p className={styles.body}>
          It only reads. It can&apos;t book or pay for tickets, change your
          lists, or see anything else in your account. You can disconnect it
          from your account at any time, and it stops working straight away.
        </p>
      </ContentSection>

      <ContentSection title="How it works">
        <ol className={styles.steps}>
          <li>
            Add Clusterflick to your assistant as a connector, using the address
            on your account page.
          </li>
          <li>
            Sign in with your Clusterflick account, and choose whether your
            assistant can see your lists.
          </li>
          <li>Ask it what&apos;s on.</li>
        </ol>
        <p className={styles.body}>
          It works with any assistant that can add a connector (an MCP server).
        </p>
      </ContentSection>

      <ContentSection title="Early access">
        <p className={styles.body}>
          Until then it&apos;s by invitation. If you&apos;d like to try it
          sooner, email me and say which assistant you use.
        </p>
        <EarlyAccessButton />
      </ContentSection>
    </StandardPageLayout>
  );
}

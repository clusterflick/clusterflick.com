import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import HeroSection from "@/components/hero-section";
import StandardPageLayout from "@/components/standard-page-layout";
import OutlineHeading from "@/components/outline-heading";
import ContentSection from "@/components/content-section";
import ChatDemo from "@/components/chat-demo";
import MoviePoster from "@/components/movie-poster";
import Tag from "@/components/tag";
import { ButtonAnchor } from "@/components/button";
import { getStaticData } from "@/utils/get-static-data";
import {
  getAssistantDemo,
  getAssistantDemoPosters,
} from "@/utils/get-assistant-demo";
import { VENUE_COUNT_FLOOR } from "@/utils/venue-count";
import ExampleQuestions from "./example-questions";
import styles from "./page.module.css";

const EARLY_ACCESS_HREF = `mailto:hello@clusterflick.com?subject=${encodeURIComponent(
  "Early access: AI assistant",
)}`;

/** Posters in the hero's fan: an odd number, so one sits in the middle. */
const FAN_SIZE = 7;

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

const FEATURES = [
  {
    icon: "/images/icons/neon-projector.svg",
    title: "Search every listing",
    text: "By place, day, time, format, rating, occasion, accessibility, director or cast, all in one sentence. Every answer comes from the listings, not guesswork.",
  },
  {
    icon: "/images/icons/neon-clapper.svg",
    title: "Knows what you want to see",
    text: "With your say-so, it reads your watchlist, Seen list and venues, so it finds what you're after and skips what you've seen. Disconnect it any time.",
  },
  {
    icon: "/images/icons/neon-ticket.svg",
    title: "Book direct with the venue",
    text: "No middleman and no fees from us. Every answer links straight to the cinema's own booking page, so you book with the venue itself.",
  },
];

const STEPS = [
  "Add Clusterflick to your assistant as a connector, using the address on your account page.",
  "Sign in with your Clusterflick account, and choose whether your assistant can see your lists.",
  "Ask it what's on.",
];

export default async function AssistantPage() {
  const data = await getStaticData();
  const builtAt = new Date().toISOString();
  const scenarios = getAssistantDemo(data, Date.parse(builtAt));
  const posters = getAssistantDemoPosters(scenarios, FAN_SIZE);
  const middle = (posters.length - 1) / 2;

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
          {/* Decorative: the films are named in the conversation below. */}
          {posters.length > 0 && (
            <div className={styles.fan} aria-hidden="true">
              {posters.map((poster, index) => (
                <div
                  key={poster.id}
                  className={styles.fanPoster}
                  style={
                    {
                      "--offset": index - middle,
                      "--distance": Math.abs(index - middle),
                    } as CSSProperties
                  }
                >
                  <MoviePoster
                    posterPath={poster.posterPath}
                    title={poster.title}
                    size="xsmall"
                    interactive={false}
                  />
                </div>
              ))}
            </div>
          )}
          <OutlineHeading className={styles.title}>
            Ask your AI assistant
          </OutlineHeading>
          <p className={styles.tagline}>
            Ask what&apos;s on in your own words. Your assistant searches every
            screening at over {VENUE_COUNT_FLOOR} London venues and sends you
            straight to the venue to book.
          </p>
          <div className={styles.banner}>
            <p className={styles.bannerText}>
              Opening to everyone with a Clusterflick account in the new year.
            </p>
            <ButtonAnchor href={EARLY_ACCESS_HREF} variant="primary">
              Ask for early access
            </ButtonAnchor>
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

      <ContentSection title="What it does">
        <ul className={styles.features}>
          {FEATURES.map(({ icon, title, text }) => (
            <li key={title}>
              <Image
                src={icon}
                alt=""
                width={96}
                height={64}
                className={styles.featureIcon}
              />
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </ContentSection>

      <ContentSection title="How it works">
        <ol className={styles.steps}>
          {STEPS.map((step, index) => (
            <li key={step}>
              <span className={styles.stepNumber} aria-hidden="true">
                <OutlineHeading as="div">{String(index + 1)}</OutlineHeading>
              </span>
              <div>
                <p>{step}</p>
                {index === STEPS.length - 1 && <ExampleQuestions />}
              </div>
            </li>
          ))}
        </ol>
        <p className={styles.caption}>
          It works with any assistant that can add a connector (an MCP server).
        </p>
      </ContentSection>
    </StandardPageLayout>
  );
}

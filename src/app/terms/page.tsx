import type { Metadata } from "next";
import Link from "next/link";
import HeroSection from "@/components/hero-section";
import StandardPageLayout from "@/components/standard-page-layout";
import OutlineHeading from "@/components/outline-heading";
import ContentSection from "@/components/content-section";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Terms",
  description:
    "The terms for using Clusterflick: what the listings are, booking with venues, your account, and connecting an AI assistant.",
  alternates: {
    canonical: "/terms",
  },
};

// Change this whenever the page's substance changes, as the privacy page's.
const LAST_UPDATED = "30 December 2026";

export default function TermsPage() {
  return (
    <StandardPageLayout
      width="prose"
      hero={
        <HeroSection
          backgroundImage="/images/light-circles.jpg"
          backgroundImageAlt="Abstract blurred cinema lights"
          align="center"
          className={styles.hero}
        >
          <OutlineHeading className={styles.title}>Terms</OutlineHeading>
          <p className={styles.tagline}>
            Clusterflick is free to use. Check the details with the venue before
            you travel, and be fair to the site and to other people.
          </p>
        </HeroSection>
      }
    >
      <ContentSection
        title="Who we are"
        intro={
          <>
            Clusterflick is run as an independent project. These terms cover
            clusterflick.com, Clusterflick accounts, and searching our listings
            from an AI assistant. By using any of them you agree to these terms.
            Questions go to{" "}
            <a href="mailto:hello@clusterflick.com">hello@clusterflick.com</a>.
          </>
        }
      />

      <ContentSection
        title="The listings"
        intro="We gather what's showing from the venues' own listings."
      >
        <p className={styles.body}>
          We work to keep them right, but venues change their programmes, and we
          sometimes get things wrong: a time, a film, whether a screening is
          sold out, or what access a venue has. We can&apos;t promise the
          listings are complete or up to date, so check with the venue before
          you book or travel. If you spot a mistake, tell us and we&apos;ll look
          into it.
        </p>
      </ContentSection>

      <ContentSection
        title="Booking"
        intro="You book with the venue, never with us."
      >
        <p className={styles.body}>
          We don&apos;t sell tickets, take payments or charge fees. Booking
          links go to the venue or whoever sells its tickets, and your booking,
          any refund and any complaint about it are between you and them, on
          their terms. We don&apos;t control the sites we link to.
        </p>
      </ContentSection>

      <ContentSection
        title="Your account"
        intro="You can use the listings without one."
      >
        <ul className={styles.list}>
          <li>
            Sign in with an email address that&apos;s yours, and keep your inbox
            secure: anyone who can open your sign-in links can use your account.
          </li>
          <li>
            If you switch on a public profile, choose a handle, name and links
            that don&apos;t impersonate anyone, mislead people or break the law.
          </li>
          <li>
            You can delete your account at any time from{" "}
            <Link href="/personalise">Personalise</Link>. The{" "}
            <Link href="/privacy">privacy page</Link> says what we hold and what
            happens to it.
          </li>
        </ul>
      </ContentSection>

      <ContentSection
        title="AI assistants"
        intro="You can let an assistant such as Claude or ChatGPT search the listings for you."
      >
        <p className={styles.body}>
          It can search the listings and, if you allow it, read your lists. It
          can&apos;t change them or book anything. What it tells you is written
          by the assistant, not by us, and it can get things wrong, so check the
          film&apos;s page or the venue before you rely on it. Your use of the
          assistant is covered by its provider&apos;s own terms.
        </p>
      </ContentSection>

      <ContentSection
        title="Fair use"
        intro="Please don't do anything that stops the site working for everyone else."
      >
        <ul className={styles.list}>
          <li>
            Don&apos;t overload the site or its services, try to get around
            their limits, or try to get into an account or system that
            isn&apos;t yours.
          </li>
          <li>
            If you want the data, use the{" "}
            <Link href="/datasets">published datasets</Link> rather than
            scraping pages. The <Link href="/data-licence">data licence</Link>{" "}
            says what you can do with them.
          </li>
          <li>Don&apos;t use Clusterflick to break the law.</li>
        </ul>
        <p className={styles.body}>
          We may limit or remove access for anyone who does. Film posters, names
          and logos belong to their owners.
        </p>
      </ContentSection>

      <ContentSection
        title="What we're responsible for"
        intro="Clusterflick is provided as it is, free of charge."
      >
        <p className={styles.body}>
          We may change, pause or close any part of it, and can&apos;t promise
          it will always be available. As far as the law allows, we&apos;re not
          responsible for losses that come from relying on the listings, such as
          a wasted journey or ticket, or from the site being unavailable.
          Nothing here limits responsibility that the law says can&apos;t be
          limited, or your rights as a consumer.
        </p>
        <p className={styles.body}>
          These terms are governed by the law of England and Wales. If you live
          in Scotland or Northern Ireland, you can also bring a claim in your
          own courts.
        </p>
      </ContentSection>

      <ContentSection
        title="Changes"
        intro="If these terms change, this page changes first."
      >
        <p className={styles.updated}>Last updated {LAST_UPDATED}.</p>
      </ContentSection>
    </StandardPageLayout>
  );
}

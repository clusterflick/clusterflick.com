import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Ridley Road Market Bar is an independent late-night bar in the middle of
        Dalston&apos;s Ridley Road market, in{" "}
        <Link href="/london-cinemas/hackney/">Hackney</Link>. It calls itself
        &quot;part tropical bar, part cultural hub, part 70&apos;s disco&quot;,
        and sources most of the ingredients for its cocktails and food from the
        market outside.
      </p>
      <p>
        Weekends belong to DJs and the dancefloor. Earlier in the week the bar
        looks for emerging artists and curators to programme, with live music,
        performance and spoken word on the calendar, and that is where visiting
        film clubs come in, showing features in the bar.
      </p>
    </section>
  );
}

export const seoDescription = "late-night bar in Dalston's Ridley Road market";
export const seoHighlights = "film club screenings in a tropical-style bar";

export default VenueBlurb;

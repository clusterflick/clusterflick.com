import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        HopScotch Taprooms is on Westow Hill at the top of Crystal Palace, in{" "}
        <Link href="/london-cinemas/croydon/">Croydon</Link>. The building
        started life as a fruit and veg shop, and is now, in its own words,
        &quot;a café, bar and basement whisky bar and event space in the heart
        of Crystal Palace&quot;: coffee and bagels by day, then locally brewed
        beers and cocktails from the afternoon.
      </p>
      <p>
        Downstairs, the whisky bar and its vaults hold more than 170 whiskies
        and host free live music on Saturday nights. Screenings here are
        ticketed events, sold alongside the bar&apos;s other ticketed nights.
      </p>
    </section>
  );
}

export const seoDescription =
  "Crystal Palace café, bar and basement whisky bar";
export const seoHighlights = "ticketed screenings in a café and whisky bar";

export default VenueBlurb;

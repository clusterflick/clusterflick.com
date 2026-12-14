import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        HopScotch Taprooms is on Westow Hill in Crystal Palace, in{" "}
        <Link href="/london-cinemas/croydon/">Croydon</Link>. The building
        started life as a fruit and veg shop, and is now, in its own words,
        &quot;a café, bar and basement whisky bar and event space in the heart
        of Crystal Palace&quot;, serving coffee by day and local beers from the
        afternoon.
      </p>
      <p>
        Below the café and bar, the basement whisky bar is home to its live
        music, and film screenings are among the other events the taproom hosts.
      </p>
    </section>
  );
}

export const seoDescription =
  "Crystal Palace café, bar and basement whisky bar";
export const seoHighlights = "screenings among events at a café and whisky bar";

export default VenueBlurb;

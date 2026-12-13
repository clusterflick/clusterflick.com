import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        St John&apos;s Leytonstone is a Church of England parish church on the
        High Road in Leytonstone,{" "}
        <Link href="/london-cinemas/waltham-forest/">Waltham Forest</Link>. It
        describes itself as a church gathering &quot;to worship God, grow in
        faith, and serve our local community&quot;, and alongside its Sunday
        services it runs community projects of its own, among them lunchtime
        concerts and a vintage tea.
      </p>
      <p>
        The films shown here are the church&apos;s own, through its Community
        Cinema, which it says &quot;brings people together to enjoy great films
        in a friendly and welcoming environment&quot;. Across the year the
        programme mixes family favourites, classics and special screenings meant
        for all ages, and the church presents each one as a chance to relax and
        spend time with friends and neighbours.
      </p>
    </section>
  );
}

export const seoDescription =
  "Leytonstone parish church with its own community cinema";
export const seoHighlights = "community cinema for all ages";

export default VenueBlurb;

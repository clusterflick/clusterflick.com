import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Raleigh Chapel stands on Church Walk in Stoke Newington,{" "}
        <Link href="/london-cinemas/hackney/">Hackney</Link>. It describes
        itself as &quot;a functioning Victorian church&quot; whose programme
        &quot;is guided by sound, art and faith&quot;. Consecrated in 1880 as
        both a chapel and a civic hall, it was bombed in the Blitz and gutted by
        a fire in 1989 that left only its outer walls standing.
      </p>
      <p>
        Its events take place in the church itself, many of them presented by
        other organisations, and screenings come in that way rather than through
        a cinema programme of the chapel&apos;s own.
      </p>
    </section>
  );
}

export const seoDescription =
  "working Victorian church in Stoke Newington hosting arts events";
export const seoHighlights = "events in a working Victorian church";

export default VenueBlurb;

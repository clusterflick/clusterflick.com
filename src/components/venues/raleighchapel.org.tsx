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
        a fire in 1989 that left only the outer walls standing, their bricks
        still marked by smoke.
      </p>
      <p>
        Events take place in the church itself, and its public programme runs
        mostly to live music, exhibitions and launches, often presented by other
        organisations. Screenings reach the chapel through those outside
        organisers bringing a film into the space, rather than through a cinema
        strand of Raleigh Chapel&apos;s own.
      </p>
    </section>
  );
}

export const seoDescription =
  "working Victorian church in Stoke Newington hosting arts events";
export const seoHighlights = "sound, art and faith programme";

export default VenueBlurb;

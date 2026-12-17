import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Westbourne Grove Church, known locally as The Grove, stands on the
        corner of Westbourne Grove and Ledbury Road in Notting Hill, in{" "}
        <Link href="/london-cinemas/westminster/">Westminster</Link>. Founded in
        1823, it describes itself as &quot;a small, friendly and diverse
        community of Christians&quot;, and opens its building to the
        neighbourhood with a weekly drop-in breakfast, a monthly free lunch, an
        English Language Café and an ArtSpace gallery.
      </p>
      <p>
        Film arrives through Westbourne Grove Film Club, which meets every other
        Saturday evening for &quot;a relaxed evening of film-watching and
        popcorn eating&quot;. Each screening is free and is followed by an
        informal discussion of the film.
      </p>
    </section>
  );
}

export const seoDescription = "Notting Hill church founded in 1823";
export const seoHighlights =
  "free fortnightly Saturday film club with discussion";

export default VenueBlurb;

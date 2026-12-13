import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        The Lakeside Centre is &quot;the brutalist landmark on the north shore
        of Southmere Lake&quot; in Thamesmead,{" "}
        <Link href="/london-cinemas/bexley/">Bexley</Link>. The arts charity Bow
        Arts turned the disused building into an arts centre and later bought it
        outright from Peabody, and it now houses affordable artists&apos;
        studios alongside a community nursery, a café and training kitchen, and
        a community garden.
      </p>
      <p>
        Film is shown in the rooftop project space, a second-floor room holding
        around 35 people with step-free access. Bow Arts uses it for its own
        workshops, exhibitions, residencies and film screenings through the
        year, and the room can also be hired by others for screenings,
        performances and meetings.
      </p>
    </section>
  );
}

export const seoDescription =
  "Bow Arts' brutalist arts centre on Southmere Lake";
export const seoHighlights = "screenings in the rooftop project space";

export default VenueBlurb;

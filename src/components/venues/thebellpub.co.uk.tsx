import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        The Bell is an independently owned Victorian pub on Middlesex Street,
        home of Petticoat Lane Market, on the edge of the City in{" "}
        <Link href="/london-cinemas/tower-hamlets/">Tower Hamlets</Link>, a few
        minutes from Liverpool Street and Aldgate stations. It describes itself
        as &quot;eclectically decorated&quot;, with a mixed crowd of local
        residents and office workers.
      </p>
      <p>
        Screenings happen upstairs, in a first-floor function room holding
        around 60 people standing, which the pub hires out for &quot;rehearsals,
        meetings, performances, screenings&quot;. An independent short film
        night uses the room, showing work by first-time and seasoned filmmakers
        alike.
      </p>
    </section>
  );
}

export const seoDescription = "Victorian pub on Middlesex Street";
export const seoHighlights = "short film nights in an upstairs function room";

export default VenueBlurb;

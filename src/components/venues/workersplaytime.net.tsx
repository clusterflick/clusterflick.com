import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Bethnal Green Working Men&apos;s Club is on Pollard Row, just off
        Bethnal Green Road in{" "}
        <Link href="/london-cinemas/tower-hamlets/">Tower Hamlets</Link>. It has
        been a working men&apos;s club since 1953, and when membership dwindled
        in the late 1990s it opened its doors to outside events to help cover
        its running costs, becoming, in its own words, &quot;a born again social
        institution and a creative hub for emerging talent, innovative ideas and
        alternative events&quot;. Its members still have somewhere to meet.
      </p>
      <p>
        The building has main halls on the ground and first floors, a basement
        bar and a dining room and lounge bar, and entry is over-18s only. Many
        of its nights are put on by promoters, from club nights to cabaret,
        alongside events the club produces itself. Screenings are among the
        nights outside promoters bring into its rooms.
      </p>
    </section>
  );
}

export const seoDescription =
  "East End working men's club turned cabaret and club venue";
export const seoHighlights = "promoter-run nights, cabaret and club nights";

export default VenueBlurb;

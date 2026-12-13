import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Bethnal Green Working Men&apos;s Club is on Pollard Row, just off
        Bethnal Green Road in{" "}
        <Link href="/london-cinemas/tower-hamlets/">Tower Hamlets</Link>. A
        working men&apos;s club since 1953, it opened its doors to outside
        events in the late 1990s to help cover its costs, becoming, in its own
        words, &quot;a born again social institution and a creative hub for
        emerging talent, innovative ideas and alternative events&quot;.
      </p>
      <p>
        It has halls on the ground and first floors, a basement bar and a lounge
        bar, and entry is over-18s only. Many of its nights are put on by
        promoters, from club nights to cabaret, alongside events the club
        produces itself, and screenings arrive with those outside promoters.
      </p>
    </section>
  );
}

export const seoDescription =
  "East End working men's club turned cabaret and club venue";
export const seoHighlights = "promoter-run nights, cabaret and club nights";

export default VenueBlurb;

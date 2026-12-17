import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        The Old Timber Store is a restored 19th-century railway arch on the
        Ropewalk in Bermondsey, in{" "}
        <Link href="/london-cinemas/southwark/">Southwark</Link>, a few steps
        from Maltby Street Market. With original brickwork and warm timber, it
        is hired out for small weddings and gatherings.
      </p>
      <p>
        Film arrives through Wilderlight Cinema, &quot;an independent immersive
        cinema built around a single film worth gathering for&quot;. Each
        screening is one film for one evening and sixty seats, in a candlelit
        room with live music, a menu matched to the film and natural wines from
        Chez Rapha.
      </p>
    </section>
  );
}

export const seoDescription =
  "Bermondsey railway arch wedding and events venue";
export const seoHighlights =
  "candlelit one-night screenings with live music and a film-matched menu";

export default VenueBlurb;

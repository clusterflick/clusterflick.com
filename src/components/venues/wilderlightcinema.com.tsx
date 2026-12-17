import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        The Old Timber Store is an events space in a railway arch on Maltby
        Street in Bermondsey, in{" "}
        <Link href="/london-cinemas/southwark/">Southwark</Link>, with brick
        walls and timber beams, and is hired out for weddings and private
        events.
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

export const seoDescription = "Bermondsey railway arch events space";
export const seoHighlights =
  "candlelit one-night screenings with live music and a film-matched menu";

export default VenueBlurb;

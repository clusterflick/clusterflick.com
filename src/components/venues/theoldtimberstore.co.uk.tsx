import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        The Old Timber Store is a railway arch on Maltby Street in{" "}
        <Link href="/london-cinemas/southwark/">Southwark</Link>, a short walk
        from Bermondsey station, with brick walls, timber beams and low lights
        that it hires out for events.
      </p>
      <p>
        Film comes from Wilderlight Cinema, which describes itself as &quot;a
        pop-up cinema with a point of view, staging intimate screenings in
        carefully chosen London venues&quot;. Its evenings are built around a
        single film for sixty seats in the candlelit arch, with a film-matched
        menu, natural wines and a live jazz trio setting the room before the
        film begins.
      </p>
    </section>
  );
}

export const seoDescription = "Bermondsey railway arch event space";
export const seoHighlights =
  "candlelit single-film evenings with a film-matched menu";

export default VenueBlurb;

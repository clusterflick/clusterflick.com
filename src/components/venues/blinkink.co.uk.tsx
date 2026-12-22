import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Blinkink is a production studio in Tramways House on Camden Road in
        Holloway, <Link href="/london-cinemas/islington/">Islington</Link>. It
        specialises in animation and mixed-media filmmaking, &quot;blending
        classic hand-crafted magic with innovative modern technology&quot;,
        across adverts, music videos and live visuals. Its long-form arm, Blink
        Industries, develops original TV, film and games.
      </p>
      <p>
        The studio opens its doors to the public for film festival screenings,
        putting short animation by other filmmakers in front of an audience in a
        place where animation is made.
      </p>
    </section>
  );
}

export const seoDescription = "Holloway animation and mixed-media studio";
export const seoHighlights = "festival screenings of short animation";

export default VenueBlurb;

import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        180 Studios occupies 180 The Strand in{" "}
        <Link href="/london-cinemas/westminster/">Westminster</Link>, which it
        describes as &quot;an iconic Brutalist building that has been
        transformed into a cultural centre&quot;. Inside is a network of
        production and exhibition spaces, home to more than 45 companies across
        fashion, art, technology, design, music and food, alongside restaurants
        and a programme of exhibitions and performances.
      </p>
      <p>
        Its event spaces are hired for everything from conferences and fashion
        shows to live performances, and the building also has The Underground
        Cinema, a space adapted for its own film seasons and artist commissions.
        Outside festivals and events that take over its spaces bring screenings
        in too.
      </p>
    </section>
  );
}

export const seoDescription =
  "creative and exhibition centre in a Brutalist Strand building";
export const seoHighlights = "festival screenings in large event spaces";

export default VenueBlurb;

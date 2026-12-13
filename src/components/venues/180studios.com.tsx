import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        180 Studios occupies 180 The Strand in{" "}
        <Link href="/london-cinemas/westminster/">Westminster</Link>, which it
        describes as &quot;an iconic Brutalist building that has been
        transformed into a cultural centre&quot;. Inside is a network of
        production and exhibition spaces shared by creative companies across
        fashion, art, technology, design, music and food, alongside restaurants
        and a programme of exhibitions and performances.
      </p>
      <p>
        Film has a room of its own in The Underground Cinema, a space adapted
        for the building&apos;s own film seasons and artist commissions. The
        event spaces are hired out too, for everything from conferences and
        fashion shows to live performances.
      </p>
    </section>
  );
}

export const seoDescription =
  "creative and exhibition centre in a Brutalist Strand building";
export const seoHighlights = "film seasons in The Underground Cinema";

export default VenueBlurb;

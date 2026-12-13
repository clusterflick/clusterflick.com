import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        The Italian Cultural Institute is the &quot;official Italian
        governmental body dedicated to promoting Italian language and culture in
        England and Wales&quot;. Since July 2026 it has been based at Italy
        House (Casa Italia) on Buckingham Gate in{" "}
        <Link href="/london-cinemas/westminster/">Westminster</Link>, near
        Buckingham Palace, which it shares with the Embassy of Italy and the
        Italian Trade Agency, after more than 75 years at 39 Belgrave Square.
      </p>
      <p>
        The institute organises concerts, conferences, exhibitions and Italian
        courses, and its building includes a Main Hall and the Eugenio Montale
        Library. Much of its film programme is shown at partner cinemas around
        central London; the screenings listed here are only the ones it hosts in
        its own home at Italy House.
      </p>
    </section>
  );
}

export const seoDescription =
  "Italy's cultural institute in London, now at Italy House";
export const seoHighlights = "Italian film screenings at its own building";

export default VenueBlurb;

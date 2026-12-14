import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Mare Street Market King&apos;s Cross is on Lewis Cubitt Square in
        King&apos;s Cross, <Link href="/london-cinemas/camden/">Camden</Link>,
        the second site of the market that began on Mare Street in Hackney. It
        bills itself as &quot;your destination for independent dining and
        retail&quot;, with a bar and kitchen opening onto an outdoor terrace, a
        deli and independent shops under one roof.
      </p>
      <p>
        A mezzanine with its own bar looks over the market floor, and there are
        private rooms for hire. Film screenings are one of the events held
        across the market, organised by outside groups.
      </p>
    </section>
  );
}

export const seoDescription =
  "King's Cross food hall, bars and independent shops";
export const seoHighlights = "screenings among events at a King's Cross market";

export default VenueBlurb;

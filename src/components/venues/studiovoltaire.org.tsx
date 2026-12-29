import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Studio Voltaire is a not-for-profit arts and education organisation on
        Nelsons Row in Clapham,{" "}
        <Link href="/london-cinemas/lambeth/">Lambeth</Link>, founded by artists
        in 1994. In its own words it champions &quot;emerging and
        under-represented artists&quot;, commissioning exhibitions, live events
        and offsite projects. Its gallery is a Victorian former mission hall,
        set beside artists&apos; studios, a cafe and a garden.
      </p>
      <p>
        Studio Voltaire puts on its screenings itself, as part of the same
        public programme as its exhibitions and live events.
      </p>
    </section>
  );
}

export const seoDescription = "Clapham gallery in a Victorian mission hall";
export const seoHighlights = "screenings in its own public programme";

export default VenueBlurb;

import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        SLATE Workspace is an office building at 203&ndash;208 Blackfriars Road
        in Bankside, <Link href="/london-cinemas/southwark/">Southwark</Link>,
        two minutes&apos; walk from Southwark station and a short walk from Tate
        Modern and the South Bank. Alongside its offices and meeting rooms it
        has a conference room that &quot;seats up to one hundred&quot;, with a
        wooden-floored breakout area beside it.
      </p>
      <p>
        Film comes to the building from outside: a filmmakers&apos; club books
        space there for evenings of new short films by independent filmmakers.
      </p>
    </section>
  );
}

export const seoDescription = "office building on Blackfriars Road";
export const seoHighlights = "independent short film nights in Bankside";

export default VenueBlurb;

import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Time &amp; Space is a concept space and showroom on the waterfront in
        Deptford, in <Link href="/london-cinemas/greenwich/">Greenwich</Link>.
        It brings together furniture, art, objects and books with a focus on the
        design of the 1960s and 1970s, and is also hired out as a studio and for
        props.
      </p>
      <p>
        It has a habit of screening films among its collection, from 2001: A
        Space Odyssey and Blade Runner to a documentary on the architect John
        Lautner, watched from the showroom&apos;s chairs. A film club now meets
        there on Thursday evenings, with a different film each night.
      </p>
    </section>
  );
}

export const seoDescription = "Deptford design showroom and concept space";
export const seoHighlights =
  "Thursday night film club among mid-century design";

export default VenueBlurb;

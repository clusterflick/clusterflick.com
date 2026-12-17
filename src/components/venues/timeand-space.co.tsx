import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Time &amp; Space is a design showroom and studio on Wharf Street in
        Deptford, <Link href="/london-cinemas/lewisham/">Lewisham</Link>,
        describing itself as &quot;a concept space and showroom&quot; that
        brings together furniture, art, objects and books, with a focus on the
        design movements of the 1960s and 1970s. The space is also hired out for
        pop-ups, exhibitions and small events.
      </p>
      <p>
        Alongside talks, launches and installations, its programme has long
        included film, from screenings of 2001: A Space Odyssey and Blade Runner
        to a London Design Festival showing of a documentary on the architect
        John Lautner, watched from the showroom&apos;s own chairs. It now runs a
        numbered film club in the studio.
      </p>
    </section>
  );
}

export const seoDescription = "Deptford design showroom and concept space";
export const seoHighlights =
  "film club screenings in a mid-century design showroom";

export default VenueBlurb;

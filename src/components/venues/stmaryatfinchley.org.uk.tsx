import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        St Mary-at-Finchley is Finchley&apos;s ancient parish church, on Hendon
        Lane in <Link href="/london-cinemas/barnet/">Barnet</Link>, and
        describes itself as &quot;an inclusive and diverse community&quot;. A
        church has stood on the site since at least Norman times; the oldest
        parts of the present building date from the 14th century, and the nave
        was extended in 1872 and again in 1932.
      </p>
      <p>
        The church is regularly used for concerts and other events, and its
        screenings make the most of its 1878 two-manual Willis organ in the west
        balcony: silent films shown in the church itself, with live improvised
        organ accompaniment.
      </p>
    </section>
  );
}

export const seoDescription = "Finchley's ancient parish church";
export const seoHighlights = "silent films with live organ accompaniment";

export default VenueBlurb;

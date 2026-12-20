import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        St Mary-at-Finchley is Finchley&apos;s ancient parish church, on Hendon
        Lane in <Link href="/london-cinemas/barnet/">Barnet</Link>, and an
        inclusive and diverse community that welcomes worshippers, visitors and
        concert-goers alike.
      </p>
      <p>
        Its silent movie nights show the films in the church itself, with live
        improvised accompaniment on its organ.
      </p>
    </section>
  );
}

export const seoDescription = "Finchley's ancient parish church";
export const seoHighlights =
  "silent movie nights with live organ accompaniment";

export default VenueBlurb;

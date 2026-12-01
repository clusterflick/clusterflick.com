import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        The Refinery New Street Square is a bar and restaurant from the Drake
        &amp; Morgan group, &quot;conveniently located between Fleet Street
        &amp; Chancery Lane, but nestled away in the peaceful New Street
        Square&quot; in the{" "}
        <Link href="/london-cinemas/city-of-london/">City of London</Link>.
        Floor-to-ceiling windows light an open-plan room spread over two floors,
        with a semi-private mezzanine overlooking the bar, a lounge of sofas at
        the back and an alfresco terrace.
      </p>
      <p>
        It opens on weekdays for everything from breakfast meetings to
        after-work drinks. Film comes in from outside, with screenings run by
        organisers who take over the room for an evening.
      </p>
    </section>
  );
}

export const seoDescription =
  "Bar and restaurant on New Street Square, between Fleet Street and Chancery Lane";
export const seoHighlights = "film screening events";

export default VenueBlurb;

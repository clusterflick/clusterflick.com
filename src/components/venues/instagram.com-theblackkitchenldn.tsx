import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        The Black Kitchen is a Caribbean, African and fusion restaurant on
        Streatham High Road in{" "}
        <Link href="/london-cinemas/lambeth/">Lambeth</Link>.
      </p>
      <p>
        Every Thursday evening it runs an adults-only movie night, showing a
        different film each week with free popcorn, and food and drinks to order
        throughout the evening.
      </p>
    </section>
  );
}

export const seoDescription = "Streatham Caribbean and African restaurant";
export const seoHighlights =
  "a weekly adults-only movie night with free popcorn";

export default VenueBlurb;

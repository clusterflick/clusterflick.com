import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        The Black Kitchen is &quot;a modern Afro-Caribbean restaurant&quot; on
        Streatham High Road in{" "}
        <Link href="/london-cinemas/lambeth/">Lambeth</Link>, serving halal
        food, cocktails and brunch, with private dining for larger groups.
      </p>
      <p>
        Beyond the dining room it puts on its own evening events, and its movie
        nights are among them: intimate screenings in the restaurant, with free
        popcorn.
      </p>
    </section>
  );
}

export const seoDescription = "Streatham Afro-Caribbean restaurant";
export const seoHighlights = "intimate movie nights with free popcorn";

export default VenueBlurb;

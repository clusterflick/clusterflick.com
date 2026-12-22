import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        The King&apos;s Arms is a Young&apos;s pub on Wandsworth High Street in{" "}
        <Link href="/london-cinemas/wandsworth/">Wandsworth</Link>, with a large
        beer garden of bookable huts, a covered area and an outdoor burger
        shack. Live sport on its big screens, a pub quiz and live music make up
        much of what&apos;s on.
      </p>
      <p>
        Film is shown out in the heated garden, which the pub describes as
        &quot;your new favourite outdoor cinema&quot;. Deckchairs and blankets
        are set out in front of the big screen for what it bills as cult
        classics and crowd favourites, with popcorn and the pub&apos;s own food
        and drinks.
      </p>
    </section>
  );
}

export const seoDescription = "Young's pub with a large garden in Wandsworth";
export const seoHighlights = "cult classics on a big screen in a heated garden";

export default VenueBlurb;

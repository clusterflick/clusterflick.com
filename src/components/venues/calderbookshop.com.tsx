import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        The Calder Bookshop &amp; Theatre is at 51 The Cut in{" "}
        <Link href="/london-cinemas/southwark/">Southwark</Link>. It describes
        itself as &quot;an independent bookshop specialising in theatre,
        philosophy, and politics&quot;, and behind the shelves it runs an
        intimate theatre where its own company stages in-house productions.
      </p>
      <p>
        That theatre seats 32 and is separated from the bookshop by a partition,
        which blocks light but lets some sound from the shop through. Besides
        its own plays, the bookshop will take single-night events from outside
        groups who handle their own promotion, which is how film reaches the
        room, with outside groups bringing their own screenings.
      </p>
    </section>
  );
}

export const seoDescription =
  "independent theatre bookshop with a small theatre on The Cut";
export const seoHighlights = "32-seat theatre, film club screenings";

export default VenueBlurb;

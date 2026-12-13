import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        The Calder Bookshop &amp; Theatre is at 51 The Cut in{" "}
        <Link href="/london-cinemas/southwark/">Southwark</Link>. It describes
        itself as &quot;an independent bookshop specialising in theatre,
        philosophy, and politics&quot;, and puts on theatre productions, film
        screenings and more in an intimate theatre at the back of the shop.
      </p>
      <p>
        That theatre seats 32 and is separated from the bookshop by a partition.
        As well as its own productions, the bookshop takes single-night events
        from outside groups who handle their own promotion and box office.
      </p>
    </section>
  );
}

export const seoDescription =
  "independent theatre bookshop with a small theatre on The Cut";
export const seoHighlights = "screenings in a 32-seat theatre behind the shop";

export default VenueBlurb;

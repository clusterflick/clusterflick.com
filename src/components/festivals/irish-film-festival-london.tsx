import Link from "next/link";

function FestivalBlurb() {
  return (
    <section>
      <p>
        The Irish Film Festival London is the flagship festival of Irish Film
        &amp; Television UK, a not-for-profit, formerly Irish Film London, that
        &ldquo;showcases and celebrates the best of Irish culture&rdquo; and has
        been running since 2011. Over five days it brings Irish film to venues
        across the capital. The Irish Film Awards, held by invitation, follow
        it.
      </p>
      <p>
        The 15th edition runs 27–31 January 2027 at seven venues, with London
        premieres, filmmakers in conversation and programmes of Irish shorts,
        among them a family selection at{" "}
        <Link href="/venues/the-garden-cinema">The Garden Cinema</Link>.
      </p>
    </section>
  );
}

export const seoDescription =
  "five days of Irish film across London's venues, from Irish Film & Television UK";
export const seoHighlights =
  "London premieres, filmmakers in conversation and programmes of Irish shorts";

export default FestivalBlurb;

import Link from "next/link";

function FestivalBlurb() {
  return (
    <section>
      <p>
        The London Short Film Festival presents &ldquo;the best in independent,
        boundary-pushing filmmaking from around the world&rdquo;, from new
        voices to acclaimed directors and &ldquo;underground discoveries from
        the archive&rdquo;. It runs for ten days every January, and began in
        2003 as the Halloween Short Film Festival, taking its current name in
        2008.
      </p>
      <p>
        The 24th edition, 22–31 January 2027, takes &ldquo;No Barriers&rdquo; as
        its theme, with a new Access Hub alongside the public programme and
        events for filmmakers. Its programmes of shorts, most with a Q&amp;A,
        play at cinemas including{" "}
        <Link href="/venues/curzon-soho">Curzon Soho</Link> and{" "}
        <Link href="/venues/the-lexi-cinema">the Lexi</Link>, as well as
        community and creative spaces across the city.
      </p>
    </section>
  );
}

export const seoDescription =
  "independent, boundary-pushing short films from around the world, held every January across London's cinemas and creative spaces";
export const seoHighlights =
  "themed programmes of new shorts and archive discoveries, filmmaker Q&As, an access hub and industry events";

export default FestivalBlurb;

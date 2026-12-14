import Link from "next/link";

function FilmClubBlurb() {
  return (
    <section>
      <p>
        Beloved Film Club is a free monthly film night at{" "}
        <Link href="/venues/moyletts">Moylett&apos;s</Link>, an Irish pub in
        Lower Clapton, <Link href="/london-cinemas/hackney/">Hackney</Link>,
        showing &ldquo;great cinema in a relaxed pub setting&rdquo;. It is run
        by the independent distributor Beloved Films. Screenings so far have
        ranged from <i>Frances Ha</i> and <i>I Like Movies</i> to{" "}
        <i>Big Fish</i> and <i>Scott Pilgrim vs. the World</i>.
      </p>
    </section>
  );
}

export const seoDescription =
  "a free monthly film night at Moylett's, a pub in Lower Clapton, run by independent distributor Beloved Films";

export default FilmClubBlurb;

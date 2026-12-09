import Link from "next/link";

function FilmClubBlurb() {
  return (
    <section>
      <p>
        The Morland Estate Film Club is a monthly community cinema in the hall
        on the Morland Estate off Gayhurst Road in{" "}
        <Link href="/london-cinemas/hackney/">Hackney</Link>. Its curator,
        filmmaker Sheridan Seraphin, set it up because of the lack of
        opportunities for working-class filmmakers like himself: a space
        &ldquo;outside financial barriers&rdquo; where people can &ldquo;come
        together, share, discover and discuss&rdquo;, and where Hackney
        residents can find events like it on their doorstep.
      </p>
      <p>
        The programme favours films made in north and east London or by
        filmmakers based there, found at festivals and on Instagram, with an eye
        for &ldquo;humanism and truth&rdquo;. Guests are a regular part of the
        night: Jamie Thraves came to talk about <i>The Low Down</i>, shot in
        Hackney Downs and Dalston, and the club gave photographer and director
        Maria Mochnacz the first retrospective of her work. Its first screening
        expected about 20 people and drew around 65.
      </p>
      <p>
        Screenings are at{" "}
        <Link href="/venues/morland-community-hall">
          Morland Community Hall
        </Link>
        . Snacks are provided, but you&rsquo;re asked to bring a bit of food to
        share, along with your own wine or beer.
      </p>
    </section>
  );
}

export const seoDescription =
  "a monthly community cinema on Hackney's Morland Estate, showing films by north and east London filmmakers with guests";

export default FilmClubBlurb;

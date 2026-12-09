import Link from "next/link";

function FilmClubBlurb() {
  return (
    <section>
      <p>
        The Morland Estate Film Club screens films for the estate and its
        neighbours at{" "}
        <Link href="/venues/morland-community-hall">
          Morland Community Hall
        </Link>
        , a council-run hall off Gayhurst Road in{" "}
        <Link href="/london-cinemas/hackney/">Hackney</Link>, a short walk from
        London Fields. Screenings are put on with Blue Sera Films and can come
        with guests: the club marked its first anniversary with <i>Scala!!!</i>{" "}
        and a Q&amp;A with its makers, Jane Giles and Ali Catterall.
      </p>
      <p>
        It&rsquo;s a homely affair. Snacks are provided, but you&rsquo;re asked
        to bring a bit of food to share, along with your own wine or beer.
      </p>
    </section>
  );
}

export const seoDescription =
  "a film club on Hackney's Morland Estate, screening films with guests in its community hall";

export default FilmClubBlurb;

import Link from "next/link";

function FilmClubBlurb() {
  return (
    <section>
      <p>
        G.O.A.T Film Club is a London film and TV community and not-for-profit
        Community Interest Company, founded in 2021 by writer, director and
        producer Ebele Tate. It sets out to amplify underrepresented voices in
        screen culture, especially Black and Global Majority, women, LGBTQIA+
        and disabled creatives, and to connect filmmakers with audiences.
      </p>
      <p>
        It hosts screenings across London venues, with Q&amp;As, workshops and
        themed seasons such as BLACK IS: BOUNDLESS, which ran from October to
        December 2026 with support from the BFI Audience Projects Fund and the
        NFTS and ended at the{" "}
        <Link href="/venues/electric-cinema-portobello/">
          Electric Cinema Portobello
        </Link>
        . Beyond its screenings it runs an industry membership for people
        working in film and TV, and publishes a digital zine of reviews and
        interviews.
      </p>
    </section>
  );
}

export const seoDescription =
  "a London film community amplifying underrepresented voices in screen culture, with screenings, Q&As and themed seasons";

export default FilmClubBlurb;

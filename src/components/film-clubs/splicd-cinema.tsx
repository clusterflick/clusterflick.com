import Link from "next/link";

function FilmClubBlurb() {
  return (
    <section>
      <p>
        SplicD Cinema (pronounced &ldquo;spliced&rdquo;) programmes films and
        events that &ldquo;reveal the cracks in our daily lives&rdquo;, from
        documentaries that show perspectives rarely seen to films that imagine
        alternate worlds and ways of living. The collective grew out of the
        Barbican&rsquo;s 2025 Young Film Programmers cohort, and was founded by
        Mariana Enriquez Denton Bustinza, Marta Cappozzo and Afra Nuarey, who
        each programmed for that year&rsquo;s Chronic Youth Film Festival.
      </p>
      <p>
        Its programme mixes archival gems, personal favourites and bold new
        voices, for film buffs and casual cinemagoers alike. For SplicD,
        curation &ldquo;is not neutral&rdquo;: what it shows and how it shows it
        both matter, and its screenings are meant to be shared and talked about
        rather than simply watched.
      </p>
      <p>
        Screenings have been at{" "}
        <Link href="/venues/the-haggerston">The Haggerston</Link>, a pub on
        Kingsland Road.
      </p>
    </section>
  );
}

export const seoDescription =
  "a film programming collective from the Barbican's Young Film Programmers, screening documentaries, archival gems and new voices";

export default FilmClubBlurb;

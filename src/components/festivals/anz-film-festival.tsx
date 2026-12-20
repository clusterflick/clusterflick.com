import Link from "next/link";

function FestivalBlurb() {
  return (
    <section>
      <p>
        The ANZ Film Festival brings Australian and New Zealand cinema to London
        each winter. It is hosted by the Foundation of Australia and New Zealand
        Arts (FANZA), in collaboration with the{" "}
        <Link href="/film-clubs/london-australian-film-society">
          London Australian Film Society
        </Link>{" "}
        and the Creative Kiwi Collective, and was first held in February 2025.
      </p>
      <p>
        The third edition runs 29–31 January 2027 at{" "}
        <Link href="/venues/finsbury-park-picturehouse">
          Finsbury Park Picturehouse
        </Link>
        . It is separate from the{" "}
        <Link href="/festivals/london-australian-film-festival">
          London Australian Film Festival
        </Link>
        , which the society runs each summer.
      </p>
    </section>
  );
}

export const seoDescription =
  "a weekend of Australian and New Zealand film in London, hosted by FANZA with the London Australian Film Society and the Creative Kiwi Collective";
export const seoHighlights =
  "Australian and New Zealand features and documentaries at Finsbury Park Picturehouse";

export default FestivalBlurb;

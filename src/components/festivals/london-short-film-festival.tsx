import Link from "next/link";

function FestivalBlurb() {
  return (
    <section>
      <p>
        The London Short Film Festival is a BAFTA- and BIFA-qualifying festival
        of independent short film, held for ten days every January. It was
        founded in 2003 by Philip Ilson and Kate Taylor as the Halloween Short
        Film Festival, which grew out of a short film club Ilson had programmed
        since 1994, and took its current name in 2008.
      </p>
      <p>
        Each edition is chosen from thousands of open submissions, with British
        and international shorts grouped into themed programmes, most followed
        by a Q&amp;A with the filmmakers, and an awards screening to close. It
        plays across the city&rsquo;s independent cinemas: in 2027 at{" "}
        <Link href="/venues/curzon-soho">Curzon Soho</Link> and{" "}
        <Link href="/venues/the-lexi-cinema">the Lexi</Link>, among others.
      </p>
    </section>
  );
}

export const seoDescription =
  "a BAFTA- and BIFA-qualifying festival of British and international short films, held every January across London's independent cinemas";
export const seoHighlights =
  "themed programmes of new shorts, filmmaker Q&As and an awards screening";

export default FestivalBlurb;

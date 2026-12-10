import Link from "next/link";

function FilmClubBlurb() {
  return (
    <section>
      <p>
        The G.O.A.T Film Club presents screenings under the banner Black Is
        Boundless, among them Rungano Nyoni&apos;s{" "}
        <em>On Becoming a Guinea Fowl</em> with a recorded Q&amp;A at the{" "}
        <Link href="/venues/electric-cinema-portobello/">
          Electric Cinema Portobello
        </Link>
        .
      </p>
    </section>
  );
}

export const seoDescription =
  "a London film club whose Black Is Boundless nights screen at the Electric Cinema Portobello";

export default FilmClubBlurb;

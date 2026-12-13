import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Chelsea College of Arts is one of the University of the Arts
        London&apos;s colleges, on John Islip Street in Millbank,{" "}
        <Link href="/london-cinemas/westminster/">Westminster</Link>, with Tate
        Britain next door. It &quot;brings together art, design and curatorial
        practice&quot;, and its campus, set around a former parade ground, began
        life as the Royal Army Medical College.
      </p>
      <p>
        Most of the site is given over to students&apos; studios, workshops,
        exhibition spaces and libraries, and talks are given in its lecture
        theatre. Screenings here are events put on by groups making use of the
        college&apos;s spaces, rather than a cinema programme the college runs
        itself.
      </p>
    </section>
  );
}

export const seoDescription = "UAL art and design college beside Tate Britain";
export const seoHighlights = "screenings put on by groups using its spaces";

export default VenueBlurb;

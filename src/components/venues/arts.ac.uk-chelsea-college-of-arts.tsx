import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Chelsea College of Arts is one of the University of the Arts
        London&apos;s colleges, on John Islip Street in Millbank,{" "}
        <Link href="/london-cinemas/westminster/">Westminster</Link>, with Tate
        Britain next door. It &quot;brings together art, design and curatorial
        practice&quot;, and its campus is set around a former parade ground.
      </p>
      <p>
        Most of the site is given over to students&apos; studios, workshops,
        exhibition spaces and libraries. Screenings here are one-off events held
        in the college&apos;s spaces rather than a cinema programme of its own.
      </p>
    </section>
  );
}

export const seoDescription = "UAL art and design college beside Tate Britain";
export const seoHighlights = "one-off screenings at an art college";

export default VenueBlurb;

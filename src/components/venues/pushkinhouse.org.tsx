import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Pushkin House sits in a Grade II listed house on Bloomsbury Square in{" "}
        <Link href="/london-cinemas/camden/">Camden</Link>, &quot;an arts,
        cultural and social space that explores, challenges and debates Russian
        culture and identity today&quot;. It was founded at the beginning of the
        Cold War by Russian émigrés, and now looks across Eastern European,
        Caucasian and Central Asian cultures too, through talks, reading groups,
        exhibitions and performances, with a bookshop and bar on site.
      </p>
      <p>
        Its rooms are also hired out, and its Studio, with a projector and
        surround sound, is set up to work as a screening room. Its film nights
        are put on by outside groups using the house.
      </p>
    </section>
  );
}

export const seoDescription = "Bloomsbury arts and cultural space";
export const seoHighlights = "film nights put on by outside groups";

export default VenueBlurb;

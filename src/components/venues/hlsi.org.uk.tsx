import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        The Highgate Literary &amp; Scientific Institution is a volunteer-led
        charity on South Grove, overlooking Pond Square in Highgate village,{" "}
        <Link href="/london-cinemas/camden/">Camden</Link>. It calls itself
        &quot;the cultural heart of Highgate Village&quot;, and has been based
        here since 1840, in a Grade II listed building with a library, a local
        archive and rooms for its courses.
      </p>
      <p>
        Films are shown in the Victoria Hall, the building&apos;s light-filled
        main room, which also hosts lectures, concerts and debates. The
        screenings are HLSI&apos;s own, chosen by its Highgate Film Society,
        which selects each year&apos;s programme &quot;with a particular
        interest in world cinema&quot; and follows its films with a chance for
        the audience to talk them over.
      </p>
    </section>
  );
}

export const seoDescription =
  "Highgate village institution for learning, culture and community";
export const seoHighlights = "film society screenings in the Victoria Hall";

export default VenueBlurb;

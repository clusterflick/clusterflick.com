import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        The Highgate Literary &amp; Scientific Institution is a volunteer-led
        charity on South Grove, overlooking Pond Square in Highgate village,{" "}
        <Link href="/london-cinemas/camden/">Camden</Link>. It calls itself
        &quot;the cultural heart of Highgate Village&quot;, and has been based
        here since 1840, in a Grade II listed building that holds a
        members&apos; room, a lending library and local archive, and classrooms
        for its courses.
      </p>
      <p>
        Films are shown in the Victoria Hall, the building&apos;s light-filled
        main room, which also hosts its lectures, concerts, debates and
        exhibitions. The screenings are HLSI&apos;s own, chosen by the Highgate
        Film Society, one of its member-run committees, which selects each
        year&apos;s programme &quot;with a particular interest in world
        cinema&quot;. After each film comes Film Talk, a chance for the audience
        to share their views in a social setting.
      </p>
    </section>
  );
}

export const seoDescription =
  "Highgate village institution for learning, culture and community";
export const seoHighlights = "film society screenings in the Victoria Hall";

export default VenueBlurb;

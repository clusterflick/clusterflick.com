import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Highgate Library is Camden Council&apos;s library on Chester Road in{" "}
        <Link href="/london-cinemas/camden/">Camden</Link>. Alongside its adult
        and children&apos;s libraries and public computers, it runs sessions for
        young children, and the Friends of Highgate Library put on a programme
        of events in the building.
      </p>
      <p>
        The library opens its space to residents with ideas of their own:
        &quot;We would like to hear from you if you have an idea for an activity
        or event that you could help organise.&quot; Its screenings come from
        local film groups who have taken it up, bringing films into the library.
      </p>
    </section>
  );
}

export const seoDescription = "Camden Council library on Chester Road, N19";
export const seoHighlights = "community-run screenings in a local library";

export default VenueBlurb;

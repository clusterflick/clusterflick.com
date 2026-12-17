import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Studio 004 is a studio space on Wharf Street in Deptford, in{" "}
        <Link href="/london-cinemas/greenwich/">Greenwich</Link>.
      </p>
      <p>
        Film arrives through its Film Club, which meets on Thursday evenings
        with a different film each night, alongside occasional documentary
        screenings.
      </p>
    </section>
  );
}

export const seoDescription = "Deptford studio space";
export const seoHighlights = "Thursday night film club screenings";

export default VenueBlurb;

import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Padel Social Club The O2 is the group&apos;s riverside club on the
        Greenwich Peninsula, on Peninsula Square in{" "}
        <Link href="/london-cinemas/greenwich/">Greenwich</Link>. Its five
        panoramic courts are split between indoors and outdoors, and share the
        site with a café and kitchen, a lounge, a bar and a heated terrace.
      </p>
      <p>
        The club runs its own screenings here, as it does at its other London
        sites: a small audience on sofas and chairs by the courts, a blanket for
        each seat, and cocktails at the bar once the film ends.
      </p>
    </section>
  );
}

export const seoDescription = "padel club at The O2, Greenwich Peninsula";
export const seoHighlights = "small courtside screenings from the club itself";

export default VenueBlurb;

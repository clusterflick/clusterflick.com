import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Somerset House is an arts centre on the Strand in{" "}
        <Link href="/london-cinemas/westminster/">Westminster</Link>, housed in
        neoclassical buildings by the Thames that William Chambers began in 1775
        and that opened to the public in 2000. It calls itself
        &quot;London&apos;s working arts centre&quot;, with a resident community
        of creative startups, arts organisations, artists and makers working
        alongside its exhibitions and events.
      </p>
      <p>
        Screenings are part of its own cultural programme, next to exhibitions,
        tours, art fairs, talks and festivals. For film the key room is the
        Screening Room in the South Wing, a custom-designed auditorium with
        fixed theatre seating for around 70 people.
      </p>
    </section>
  );
}

export const seoDescription =
  "Strand arts centre in a neoclassical riverside landmark";
export const seoHighlights = "in-house screenings in a 70-seat screening room";

export default VenueBlurb;

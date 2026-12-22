import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Padel Social Club Earls Court is the first of the group&apos;s London
        padel clubs, on Empress Place in{" "}
        <Link href="/london-cinemas/hammersmith-and-fulham/">
          Hammersmith and Fulham
        </Link>
        . It has two indoor and four outdoor courts, set around a clubhouse with
        a restaurant, bar and roof terrace, plus a sauna and cold plunge. The
        club calls it &quot;our vibrant social hub&quot;.
      </p>
      <p>
        For its film nights, sofas and chairs are pulled up courtside in front
        of a big screen, with heaters on and blankets handed out. Hot snacks are
        brought to your seat, and the bar stays open after the credits.
      </p>
    </section>
  );
}

export const seoDescription = "Earls Court padel club with a clubhouse and bar";
export const seoHighlights = "courtside film nights with sofas and blankets";

export default VenueBlurb;

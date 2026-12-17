import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Boxpark Croydon is a street food hall and bar on George Street in{" "}
        <Link href="/london-cinemas/croydon/">Croydon</Link>, bringing together
        independent kitchens, drinks and events under one roof, and inviting
        visitors to &quot;enjoy food from the heart of the UK&apos;s vibrant
        street food scene&quot;.
      </p>
      <p>
        Its events programme runs from live music and quiz nights to sports
        screenings and comedy. Film arrives through its Family Film Club,
        showing family favourites in the hall, with a Festive Film Club taking
        over in the run-up to Christmas.
      </p>
    </section>
  );
}

export const seoDescription = "Croydon street food hall and events venue";
export const seoHighlights =
  "family film club screenings at a street food hall";

export default VenueBlurb;

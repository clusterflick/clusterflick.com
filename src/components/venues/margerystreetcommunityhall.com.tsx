import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Margery Street Community Hall is at 1 Margery Street in Clerkenwell,{" "}
        <Link href="/london-cinemas/islington/">Islington</Link>. It opened in
        2025 as the long-promised replacement for the community room that used
        to sit above the garages on Margery Street, and it exists &quot;to
        provide an affordable, welcoming, and fully accessible space where local
        residents, community groups and small businesses can come
        together&quot;.
      </p>
      <p>
        The hall is a single wheelchair-accessible room of about 14 by 12
        metres, holding up to 60 people, with tables and chairs, a kitchenette
        and WiFi. Screenings here are put on by outside groups who book the
        room, which is otherwise used for meetings, small parties and physical
        classes.
      </p>
    </section>
  );
}

export const seoDescription =
  "Clerkenwell community hall for local groups, opened 2025";
export const seoHighlights = "screenings by groups hiring a 60-capacity hall";

export default VenueBlurb;

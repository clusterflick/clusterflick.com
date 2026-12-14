import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Mare Street Market King&apos;s Cross is on Lewis Cubitt Square in
        King&apos;s Cross, <Link href="/london-cinemas/camden/">Camden</Link>,
        the second site of the market that began on Mare Street in Hackney. It
        bills itself as &quot;your destination for independent dining and
        retail&quot;: a bar and kitchen with an open kitchen and outdoor
        terrace, a deli, and independent shops from a bookstore and record shop
        to an art print gallery, alongside a karaoke room and a podcast studio.
      </p>
      <p>
        Above the market floor is a mezzanine with its own bar, and a private
        lounge with a bar, DJ booth and screen for up to 60 guests. Film
        screenings are put on by groups and organisers who book the space, among
        a calendar of life drawing, workshops and book launches.
      </p>
    </section>
  );
}

export const seoDescription =
  "King's Cross food hall, bars and independent shops";
export const seoHighlights = "screenings by groups hiring the market's spaces";

export default VenueBlurb;

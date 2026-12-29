import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Effra Social is a pub on Effra Road in{" "}
        <Link href="/london-cinemas/lambeth/">Brixton</Link>, under ten
        minutes&apos; walk from Brixton station. The building was a Conservative
        club, and a dance hall before that, and in the pub&apos;s own words it
        &quot;was built for a crowd to gather and watch something happen at the
        front&quot;. Alongside the main bar there is the Churchill Lounge, with
        a bar of its own, and a large covered terrace.
      </p>
      <p>
        Quiz, chess and comedy nights, live music and DJs fill most of the week.
        Its screenings are put on by a local film festival, which holds regular
        film nights at the pub.
      </p>
    </section>
  );
}

export const seoDescription = "Brixton pub in a former dance hall";
export const seoHighlights = "film festival screenings in a Brixton pub";

export default VenueBlurb;

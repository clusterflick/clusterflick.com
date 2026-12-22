import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Padel Social Club Paddington is on Kingdom Street in{" "}
        <Link href="/london-cinemas/westminster/">Westminster</Link>, close to
        Paddington station, and describes itself as &quot;London&apos;s most
        central padel club&quot;. Two of its four courts are covered and two are
        open air, with a clubhouse, shop, food truck and outdoor bar alongside
        for the time between matches.
      </p>
      <p>
        Coaching and tournaments fill most of its calendar. When a film is on,
        the club swaps rackets for a big screen and courtside sofas, with hot
        chocolate and popcorn on arrival.
      </p>
    </section>
  );
}

export const seoDescription = "padel club on Kingdom Street, Paddington";
export const seoHighlights = "big-screen film nights beside the courts";

export default VenueBlurb;

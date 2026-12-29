import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        The Visitor Centre sits on the ground floor of Barking Riverside station
        in <Link href="/london-cinemas/barking-and-dagenham/">Barking</Link>.
        Listings for it give directions from the platform: down the stairs,
        &quot;take the exit on the right, then turn right again&quot;.
      </p>
      <p>
        It is used as a creative community space, with weekly games and chess,
        open mics, live music nights and makers&apos; markets. Its screenings
        come from a film club that follows each film with a guided discussion,
        and from gatherings where independent filmmakers show their short films
        and take questions afterwards.
      </p>
    </section>
  );
}

export const seoDescription = "community space under Barking Riverside station";
export const seoHighlights = "film club screenings and short film nights";

export default VenueBlurb;

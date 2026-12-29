import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Barking Riverside Visitor Centre is on the ground floor of Barking
        Riverside station in{" "}
        <Link href="/london-cinemas/barking-and-dagenham/">Barking</Link>,
        reached by heading down the stairs from the platforms.
      </p>
      <p>
        It is used as a community space, where local groups put on creative
        events. Screenings come from those groups too: a film club that follows
        each film with a discussion, and evenings where independent filmmakers
        show their short films and take questions.
      </p>
    </section>
  );
}

export const seoDescription = "community space under Barking Riverside station";
export const seoHighlights = "film club screenings and short film nights";

export default VenueBlurb;

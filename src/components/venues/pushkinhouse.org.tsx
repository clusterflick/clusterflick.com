import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        Pushkin House is an independent arts, cultural and social space on
        Bloomsbury Square in <Link href="/london-cinemas/camden/">Camden</Link>,
        exploring Russian, Eastern European, Caucasian and Central Asian
        cultures and identities. It was founded at the beginning of the Cold War
        by Russian émigrés, and its programme spans talks, reading groups,
        workshops and exhibitions, alongside its own bookshop and bar.
      </p>
      <p>
        Its screenings come from the London School of Continental Philosophy,
        whose monthly Philosophy and Cinema Encounters pair a film with a short
        philosophical text. Each evening opens with an introduction to the
        film&apos;s themes, then the screening, a collective reading and a
        discussion, with no background in philosophy or film studies needed.
      </p>
    </section>
  );
}

export const seoDescription = "Bloomsbury arts and cultural space";
export const seoHighlights =
  "monthly film screenings paired with philosophy readings";

export default VenueBlurb;

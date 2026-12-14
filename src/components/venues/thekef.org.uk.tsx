import Link from "next/link";

function VenueBlurb() {
  return (
    <section>
      <p>
        The Korean Education Foundation is a charity on Coombe Lane in Raynes
        Park, <Link href="/london-cinemas/merton/">Merton</Link>. Founded in
        2004 with the support of Korean communities in the UK, it bought this
        building in 2010 and runs it as the Korean Community Centre, describing
        itself as &quot;a charity at the heart of the Korean community, managing
        a Korean community centre that brings people together for cultural,
        educational and social events&quot;.
      </p>
      <p>
        The centre is used for consular services, community meetings and Korean
        language and culture classes, and the foundation also supports Korean
        schools across the UK with grants and scholarships. Film nights are held
        with outside film clubs, among the centre&apos;s cultural events.
      </p>
    </section>
  );
}

export const seoDescription = "Raynes Park home of the Korean Community Centre";
export const seoHighlights = "Korean cultural events and community screenings";

export default VenueBlurb;

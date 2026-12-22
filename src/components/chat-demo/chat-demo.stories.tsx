import type { Meta, StoryObj } from "@storybook/react";
import ChatDemo from ".";
import type {
  AssistantDemoFilm,
  AssistantDemoScenario,
} from "@/utils/get-assistant-demo";

/**
 * `ChatDemo` replays an example conversation with an AI assistant connected
 * to Clusterflick: the question types itself in, the tool call the assistant
 * makes is shown searching and then searched, and the answer streams in with
 * its films as a numbered list of links, as an assistant writes them: the
 * film's page, the venue's, and the venue's own booking page. A row of chips picks another conversation:
 * the one showing fades out, and the window keeps its height.
 *
 * It plays once it scrolls into view. The static HTML, a reader with reduced
 * motion and a reader without scripting see the whole conversation at once.
 * Films drop out as their showings start, on the reader's clock, and a
 * conversation left with an empty answer is not offered.
 *
 * **When to use:** /assistant, to show what connecting an assistant does.
 * The conversations come from `getAssistantDemo`, built from the listings.
 *
 * **When NOT to use:** to list films for their own sake: use `PosterTileList`
 * or `FilmPosterGrid`. Posters belong around the conversation, not in it:
 * an assistant answers in text, so cards in the window would promise
 * something it doesn't show.
 *
 * The stories' showings are relative to now, since the component reads the
 * reader's clock as soon as it mounts.
 */
const meta = {
  title: "Components/ChatDemo",
  component: ChatDemo,
  parameters: {
    layout: "padded",
    backgrounds: { default: "dark" },
    // Animated, and its days move with the clock
    chromatic: { disableSnapshot: true },
  },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 900 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChatDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

const HOUR = 3_600_000;
const inHours = (hours: number) => Date.now() + hours * HOUR;

function film(
  id: string,
  title: string,
  posterPath: string,
  credit: string,
  label: string,
  hours: number,
  venueName: string,
): AssistantDemoFilm {
  return {
    id,
    href: `/movies/${id}/`,
    title,
    posterPath,
    credit,
    label,
    showings: [
      {
        time: inHours(hours),
        venueName,
        venueHref: "/venues/",
        bookingUrl: "https://example.com/",
      },
    ],
  };
}

const celebration = (label: string, hours: number) =>
  film(
    "309",
    "The Celebration",
    "/2LRzNq41yrY8EjCnD1S8sCCPvKk.jpg",
    "Thomas Vinterberg · 1998",
    label,
    hours,
    "The Cinema Museum",
  );
const apocalypse = (label: string, hours: number) =>
  film(
    "28",
    "Apocalypse Now",
    "/gQB8Y5RCMkv2zwzFHbUJX3kAhvA.jpg",
    "Francis Ford Coppola · 1979",
    label,
    hours,
    "Prince Charles Cinema",
  );
const scarecrows = (label: string, hours: number) =>
  film(
    "1488459",
    "The Scarecrows' Wedding",
    "/qoLvoJy0tnlxJ7jYVwXdPFf7oCe.jpg",
    "Samantha Cutler & Jeroen Jaspaert · 2026",
    label,
    hours,
    "Rio Cinema",
  );

const afterWork: AssistantDemoScenario = {
  id: "after-work",
  label: "After work",
  turns: [
    {
      ask: "I finish work near King's Cross at 6 tomorrow. Anything good on after?",
      call: {
        tool: "search_screenings",
        args: [
          { name: "near", value: "King's Cross St. Pancras" },
          { name: "startingFrom", value: "18:30" },
          { name: "minLetterboxd", value: 3.8 },
        ],
      },
      reply: "The best rated near King's Cross that evening:",
      films: [
        apocalypse("4.3 on Letterboxd", 30),
        celebration("4.1 on Letterboxd", 31),
      ],
    },
  ],
};

const onFilm: AssistantDemoScenario = {
  id: "on-film",
  label: "On film",
  turns: [
    {
      ask: "Where can I see something on 35mm this week?",
      call: {
        tool: "search_screenings",
        args: [{ name: "formats", value: ["35mm"] }],
      },
      reply: "Here are a few, soonest first:",
      films: [
        celebration("35mm", 5),
        apocalypse("35mm", 28),
        scarecrows("35mm", 50),
      ],
    },
    {
      ask: "And 70mm?",
      call: {
        tool: "search_screenings",
        args: [{ name: "formats", value: ["70mm", "IMAX 70mm"] }],
      },
      reply:
        "Nothing on 70mm is listed anywhere in London at the moment. I'll only find one once a cinema lists it.",
      films: [],
    },
  ],
};

const inPerson: AssistantDemoScenario = {
  id: "in-person",
  label: "In person",
  turns: [
    {
      ask: "Is anything on this week with a Q&A or an intro?",
      call: {
        tool: "search_screenings",
        args: [{ name: "occasions", value: ["Q&A", "intro"] }],
      },
      reply: "These have someone there in person:",
      films: [scarecrows("Q&A with the director", 26)],
    },
  ],
};

/** Every conversation, as the page has them. */
export const Default: Story = {
  args: {
    scenarios: [afterWork, onFilm, inPerson],
    builtAt: new Date().toISOString(),
  },
};

/**
 * One conversation: no chips worth picking between, but still a chip to say
 * what it's about.
 */
export const OneConversation: Story = {
  args: {
    scenarios: [inPerson],
    builtAt: new Date().toISOString(),
  },
};

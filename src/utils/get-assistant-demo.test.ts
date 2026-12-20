import { describe, expect, it } from "vitest";
import {
  getLiveAssistantDemo,
  type AssistantDemoFilm,
  type AssistantDemoScenario,
} from "./get-assistant-demo";

const film = (id: string, ...times: number[]): AssistantDemoFilm => ({
  id,
  href: `/movies/${id}/`,
  title: id,
  credit: null,
  label: "35mm",
  showings: times.map((time) => ({
    time,
    venueName: "Venue",
    venueHref: "/venues/venue",
    bookingUrl: "https://example.com/",
  })),
});

const scenario = (
  id: string,
  ...turns: AssistantDemoFilm[][]
): AssistantDemoScenario => ({
  id,
  label: id,
  turns: turns.map((films) => ({
    ask: "?",
    call: { tool: "search_screenings", args: [] },
    reply: "!",
    films,
  })),
});

describe("getLiveAssistantDemo", () => {
  it("drops showings that have started, and films left with none", () => {
    const [live] = getLiveAssistantDemo(
      [scenario("a", [film("x", 10, 30), film("y", 10), film("z", 40)])],
      20,
    );
    expect(live.turns[0].films.map(({ id }) => id)).toEqual(["x", "z"]);
    expect(live.turns[0].films[0].showings.map(({ time }) => time)).toEqual([
      30,
    ]);
  });

  it("leaves out a conversation once an answer that had films has none", () => {
    const live = getLiveAssistantDemo(
      [
        scenario("a", [film("x", 40)], [film("y", 10)]),
        scenario("b", [film("z", 40)]),
      ],
      20,
    );
    expect(live.map(({ id }) => id)).toEqual(["b"]);
  });

  it("keeps an answer that never had films, such as nothing on 70mm", () => {
    const live = getLiveAssistantDemo([scenario("a", [film("x", 40)], [])], 20);
    expect(live.map(({ id }) => id)).toEqual(["a"]);
  });
});

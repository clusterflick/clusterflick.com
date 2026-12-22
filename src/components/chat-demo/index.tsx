"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import Chip from "@/components/chip";
import Button from "@/components/button";
import Link from "next/link";
import { useNow } from "@/hooks/use-now";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  formatRelativeDay,
  formatShowingTime,
} from "@clusterflick/catalogue/utils/format-date";
import {
  getLiveAssistantDemo,
  type AssistantDemoArgument,
  type AssistantDemoScenario,
  type AssistantDemoTurn,
} from "@/utils/get-assistant-demo";
import styles from "./chat-demo.module.css";

/** How far through a turn the replay is, in the order it happens. */
const STAGES = ["ask", "search", "reply", "films"] as const;
type Stage = (typeof STAGES)[number];

type Playback =
  // Everything shown at once: the static HTML, and a reduced-motion reader.
  | { mode: "still" }
  | { mode: "playing"; turn: number; stage: Stage }
  | { mode: "done" };

const TYPE_MS_PER_CHARACTER = 28;
const STREAM_MS_PER_WORD = 45;
const PAUSE_AFTER_ASK_MS = 400;
const SEARCH_MS = 1100;
/** Long enough to look at the films before the next question starts. */
const PAUSE_AFTER_FILMS_MS = 1800;
/** Matches the fade on `.leaving` in the stylesheet. */
const FADE_OUT_MS = 250;

interface ChatDemoProps {
  /** The conversations, built at build time (`getAssistantDemo`). */
  scenarios: AssistantDemoScenario[];
  /** When the listings were built, for the static HTML (`useNow`). */
  builtAt: string;
}

/**
 * An example conversation with an AI assistant connected to Clusterflick,
 * replayed: the question is typed into the input box and sent, the
 * assistant asks Clusterflick
 * (shown as the tool call it makes), and answers in text with links, as
 * an assistant does: each film's page and the venue's own booking page. The films are
 * real, built from the listings, and drop out as their showings start.
 *
 * It plays the first conversation once it scrolls into view, and any other
 * when its chip is picked: the one showing fades out first, and the window
 * keeps its height so the page below stays put. The static HTML and a
 * reduced-motion reader get the whole conversation at once.
 */
export default function ChatDemo({ scenarios, builtAt }: ChatDemoProps) {
  const now = useNow(builtAt).getTime();
  const live = useMemo(
    () => getLiveAssistantDemo(scenarios, now),
    [scenarios, now],
  );
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [playback, setPlayback] = useState<Playback>({ mode: "still" });
  // Counts plays, so a replay mounts its messages afresh and types them again.
  const [run, setRun] = useState(0);
  // The conversation picked, while the one before it fades out.
  const [leavingFor, setLeavingFor] = useState<string | null>(null);
  // The height the log had reached when the last conversation was cleared.
  const [heldHeight, setHeldHeight] = useState<number>();
  const windowRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const name = useId();

  const scenario =
    live.find((candidate) => candidate.id === selectedId) ?? live[0];
  // The chip answers a pick at once, before the conversation changes.
  const checkedId = leavingFor ?? scenario?.id;

  const play = (id: string) => {
    started.current = true;
    setSelectedId(id);
    setRun((count) => count + 1);
    setPlayback(
      reducedMotion
        ? { mode: "done" }
        : { mode: "playing", turn: 0, stage: "ask" },
    );
  };

  /**
   * Replaces the conversation showing. The log is kept at least as tall as it
   * was, so emptying it doesn't pull up the chips and the page below.
   */
  const swap = (id: string) => {
    setHeldHeight(logRef.current?.offsetHeight);
    setLeavingFor(null);
    play(id);
  };

  /**
   * A conversation the reader picked, or replayed. It starts again from its
   * question at the top of the window, while the chips sit below it, so on a
   * phone the reader would be left at the foot of an empty window: the
   * window's top is brought into view when it's out of it, and left alone
   * when it isn't, so a pick on a large screen doesn't move the page.
   */
  const pick = (id: string) => {
    // The still conversation is hidden until it plays, so has nothing to fade.
    if (reducedMotion || playback.mode === "still") swap(id);
    else setLeavingFor(id);
    const element = windowRef.current;
    const scrollMargin = element
      ? parseFloat(getComputedStyle(element).scrollMarginTop) || 0
      : 0;
    if (element && element.getBoundingClientRect().top < scrollMargin) {
      element.scrollIntoView({
        block: "start",
        behavior: reducedMotion ? "auto" : "smooth",
      });
    }
  };

  // Plays the first conversation once the window is mostly in view. Until
  // then the stylesheet hides the still conversation for readers who will
  // see it played, so it doesn't appear and then clear.
  useEffect(() => {
    const element = windowRef.current;
    if (!element || started.current || !scenario) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started.current) return;
        observer.disconnect();
        play(scenario.id);
      },
      { threshold: 0.4 },
    );
    observer.observe(element);
    return () => observer.disconnect();
    // `play` reads the latest reduced-motion setting when it fires.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenario?.id]);

  // Swaps the conversations once the old one has faded out.
  useEffect(() => {
    if (leavingFor === null) return;
    const timeout = setTimeout(() => swap(leavingFor), FADE_OUT_MS);
    return () => clearTimeout(timeout);
    // `swap` reads the latest reduced-motion setting when it fires.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leavingFor]);

  // The timed steps; typing and streaming advance themselves when done.
  useEffect(() => {
    if (playback.mode !== "playing" || !scenario || leavingFor !== null) return;
    const { turn, stage } = playback;
    let next: Playback;
    let delay: number;
    if (stage === "search") {
      next = { mode: "playing", turn, stage: "reply" };
      delay = SEARCH_MS;
    } else if (stage === "films") {
      next =
        turn + 1 < scenario.turns.length
          ? { mode: "playing", turn: turn + 1, stage: "ask" }
          : { mode: "done" };
      delay = PAUSE_AFTER_FILMS_MS;
    } else {
      return;
    }
    const timeout = setTimeout(() => setPlayback(next), delay);
    return () => clearTimeout(timeout);
  }, [playback, scenario, leavingFor]);

  if (!scenario) return null;

  const advance = (turn: number, stage: Stage) => () =>
    setPlayback((current) =>
      current.mode === "playing" &&
      current.turn === turn &&
      current.stage === stage
        ? {
            mode: "playing",
            turn,
            stage: STAGES[STAGES.indexOf(stage) + 1],
          }
        : current,
    );

  const isPlaying = playback.mode === "playing";
  // The question being typed, in the input box, before it is sent.
  const typing =
    playback.mode === "playing" && playback.stage === "ask"
      ? playback.turn
      : null;

  return (
    <div className={styles.demo}>
      <div
        ref={windowRef}
        className={clsx(styles.window, leavingFor !== null && styles.leaving)}
        data-playback={playback.mode}
        role="group"
        aria-label="Example conversation with an AI assistant"
      >
        <div className={styles.titleBar} aria-hidden="true">
          <span className={styles.titleDot} />
          <span className={styles.titleText}>Your assistant</span>
          <span className={styles.connected}>Connected to Clusterflick</span>
        </div>
        <div
          ref={logRef}
          className={styles.log}
          style={{ minHeight: heldHeight }}
        >
          {scenario.turns.map((turn, index) => {
            const reached =
              playback.mode !== "playing"
                ? STAGES.length
                : index < playback.turn
                  ? STAGES.length
                  : index === playback.turn
                    ? STAGES.indexOf(playback.stage) + 1
                    : 0;
            if (reached === 0) return null;
            const current = isPlaying && index === playback.turn;
            return (
              <Turn
                key={`${scenario.id}-${run}-${index}`}
                turn={turn}
                now={now}
                reached={reached}
                animate={current}
                onReplied={advance(index, "reply")}
              />
            );
          })}
        </div>
        <div
          className={clsx(styles.composer, typing !== null && styles.composing)}
          aria-hidden="true"
        >
          <span className={styles.composerText}>
            {typing !== null ? (
              <Typed
                key={`${scenario.id}-${run}-${typing}`}
                text={scenario.turns[typing].ask}
                unit="character"
                active
                onDone={() =>
                  setTimeout(advance(typing, "ask"), PAUSE_AFTER_ASK_MS)
                }
              />
            ) : (
              <span className={styles.placeholder}>
                Ask about films in London…
              </span>
            )}
          </span>
          <span className={styles.send} />
        </div>
      </div>

      <div className={styles.controls}>
        <span className={styles.controlsLabel} id={`${name}-label`}>
          Try asking about
        </span>
        <div
          className={styles.chips}
          role="radiogroup"
          aria-labelledby={`${name}-label`}
        >
          {live.map((candidate) => (
            <Chip
              key={candidate.id}
              type="radio"
              name={name}
              value={candidate.id}
              label={candidate.label}
              checked={candidate.id === checkedId}
              onChange={pick}
              onClick={() => {
                if (candidate.id === checkedId) pick(candidate.id);
              }}
            />
          ))}
        </div>
        {playback.mode === "done" && leavingFor === null && !reducedMotion && (
          <Button variant="link" size="sm" onClick={() => pick(scenario.id)}>
            Replay
          </Button>
        )}
      </div>
    </div>
  );
}

interface TurnProps {
  turn: AssistantDemoTurn;
  now: number;
  /**
   * How many of the turn's stages have been reached, 1 to 4. At 1 the
   * question is still being typed in the input box, so nothing is in the log.
   */
  reached: number;
  /** Whether this is the turn being played, whose reply streams in. */
  animate: boolean;
  onReplied: () => void;
}

function Turn({ turn, now, reached, animate, onReplied }: TurnProps) {
  // Until it is sent, the question is in the input box, not the log.
  if (reached < 2) return null;
  const searching = animate && reached === 2;
  const replying = animate && reached === 3;
  return (
    <>
      <div className={clsx(styles.message, styles.ask)}>{turn.ask}</div>
      <ToolCall
        tool={turn.call.tool}
        args={turn.call.args}
        searching={searching}
      />
      {reached >= 3 && (
        <div className={clsx(styles.message, styles.reply)}>
          <p className={styles.replyText}>
            <Typed
              text={turn.reply}
              unit="word"
              active={replying}
              onDone={onReplied}
            />
          </p>
          {/* Text and links, as an assistant answers: what the tool call
              returns is the films' pages and the venues' booking links. */}
          {reached >= 4 && turn.films.length > 0 && (
            <ol className={styles.films}>
              {turn.films.map((film) => {
                const [showing] = film.showings;
                return (
                  <li key={film.id} className={styles.film}>
                    <span className={styles.filmHeading}>
                      <Link href={film.href} className={styles.filmTitle}>
                        {film.title}
                      </Link>
                      {film.credit && (
                        <span className={styles.filmCredit}>
                          {" "}
                          ({film.credit})
                        </span>
                      )}
                    </span>
                    <span className={styles.filmLabel}>
                      {showing.label ?? film.label}
                    </span>
                    <span className={styles.filmWhen}>
                      {formatRelativeDay(showing.time, now)},{" "}
                      {formatShowingTime(showing.time)} at{" "}
                      <Link href={showing.venueHref}>{showing.venueName}</Link>{" "}
                      ·{" "}
                      <a
                        href={showing.bookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Book with the venue
                      </a>
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      )}
    </>
  );
}

interface TypedProps {
  text: string;
  /** Typed a character at a time, as a person types, or a word at a time, as a model streams. */
  unit: "character" | "word";
  active: boolean;
  onDone: () => void;
}

/**
 * Text that writes itself out while `active`, and is whole otherwise. The
 * whole text is what a screen reader gets, either way.
 */
function Typed({ text, unit, active, onDone }: TypedProps) {
  const parts = useMemo(
    () => (unit === "word" ? text.split(/(?<= )/) : Array.from(text)),
    [text, unit],
  );
  const [shown, setShown] = useState(active ? 0 : parts.length);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    if (!active) return;
    let count = 0;
    const interval = setInterval(
      () => {
        count += 1;
        setShown(count);
        if (count >= parts.length) {
          clearInterval(interval);
          onDoneRef.current();
        }
      },
      unit === "word" ? STREAM_MS_PER_WORD : TYPE_MS_PER_CHARACTER,
    );
    return () => clearInterval(interval);
  }, [active, parts, unit]);

  const visible = active ? parts.slice(0, shown).join("") : text;
  return (
    <>
      <span className={styles.visuallyHidden}>{text}</span>
      <span aria-hidden="true">
        {visible}
        {active && <span className={styles.caret} />}
      </span>
    </>
  );
}

/** An argument as JSON would write it, with a space after each comma. */
function formatArgument(value: AssistantDemoArgument["value"]): string {
  return Array.isArray(value)
    ? `[${value.map((item) => JSON.stringify(item)).join(", ")}]`
    : JSON.stringify(value);
}

function ToolCall({
  tool,
  args,
  searching,
}: {
  tool: string;
  args: AssistantDemoArgument[];
  searching: boolean;
}) {
  return (
    <div className={clsx(styles.call, searching && styles.callSearching)}>
      <p className={styles.callHeading}>
        <span className={styles.callIcon} aria-hidden="true" />
        {searching ? "Searching Clusterflick…" : "Searched Clusterflick"}
        <code className={styles.callTool}>{tool}</code>
      </p>
      <dl className={styles.callArgs}>
        {args.map(({ name, value }) => (
          <div key={name} className={styles.callArg}>
            <dt>{name}</dt>
            <dd>{formatArgument(value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

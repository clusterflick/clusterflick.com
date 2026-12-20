"use client";

import { useEffect, useState } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import styles from "./page.module.css";

/**
 * Things to ask, each one the MCP server can answer: a place, a time, a
 * format, an occasion, accessibility, the reader's lists. Short, since the
 * step's column is narrow.
 */
const QUESTIONS = [
  "Anything on 35mm this weekend?",
  "A Q&A near Brixton on Friday?",
  "What's on my watchlist tonight?",
  "Subtitled films near Angel?",
  "Any Wong Kar-wai coming up?",
  "A relaxed screening on Sunday?",
];

const TYPE_MS = 55;
const DELETE_MS = 25;
const HOLD_MS = 1800;
const GAP_MS = 400;

/**
 * Example questions typing themselves in and out under "Ask it what's on",
 * like a prompt waiting for input. The static HTML and a reduced-motion
 * reader get the first one, whole and still.
 */
export default function ExampleQuestions() {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(QUESTIONS[0].length);
  const [deleting, setDeleting] = useState(true);

  useEffect(() => {
    if (reducedMotion) return;
    const question = QUESTIONS[index];
    let delay: number;
    let step: () => void;
    if (deleting) {
      if (shown > 0) {
        delay = shown === question.length ? HOLD_MS : DELETE_MS;
        step = () => setShown(shown - 1);
      } else {
        delay = GAP_MS;
        step = () => {
          setIndex((index + 1) % QUESTIONS.length);
          setDeleting(false);
        };
      }
    } else if (shown < question.length) {
      delay = TYPE_MS;
      step = () => setShown(shown + 1);
    } else {
      delay = 0;
      step = () => setDeleting(true);
    }
    const timeout = setTimeout(step, delay);
    return () => clearTimeout(timeout);
  }, [index, shown, deleting, reducedMotion]);

  const question = reducedMotion ? QUESTIONS[0] : QUESTIONS[index];
  return (
    // Decorative: the step already says what to do.
    <p className={styles.prompt} aria-hidden="true">
      <span className={styles.promptMark}>›</span>
      {reducedMotion ? question : question.slice(0, shown)}
      <span className={styles.promptCaret} />
    </p>
  );
}

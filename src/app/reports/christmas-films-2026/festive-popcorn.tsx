"use client";

import { useEffect, useRef } from "react";
import PopcornLogo from "@/components/popcorn-logo";

/**
 * The sign-off's popcorn. It sits at the foot of a long page, so its entrance
 * is held until it scrolls into view. Without JavaScript it simply plays at
 * load, and with reduced motion there are no animations to hold.
 */
export default function FestivePopcorn() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !("IntersectionObserver" in window)) return;

    const animations = element.getAnimations({ subtree: true });
    animations.forEach((animation) => {
      animation.pause();
      animation.currentTime = 0;
    });
    const play = () => animations.forEach((animation) => animation.play());

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        play();
      },
      { threshold: 0.5 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      play();
    };
  }, []);

  return (
    <div ref={ref}>
      <PopcornLogo festive size={180} />
    </div>
  );
}

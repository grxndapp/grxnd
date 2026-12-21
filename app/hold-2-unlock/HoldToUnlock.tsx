"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./HoldToUnlock.module.css";

const TARGET = 5000;
const DURATION = 7000;
const TOLERANCE = 100;

type Props = {
  onUnlocked: () => void;
};

type Input = number | " " | "Enter";

export default function HoldToUnlock({ onUnlocked }: Props) {
  const hold = useRef<{ input: Input; start: number } | null>(null);
  const won = useRef(false);
  const track = useRef<HTMLButtonElement>(null);
  const [phase, setPhase] = useState<"idle" | "holding" | "miss" | "won">("idle");

  function paint(ms: number) {
    track.current?.style.setProperty("--filled", Math.min(100, ms / DURATION * 100) + "%");
  }

  function cancel() {
    if (!hold.current) return;
    hold.current = null;
    paint(0);
    setPhase("idle");

  }

  useEffect(() => {
    window.addEventListener("blur", cancel);
    document.addEventListener("visibilitychange", cancel);
    return () => {
      window.removeEventListener("blur", cancel);
      document.removeEventListener("visibilitychange", cancel);
    };
  }, []);

  useEffect(() => {
    if (phase !== "holding") return;
    let frame: number;
    function tick() {
      if (!hold.current) return;
      const elapsed = performance.now() - hold.current.start;
      paint(elapsed);
      if (elapsed < DURATION) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  function begin(input: Input) {
    if (won.current || hold.current) return;
    hold.current = { input, start: performance.now() };
    paint(0);
    setPhase("holding");

  }

  function finish(input: Input) {
    if (hold.current?.input !== input) return;
    const elapsed = performance.now() - hold.current.start;
    hold.current = null;
    paint(elapsed);

    if (Math.abs(elapsed - TARGET) <= TOLERANCE) {
      won.current = true;
      setPhase("won");

      onUnlocked();
    } else {
      setPhase("miss");

    }
  }

  return (
    <div className={styles.HoldToUnlockGame} data-phase={phase}>
      <button
        ref={track}
        className={styles.HoldToUnlockTrack}
        type="button"
        disabled={phase === "won"}
        aria-label="Hold for five seconds and release within a quarter of a second"
        onContextMenu={event => event.preventDefault()}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0 || hold.current) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          begin(event.pointerId);
        }}
        onPointerUp={event => finish(event.pointerId)}
        onPointerCancel={event => { if (hold.current?.input === event.pointerId) cancel(); }}
        onLostPointerCapture={event => { if (hold.current?.input === event.pointerId) cancel(); }}
        onBlur={cancel}
        onKeyDown={event => {
          if (event.key !== " " && event.key !== "Enter") return;
          event.preventDefault();
          if (!event.repeat) begin(event.key);
        }}
        onKeyUp={event => {
          if (event.key === " " || event.key === "Enter") {
            event.preventDefault();
            finish(event.key);
          }
        }}
      >
        <span className={styles.HoldToUnlockFill} aria-hidden="true" />
        <span className={styles.HoldToUnlockMarker} style={{ left: (TARGET / DURATION * 100) + "%" }} aria-hidden="true">
          <span>5s</span>
        </span>
      </button>

    </div>
  );
}

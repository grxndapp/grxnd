"use client";
import { useEffect, useState } from "react";
import styles from "./GiveawayCountdown.module.css";

type GiveawayCountdownProps = {
  /** ISO timestamp with a timezone, e.g. 2027-01-01T12:00:00Z */
  endsAt?: string;
  expiredText?: string;
};

const second = 1_000;

export default function GiveawayCountdown({
  endsAt = "2027-01-01T12:00:00Z",
  expiredText = "The Grxnd Hunt has ended",
}: GiveawayCountdownProps) {
  const deadline = Date.parse(endsAt);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (!Number.isFinite(deadline)) return;
    let timer: number | undefined;

    function update() {
      window.clearTimeout(timer);
      const time = Date.now();
      setNow(time);
      const left = deadline - time;
      // Wake only when the rounded-up second changes or the hunt ends.
      if (left > 0) timer = window.setTimeout(update, left % second || second);
    }

    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [deadline]);

  if (!Number.isFinite(deadline)) return null;
  if (now !== null && now >= deadline) {
    return <div className={styles.giveawayEnded} role="status">{expiredText}</div>;
  }

  const remaining = now === null ? 0 : Math.ceil((deadline - now) / second);
  const units = [
    { name: "Day", value: Math.floor(remaining / 86400) },
    { name: "Hour", value: Math.floor(remaining / 3600) % 24 },
    { name: "Minute", value: Math.floor(remaining / 60) % 60 },
    { name: "Second", value: remaining % 60 },
  ];

  return (
    <div className={styles.giveawayTimer} role="timer" aria-label="Time left to enter">
      {units.map(({ name, value }) => (
        <div className={styles.giveawayCard} key={name}>
          <span className={styles.giveawayNumber}>
            {now === null ? "--" : String(value).padStart(2, "0")}
          </span>
          <span className={styles.giveawayLabel}>{name}{value === 1 ? "" : "s"}</span>
        </div>
      ))}
    </div>
  );
}

import { useEffect, useState } from "react";
import { WASHINGTON_DC } from "../data/weatherGifs";
import { useWashingtonDCWeather } from "../hooks/useWashingtonDCWeather";
import { sketches } from "../data/sketches";
import SketchWeather from "./SketchWeather";
import "./MonumentSketch.css";

const SWEEP_SECONDS = 2.4;

const clockFor = (timeZone: string) =>
  new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" });
const dcClock = clockFor(WASHINGTON_DC.timezone);
/** Reads EST or EDT depending on the time of year. */
const dcZone = new Intl.DateTimeFormat("en-US", {
  timeZone: WASHINGTON_DC.timezone,
  timeZoneName: "short",
});

/** The time in DC, whatever the visitor's own time zone is. */
function useDcTime() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const zone = dcZone.formatToParts(now).find((part) => part.type === "timeZoneName")?.value;
  return `${dcClock.format(now)} ${zone}`;
}

export default function MonumentSketch() {
  // The other drawings stay in the data file; only the current location is shown.
  const sketch = sketches[0];
  const time = useDcTime();
  const { weatherCode, temperatureF, condition, isDay } = useWashingtonDCWeather();
  const ready = weatherCode != null && temperatureF != null;
  // Dry but chilly days read as "cold"; otherwise name the sky.
  const sky =
    temperatureF != null && temperatureF <= 40 && weatherCode != null && weatherCode <= 3
      ? "cold"
      : weatherCode === 0 && isDay
        ? "sunny"
        : condition.toLowerCase();

  return (
    <figure className="monument-sketch">
      <svg
        viewBox="0 5 900 285"
        preserveAspectRatio="xMinYMax meet"
        role="img"
        aria-label={sketch.label}
      >
        {sketch.strokes.map((stroke) => {
          const long = typeof stroke !== "string";
          const d = typeof stroke === "string" ? stroke : stroke.d;
          // The pen sweeps left to right, so a stroke starts when the sweep reaches it.
          const x = Number(d.slice(1).split(" ")[0]);
          return (
            <path
              key={d}
              d={d}
              pathLength={1}
              style={{
                animationDelay: `${long ? 0.1 : 0.1 + (x / 900) * SWEEP_SECONDS}s`,
                animationDuration: long ? `${SWEEP_SECONDS}s` : "0.6s",
              }}
            />
          );
        })}
        {ready ? <SketchWeather code={weatherCode} isDay={isDay} /> : null}
      </svg>
      <figcaption className="monument-sketch-caption">
        {sketch.name} <em>current home</em>
        <span className="monument-sketch-weather">{time}</span>
        {ready ? (
          <span className="monument-sketch-weather">
            {temperatureF}°F, {sky}
          </span>
        ) : null}
      </figcaption>
    </figure>
  );
}

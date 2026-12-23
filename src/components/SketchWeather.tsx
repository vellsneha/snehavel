type SketchWeatherProps = {
  /** WMO weather code from Open-Meteo. */
  code: number;
  isDay: boolean;
};

const cloud = (x: number, y: number) =>
  `M${x} ${y} C${x - 26} ${y} ${x - 24} ${y - 32} ${x + 6} ${y - 30} C${x + 10} ${y - 60} ${x + 62} ${y - 60} ${x + 68} ${y - 32} C${x + 96} ${y - 42} ${x + 116} ${y} ${x + 84} ${y} Z`;

const SUN =
  "M722 70 C722 40 768 40 768 70 C768 100 722 100 722 70 Z M745 30 V16 M745 110 V124 M705 70 H691 M785 70 H799 M717 42 L707 32 M773 42 L783 32 M717 98 L707 108 M773 98 L783 108";
const MOON = "M752 34 C714 34 708 100 752 106 C776 108 790 96 794 86 C750 100 726 54 752 34 Z";

/** Where rain, snow and stars sit, clear of the monument. */
const SPOTS = [
  [60, 90], [120, 120], [180, 80], [260, 110], [330, 85], [370, 130],
  [490, 95], [550, 125], [620, 100], [690, 135], [760, 110], [840, 130],
];

export default function SketchWeather({ code, isDay }: SketchWeatherProps) {
  const snow = (code >= 71 && code <= 77) || code === 85 || code === 86;
  const rain = (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;
  const fog = code === 45 || code === 48;
  const clear = code <= 1;
  const cloudy = !clear && !fog;

  return (
    <g className="sketch-weather" aria-hidden="true">
      {code <= 2 ? <path d={isDay ? SUN : MOON} /> : null}
      {cloudy ? <path d={`${cloud(90, 70)} ${cloud(580, 66)}`} /> : null}
      {code === 1 ? <path d={cloud(580, 66)} /> : null}
      {fog ? <path d="M60 80 H330 M110 108 H370 M500 92 H780 M540 122 H840" /> : null}
      {rain || snow
        ? SPOTS.map(([x, y], i) => (
            <path
              key={x}
              className={snow ? "sketch-snow" : "sketch-rain"}
              style={{ animationDelay: `${-(i % 5) * (snow ? 0.6 : 0.22)}s` }}
              d={snow ? `M${x - 7} ${y} H${x + 7} M${x} ${y - 7} V${y + 7}` : `M${x} ${y} l-6 18`}
            />
          ))
        : null}
      {clear && !isDay
        ? SPOTS.filter((_, i) => i % 2 === 0).map(([x, y]) => <path key={x} d={`M${x} ${y - 20} h1`} />)
        : null}
    </g>
  );
}

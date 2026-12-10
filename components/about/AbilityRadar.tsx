import { useId } from "react";
import styles from "./AbilityRadar.module.css";

type Ability = { name: string; strength: number };
type Point = { x: number; y: number };

function sketchPath(points: Point[], bend: number) {
  return points.reduce((path, from, index) => {
    const to = points[(index + 1) % points.length];
    const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
    const wobble = bend * (index % 2 ? 1 : -1);
    const x = (from.x + to.x) / 2 - (to.y - from.y) / length * wobble;
    const y = (from.y + to.y) / 2 + (to.x - from.x) / length * wobble;
    return `${path} Q ${x.toFixed(2)},${y.toFixed(2)} ${to.x},${to.y}`;
  }, `M ${points[0].x},${points[0].y}`) + " Z";
}

function wrapLabel(name: string) {
  const lines: string[] = [];
  for (const word of name.split(" ")) {
    const last = lines.length - 1;
    if (last >= 0 && lines[last].length + word.length + 1 <= 12) lines[last] += ` ${word}`;
    else lines.push(word);
  }
  return lines;
}

export default function AbilityRadar({ abilities }: { abilities: readonly Ability[] }) {
  const id = useId();
  const center = { x: 280, y: 210 };
  const radius = 122;
  const accents = ["green", "blue", "purple", "aqua", "yellow", "orange"];
  const point = (index: number, distance: number): Point => {
    const angle = -Math.PI / 2 + index * Math.PI * 2 / abilities.length;
    return { x: +(center.x + Math.cos(angle) * distance).toFixed(2), y: +(center.y + Math.sin(angle) * distance).toFixed(2) };
  };
  const values = abilities.map((ability, index) => point(index, radius * Math.max(0, Math.min(1, ability.strength))));

  return (
    <figure className={styles.radar} data-upside="radar" lang="en">
      <svg className={styles.plot} viewBox="0 0 560 420" role="img" aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`}>
        <title id={`${id}-title`}>Skills radar</title>
        <desc id={`${id}-description`}>A personal map of the areas I work with and explore: {abilities.map((ability) => ability.name).join(", ")}. Learning by building.</desc>
        <g data-upside-sweep="" opacity="0" aria-hidden="true"><path d="M280 210 280 88A122 122 0 0 1 386 149Z" fill="#a8cdd4" /></g>
        {[0.34, 0.68, 1].map((level) => <path key={level} className={styles.grid} d={sketchPath(abilities.map((_, index) => point(index, radius * level)), 1.8)} vectorEffect="non-scaling-stroke" />)}
        <path className={styles.area} data-upside-area="" d={sketchPath(values, 1.3)} vectorEffect="non-scaling-stroke" />
        <path className={styles.trace} data-upside-trace="" d={sketchPath(values, -0.8)} vectorEffect="non-scaling-stroke" />
        {abilities.map((ability, index) => {
          const end = point(index, radius);
          const label = point(index, 174);
          const lines = wrapLabel(ability.name);
          const value = values[index];
          return (
            <g key={ability.name} className={styles.axisGroup} data-color={accents[index % accents.length]}>
              <path className={styles.axis} d={`M ${center.x},${center.y} Q ${(center.x + end.x) / 2 + 1},${(center.y + end.y) / 2 - 1} ${end.x},${end.y}`} vectorEffect="non-scaling-stroke" />
              <circle className={styles.point} data-upside-point="" cx={value.x} cy={value.y} r="4"><title>{ability.name}</title></circle>
              <text className={styles.label} x={label.x} y={label.y} textAnchor={Math.abs(label.x - center.x) < 1 ? "middle" : label.x > center.x ? "start" : "end"} dominantBaseline="middle">{lines.map((line, lineIndex) => <tspan key={line} x={label.x} dy={lineIndex === 0 ? -(lines.length - 1) * 13 : 26}>{line}</tspan>)}</text>
            </g>
          );
        })}
      </svg>
      <figcaption className={styles.caption}>still learning, still building.</figcaption>
    </figure>
  );
}

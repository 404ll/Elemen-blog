import type { SVGProps } from "react";

export type DoodleName = "whoami" | "blog" | "projects" | "snippets" | "mystar" | "playground" | "web" | "chain" | "sun" | "moon";

const drawings: Record<DoodleName, React.ReactNode> = {
  whoami: <><path d="M12 13C13 2 35 2 36 14c1 8-12 10-12 18" /><path d="M23 40c-2-1-3 2-1 3s4-2 1-3Z" /></>,
  blog: <><path d="M32 6 9 7C6 7 6 9 6 12L5 39c0 3 1 4 4 4l28-1c3 0 4-2 4-4l-1-17" /><path d="m22 30 4-10L39 5l5 5-14 16-8 4Zm4-10 5 5M36 9l5 5" /><path d="m21 31 3-1" /></>,
  projects: <><path d="m10 41 15-1 2 5-19 1 2-5Zm4-1L8 25l7-2 7 17M16 19l9-7m-10 1 8-5m8 2 8-1m-7 5 7-1m0-4 5-4m-5 8 5 3" /><path d="M15 19a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm17-8a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z" /><path d="m8 18 2 2m16-10 2 2" /></>,
  snippets: <><path d="m17 12-11 11 11 10M31 12l11 10-11 11M27 6 21 41" /><path d="m6 23 10 9M32 13l10 9" opacity=".35" /></>,
  mystar: <><path d="m24 5 6 12 13 2-9 10 2 14-12-7-12 6 2-14L4 19l14-2 6-12Z" /><path d="m6 5 3 4m31-5-2 5" /></>,
  playground: <><path d="M10 28c5-3 25-4 29-1l4 10c1 4-2 6-6 7L9 45c-4 0-6-2-5-5l6-12Z" /><path d="m5 37 37-1M22 32l-3-15m-3 15h13M25 10c1 8-12 10-13 2-1-9 12-10 13-2Z" /><path d="m32 29 2-1m2 4 2-1M5 8l3 2m31 4 2-3" /></>,
  web: <><path d="m7 8 34-1 1 28-36 1L7 8Zm0 8 34-1M17 43l15-1M20 36l-1 6m10-7 1 7" /><path d="m16 22-5 5 5 4m16-10 5 5-5 5m-7-12-3 14M11 11h1m4 0h1" /></>,
  chain: <><path d="m20 15 7-7c5-5 15-2 15 5 0 3-1 5-3 7l-8 8c-5 4-12 0-11-5M28 33l-7 7c-5 5-15 2-15-5 0-3 1-5 3-7l8-8c5-4 12 0 11 5" /><path d="m17 31 14-14M6 7l3 3m29 29 3 3" /></>,
  sun: <><path d="M34 22c2 7-3 13-10 13-8 1-13-5-12-12 1-7 7-12 14-10 4 1 7 4 8 9Z" /><path d="m24 3-1 5M9 8l4 5M3 23l5 1M8 39l5-4m10 5 1 5m12-10 4 4m0-16 5-1M35 12l4-5" /><path d="M19 17c-3 2-4 4-3 7" opacity=".3" /></>,
  moon: <><path d="M29 5C17 3 7 13 8 25c0 12 11 20 22 17 7-2 11-7 12-13-9 4-19-1-21-10-1-6 2-11 8-14Z" /><path d="m37 7 1 4 4 1-4 1-1 4-1-4-4-1 4-1 1-4Z" /><path d="M13 24c0 7 4 12 10 13" opacity=".3" /></>,
};

export default function DoodleIcon({ name, ...props }: SVGProps<SVGSVGElement> & { name: DoodleName }) {
  return <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><g data-upside-icon="">{drawings[name]}</g></svg>;
}

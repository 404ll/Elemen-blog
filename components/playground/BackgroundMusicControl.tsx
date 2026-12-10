"use client";

import { usePathname } from "next/navigation";
import { useMusic } from "@/provider/MusicProvider";
import { TURNTABLE_RECORD } from "@/config/turntable";
import styles from "./BackgroundMusicControl.module.css";

export default function BackgroundMusicControl() {
  const pathname = usePathname();
  const { status, preparePlayback, togglePlayback } = useMusic();
  if (pathname.startsWith("/playground") || pathname.startsWith("/admin")) return null;
  const playing = status === "playing";
  const loading = status === "loading";
  const label = loading ? "loading…" : playing ? "pause" : status === "error" ? "retry" : "play";
  const action = loading ? "Cancel loading" : playing ? "Pause" : status === "error" ? "Retry" : "Play";

  return (
    <button type="button" className={styles.control} data-upside="music-control" data-status={status} aria-label={`${action} ${TURNTABLE_RECORD.title}`} aria-pressed={playing} aria-busy={loading} title={`${action} · ${TURNTABLE_RECORD.title} · ${TURNTABLE_RECORD.artist}`}
      onClick={() => void togglePlayback()} onPointerEnter={preparePlayback} onFocus={preparePlayback} onPointerDown={preparePlayback}>
      <span className={styles.monster} aria-hidden="true" />
      <svg className={styles.note} viewBox="0 0 6 7" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true"><path d="M2 0h2v1H2zM2 1h1v4H2zM4 1h1v1H4zM0 4h3v2H0z" /></svg>
      <span className="sr-only" lang="en">{label}</span>
    </button>
  );
}

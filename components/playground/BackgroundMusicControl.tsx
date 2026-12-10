"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useMusic } from "@/provider/MusicProvider";
import { TURNTABLE_RECORD } from "@/config/turntable";
import styles from "./BackgroundMusicControl.module.css";

export default function BackgroundMusicControl() {
  const pathname = usePathname();
  const { status } = useMusic();
  if (status === "idle" || pathname.startsWith("/playground") || pathname.startsWith("/admin")) return null;

  return (
    <Link href="/playground#pixel-turntable" className={styles.control} data-upside="control" aria-label="进入 Playground 唱机" title={`打开唱机 · ${TURNTABLE_RECORD.title}`}>
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 11V4l7-2v8M6 6l7-2" /><ellipse cx="4.5" cy="12" rx="1.5" ry="1.5" /><ellipse cx="11.5" cy="11" rx="1.5" ry="1.5" /></svg>
      <span lang="en">music</span>
    </Link>
  );
}

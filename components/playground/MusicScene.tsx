"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useMusic } from "@/provider/MusicProvider";
import { createMusicSceneRenderer } from "./music-scene-renderer";
import styles from "./MusicScene.module.css";

export default function MusicScene({ children }: { children: ReactNode }) {
  const { status, getPlaybackTime } = useMusic();
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const active = (status === "playing" || status === "loading") && !isAdmin;
  const sceneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<ReturnType<typeof createMusicSceneRenderer> | null>(null);

  useEffect(() => {
    if (!canvasRef.current || !sceneRef.current) return;
    const renderer = createMusicSceneRenderer(canvasRef.current, getPlaybackTime, sceneRef.current);
    rendererRef.current = renderer;
    return () => {
      renderer.dispose();
      rendererRef.current = null;
    };
  }, [getPlaybackTime]);

  useEffect(() => {
    if (active) rendererRef.current?.start();
    else rendererRef.current?.stop(isAdmin);
  }, [active, isAdmin]);

  return (
    <div ref={sceneRef} className={styles.scene} data-music-scene={active ? "playing" : "idle"}>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      {children}
    </div>
  );
}

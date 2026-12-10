"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { useTheme } from "next-themes";
import { TURNTABLE_RECORD } from "@/config/turntable";
import { useMusic, type PlaybackStatus } from "@/provider/MusicProvider";
import { createTurntableRenderer } from "./pixel-turntable-renderer";
import styles from "./PixelTurntable.module.css";

const STATUS_LABELS: Record<PlaybackStatus, string> = {
  idle: "点击唱片播放音乐",
  loading: "音乐加载中",
  playing: "正在播放音乐",
  paused: "音乐已暂停",
  ended: "音乐播放结束",
  error: "音乐暂时无法播放",
};

export default function PixelTurntable() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<ReturnType<typeof createTurntableRenderer> | null>(null);
  const { status, volume, togglePlayback, toggleMute, changeVolume, getPlaybackTime } = useMusic();
  const { resolvedTheme } = useTheme();
  const playing = status === "playing";
  const loading = status === "loading";
  const createRenderer = useEffectEvent((canvas: HTMLCanvasElement) => createTurntableRenderer(canvas, { playing, loading, volume, playbackTime: getPlaybackTime() }));

  useEffect(() => {
    if (!canvasRef.current) return;
    const renderer = createRenderer(canvasRef.current);
    rendererRef.current = renderer;
    return () => {
      renderer.dispose();
      rendererRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (canvasRef.current) rendererRef.current?.update({ accent: getComputedStyle(canvasRef.current).getPropertyValue("--site-hover").trim() });
  }, [resolvedTheme]);

  useEffect(() => {
    rendererRef.current?.update({ playing, loading, volume });
  }, [playing, loading, volume]);

  const playLabel = playing || loading ? "暂停音乐" : "播放音乐";
  const percent = Math.round(volume * 100);

  return (
    <div className={styles.player} aria-label="像素黑胶唱机">
      <div className={styles.stage}>
        <button type="button" className={styles.artwork} aria-label={playLabel} aria-pressed={playing} aria-busy={loading} onClick={() => void togglePlayback()}
          onPointerEnter={() => rendererRef.current?.update({ hover: true })} onPointerLeave={() => rendererRef.current?.update({ hover: false })}
          onFocus={() => rendererRef.current?.update({ hover: true })} onBlur={() => rendererRef.current?.update({ hover: false })}>
          <canvas ref={canvasRef} width={192} height={144} aria-hidden="true" />
        </button>
        <input type="range" className={styles.volume} min={0} max={100} step={1} value={percent} aria-label="唱机音量" aria-valuetext={`${percent}%`} aria-orientation="vertical" title={`音量：${percent}%`}
          onChange={(event) => changeVolume(Number(event.target.value) / 100)}
          onPointerEnter={() => rendererRef.current?.update({ volumeActive: true })} onPointerLeave={() => rendererRef.current?.update({ volumeActive: false })}
          onFocus={() => rendererRef.current?.update({ volumeActive: true })} onBlur={() => rendererRef.current?.update({ volumeActive: false })} />
      </div>
      <div className={styles.caption}>
        <button type="button" className={styles.track} onClick={() => void togglePlayback()} aria-label={`${playLabel} · ${TURNTABLE_RECORD.title}`} aria-busy={loading} title={`${TURNTABLE_RECORD.title} · ${TURNTABLE_RECORD.artist}`} lang="en">
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">{playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="m5 2 9 6-9 6z" />}</svg>
          <span>{TURNTABLE_RECORD.title}<span className={styles.artist}> · {TURNTABLE_RECORD.artist}</span></span>
        </button>
        <button type="button" className={styles.mute} aria-label={volume === 0 ? "取消静音" : "静音"} aria-pressed={volume === 0} onClick={toggleMute}>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2V6Z" stroke="currentColor" />{volume === 0 ? <path d="m12 6 3 4m0-4-3 4" stroke="currentColor" /> : <path d="M11 5c2 1 2 5 0 6m2-8c3 2 3 8 0 10" stroke="currentColor" />}</svg>
        </button>
      </div>
      <span className="sr-only" role="status">{STATUS_LABELS[status]}</span>
      {status === "error" && <p className={styles.message} role="alert">暂时播放不了，再试一次吧。</p>}

    </div>
  );
}

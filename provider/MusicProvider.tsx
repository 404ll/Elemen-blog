"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { TURNTABLE_RECORD } from "@/config/turntable";
import OnlineMusic, { type OnlineMusicHandle } from "./OnlineMusic";
import { readMusicPosition, writeMusicPosition } from "@/lib/music-session";

export type PlaybackStatus = "idle" | "loading" | "playing" | "paused" | "ended" | "error";
const DEFAULT_VOLUME = 0.25;
const VOLUME_KEY = "pixel-turntable-volume-v1";
const VOLUME_EVENT = "pixel-turntable-volume-change";
const TRACK_KEY = TURNTABLE_RECORD.src || TURNTABLE_RECORD.soundCloudUrl;
let volumeSnapshot = DEFAULT_VOLUME;
let volumeLoaded = false;
function getVolumeSnapshot() {
  if (!volumeLoaded) {
    try {
      const stored = localStorage.getItem(VOLUME_KEY);
      if (stored !== null && Number.isFinite(Number(stored))) volumeSnapshot = Math.max(0, Math.min(1, Number(stored)));
    } catch { /* Keep the default when storage is unavailable. */ }
    volumeLoaded = true;
  }
  return volumeSnapshot;
}
const getServerVolumeSnapshot = () => DEFAULT_VOLUME;
function subscribeVolume(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === VOLUME_KEY || event.key === null) { volumeLoaded = false; onChange(); }
  };
  window.addEventListener(VOLUME_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(VOLUME_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}
function changeVolume(next: number) {
  volumeSnapshot = Math.max(0, Math.min(1, next));
  volumeLoaded = true;
  try { localStorage.setItem(VOLUME_KEY, String(volumeSnapshot)); } catch { /* Volume still works without storage. */ }
  window.dispatchEvent(new Event(VOLUME_EVENT));
}

type MusicContextValue = {
  status: PlaybackStatus;
  volume: number;
  changeVolume: (volume: number) => void;
  toggleMute: () => void;
  preparePlayback: () => void;
  togglePlayback: () => Promise<void>;
  getPlaybackTime: () => number;
};
const MusicContext = createContext<MusicContextValue | null>(null);

export function useMusic() {
  const music = useContext(MusicContext);
  if (!music) throw new Error("useMusic must be used inside MusicProvider");
  return music;
}

export function MusicProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const onlineRef = useRef<OnlineMusicHandle>(null);
  const online = !TURNTABLE_RECORD.src;
  const contextRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const volumeRef = useRef(DEFAULT_VOLUME);
  const lastVolumeRef = useRef(DEFAULT_VOLUME);
  const requestRef = useRef({ id: 0 });
  const statusRef = useRef<PlaybackStatus>("idle");
  const positionRef = useRef<number | null>(null);
  const lastPositionWriteRef = useRef(-Infinity);
  const nativeRestoredRef = useRef(false);
  const [status, setStatus] = useState<PlaybackStatus>("idle");
  const volume = useSyncExternalStore(subscribeVolume, getVolumeSnapshot, getServerVolumeSnapshot);
  const pathname = usePathname();

  const updateStatus = useCallback((next: PlaybackStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const getInitialPosition = useCallback(() => {
    if (positionRef.current === null) positionRef.current = readMusicPosition(TRACK_KEY);
    return positionRef.current;
  }, []);

  const recordPosition = useCallback((seconds: number, force = false) => {
    if (!Number.isFinite(seconds) || seconds < 0) return;
    positionRef.current = seconds;
    const now = performance.now();
    if (force || now - lastPositionWriteRef.current >= 1000) {
      writeMusicPosition(TRACK_KEY, seconds);
      lastPositionWriteRef.current = now;
    }
  }, []);

  useEffect(() => {
    const flush = () => {
      if (nativeRestoredRef.current && audioRef.current) recordPosition(audioRef.current.currentTime, true);
      else if (positionRef.current !== null) recordPosition(positionRef.current, true);
    };
    const onVisibilityChange = () => { if (document.hidden) flush(); };
    addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      flush();
      removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [recordPosition]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = TURNTABLE_RECORD.src;
    const request = requestRef.current;
    return () => {
      ++request.id;
      nativeRestoredRef.current = false;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      if (contextRef.current) void contextRef.current.close().catch(() => {});
      contextRef.current = null;
      gainRef.current = null;
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    volumeRef.current = volume;
    if (volume > 0) lastVolumeRef.current = volume;
    if (gainRef.current && contextRef.current) gainRef.current.gain.setTargetAtTime(volume, contextRef.current.currentTime, 0.015);
    else if (audio) audio.volume = volume;
    if (audio) audio.muted = volume === 0;
  }, [volume]);

  useEffect(() => {
    // Keep the public site's music from continuing without controls in the CMS.
    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      ++requestRef.current.id;
      audioRef.current?.pause();
      onlineRef.current?.pause();
    }
  }, [pathname]);

  const preparePlayback = useCallback(() => {
    if (online) { void onlineRef.current?.prepare().catch(() => {}); return; }
    const audio = audioRef.current;
    if (audio && audio.preload !== "auto") { audio.preload = "auto"; audio.load(); }
  }, [online]);

  useEffect(() => {
    // Prepare on the home page, and on intent before navigating to the deck.
    const onIntent = (event: Event) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link) return;
      const url = new URL(link.href);
      if (url.origin === location.origin && (url.pathname === "/playground" || url.pathname.startsWith("/playground/"))) preparePlayback();
    };
    if (pathname === "/" || (pathname.startsWith("/playground") && !online)) preparePlayback();
    document.addEventListener("pointerover", onIntent, { passive: true });
    document.addEventListener("focusin", onIntent);
    document.addEventListener("pointerdown", onIntent, { passive: true });
    return () => {
      document.removeEventListener("pointerover", onIntent);
      document.removeEventListener("focusin", onIntent);
      document.removeEventListener("pointerdown", onIntent);
    };
  }, [online, pathname, preparePlayback]);

  const prepareAudio = useCallback((audio: HTMLAudioElement) => {
    // External direct links can play natively without requiring Web Audio CORS.
    if (new URL(TURNTABLE_RECORD.src, location.href).origin !== location.origin) return Promise.resolve();
    const Context = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!contextRef.current && Context) {
      const context = new Context();
      try {
        const gain = context.createGain();
        const source = context.createMediaElementSource(audio);
        gain.gain.value = volumeRef.current;
        source.connect(gain);
        gain.connect(context.destination);
        contextRef.current = context;
        gainRef.current = gain;
        audio.volume = 1;
      } catch { void context.close().catch(() => {}); }
    }
    return contextRef.current?.state === "suspended" ? contextRef.current.resume() : Promise.resolve();
  }, []);

  const togglePlayback = useCallback(async () => {
    if (!TURNTABLE_RECORD.src) {
      const player = onlineRef.current;
      if (!player) return;
      const request = ++requestRef.current.id;
      if (statusRef.current === "playing" || statusRef.current === "loading") {
        player.pause();
        updateStatus("paused");
        return;
      }
      updateStatus("loading");
      try { await player.play(); }
      catch { if (request === requestRef.current.id) updateStatus("error"); }
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    const request = ++requestRef.current.id;
    if (!audio.paused || statusRef.current === "loading") {
      audio.pause();
      updateStatus("paused");
      return;
    }
    updateStatus("loading");
    if (audio.ended) audio.currentTime = 0;
    try {
      // Start inside the user gesture. The same media element survives navigation.
      const resumed = prepareAudio(audio);
      const started = audio.play();
      await Promise.all([resumed, started]);
    } catch (error) {
      if (request !== requestRef.current.id || (error instanceof Error && error.name === "AbortError")) return;
      audio.pause();
      updateStatus("error");
    }
  }, [prepareAudio, updateStatus]);

  const toggleMute = useCallback(() => changeVolume(volumeRef.current === 0 ? lastVolumeRef.current : 0), []);
  const getPlaybackTime = useCallback(() => TURNTABLE_RECORD.src ? audioRef.current?.currentTime ?? 0 : onlineRef.current?.getTime() ?? 0, []);
  const value = useMemo(() => ({ status, volume, changeVolume, toggleMute, preparePlayback, togglePlayback, getPlaybackTime }), [status, volume, toggleMute, preparePlayback, togglePlayback, getPlaybackTime]);

  return (
    <MusicContext.Provider value={value}>
      {children}
      {online ? <OnlineMusic ref={onlineRef} enabled={pathname.startsWith("/playground")} volume={volume} onStatusChange={updateStatus} getInitialPosition={getInitialPosition} onProgress={recordPosition} /> : <audio ref={audioRef} src={TURNTABLE_RECORD.src} preload="none" loop
        onLoadedMetadata={(event) => {
          const audio = event.currentTarget;
          const saved = getInitialPosition();
          const position = Number.isFinite(audio.duration) && saved >= audio.duration - 1 ? 0 : saved;
          try { audio.currentTime = position; } catch { /* Non-seekable streams start at their current position. */ }
          nativeRestoredRef.current = true;
          recordPosition(audio.currentTime, true);
        }}
        onTimeUpdate={(event) => { if (nativeRestoredRef.current) recordPosition(event.currentTarget.currentTime); }}
        onSeeked={(event) => { if (nativeRestoredRef.current) recordPosition(event.currentTarget.currentTime, true); }}
        onPlaying={() => updateStatus("playing")}
        onPause={(event) => {
          if (nativeRestoredRef.current) recordPosition(event.currentTarget.currentTime, true);
          if (statusRef.current !== "error") updateStatus("paused");
        }}
        onWaiting={() => { if (audioRef.current && !audioRef.current.paused) updateStatus("loading"); }}
        onEnded={() => { recordPosition(0, true); updateStatus("ended"); }}
        onError={() => { ++requestRef.current.id; updateStatus("error"); }} />}
    </MusicContext.Provider>
  );
}

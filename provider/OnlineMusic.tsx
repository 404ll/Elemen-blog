"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { TURNTABLE_RECORD } from "@/config/turntable";
import type { PlaybackStatus } from "./MusicProvider";

type Progress = { currentPosition?: number };
type Widget = {
  bind: (event: string, callback: (event: Progress) => void) => void;
  unbind: (event: string) => void;
  play: () => void;
  pause: () => void;
  seekTo: (position: number) => void;
  getDuration: (callback: (duration: number) => void) => void;
  setVolume: (volume: number) => void;
};
type WidgetFactory = ((iframe: HTMLIFrameElement) => Widget) & { Events: Record<string, string> };
type SoundCloudWindow = Window & { SC?: { Widget: WidgetFactory } };
let apiPromise: Promise<WidgetFactory> | null = null;

function loadWidgetAPI() {
  const existing = (window as SoundCloudWindow).SC?.Widget;
  if (existing) return Promise.resolve(existing);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise<WidgetFactory>((resolve, reject) => {
    const script = document.createElement("script");
    const fail = (message: string) => {
      clearTimeout(timeout);
      script.onload = script.onerror = null;
      apiPromise = null;
      script.remove();
      reject(new Error(message));
    };
    const timeout = setTimeout(() => fail("SoundCloud API timed out"), 8000);
    script.src = "https://w.soundcloud.com/player/api.js";
    script.async = true;
    script.onload = () => {
      const factory = (window as SoundCloudWindow).SC?.Widget;
      if (factory) { clearTimeout(timeout); resolve(factory); }
      else fail("SoundCloud API unavailable");
    };
    script.onerror = () => fail("SoundCloud API failed to load");
    document.head.appendChild(script);
  });
  return apiPromise;
}

export type OnlineMusicHandle = {
  prepare: () => Promise<unknown>;
  play: () => Promise<void>;
  pause: () => void;
  getTime: () => number;
};

export default function OnlineMusic({ ref, enabled, volume, onStatusChange, getInitialPosition, onProgress }: {
  ref: Ref<OnlineMusicHandle>;
  enabled: boolean;
  volume: number;
  onStatusChange: (status: PlaybackStatus) => void;
  getInitialPosition: () => number;
  onProgress: (seconds: number, force?: boolean) => void;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const widgetRef = useRef<Widget | null>(null);
  const readyRef = useRef<Promise<Widget> | null>(null);
  const eventsRef = useRef<string[]>([]);
  const volumeRef = useRef(volume);
  const positionRef = useRef(0);
  const restoredRef = useRef(false);
  const restoreTargetRef = useRef<number | null>(null);
  const requestRef = useRef(0);
  const lifetimeRef = useRef(0);
  const wantsPlaybackRef = useRef(false);
  const startingRef = useRef(false);
  const errorRef = useRef(false);
  const playTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelReadyRef = useRef<(() => void) | null>(null);

  const clearPlayTimeout = useCallback(() => {
    if (playTimeoutRef.current !== null) clearTimeout(playTimeoutRef.current);
    playTimeoutRef.current = null;
  }, []);

  const prepare = useCallback(() => {
    if (readyRef.current) return readyRef.current;
    const lifetime = lifetimeRef.current;
    const task = (async () => {
      if (!iframeRef.current) throw new Error("Player disposed");
      const iframe = iframeRef.current;
      restoredRef.current = false;
      for (const event of eventsRef.current) widgetRef.current?.unbind(event);
      const params = new URLSearchParams({ url: TURNTABLE_RECORD.soundCloudUrl, auto_play: "false", color: "#ff9838", show_artwork: "false", show_playcount: "false", show_user: "true", show_comments: "false", hide_related: "true", buying: "false", sharing: "false", download: "false" });
      // Fetch the player and its small control API in parallel.
      iframe.src = `https://w.soundcloud.com/player/?${params}`;
      const factory = await loadWidgetAPI();
      if (lifetime !== lifetimeRef.current || iframe !== iframeRef.current) throw new Error("Player disposed");
      const widget = factory(iframe);
      widgetRef.current = widget;
      const events = factory.Events;
      eventsRef.current = [events.READY, events.PLAY, events.PAUSE, events.PLAY_PROGRESS, events.SEEK, events.FINISH, events.ERROR];
      widget.bind(events.PLAY, () => {
        if (!wantsPlaybackRef.current) { widget.pause(); return; }
        startingRef.current = false;
        errorRef.current = false;
        clearPlayTimeout();
        if (restoreTargetRef.current !== null) widget.seekTo(restoreTargetRef.current * 1000);
        onStatusChange("playing");
      });
      widget.bind(events.PAUSE, (event) => {
        // A freshly prepared widget can report its initial paused state after a tap.
        // Only an explicit pause should cancel a play request still being started.
        if (startingRef.current && wantsPlaybackRef.current) return;
        wantsPlaybackRef.current = false;
        clearPlayTimeout();
        if (restoredRef.current) {
          if (restoreTargetRef.current === null && typeof event?.currentPosition === "number") positionRef.current = event.currentPosition / 1000;
          onProgress(positionRef.current, true);
        }
        if (!errorRef.current) onStatusChange("paused");
      });
      const progress = (event: Progress) => {
        if (!restoredRef.current || typeof event?.currentPosition !== "number") return;
        const seconds = event.currentPosition / 1000;
        // Ignore the fresh widget's zero until it acknowledges the restored seek.
        if (restoreTargetRef.current !== null && Math.abs(seconds - restoreTargetRef.current) > 1) return;
        restoreTargetRef.current = null;
        positionRef.current = seconds;
        onProgress(seconds);
      };
      widget.bind(events.PLAY_PROGRESS, progress);
      widget.bind(events.SEEK, progress);
      widget.bind(events.FINISH, () => {
        restoreTargetRef.current = null;
        positionRef.current = 0;
        onProgress(0, true);
        if (wantsPlaybackRef.current) { widget.seekTo(0); widget.play(); }
        else onStatusChange("ended");
      });
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error("SoundCloud player timed out")), 12000);
        cancelReadyRef.current = () => { clearTimeout(timeout); reject(new Error("Player disposed")); };
        widget.bind(events.READY, () => {
          clearTimeout(timeout);
          cancelReadyRef.current = null;
          if (lifetime !== lifetimeRef.current || widget !== widgetRef.current) { reject(new Error("Player disposed")); return; }
          widget.setVolume(Math.round(volumeRef.current * 100));
          const saved = getInitialPosition();
          positionRef.current = saved;
          restoreTargetRef.current = saved > 0 ? saved : null;
          restoredRef.current = true;
          // Duration validation must not hold up the user's play request.
          resolve();
          if (saved > 0) widget.getDuration((duration) => {
            if (lifetime !== lifetimeRef.current || widget !== widgetRef.current) return;
            if (duration > 0 && saved >= duration / 1000 - 1) {
              positionRef.current = 0;
              restoreTargetRef.current = null;
              onProgress(0, true);
              if (wantsPlaybackRef.current) widget.seekTo(0);
            }
          });
        });
        widget.bind(events.ERROR, () => {
          clearTimeout(timeout);
          cancelReadyRef.current = null;
          clearPlayTimeout();
          const requested = wantsPlaybackRef.current;
          wantsPlaybackRef.current = false;
          startingRef.current = false;
          errorRef.current = true;
          readyRef.current = null;
          for (const event of eventsRef.current) widget.unbind(event);
          widget.pause();
          widgetRef.current = null;
          iframe.removeAttribute("src");
          if (requested) onStatusChange("error");
          reject(new Error("SoundCloud track unavailable"));
        });
      });
      if (lifetime !== lifetimeRef.current) throw new Error("Player disposed");
      return widget;
    })();
    readyRef.current = task;
    void task.catch(() => {
      if (readyRef.current !== task) return;
      readyRef.current = null;
      startingRef.current = false;
      wantsPlaybackRef.current = false;
      cancelReadyRef.current?.();
      cancelReadyRef.current = null;
      for (const event of eventsRef.current) widgetRef.current?.unbind(event);
      widgetRef.current?.pause();
      widgetRef.current = null;
      iframeRef.current?.removeAttribute("src");
    });
    return task;
  }, [clearPlayTimeout, onStatusChange, getInitialPosition, onProgress]);

  useImperativeHandle(ref, () => ({
    prepare,
    async play() {
      const request = ++requestRef.current;
      errorRef.current = false;
      wantsPlaybackRef.current = true;
      startingRef.current = true;
      // Keep the ready player's play command in the user's click call stack.
      const widget = restoredRef.current && widgetRef.current ? widgetRef.current : await prepare();
      if (request !== requestRef.current) return;
      widget.setVolume(Math.round(volumeRef.current * 100));
      // The mounted widget keeps its position. Only a fresh session needs a seek,
      // issued once on PLAY rather than restarting the buffer on every resume.
      clearPlayTimeout();
      playTimeoutRef.current = setTimeout(() => {
        wantsPlaybackRef.current = false;
        startingRef.current = false;
        errorRef.current = true;
        widget.pause();
        onStatusChange("error");
      }, 12000);
      widget.play();
    },
    pause() {
      ++requestRef.current;
      wantsPlaybackRef.current = false;
      startingRef.current = false;
      clearPlayTimeout();
      if (restoredRef.current) onProgress(positionRef.current, true);
      widgetRef.current?.pause();
    },
    getTime: () => positionRef.current,
  }), [prepare, clearPlayTimeout, onStatusChange, onProgress]);

  useEffect(() => {
    volumeRef.current = volume;
    widgetRef.current?.setVolume(Math.round(volume * 100));
  }, [volume]);

  useEffect(() => {
    if (enabled) void prepare().catch(() => {});
  }, [enabled, prepare]);

  useEffect(() => () => {
    ++lifetimeRef.current;
    ++requestRef.current;
    wantsPlaybackRef.current = false;
    startingRef.current = false;
    clearPlayTimeout();
    cancelReadyRef.current?.();
    cancelReadyRef.current = null;
    for (const event of eventsRef.current) widgetRef.current?.unbind(event);
    widgetRef.current?.pause();
    widgetRef.current = null;
    readyRef.current = null;
  }, [clearPlayTimeout]);

  return (
    <iframe ref={iframeRef} title="Meg Myers — Running Up That Hill" allow="autoplay" hidden aria-hidden="true" tabIndex={-1} />
  );
}

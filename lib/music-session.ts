const PROGRESS_KEY = "pixel-turntable-progress-v1";
type SessionStore = Pick<Storage, "getItem" | "setItem">;

export function readMusicPosition(track: string, storage?: SessionStore): number {
  try {
    const store = storage ?? (typeof window === "undefined" ? null : window.sessionStorage);
    const raw = store?.getItem(PROGRESS_KEY);
    if (!raw) return 0;
    const saved: unknown = JSON.parse(raw);
    if (typeof saved !== "object" || saved === null) return 0;
    const { track: savedTrack, seconds } = saved as { track?: unknown; seconds?: unknown };
    return savedTrack === track && typeof seconds === "number" && Number.isFinite(seconds) && seconds >= 0 ? seconds : 0;
  } catch { return 0; }
}

export function writeMusicPosition(track: string, seconds: number, storage?: SessionStore): void {
  if (!Number.isFinite(seconds) || seconds < 0) return;
  try {
    const store = storage ?? (typeof window === "undefined" ? null : window.sessionStorage);
    store?.setItem(PROGRESS_KEY, JSON.stringify({ track, seconds }));
  } catch { /* The in-memory player still resumes when session storage is blocked. */ }
}

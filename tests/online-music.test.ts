import test, { type TestContext } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import type { OnlineMusicHandle } from "../provider/OnlineMusic";

const require = createRequire(import.meta.url);
const source = ts.transpileModule(readFileSync(new URL("../provider/OnlineMusic.tsx", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020 },
}).outputText;
const flush = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };
type Progress = { currentPosition?: number };
type Script = { onload: (() => void) | null; onerror: (() => void) | null; remove: () => void };

function createPlayer(t: TestContext, saved = 0) {
  const refs: { current: unknown }[] = [];
  const effects: (() => void | (() => void))[] = [];
  const scripts: Script[] = [];
  const statuses: string[] = [];
  const positions: number[] = [];
  const timers = new Map<number, () => void>();
  let timerId = 0;
  let inGesture = false;
  const iframe = { src: "", removeAttribute() { this.src = ""; } };
  function createWidget() {
    const handlers = new Map<string, (event: Progress) => void>();
    return {
      plays: [] as boolean[], pauses: 0, seeks: [] as number[],
      bind(event: string, callback: (event: Progress) => void) { handlers.set(event, callback); },
      unbind(event: string) { handlers.delete(event); },
      play() { this.plays.push(inGesture); },
      pause() { this.pauses++; },
      seekTo(position: number) { this.seeks.push(position); },
      getDuration() {}, setVolume() {},
      emit(event: string, progress: Progress = {}) { handlers.get(event)?.(progress); },
    };
  }
  const widgets: ReturnType<typeof createWidget>[] = [];
  const factory = Object.assign(() => {
    const widget = createWidget(); widgets.push(widget); return widget;
  }, { Events: Object.fromEntries(["READY", "PLAY", "PAUSE", "PLAY_PROGRESS", "SEEK", "FINISH", "ERROR"].map((event) => [event, event])) });
  const browserWindow: { SC?: { Widget: typeof factory } } = {};
  const ref: { current: OnlineMusicHandle | null } = { current: null };
  type Props = { ref: typeof ref; enabled: boolean; volume: number; onStatusChange: (status: string) => void; getInitialPosition: () => number; onProgress: (seconds: number) => void };
  const sandboxModule = { exports: {} as { default: (props: Props) => unknown } };

  // Exercise the component's imperative API and lifecycle without a network player.
  // In particular, do not flush promises until the simulated click has returned.
  runInNewContext(source, {
    module: sandboxModule, exports: sandboxModule.exports, window: browserWindow, URLSearchParams,
    require(name: string) {
      if (name === "react") return {
        useRef(current: unknown) { const value = { current }; refs.push(value); return value; },
        useCallback: (callback: unknown) => callback,
        useEffect: (effect: () => void | (() => void)) => effects.push(effect),
        useImperativeHandle(target: typeof ref, create: () => OnlineMusicHandle) { target.current = create(); },
      };
      if (name === "@/config/turntable") return { TURNTABLE_RECORD: { soundCloudUrl: "https://soundcloud.com/megmyersofficial/running-up-that-hill-1" } };
      return require(name);
    },
    document: { createElement: () => ({ onload: null, onerror: null, remove() {} }), head: { appendChild(script: Script) { scripts.push(script); } } },
    setTimeout(callback: () => void) { timers.set(++timerId, callback); return timerId; },
    clearTimeout(id: number) { timers.delete(id); },
  });
  sandboxModule.exports.default({ ref, enabled: false, volume: .25, onStatusChange: (status) => statuses.push(status), getInitialPosition: () => saved, onProgress: (seconds) => positions.push(seconds) });
  refs[0].current = iframe;
  const cleanups = effects.map((effect) => effect()).filter((cleanup): cleanup is () => void => typeof cleanup === "function");
  t.after(() => { cleanups.forEach((cleanup) => cleanup()); });
  assert.ok(ref.current);
  const handle = ref.current;

  return {
    handle, widgets, statuses, positions,
    tap() {
      inGesture = true;
      try { return handle.play(); }
      finally { inGesture = false; }
    },
    async apiReady() { browserWindow.SC = { Widget: factory }; scripts.at(-1)?.onload?.(); await flush(); },
    async warm() { const preparing = handle.prepare(); await this.apiReady(); widgets.at(-1)!.emit("READY"); await preparing; },
  };
}

test("a ready player receives play during the first tap, before any promise continuation", async (t) => {
  const player = createPlayer(t);
  await player.warm();
  const playing = player.tap();
  assert.deepEqual(player.widgets[0].plays, [true]);
  await playing;
  player.widgets[0].emit("PLAY");
  assert.equal(player.statuses.at(-1), "playing");
});

test("an initial PAUSE during preparation does not cancel the first tap's queued play", async (t) => {
  const player = createPlayer(t);
  const playing = player.tap();
  await player.apiReady();
  const widget = player.widgets[0];
  widget.emit("PAUSE");
  assert.deepEqual(player.statuses, []);
  widget.emit("READY");
  await playing;
  assert.equal(widget.plays.length, 1);
  widget.emit("PLAY");
  assert.equal(player.statuses.at(-1), "playing");
});

test("an explicit pause still cancels a play request before readiness", async (t) => {
  const player = createPlayer(t);
  const playing = player.tap();
  await player.apiReady();
  player.handle.pause();
  const widget = player.widgets[0];
  widget.emit("PAUSE");
  widget.emit("READY");
  await playing;
  assert.equal(widget.plays.length, 0);
  widget.emit("PLAY");
  assert.ok(widget.pauses > 0);
  assert.ok(!player.statuses.includes("playing"));
});

test("pausing after playback and resuming retains the synchronous gesture path", async (t) => {
  const player = createPlayer(t);
  await player.warm();
  await player.tap();
  const widget = player.widgets[0];
  widget.emit("PLAY");
  widget.emit("PAUSE");
  assert.equal(player.statuses.at(-1), "paused");
  const resumed = player.tap();
  assert.deepEqual(widget.plays, [true, true]);
  await resumed;
});

test("preparation alone never starts playback", async (t) => {
  const player = createPlayer(t);
  await player.warm();
  player.widgets[0].emit("PAUSE");
  assert.equal(player.widgets[0].plays.length, 0);
});

test("a restored seek is issued once without replacing saved progress with zero", async (t) => {
  const player = createPlayer(t, 42);
  await player.warm();
  await player.tap();
  const widget = player.widgets[0];
  widget.emit("PLAY");
  widget.emit("PLAY_PROGRESS", { currentPosition: 0 });
  assert.equal(player.handle.getTime(), 42);
  widget.emit("SEEK", { currentPosition: 42000 });
  player.handle.pause();
  await player.tap();
  widget.emit("PLAY");
  assert.deepEqual(widget.seeks, [42000]);
});

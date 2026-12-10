import test, { type TestContext } from "node:test";
import assert from "node:assert/strict";
import { createTurntableRenderer } from "../components/playground/pixel-turntable-renderer.js";

function createBrowser(t: TestContext) {
  const frames = new Map<number, FrameRequestCallback>();
  let frameId = 0;
  let reducedMotion = false;
  const dispose: (() => void)[] = [];
  const restore: (() => void)[] = [];

  function canvas(recordNeedle = false) {
    const needle: { x: number; y: number }[] = [];
    const context = {
      fillStyle: "",
      fillRect(x: number, y: number, width: number, height: number) {
        // Record the needle head, excluding the volume slider's matching color.
        if (recordNeedle && this.fillStyle === "#d9d6e0" && width === 5 && height === 3 && x < 160) needle.push({ x, y });
      },
      clearRect() {}, drawImage() {}, save() {}, restore() {}, translate() {}, scale() {},
    };
    return { element: { getContext: () => context } as unknown as HTMLCanvasElement, needle };
  }

  const globals = {
    document: { hidden: false, createElement: () => canvas().element, addEventListener() {}, removeEventListener() {} },
    matchMedia: () => ({ matches: reducedMotion, addEventListener() {}, removeEventListener() {} }),
    IntersectionObserver: class { observe() {} disconnect() {} },
    requestAnimationFrame: (callback: FrameRequestCallback) => { frames.set(++frameId, callback); return frameId; },
    cancelAnimationFrame: (id: number) => { frames.delete(id); },
  };
  for (const [key, value] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
    restore.push(() => { if (previous) Object.defineProperty(globalThis, key, previous); else Reflect.deleteProperty(globalThis, key); });
  }
  t.after(() => { dispose.forEach((cleanup) => cleanup()); restore.forEach((cleanup) => cleanup()); });

  return {
    create(initial: Parameters<typeof createTurntableRenderer>[1] = {}, reduce = false) {
      reducedMotion = reduce;
      const { element, needle } = canvas(true);
      const renderer = createTurntableRenderer(element, initial);
      dispose.push(() => renderer.dispose());
      return { renderer, pose: () => needle.at(-1) };
    },
    frame(now: number) {
      const callbacks = [...frames.values()];
      frames.clear();
      callbacks.forEach((callback) => callback(now));
    },
  };
}

test("entering an already playing deck paints the engaged needle on its first frame", (t) => {
  const browser = createBrowser(t);
  const reference = browser.create({}, true);
  const idle = reference.pose();
  reference.renderer.update({ playing: true });
  browser.frame(16);
  const engaged = reference.pose();
  assert.notDeepEqual(engaged, idle);

  const deck = browser.create({ playing: true, volume: .25, playbackTime: 42 });
  assert.deepEqual(deck.pose(), engaged);
  deck.renderer.update({ playing: true, volume: .5 });
  browser.frame(32);
  browser.frame(48);
  assert.deepEqual(deck.pose(), engaged);
});

test("a new play request still animates the needle from its resting pose", (t) => {
  const browser = createBrowser(t);
  const reference = browser.create({}, true);
  reference.renderer.update({ playing: true });
  browser.frame(16);
  const engaged = reference.pose();

  const deck = browser.create({ loading: true });
  const idle = deck.pose();
  deck.renderer.update({ loading: false, playing: true });
  assert.deepEqual(deck.pose(), idle);
  browser.frame(32);
  browser.frame(48);
  assert.notDeepEqual(deck.pose(), idle);
  assert.notDeepEqual(deck.pose(), engaged);
});

test("reduced motion snaps play and pause to their final needle poses", (t) => {
  const browser = createBrowser(t);
  const deck = browser.create({}, true);
  const idle = deck.pose();
  deck.renderer.update({ playing: true });
  browser.frame(16);
  assert.notDeepEqual(deck.pose(), idle);
  deck.renderer.update({ playing: false });
  browser.frame(32);
  assert.deepEqual(deck.pose(), idle);
});

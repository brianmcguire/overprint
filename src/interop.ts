import {
  batch,
  createComponent,
  createSignal,
  type Component,
  type Signal,
} from "solid-js";
import { render } from "solid-js/web";
import type { Surface } from "./solid.js";
export type SurfaceProps = Omit<Parameters<typeof Surface>[0], "children">;
export function surfaceProps(p: SurfaceProps) {
  return {
    "data-theme": p.theme,
    "data-density": p.density,
    "data-finish": p.finish,
    "data-motion": p.motion,
  };
}
export function mount<P extends object>(
  element: HTMLDivElement,
  view: Component<P>,
  initial: P,
) {
  // Track each prop separately so host re-renders keep unchanged memos, focus and zoom intact.
  const signals = new Map<PropertyKey, Signal<unknown>>();
  const cell = (key: PropertyKey, value?: unknown) => {
    let entry = signals.get(key);
    if (!entry) signals.set(key, (entry = createSignal(value)));
    return entry;
  };
  for (const key of Reflect.ownKeys(initial))
    cell(key, Reflect.get(initial, key));
  const props = new Proxy({} as P, {
    get: (_, key) => cell(key)[0](),
  });
  const dispose = render(() => createComponent(view, props), element);
  return {
    update: (next: P) =>
      batch(() => {
        for (const key of new Set([
          ...signals.keys(),
          ...Reflect.ownKeys(next),
        ]))
          cell(key)[1](() => Reflect.get(next, key));
      }),
    dispose,
  };
}

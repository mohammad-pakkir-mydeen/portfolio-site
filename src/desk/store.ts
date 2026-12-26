import { createStore } from "../store";
import { noteEvent } from "../trace/trace";

export type DeskWindow = "terminal" | "inspector" | "commands" | "guide";

const store = createStore<DeskWindow[]>([]); // The last one is in front.

export const openDesk = (name: DeskWindow) => {
  const open = store.get();
  if (!open.includes(name) && name !== "commands") noteEvent(`opened the ${name}`);
  store.set([...open.filter((other) => other !== name), name]);
};
export const closeDesk = (name: DeskWindow) => store.set(store.get().filter((other) => other !== name));
export const useDesk = store.use;

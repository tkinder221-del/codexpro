export interface Page<T, C> { items: T[]; next: C | null }
export interface PaginationState<T, C> { items: T[]; cursor: C | null; seen: string[]; pages: number; complete: boolean }
export async function paginate<T, C>(options: {
  initial: C; fetchPage: (cursor: C) => Promise<Page<T,C>>;
  key: (item:T) => string; cursorKey: (cursor:C) => string;
  maxPages: number; resume?: PaginationState<T,C>;
  checkpoint?: (state: PaginationState<T,C>) => Promise<void>;
  signal?: AbortSignal;
}): Promise<PaginationState<T,C>> {
  if (!Number.isSafeInteger(options.maxPages) || options.maxPages < 1) throw new Error("Invalid page limit");
  let state = options.resume ?? {items: [], cursor: options.initial, seen: [], pages: 0, complete: false};
  if (state.complete) return state;
  const seen = new Set(state.seen);
  const items = new Map(state.items.map(item => [options.key(item), item]));
  for (let i=0; i<options.maxPages && state.cursor !== null; i++) {
    options.signal?.throwIfAborted();
    const cursor = state.cursor;
    const key = options.cursorKey(cursor);
    if (seen.has(key)) throw new Error("Repeated pagination cursor");
    const page = await options.fetchPage(cursor);
    options.signal?.throwIfAborted();
    if (page.next !== null && (options.cursorKey(page.next) === key || seen.has(options.cursorKey(page.next)))) throw new Error("Repeated pagination cursor");
    for (const item of page.items) if (!items.has(options.key(item))) items.set(options.key(item), item);
    seen.add(key);
    state = {items: [...items.values()], cursor: page.next, seen: [...seen], pages: state.pages+1, complete: page.next === null};
    await options.checkpoint?.(state);
  }
  return state;
}

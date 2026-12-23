// Object pool: objects are recycled instead of re-allocated, so a horde of
// 400 enemies does not feed the garbage collector every frame.

/**
 * @template T
 * @param {() => T} create builds a fresh object
 * @param {(item: T) => void} [reset] cleans an object before it is reused
 */
export function createPool(create, reset = () => {}) {
  const free = [];
  /** Live objects. Order is not stable: release swaps with the last one. */
  const active = [];

  return {
    active,

    /** Takes a clean object and marks it live. */
    acquire() {
      const item = free.length > 0 ? free.pop() : create();
      reset(item);
      item.poolIndex = active.length;
      active.push(item);
      return item;
    },

    /** Returns a live object to the pool in O(1). */
    release(item) {
      const index = item.poolIndex;
      if (index < 0 || active[index] !== item) return;
      const last = active.pop();
      if (last !== item) {
        active[index] = last;
        last.poolIndex = index;
      }
      item.poolIndex = -1;
      free.push(item);
    },

    /** Releases every object for which `predicate` returns true. */
    releaseWhere(predicate) {
      for (let i = active.length - 1; i >= 0; i--) {
        if (predicate(active[i])) this.release(active[i]);
      }
    },

    releaseAll() {
      for (let i = active.length - 1; i >= 0; i--) this.release(active[i]);
    },

    get size() {
      return active.length;
    },
  };
}

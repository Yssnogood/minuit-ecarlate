// Uniform spatial hash for an infinite world. Rebuilt every step: insert all
// objects, then ask "who is near this point?" without checking everyone.
// Cells are hashed into a fixed number of buckets; a bucket may hold objects
// from distant cells, which is fine because callers check real distances.

/**
 * @param {number} cellSize world size of one cell (px), ~ twice the usual radius
 * @param {number} [bucketCount=4096] power of two
 */
export function createSpatialGrid(cellSize, bucketCount = 4096) {
  const mask = bucketCount - 1;
  const buckets = Array.from({ length: bucketCount }, () => []);
  const used = []; // indices of non-empty buckets, to clear them quickly
  const inv = 1 / cellSize;
  let queryStamp = 0;

  const bucketOf = (cx, cy) => (Math.imul(cx, 73856093) ^ Math.imul(cy, 19349663)) & mask;

  return {
    cellSize,

    clear() {
      for (const index of used) buckets[index].length = 0;
      used.length = 0;
    },

    /** Inserts an object (anything with x and y). */
    insert(item) {
      const index = bucketOf(Math.floor(item.x * inv), Math.floor(item.y * inv));
      const bucket = buckets[index];
      if (bucket.length === 0) used.push(index);
      bucket.push(item);
    },

    /**
     * Collects objects that may lie within `radius` of (x, y) into `out`.
     * Callers must still check the exact distance.
     * @returns {Array} out
     */
    query(x, y, radius, out) {
      out.length = 0;
      const cx0 = Math.floor((x - radius) * inv);
      const cy0 = Math.floor((y - radius) * inv);
      const cx1 = Math.floor((x + radius) * inv);
      const cy1 = Math.floor((y + radius) * inv);
      // Several cells can hash to the same bucket: a per-query stamp on each
      // object keeps it from being returned twice, in O(1).
      const stamp = ++queryStamp;
      for (let cy = cy0; cy <= cy1; cy++) {
        for (let cx = cx0; cx <= cx1; cx++) {
          const bucket = buckets[bucketOf(cx, cy)];
          for (let i = 0; i < bucket.length; i++) {
            const item = bucket[i];
            if (item.gridStamp === stamp) continue;
            item.gridStamp = stamp;
            out.push(item);
          }
        }
      }
      return out;
    },
  };
}

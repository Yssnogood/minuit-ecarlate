// One record per hero (GAME_DESIGN.md §8): the latest hour reached and, once
// dawn has been reached, the fastest Countess kill. Pure: no DOM, no save.
//
// record = { time, won, bossTime, vorgath }
//   time      longest run, in seconds (the hour reached follows from it)
//   won       dawn reached at least once
//   bossTime  fastest Countess kill, in seconds (only when won)
//   vorgath   Vorgath beaten at least once (version 1.5; older records
//             simply lack it)

/**
 * Compares a finished run with the hero's record.
 * @param {object|undefined} record
 * @param {{won: boolean, time: number, bossTime: number, vorgath?: boolean}} run
 * @returns {{record: object, isNew: boolean}} the record to keep, and whether
 *          this run beat the previous one
 */
export function updateRecord(record, run) {
  const previous = record ?? { time: 0, won: false, bossTime: 0, vorgath: false };
  let isNew = false;
  if (run.won) isNew = !previous.won || run.bossTime < previous.bossTime;
  else if (!previous.won) isNew = run.time > previous.time;

  return {
    isNew,
    record: {
      time: Math.max(previous.time, run.time),
      won: previous.won || run.won,
      bossTime: run.won && isNew ? run.bossTime : previous.bossTime,
      vorgath: !!(previous.vorgath || run.vorgath),
    },
  };
}

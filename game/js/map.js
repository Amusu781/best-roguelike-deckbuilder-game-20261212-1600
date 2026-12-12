// map.js — branching room map per act: 7 rows of choices, then the boss.
// Node kinds: battle, elite, rest, shop, event, treasure, boss.
(function () {
  TL.NODE_ICON = { battle: '\u2694', elite: '\u2620', rest: '\u2668', shop: '\u25C8', event: '?', treasure: '\u2605', boss: '\u2654' };
  TL.NODE_NAME = { battle: 'Battle', elite: 'Elite', rest: 'Rest site', shop: 'Shop', event: 'Event', treasure: 'Treasure', boss: 'Boss' };
  TL.genMap = function (rng, act) {
    const rows = [];
    const kinds = ['battle', 'battle', 'battle', 'event', 'shop', 'rest', 'elite', 'treasure'];
    for (let r = 0; r < 7; r++) {
      const n = 3 + Math.floor(rng() * 2); // 3-4 rooms per row
      const row = [];
      for (let i = 0; i < n; i++) {
        let kind;
        if (r === 0) kind = 'battle';
        else if (r === 3 && i === 0) kind = 'treasure';
        else if (r === 5 && i === n - 1) kind = 'rest';
        else kind = TL.pick(rng, kinds);
        row.push({ kind, row: r, col: i, cols: n, done: false, id: 'a' + act + 'r' + r + 'c' + i });
      }
      rows.push(row);
    }
    rows.push([{ kind: 'boss', row: 7, col: 0, cols: 1, done: false, id: 'a' + act + 'boss' }]);
    return rows;
  };
  // A node is reachable from the current position if it is in the next row
  // and within one column of where you stand (boss row: always reachable).
  TL.reachable = function (run, node) {
    if (node.done) return false;
    const nextRow = run.mapRow + 1;
    if (node.row !== nextRow) return false;
    if (node.kind === 'boss') return true;
    if (run.mapCol < 0) return true;
    const curCols = run.map[run.mapRow] ? run.map[run.mapRow].length : 1;
    const curX = curCols === 1 ? 0.5 : run.mapCol / (curCols - 1);
    const x = node.cols === 1 ? 0.5 : node.col / (node.cols - 1);
    return Math.abs(x - curX) <= 0.45;
  };
})();

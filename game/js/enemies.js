// enemies.js — 14 storm-debt collectors plus 3 act bosses. Each has a
// telegraphed intent pattern that cycles; the tide bends attack intents
// (Flood +2, Ebb -2), so the dial is readable before the hit lands.
(function () {
  const E = (id, name, hp, act, hue, glyph, pattern, elite) =>
    ({ id, name, hp, act, hue, glyph, pattern, elite: !!elite });
  const atk = (amt, hits) => ({ kind: 'atk', amt, hits: hits || 1 });
  const blk = amt => ({ kind: 'block', amt });
  const buf = amt => ({ kind: 'buff', amt });
  const brn = amt => ({ kind: 'brine', amt });
  const wkn = amt => ({ kind: 'weaken', amt });
  TL.ENEMIES = [
    E('gull', 'Debt Gull', 26, 1, 200, 'gull', [atk(5), atk(4, 2), blk(6)]),
    E('clerk', 'Drowned Clerk', 34, 1, 160, 'clerk', [atk(7), wkn(1), atk(9)]),
    E('crab', 'Ledger Crab', 40, 1, 18, 'crab', [blk(9), atk(8), atk(6, 2)]),
    E('wisp', 'Bilge Wisp', 24, 1, 265, 'wisp', [brn(3), atk(6), atk(6)]),
    E('smuggler', 'Tide Smuggler', 38, 1, 45, 'smuggler', [atk(6, 2), blk(7), atk(11)]),
    E('harbormaster', 'Harbourmaster Shade', 64, 1, 220, 'shade', [atk(10), buf(2), atk(7, 2), blk(12)], true),
    E('eel', 'Copper Eel', 44, 2, 32, 'eel', [atk(8), brn(4), atk(5, 3)]),
    E('widow', 'Widow of the Shoals', 52, 2, 300, 'widow', [wkn(2), atk(12), blk(10), atk(9)]),
    E('barnacle', 'Barnacle Knight', 68, 2, 140, 'knight', [blk(14), atk(13), atk(13)]),
    E('siren', 'Siren Auditor', 48, 2, 330, 'siren', [atk(7, 2), buf(2), atk(14)]),
    E('krakenling', 'Krakenling', 58, 2, 275, 'kraken', [atk(6, 3), blk(8), atk(15)]),
    E('admiral', 'The Sunken Admiral', 92, 2, 210, 'admiral', [atk(12), atk(8, 2), buf(3), atk(17)], true),
    E('leviathan-spawn', 'Leviathan Spawn', 78, 3, 185, 'levi', [atk(14), brn(5), atk(9, 2)]),
    E('stormjudge', 'Storm Judge', 86, 3, 250, 'judge', [wkn(2), atk(16), blk(16), atk(11, 2)]),
    E('vaultwyrm', 'Vault Wyrm', 104, 3, 90, 'wyrm', [atk(15), buf(3), atk(10, 3), blk(18)], true),
  ];
  TL.BOSSES = [
    E('boss1', 'MOTHER OF RECEIPTS', 102, 1, 350, 'mother', [atk(11), brn(4), atk(7, 3), blk(14), buf(2)]),
    E('boss2', 'THE HARBOUR THAT WALKS', 146, 2, 195, 'harbour', [atk(14), atk(9, 2), wkn(2), atk(20), blk(18)]),
    E('boss3', 'KING OF THE LAST TIDE', 192, 3, 45, 'king', [atk(16), buf(3), atk(11, 3), brn(6), atk(24), blk(20)]),
  ];
  TL.ENEMY = {};
  TL.ENEMIES.concat(TL.BOSSES).forEach(e => { TL.ENEMY[e.id] = e; });
  TL.ACT_NAMES = ['Act I — The Drowned Quay', 'Act II — The Shoals of Audit', 'Act III — The Last Tide'];
  TL.intentText = function (intent, tide) {
    if (intent.kind === 'atk') {
      const bend = tide >= 3 ? 2 : tide <= -1 ? -2 : 0;
      const amt = Math.max(1, intent.amt + bend);
      return { icon: '\u2694', label: 'Attacks for ' + amt + (intent.hits > 1 ? ' \u00D7 ' + intent.hits : ''),
               sub: bend > 0 ? 'Flood +2' : bend < 0 ? 'Ebb \u22122' : 'next turn', danger: amt * intent.hits };
    }
    if (intent.kind === 'block') return { icon: '\u26E8', label: 'Gains ' + intent.amt + ' Block', sub: 'next turn', danger: 0 };
    if (intent.kind === 'buff') return { icon: '\u25B2', label: 'Gains ' + intent.amt + ' Strength', sub: 'next turn', danger: 0 };
    if (intent.kind === 'brine') return { icon: '\u224B', label: 'Applies ' + intent.amt + ' Brine to you', sub: 'next turn', danger: intent.amt };
    return { icon: '\u25BD', label: 'Weakens you ' + intent.amt, sub: 'next turn', danger: 0 };
  };
})();

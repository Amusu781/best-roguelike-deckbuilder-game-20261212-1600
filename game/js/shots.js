// shots.js — deterministic ?shot= scenes for screenshots. Each scene builds
// a real run state through the game's own rules, then renders it.
(function () {
  function richRun() {
    const g = TL.newRun(20261212);
    g.act = 3; g.hp = 47; g.maxHp = 84; g.gold = 213; g.roomsCleared = 19;
    g.relics = ['anchor', 'sextant', 'bell', 'moonline', 'shell', 'ledger', 'crown'];
    g.deck = TL.STARTER_DECK.map(id => ({ id, up: id === 'cut' }))
      .concat(['riptide', 'harpoon', 'maelstrom', 'fog', 'current', 'leviathan', 'knot', 'sabre']
        .map(id => ({ id, up: id === 'riptide' })));
    return g;
  }
  TL.applyShot = function () {
    const shot = new URLSearchParams(location.search).get('shot');
    if (!shot) return false;
    if (shot === 'cover') {
      const g = richRun();
      TL.startCombat('boss');
      const c = g.combat;
      c.turn = 6; c.tide = 3; c.energy = 2; c.block = 14; c.strength = 2;
      c.powers = [{ id: 'maelstrom', amt: 1 }, { id: 'sails', amt: 3 }];
      c.enemies[0].hp = 84; c.enemies[0].brine = 6; c.enemies[0].vuln = 2; c.enemies[0].weak = 1;
      c.enemies[0].intentIdx = 2; // attacks 11 x3, Flood bends it to 13 x3
      c.hand = ['riptide', 'harpoon', 'cut', 'fog', 'current', 'leviathan']
        .map(id => ({ id, up: id === 'riptide' }));
      c.drawPile = c.drawPile.slice(0, 7);
      c.discard = g.deck.slice(0, 9).map(x => ({ id: x.id, up: x.up }));
      c.exhaust = [{ id: 'row', up: false }, { id: 'tidewait', up: false }];
      g.log = ['Tide turns: Flow \u2192 FLOOD. Keel Ram would strike twice!',
        'Riptide+ floods the arena.', 'Brine ticks for 7 on the King.'];
      g.floaters = [{ text: '27', cls: 'big', x: 74, y: 24, t: Date.now() },
        { text: '+14 Block', cls: 'blk', x: 13, y: 20, t: Date.now() }];
      TL.render();
      return true;
    }
    if (shot === 'map') {
      const g = richRun();
      g.act = 2; g.map = TL.genMap(TL.makeRng(777), 2);
      g.mapRow = 2; g.mapCol = 1; g.roomsCleared = 11;
      g.map.flat().forEach(n => { if (n.row <= 2) n.done = n.row < 2 || n.col === 1; });
      g.msg = 'Act II — the Shoals of Audit. An elite guards the east road; the rest site waits beyond.';
      g.screen = 'map';
      TL.render();
      return true;
    }
    if (shot === 'draft') {
      const g = richRun();
      g.reward = { gold: 58, choices: ['leviathan', 'maelstrom', 'tideking', 'goldentide'], relic: 'rope', kind: 'elite' };
      g.screen = 'draft';
      TL.render();
      return true;
    }
    if (shot === 'event') {
      const g = richRun();
      g.act = 2; g.hp = 58; g.gold = 164;
      TL.startCombat('battle');
      const c = g.combat;
      // Force a two-collector Act II fight at Ebb to show the other phase.
      c.enemies = ['widow', 'krakenling'].map((id, i) => {
        const def = TL.ENEMY[id];
        return { def, hp: Math.round(def.hp * 0.7), maxHp: def.hp, block: i ? 8 : 0,
          strength: 0, weak: 0, vuln: i ? 0 : 2, brine: i ? 4 : 0, intentIdx: 1, x: 58 + i * 19 };
      });
      c.turn = 4; c.tide = -2; c.energy = 3; c.block = 9;
      c.hand = ['undertow', 'guard', 'anchor', 'chart', 'spray'].map(id => ({ id, up: id === 'guard' }));
      c.drawPile = c.drawPile.slice(0, 6);
      c.discard = g.deck.slice(0, 7).map(x => ({ id: x.id, up: x.up }));
      g.log = ['Ebb: both collectors hit for 2 less.', 'Undertow will weaken at Ebb.'];
      g.floaters = [{ text: '16', cls: '', x: 60, y: 26, t: Date.now() }];
      TL.render();
      return true;
    }
    return false;
  };
})();

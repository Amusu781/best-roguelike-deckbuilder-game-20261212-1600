// combat.js — run state and every rule: tide, energy, piles, statuses,
// intents, rewards, shop/rest/event outcomes. Rendering lives in render.js.
(function () {
  TL.G = null;
  TL.newRun = function (seed, endless) {
    const rng = TL.makeRng(seed);
    TL.G = {
      seed, rng, screen: 'map', act: 1, endless: !!endless, loop: 0,
      hp: 80, maxHp: 80, gold: 99,
      deck: TL.STARTER_DECK.map(id => ({ id, up: false })),
      relics: ['anchor'],
      map: TL.genMap(rng, 1), mapRow: -1, mapCol: -1, roomsCleared: 0,
      combat: null, reward: null, shop: null, event: null, msg: '',
      stats: { kills: 0, cardsPlayed: 0, goldEarned: 0, biggestHit: 0 },
      selected: -1, floaters: [], log: [],
    };
    return TL.G;
  };
  const G = () => TL.G;
  const has = id => G().relics.includes(id);
  TL.hasRelic = has;
  function log(s) { G().log.unshift(s); G().log = G().log.slice(0, 5); }
  TL.log = log;
  function float(text, cls, x, y) {
    G().floaters.push({ text, cls: cls || '', x: x == null ? 62 : x, y: y == null ? 30 : y, t: Date.now() });
    G().floaters = G().floaters.slice(-8);
  }
  TL.float = float;

  TL.startCombat = function (kind) {
    const g = G(), rng = g.rng;
    let foes = [];
    if (kind === 'boss') foes = [TL.BOSSES[g.act - 1]];
    else if (kind === 'elite') foes = [TL.pick(rng, TL.ENEMIES.filter(e => e.act === g.act && e.elite))];
    else {
      const pool = TL.ENEMIES.filter(e => e.act === g.act && !e.elite);
      foes = [TL.pick(rng, pool)];
      if (rng() < 0.45) foes.push(TL.pick(rng, pool));
      if (g.act === 3 && rng() < 0.3) foes.push(TL.pick(rng, pool));
    }
    const scale = 1 + g.loop * 0.35;
    g.combat = {
      kind, turn: 1, energy: 3, maxEnergy: 3,
      tide: has('moonline') ? 3 : has('lowtide') ? -3 : 0,
      block: has('anchor') ? 8 : 0, strength: (has('inkwell') ? 1 : 0) + (has('crown') ? 1 : 0),
      weak: 0, brine: 0, powers: [],
      drawPile: TL.shuffle(rng, g.deck.map(c => ({ id: c.id, up: c.up }))),
      hand: [], discard: [], exhaust: [],
      enemies: foes.map((e, i) => ({
        def: e, hp: Math.round(e.hp * scale), maxHp: Math.round(e.hp * scale),
        block: 0, strength: 0, weak: has('bell') ? 1 : 0, vuln: 0, brine: 0,
        intentIdx: Math.floor(rng() * e.pattern.length), x: 58 + i * 19,
      })),
      over: false,
    };
    if (has('lantern')) g.combat.energy += 1;
    g.screen = 'combat'; g.selected = -1; g.floaters = [];
    log(kind === 'boss' ? 'The boss collects in person.' : 'Storm-debt collectors approach!');
    drawCards(5 + (has('sextant') ? 1 : 0));
    TL.sfx('tide');
  };
  function drawCards(n) {
    const c = G().combat;
    for (let i = 0; i < n; i++) {
      if (!c.drawPile.length) {
        if (!c.discard.length) return;
        c.drawPile = TL.shuffle(G().rng, c.discard); c.discard = [];
        log('Discard shuffled into the draw pile.');
      }
      if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
    }
  }
  TL.drawCards = drawCards;
  function gainBlock(n) { G().combat.block += n; }
  function damageEnemy(e, raw, opts) {
    opts = opts || {};
    const c = G().combat;
    let amt = raw + (opts.noStr ? 0 : c.strength + (c.powers.some(p => p.id === 'ballast') && c.tide <= 0 ? (c.powers.find(p => p.id === 'ballast').amt) : 0));
    if (G().combat.weak > 0 && !opts.noStr) amt = Math.floor(amt * 0.75);
    if (e.vuln > 0) amt = Math.floor(amt * 1.5);
    amt = Math.max(0, amt);
    const blocked = Math.min(e.block, amt);
    e.block -= blocked; e.hp -= (amt - blocked);
    G().stats.biggestHit = Math.max(G().stats.biggestHit, amt);
    float((blocked ? amt + ' (' + blocked + ' blocked)' : '' + amt), amt >= 18 ? 'big' : '', e.x, 26 + Math.random() * 6);
    TL.sfx('hit');
    if (e.hp <= 0 && !e.dead) { e.dead = true; G().stats.kills++; log(e.def.name + ' is paid off — in full.'); }
    checkWin();
  }
  function checkWin() {
    const g = G(), c = g.combat;
    if (!c || c.over) return;
    if (c.enemies.every(e => e.dead)) {
      c.over = true;
      setTimeout(() => TL.combatWon(), 650);
    }
  }
  TL.playCard = function (handIdx, targetIdx) {
    const g = G(), c = g.combat;
    if (!c || c.over) return;
    const entry = c.hand[handIdx]; if (!entry) return;
    const card = TL.CARD[entry.id], fx = TL.cardFx(entry);
    if (card.cost > c.energy) { log('Not enough Energy for ' + card.name + '.'); return; }
    const living = c.enemies.filter(e => !e.dead);
    let target = targetIdx != null ? c.enemies[targetIdx] : living[0];
    if (target && target.dead) target = living[0];
    c.energy -= card.cost;
    c.hand.splice(handIdx, 1); g.selected = -1; g.stats.cardsPlayed++;
    // The tide moves first, then the card reads the new phase.
    const before = TL.phaseOf(c.tide);
    if (fx.moonpull) c.tide = c.tide >= 0 ? 3 : -3;
    else c.tide = Math.max(-3, Math.min(3, c.tide + card.tide));
    const phase = TL.phaseOf(c.tide);
    if (phase !== before) { log('Tide turns: ' + before + ' \u2192 ' + phase + '.'); TL.sfx('tide'); }
    TL.sfx('play');
    const targets = fx.all ? living : (target ? [target] : []);
    if (fx.power) {
      c.powers.push({ id: fx.power, amt: fx.powerAmt || (fx.power === 'sails' ? 3 : fx.power === 'ballast' ? 2 : fx.power === 'storm' ? 4 : 1) });
      log(card.name + ' takes hold.');
    }
    if (fx.dmg) {
      let hits = fx.hits || 1;
      if (fx.flowHit && (phase === 'Flow' || phase === 'Flood')) hits += fx.flowHit;
      if (fx.floodRepeat && phase === 'Flood') hits += 1;
      for (let h = 0; h < hits; h++) targets.forEach(e => {
        if (e.dead) return;
        let d = fx.dmg;
        if (fx.flowDmg && (phase === 'Flow' || phase === 'Flood')) d += fx.flowDmg;
        if (fx.floodDmg && phase === 'Flood') d += fx.floodDmg;
        if (fx.brineBonus && e.brine > 0) d += fx.brineBonus;
        if (fx.tideScale) d += fx.tideScale * Math.abs(c.tide);
        damageEnemy(e, d);
      });
    }
    targets.forEach(e => {
      if (e.dead) return;
      if (fx.brine) e.brine += fx.brine;
      if (fx.floodBrine && phase === 'Flood') e.brine += fx.floodBrine;
      if (fx.vuln) e.vuln += fx.vuln;
      if (fx.weak) e.weak += fx.weak;
      if (fx.ebbWeak && phase === 'Ebb') e.weak += fx.ebbWeak;
      if (fx.doubleBrine && e.brine > 0) { e.brine *= 2; damageEnemy(e, e.brine, { noStr: true }); }
    });
    if (c.powers.some(p => p.id === 'maelstrom') && card.type !== 'Power')
      living.forEach(e => { if (!e.dead) e.brine += c.powers.find(p => p.id === 'maelstrom').amt; });
    let blk = fx.block || 0;
    if (fx.ebbBlock && phase === 'Ebb') blk += fx.ebbBlock;
    if (blk) { gainBlock(blk); float('+' + blk + ' Block', 'blk', 24, 52); TL.sfx('block'); }
    if (fx.heal) { g.hp = Math.min(g.maxHp, g.hp + fx.heal); float('+' + fx.heal + ' HP', 'heal', 24, 44); }
    if (fx.str) c.strength += fx.str;
    if (fx.tideStrength) c.strength += Math.max(0, c.tide);
    if (fx.gold) { g.gold += fx.gold; g.stats.goldEarned += fx.gold; TL.sfx('coin'); }
    let draw = fx.draw || 0;
    if (fx.slackDraw && phase === 'Slack') draw += fx.slackDraw;
    if (fx.risingDraw && card.tide > 0 && c.tide > 0) draw += fx.risingDraw;
    if (draw) drawCards(draw);
    let en = fx.energy || 0;
    if (fx.slackEnergy && phase === 'Slack') en += fx.slackEnergy;
    if (fx.flowEnergy && (phase === 'Flow' || phase === 'Flood')) en += fx.flowEnergy;
    c.energy += en;
    if (fx.exhaust || card.type === 'Power') c.exhaust.push(entry); else c.discard.push(entry);
    if (phase === 'Slack' && before !== 'Slack' && c.powers.some(p => p.id === 'compass')) drawCards(1);
    TL.render();
  };
  TL.endTurn = function () {
    const g = G(), c = g.combat;
    if (!c || c.over) return;
    c.discard.push(...c.hand); c.hand = []; g.selected = -1;
    // Brine ticks on enemies, then they act on their telegraphed intents.
    c.enemies.forEach(e => {
      if (e.dead || e.brine <= 0) return;
      const tick = e.brine + (has('shell') ? 1 : 0);
      e.hp -= tick; float(tick + ' Brine', 'brine', e.x, 34);
      e.brine = Math.max(0, e.brine - 1);
      if (e.hp <= 0 && !e.dead) { e.dead = true; g.stats.kills++; }
    });
    checkWin(); if (c.over) { TL.render(); return; }
    c.enemies.forEach(e => {
      if (e.dead || g.hp <= 0) return;
      const intent = e.def.pattern[e.intentIdx % e.def.pattern.length];
      e.intentIdx++;
      if (intent.kind === 'atk') {
        const bend = c.tide >= 3 ? 2 : c.tide <= -1 ? -2 : 0;
        let amt = Math.max(1, intent.amt + bend + e.strength);
        if (e.weak > 0) amt = Math.floor(amt * 0.75);
        for (let h = 0; h < (intent.hits || 1); h++) {
          const blocked = Math.min(c.block, amt);
          c.block -= blocked; g.hp -= (amt - blocked);
          float(amt - blocked > 0 ? '-' + (amt - blocked) + ' HP' : 'Blocked!', amt - blocked > 0 ? 'hurt' : 'blk', 24, 40);
        }
        TL.sfx(g.hp > 0 ? 'hurt' : 'lose');
      } else if (intent.kind === 'block') e.block += intent.amt;
      else if (intent.kind === 'buff') e.strength += intent.amt;
      else if (intent.kind === 'brine') c.brine += intent.amt;
      else if (intent.kind === 'weaken') c.weak += intent.amt;
      if (e.weak > 0) e.weak--;
      if (e.vuln > 0) e.vuln--;
    });
    if (g.hp <= 0) { g.hp = 0; g.screen = 'lose'; TL.sfx('lose'); TL.render(); return; }
    if (c.brine > 0) { g.hp = Math.max(1, g.hp - c.brine); c.brine = Math.max(0, c.brine - 1); }
    c.turn++;
    c.block = has('rope') ? Math.min(6, c.block) : 0;
    c.energy = c.maxEnergy + (c.powers.some(p => p.id === 'goldentide') && c.tide >= 1 ? 1 : 0);
    if (c.weak > 0) c.weak--;
    c.powers.forEach(p => {
      if (p.id === 'sails') gainBlock(p.amt);
      if (p.id === 'storm') c.enemies.forEach(e => { if (!e.dead) damageEnemy(e, p.amt, { noStr: true }); });
    });
    drawCards(5);
    TL.render();
  };
  TL.combatWon = function () {
    const g = G(); if (!g.combat) return;
    const rng = g.rng, kind = g.combat.kind;
    let gold = kind === 'boss' ? 90 : kind === 'elite' ? 55 : 18 + Math.floor(rng() * 16);
    if (has('coin')) gold = Math.round(gold * 1.25);
    g.gold += gold; g.stats.goldEarned += gold;
    if (has('kettle')) g.hp = Math.min(g.maxHp, g.hp + 6);
    TL.sfx('coin');
    const choices = [];
    const pool = TL.CARDS.filter(cd => cd.rarity !== 'Starter');
    const n = has('ledger') ? 4 : 3;
    while (choices.length < n) {
      const r = rng();
      const rarity = kind === 'boss' || r < 0.08 ? 'Rare' : r < 0.38 ? 'Uncommon' : 'Common';
      const cd = TL.pick(rng, pool.filter(x => x.rarity === rarity));
      if (!choices.includes(cd.id)) choices.push(cd.id);
    }
    let relic = null;
    if (kind === 'elite' || kind === 'boss') {
      const unowned = TL.RELICS.filter(r => !g.relics.includes(r.id));
      if (unowned.length) relic = TL.pick(rng, unowned).id;
    }
    g.reward = { gold, choices, relic, kind };
    g.screen = 'draft';
    TL.render();
  };
  TL.takeReward = function (cardId) {
    const g = G();
    if (cardId) g.deck.push({ id: cardId, up: false });
    if (g.reward.relic) TL.gainRelic(g.reward.relic);
    if (g.reward.kind === 'boss' && has('crown')) {
      const unowned = TL.RELICS.filter(r => !g.relics.includes(r.id));
      if (unowned.length) TL.gainRelic(TL.pick(g.rng, unowned).id);
    }
    const wasBoss = g.reward.kind === 'boss';
    g.reward = null; g.combat = null;
    if (wasBoss) {
      if (g.act >= 3) { g.screen = 'win'; TL.sfx('win'); }
      else { g.hp = Math.min(g.maxHp, g.hp + Math.round(g.maxHp * 0.25)); g.act++; g.map = TL.genMap(g.rng, g.act); g.mapRow = -1; g.mapCol = -1; g.screen = 'map'; g.msg = TL.ACT_NAMES[g.act - 1] + ' — the debt deepens.'; }
    } else g.screen = 'map';
    TL.render();
  };
  TL.gainRelic = function (id) {
    const g = G();
    if (g.relics.includes(id)) return;
    g.relics.push(id);
    if (id === 'heart') { g.maxHp += 12; g.hp += 12; }
    log('Relic gained: ' + TL.RELIC[id].name);
  };
  TL.enterNode = function (node) {
    const g = G();
    node.done = true; g.mapRow = node.row; g.mapCol = node.col; g.roomsCleared++;
    g.msg = '';
    if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') TL.startCombat(node.kind);
    else if (node.kind === 'shop') { TL.openShop(); }
    else if (node.kind === 'rest') { g.screen = 'rest'; }
    else if (node.kind === 'treasure') {
      const unowned = TL.RELICS.filter(r => !g.relics.includes(r.id));
      const relic = unowned.length ? TL.pick(g.rng, unowned).id : null;
      const gold = 40 + Math.floor(g.rng() * 30);
      g.gold += gold; g.stats.goldEarned += gold;
      if (relic) TL.gainRelic(relic);
      g.event = { title: 'Sunken Strongbox', text: 'A barnacled chest, its lock long since paid off by rust.',
        choices: [{ label: 'Take ' + gold + ' gold' + (relic ? ' and the ' + TL.RELIC[relic].name : ''), fn: () => { g.screen = 'map'; } }] };
      g.screen = 'event'; TL.sfx('coin');
    } else { TL.openEvent(); }
    TL.render();
  };
  TL.openShop = function () {
    const g = G(), rng = g.rng;
    const pool = TL.shuffle(rng, TL.CARDS.filter(c => c.rarity !== 'Starter'));
    const cards = pool.slice(0, 5).map(c => ({
      id: c.id, price: c.rarity === 'Rare' ? 150 : c.rarity === 'Uncommon' ? 95 : 55, sold: false }));
    const unowned = TL.RELICS.filter(r => !g.relics.includes(r.id));
    g.shop = { cards, relic: unowned.length ? { id: TL.pick(rng, unowned).id, price: 160, sold: false } : null, removePrice: 75 };
    g.screen = 'shop';
  };
  TL.openEvent = function () {
    const g = G();
    const events = [
      { title: 'The Drowned Tollbooth', text: 'A booth stands in water up to its window. A hand, patient as geology, waits for the toll.',
        choices: [
          { label: 'Pay 30 gold — gain a random relic', fn: () => { if (g.gold >= 30) { g.gold -= 30; const u = TL.RELICS.filter(r => !g.relics.includes(r.id)); if (u.length) TL.gainRelic(TL.pick(g.rng, u).id); } g.screen = 'map'; } },
          { label: 'Swim past — lose 6 HP, gain 45 gold', fn: () => { g.hp = Math.max(1, g.hp - 6); g.gold += 45; g.screen = 'map'; } },
        ] },
      { title: 'A Ledger in the Mud', text: 'Someone else\u2019s accounts, waterlogged. One page is still legible — and valuable.',
        choices: [
          { label: 'Study it — upgrade a random card', fn: () => { const c = TL.pick(g.rng, g.deck.filter(x => !x.up)); if (c) c.up = true; g.screen = 'map'; } },
          { label: 'Sell it — gain 60 gold', fn: () => { g.gold += 60; g.screen = 'map'; } },
        ] },
      { title: 'The Singing Wreck', text: 'The wreck sings in a key that makes your teeth ache. Something glints in the rigging.',
        choices: [
          { label: 'Climb — lose 8 HP, add a Rare card', fn: () => { g.hp = Math.max(1, g.hp - 8); g.deck.push({ id: TL.pick(g.rng, TL.CARDS.filter(c => c.rarity === 'Rare')).id, up: false }); g.screen = 'map'; } },
          { label: 'Listen from shore — heal 10 HP', fn: () => { g.hp = Math.min(g.maxHp, g.hp + 10); g.screen = 'map'; } },
        ] },
    ];
    g.event = TL.pick(g.rng, events);
    g.screen = 'event';
  };
})();

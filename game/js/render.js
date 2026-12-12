// render.js — every screen as DOM: combat with the Tide dial, branching
// map, draft, shop, rest, events, win/lose. Art is CSS gradients + inline SVG.
(function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const TYPE_ICON = { Attack: '\u2694', Skill: '\u26E8', Power: '\u2600' };
  function cardHtml(entry, opts) {
    opts = opts || {};
    const c = TL.CARD[entry.id];
    const tide = c.tide > 0 ? '+' + c.tide : '' + c.tide;
    const tideCls = c.tide > 0 ? 'rise' : c.tide < 0 ? 'fall' : 'still';
    return '<div class="card rar-' + c.rarity + (opts.cls ? ' ' + opts.cls : '') + '"' +
      (opts.attrs || '') + '>' +
      '<div class="cost" title="Energy cost">' + c.cost + '</div>' +
      '<div class="tidebadge ' + tideCls + '" title="Playing this moves the tide ' + tide + '">\u224B ' + tide + '</div>' +
      '<div class="cname">' + esc(c.name) + (entry.up ? '+' : '') + '</div>' +
      '<div class="cart" style="background:linear-gradient(160deg,hsl(' + (190 + c.tide * 28) + ',65%,32%),hsl(' + (230 + c.tide * 20) + ',70%,16%))">' +
      '<span>' + TYPE_ICON[c.type] + '</span></div>' +
      '<div class="ctype">' + c.type + ' \u00B7 ' + c.rarity + '</div>' +
      '<div class="ctext">' + c.text + (entry.up ? ' <b>(Upgraded)</b>' : '') + '</div>' +
      (opts.key ? '<div class="ckey">' + opts.key + '</div>' : '') +
      (opts.foot || '') + '</div>';
  }
  TL.cardHtml = cardHtml;
  function creatureSvg(e, size) {
    const h = e.def.hue, seed = e.def.id.length;
    const horns = seed % 3, eyes = 1 + (seed % 3);
    let eye = '';
    for (let i = 0; i < eyes; i++) {
      const x = 50 + (i - (eyes - 1) / 2) * 22;
      eye += '<circle cx="' + x + '" cy="46" r="6" fill="#ffe9a8"/><circle cx="' + x + '" cy="47" r="2.8" fill="#12202e"/><path d="M' + (x-8) + ' 36 L' + (x+8) + ' 41" stroke="#12202e" stroke-width="3" stroke-linecap="round"/>';
    }
    let horn = '';
    if (horns) horn = '<path d="M28 30 L16 6 L42 20 Z M72 30 L84 6 L58 20 Z" fill="hsl(' + h + ',45%,30%)"/>';
    const crown = e.def.id.startsWith('boss') ? '<path d="M30 22 L34 4 L46 16 L50 2 L54 16 L66 4 L70 22 Z" fill="#f3d98b" stroke="#8a5f10" stroke-width="1.6"/>' : '';
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100">' + horn + crown +
      '<path d="M50 12 C78 12 88 38 86 60 C84 84 68 94 50 94 C32 94 16 84 14 60 C12 38 22 12 50 12Z" fill="hsl(' + h + ',55%,38%)"/>' +
      '<path d="M50 24 C70 24 78 42 77 58 C76 76 64 84 50 84 C36 84 24 76 23 58 C22 42 30 24 50 24Z" fill="hsl(' + h + ',60%,48%)"/>' +
      eye + '<path d="M36 70 Q50 ' + (64 + seed % 9) + ' 64 70" stroke="#12202e" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M20 88 Q35 80 50 88 Q65 96 80 88" stroke="hsl(195,80%,70%)" stroke-width="3" fill="none" opacity=".7"/></svg>';
  }
  function hud(g) {
    const relics = g.relics.map(id => {
      const r = TL.RELIC[id];
      return '<span class="relic" title="' + esc(r.name + ' — ' + r.text) + '">' + r.icon + '</span>';
    }).join('');
    return '<div class="hud">' +
      '<div class="logo">\u224B TIDELEDGER</div>' +
      '<div class="huditem hp">\u2665 ' + g.hp + ' / ' + g.maxHp + '</div>' +
      '<div class="huditem gold">\u25C8 ' + g.gold + ' gold</div>' +
      '<div class="huditem">' + TL.ACT_NAMES[g.act - 1] + (g.endless ? ' \u00B7 Endless loop ' + (g.loop + 1) : '') + '</div>' +
      '<div class="huditem">Deck ' + g.deck.length + ' cards</div>' +
      '<div class="relics">' + relics + '</div>' +
      '<div class="huditem dim">M mute \u00B7 seed ' + g.seed + '</div></div>';
  }
  function footer() {
    return '<div class="footer">3 acts \u00B7 3 bosses \u00B7 ' + TL.CARDS.length + ' cards \u00B7 ' +
      TL.ENEMIES.length + ' collectors \u00B7 ' + TL.RELICS.length + ' relics \u00B7 every card moves the tide</div>';
  }
  function tideDial(c) {
    const phase = TL.phaseOf(c.tide);
    let ticks = '';
    for (let t = -3; t <= 3; t++) {
      const label = t === -3 ? 'EBB' : t === 0 ? 'SLACK' : t === 3 ? 'FLOOD' : '';
      ticks += '<div class="tick' + (t === c.tide ? ' on' : '') + '"><div class="tickdot"></div><div class="ticklab">' + label + '</div><div class="ticknum">' + (t > 0 ? '+' + t : t) + '</div></div>';
    }
    return '<div class="tidedial"><div class="tidetitle">\u224B THE TIDE — <b>' + phase.toUpperCase() + '</b> (' + (c.tide > 0 ? '+' : '') + c.tide + ')</div>' +
      '<div class="ticks">' + ticks + '</div>' +
      '<div class="tidenote">' + (phase === 'Flood' ? 'Flood: enemies hit +2 — spend it or drop it!' :
        phase === 'Ebb' ? 'Ebb: enemies hit \u22122, your guard cards pay extra.' :
        phase === 'Flow' ? 'Flow: your attack cards pay extra.' :
        'Slack: balance cards pay extra. Sequence your hand to land the tide.') + '</div></div>';
  }
  function statusChips(o, isPlayer) {
    const chips = [];
    if (o.block > 0) chips.push('<span class="chip blk">\u26E8 ' + o.block + ' Block</span>');
    if (o.strength) chips.push('<span class="chip str">\u25B2 ' + o.strength + ' Strength</span>');
    if (o.weak > 0) chips.push('<span class="chip weak">\u25BD ' + o.weak + ' Weak</span>');
    if (o.vuln > 0) chips.push('<span class="chip vuln">\u25CE ' + o.vuln + ' Vulnerable</span>');
    if (o.brine > 0) chips.push('<span class="chip brine">\u224B ' + o.brine + ' Brine</span>');
    return chips.length ? '<div class="chips">' + chips.join('') + '</div>' : '';
  }
  function combatHtml(g) {
    const c = g.combat;
    const enemies = c.enemies.map((e, i) => {
      if (e.dead) return '<div class="enemy dead"><div class="ename">' + esc(e.def.name) + '</div><div class="paid">PAID IN FULL</div></div>';
      const intent = TL.intentText(e.def.pattern[e.intentIdx % e.def.pattern.length], c.tide);
      const pct = Math.max(0, Math.round(e.hp / e.maxHp * 100));
      return '<div class="enemy' + (g.selected >= 0 ? ' targetable' : '') + '" data-enemy="' + i + '">' +
        '<div class="intent" title="What it will do next turn"><span class="iicon">' + intent.icon + '</span> ' + intent.label +
        '<div class="isub">intent \u00B7 ' + intent.sub + '</div></div>' +
        creatureSvg(e, e.def.id.startsWith('boss') ? 168 : 128) +
        '<div class="ename">' + esc(e.def.name) + '</div>' +
        '<div class="hpbar"><div class="hpfill" style="width:' + pct + '%"></div><span>' + e.hp + ' / ' + e.maxHp + ' HP</span></div>' +
        statusChips(e) + '</div>';
    }).join('');
    const hand = c.hand.map((entry, i) => {
      const card = TL.CARD[entry.id];
      const afford = card.cost <= c.energy;
      return cardHtml(entry, {
        key: i + 1, attrs: ' data-hand="' + i + '"',
        cls: 'inhand' + (afford ? '' : ' cant') + (g.selected === i ? ' selected' : ''),
      });
    }).join('');
    const powers = c.powers.length ? '<div class="powers">' + c.powers.map(p =>
      '<span class="chip pow">\u2600 ' + p.id + '</span>').join('') + '</div>' : '';
    const floaters = g.floaters.filter(f => Date.now() - f.t < 2600).map(f =>
      '<div class="floater ' + f.cls + '" style="left:' + f.x + '%;top:' + f.y + '%">' + esc(f.text) + '</div>').join('');
    return hud(g) +
      '<div class="arena">' +
      '<div class="player"><div class="pavatar">\u2693</div><div class="pname">You — the Ledger-Keeper</div>' +
      '<div class="hpbar big"><div class="hpfill" style="width:' + Math.round(g.hp / g.maxHp * 100) + '%"></div><span>' + g.hp + ' / ' + g.maxHp + ' HP</span></div>' +
      statusChips(c, true) + powers +
      '<div class="turnlab">Turn ' + c.turn + (c.kind === 'boss' ? ' \u00B7 BOSS' : c.kind === 'elite' ? ' \u00B7 ELITE' : '') + '</div></div>' +
      '<div class="mid">' + tideDial(c) +
      '<div class="log">' + g.log.map(esc).join('<br>') + '</div></div>' +
      '<div class="enemies">' + enemies + '</div>' + floaters + '</div>' +
      '<div class="handrow">' +
      '<div class="pile"><div class="pilestack draw">\u224B</div><b>' + c.drawPile.length + '</b><span>Draw pile</span></div>' +
      '<div class="energy" title="Energy"><b>' + c.energy + '</b><span>/ ' + c.maxEnergy + ' Energy</span></div>' +
      '<div class="hand">' + hand + '</div>' +
      '<div class="endwrap"><button class="endturn" id="endturn">END TURN \u25B6</button><div class="hint">E / Space \u00B7 keys 1\u20139 play cards' +
      (g.selected >= 0 ? '<br><b>Now click a target</b> (Esc cancels)' : '') + '</div>' +
      '<div class="pile small"><b>' + c.discard.length + '</b><span>Discard</span> \u00B7 <b>' + c.exhaust.length + '</b><span> Exhaust</span></div></div>' +
      '</div>' + footer();
  }
  function mapHtml(g) {
    const rows = g.map.slice().reverse().map(row => {
      const nodes = row.map(node => {
        const reach = TL.reachable(g, node);
        const here = node.row === g.mapRow && node.col === g.mapCol;
        return '<button class="node kind-' + node.kind + (reach ? ' reach' : '') + (node.done ? ' done' : '') + (here ? ' here' : '') +
          '" data-node="' + node.id + '"' + (reach ? '' : ' disabled') + '>' +
          '<span class="nicon">' + TL.NODE_ICON[node.kind] + '</span><span class="nlab">' +
          (node.kind === 'boss' ? esc(TL.BOSSES[g.act - 1].name) : TL.NODE_NAME[node.kind]) + '</span>' +
          (here ? '<span class="nhere">YOU ARE HERE</span>' : '') + '</button>';
      }).join('');
      return '<div class="maprow">' + nodes + '</div>';
    }).join('');
    return hud(g) + '<div class="panel mapwrap"><h1>' + TL.ACT_NAMES[g.act - 1] + '</h1>' +
      '<p class="sub">Choose your road. Elites and the boss pay relics; rest sites heal or upgrade; the shop sells cards. ' +
      'Rooms cleared this run: ' + g.roomsCleared + '.</p>' +
      (g.msg ? '<p class="msg">' + esc(g.msg) + '</p>' : '') +
      '<div class="map">' + rows + '</div></div>' + footer();
  }
  function draftHtml(g) {
    const r = g.reward;
    const cards = r.choices.map((id, i) => cardHtml({ id, up: false },
      { key: i + 1, attrs: ' data-draft="' + id + '"', cls: 'offer' })).join('');
    return hud(g) + '<div class="panel"><h1>' + (r.kind === 'boss' ? 'Boss paid off!' : r.kind === 'elite' ? 'Elite paid off!' : 'Debt collected!') + '</h1>' +
      '<p class="sub">Spoils: <b class="gold">+' + r.gold + ' gold</b>' +
      (r.relic ? ' \u00B7 Relic: <b>' + TL.RELIC[r.relic].icon + ' ' + esc(TL.RELIC[r.relic].name) + '</b> — ' + esc(TL.RELIC[r.relic].text) : '') +
      '</p><h2>Add one card to your deck</h2><div class="offers">' + cards + '</div>' +
      '<button class="bigbtn" id="skipdraft">Skip — keep the deck lean</button>' +
      '<div class="deckstrip"><b>Your deck (' + g.deck.length + '):</b> ' +
      g.deck.map(c => esc(TL.cardName(c))).join(' \u00B7 ') + '</div></div>' + footer();
  }
  function shopHtml(g) {
    const s = g.shop;
    const cards = s.cards.map((it, i) => cardHtml({ id: it.id, up: false }, {
      cls: 'offer' + (it.sold || g.gold < it.price ? ' cant' : ''), attrs: ' data-shop="' + i + '"',
      foot: '<div class="price">' + (it.sold ? 'SOLD' : '\u25C8 ' + it.price + ' gold') + '</div>',
    })).join('');
    const relic = s.relic ? '<div class="shoprelic' + (s.relic.sold || g.gold < s.relic.price ? ' cant' : '') + '" id="shoprelic">' +
      '<div class="sricon">' + TL.RELIC[s.relic.id].icon + '</div><b>' + esc(TL.RELIC[s.relic.id].name) + '</b>' +
      '<p>' + esc(TL.RELIC[s.relic.id].text) + '</p><div class="price">' + (s.relic.sold ? 'SOLD' : '\u25C8 ' + s.relic.price + ' gold') + '</div></div>' : '';
    return hud(g) + '<div class="panel"><h1>\u25C8 The Quayside Shop</h1>' +
      '<p class="sub">You have <b class="gold">' + g.gold + ' gold</b>. Click a card to buy it.</p>' +
      '<div class="offers">' + cards + relic + '</div>' +
      '<button class="bigbtn" id="removecard">Remove a card from your deck — ' + s.removePrice + ' gold</button> ' +
      '<button class="bigbtn primary" id="leaveshop">Leave shop \u25B6</button></div>' + footer();
  }
  function restHtml(g) {
    const upgradable = g.deck.map((c, i) => ({ c, i })).filter(x => !x.c.up).slice(0, 6);
    return hud(g) + '<div class="panel"><h1>\u2668 Rest Site — a dry ledge above the water</h1>' +
      '<p class="sub">Heal, or sharpen one card for the road ahead. HP ' + g.hp + ' / ' + g.maxHp + '.</p>' +
      '<button class="bigbtn primary" id="restheal">Rest — heal ' + Math.round(g.maxHp * 0.3) + ' HP</button>' +
      '<h2>…or upgrade a card</h2><div class="offers small">' +
      upgradable.map(x => cardHtml(x.c, { cls: 'offer', attrs: ' data-upgrade="' + x.i + '"' })).join('') +
      '</div></div>' + footer();
  }
  function eventHtml(g) {
    const e = g.event;
    return hud(g) + '<div class="panel event"><div class="evicon">?</div><h1>' + esc(e.title) + '</h1>' +
      '<p class="evtext">' + esc(e.text) + '</p><div class="evchoices">' +
      e.choices.map((ch, i) => '<button class="bigbtn evbtn" data-event="' + i + '">' + esc(ch.label) + '</button>').join('') +
      '</div></div>' + footer();
  }
  function endHtml(g, won) {
    const s = g.stats;
    return hud(g) + '<div class="panel end"><h1>' + (won ? '\u2654 THE LAST TIDE IS PAID' : '\u224B THE TIDE TAKES ITS DUE') + '</h1>' +
      '<p class="sub">' + (won ? 'Three acts, three bosses, every account settled. The harbour is yours, Ledger-Keeper.'
        : 'Your ledger sinks on ' + TL.ACT_NAMES[g.act - 1] + ', room ' + (g.roomsCleared + 1) + '. The debt, as ever, remains.') + '</p>' +
      '<div class="statgrid">' +
      '<div><b>' + g.roomsCleared + '</b><span>rooms cleared</span></div>' +
      '<div><b>' + s.kills + '</b><span>collectors paid off</span></div>' +
      '<div><b>' + s.cardsPlayed + '</b><span>cards played</span></div>' +
      '<div><b>' + s.biggestHit + '</b><span>biggest hit</span></div>' +
      '<div><b>' + g.deck.length + '</b><span>cards in deck</span></div>' +
      '<div><b>' + g.relics.length + '</b><span>relics held</span></div></div>' +
      (won ? '<button class="bigbtn primary" id="endless">Keep sailing — Endless mode \u25B6</button> ' : '') +
      '<button class="bigbtn" id="newrun">New run</button></div>' + footer();
  }
  function titleHtml() {
    return '<div class="title"><div class="titlewave">\u224B \u224B \u224B</div>' +
      '<h1>TIDELEDGER</h1><div class="tagline">Play a card, move the tide.</div>' +
      '<p class="titletext">You keep the harbour\u2019s ledger, and the storm has come to collect. ' +
      'Every card you play pushes the <b>Tide dial</b> toward Ebb or Flood — and your bonuses, ' +
      'and the collectors\u2019 intents, change with the phase. Sequence your hand, land the tide ' +
      'where you want it, and settle three acts of debt.</p>' +
      '<div class="titlecounts">3 acts \u00B7 3 bosses \u00B7 ' + TL.CARDS.length + ' cards \u00B7 ' +
      TL.ENEMIES.length + ' collectors \u00B7 ' + TL.RELICS.length + ' relics</div>' +
      '<button class="bigbtn primary huge" id="startrun">Open the ledger \u25B6</button>' +
      '<p class="hint">Mouse or keys 1\u20139 to play cards \u00B7 E / Space ends the turn \u00B7 M mutes \u00B7 add ?seed=word for a fixed run</p></div>' + footer();
  }
  TL.render = function () {
    const el = document.getElementById('stage');
    const g = TL.G;
    if (!g) { el.innerHTML = titleHtml(); TL.bind(); return; }
    el.innerHTML =
      g.screen === 'combat' ? combatHtml(g) :
      g.screen === 'map' ? mapHtml(g) :
      g.screen === 'draft' ? draftHtml(g) :
      g.screen === 'shop' ? shopHtml(g) :
      g.screen === 'rest' ? restHtml(g) :
      g.screen === 'event' ? eventHtml(g) :
      g.screen === 'win' ? endHtml(g, true) :
      g.screen === 'lose' ? endHtml(g, false) : mapHtml(g);
    TL.bind();
  };
})();

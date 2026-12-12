// main.js — input wiring: mouse clicks and keyboard shortcuts.
(function () {
  function tryPlay(i) {
    const g = TL.G; if (!g || g.screen !== 'combat') return;
    const c = g.combat, entry = c.hand[i]; if (!entry) return;
    const card = TL.CARD[entry.id], fx = TL.cardFx(entry);
    const living = c.enemies.filter(e => !e.dead);
    const needsTarget = !fx.all && (fx.dmg || fx.brine || fx.vuln || fx.weak) && living.length > 1;
    if (needsTarget) { g.selected = g.selected === i ? -1 : i; TL.sfx('click'); TL.render(); }
    else TL.playCard(i, c.enemies.indexOf(living[0]));
  }
  TL.tryPlay = tryPlay;
  TL.bind = function () {
    const g = TL.G;
    const on = (sel, fn) => document.querySelectorAll(sel).forEach(el => el.addEventListener('click', () => fn(el)));
    on('#startrun', () => { TL.newRun(TL.seedFromUrl()); TL.render(); });
    on('[data-hand]', el => tryPlay(+el.dataset.hand));
    on('[data-enemy]', el => { if (g && g.selected >= 0) TL.playCard(g.selected, +el.dataset.enemy); });
    on('#endturn', () => TL.endTurn());
    on('[data-node]', el => {
      const node = g.map.flat().find(n => n.id === el.dataset.node);
      if (node && TL.reachable(g, node)) TL.enterNode(node);
    });
    on('[data-draft]', el => TL.takeReward(el.dataset.draft));
    on('#skipdraft', () => TL.takeReward(null));
    on('[data-shop]', el => {
      const it = g.shop.cards[+el.dataset.shop];
      if (!it.sold && g.gold >= it.price) {
        g.gold -= it.price; it.sold = true;
        g.deck.push({ id: it.id, up: false }); TL.sfx('coin'); TL.render();
      }
    });
    on('#shoprelic', () => {
      const r = g.shop.relic;
      if (r && !r.sold && g.gold >= r.price) {
        g.gold -= r.price; r.sold = true; TL.gainRelic(r.id); TL.sfx('coin'); TL.render();
      }
    });
    on('#removecard', () => {
      if (g.gold >= g.shop.removePrice && g.deck.length > 5) {
        g.gold -= g.shop.removePrice;
        const idx = g.deck.findIndex(c => TL.CARD[c.id].rarity === 'Starter');
        g.deck.splice(idx >= 0 ? idx : 0, 1); TL.sfx('coin'); TL.render();
      }
    });
    on('#leaveshop', () => { g.screen = 'map'; TL.render(); });
    on('#restheal', () => {
      g.hp = Math.min(g.maxHp, g.hp + Math.round(g.maxHp * 0.3));
      g.screen = 'map'; TL.sfx('tide'); TL.render();
    });
    on('[data-upgrade]', el => {
      g.deck[+el.dataset.upgrade].up = true;
      g.screen = 'map'; TL.sfx('coin'); TL.render();
    });
    on('[data-event]', el => { g.event.choices[+el.dataset.event].fn(); TL.render(); });
    on('#newrun', () => { TL.newRun(TL.seedFromUrl()); TL.render(); });
    on('#endless', () => {
      g.endless = true; g.loop++; g.act = 1;
      g.map = TL.genMap(g.rng, 1); g.mapRow = -1; g.mapCol = -1;
      g.hp = Math.min(g.maxHp, g.hp + 30); g.screen = 'map';
      g.msg = 'Endless loop ' + (g.loop + 1) + ' — the collectors return, hungrier.';
      TL.render();
    });
  };
  document.addEventListener('keydown', ev => {
    const g = TL.G;
    if (ev.key === 'm' || ev.key === 'M') { TL.muted = !TL.muted; return; }
    if (!g) { if (ev.key === 'Enter' || ev.key === ' ') { TL.newRun(TL.seedFromUrl()); TL.render(); } return; }
    if (g.screen === 'combat') {
      if (ev.key >= '1' && ev.key <= '9') tryPlay(+ev.key - 1);
      else if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') { ev.preventDefault(); TL.endTurn(); }
      else if (ev.key === 'Escape') { g.selected = -1; TL.render(); }
    } else if (g.screen === 'draft' && ev.key >= '1' && ev.key <= '9') {
      const id = g.reward.choices[+ev.key - 1];
      if (id) TL.takeReward(id);
    }
  });
  window.addEventListener('DOMContentLoaded', () => {
    if (!TL.applyShot()) TL.render();
  });
})();

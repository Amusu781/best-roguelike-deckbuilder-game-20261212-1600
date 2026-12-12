// relics.js — 14 harbour relics, each with a real, wired-up effect.
(function () {
  const R = (id, name, icon, text) => ({ id, name, icon, text });
  TL.RELICS = [
    R('anchor', 'Pocket Anchor', '\u2693', 'Start each combat with 8 Block.'),
    R('kettle', 'Brass Kettle', '\u2615', 'Heal 6 HP after every battle.'),
    R('sextant', 'Cracked Sextant', '\u2726', 'Draw 1 extra card on turn 1.'),
    R('coin', 'Two-Headed Coin', '\u25CF', 'Gain 25% more gold.'),
    R('heart', 'Pickled Heart', '\u2665', '+12 Max HP, heal 12 now.'),
    R('bell', 'Fog Bell', '\u266A', 'Enemies start each combat with 1 Weak.'),
    R('inkwell', 'Bottomless Inkwell', '\u2712', 'Start each combat with 1 Strength.'),
    R('moonline', 'Moonline Charm', '\u263E', 'The tide starts each combat at Flood.'),
    R('lowtide', 'Low-Tide Boots', '\u224B', 'The tide starts each combat at Ebb.'),
    R('lantern', 'Widow\u2019s Lantern', '\u2600', '+1 Energy on turn 1 of each combat.'),
    R('shell', 'Echo Shell', '\u25CE', 'Your Brine deals +1 damage each tick.'),
    R('ledger', 'Gilded Ledger', '\u2261', 'Card rewards offer 4 choices instead of 3.'),
    R('rope', 'Unbreakable Rope', '\u221E', 'Keep up to 6 Block between turns.'),
    R('crown', 'Drowned Crown', '\u2654', 'Bosses drop a second relic. +1 Strength.'),
  ];
  TL.RELIC = {};
  TL.RELICS.forEach(r => { TL.RELIC[r.id] = r; });
})();

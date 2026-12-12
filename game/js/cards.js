// cards.js — the 44-card pool. Every card carries a tide value: playing it
// moves the Tide dial, and many cards pay a bonus in one tide phase, so the
// order you play your hand in is the plan.
(function () {
  // id, name, cost, type, rarity, tide, phase-bonus label, text, effects, upgraded effects
  const C = (id, name, cost, type, rarity, tide, text, fx, up) =>
    ({ id, name, cost, type, rarity, tide, text, fx, up: up || {} });
  TL.CARDS = [
    // --- starting basics (also draftable) ---
    C('cut', 'Ledger Cut', 1, 'Attack', 'Starter', 1, 'Deal 6. <b>Flow:</b> +3 damage.', { dmg: 6, flowDmg: 3 }, { dmg: 9 }),
    C('guard', 'Harbour Guard', 1, 'Skill', 'Starter', -1, 'Gain 5 Block. <b>Ebb:</b> +3 Block.', { block: 5, ebbBlock: 3 }, { block: 8 }),
    C('entry', 'Quick Entry', 0, 'Attack', 'Starter', 1, 'Deal 3. Draw 1 if the tide is rising.', { dmg: 3, risingDraw: 1 }, { dmg: 5 }),
    C('balance', 'Balance the Books', 1, 'Skill', 'Starter', 0, 'Gain 4 Block. Draw 1.', { block: 4, draw: 1 }, { block: 6, draw: 2 }),
    // --- common attacks ---
    C('gull', 'Gull Strike', 1, 'Attack', 'Common', 1, 'Deal 4 twice.', { dmg: 4, hits: 2 }, { dmg: 5 }),
    C('hook', 'Cargo Hook', 1, 'Attack', 'Common', -1, 'Deal 7. Apply 1 Weak.', { dmg: 7, weak: 1 }, { dmg: 10 }),
    C('splash', 'Bilge Splash', 1, 'Attack', 'Common', 2, 'Deal 4 to ALL enemies. Apply 2 Brine to all.', { dmg: 4, all: 1, brine: 2 }, { dmg: 6, brine: 3 }),
    C('anchor', 'Drop Anchor', 2, 'Attack', 'Common', -2, 'Deal 13. <b>Ebb:</b> gain 6 Block.', { dmg: 13, ebbBlock: 6 }, { dmg: 17 }),
    C('net', 'Fishing Net', 1, 'Attack', 'Common', -1, 'Deal 5. Apply 2 Vulnerable.', { dmg: 5, vuln: 2 }, { vuln: 3, dmg: 7 }),
    C('oar', 'Oar Swing', 1, 'Attack', 'Common', 0, 'Deal 8. <b>Slack:</b> gain 1 Energy.', { dmg: 8, slackEnergy: 1 }, { dmg: 11 }),
    C('spray', 'Salt Spray', 0, 'Attack', 'Common', 1, 'Deal 2. Apply 3 Brine.', { dmg: 2, brine: 3 }, { brine: 5 }),
    C('keel', 'Keel Ram', 2, 'Attack', 'Common', 2, 'Deal 11. <b>Flood:</b> deal 11 again.', { dmg: 11, floodRepeat: 1 }, { dmg: 14 }),
    // --- common skills ---
    C('knot', 'Sailor\u2019s Knot', 1, 'Skill', 'Common', -1, 'Gain 7 Block.', { block: 7 }, { block: 10 }),
    C('chart', 'Read the Chart', 1, 'Skill', 'Common', 0, 'Draw 2. <b>Slack:</b> draw 1 more.', { draw: 2, slackDraw: 1 }, { draw: 3 }),
    C('lantern', 'Storm Lantern', 1, 'Skill', 'Common', 1, 'Gain 5 Block. Apply 1 Weak to ALL.', { block: 5, weak: 1, all: 1 }, { block: 8 }),
    C('tidewait', 'Wait for the Tide', 0, 'Skill', 'Common', -2, 'Gain 4 Block. Exhaust.', { block: 4, exhaust: 1 }, { block: 7 }),
    C('ration', 'Salt Rations', 1, 'Skill', 'Common', 0, 'Heal 4. Exhaust.', { heal: 4, exhaust: 1 }, { heal: 7 }),
    C('row', 'Row Harder', 0, 'Skill', 'Common', 1, 'Gain 1 Energy. Exhaust.', { energy: 1, exhaust: 1 }, { energy: 2 }),
    C('ink', 'Ink the Ledger', 1, 'Skill', 'Common', -1, 'Apply 3 Brine and 1 Vulnerable.', { brine: 3, vuln: 1 }, { brine: 5 }),
    C('brace', 'Brace the Hull', 2, 'Skill', 'Common', -2, 'Gain 13 Block.', { block: 13 }, { block: 17 }),
    // --- uncommon attacks ---
    C('harpoon', 'Harpoon Line', 1, 'Attack', 'Uncommon', 1, 'Deal 6. If Brine is on the target, deal 6 more.', { dmg: 6, brineBonus: 6 }, { dmg: 8, brineBonus: 8 }),
    C('riptide', 'Riptide', 2, 'Attack', 'Uncommon', 2, 'Deal 8 to ALL. <b>Flood:</b> +6 to all.', { dmg: 8, all: 1, floodDmg: 6 }, { dmg: 11 }),
    C('undertow', 'Undertow', 1, 'Attack', 'Uncommon', -2, 'Deal 9. <b>Ebb:</b> apply 2 Weak.', { dmg: 9, ebbWeak: 2 }, { dmg: 12 }),
    C('cannon', 'Signal Cannon', 2, 'Attack', 'Uncommon', 0, 'Deal 16. <b>Slack:</b> costs 0 next time — draw 1.', { dmg: 16, slackDraw: 1 }, { dmg: 21 }),
    C('sabre', 'Customs Sabre', 1, 'Attack', 'Uncommon', 1, 'Deal 5. Gain Strength equal to the tide (min 0).', { dmg: 5, tideStrength: 1 }, { dmg: 8 }),
    C('whirl', 'Whirlpool', 2, 'Attack', 'Uncommon', -1, 'Deal 3 to ALL, three times.', { dmg: 3, hits: 3, all: 1 }, { dmg: 4 }),
    C('boarding', 'Boarding Party', 2, 'Attack', 'Uncommon', 2, 'Deal 7 twice. <b>Flow:</b> a third hit.', { dmg: 7, hits: 2, flowHit: 1 }, { dmg: 9 }),
    C('tar', 'Tar and Feathers', 1, 'Attack', 'Uncommon', -1, 'Deal 6. Apply 2 Weak and 2 Vulnerable.', { dmg: 6, weak: 2, vuln: 2 }, { dmg: 9 }),
    // --- uncommon skills & powers ---
    C('current', 'Ride the Current', 1, 'Skill', 'Uncommon', 2, 'Draw 2. Gain 1 Energy if tide is Flow or Flood.', { draw: 2, flowEnergy: 1 }, { draw: 3 }),
    C('sails', 'Full Sails', 1, 'Power', 'Uncommon', 1, 'At the start of your turn, gain 3 Block.', { power: 'sails' }, { powerAmt: 5 }),
    C('compass', 'Brass Compass', 1, 'Power', 'Uncommon', 0, 'Whenever the tide hits Slack, draw 1.', { power: 'compass' }, { draw: 1 }),
    C('ballast', 'Iron Ballast', 1, 'Power', 'Uncommon', -1, 'Gain 2 Strength while the tide is Ebb or Slack.', { power: 'ballast' }, { powerAmt: 3 }),
    C('fog', 'Harbour Fog', 1, 'Skill', 'Uncommon', -2, 'Gain 6 Block. Apply 2 Weak to ALL.', { block: 6, weak: 2, all: 1 }, { block: 9 }),
    C('salvage', 'Salvage Rights', 1, 'Skill', 'Uncommon', 0, 'Gain 12 gold. Draw 1. Exhaust.', { gold: 12, draw: 1, exhaust: 1 }, { gold: 20 }),
    C('secondwind', 'Second Wind', 2, 'Skill', 'Uncommon', -1, 'Heal 8. Gain 8 Block. Exhaust.', { heal: 8, block: 8, exhaust: 1 }, { heal: 12, block: 11 }),
    C('crosswind', 'Crosswind', 0, 'Skill', 'Uncommon', 2, 'Move the tide +2 without playing for effect. Draw 1.', { draw: 1 }, { draw: 2 }),
    C('lowwater', 'Low Water', 0, 'Skill', 'Uncommon', -2, 'Move the tide \u22122. Gain 5 Block.', { block: 5 }, { block: 8 }),
    // --- rare ---
    C('leviathan', 'Call the Leviathan', 3, 'Attack', 'Rare', 2, 'Deal 24 to ALL. <b>Flood:</b> apply 6 Brine to all.', { dmg: 24, all: 1, floodBrine: 6 }, { dmg: 32 }),
    C('maelstrom', 'Maelstrom Ledger', 2, 'Power', 'Rare', 1, 'Every card you play also applies 1 Brine to ALL enemies.', { power: 'maelstrom' }, { powerAmt: 2 }),
    C('tideking', 'The Tide King\u2019s Due', 2, 'Attack', 'Rare', 0, 'Deal 10 plus 4 for each point of tide, either way.', { dmg: 10, tideScale: 4 }, { dmg: 14, tideScale: 5 }),
    C('drydock', 'Dry Dock', 2, 'Skill', 'Rare', -2, 'Gain 18 Block. Heal 6. Exhaust.', { block: 18, heal: 6, exhaust: 1 }, { block: 24, heal: 9 }),
    C('goldentide', 'Golden Tide', 1, 'Power', 'Rare', 2, 'Gain 1 extra Energy each turn while tide is Flow or Flood.', { power: 'goldentide' }, { draw: 1 }),
    C('finalaudit', 'Final Audit', 2, 'Attack', 'Rare', -1, 'Deal 12. Double the target\u2019s Brine, then it takes that much again.', { dmg: 12, doubleBrine: 1 }, { dmg: 16 }),
    C('stormledger', 'Storm Ledger', 2, 'Power', 'Rare', 0, 'At the start of your turn, deal 4 to ALL enemies.', { power: 'storm' }, { powerAmt: 6 }),
    C('moonpull', 'Moonpull', 1, 'Skill', 'Rare', 0, 'Set the tide to Flood or Ebb — whichever helps: gain 2 Strength and draw 2.', { str: 2, draw: 2, moonpull: 1 }, { str: 3, draw: 3 }),
  ];
  TL.CARD = {};
  TL.CARDS.forEach(c => { TL.CARD[c.id] = c; });
  TL.STARTER_DECK = ['cut', 'cut', 'cut', 'cut', 'guard', 'guard', 'guard', 'guard', 'entry', 'balance'];
  TL.phaseOf = function (tide) {
    if (tide <= -1) return 'Ebb';
    if (tide === 0) return 'Slack';
    if (tide <= 2) return 'Flow';
    return 'Flood';
  };
  // A deck entry is {id, up} so upgrades travel with the card.
  TL.cardName = e => TL.CARD[e.id].name + (e.up ? '+' : '');
  TL.cardFx = e => Object.assign({}, TL.CARD[e.id].fx, e.up ? TL.CARD[e.id].up : {});
})();

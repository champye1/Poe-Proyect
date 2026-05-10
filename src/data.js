// ─── Constants extracted from POEMarketTracker.jsx ───────────────────────────

// Ligas disponibles — la liga actual es Mirage (3.28, hasta ~julio 2026)
// Nombres exactos que acepta la API de poe.ninja
export const LEAGUES = [
  'Mirage',            // ← Liga activa actual (3.28)
  'Hardcore Mirage',
  'Standard',          // Liga permanente — siempre tiene datos
  'Hardcore',
  'StandardSSF',
  'HardcoreSSF',
];

// Tipos únicos que se agregan en la vista "Todos los Únicos"
export const UNIQUE_ITEM_TYPES = ['UniqueWeapon','UniqueArmour','UniqueAccessory','UniqueFlask','UniqueJewel','UniqueMap','UniqueFragment'];

export const ECONOMY_TYPES = [
  // ── Vista combinada ──
  { value: 'AllUniques',      label: '★ Todos los Únicos', isCurrency: false },
  // ── Currency (endpoint currencyoverview) ──
  { value: 'Currency',        label: 'Currency',          isCurrency: true  },
  { value: 'Fragment',        label: 'Fragment',          isCurrency: true  },
  // ── Unique items (endpoint itemoverview) ──
  { value: 'UniqueWeapon',    label: 'Unique Weapon',     isCurrency: false },
  { value: 'UniqueArmour',    label: 'Unique Armour',     isCurrency: false },
  { value: 'UniqueAccessory', label: 'Unique Accessory',  isCurrency: false },
  { value: 'UniqueFlask',     label: 'Unique Flask',      isCurrency: false },
  { value: 'UniqueJewel',     label: 'Unique Jewel',      isCurrency: false },
  { value: 'UniqueMap',       label: 'Unique Map',        isCurrency: false },
  { value: 'UniqueFragment',  label: 'Unique Fragment',   isCurrency: false },
  // ── Gems ──
  { value: 'SkillGem',        label: 'Skill Gem',         isCurrency: false },
  // ── Cards & Content ──
  { value: 'DivinationCard',  label: 'Divination Card',   isCurrency: false },
  { value: 'Scarab',          label: 'Scarab',            isCurrency: false },
  { value: 'Invitation',      label: 'Invitation',        isCurrency: false },
  // ── Crafting currency ──
  { value: 'Fossil',          label: 'Fossil',            isCurrency: false },
  { value: 'Resonator',       label: 'Resonator',         isCurrency: false },
  { value: 'Essence',         label: 'Essence',           isCurrency: false },
  { value: 'Oil',             label: 'Oil',               isCurrency: false },
  { value: 'Catalyst',        label: 'Catalyst',          isCurrency: false },
  // ── Maps ──
  { value: 'Map',             label: 'Map',               isCurrency: false },
  { value: 'BlightedMap',     label: 'Blighted Map',      isCurrency: false },
  // ── Other league content ──
  { value: 'DeliriumOrb',     label: 'Delirium Orb',      isCurrency: false },
  { value: 'Beast',           label: 'Beast',             isCurrency: false },
  { value: 'Memory',          label: 'Memory',            isCurrency: false },
  { value: 'KalguuranRune',   label: 'Kalguuran Rune',    isCurrency: false },
];

export const CLASSES = ['All', 'Witch', 'Ranger', 'Duelist', 'Marauder', 'Templar', 'Shadow', 'Scion'];

export const INFLUENCES = ['Normal', 'Elder', 'Shaper', 'Crusader', 'Redeemer', 'Hunter', 'Warlord', 'Veiled', 'Fractured'];

export const INFLUENCE_META = {
  Elder:    { bg: '#1e3a8a', text: '#93c5fd',  border: '#3b82f6', option: 'elder'    },
  Shaper:   { bg: '#4c1d95', text: '#d8b4fe',  border: '#8b5cf6', option: 'shaper'   },
  Crusader: { bg: '#1e40af', text: '#bfdbfe',  border: '#60a5fa', option: 'crusader' },
  Redeemer: { bg: '#7f1d1d', text: '#fca5a5',  border: '#ef4444', option: 'redeemer' },
  Hunter:   { bg: '#14532d', text: '#86efac',  border: '#22c55e', option: 'hunter'   },
  Warlord:  { bg: '#713f12', text: '#fde68a',  border: '#f59e0b', option: 'warlord'  },
  Veiled:   { bg: '#1e293b', text: '#cbd5e1',  border: '#94a3b8', option: 'veiled'   },
  Fractured:{ bg: '#78350f', text: '#fde68a',  border: '#d97706', option: 'fractured'},
  Normal:   { bg: '#1f2937', text: '#9ca3af',  border: '#6b7280', option: 'normal'   },
};

export const MOD_ITEM_TYPES = ['Todos', 'Weapons', 'Helmets', 'Gloves', 'Boots', 'Body Armour', 'Rings', 'Amulets', 'Shields'];

// Mapeo de tipo de item a categoría de poe.trade (para filtrar en la búsqueda)
export const ITEM_CATEGORY_MAP = {
  Helmets:       'armour.helmet',
  Gloves:        'armour.gloves',
  Boots:         'armour.boots',
  'Body Armour': 'armour.chest',
  Shields:       'armour.shield',
  Rings:         'accessory.ring',
  Amulets:       'accessory.amulet',
  Weapons:       'weapon',
};

// ─── Curated mod database — stat IDs verificados contra poe.trade API ────────
// minValue = valor mínimo T1 | minValueT2 = valor mínimo T2 (null = stat de rango doble o booleano)
export const MODS_DB = {
  Weapons: {
    Normal: [
      { name: '% increased Physical Damage',        tier: 'T1', avgChaos: 200, statId: 'explicit.stat_1940865751', listings: 2840, minValue: 155, minValueT2: 120 },
      { name: '% increased Attack Speed',           tier: 'T1', avgChaos: 160, statId: 'explicit.stat_210067635',  listings: 3120, minValue: 20,  minValueT2: 16  },
      { name: '% increased Critical Strike Chance', tier: 'T1', avgChaos: 140, statId: 'explicit.stat_2375316951', listings: 2680, minValue: 35,  minValueT2: 27  },
      { name: 'Adds # to # Physical Damage',        tier: 'T1', avgChaos: 130, statId: 'explicit.stat_1085446536', listings: 1950 },
      { name: '+#% to Critical Strike Multiplier',  tier: 'T1', avgChaos: 120, statId: 'explicit.stat_3556824919', listings: 1780, minValue: 40,  minValueT2: 35  },
      { name: '% increased Spell Damage',           tier: 'T1', avgChaos: 110, statId: 'explicit.stat_2974417149', listings: 2300, minValue: 55,  minValueT2: 45  },
      { name: '% increased Physical Damage',        tier: 'T2', avgChaos:  90, statId: 'explicit.stat_1940865751', listings: 4200, minValue: 120, minValueT2: 90  },
      { name: '% increased Attack Speed',           tier: 'T2', avgChaos:  70, statId: 'explicit.stat_210067635',  listings: 5100, minValue: 16,  minValueT2: 13  },
      { name: 'Adds # to # Fire Damage',            tier: 'T1', avgChaos:  80, statId: 'explicit.stat_709508406',  listings: 2100 },
      { name: 'Adds # to # Lightning Damage',       tier: 'T1', avgChaos:  75, statId: 'explicit.stat_3336890334', listings: 1980 },
    ],
    Elder: [
      { name: '#% chance to deal Double Damage', tier: 'T1', avgChaos: 450, statId: 'explicit.stat_1172810729', listings: 380, minValue: 15, minValueT2: 10 },
    ],
    Shaper: [
      { name: "Hits can't be Evaded",                               tier: 'T1', avgChaos: 800, statId: 'explicit.stat_4126210832', listings: 120 },
      { name: '% increased Damage with Ailments from Attack Skills', tier: 'T1', avgChaos: 380, statId: 'explicit.stat_2264517861', listings: 290, minValue: 20, minValueT2: 14 },
    ],
    Crusader: [
      { name: '% increased Elemental Damage with Attack Skills', tier: 'T1', avgChaos: 260, statId: 'explicit.stat_387439868',  listings: 450, minValue: 40, minValueT2: 30 },
      { name: 'Gain # Rage on Melee Hit',                        tier: 'T1', avgChaos: 190, statId: 'explicit.stat_2709367754', listings: 380, minValue: 3,  minValueT2: 2  },
    ],
    Hunter: [
      { name: '% of Physical Damage Converted to Chaos Damage', tier: 'T1', avgChaos: 600, statId: 'explicit.stat_490098963', listings: 180, minValue: 40, minValueT2: 30 },
    ],
    Redeemer: [
      { name: 'Attacks with this Weapon Penetrate #% Elemental Resistances', tier: 'T1', avgChaos: 400, statId: 'explicit.stat_4064396395', listings: 220, minValue: 16, minValueT2: 12 },
    ],
    Warlord: [
      { name: '#% of Physical Attack Damage Leeched as Life', tier: 'T1', avgChaos: 280, statId: 'explicit.stat_3593843976', listings: 380 },
    ],
    Veiled: [
      { name: '+# to Level of Socketed Melee Gems', tier: 'T1', avgChaos: 200, statId: 'explicit.stat_829382474', listings: 280, minValue: 1 },
    ],
    Fractured: [
      { name: '% increased Physical Damage (Fractured)', tier: 'T1', avgChaos: 350, statId: 'explicit.stat_1940865751', listings: 320, minValue: 155, minValueT2: 120 },
    ],
  },
  Helmets: {
    Normal: [
      { name: '+# to maximum Life',              tier: 'T1', avgChaos: 120, statId: 'explicit.stat_3299347043', listings: 5200, minValue: 80,  minValueT2: 70  },
      { name: '+# to maximum Energy Shield',     tier: 'T1', avgChaos: 100, statId: 'explicit.stat_4015621042', listings: 4100, minValue: 70,  minValueT2: 60  },
      { name: '+#% to all Elemental Resistances',tier: 'T1', avgChaos:  95, statId: 'explicit.stat_2063695047', listings: 4800, minValue: 36,  minValueT2: 30  },
      { name: '#% increased Armour',             tier: 'T1', avgChaos:  60, statId: 'explicit.stat_1062208444', listings: 3200, minValue: 100, minValueT2: 80  },
      { name: '+# to maximum Life',              tier: 'T2', avgChaos:  55, statId: 'explicit.stat_3299347043', listings: 7800, minValue: 70,  minValueT2: 60  },
    ],
    Elder: [
      { name: 'Socketed Gems are Supported by Level # Faster Casting', tier: 'T1', avgChaos: 350, statId: 'explicit.stat_3885634897', listings: 480, minValue: 18, minValueT2: 16 },
      { name: '#% increased Cooldown Recovery Rate',                    tier: 'T1', avgChaos: 280, statId: 'explicit.stat_1004011302', listings: 320, minValue: 20, minValueT2: 16 },
    ],
    Shaper: [
      { name: 'Socketed Gems are Supported by Level # Concentrated Effect', tier: 'T1', avgChaos: 400, statId: 'explicit.stat_2388360415', listings: 280, minValue: 18, minValueT2: 16 },
      { name: '+#% to Critical Strike Multiplier for Spell Damage',         tier: 'T1', avgChaos: 300, statId: 'explicit.stat_274716455',  listings: 350, minValue: 40, minValueT2: 35 },
    ],
    Hunter: [
      { name: '#% chance to Suppress Spell Damage', tier: 'T1', avgChaos: 180, statId: 'explicit.stat_3680664274', listings: 620, minValue: 20, minValueT2: 15 },
    ],
    Crusader: [
      { name: '#% increased Effect of your Curses', tier: 'T1', avgChaos: 220, statId: 'explicit.stat_2353576063', listings: 410, minValue: 25, minValueT2: 20 },
    ],
    Warlord: [
      { name: 'Adds # to # Fire Damage to Attacks', tier: 'T1', avgChaos: 160, statId: 'explicit.stat_1573130764', listings: 580 },
    ],
    Redeemer: [
      { name: '#% increased Mana Regeneration Rate', tier: 'T1', avgChaos: 130, statId: 'explicit.stat_789117908', listings: 640, minValue: 60, minValueT2: 45 },
    ],
    Fractured: [
      { name: '+# to maximum Life (Fractured)', tier: 'T1', avgChaos: 200, statId: 'explicit.stat_3299347043', listings: 350, minValue: 80, minValueT2: 70 },
    ],
  },
  Gloves: {
    Normal: [
      { name: '+# to maximum Life',               tier: 'T1', avgChaos: 100, statId: 'explicit.stat_3299347043', listings: 4800, minValue: 70, minValueT2: 60 },
      { name: '+#% to all Elemental Resistances', tier: 'T1', avgChaos:  90, statId: 'explicit.stat_2063695047', listings: 4200, minValue: 36, minValueT2: 30 },
      { name: 'Adds # to # Physical Damage',      tier: 'T1', avgChaos:  80, statId: 'explicit.stat_1085446536', listings: 3100 },
      { name: '% increased Attack Speed',         tier: 'T1', avgChaos:  70, statId: 'explicit.stat_210067635',  listings: 2800, minValue: 17, minValueT2: 13 },
    ],
    Elder: [
      { name: 'Nearby Enemies are Hindered, with #% reduced Movement Speed', tier: 'T1', avgChaos: 200, statId: 'explicit.stat_607839150', listings: 350, minValue: 15, minValueT2: 10 },
    ],
    Shaper: [
      { name: 'Curse Enemies with Vulnerability on Hit', tier: 'T1', avgChaos: 380, statId: 'explicit.stat_3967845372', listings: 290 },
    ],
    Hunter: [
      { name: 'Adds # to # Chaos Damage to Attacks', tier: 'T1', avgChaos: 300, statId: 'explicit.stat_674553446', listings: 320 },
    ],
    Warlord: [
      { name: '#% of Physical Attack Damage Leeched as Life', tier: 'T1', avgChaos: 200, statId: 'explicit.stat_3593843976', listings: 420 },
    ],
    Redeemer: [
      { name: 'Adds # to # Cold Damage to Attacks', tier: 'T1', avgChaos: 150, statId: 'explicit.stat_4067062424', listings: 480 },
    ],
    Crusader: [
      { name: '#% increased Effect of your Curses', tier: 'T1', avgChaos: 170, statId: 'explicit.stat_2353576063', listings: 390, minValue: 25, minValueT2: 20 },
    ],
  },
  Boots: {
    Normal: [
      { name: '+# to maximum Life',               tier: 'T1', avgChaos: 100, statId: 'explicit.stat_3299347043', listings: 4500, minValue: 70, minValueT2: 60 },
      { name: '#% increased Movement Speed',      tier: 'T1', avgChaos: 120, statId: 'explicit.stat_2250533757', listings: 5800, minValue: 30, minValueT2: 25 },
      { name: '+#% to all Elemental Resistances', tier: 'T1', avgChaos:  90, statId: 'explicit.stat_2063695047', listings: 4100, minValue: 36, minValueT2: 30 },
      { name: '+# to maximum Energy Shield',      tier: 'T1', avgChaos:  80, statId: 'explicit.stat_4015621042', listings: 3200, minValue: 60, minValueT2: 50 },
    ],
    Elder: [
      { name: "You have Phasing if you've Killed Recently", tier: 'T1', avgChaos: 250, statId: 'explicit.stat_3489372920', listings: 310 },
    ],
    Shaper: [
      { name: 'Regenerate #% of Life per second if you have been Hit Recently', tier: 'T1', avgChaos: 280, statId: 'explicit.stat_2201614328', listings: 340, minValue: 3 },
    ],
    Crusader: [
      { name: 'Melee Hits Fortify', tier: 'T1', avgChaos: 300, statId: 'explicit.stat_1166417447', listings: 280 },
    ],
    Hunter: [
      { name: 'You gain an Endurance Charge on Kill', tier: 'T1', avgChaos: 180, statId: 'explicit.stat_2064503808', listings: 420 },
    ],
    Warlord: [
      { name: '#% increased Stun and Block Recovery', tier: 'T1', avgChaos: 130, statId: 'explicit.stat_2511217560', listings: 560, minValue: 36, minValueT2: 31 },
    ],
    Redeemer: [
      { name: '#% increased Movement Speed', tier: 'T1', avgChaos: 200, statId: 'explicit.stat_2250533757', listings: 380, minValue: 30, minValueT2: 25 },
    ],
    Fractured: [
      { name: '#% increased Movement Speed (Fractured)', tier: 'T1', avgChaos: 220, statId: 'explicit.stat_2250533757', listings: 280, minValue: 30, minValueT2: 25 },
    ],
  },
  'Body Armour': {
    Normal: [
      { name: '+# to maximum Life',          tier: 'T1', avgChaos: 150, statId: 'explicit.stat_3299347043', listings: 6800, minValue: 90,  minValueT2: 80  },
      { name: '+# to maximum Energy Shield', tier: 'T1', avgChaos: 130, statId: 'explicit.stat_4015621042', listings: 5200, minValue: 90,  minValueT2: 75  },
      { name: '#% increased Armour',         tier: 'T1', avgChaos:  80, statId: 'explicit.stat_1062208444', listings: 4200, minValue: 120, minValueT2: 100 },
      { name: '#% increased Evasion Rating', tier: 'T1', avgChaos:  70, statId: 'explicit.stat_2144192099', listings: 3800, minValue: 120, minValueT2: 100 },
    ],
    Elder: [
      { name: 'Minions have #% increased maximum Life', tier: 'T1', avgChaos: 500, statId: 'explicit.stat_770672621', listings: 280, minValue: 20, minValueT2: 16 },
    ],
    Shaper: [
      { name: '#% increased Mana Reservation Efficiency of Skills', tier: 'T1', avgChaos: 600, statId: 'explicit.stat_4237190083', listings: 180, minValue: 8, minValueT2: 6 },
      { name: 'Recover #% of Life on Kill',              tier: 'T1', avgChaos: 280, statId: 'explicit.stat_2023107756', listings: 320 },
    ],
    Crusader: [
      { name: 'Regenerate #% of Life per second', tier: 'T1', avgChaos: 200, statId: 'explicit.stat_836936635', listings: 420 },
    ],
    Warlord: [
      { name: 'Gain #% of Maximum Life as Extra Maximum Energy Shield', tier: 'T1', avgChaos: 400, statId: 'explicit.stat_67280387', listings: 250, minValue: 10, minValueT2: 7 },
    ],
    Redeemer: [
      { name: '#% of Damage taken Recouped as Life', tier: 'T1', avgChaos: 350, statId: 'explicit.stat_1444556985', listings: 310, minValue: 10, minValueT2: 7 },
    ],
    Hunter: [
      { name: '#% chance to Suppress Spell Damage', tier: 'T1', avgChaos: 250, statId: 'explicit.stat_3680664274', listings: 480, minValue: 20, minValueT2: 15 },
    ],
    Fractured: [
      { name: '+# to maximum Life (Fractured)', tier: 'T1', avgChaos: 250, statId: 'explicit.stat_3299347043', listings: 300, minValue: 90, minValueT2: 80 },
    ],
  },
  Rings: {
    Normal: [
      { name: '+# to maximum Life',               tier: 'T1', avgChaos: 140, statId: 'explicit.stat_3299347043', listings: 5800, minValue: 70, minValueT2: 60 },
      { name: '+#% to all Elemental Resistances', tier: 'T1', avgChaos: 120, statId: 'explicit.stat_2063695047', listings: 5200, minValue: 36, minValueT2: 30 },
      { name: 'Adds # to # Physical Damage',      tier: 'T1', avgChaos: 100, statId: 'explicit.stat_1085446536', listings: 4100 },
      { name: '+# to Intelligence',               tier: 'T1', avgChaos:  80, statId: 'explicit.stat_328541901',  listings: 3800, minValue: 30, minValueT2: 25 },
      { name: '+#% to Fire Resistance',           tier: 'T1', avgChaos:  60, statId: 'explicit.stat_3372524247', listings: 6200, minValue: 40, minValueT2: 34 },
    ],
    Elder: [
      { name: 'Regenerate # Mana per second', tier: 'T1', avgChaos: 180, statId: 'explicit.stat_4291461939', listings: 420, minValue: 5, minValueT2: 3 },
    ],
    Crusader: [
      { name: '+# to Level of all Skill Gems', tier: 'T1', avgChaos: 800, statId: 'explicit.stat_4283407333', listings: 120, minValue: 1 },
    ],
    Hunter: [
      { name: 'Adds # to # Chaos Damage to Attacks', tier: 'T1', avgChaos: 250, statId: 'explicit.stat_674553446', listings: 340 },
    ],
    Warlord: [
      { name: "#% increased Damage if you've Killed Recently", tier: 'T1', avgChaos: 200, statId: 'explicit.stat_1072119541', listings: 380, minValue: 30, minValueT2: 20 },
    ],
    Redeemer: [
      { name: 'Adds # to # Cold Damage to Attacks', tier: 'T1', avgChaos: 160, statId: 'explicit.stat_4067062424', listings: 460 },
    ],
    Shaper: [
      { name: '#% increased Attack Speed', tier: 'T1', avgChaos: 300, statId: 'explicit.stat_210067635', listings: 180, minValue: 12, minValueT2: 9 },
    ],
  },
  Amulets: {
    Normal: [
      { name: '+# to maximum Life',                              tier: 'T1', avgChaos: 160, statId: 'explicit.stat_3299347043', listings: 5400, minValue: 70, minValueT2: 60 },
      { name: '+#% to all Elemental Resistances',               tier: 'T1', avgChaos: 130, statId: 'explicit.stat_2063695047', listings: 4800, minValue: 36, minValueT2: 30 },
      { name: '+# to Intelligence',                             tier: 'T1', avgChaos: 100, statId: 'explicit.stat_328541901',  listings: 4200, minValue: 30, minValueT2: 25 },
      { name: '+#% to Global Critical Strike Multiplier',      tier: 'T1', avgChaos: 200, statId: 'explicit.stat_3556824919', listings: 3100, minValue: 40, minValueT2: 35 },
      { name: '+# to Strength',                                 tier: 'T1', avgChaos:  80, statId: 'explicit.stat_4080418628', listings: 3800, minValue: 30, minValueT2: 25 },
    ],
    Elder: [
      { name: '#% chance to deal Triple Damage', tier: 'T1', avgChaos: 600, statId: 'explicit.stat_2445189705', listings: 150, minValue: 10, minValueT2: 7 },
    ],
    Shaper: [
      { name: 'Gain #% of Physical Damage as Extra Chaos Damage', tier: 'T1', avgChaos: 700, statId: 'explicit.stat_3319896421', listings: 130, minValue: 10, minValueT2: 7 },
    ],
    Hunter: [
      { name: '#% increased Damage with Poison', tier: 'T1', avgChaos: 900, statId: 'explicit.stat_1290399200', listings: 90, minValue: 30, minValueT2: 22 },
    ],
    Crusader: [
      { name: '+# to Level of all Intelligence Skill Gems', tier: 'T1', avgChaos: 700, statId: 'explicit.stat_493812998', listings: 140, minValue: 1 },
    ],
    Warlord: [
      { name: '#% increased Elemental Damage', tier: 'T1', avgChaos: 300, statId: 'explicit.stat_3141070085', listings: 320, minValue: 40, minValueT2: 30 },
    ],
    Redeemer: [
      { name: 'Non-Channelling Skills have -# to Total Mana Cost', tier: 'T1', avgChaos: 400, statId: 'explicit.stat_677564538', listings: 240, minValue: 7, minValueT2: 5 },
    ],
    Veiled: [
      { name: '+# to Level of all Skill Gems', tier: 'T1', avgChaos: 600, statId: 'explicit.stat_4283407333', listings: 160, minValue: 1 },
    ],
  },
  Shields: {
    Normal: [
      { name: '+# to maximum Life',               tier: 'T1', avgChaos: 110, statId: 'explicit.stat_3299347043', listings: 5100, minValue: 70, minValueT2: 60 },
      { name: '+# to maximum Energy Shield',      tier: 'T1', avgChaos: 130, statId: 'explicit.stat_4015621042', listings: 4800, minValue: 70, minValueT2: 60 },
      { name: '#% Chance to Block',               tier: 'T1', avgChaos: 150, statId: 'explicit.stat_2234021421', listings: 3900, minValue: 26, minValueT2: 23 },
      { name: '+#% to all Elemental Resistances', tier: 'T1', avgChaos:  90, statId: 'explicit.stat_2063695047', listings: 4200, minValue: 36, minValueT2: 30 },
    ],
    Elder: [
      { name: '+#% Chance to Block Spell Damage', tier: 'T1', avgChaos: 300, statId: 'explicit.stat_19803471', listings: 380, minValue: 8, minValueT2: 5 },
    ],
    Shaper: [
      { name: '+# to Level of Socketed AoE Gems', tier: 'T1', avgChaos: 350, statId: 'explicit.stat_2551600084', listings: 290, minValue: 1 },
    ],
    Crusader: [
      { name: '#% of Damage taken from Mana before Life', tier: 'T1', avgChaos: 400, statId: 'explicit.stat_458438597', listings: 210, minValue: 20, minValueT2: 16 },
    ],
    Hunter: [
      { name: '#% chance to Suppress Spell Damage', tier: 'T1', avgChaos: 250, statId: 'explicit.stat_3680664274', listings: 380, minValue: 20, minValueT2: 15 },
    ],
    Redeemer: [
      { name: '+# to maximum Energy Shield', tier: 'T1', avgChaos: 300, statId: 'explicit.stat_4015621042', listings: 280, minValue: 70, minValueT2: 60 },
    ],
    Warlord: [
      { name: '#% increased Armour and Energy Shield', tier: 'T1', avgChaos: 170, statId: 'explicit.stat_3321629045', listings: 450, minValue: 90, minValueT2: 70 },
    ],
  },
};

// ─── Meta Builds Database (Mirage 3.28 — Mayo 2026) ──────────────────────────
export const META_BUILDS = [
  {
    name: 'Lightning Arrow Deadeye', class: 'Ranger', asc: 'Deadeye', skill: 'Lightning Arrow', tier: 'S',
    notes: 'Top map clear, excelente league starter',
    gear: [
      { slot: 'Arco',       type: 'Weapons',     influence: 'Normal', notes: 'Atk Speed + Added Lightning' },
      { slot: 'Casco',      type: 'Helmets',     influence: 'Elder',  notes: 'Faster Casting o Conc. Effect' },
      { slot: 'Armadura',   type: 'Body Armour', influence: 'Hunter', notes: 'Suppress Spell Damage' },
      { slot: 'Guantes',    type: 'Gloves',      influence: 'Normal', notes: 'Life + Resistencias' },
      { slot: 'Botas',      type: 'Boots',       influence: 'Normal', notes: 'Move Speed + Life' },
      { slot: 'Anillo 1',   type: 'Rings',       influence: 'Elder',  notes: 'Mana Regen' },
      { slot: 'Anillo 2',   type: 'Rings',       influence: 'Normal', notes: 'Life + Resist' },
      { slot: 'Amuleto',    type: 'Amulets',     influence: 'Normal', notes: 'Crit Multi + Stats' },
    ],
  },
  {
    name: 'Spark Inquisitor', class: 'Templar', asc: 'Inquisitor', skill: 'Spark', tier: 'S',
    notes: 'Clear rapidísimo, escala muy bien',
    gear: [
      { slot: 'Varita',     type: 'Weapons',     influence: 'Shaper', notes: 'Spell Damage + Cast Speed' },
      { slot: 'Escudo',     type: 'Shields',     influence: 'Shaper', notes: 'Level AoE Gems + ES' },
      { slot: 'Casco',      type: 'Helmets',     influence: 'Shaper', notes: 'Conc. Effect Support' },
      { slot: 'Armadura',   type: 'Body Armour', influence: 'Shaper', notes: 'Mana Reservation Efficiency' },
      { slot: 'Guantes',    type: 'Gloves',      influence: 'Normal', notes: 'Cast Speed + Life' },
      { slot: 'Botas',      type: 'Boots',       influence: 'Normal', notes: 'Move Speed + Resist' },
      { slot: 'Anillo 1',   type: 'Rings',       influence: 'Normal', notes: 'Life + Mana' },
      { slot: 'Amuleto',    type: 'Amulets',     influence: 'Shaper', notes: 'Physical as Extra Chaos' },
    ],
  },
  {
    name: 'CoC Ice Spear Assassin', class: 'Shadow', asc: 'Assassin', skill: 'Cast on Crit', tier: 'S',
    notes: 'DPS extremo, build cara endgame',
    gear: [
      { slot: 'Daga',       type: 'Weapons',     influence: 'Normal', notes: 'Crit Chance + Crit Multi' },
      { slot: 'Escudo',     type: 'Shields',     influence: 'Elder',  notes: 'Spell Block + ES' },
      { slot: 'Casco',      type: 'Helmets',     influence: 'Elder',  notes: 'Faster Casting Support' },
      { slot: 'Armadura',   type: 'Body Armour', influence: 'Normal', notes: 'Max Energy Shield' },
      { slot: 'Guantes',    type: 'Gloves',      influence: 'Elder',  notes: 'Hinder + Added Phys' },
      { slot: 'Botas',      type: 'Boots',       influence: 'Normal', notes: 'Move Speed + Life' },
      { slot: 'Anillo 1',   type: 'Rings',       influence: 'Shaper', notes: 'Attack Speed' },
      { slot: 'Amuleto',    type: 'Amulets',     influence: 'Normal', notes: 'Crit Multi + Intel' },
    ],
  },
  {
    name: 'SRS Necromancer', class: 'Witch', asc: 'Necromancer', skill: 'Summon Raging Spirits', tier: 'A',
    notes: 'Muy tanky, bueno para bosses',
    gear: [
      { slot: 'Varita',     type: 'Weapons',     influence: 'Normal',  notes: 'Spell Damage + Cast Speed' },
      { slot: 'Escudo',     type: 'Shields',     influence: 'Elder',   notes: 'Block + Minion Life' },
      { slot: 'Casco',      type: 'Helmets',     influence: 'Elder',   notes: 'Minion Life o Faster Casting' },
      { slot: 'Armadura',   type: 'Body Armour', influence: 'Elder',   notes: 'Minion Max Life' },
      { slot: 'Guantes',    type: 'Gloves',      influence: 'Normal',  notes: 'Life + Resistencias' },
      { slot: 'Botas',      type: 'Boots',       influence: 'Normal',  notes: 'Move Speed + Resistencias' },
      { slot: 'Anillo 1',   type: 'Rings',       influence: 'Normal',  notes: 'Life + Resist' },
      { slot: 'Amuleto',    type: 'Amulets',     influence: 'Crusader',notes: '+1 Skill Gems Intel' },
    ],
  },
  {
    name: 'Toxic Rain Pathfinder', class: 'Ranger', asc: 'Pathfinder', skill: 'Toxic Rain', tier: 'A',
    notes: 'Smooth clear, escala con frascos',
    gear: [
      { slot: 'Arco',       type: 'Weapons',     influence: 'Hunter', notes: 'Chaos Damage Converted' },
      { slot: 'Casco',      type: 'Helmets',     influence: 'Normal', notes: 'Life + Evasion' },
      { slot: 'Armadura',   type: 'Body Armour', influence: 'Hunter', notes: 'Suppress + Evasion' },
      { slot: 'Guantes',    type: 'Gloves',      influence: 'Hunter', notes: 'Added Chaos Damage' },
      { slot: 'Botas',      type: 'Boots',       influence: 'Normal', notes: 'Move Speed + Life' },
      { slot: 'Anillo 1',   type: 'Rings',       influence: 'Hunter', notes: 'Added Chaos Damage' },
      { slot: 'Anillo 2',   type: 'Rings',       influence: 'Normal', notes: 'Life + Resist' },
      { slot: 'Amuleto',    type: 'Amulets',     influence: 'Hunter', notes: 'Damage with Poison' },
    ],
  },
  {
    name: 'RF Chieftain', class: 'Marauder', asc: 'Chieftain', skill: 'Righteous Fire', tier: 'A',
    notes: 'Muy tanky, bajo costo para empezar',
    gear: [
      { slot: 'Hacha',      type: 'Weapons',     influence: 'Warlord', notes: 'Life Leech + Added Fire' },
      { slot: 'Casco',      type: 'Helmets',     influence: 'Normal',  notes: 'Life + Armadura' },
      { slot: 'Armadura',   type: 'Body Armour', influence: 'Crusader',notes: 'Life Regen + Armadura' },
      { slot: 'Guantes',    type: 'Gloves',      influence: 'Warlord', notes: 'Life Leech + Added Fire' },
      { slot: 'Botas',      type: 'Boots',       influence: 'Normal',  notes: 'Move Speed + Life' },
      { slot: 'Anillo 1',   type: 'Rings',       influence: 'Warlord', notes: 'Increased Damage Killed' },
      { slot: 'Anillo 2',   type: 'Rings',       influence: 'Normal',  notes: 'Life + Resist' },
      { slot: 'Amuleto',    type: 'Amulets',     influence: 'Normal',  notes: 'Life + Elemental Resist' },
    ],
  },
  {
    name: 'Ice Nova Hierophant', class: 'Templar', asc: 'Hierophant', skill: 'Ice Nova', tier: 'A',
    notes: 'Fuerte single target + defensas',
    gear: [
      { slot: 'Varita',     type: 'Weapons',     influence: 'Shaper', notes: 'Spell Damage + Cast Speed' },
      { slot: 'Escudo',     type: 'Shields',     influence: 'Crusader',notes: 'Damage taken from Mana' },
      { slot: 'Casco',      type: 'Helmets',     influence: 'Shaper', notes: 'Crit Multi for Spells' },
      { slot: 'Armadura',   type: 'Body Armour', influence: 'Shaper', notes: 'Mana Reservation Efficiency' },
      { slot: 'Guantes',    type: 'Gloves',      influence: 'Normal', notes: 'ES + Cast Speed' },
      { slot: 'Botas',      type: 'Boots',       influence: 'Normal', notes: 'Move Speed + ES' },
      { slot: 'Anillo 1',   type: 'Rings',       influence: 'Normal', notes: 'Life/ES + Mana' },
      { slot: 'Amuleto',    type: 'Amulets',     influence: 'Crusader',notes: '+1 Intel Skill Gems' },
    ],
  },
  {
    name: 'Boneshatter Slayer', class: 'Duelist', asc: 'Slayer', skill: 'Boneshatter', tier: 'A',
    notes: 'Leech + Trauma stacking, divertido',
    gear: [
      { slot: 'Mazo',       type: 'Weapons',     influence: 'Warlord', notes: 'Phys Damage + Leech' },
      { slot: 'Casco',      type: 'Helmets',     influence: 'Normal',  notes: 'Life + Armadura' },
      { slot: 'Armadura',   type: 'Body Armour', influence: 'Warlord', notes: 'Life as Extra ES' },
      { slot: 'Guantes',    type: 'Gloves',      influence: 'Warlord', notes: 'Life Leech' },
      { slot: 'Botas',      type: 'Boots',       influence: 'Crusader',notes: 'Melee Hits Fortify' },
      { slot: 'Anillo 1',   type: 'Rings',       influence: 'Normal',  notes: 'Life + Phys Damage' },
      { slot: 'Anillo 2',   type: 'Rings',       influence: 'Normal',  notes: 'Life + Resist' },
      { slot: 'Amuleto',    type: 'Amulets',     influence: 'Normal',  notes: 'Strength + Life' },
    ],
  },
  {
    name: 'Hexblast Occultist', class: 'Witch', asc: 'Occultist', skill: 'Hexblast', tier: 'A',
    notes: 'Muy tanky con ES, chaos build',
    gear: [
      { slot: 'Varita',     type: 'Weapons',     influence: 'Shaper', notes: 'Spell Damage + Chaos' },
      { slot: 'Escudo',     type: 'Shields',     influence: 'Elder',  notes: 'Spell Block + ES' },
      { slot: 'Casco',      type: 'Helmets',     influence: 'Crusader',notes: 'Increased Curse Effect' },
      { slot: 'Armadura',   type: 'Body Armour', influence: 'Redeemer',notes: 'Damage Recouped as Life' },
      { slot: 'Guantes',    type: 'Gloves',      influence: 'Hunter', notes: 'Added Chaos to Attacks' },
      { slot: 'Botas',      type: 'Boots',       influence: 'Normal', notes: 'Move Speed + ES' },
      { slot: 'Anillo 1',   type: 'Rings',       influence: 'Hunter', notes: 'Added Chaos Damage' },
      { slot: 'Amuleto',    type: 'Amulets',     influence: 'Redeemer',notes: 'Non-Channel Mana Cost' },
    ],
  },
  {
    name: 'Seismic Trap Saboteur', class: 'Shadow', asc: 'Saboteur', skill: 'Seismic Trap', tier: 'A',
    notes: 'Excelente boss killer',
    gear: [
      { slot: 'Daga',       type: 'Weapons',     influence: 'Normal', notes: 'Phys Damage + Crit' },
      { slot: 'Escudo',     type: 'Shields',     influence: 'Normal', notes: 'Life + ES + Block' },
      { slot: 'Casco',      type: 'Helmets',     influence: 'Elder',  notes: 'Cooldown Recovery Rate' },
      { slot: 'Armadura',   type: 'Body Armour', influence: 'Hunter', notes: 'Suppress + Life' },
      { slot: 'Guantes',    type: 'Gloves',      influence: 'Normal', notes: 'Life + Added Phys' },
      { slot: 'Botas',      type: 'Boots',       influence: 'Hunter', notes: 'Endurance Charge on Kill' },
      { slot: 'Anillo 1',   type: 'Rings',       influence: 'Normal', notes: 'Life + Phys Damage' },
      { slot: 'Amuleto',    type: 'Amulets',     influence: 'Normal', notes: 'Crit Multi + Phys' },
    ],
  },
  {
    name: 'Lacerate Gladiator', class: 'Duelist', asc: 'Gladiator', skill: 'Lacerate', tier: 'B',
    notes: 'Bueno en contenido explotado, bleed',
    gear: [
      { slot: 'Espada',     type: 'Weapons',     influence: 'Redeemer',notes: 'Elemental Penetration' },
      { slot: 'Escudo',     type: 'Shields',     influence: 'Elder',   notes: 'Spell Block + Armadura' },
      { slot: 'Casco',      type: 'Helmets',     influence: 'Normal',  notes: 'Life + Armadura' },
      { slot: 'Armadura',   type: 'Body Armour', influence: 'Normal',  notes: 'Life + Armadura' },
      { slot: 'Guantes',    type: 'Gloves',      influence: 'Redeemer',notes: 'Added Cold Damage' },
      { slot: 'Botas',      type: 'Boots',       influence: 'Redeemer',notes: 'Move Speed (Redeemer)' },
      { slot: 'Anillo 1',   type: 'Rings',       influence: 'Normal',  notes: 'Life + Phys Damage' },
      { slot: 'Amuleto',    type: 'Amulets',     influence: 'Normal',  notes: 'Life + Elemental Damage' },
    ],
  },
  {
    name: 'Vaal Reap Trickster', class: 'Shadow', asc: 'Trickster', skill: 'Reap', tier: 'B',
    notes: 'Playstyle dinámico, buena movilidad',
    gear: [
      { slot: 'Guadaña',    type: 'Weapons',     influence: 'Elder',   notes: 'Double Damage Chance' },
      { slot: 'Escudo',     type: 'Shields',     influence: 'Hunter',  notes: 'Suppress + ES' },
      { slot: 'Casco',      type: 'Helmets',     influence: 'Hunter',  notes: 'Suppress Spell Damage' },
      { slot: 'Armadura',   type: 'Body Armour', influence: 'Redeemer',notes: 'Damage Recouped as Life' },
      { slot: 'Guantes',    type: 'Gloves',      influence: 'Normal',  notes: 'Life + Attack Speed' },
      { slot: 'Botas',      type: 'Boots',       influence: 'Normal',  notes: 'Move Speed + Evasion' },
      { slot: 'Anillo 1',   type: 'Rings',       influence: 'Normal',  notes: 'Life + Phys Damage' },
      { slot: 'Amuleto',    type: 'Amulets',     influence: 'Normal',  notes: 'Life + Crit' },
    ],
  },
];

export const CLASS_COLORS = {
  Witch: '#c084fc', Ranger: '#4ade80', Duelist: '#fbbf24',
  Marauder: '#f87171', Templar: '#c4b5fd', Shadow: '#94a3b8', Scion: '#fde68a',
};

// Veiled y Fractured no tienen misc_filter en poe.trade
export const UNSUPPORTED_TRADE_INFLUENCES = new Set(['Veiled', 'Fractured']);

// Influencias que poe.trade soporta como misc_filter
export const TRADE_INFLUENCE_KEYS = new Set(['elder', 'shaper', 'crusader', 'redeemer', 'hunter', 'warlord']);

// ─── Theme ────────────────────────────────────────────────────────────────────
export const T = {
  bg:          '#0a0a0f',
  bgCard:      '#0d1117',
  bgCardHover: '#111827',
  gold:        '#fbbf24',
  goldDark:    '#d97706',
  purple:      '#c084fc',
  red:         '#7f1d1d',
  redLight:    '#dc2626',
  green:       '#16a34a',
  greenLight:  '#4ade80',
  text:        '#e2e8f0',
  muted:       '#94a3b8',
  border:      'rgba(251,191,36,0.15)',
  borderHover: 'rgba(251,191,36,0.4)',
};

export const cinzel = "'Cinzel', serif";
export const rajdhani = "'Rajdhani', sans-serif";

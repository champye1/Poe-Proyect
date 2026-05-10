import { describe, it, expect } from 'vitest';
import { isRealStatId, getEffectiveMinValueForMod, buildItemQuery, buildModQuery, buildMultiModQuery } from '../utils.js';

describe('isRealStatId', () => {
  it('accepts valid stat IDs', () => {
    expect(isRealStatId('explicit.stat_3299347043')).toBe(true);
    expect(isRealStatId('explicit.stat_210067635')).toBe(true);
  });
  it('rejects invalid stat IDs', () => {
    expect(isRealStatId('explicit.stat_abc')).toBe(false);
    expect(isRealStatId('implicit.stat_123')).toBe(false);
    expect(isRealStatId('')).toBe(false);
  });
});

describe('getEffectiveMinValueForMod', () => {
  const mod = { minValue: 80, minValueT2: 70 };
  it('returns minValue for T1', () => expect(getEffectiveMinValueForMod(mod, 'T1')).toBe(80));
  it('returns minValueT2 for T2', () => expect(getEffectiveMinValueForMod(mod, 'T2')).toBe(70));
  it('returns null for any tier', () => expect(getEffectiveMinValueForMod(mod, 'any')).toBeNull());
  it('calculates T2 fallback when minValueT2 is missing', () => {
    const mod2 = { minValue: 100 };
    expect(getEffectiveMinValueForMod(mod2, 'T2')).toBe(78); // 100 * 0.78
  });
  it('calculates T3 value', () => {
    const mod3 = { minValue: 100, minValueT2: 78 };
    expect(getEffectiveMinValueForMod(mod3, 'T3')).toBe(Math.round(78 * 0.70));
  });
});

describe('buildItemQuery', () => {
  it('builds currency query', () => {
    const q = buildItemQuery('Chaos Orb', true, 1, 0);
    expect(q.query.type).toBe('Chaos Orb');
    expect(q.sort.price).toBe('asc');
  });
  it('builds unique item query', () => {
    const q = buildItemQuery('Headhunter', false, 5000, 20, true);
    expect(q.query.name).toBe('Headhunter');
    expect(q.query.filters.type_filters.filters.rarity.option).toBe('unique');
  });
  it('adds price filter for expensive items', () => {
    const q = buildItemQuery('Headhunter', false, 0, 50, false);
    expect(q.query.filters.trade_filters.filters.price.min).toBeGreaterThan(0);
  });
  it('builds simple cheap item query without price filter', () => {
    const q = buildItemQuery('Portal Scroll', false, 0.1, 0, false);
    expect(q.query.filters).toBeUndefined();
  });
});

describe('buildModQuery', () => {
  it('includes stat filter when statId is valid', () => {
    const q = buildModQuery('explicit.stat_3299347043', ['Normal'], 100, 'Helmets', 80, false, 240);
    expect(q.query.stats[0].filters[0].id).toBe('explicit.stat_3299347043');
    expect(q.query.stats[0].filters[0].value.min).toBe(80);
  });
  it('sets rarity to rare', () => {
    const q = buildModQuery('explicit.stat_3299347043', ['Normal'], 100, 'Todos', null, false, 240);
    expect(q.query.filters.type_filters.filters.rarity.option).toBe('rare');
  });
  it('adds category filter when useCategory=true and itemType is valid', () => {
    const q = buildModQuery('explicit.stat_3299347043', ['Normal'], 100, 'Helmets', null, true, 240);
    expect(q.query.filters.type_filters.filters.category.option).toBe('armour.helmet');
  });
  it('adds influence filter for elder items', () => {
    const q = buildModQuery('explicit.stat_3299347043', ['Elder'], 100, 'Todos', null, false, 240);
    expect(q.query.filters.misc_filters.filters.elder_item.option).toBe('true');
  });
});

describe('buildMultiModQuery', () => {
  const mods = [
    { statId: 'explicit.stat_3299347043', minValue: 80, minValueT2: 70 },
    { statId: 'explicit.stat_2063695047', minValue: 36, minValueT2: 30 },
  ];
  it('builds AND query with multiple stats', () => {
    const q = buildMultiModQuery(mods, 'T1', false, 'Todos');
    expect(q.query.stats[0].type).toBe('and');
    expect(q.query.stats[0].filters).toHaveLength(2);
  });
  it('returns null when no valid stat IDs', () => {
    const invalid = [{ statId: 'invalid', minValue: 1 }];
    expect(buildMultiModQuery(invalid, 'T1', false, 'Todos')).toBeNull();
  });
  it('applies T1 min values to each stat', () => {
    const q = buildMultiModQuery(mods, 'T1', false, 'Todos');
    expect(q.query.stats[0].filters[0].value.min).toBe(80);
  });
});

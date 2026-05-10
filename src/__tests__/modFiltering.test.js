import { describe, it, expect } from 'vitest';
import { MODS_DB } from '../data.js';

// Simulates the filtering logic from ModsSection's useMemo
function filterMods(itemType, influence, modSearch, modMinChaos) {
  const list = [];
  const collectFrom = (bucket, typeLabel) => {
    const inf = influence || 'Normal';
    (bucket[inf] || []).forEach(m => list.push({ ...m, influence: inf, itemTypeLabel: typeLabel }));
  };
  if (itemType === 'Todos') {
    Object.entries(MODS_DB).forEach(([type, bucket]) => collectFrom(bucket, type));
  } else {
    collectFrom(MODS_DB[itemType] || {}, itemType);
  }
  list.sort((a, b) => b.avgChaos - a.avgChaos);
  let result = list;
  if (modSearch.trim()) {
    const q = modSearch.trim().toLowerCase();
    result = result.filter(m => m.name.toLowerCase().includes(q));
  }
  if (modMinChaos > 0) {
    result = result.filter(m => m.avgChaos >= modMinChaos);
  }
  return result;
}

describe('Mod filtering — results are shown when searching', () => {
  it('returns mods when no filter is active', () => {
    const result = filterMods('Todos', 'Normal', '', 0);
    expect(result.length).toBeGreaterThan(0);
  });

  it('searching "Life" returns results', () => {
    const result = filterMods('Todos', 'Normal', 'Life', 0);
    expect(result.length).toBeGreaterThan(0);
    result.forEach(m => expect(m.name.toLowerCase()).toContain('life'));
  });

  it('searching "Physical" returns results', () => {
    const result = filterMods('Todos', 'Normal', 'Physical', 0);
    expect(result.length).toBeGreaterThan(0);
  });

  it('searching "Resistance" returns results', () => {
    const result = filterMods('Todos', 'Normal', 'Resistance', 0);
    expect(result.length).toBeGreaterThan(0);
  });

  it('filtering by minChaos=100 still returns results', () => {
    const result = filterMods('Todos', 'Normal', '', 100);
    expect(result.length).toBeGreaterThan(0);
    result.forEach(m => expect(m.avgChaos).toBeGreaterThanOrEqual(100));
  });

  it('filtering Helmets returns results', () => {
    const result = filterMods('Helmets', 'Normal', '', 0);
    expect(result.length).toBeGreaterThan(0);
  });

  it('filtering by Elder influence returns results', () => {
    const result = filterMods('Todos', 'Elder', '', 0);
    expect(result.length).toBeGreaterThan(0);
  });

  it('searching "Life" in Helmets returns results', () => {
    const result = filterMods('Helmets', 'Normal', 'Life', 0);
    expect(result.length).toBeGreaterThan(0);
  });

  it('minChaos too high returns empty (expected edge case)', () => {
    const result = filterMods('Todos', 'Normal', '', 99999);
    expect(result.length).toBe(0);
  });

  it('MODS_DB has all expected item types', () => {
    const types = Object.keys(MODS_DB);
    expect(types).toContain('Weapons');
    expect(types).toContain('Helmets');
    expect(types).toContain('Gloves');
    expect(types).toContain('Boots');
    expect(types).toContain('Body Armour');
    expect(types).toContain('Rings');
    expect(types).toContain('Amulets');
    expect(types).toContain('Shields');
  });

  it('results are sorted by avgChaos descending', () => {
    const result = filterMods('Todos', 'Normal', '', 0);
    for (let i = 0; i < result.length - 1; i++) {
      expect(result[i].avgChaos).toBeGreaterThanOrEqual(result[i + 1].avgChaos);
    }
  });
});

// ─── Pure utility functions extracted from POEMarketTracker.jsx ───────────────
import { INFLUENCE_META, TRADE_INFLUENCE_KEYS, ITEM_CATEGORY_MAP } from './data.js';

// Solo stat IDs reales tienen el formato explicit.stat_XXXXXXXX (solo dígitos)
export const isRealStatId = (id) => /^explicit\.stat_\d+$/.test(id);

// Calcula el minValue según tier — extraído para reuso en multi-mod
export function getEffectiveMinValueForMod(mod, searchTier) {
  if (searchTier === 'any') return null;
  if (searchTier === 'T1') return mod.minValue ?? null;
  if (searchTier === 'T2') {
    if (mod.minValueT2 != null) return mod.minValueT2;
    if (mod.minValue != null) return Math.round(mod.minValue * 0.78);
    return null;
  }
  const t2 = mod.minValueT2 ?? (mod.minValue != null ? Math.round(mod.minValue * 0.78) : null);
  return t2 != null ? Math.round(t2 * 0.70) : null;
}

export function buildItemQuery(itemName, isCurrency, chaosValue = 0, divineValue = 0, isUnique = false) {
  const status = { option: 'any' };
  if (isCurrency) {
    return { query: { type: itemName, status }, sort: { price: 'asc' } };
  }
  const query = { name: itemName, status };
  let priceMin = 0;
  if (divineValue >= 1) {
    priceMin = Math.max(1, Math.round(divineValue * 0.8));
  } else if (chaosValue >= 5) {
    priceMin = Math.max(1, Math.floor(chaosValue * 0.3));
  }
  const itemFilters = {};
  if (isUnique) {
    itemFilters.type_filters = { filters: { rarity: { option: 'unique' } } };
  }
  if (priceMin > 0) {
    itemFilters.trade_filters = { filters: { price: { min: priceMin } } };
  }
  if (Object.keys(itemFilters).length > 0) {
    query.filters = itemFilters;
  }
  return { query, sort: { price: 'asc' } };
}

export function buildModQuery(statId, influences, avgChaos = 0, itemType = 'Todos', minValue = null, useCategory = false, divineChaosRatio = 240) {
  const q = {
    query: { status: { option: 'any' } },
    sort: { price: 'asc' },
  };

  if (isRealStatId(statId)) {
    const statFilter = { id: statId, disabled: false };
    if (minValue != null) statFilter.value = { min: minValue };
    q.query.stats = [{ type: 'and', filters: [statFilter] }];
  }

  const filters = {};

  const divineAvg = avgChaos / divineChaosRatio;
  if (divineAvg >= 1) {
    filters.trade_filters = {
      filters: { price: { min: Math.max(1, Math.round(divineAvg * 0.8)) } },
    };
  } else if (avgChaos >= 20) {
    filters.trade_filters = {
      filters: { price: { min: Math.max(10, Math.floor(avgChaos * 0.25)) } },
    };
  }

  // Rareza: siempre rare (influencias no existen en magic/normal)
  // Categoría: opcional — solo cuando useCategory=true y existe mapeo para el tipo
  const typeFilterFields = { rarity: { option: 'rare' } };
  const category = ITEM_CATEGORY_MAP[itemType];
  if (useCategory && category) typeFilterFields.category = { option: category };
  filters.type_filters = { filters: typeFilterFields };

  // misc_filters: identified + influencia
  const miscFilters = {
    identified: { option: 'true' },
  };
  const infOpts = influences
    .map(i => INFLUENCE_META[i]?.option)
    .filter(opt => opt && TRADE_INFLUENCE_KEYS.has(opt));
  for (const opt of infOpts) miscFilters[`${opt}_item`] = { option: 'true' };
  filters.misc_filters = { filters: miscFilters };

  if (Object.keys(filters).length > 0) q.query.filters = filters;

  return q;
}

// Búsqueda combinada: múltiples mods en un solo AND en poe.trade
export function buildMultiModQuery(mods, searchTier, useCategory = false, itemType = 'Todos') {
  const validMods = mods.filter(m => isRealStatId(m.statId));
  if (validMods.length === 0) return null;
  const typeFilterFields = { rarity: { option: 'rare' } };
  const category = ITEM_CATEGORY_MAP[itemType];
  if (useCategory && category) typeFilterFields.category = { option: category };
  return {
    query: {
      status: { option: 'any' },
      stats: [{
        type: 'and',
        filters: validMods.map(m => {
          const f = { id: m.statId, disabled: false };
          const minVal = getEffectiveMinValueForMod(m, searchTier);
          if (minVal != null) f.value = { min: minVal };
          return f;
        }),
      }],
      filters: {
        type_filters: { filters: typeFilterFields },
        misc_filters: { filters: { identified: { option: 'true' } } },
      },
    },
    sort: { price: 'asc' },
  };
}

export async function fetchData(url) {
  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), 10000);
  try {
    const r = await fetch(url, { cache: 'no-cache', signal: controller.signal });
    clearTimeout(tid);
    if (!r.ok) throw new Error(`HTTP ${r.status} — ${r.statusText}`);
    return await r.json();
  } catch (e) {
    clearTimeout(tid);
    throw new Error(e.name === 'AbortError' ? 'Timeout (10s)' : e.message);
  }
}

// Las URLs usan el proxy de Vite (/ninja/*) para evitar CORS.
export function ninjaItemUrl(league, type) {
  return `/ninja/item?league=${encodeURIComponent(league)}&type=${type}`;
}
export function ninjaCurrencyUrl(league, type) {
  return `/ninja/currency?league=${encodeURIComponent(league)}&type=${type}`;
}
export function ladderUrl(league) {
  return `/poe-ladder/${encodeURIComponent(league)}?limit=200&realm=pc&type=exp`;
}

export async function postTradeSearch(league, query) {
  const resp = await fetch(`/poe-trade/${encodeURIComponent(league)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(query),
  });
  const data = await resp.json();
  if (!resp.ok || !data.id) throw new Error(data?.error?.message || `HTTP ${resp.status}`);
  return `https://www.pathofexile.com/trade/search/${encodeURIComponent(league)}/${data.id}`;
}

// win = ventana ya abierta síncronamente por el caller (evita popup blocker)
// baseType: si la búsqueda por name falla, reintenta con type + rarity:unique
export async function openTradeSearch(win, league, query, baseType = null) {
  if (!win) return;
  try {
    win.location.href = await postTradeSearch(league, query);
  } catch (err) {
    console.warn('[trade] POST fallido:', err.message);

    const q = query.query;
    if (q.name && baseType) {
      try {
        // Nombre no encontrado → tipo base + rarity:unique + precio heredado
        const tradeFilters = q.filters?.trade_filters?.filters || {};
        const retryFilters = {
          type_filters: { filters: { rarity: { option: 'unique' } } },
        };
        if (Object.keys(tradeFilters).length > 0) {
          retryFilters.trade_filters = { filters: tradeFilters };
        }
        const retryQuery = {
          query: { type: baseType, status: q.status, filters: retryFilters },
          sort: { price: 'asc' },
        };
        win.location.href = await postTradeSearch(league, retryQuery);
        return;
      } catch {}
    }

    // Fallback final: ?q= sin sort
    win.location.href = `https://www.pathofexile.com/trade/search/${encodeURIComponent(league)}?q=${encodeURIComponent(JSON.stringify({ query: q }))}`;
  }
}

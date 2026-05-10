import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  LEAGUES, UNIQUE_ITEM_TYPES, ECONOMY_TYPES, CLASSES, INFLUENCES, INFLUENCE_META,
  MOD_ITEM_TYPES, ITEM_CATEGORY_MAP, MODS_DB, META_BUILDS, CLASS_COLORS,
  UNSUPPORTED_TRADE_INFLUENCES, TRADE_INFLUENCE_KEYS,
  T, cinzel, rajdhani,
} from './src/data.js';
import {
  isRealStatId, getEffectiveMinValueForMod, buildItemQuery, buildModQuery,
  buildMultiModQuery, fetchData, ninjaItemUrl, ninjaCurrencyUrl, ladderUrl,
  postTradeSearch, openTradeSearch,
} from './src/utils.js';

// ─── Font injection ───────────────────────────────────────────────────────────
if (typeof document !== 'undefined' && !document.getElementById('poe-fonts')) {
  const s = document.createElement('link');
  s.id = 'poe-fonts';
  s.rel = 'stylesheet';
  s.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Rajdhani:wght@400;500;600;700&display=swap';
  document.head.appendChild(s);
}

let DIVINE_CHAOS_RATIO = 240; // se actualiza en vivo desde poe.ninja

// Hook: obtiene las ligas activas de la API oficial de POE
function useLeagues() {
  const [leagues, setLeagues] = useState(LEAGUES);
  const [current, setCurrent] = useState('Standard');

  useEffect(() => {
    fetch('/poe-leagues?type=main&compact=1')
      .then(r => r.json())
      .then(data => {
        if (!Array.isArray(data)) return;
        // Filtrar solo las ligas relevantes (excluir Ruthless, SSF Ruthless, etc.)
        const names = data
          .map(l => l.id || l.realm)
          .filter(Boolean)
          .filter(n => !n.toLowerCase().includes('ruthless'));
        if (names.length > 0) {
          // La primera liga de la lista suele ser la liga temporal actual (softcore)
          const tempLeague = names.find(n =>
            !n.toLowerCase().includes('standard') &&
            !n.toLowerCase().includes('hardcore') &&
            !n.toLowerCase().includes('ssf') &&
            !n.toLowerCase().includes('self') &&
            !n.toLowerCase().includes('solo') &&
            !n.toLowerCase().includes('ruthless') &&
            !n.startsWith('HC')
          ) || names[0];
          setLeagues([...new Set([...names, ...LEAGUES])]);
          setCurrent(tempLeague);
        }
      })
      .catch(() => { /* usa los valores por defecto */ });
  }, []);

  return { leagues, current };
}

// Selector de liga con auto-detección + input manual
function LeagueSelect({ value, onChange, style, leagues }) {
  const [custom, setCustom] = useState('');
  const [useCustom, setUseCustom] = useState(false);

  const handleCustom = (v) => {
    setCustom(v);
    if (v.trim()) onChange(v.trim());
  };

  return (
    <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
      {!useCustom ? (
        <select value={value} onChange={e => onChange(e.target.value)} style={style}>
          {leagues.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
      ) : (
        <input
          value={custom}
          onChange={e => handleCustom(e.target.value)}
          placeholder="Nombre exacto de la liga…"
          style={{ ...style, minWidth: 160 }}
          autoFocus
        />
      )}
      <button
        onClick={() => { setUseCustom(p => !p); if (useCustom && !custom) onChange(value); }}
        title={useCustom ? 'Volver al selector' : 'Escribir liga manualmente'}
        style={{
          background: 'transparent', border: `1px solid ${T.border}`, borderRadius: 5,
          color: T.muted, padding: '6px 8px', cursor: 'pointer', fontSize: 13,
        }}
      >
        {useCustom ? '↩' : '✎'}
      </button>
    </div>
  );
}

// ─── Sparkline ─────────────────────────────────────────────────────────────────
function Sparkline({ data = [], width = 80, height = 28 }) {
  const clean = data.filter(v => v != null);
  if (clean.length < 2) return <span style={{ color: T.muted, fontSize: 11 }}>—</span>;
  const min = Math.min(...clean);
  const max = Math.max(...clean);
  const range = max - min || 1;
  const pts = clean.map((v, i) => {
    const x = (i / (clean.length - 1)) * width;
    const y = height - ((v - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');
  const rising = clean[clean.length - 1] >= clean[0];
  const color = rising ? '#4ade80' : '#f87171';
  return (
    <svg width={width} height={height} style={{ overflow: 'visible' }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Loading Skeleton ─────────────────────────────────────────────────────────
function Skeleton({ count = 24 }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: 14 }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} style={{ background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 8, padding: 16, animation: 'pulse 1.4s ease-in-out infinite' }}>
          <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ width: 48, height: 48, background: '#1f2937', borderRadius: 6 }} />
            <div style={{ flex: 1 }}>
              <div style={{ height: 14, background: '#1f2937', borderRadius: 4, marginBottom: 8, width: '70%' }} />
              <div style={{ height: 12, background: '#1f2937', borderRadius: 4, width: '50%' }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Pagination ───────────────────────────────────────────────────────────────
function Pagination({ page, total, perPage, onChange }) {
  const pages = Math.ceil(total / perPage);
  if (pages <= 1) return null;
  const items = [];
  const range = (s, e) => { for (let i = s; i <= e; i++) items.push(i); };
  if (pages <= 7) {
    range(1, pages);
  } else if (page <= 4) {
    range(1, 5); items.push('...'); items.push(pages);
  } else if (page >= pages - 3) {
    items.push(1); items.push('...'); range(pages - 4, pages);
  } else {
    items.push(1); items.push('...'); range(page - 1, page + 1); items.push('...'); items.push(pages);
  }
  const btn = (label, active, disabled, onClick) => (
    <button
      key={label}
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: '6px 12px', borderRadius: 6, border: `1px solid ${active ? T.gold : T.border}`,
        background: active ? T.gold : 'transparent', color: active ? '#000' : disabled ? T.muted : T.text,
        cursor: disabled ? 'default' : 'pointer', fontFamily: rajdhani, fontSize: 14, fontWeight: 600,
        transition: 'all .15s',
      }}
    >
      {label}
    </button>
  );
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 28, flexWrap: 'wrap' }}>
      {btn('‹', false, page === 1, () => onChange(page - 1))}
      {items.map((p, i) => p === '...' ? (
        <span key={`e${i}`} style={{ padding: '6px 4px', color: T.muted, fontFamily: rajdhani }}>…</span>
      ) : (
        btn(p, p === page, false, () => onChange(p))
      ))}
      {btn('›', false, page === pages, () => onChange(page + 1))}
    </div>
  );
}

// ─── Influence Badge ──────────────────────────────────────────────────────────
function InfluenceBadge({ influence }) {
  const m = INFLUENCE_META[influence] || INFLUENCE_META.Normal;
  return (
    <span style={{
      fontSize: 11, fontWeight: 700, fontFamily: rajdhani, padding: '2px 7px', borderRadius: 4,
      background: m.bg, color: m.text, border: `1px solid ${m.border}`, letterSpacing: 0.5,
    }}>
      {influence}
    </span>
  );
}

// ─── Tier Badge ───────────────────────────────────────────────────────────────
function TierBadge({ tier }) {
  const colors = { T1: ['#ca8a04','#fde68a'], T2: ['#6b7280','#e5e7eb'], T3: ['#92400e','#d97706'] };
  const [bg, tx] = colors[tier] || colors.T3;
  return (
    <span style={{
      fontSize: 11, fontWeight: 700, fontFamily: rajdhani, padding: '2px 7px', borderRadius: 4,
      background: bg + '33', color: tx, border: `1px solid ${bg}`, letterSpacing: 0.5,
    }}>
      {tier}
    </span>
  );
}

// ─── Change badge ─────────────────────────────────────────────────────────────
function ChangeBadge({ value }) {
  if (value == null) return null;
  const pos = value >= 0;
  return (
    <span style={{
      fontSize: 11, fontWeight: 700, fontFamily: rajdhani, padding: '2px 6px', borderRadius: 4,
      background: pos ? '#16a34a33' : '#dc262633', color: pos ? T.greenLight : '#f87171',
    }}>
      {pos ? '▲' : '▼'} {Math.abs(value).toFixed(1)}%
    </span>
  );
}

// ─── Variant Modal ────────────────────────────────────────────────────────────
function VariantModal({ variants, onClose }) {
  if (!variants || variants.length === 0) return null;
  const sorted = [...variants].sort((a, b) => (b.chaosValue || 0) - (a.chaosValue || 0));
  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
      onClick={onClose}
    >
      <div
        style={{ background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 12, padding: 24, maxWidth: 560, width: '90vw', maxHeight: '80vh', overflowY: 'auto' }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ fontFamily: cinzel, fontSize: 15, color: T.gold, marginBottom: 16, letterSpacing: 1 }}>
          ◆ Variantes — {sorted[0]?.name}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {sorted.map((v, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#111827', borderRadius: 6, padding: '10px 14px', gap: 10 }}>
              <span style={{ fontFamily: rajdhani, fontSize: 12, color: T.muted, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {v.baseType || '—'}
              </span>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexShrink: 0 }}>
                <span style={{ fontFamily: rajdhani, fontSize: 14, fontWeight: 700, color: T.gold }}>{Math.round(v.chaosValue || 0)}c</span>
                {v.divineValue != null && v.divineValue >= 0.01 && (
                  <span style={{ fontFamily: rajdhani, fontSize: 12, color: T.purple }}>{v.divineValue.toFixed(2)} div</span>
                )}
                {v.listingCount != null && (
                  <span style={{ fontFamily: rajdhani, fontSize: 11, color: T.muted }}>{v.listingCount} listings</span>
                )}
              </div>
            </div>
          ))}
        </div>
        <button
          onClick={onClose}
          style={{ marginTop: 18, display: 'block', width: '100%', padding: '8px 0', background: 'transparent', border: `1px solid ${T.border}`, borderRadius: 6, color: T.muted, fontFamily: rajdhani, fontSize: 13, cursor: 'pointer' }}
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}

// ─── Item Card ────────────────────────────────────────────────────────────────
function ItemCard({ item, isCurrency, isUnique, league, variants }) {
  const [hovered,      setHovered]      = useState(false);
  const [loading,      setLoading]      = useState(false);
  const [showVariants, setShowVariants] = useState(false);

  const name   = isCurrency ? item.currencyTypeName : item.name;
  const base   = isCurrency ? '' : item.baseType;
  const chaos  = isCurrency ? item.chaosEquivalent : item.chaosValue;
  const divine = isCurrency ? (chaos / DIVINE_CHAOS_RATIO) : item.divineValue;
  const sparkData = isCurrency
    ? (item.receiveSparkLine?.data || [])
    : (item.sparkline?.data || []);
  const change = isCurrency
    ? item.receiveSparkLine?.totalChange
    : item.sparkline?.totalChange;
  const icon  = item.icon;
  const count = item.count || item.listingCount;
  const allMods = [
    ...(item.implicitModifiers || []),
    ...(item.explicitModifiers || []),
  ];

  const handleTrade = () => {
    if (loading) return;
    const win = window.open('about:blank', '_blank');
    setLoading(true);
    openTradeSearch(win, league, buildItemQuery(name, isCurrency, chaos, divine, isUnique), isCurrency ? null : base)
      .finally(() => setLoading(false));
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? T.bgCardHover : T.bgCard,
        border: `1px solid ${hovered ? T.borderHover : T.border}`,
        borderRadius: 8, padding: 14, display: 'flex', flexDirection: 'column', gap: 10,
        transition: 'all .2s', cursor: 'default',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        {icon && (
          <img
            src={icon}
            alt={name}
            style={{ width: 44, height: 44, objectFit: 'contain', flexShrink: 0 }}
            onError={e => { e.target.style.display = 'none'; }}
          />
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: cinzel, fontSize: 13, fontWeight: 600, color: T.gold, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {name}
          </div>
          {base && (
            <div style={{ fontFamily: rajdhani, fontSize: 12, color: T.muted, marginTop: 2 }}>{base}</div>
          )}
          {(item.gemLevel != null || (item.gemQuality != null && item.gemQuality > 0) || item.corrupted) && (
            <div style={{ display: 'flex', gap: 5, marginTop: 3, flexWrap: 'wrap' }}>
              {item.gemLevel != null && (
                <span style={{ fontFamily: rajdhani, fontSize: 10, color: T.purple, background: T.purple + '22', padding: '1px 5px', borderRadius: 3, border: `1px solid ${T.purple}44` }}>
                  Lvl {item.gemLevel}
                </span>
              )}
              {item.gemQuality != null && item.gemQuality > 0 && (
                <span style={{ fontFamily: rajdhani, fontSize: 10, color: '#4ade80', background: '#16a34a22', padding: '1px 5px', borderRadius: 3, border: '1px solid #22c55e44' }}>
                  {item.gemQuality}% Q
                </span>
              )}
              {item.corrupted && (
                <span style={{ fontFamily: rajdhani, fontSize: 10, color: '#f87171', background: '#7f1d1d22', padding: '1px 5px', borderRadius: 3, border: '1px solid #ef444444' }}>
                  Corrupted
                </span>
              )}
            </div>
          )}
          <div style={{ display: 'flex', gap: 6, marginTop: 5, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontFamily: rajdhani, fontSize: 13, fontWeight: 700, color: T.text }}>
              {chaos != null ? `${Math.round(chaos)} ` : '—'}
              <span style={{ color: T.muted, fontSize: 11 }}>chaos</span>
            </span>
            {divine != null && divine >= 0.01 && (
              <span style={{ fontFamily: rajdhani, fontSize: 12, color: T.purple }}>
                {divine.toFixed(2)} <span style={{ fontSize: 10 }}>div</span>
              </span>
            )}
          </div>
          {item._variants > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
              <span style={{
                fontFamily: rajdhani, fontSize: 10, color: '#60a5fa',
                background: '#1e3a8a44', border: '1px solid #3b82f644',
                borderRadius: 3, padding: '1px 5px',
              }}>
                {item._variants} variantes
              </span>
              {item._minChaos != null && item._maxChaos != null && item._minChaos !== item._maxChaos && (
                <span style={{ fontFamily: rajdhani, fontSize: 10, color: T.muted }}>
                  rango: {Math.round(item._minChaos)}–{Math.round(item._maxChaos)}c
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sparkline row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <Sparkline data={sparkData} />
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <ChangeBadge value={change} />
          {count != null && (
            <span style={{ fontSize: 11, color: T.muted, fontFamily: rajdhani }}>
              {count} listings
            </span>
          )}
        </div>
      </div>

      {/* Mods */}
      {allMods.length > 0 && (
        <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: 8 }}>
          {allMods.slice(0, 4).map((m, i) => (
            <div key={i} style={{ fontSize: 11, fontFamily: rajdhani, color: T.muted, lineHeight: 1.6 }}>
              · {m.text}
            </div>
          ))}
          {allMods.length > 4 && (
            <div style={{ fontSize: 11, fontFamily: rajdhani, color: T.muted }}>
              +{allMods.length - 4} más…
            </div>
          )}
        </div>
      )}

      {/* Buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        {variants && variants.length > 1 && (
          <button
            onClick={() => setShowVariants(true)}
            style={{
              display: 'block', width: '100%', textAlign: 'center', padding: '5px 0', borderRadius: 5,
              background: 'transparent', border: '1px solid #3b82f644',
              color: '#60a5fa', fontFamily: rajdhani, fontSize: 11, fontWeight: 700, cursor: 'pointer',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#1e3a8a33'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
          >
            Ver {variants.length} variantes →
          </button>
        )}
        <button
          onClick={handleTrade}
          disabled={loading}
          style={{
            display: 'block', width: '100%', textAlign: 'center', padding: '6px 0', borderRadius: 5,
            background: 'transparent', border: `1px solid ${T.goldDark}`,
            color: loading ? T.muted : T.gold, fontFamily: rajdhani, fontSize: 12, fontWeight: 700,
            cursor: loading ? 'wait' : 'pointer', transition: 'background .15s',
          }}
          onMouseEnter={e => { if (!loading) e.currentTarget.style.background = T.goldDark + '33'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
        >
          {loading ? 'Buscando…' : 'Ver en poe.trade ↗'}
        </button>
      </div>

      {showVariants && <VariantModal variants={variants} onClose={() => setShowVariants(false)} />}
    </div>
  );
}

// ─── Economy Section ──────────────────────────────────────────────────────────
function EconomySection({ globalLeague, detectedLeagues }) {
  const league = globalLeague;
  const [type,        setType]        = useState('AllUniques');
  const [search,      setSearch]      = useState('');
  const [minChaos,    setMinChaos]    = useState(0);
  const [minMods,     setMinMods]     = useState(0);
  const [maxMods,     setMaxMods]     = useState(10);
  const [trendFilter, setTrendFilter] = useState('all');
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [refreshMin,  setRefreshMin]  = useState(5);
  const [lastRefresh, setLastRefresh] = useState(null);
  const [page,        setPage]        = useState(1);
  const [data,        setData]        = useState([]);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');
  const PER_PAGE = 24;

  const isCurrency = ECONOMY_TYPES.find(t => t.value === type)?.isCurrency ?? false;

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (type === 'AllUniques') {
        // Carga todos los tipos únicos en paralelo
        const results = await Promise.all(
          UNIQUE_ITEM_TYPES.map(t =>
            fetchData(ninjaItemUrl(league, t))
              .then(j => j.lines || [])
              .catch(() => [])
          )
        );
        setData(results.flat());
      } else {
        const url = isCurrency ? ninjaCurrencyUrl(league, type) : ninjaItemUrl(league, type);
        const json = await fetchData(url);
        setData(json.lines || []);
      }
      setLastRefresh(new Date());
    } catch (e) {
      setError(`No se pudo cargar la información. ${e?.message || ''} — Prueba con "Standard" que siempre tiene datos.`);
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [league, type, isCurrency]);

  useEffect(() => { load(); setPage(1); }, [load]);

  useEffect(() => {
    if (!autoRefresh) return;
    const tid = setInterval(() => load(), refreshMin * 60 * 1000);
    return () => clearInterval(tid);
  }, [autoRefresh, refreshMin, load]);

  const [filtered, variantMap] = useMemo(() => {
    let list = [...data];
    // Name filter
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(item => {
        const n = (isCurrency ? item.currencyTypeName : item.name) || '';
        return n.toLowerCase().includes(q);
      });
    }
    // Min chaos filter
    if (minChaos > 0) {
      list = list.filter(item => {
        const c = isCurrency ? item.chaosEquivalent : item.chaosValue;
        return (c || 0) >= minChaos;
      });
    }
    // Mod count filter
    if (!isCurrency && (minMods > 0 || maxMods < 10)) {
      list = list.filter(item => {
        const n = (item.implicitModifiers?.length || 0) + (item.explicitModifiers?.length || 0);
        return n >= minMods && n <= maxMods;
      });
    }
    // Trend filter
    if (trendFilter !== 'all') {
      list = list.filter(item => {
        const change = isCurrency
          ? (item.receiveSparkLine?.totalChange ?? 0)
          : (item.sparkline?.totalChange ?? 0);
        return trendFilter === 'rising' ? change > 0 : change < 0;
      });
    }
    // Construye el mapa de variantes antes de deduplicar (nombre → array de todos los items)
    const vMap = new Map();
    if (!isCurrency) {
      for (const item of list) {
        const key = item.name || '';
        if (!vMap.has(key)) vMap.set(key, []);
        vMap.get(key).push(item);
      }
    }
    // Agrupa variantes del mismo nombre
    if (!isCurrency) {
      const byName = new Map();
      for (const item of list) {
        const key = item.name || '';
        const itemCount = item.count ?? item.listingCount ?? 0;
        const itemChaos = item.chaosValue || 0;
        const existing = byName.get(key);
        if (!existing) {
          byName.set(key, { ...item, count: itemCount, _variants: 1, _minChaos: itemChaos, _maxChaos: itemChaos });
        } else {
          const existCount = existing.count ?? 0;
          existing._variants = (existing._variants || 1) + 1;
          existing._minChaos = Math.min(existing._minChaos ?? itemChaos, itemChaos);
          existing._maxChaos = Math.max(existing._maxChaos ?? itemChaos, itemChaos);
          if (itemChaos > (existing.chaosValue || 0)) {
            const prev = { _variants: existing._variants, _minChaos: existing._minChaos, _maxChaos: existing._maxChaos };
            byName.set(key, { ...item, count: itemCount + existCount, ...prev });
          } else {
            existing.count = existCount + itemCount;
          }
        }
      }
      list = [...byName.values()];
    }
    // Sort by chaos desc
    list.sort((a, b) => {
      const av = isCurrency ? (a.chaosEquivalent || 0) : (a.chaosValue || 0);
      const bv = isCurrency ? (b.chaosEquivalent || 0) : (b.chaosValue || 0);
      return bv - av;
    });
    return [list, vMap];
  }, [data, search, minChaos, minMods, maxMods, isCurrency, trendFilter]);

  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const selectStyle = {
    background: '#111827', border: `1px solid ${T.border}`, borderRadius: 6,
    color: T.text, padding: '7px 10px', fontFamily: rajdhani, fontSize: 13, outline: 'none',
  };
  const inputStyle = {
    ...selectStyle, flex: 1, minWidth: 140,
  };

  return (
    <div>
      {/* Filters */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 20,
        background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 8, padding: 16,
      }}>
        <div style={{ background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 6, padding: '4px 8px', fontFamily: rajdhani, fontSize: 12, color: T.gold }}>
          Liga: <strong>{league}</strong>
        </div>
        <select value={type} onChange={e => { setType(e.target.value); setPage(1); }} style={selectStyle}>
          {ECONOMY_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <input
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search by name…"
          style={inputStyle}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <label style={{ fontSize: 12, color: T.muted, fontFamily: rajdhani, whiteSpace: 'nowrap' }}>Min chaos</label>
          <input
            type="number" min={0} value={minChaos}
            onChange={e => { setMinChaos(+e.target.value); setPage(1); }}
            style={{ ...selectStyle, width: 80 }}
          />
        </div>
        {!isCurrency && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <label style={{ fontSize: 12, color: T.muted, fontFamily: rajdhani, whiteSpace: 'nowrap' }}>Mods</label>
            <input
              type="number" min={0} max={10} value={minMods}
              onChange={e => { setMinMods(+e.target.value); setPage(1); }}
              style={{ ...selectStyle, width: 52 }}
            />
            <span style={{ color: T.muted, fontSize: 13 }}>–</span>
            <input
              type="number" min={0} max={10} value={maxMods}
              onChange={e => { setMaxMods(+e.target.value); setPage(1); }}
              style={{ ...selectStyle, width: 52 }}
            />
          </div>
        )}
        <button
          onClick={load}
          style={{ background: T.gold + '22', border: `1px solid ${T.goldDark}`, borderRadius: 6, color: T.gold, padding: '7px 16px', fontFamily: rajdhani, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
        >
          Actualizar
        </button>
        {/* Tendencia */}
        {['all','rising','falling'].map(v => (
          <button
            key={v}
            onClick={() => { setTrendFilter(v); setPage(1); }}
            style={{
              padding: '5px 10px', borderRadius: 5, cursor: 'pointer', fontFamily: rajdhani, fontSize: 12, fontWeight: 700,
              background: trendFilter === v ? (v === 'rising' ? '#16a34a33' : v === 'falling' ? '#dc262633' : T.gold + '22') : 'transparent',
              color: trendFilter === v ? (v === 'rising' ? '#4ade80' : v === 'falling' ? '#f87171' : T.gold) : T.muted,
              border: `1px solid ${trendFilter === v ? (v === 'rising' ? '#22c55e' : v === 'falling' ? '#ef4444' : T.goldDark) : T.border}`,
            }}
          >
            {v === 'all' ? 'Todos' : v === 'rising' ? '▲ Subiendo' : '▼ Bajando'}
          </button>
        ))}
        {/* Auto-refresh */}
        <button
          onClick={() => setAutoRefresh(p => !p)}
          style={{
            padding: '5px 10px', borderRadius: 5, cursor: 'pointer', fontFamily: rajdhani, fontSize: 12, fontWeight: 700,
            background: autoRefresh ? '#16a34a33' : 'transparent',
            color: autoRefresh ? '#4ade80' : T.muted,
            border: `1px solid ${autoRefresh ? '#22c55e' : T.border}`,
          }}
        >
          ⟳ Auto {autoRefresh ? 'ON' : 'OFF'}
        </button>
        {autoRefresh && (
          <select value={refreshMin} onChange={e => setRefreshMin(+e.target.value)} style={selectStyle}>
            <option value={2}>2 min</option>
            <option value={5}>5 min</option>
            <option value={10}>10 min</option>
            <option value={30}>30 min</option>
          </select>
        )}
        {lastRefresh && (
          <span style={{ fontFamily: rajdhani, fontSize: 11, color: T.muted, alignSelf: 'center' }}>
            {lastRefresh.toLocaleTimeString()}
          </span>
        )}
      </div>

      {/* Results count */}
      {!loading && !error && (
        <div style={{ fontFamily: rajdhani, fontSize: 13, color: T.muted, marginBottom: 14 }}>
          {filtered.length} ítems encontrados
        </div>
      )}

      {loading && <Skeleton count={24} />}
      {error && (
        <div style={{
          background: '#7f1d1d33', border: '1px solid #7f1d1d', borderRadius: 8, padding: 20,
          color: '#fca5a5', fontFamily: rajdhani, fontSize: 14, textAlign: 'center',
        }}>
          ⚠ {error}
        </div>
      )}

      {!loading && !error && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: 14 }}>
            {paged.map((item, i) => (
              <ItemCard key={isCurrency ? item.currencyTypeName : (item.id || i)} item={item} isCurrency={isCurrency} isUnique={type === 'AllUniques' || UNIQUE_ITEM_TYPES.includes(type)} league={league} variants={!isCurrency ? variantMap.get(item.name || '') : null} />
            ))}
          </div>
          {paged.length === 0 && (
            <div style={{ textAlign: 'center', color: T.muted, fontFamily: rajdhani, padding: 60, fontSize: 16 }}>
              No se encontraron ítems con esos filtros.
            </div>
          )}
          <Pagination page={page} total={filtered.length} perPage={PER_PAGE} onChange={setPage} />
        </>
      )}
    </div>
  );
}

// ─── Build Card ───────────────────────────────────────────────────────────────
function BuildCard({ entry }) {
  const [hovered, setHovered] = useState(false);
  const char    = entry.character || {};
  const name    = char.name    || '—';
  const cls     = char.class   || '—';
  const lvl     = char.level   || '?';
  const account = entry.account?.name || '';
  const rank    = entry.rank;
  const dead    = entry.dead;
  const exp     = char.experience;
  const cc      = CLASS_COLORS[cls] || T.text;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? T.bgCardHover : T.bgCard,
        border: `1px solid ${dead ? '#7f1d1d' : (hovered ? T.borderHover : T.border)}`,
        borderRadius: 8, padding: 14, display: 'flex', flexDirection: 'column', gap: 10,
        transition: 'all .2s', opacity: dead ? 0.65 : 1,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: cinzel, fontSize: 13, fontWeight: 600, color: T.gold, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {name}
          </div>
          {account && (
            <div style={{ fontFamily: rajdhani, fontSize: 11, color: T.muted, marginTop: 2 }}>@{account}</div>
          )}
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          {rank != null && <div style={{ fontFamily: rajdhani, fontSize: 11, color: T.muted }}>#{rank}</div>}
          <div style={{ fontFamily: cinzel, fontSize: 18, fontWeight: 700, color: T.text }}>{lvl}</div>
        </div>
      </div>

      <div style={{
        background: cc + '22', border: `1px solid ${cc}44`, borderRadius: 6, padding: '6px 10px',
        fontFamily: rajdhani, fontSize: 13, color: cc, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <span>⚔ {cls}</span>
        {dead && <span style={{ color: '#f87171', fontSize: 11, fontWeight: 700 }}>💀 Muerto</span>}
      </div>

      {exp != null && (
        <div style={{ fontFamily: rajdhani, fontSize: 11, color: T.muted }}>
          EXP: {exp.toLocaleString()}
        </div>
      )}
    </div>
  );
}

// ─── Builds Section ───────────────────────────────────────────────────────────
function BuildsSection({ globalLeague, onNavigateToMods }) {
  const league = globalLeague;
  const [cls,           setCls]           = useState('All');
  const [page,          setPage]          = useState(1);
  const [entries,       setEntries]       = useState([]);
  const [loading,       setLoading]       = useState(false);
  const [error,         setError]         = useState('');
  const [showMeta,      setShowMeta]      = useState(true);
  const [expandedBuild, setExpandedBuild] = useState(null);
  const PER_PAGE = 24;

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const json = await fetchData(ladderUrl(league));
      setEntries(json.entries || []);
    } catch {
      setError('No se pudo cargar el ladder. Verifica la liga seleccionada.');
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, [league]);

  useEffect(() => { load(); setPage(1); }, [load]);

  const filtered = useMemo(() => {
    if (cls === 'All') return entries;
    return entries.filter(e => (e.character?.class || '') === cls);
  }, [entries, cls]);

  const classDist = useMemo(() => {
    const counts = {};
    entries.forEach(e => {
      const c = e.character?.class || 'Unknown';
      counts[c] = (counts[c] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [entries]);

  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const tierColors = { S: '#fbbf24', A: '#4ade80', B: '#94a3b8' };

  const selectStyle = {
    background: '#111827', border: `1px solid ${T.border}`, borderRadius: 6,
    color: T.text, padding: '7px 10px', fontFamily: rajdhani, fontSize: 13, outline: 'none',
  };

  return (
    <div>
      {/* ── Meta Builds ── */}
      <div style={{ marginBottom: 28 }}>
        <div
          onClick={() => setShowMeta(p => !p)}
          style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', userSelect: 'none', marginBottom: showMeta ? 16 : 0 }}
        >
          <span style={{ fontFamily: cinzel, fontSize: 15, color: T.gold, letterSpacing: 1 }}>◆ Builds Meta — Mirage 3.28</span>
          <span style={{ color: T.muted, fontSize: 11, fontFamily: rajdhani }}>{showMeta ? '▼ ocultar' : '▶ mostrar'}</span>
        </div>
        {showMeta && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px,1fr))', gap: 12 }}>
            {META_BUILDS.map((b, i) => {
              const tc = tierColors[b.tier] || T.muted;
              const cc = CLASS_COLORS[b.class] || T.text;
              return (
                <div key={i} style={{ background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 8, padding: 14 }}>
                  {/* Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                    <span style={{ fontFamily: cinzel, fontSize: 13, color: T.gold, flex: 1, marginRight: 8 }}>{b.name}</span>
                    <span style={{ fontFamily: rajdhani, fontSize: 11, fontWeight: 700, color: tc, background: tc + '22', padding: '2px 7px', borderRadius: 4, border: `1px solid ${tc}55`, flexShrink: 0 }}>
                      Tier {b.tier}
                    </span>
                  </div>
                  <div style={{ fontFamily: rajdhani, fontSize: 12, color: cc, marginBottom: 4 }}>{b.class} · {b.asc}</div>
                  <div style={{ fontFamily: rajdhani, fontSize: 12, color: T.purple, marginBottom: 4 }}>✦ {b.skill}</div>
                  <div style={{ fontFamily: rajdhani, fontSize: 11, color: T.muted, marginBottom: 8 }}>{b.notes}</div>

                  {/* Gear toggle button */}
                  {b.gear && (
                    <button
                      onClick={() => setExpandedBuild(expandedBuild === i ? null : i)}
                      style={{
                        width: '100%', padding: '5px 0', borderRadius: 5, cursor: 'pointer',
                        fontFamily: rajdhani, fontSize: 11, fontWeight: 700,
                        background: expandedBuild === i ? '#1e3a8a33' : 'transparent',
                        color: expandedBuild === i ? '#93c5fd' : T.muted,
                        border: `1px solid ${expandedBuild === i ? '#3b82f6' : T.border}`,
                        transition: 'all .15s', marginBottom: expandedBuild === i ? 10 : 0,
                      }}
                    >
                      {expandedBuild === i ? '▼ Ocultar equipamiento' : '▶ Ver equipamiento recomendado'}
                    </button>
                  )}

                  {/* Gear list */}
                  {expandedBuild === i && b.gear && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      {b.gear.map((g, gi) => {
                        const infMeta = INFLUENCE_META[g.influence] || INFLUENCE_META.Normal;
                        return (
                          <div key={gi} style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#0d1117', borderRadius: 5, padding: '5px 8px' }}>
                            <span style={{ fontFamily: rajdhani, fontSize: 11, color: T.muted, minWidth: 62, flexShrink: 0 }}>{g.slot}</span>
                            <span style={{ fontSize: 10, fontWeight: 700, fontFamily: rajdhani, padding: '1px 5px', borderRadius: 3, background: infMeta.bg, color: infMeta.text, border: `1px solid ${infMeta.border}`, flexShrink: 0 }}>
                              {g.influence}
                            </span>
                            <span style={{ fontFamily: rajdhani, fontSize: 11, color: T.text, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.notes}</span>
                            <button
                              onClick={() => onNavigateToMods(g.type, g.influence)}
                              style={{
                                flexShrink: 0, padding: '3px 8px', borderRadius: 4, cursor: 'pointer',
                                fontFamily: rajdhani, fontSize: 10, fontWeight: 700,
                                background: T.gold + '22', color: T.gold,
                                border: `1px solid ${T.goldDark}`, transition: 'all .15s',
                              }}
                            >
                              Ver Mods →
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Live Ladder ── */}
      <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: 22 }}>
        <div style={{ fontFamily: cinzel, fontSize: 15, color: T.gold, letterSpacing: 1, marginBottom: 14 }}>
          ◆ Top 200 Ladder — {league}
        </div>

        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 16,
          background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 8, padding: 14,
        }}>
          <select value={cls} onChange={e => { setCls(e.target.value); setPage(1); }} style={selectStyle}>
            {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button
            onClick={() => { load(); setPage(1); }}
            style={{
              background: T.gold + '22', border: `1px solid ${T.goldDark}`, borderRadius: 6,
              color: T.gold, padding: '7px 16px', fontFamily: rajdhani, fontWeight: 700, fontSize: 13, cursor: 'pointer',
            }}
          >
            Actualizar
          </button>
        </div>

        {/* Class distribution pills */}
        {!loading && classDist.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
            {classDist.map(([c, count]) => {
              const cc = CLASS_COLORS[c] || T.text;
              const pct = Math.round((count / entries.length) * 100);
              const active = cls === c;
              return (
                <button
                  key={c}
                  onClick={() => { setCls(active ? 'All' : c); setPage(1); }}
                  style={{
                    padding: '4px 10px', borderRadius: 5, cursor: 'pointer',
                    fontFamily: rajdhani, fontSize: 12, fontWeight: 600,
                    background: active ? cc + '33' : 'transparent',
                    color: cc, border: `1px solid ${cc}55`, transition: 'all .15s',
                  }}
                >
                  {c}: {count} ({pct}%)
                </button>
              );
            })}
          </div>
        )}

        {!loading && !error && (
          <div style={{ fontFamily: rajdhani, fontSize: 13, color: T.muted, marginBottom: 14 }}>
            {filtered.length} personajes {cls !== 'All' ? `de clase ${cls}` : 'en el top 200'}
          </div>
        )}

        {loading && <Skeleton count={12} />}
        {error && (
          <div style={{ background: '#7f1d1d33', border: '1px solid #7f1d1d', borderRadius: 8, padding: 20, color: '#fca5a5', fontFamily: rajdhani, fontSize: 14, textAlign: 'center' }}>
            ⚠ {error}
          </div>
        )}
        {!loading && !error && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: 14 }}>
              {paged.map((entry, i) => <BuildCard key={i} entry={entry} />)}
            </div>
            {paged.length === 0 && (
              <div style={{ textAlign: 'center', color: T.muted, fontFamily: rajdhani, padding: 60, fontSize: 16 }}>
                No hay personajes para mostrar.
              </div>
            )}
            <Pagination page={page} total={filtered.length} perPage={PER_PAGE} onChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}

// ─── Mod Card ─────────────────────────────────────────────────────────────────
function ModCard({ mod, league, itemType, selectedInfluences, searchTier, filterByCategory, isSelected, onToggleSelect }) {
  const [hovered, setHovered] = useState(false);
  const [loading, setLoading] = useState(false);
  const modInfluences = [mod.influence || selectedInfluences[0] || 'Normal'];
  const divineVal = (mod.avgChaos / DIVINE_CHAOS_RATIO).toFixed(2);
  const effectiveMinValue = getEffectiveMinValueForMod(mod, searchTier);

  const handleTrade = () => {
    if (loading) return;
    const win = window.open('about:blank', '_blank');
    setLoading(true);
    openTradeSearch(win, league, buildModQuery(mod.statId, modInfluences, mod.avgChaos, mod.itemTypeLabel || itemType, effectiveMinValue, filterByCategory, DIVINE_CHAOS_RATIO))
      .finally(() => setLoading(false));
  };

  const TIER_COLORS = { T1: '#ca8a04', T2: '#6b7280', T3: '#92400e', any: '#475569' };
  const tierColor = TIER_COLORS[searchTier] || T.muted;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? T.bgCardHover : T.bgCard,
        border: `1px solid ${hovered ? T.borderHover : T.border}`,
        borderRadius: 8, padding: 14, display: 'flex', flexDirection: 'column', gap: 10, transition: 'all .2s',
      }}
    >
      {/* Badges */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        <InfluenceBadge influence={mod.influence || selectedInfluences[0] || 'Normal'} />
        <TierBadge tier={mod.tier} />
        {mod.itemTypeLabel && itemType === 'Todos' && (
          <span style={{
            background: '#1e293b', border: `1px solid ${T.border}`, borderRadius: 4,
            padding: '1px 7px', fontFamily: rajdhani, fontSize: 11, color: T.muted,
          }}>
            {mod.itemTypeLabel}
          </span>
        )}
        {/* Tier de búsqueda activo */}
        <span style={{
          marginLeft: 'auto', fontFamily: rajdhani, fontSize: 10, fontWeight: 700,
          color: tierColor, background: tierColor + '22',
          border: `1px solid ${tierColor}55`, borderRadius: 3, padding: '1px 6px',
        }}>
          búsqueda {searchTier === 'any' ? 'sin filtro' : searchTier}
        </span>
      </div>

      {/* Mod name */}
      <div style={{ fontFamily: rajdhani, fontSize: 14, fontWeight: 600, color: T.text, lineHeight: 1.5 }}>
        {mod.name}
      </div>

      {/* Value row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <span style={{ fontFamily: rajdhani, fontSize: 15, fontWeight: 700, color: T.gold }}>
            ~{mod.avgChaos}
          </span>
          <span style={{ fontFamily: rajdhani, fontSize: 11, color: T.muted, marginLeft: 4 }}>chaos</span>
          <span style={{ fontFamily: rajdhani, fontSize: 12, color: T.purple, marginLeft: 8 }}>
            {divineVal} <span style={{ fontSize: 10 }}>div</span>
          </span>
        </div>
        <span style={{ fontSize: 11, fontFamily: rajdhani, color: T.muted }}>
          {mod.listings?.toLocaleString()} listings
        </span>
      </div>

      {/* Indicador del valor mínimo que se usará en la búsqueda */}
      {effectiveMinValue != null && (
        <div style={{ fontSize: 10, fontFamily: rajdhani, color: tierColor, background: tierColor + '11', borderRadius: 3, padding: '2px 6px', textAlign: 'center' }}>
          Filtrará: valor ≥ {effectiveMinValue}
        </div>
      )}

      {!isRealStatId(mod.statId) && (
        <div style={{ fontSize: 10, fontFamily: rajdhani, color: T.muted, textAlign: 'center' }}>
          ⚠ Abrirá trade con filtro de influencia (stat ID pendiente de verificar)
        </div>
      )}

      {/* Botones: combo + trade */}
      <div style={{ display: 'flex', gap: 5 }}>
        <button
          onClick={onToggleSelect}
          title={isSelected ? 'Quitar de búsqueda combinada' : 'Agregar a búsqueda combinada'}
          style={{
            flexShrink: 0, padding: '6px 10px', borderRadius: 5, cursor: 'pointer',
            fontFamily: rajdhani, fontSize: 11, fontWeight: 700,
            background: isSelected ? '#1e3a8a33' : 'transparent',
            color: isSelected ? '#93c5fd' : T.muted,
            border: `1px solid ${isSelected ? '#3b82f6' : T.border}`,
            transition: 'all .15s',
          }}
        >
          {isSelected ? '✓ Combo' : '+ Combo'}
        </button>
        <button
          onClick={handleTrade}
          disabled={loading}
          style={{
            flex: 1, textAlign: 'center', padding: '6px 0', borderRadius: 5,
            background: 'transparent', border: `1px solid ${T.goldDark}`,
            color: loading ? T.muted : T.gold, fontFamily: rajdhani, fontSize: 12, fontWeight: 700,
            cursor: loading ? 'wait' : 'pointer', transition: 'background .15s',
          }}
          onMouseEnter={e => { if (!loading) e.currentTarget.style.background = T.goldDark + '33'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
        >
          {loading ? 'Buscando…' : isRealStatId(mod.statId) ? 'Buscar en poe.trade ↗' : 'Abrir en poe.trade ↗'}
        </button>
      </div>
    </div>
  );
}

// ─── Mods Section ─────────────────────────────────────────────────────────────
function ModsSection({ globalLeague, preFilter, onPreFilterConsumed }) {
  const league = globalLeague;
  const [itemType,          setItemType]          = useState('Todos');
  const [influences,        setInfluences]        = useState(['Normal']);
  const [searchTier,        setSearchTier]        = useState('T1');
  const [filterByCategory,  setFilterByCategory]  = useState(false);
  const [showAllForType,    setShowAllForType]    = useState(false);
  const [modSearch,         setModSearch]         = useState('');
  const [modMinChaos,       setModMinChaos]       = useState(0);
  const [selectedMods,      setSelectedMods]      = useState([]);
  const [multiLoading,      setMultiLoading]      = useState(false);
  const [page,              setPage]              = useState(1);
  const PER_PAGE = 24;

  // Apply preFilter from BuildsSection navigation
  useEffect(() => {
    if (preFilter) {
      setItemType(preFilter.itemType);
      setInfluences([preFilter.influence]);
      setPage(1);
      onPreFilterConsumed?.();
    }
  }, [preFilter]);

  const getModKey = m => `${m.statId}|${m.influence || 'Normal'}|${m.name}`;

  const handleToggleSelect = (mod) => {
    setSelectedMods(prev => {
      const key = getModKey(mod);
      const exists = prev.some(m => getModKey(m) === key);
      if (exists) return prev.filter(m => getModKey(m) !== key);
      if (prev.length >= 6) return prev;
      return [...prev, mod];
    });
  };

  const toggleInfluence = (inf) => {
    setInfluences(prev => {
      if (prev.includes(inf)) {
        const next = prev.filter(i => i !== inf);
        return next.length === 0 ? ['Normal'] : next;
      }
      // max 2
      if (prev.length >= 2) return prev;
      // remove Normal if adding a real influence
      const base = inf === 'Normal' ? [] : prev.filter(i => i !== 'Normal');
      return [...base, inf];
    });
    setPage(1);
  };

  const mods = useMemo(() => {
    const list = [];

    const collectFrom = (bucket, typeLabel) => {
      const isGlobalView = influences[0] === 'Normal' && influences.length === 1 && itemType === 'Todos';
      const showAll = isGlobalView || (showAllForType && influences.length === 1 && influences[0] === 'Normal');

      if (showAll) {
        Object.entries(bucket).forEach(([inf, mods]) => {
          mods.forEach(m => list.push({ ...m, influence: inf, itemTypeLabel: typeLabel }));
        });
      } else if (influences.length === 1) {
        (bucket[influences[0]] || []).forEach(m =>
          list.push({ ...m, influence: influences[0], itemTypeLabel: typeLabel })
        );
      } else {
        influences.forEach(inf => {
          (bucket[inf] || []).forEach(m =>
            list.push({ ...m, influence: inf, itemTypeLabel: typeLabel })
          );
        });
      }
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
  }, [itemType, influences, showAllForType, modSearch, modMinChaos]);

  const paged = mods.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const selectStyle = {
    background: '#111827', border: `1px solid ${T.border}`, borderRadius: 6,
    color: T.text, padding: '7px 10px', fontFamily: rajdhani, fontSize: 13, outline: 'none',
  };
  const inputStyle = { ...selectStyle };

  return (
    <div>
      {/* Panel multi-mod */}
      {selectedMods.length > 0 && (
        <div style={{ background: '#0a1628', border: '1px solid #3b82f6', borderRadius: 8, padding: 16, marginBottom: 20 }}>
          <div style={{ fontFamily: cinzel, fontSize: 13, color: '#93c5fd', marginBottom: 12, letterSpacing: 1 }}>
            ◆ Búsqueda combinada — {selectedMods.length} mod{selectedMods.length !== 1 ? 's' : ''}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
            {selectedMods.map((m, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#111827', borderRadius: 5, padding: '6px 10px' }}>
                <InfluenceBadge influence={m.influence || 'Normal'} />
                <span style={{ fontFamily: rajdhani, fontSize: 12, color: T.text, flex: 1 }}>{m.name}</span>
                <span style={{ fontFamily: rajdhani, fontSize: 11, color: T.gold }}>~{m.avgChaos}c</span>
                {getEffectiveMinValueForMod(m, searchTier) != null && (
                  <span style={{ fontFamily: rajdhani, fontSize: 10, color: T.muted }}>≥{getEffectiveMinValueForMod(m, searchTier)}</span>
                )}
                {!isRealStatId(m.statId) && <span style={{ fontSize: 10, color: '#f87171' }}>⚠</span>}
                <button
                  onClick={() => setSelectedMods(prev => prev.filter((_, j) => j !== i))}
                  style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: 14, padding: '0 2px', lineHeight: 1 }}
                >✕</button>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              onClick={() => setSelectedMods([])}
              style={{ padding: '6px 14px', borderRadius: 5, background: 'transparent', border: `1px solid ${T.border}`, color: T.muted, fontFamily: rajdhani, fontSize: 12, cursor: 'pointer' }}
            >
              Limpiar todo
            </button>
            <button
              disabled={multiLoading || selectedMods.filter(m => isRealStatId(m.statId)).length === 0}
              onClick={() => {
                const query = buildMultiModQuery(selectedMods, searchTier, filterByCategory, itemType === 'Todos' ? 'Todos' : itemType);
                if (!query) return;
                const win = window.open('about:blank', '_blank');
                setMultiLoading(true);
                openTradeSearch(win, league, query).finally(() => setMultiLoading(false));
              }}
              style={{
                flex: 1, padding: '6px 16px', borderRadius: 5,
                background: multiLoading ? T.gold + '11' : T.gold + '22', border: `1px solid ${T.goldDark}`,
                color: multiLoading ? T.muted : T.gold, fontFamily: rajdhani, fontSize: 13, fontWeight: 700, cursor: multiLoading ? 'wait' : 'pointer',
              }}
            >
              {multiLoading ? 'Buscando…' : 'Buscar combinación en poe.trade ↗'}
            </button>
          </div>
          {selectedMods.some(m => !isRealStatId(m.statId)) && (
            <div style={{ marginTop: 8, fontSize: 10, fontFamily: rajdhani, color: '#fbbf24' }}>
              ⚠ {selectedMods.filter(m => !isRealStatId(m.statId)).length} mod(s) sin stat ID verificado serán omitidos
            </div>
          )}
        </div>
      )}

      {/* Filters */}
      <div style={{ background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 8, padding: 16, marginBottom: 20 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div style={{ background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 6, padding: '4px 8px', fontFamily: rajdhani, fontSize: 12, color: T.gold }}>
            Liga: <strong>{league}</strong>
          </div>
          <select value={itemType} onChange={e => { setItemType(e.target.value); setShowAllForType(false); setPage(1); }} style={selectStyle}>
            {MOD_ITEM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <input
            value={modSearch}
            onChange={e => { setModSearch(e.target.value); setPage(1); }}
            placeholder="Buscar modificador…"
            style={{ ...inputStyle, flex: 1, minWidth: 140 }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <label style={{ fontSize: 12, color: T.muted, fontFamily: rajdhani, whiteSpace: 'nowrap' }}>Min chaos</label>
            <input
              type="number" min={0} value={modMinChaos}
              onChange={e => { setModMinChaos(+e.target.value); setPage(1); }}
              style={{ ...selectStyle, width: 80 }}
            />
          </div>
          {(modSearch.trim() || modMinChaos > 0) && (
            <button
              onClick={() => { setModSearch(''); setModMinChaos(0); setPage(1); }}
              style={{
                padding: '7px 14px', borderRadius: 6, cursor: 'pointer',
                background: '#7f1d1d33', border: '1px solid #7f1d1d',
                color: '#fca5a5', fontFamily: rajdhani, fontSize: 12, fontWeight: 700,
              }}
            >
              ✕ Limpiar filtros
            </button>
          )}
        </div>

        {/* Influence toggles */}
        <div style={{ fontFamily: rajdhani, fontSize: 11, color: T.muted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
          Influencia (máx. 2) — seleccionadas: {influences.join(' + ')}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
          {INFLUENCES.map(inf => {
            const active = influences.includes(inf);
            const meta = INFLUENCE_META[inf];
            return (
              <button
                key={inf}
                onClick={() => toggleInfluence(inf)}
                style={{
                  padding: '4px 12px', borderRadius: 5, cursor: 'pointer', fontFamily: rajdhani, fontSize: 12, fontWeight: 700,
                  background: active ? meta.bg : 'transparent',
                  color: active ? meta.text : T.muted,
                  border: `1px solid ${active ? meta.border : T.border}`,
                  transition: 'all .15s',
                }}
              >
                {inf}
              </button>
            );
          })}
        </div>

        {/* Warning influencias no soportadas */}
        {influences.some(inf => UNSUPPORTED_TRADE_INFLUENCES.has(inf)) && (
          <div style={{ marginBottom: 10, padding: '6px 12px', background: '#78350f33', border: '1px solid #d9770644', borderRadius: 5, fontFamily: rajdhani, fontSize: 11, color: '#fde68a' }}>
            ⚠ Veiled/Fractured no tienen misc_filter en poe.trade — la búsqueda no filtrará por esa influencia
          </div>
        )}

        {/* Toggle: ver todos los mods del tipo seleccionado */}
        {itemType !== 'Todos' && influences.length === 1 && influences[0] === 'Normal' && (
          <div style={{ marginBottom: 12 }}>
            <button
              onClick={() => { setShowAllForType(p => !p); setPage(1); }}
              style={{
                padding: '4px 12px', borderRadius: 5, cursor: 'pointer', fontFamily: rajdhani, fontSize: 11, fontWeight: 700,
                background: showAllForType ? '#1e3a8a33' : 'transparent',
                color: showAllForType ? '#93c5fd' : T.muted,
                border: `1px solid ${showAllForType ? '#3b82f644' : T.border}`,
              }}
            >
              {showAllForType ? '✓ Mostrando todos los mods (todas las influencias)' : 'Ver todos los mods de este tipo (todas las influencias)'}
            </button>
          </div>
        )}

        {/* Tier de búsqueda */}
        <div style={{ fontFamily: rajdhani, fontSize: 11, color: T.muted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
          Tier de búsqueda — filtra el valor mínimo del stat en poe.trade
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {[
            { value: 'T1',  label: 'T1 — Mejor roll',     color: '#ca8a04', desc: 'Solo los mejores rolls (más caros, menos oferta)' },
            { value: 'T2',  label: 'T2',                   color: '#94a3b8', desc: 'Rolls intermedios, buen balance precio/calidad' },
            { value: 'T3',  label: 'T3',                   color: '#d97706', desc: 'Rolls bajos, máxima oferta y precio mínimo' },
            { value: 'any', label: 'Cualquier roll',       color: '#475569', desc: 'Sin filtro de valor — muestra todos los tiers' },
          ].map(({ value, label, color }) => (
            <button
              key={value}
              onClick={() => setSearchTier(value)}
              title={value}
              style={{
                padding: '5px 14px', borderRadius: 5, cursor: 'pointer',
                fontFamily: rajdhani, fontSize: 12, fontWeight: 700,
                background: searchTier === value ? color + '33' : 'transparent',
                color: searchTier === value ? color : T.muted,
                border: `1px solid ${searchTier === value ? color : T.border}`,
                transition: 'all .15s',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Toggle: filtrar por categoría de armadura */}
        <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            onClick={() => setFilterByCategory(p => !p)}
            style={{
              padding: '5px 14px', borderRadius: 5, cursor: 'pointer',
              fontFamily: rajdhani, fontSize: 12, fontWeight: 700,
              background: filterByCategory ? '#14532d33' : 'transparent',
              color: filterByCategory ? '#4ade80' : T.muted,
              border: `1px solid ${filterByCategory ? '#22c55e' : T.border}`,
              transition: 'all .15s',
            }}
          >
            {filterByCategory ? '✓ Filtrar por tipo de armadura' : 'Filtrar por tipo de armadura'}
          </button>
          <span style={{ fontSize: 11, color: T.muted, fontFamily: rajdhani }}>
            {!filterByCategory
              ? 'Desactivado — busca el mod en todos los tipos de item (más resultados)'
              : itemType === 'Todos'
                ? 'Sin efecto hasta que selecciones un tipo específico'
                : `Activo — poe.trade filtrará solo ${itemType}`
            }
          </span>
        </div>
      </div>

      <div style={{ fontFamily: rajdhani, fontSize: 13, color: T.muted, marginBottom: 14 }}>
        {mods.length} mods encontrados
        {itemType !== 'Todos' && <> para <strong style={{ color: T.gold }}>{itemType}</strong></>}
        {itemType === 'Todos' && influences[0] === 'Normal' && influences.length === 1
          ? <> — <strong style={{ color: T.gold }}>todos los tipos e influencias</strong>, ordenados por precio</>
          : null
        }
        {(influences[0] !== 'Normal' || influences.length > 1) && (
          <> con influencia <strong style={{ color: T.purple }}>{influences.join(' + ')}</strong></>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: 14 }}>
        {paged.map((mod, i) => (
          <ModCard
            key={i}
            mod={mod}
            league={league}
            itemType={itemType}
            selectedInfluences={influences}
            searchTier={searchTier}
            filterByCategory={filterByCategory}
            isSelected={selectedMods.some(m => getModKey(m) === getModKey(mod))}
            onToggleSelect={() => handleToggleSelect(mod)}
          />
        ))}
      </div>
      {paged.length === 0 && (
        <div style={{ textAlign: 'center', color: T.muted, fontFamily: rajdhani, padding: 60, fontSize: 16 }}>
          No hay mods registrados para esta combinación todavía.
        </div>
      )}
      <Pagination page={page} total={mods.length} perPage={PER_PAGE} onChange={setPage} />
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState('economy');
  const { leagues: detectedLeagues, current: detectedCurrent } = useLeagues();
  const [globalLeague, setGlobalLeague] = useState('Mirage');
  const [divineRatio, setDivineRatio] = useState(240);
  const [modsPreFilter, setModsPreFilter] = useState(null);

  useEffect(() => {
    if (detectedCurrent) setGlobalLeague(detectedCurrent);
  }, [detectedCurrent]);

  const handleNavigateToMods = (itemType, influence) => {
    setModsPreFilter({ itemType, influence });
    setTab('mods');
  };

  // Obtiene el ratio chaos:divine en vivo desde poe.ninja
  useEffect(() => {
    fetchData(ninjaCurrencyUrl(globalLeague, 'Currency'))
      .then(data => {
        const div = (data.lines || []).find(l => l.currencyTypeName === 'Divine Orb');
        if (div?.chaosEquivalent > 10) {
          const ratio = Math.round(div.chaosEquivalent);
          DIVINE_CHAOS_RATIO = ratio;
          setDivineRatio(ratio);
        }
      })
      .catch(() => {});
  }, [globalLeague]);

  const tabs = [
    { key: 'economy', label: 'Economía' },
    { key: 'builds',  label: 'Builds Populares' },
    { key: 'mods',    label: 'Modificadores Valiosos' },
  ];

  const selectStyle = {
    background: '#111827', border: `1px solid ${T.border}`, borderRadius: 6,
    color: T.text, padding: '7px 10px', fontFamily: rajdhani, fontSize: 13, outline: 'none',
  };

  return (
    <div style={{ fontFamily: rajdhani, background: T.bg, minHeight: '100vh', color: T.text }}>

      {/* ── Hero Header ── */}
      <div style={{
        background: `linear-gradient(180deg, #1a0a00 0%, ${T.bg} 100%)`,
        borderBottom: `1px solid ${T.border}`,
        padding: '28px 24px 20px',
        textAlign: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{ height: 1, flex: 1, maxWidth: 120, background: `linear-gradient(to right, transparent, ${T.goldDark})` }} />
          <span style={{ fontSize: 18, color: T.gold }}>◆</span>
          <div style={{ height: 1, flex: 1, maxWidth: 120, background: `linear-gradient(to left, transparent, ${T.goldDark})` }} />
        </div>
        <h1 style={{ fontFamily: cinzel, fontSize: 'clamp(22px, 4vw, 36px)', fontWeight: 700, color: T.gold, margin: 0, letterSpacing: 2, textShadow: `0 0 30px ${T.gold}66` }}>
          POE Market &amp; Builds Tracker
        </h1>
        {/* Liga global selector en el header */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 10 }}>
          <span style={{ fontFamily: rajdhani, fontSize: 12, color: T.muted, letterSpacing: 1 }}>LIGA:</span>
          <LeagueSelect
            value={globalLeague}
            onChange={v => setGlobalLeague(v)}
            style={selectStyle}
            leagues={detectedLeagues}
          />
          <span style={{ fontSize: 11, color: T.muted, fontFamily: rajdhani }}>· POE.NINJA</span>
          <span style={{ fontSize: 12, fontFamily: rajdhani, color: T.muted }}>
            · 1 div = <span style={{ color: T.gold, fontWeight: 700 }}>{divineRatio}c</span>
          </span>
        </div>
      </div>

      {/* ── Navigation ── */}
      <div style={{ display: 'flex', gap: 0, borderBottom: `1px solid ${T.border}`, background: T.bgCard, overflowX: 'auto' }}>
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              padding: '14px 24px', fontFamily: cinzel, fontSize: 13, fontWeight: 600,
              background: 'transparent', border: 'none', cursor: 'pointer', whiteSpace: 'nowrap',
              color: tab === t.key ? T.gold : T.muted,
              borderBottom: tab === t.key ? `2px solid ${T.gold}` : '2px solid transparent',
              transition: 'color .15s, border-color .15s',
              letterSpacing: 0.5,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Content ── */}
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '24px 16px 60px' }}>
        {tab === 'economy' && <EconomySection globalLeague={globalLeague} detectedLeagues={detectedLeagues} />}
        {tab === 'builds'  && <BuildsSection  globalLeague={globalLeague} onNavigateToMods={handleNavigateToMods} />}
        {tab === 'mods'    && <ModsSection    globalLeague={globalLeague} preFilter={modsPreFilter} onPreFilterConsumed={() => setModsPreFilter(null)} />}
      </div>

      {/* ── Footer ── */}
      <div style={{ borderTop: `1px solid ${T.border}`, padding: '16px 24px', textAlign: 'center', fontFamily: rajdhani, fontSize: 11, color: T.muted }}>
        Datos provistos por{' '}
        <a href="https://poe.ninja" target="_blank" rel="noreferrer" style={{ color: T.gold, textDecoration: 'none' }}>poe.ninja</a>
        {' · '}
        <a href="https://www.pathofexile.com/trade" target="_blank" rel="noreferrer" style={{ color: T.gold, textDecoration: 'none' }}>pathofexile.com/trade</a>
        {' · '}Path of Exile es propiedad de Grinding Gear Games.
      </div>
    </div>
  );
}

const GITHUB_BASE =
  'https://raw.githubusercontent.com/MADLANCE45/help-trading/main/openevolve_giungla/';

const OKX_TICKERS_URL =
  'https://www.okx.com/api/v5/market/tickers?instType=SWAP';

const OKX_BTC_CANDLES_URL =
  'https://www.okx.com/api/v5/market/candles?instId=BTC-USDT-SWAP&bar=1D&limit=60';

export const AI_BUDGET_USD = 13.5;
export const FRICTION_TARGET_PCT = 0.15;
export const DEFAULT_PAPER_BASE_EUR = 300;
export const OKX_TAKER_FEE_PCT = 0.045;
export const BACKTEST_2Y_MAX_DD_PCT = 16.1;

// ============================================================================
// PARSERS (RFC-4180 CSV & SAFE JSONL)
// ============================================================================

export function parseCSV(text) {
  if (!text || typeof text !== 'string') return [];
  const clean = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field.trim());
        field = '';
      } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && next === '\n') i++;
        row.push(field.trim());
        if (row.some((cell) => cell !== '')) {
          rows.push(row);
        }
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }

  if (field !== '' || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell !== '')) {
      rows.push(row);
    }
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());

  return rows.slice(1).map((cols) => {
    const obj = {};
    for (let i = 0; i < headers.length; i++) {
      obj[headers[i]] = cols[i] !== undefined ? cols[i] : '';
    }
    return obj;
  });
}

export function parseJSONL(text) {
  if (!text || typeof text !== 'string') return [];
  const lines = text.split(/\r?\n/);
  const out = [];
  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    try {
      out.push(JSON.parse(trimmed));
    } catch {
      // Ignore malformed line
    }
  }
  return out;
}

// ============================================================================
// NUMERIC & FORMAT HELPERS
// ============================================================================

export function toNum(val, fallback = 0) {
  if (val === null || val === undefined || val === '') return fallback;
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

export function normalizeEpochMs(ts) {
  if (!ts) return null;
  if (typeof ts === 'string') {
    const parsed = Date.parse(ts);
    return Number.isFinite(parsed) ? parsed : null;
  }
  const n = Number(ts);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n < 1e12 ? n * 1000 : n;
}

export function normalizeConfidencePct(conf) {
  const n = toNum(conf, 0);
  if (n <= 0) return 0;
  return n <= 1 ? Math.round(n * 100) : Math.round(n);
}

export function fmtEur(val, signed = false, decimals = 2) {
  const raw = toNum(val, 0);
  const n = Math.abs(raw) < 1e-9 ? 0 : raw;
  const abs = Math.abs(n).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  if (signed) {
    if (n > 0) return `+€${abs}`;
    if (n < 0) return `-€${abs}`;
    return `€${abs}`;
  }
  return n < 0 ? `-€${abs}` : `€${abs}`;
}

export function fmtNav(val) {
  const n = toNum(val, 100);
  return n.toFixed(2);
}

export function fmtPct(val, signed = true, decimals = 2) {
  const raw = toNum(val, 0);
  const n = Math.abs(raw) < 1e-9 ? 0 : raw;
  const fixed = Math.abs(n).toFixed(decimals);
  if (!signed) return `${n < 0 ? '-' : ''}${fixed}%`;
  if (n > 0) return `+${fixed}%`;
  if (n < 0) return `-${fixed}%`;
  return `0.${'0'.repeat(decimals)}%`;
}

export function fmtPrice(val) {
  const n = toNum(val, 0);
  if (n === 0) return '--';
  const abs = Math.abs(n);
  if (abs >= 1000) {
    return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  if (abs >= 1) return n.toFixed(4);
  if (abs >= 0.01) return n.toFixed(5);
  return n.toFixed(7);
}

export function fmtUsd(val, decimals = 4) {
  const n = toNum(val, 0);
  return `$${n.toFixed(decimals)}`;
}

export function fmtUtcShort(tsInput) {
  const ms = normalizeEpochMs(tsInput);
  if (!ms) return '--';
  const d = new Date(ms);
  const pad = (x) => String(x).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
}

export function normalizeCoinKey(coin) {
  if (!coin) return '';
  return String(coin)
    .toUpperCase()
    .replace(/-USDT-SWAP$/, '')
    .replace(/USDT$/, '')
    .trim();
}

// ============================================================================
// FETCHERS WITH TIMEOUT & SILENT FALLBACK
// ============================================================================

async function fetchWithTimeout(url, options = {}, timeoutMs = 9000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res;
  } finally {
    clearTimeout(id);
  }
}

async function fetchGitHubText(filename, cacheBuster) {
  const res = await fetchWithTimeout(
    `${GITHUB_BASE}${filename}?t=${cacheBuster}`,
    { cache: 'no-store' }
  );
  return res.text();
}

async function fetchGitHubJson(filename, cacheBuster) {
  const text = await fetchGitHubText(filename, cacheBuster);
  return JSON.parse(text);
}

async function fetchOkxTickers() {
  try {
    const res = await fetchWithTimeout(OKX_TICKERS_URL, { cache: 'no-store' }, 5000);
    const json = await res.json();
    if (!json || !Array.isArray(json.data)) return { ok: false, map: {} };
    const map = {};
    for (const item of json.data) {
      if (!item.instId || !item.instId.endsWith('-USDT-SWAP')) continue;
      const base = normalizeCoinKey(item.instId);
      const px = toNum(item.last, 0);
      if (base && px > 0) {
        map[base] = px;
      }
    }
    return { ok: Object.keys(map).length > 0, map };
  } catch {
    return { ok: false, map: {} };
  }
}

async function fetchOkxBtcCandles() {
  try {
    const res = await fetchWithTimeout(OKX_BTC_CANDLES_URL, { cache: 'no-store' }, 5000);
    const json = await res.json();
    if (!json || !Array.isArray(json.data)) return [];
    return json.data
      .map((c) => ({
        ts: toNum(c[0], 0),
        open: toNum(c[1], 0),
        close: toNum(c[4], 0),
      }))
      .filter((c) => c.ts > 0 && c.close > 0)
      .sort((a, b) => a.ts - b.ts);
  } catch {
    return [];
  }
}

// ============================================================================
// QUANT METRICS & BTC BENCHMARK HELPERS
// ============================================================================

export function computeHistoryStats(historyRows, leverage = 1) {
  if (!Array.isArray(historyRows) || historyRows.length === 0) {
    return {
      totalFees: 0,
      totalSpread: 0,
      totalFunding: 0,
      avgTurnoverPct: 0,
      avgFrictionPct: 0,
      avgSpreadPct: 0,
      firstTs: null,
    };
  }

  let totalFees = 0;
  let totalSpread = 0;
  let totalFunding = 0;
  let turnoverSum = 0;
  let frictionWeightedCost = 0;
  let spreadWeightedCost = 0;
  let frictionWeightedNotional = 0;
  let firstTs = null;
  const lev = Math.max(1, toNum(leverage, 1));

  for (const r of historyRows) {
    const ts = normalizeEpochMs(r.timestamp_utc);
    if (ts && (firstTs === null || ts < firstTs)) firstTs = ts;

    const eq = toNum(r.equity, 0);
    const fees = Math.abs(toNum(r.fees_paid, 0));
    const spread = Math.abs(toNum(r.spread_cost, 0));
    const funding = toNum(r.funding_pnl, 0);
    const turn = Math.max(0, toNum(r.turnover_pct, 0));

    totalFees += fees;
    totalSpread += spread;
    totalFunding += funding;
    turnoverSum += turn;

    if (eq > 0 && turn > 0) {
      const tradedNotional = eq * lev * (turn / 100);
      frictionWeightedCost += fees + spread;
      spreadWeightedCost += spread;
      frictionWeightedNotional += tradedNotional;
    }
  }

  const avgTurnoverPct = turnoverSum / historyRows.length;
  const avgFrictionPct =
    frictionWeightedNotional > 0
      ? (frictionWeightedCost / frictionWeightedNotional) * 100
      : 0;
  const avgSpreadPct =
    frictionWeightedNotional > 0
      ? (spreadWeightedCost / frictionWeightedNotional) * 100
      : 0;

  return {
    totalFees,
    totalSpread,
    totalFunding,
    avgTurnoverPct,
    avgFrictionPct,
    avgSpreadPct,
    firstTs,
  };
}

export function computePortfolioLive(
  portfolio,
  okxMap,
  fallbackInitial = DEFAULT_PAPER_BASE_EUR,
  histStats = null
) {
  const safeFallback = fallbackInitial > 0 ? fallbackInitial : DEFAULT_PAPER_BASE_EUR;

  if (!portfolio) {
    return {
      initialCapital: safeFallback,
      walletBalance: safeFallback,
      lastEquity: safeFallback,
      liveEquity: safeFallback,
      navIndex: 100,
      mtmDeltaPct: 0,
      hasLiveMtm: false,
      cumPnlPct: 0,
      maxDdPct: 0,
      totalFees: histStats?.totalFees || 0,
      totalSpread: histStats?.totalSpread || 0,
      totalFunding: histStats?.totalFunding || 0,
      costPct: 0,
      fitness: 0,
      grossNotional: 0,
      longWeightPct: 0,
      shortWeightPct: 0,
      positionsList: [],
    };
  }

  const rawInitial = toNum(portfolio.initial_capital, 0);
  const initialCapital = rawInitial > 0 ? rawInitial : safeFallback;
  const walletBalance = toNum(portfolio.wallet_balance, initialCapital);
  const lastEquity = toNum(portfolio.last_equity, walletBalance);
  const maxDdPct = Math.abs(toNum(portfolio.max_dd_pct, 0));

  const totalFees =
    portfolio.total_fees_eur !== undefined && portfolio.total_fees_eur !== null
      ? Math.abs(toNum(portfolio.total_fees_eur, 0))
      : Math.abs(toNum(histStats?.totalFees, 0));

  const totalSpread =
    portfolio.total_spread_eur !== undefined && portfolio.total_spread_eur !== null
      ? Math.abs(toNum(portfolio.total_spread_eur, 0))
      : Math.abs(toNum(histStats?.totalSpread, 0));

  const totalFunding =
    portfolio.total_funding_eur !== undefined && portfolio.total_funding_eur !== null
      ? toNum(portfolio.total_funding_eur, 0)
      : toNum(histStats?.totalFunding, 0);

  const longsSet = new Set((portfolio.longs || []).map(normalizeCoinKey));
  const shortsSet = new Set((portfolio.shorts || []).map(normalizeCoinKey));
  const rawPositions = portfolio.positions || {};

  let totalUpnl = 0;
  let matchedCount = 0;
  let grossNotional = 0;

  const tempPositions = Object.entries(rawPositions).map(([coinKey, pos]) => {
    const coin = normalizeCoinKey(coinKey);
    const rawQty = toNum(pos?.qty, 0);
    const entryPx = toNum(pos?.entry_px, 0);

    let side = 'LONG';
    if (shortsSet.has(coin)) side = 'SHORT';
    else if (longsSet.has(coin)) side = 'LONG';
    else if (rawQty < 0) side = 'SHORT';

    const absQty = Math.abs(rawQty);
    const notional = absQty * entryPx;
    grossNotional += notional;

    const livePx =
      okxMap[coin] ||
      (coin.startsWith('1000') ? okxMap[coin.slice(4)] : okxMap[`1000${coin}`]) ||
      null;

    let movePct = null;
    let uPnl = null;
    if (livePx && entryPx > 0) {
      matchedCount++;
      const dir = side === 'LONG' ? 1 : -1;
      movePct = ((livePx - entryPx) / entryPx) * 100 * dir;
      uPnl = (livePx - entryPx) * absQty * dir;
      totalUpnl += uPnl;
    }

    return {
      coin,
      side,
      qty: absQty,
      notional,
      entryPx,
      livePx,
      movePct,
      uPnl,
    };
  });

  const posCount = tempPositions.length;
  const refEquityForWeight = lastEquity > 0 ? lastEquity : initialCapital;

  let longWeightPct = 0;
  let shortWeightPct = 0;

  const positionsList = tempPositions.map((p) => {
    const dir = p.side === 'LONG' ? 1 : -1;
    const allocShare =
      grossNotional > 0 ? p.notional / grossNotional : posCount > 0 ? 1 / posCount : 0;
    const absWeightPct =
      refEquityForWeight > 0 && p.notional > 0
        ? (p.notional / refEquityForWeight) * 100
        : allocShare * 100;
    const signedWeightPct = absWeightPct * dir;

    if (p.side === 'LONG') longWeightPct += absWeightPct;
    else shortWeightPct += absWeightPct;

    const navImpactPct =
      p.uPnl !== null && refEquityForWeight > 0 ? (p.uPnl / refEquityForWeight) * 100 : null;

    return {
      ...p,
      allocShare,
      absWeightPct,
      signedWeightPct,
      navImpactPct,
    };
  });

  positionsList.sort((a, b) => {
    if (a.side !== b.side) return a.side === 'LONG' ? -1 : 1;
    return b.absWeightPct - a.absWeightPct;
  });

  const hasLiveMtm = posCount > 0 && matchedCount === posCount;
  const liveEquity = hasLiveMtm ? walletBalance + totalUpnl : lastEquity;
  const mtmDeltaPct =
    hasLiveMtm && initialCapital > 0 ? ((liveEquity - lastEquity) / initialCapital) * 100 : 0;

  const refEquity = hasLiveMtm ? liveEquity : lastEquity;
  const navIndex = initialCapital > 0 ? (refEquity / initialCapital) * 100 : 100;
  const cumPnlPct = navIndex - 100;
  const costPct = initialCapital > 0 ? ((totalFees + totalSpread) / initialCapital) * 100 : 0;
  const fitness = cumPnlPct - 1.5 * maxDdPct - 0.5 * costPct;

  return {
    initialCapital,
    walletBalance,
    lastEquity,
    liveEquity,
    navIndex,
    mtmDeltaPct,
    hasLiveMtm,
    cumPnlPct,
    maxDdPct,
    totalFees,
    totalSpread,
    totalFunding,
    costPct,
    fitness,
    grossNotional,
    longWeightPct,
    shortWeightPct,
    positionsList,
  };
}

export function computeBtcComparison(startTs, okxBtcCandles, okxBtcLivePx) {
  if (!startTs || !Array.isArray(okxBtcCandles) || okxBtcCandles.length === 0) {
    return null;
  }

  let baseCandle = okxBtcCandles[0];
  for (const c of okxBtcCandles) {
    if (c.ts <= startTs) {
      baseCandle = c;
    } else {
      break;
    }
  }

  const startPx = toNum(baseCandle.open || baseCandle.close, 0);
  const currentPx = toNum(okxBtcLivePx, 0) || toNum(okxBtcCandles[okxBtcCandles.length - 1]?.close, 0);

  if (startPx <= 0 || currentPx <= 0) return null;

  const btcReturnPct = ((currentPx - startPx) / startPx) * 100;
  const btcNav = 100 * (1 + btcReturnPct / 100);

  return {
    startPx,
    currentPx,
    btcReturnPct,
    btcNav,
    startTs,
  };
}

function normalizeHistorySeries(rows, initialCapitalFallback = DEFAULT_PAPER_BASE_EUR) {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  const safeInit = initialCapitalFallback > 0 ? initialCapitalFallback : DEFAULT_PAPER_BASE_EUR;
  const points = [];
  let peak = 0;

  for (const r of rows) {
    const ts = normalizeEpochMs(r.timestamp_utc);
    if (!ts) continue;
    const equity = toNum(r.equity, safeInit);
    if (equity > peak) peak = equity;

    const nav = (equity / safeInit) * 100;
    const retPct =
      r.cum_pnl_pct !== undefined && r.cum_pnl_pct !== ''
        ? toNum(r.cum_pnl_pct, nav - 100)
        : nav - 100;
    const ddPct =
      r.max_dd_pct !== undefined && r.max_dd_pct !== ''
        ? -Math.abs(toNum(r.max_dd_pct, 0))
        : peak > 0
          ? ((equity - peak) / peak) * 100
          : 0;

    points.push({
      ts,
      iso: r.timestamp_utc,
      equity,
      nav,
      retPct,
      ddPct,
      turnover: toNum(r.turnover_pct, 0),
    });
  }

  return points.sort((a, b) => a.ts - b.ts);
}

// ============================================================================
// MASTER LOADER
// ============================================================================

export async function loadAllQuantData() {
  const cb = Date.now();
  const [
    botAHistRes,
    botAStateRes,
    botBHistRes,
    botBStateRes,
    botBDecRes,
    arenaHistRes,
    arenaStateRes,
    arenaLogRes,
    okxTickersRes,
    okxBtcRes,
  ] = await Promise.allSettled([
    fetchGitHubText('paper_xsec_history.csv', cb),
    fetchGitHubJson('paper_xsec_state.json', cb),
    fetchGitHubText('paper_xsec_ai_history.csv', cb),
    fetchGitHubJson('paper_xsec_ai_state.json', cb),
    fetchGitHubText('paper_xsec_ai_decisions.jsonl', cb),
    fetchGitHubText('jungle_arena_history.csv', cb),
    fetchGitHubJson('jungle_arena_state.json', cb),
    fetchGitHubText('jungle_evolution_log.jsonl', cb),
    fetchOkxTickers(),
    fetchOkxBtcCandles(),
  ]);

  const errors = [];
  const val = (res, label) => {
    if (res.status === 'fulfilled') return res.value;
    errors.push(`${label}: ${res.reason?.message || 'fetch failed'}`);
    return null;
  };

  const botAHistory = parseCSV(val(botAHistRes, 'paper_xsec_history.csv'));
  const botAState = val(botAStateRes, 'paper_xsec_state.json');
  const botBHistory = parseCSV(val(botBHistRes, 'paper_xsec_ai_history.csv'));
  const botBState = val(botBStateRes, 'paper_xsec_ai_state.json');
  const botBDecisions = parseJSONL(val(botBDecRes, 'paper_xsec_ai_decisions.jsonl'));
  const arenaHistory = parseCSV(val(arenaHistRes, 'jungle_arena_history.csv'));
  const arenaState = val(arenaStateRes, 'jungle_arena_state.json');
  const arenaLog = parseJSONL(val(arenaLogRes, 'jungle_evolution_log.jsonl'));

  const okxTickers =
    okxTickersRes.status === 'fulfilled' ? okxTickersRes.value : { ok: false, map: {} };
  const okxBtcCandles =
    okxBtcRes.status === 'fulfilled' ? okxBtcRes.value : [];
  const okxBtcLivePx = okxTickers.map?.BTC || null;

  const arenaHistoryByEntity = {};
  for (const row of arenaHistory) {
    const eid = row.entity_id;
    if (!eid) continue;
    if (!arenaHistoryByEntity[eid]) arenaHistoryByEntity[eid] = [];
    arenaHistoryByEntity[eid].push(row);
  }

  const regimeEvents = arenaLog
    .filter((e) => e.event === 'regime_allocation')
    .sort((a, b) => (normalizeEpochMs(b.timestamp_utc) || 0) - (normalizeEpochMs(a.timestamp_utc) || 0));
  const latestRegimeLog = regimeEvents[0] || null;

  const rawWeights = arenaState?.last_apex_weights || {};
  const maxRawWeight = Math.max(0, ...Object.values(rawWeights).map((w) => toNum(w, 0)));
  const weightScale = maxRawWeight > 0 && maxRawWeight <= 1.0001 ? 100 : 1;

  const arenaInitial = toNum(arenaState?.initial_capital, 0) || DEFAULT_PAPER_BASE_EUR;

  const speciesEnriched = (arenaState?.species || []).map((sp) => {
    const histRows = arenaHistoryByEntity[sp.id] || [];
    const histStats = computeHistoryStats(histRows, 1);
    const metrics = computePortfolioLive(sp.portfolio, okxTickers.map, arenaInitial, histStats);
    const apexWeightPct = toNum(rawWeights[sp.id], 0) * weightScale;

    return {
      ...sp,
      metrics,
      histStats,
      avgTurnoverPct: histStats.avgTurnoverPct,
      apexWeightPct,
      isKing: arenaState?.crowned_king === sp.id || arenaState?.crowned_king === sp.name,
      rationale: latestRegimeLog?.species_rationale?.[sp.id] || null,
      fitScore: latestRegimeLog?.species_fit?.[sp.id] ?? null,
    };
  });

  speciesEnriched.sort((a, b) => b.metrics.fitness - a.metrics.fitness);
  const arenaLeader = speciesEnriched[0] || null;

  const apexHistRows = arenaHistoryByEntity.apex_meta || [];
  const apexHistStats = computeHistoryStats(apexHistRows, 1);
  const apexMetrics = computePortfolioLive(arenaState?.apex_meta, okxTickers.map, arenaInitial, apexHistStats);

  const botALev = toNum(botAState?.leverage, 1) || 1;
  const botAHistStats = computeHistoryStats(botAHistory, botALev);
  const botAMetrics = computePortfolioLive(
    botAState,
    okxTickers.map,
    toNum(botAState?.initial_capital, 0) || DEFAULT_PAPER_BASE_EUR,
    botAHistStats
  );

  const botBLev = toNum(botBState?.leverage, 1) || 1;
  const botBHistStats = computeHistoryStats(botBHistory, botBLev);
  const botBMetrics = computePortfolioLive(
    botBState,
    okxTickers.map,
    toNum(botBState?.initial_capital, 0) || DEFAULT_PAPER_BASE_EUR,
    botBHistStats
  );

  const botASeries = normalizeHistorySeries(botAHistory, botAMetrics.initialCapital);
  const botBSeries = normalizeHistorySeries(botBHistory, botBMetrics.initialCapital);
  const apexSeries = normalizeHistorySeries(apexHistRows, apexMetrics.initialCapital);
  const leaderSeries = arenaLeader
    ? normalizeHistorySeries(arenaHistoryByEntity[arenaLeader.id] || [], arenaLeader.metrics.initialCapital)
    : [];

  const allStartTs = [botASeries[0]?.ts, botBSeries[0]?.ts, apexSeries[0]?.ts].filter(Boolean);
  const minTs = allStartTs.length > 0 ? Math.min(...allStartTs) : null;
  let btcSeries = [];
  if (minTs && okxBtcCandles.length > 0) {
    const filtered = okxBtcCandles.filter((c) => c.ts >= minTs - 86400000);
    if (filtered.length > 0) {
      const basePx = filtered[0].close;
      let peakPx = basePx;
      btcSeries = filtered.map((c) => {
        if (c.close > peakPx) peakPx = c.close;
        const retPct = ((c.close - basePx) / basePx) * 100;
        const nav = 100 * (1 + retPct / 100);
        const equity = DEFAULT_PAPER_BASE_EUR * (nav / 100);
        const ddPct = ((c.close - peakPx) / peakPx) * 100;
        return {
          ts: c.ts,
          iso: new Date(c.ts).toISOString(),
          equity,
          nav,
          retPct,
          ddPct,
          turnover: 0,
        };
      });
    }
  }

  const feed = [];
  for (const d of botBDecisions) {
    const ts = normalizeEpochMs(d.timestamp_utc) || 0;
    const vetoLongs = d.veto_longs && typeof d.veto_longs === 'object' ? d.veto_longs : {};
    const vetoShorts = d.veto_shorts && typeof d.veto_shorts === 'object' ? d.veto_shorts : {};
    feed.push({
      id: `veto_${ts}_${feed.length}`,
      type: 'veto',
      ts,
      iso: d.timestamp_utc,
      model: d.model || 'deepseek',
      grounding: d.web_grounded ? 'WEB' : toNum(d.rss_count, 0) > 0 ? 'RSS' : 'LOCAL',
      rssCount: toNum(d.rss_count, 0),
      tokensIn: toNum(d.prompt_tokens, 0),
      tokensOut: toNum(d.completion_tokens, 0),
      costUsd: toNum(d.cost_usd, 0),
      marketNote: d.market_note || '',
      vetoLongs,
      vetoShorts,
      vetoCount: Object.keys(vetoLongs).length + Object.keys(vetoShorts).length,
      rawLongs: Array.isArray(d.raw_longs) ? d.raw_longs : [],
      rawShorts: Array.isArray(d.raw_shorts) ? d.raw_shorts : [],
    });
  }

  for (const e of arenaLog) {
    const ts = normalizeEpochMs(e.timestamp_utc) || 0;
    if (e.event === 'regime_allocation') {
      feed.push({
        id: `regime_${ts}_${feed.length}`,
        type: 'regime',
        ts,
        iso: e.timestamp_utc,
        model: e.model || 'deepseek',
        grounding: e.web_grounded ? 'WEB' : 'LOCAL',
        tokensIn: toNum(e.tokens?.in, 0),
        tokensOut: toNum(e.tokens?.out, 0),
        costUsd: toNum(e.cost_usd, 0),
        regime: e.regime || 'UNKNOWN',
        confidence: normalizeConfidencePct(e.confidence),
        macroThesis: e.macro_thesis || '',
        riskWarning: e.risk_warning || '',
        speciesFit: e.species_fit || {},
        speciesRationale: e.species_rationale || {},
      });
    } else if (e.event === 'evolution') {
      feed.push({
        id: `evo_${ts}_${feed.length}`,
        type: 'evolution',
        ts,
        iso: e.timestamp_utc,
        model: 'evolution-engine',
        grounding: 'BACKTEST',
        tokensIn: 0,
        tokensOut: 0,
        costUsd: toNum(e.cost_usd, 0),
        reason: e.reason || '',
        eliminated: e.eliminated || '',
        autopsy: e.autopsy || '',
        candidatesTested: toNum(e.candidates_tested, 0),
        winner: e.winner || null,
      });
    }
  }

  feed.sort((a, b) => b.ts - a.ts);

  const lastRebalCandidates = [
    normalizeEpochMs(botAState?.last_rebalance_ts),
    normalizeEpochMs(botBState?.last_rebalance_ts),
    normalizeEpochMs(arenaState?.last_rebalance_ts),
  ].filter(Boolean);
  const latestRebalTs = lastRebalCandidates.length > 0 ? Math.max(...lastRebalCandidates) : null;

  const totalAiSpendUsd =
    toNum(botBState?.ai_spend_usd, 0) + toNum(arenaState?.ai_spend_usd, 0);

  const avgRealFrictionPct = (() => {
    const vals = [botAHistStats.avgFrictionPct, botBHistStats.avgFrictionPct, apexHistStats.avgFrictionPct].filter(
      (v) => v > 0
    );
    if (vals.length === 0) return 0;
    return vals.reduce((s, v) => s + v, 0) / vals.length;
  })();

  const combinedFundingPct = (() => {
    const totalInit =
      botAMetrics.initialCapital + botBMetrics.initialCapital + apexMetrics.initialCapital;
    const totalFund =
      botAMetrics.totalFunding + botBMetrics.totalFunding + apexMetrics.totalFunding;
    return totalInit > 0 ? (totalFund / totalInit) * 100 : 0;
  })();

  const latestBotBDecision = botBDecisions.length > 0 ? botBDecisions[botBDecisions.length - 1] : null;
  const referencePaperBase = botAMetrics.initialCapital || arenaInitial || DEFAULT_PAPER_BASE_EUR;
  const referenceLeverage = toNum(botAState?.leverage, 1) || 1;

  return {
    fetchedAt: Date.now(),
    errors,
    okxLive: okxTickers.ok,
    okxBtcCandles,
    okxBtcLivePx,
    referencePaperBase,
    referenceLeverage,
    latestRebalTs,
    totalAiSpendUsd,
    avgRealFrictionPct,
    combinedFundingPct,
    botA: {
      state: botAState,
      history: botAHistory,
      metrics: botAMetrics,
      histStats: botAHistStats,
    },
    botB: {
      state: botBState,
      history: botBHistory,
      metrics: botBMetrics,
      histStats: botBHistStats,
      latestDecision: latestBotBDecision,
    },
    arena: {
      state: arenaState,
      species: speciesEnriched,
      leader: arenaLeader,
      apex: {
        metrics: apexMetrics,
        histStats: apexHistStats,
      },
      graveyard: Array.isArray(arenaState?.graveyard) ? arenaState.graveyard : [],
    },
    chartSeries: {
      botA: botASeries,
      botB: botBSeries,
      apex: apexSeries,
      leader: leaderSeries,
      btc: btcSeries,
    },
    feed,
  };
}
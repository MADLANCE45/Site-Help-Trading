import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AI_BUDGET_USD,
  DEFAULT_PAPER_BASE_EUR,
  FRICTION_TARGET_PCT,
  loadAllQuantData,
  normalizeConfidencePct,
  normalizeEpochMs,
  fmtEur,
  fmtNav,
  fmtPct,
  fmtPrice,
  fmtUsd,
  fmtUtcShort,
} from '../utils/quantData';
import QuantChart from '../components/quant/QuantChart';
import CapitalSimulator from '../components/quant/CapitalSimulator';

// ============================================================================
// I18N DICTIONARY (DEFAULT: EN, SWITCHABLE TO IT)
// ============================================================================

const COPY = {
  en: {
    pageTitle: 'Quant Arena',
    demoBadge: 'Market-Neutral Paper Model',
    statusSyncing: 'Syncing',
    statusPartial: 'Partial feed',
    statusActive: 'Live telemetry',
    lastRebal: 'Last rebalance',
    cycles: 'Cycles',
    aiSpend: 'AI spend',
    okxMtm: 'OKX MtM',
    refresh: 'Refresh',
    refPaperBase: 'Reference Paper Base',
    refLeverage: 'Leverage',
    refAudit: 'Audit: GitHub Raw',
    partialWarning: 'Partial feed notice: some data sources could not be reached',
    kpi: {
      botATitle: 'Bot A — XSec #6',
      botATag: 'Pure Quant',
      botBTitle: 'Bot B — +AI Veto',
      botBTag: 'DeepSeek',
      apexTitle: 'Apex Meta',
      apexTag: 'AI + Fitness',
      leaderTitle: 'Arena Leader',
      frictionTitle: 'Real Friction',
      target: 'Target',
      navLabel: 'NAV',
      maxDd: 'Max DD',
      lev: 'Lev',
      vsBotA: 'vs Bot A',
      vetoes: 'Vetoes',
      evolutions: 'Evolutions',
      fitness: 'Fitness',
      feeSpread: 'Fee + Spread',
      cumFunding: 'Funding %',
    },
    arena: {
      title: 'Jungle Arena — Evolutionary Standings & Apex Weights',
      subtitle: 'Ranked by risk-adjusted Fitness (CumPnL% - 1.5x MaxDD% - 0.5x Cost%)',
      graveyard: 'Graveyard',
      colRank: 'Rank',
      colEntity: 'Species / Entity',
      colNav: 'NAV (Base 100)',
      colCum: 'Cum %',
      colDd: 'Max DD %',
      colTurnover: 'Turnover',
      colFitness: 'Fitness',
      colWeight: 'Apex Weight',
      metaName: 'Apex Meta Portfolio',
      metaSub: 'Weighted ensemble driven by Fitness + DeepSeek Regime Fit',
      dnaTitle: 'DNA Parameters',
      regimeFitTitle: 'DeepSeek Regime Fit',
      noRationale: 'No specific species evaluation in the latest regime log.',
      bornUtc: 'Created (UTC)',
      openPositions: 'Open Positions',
      noPositions: 'No open positions.',
      graveyardTitle: 'Extinct Species Archive',
      graveyardEmpty: 'No extinct species recorded in the evolutionary graveyard yet.',
      colExtinct: 'Extinct UTC',
      colFinalNav: 'Final NAV',
      colReason: 'Reason',
    },
    positions: {
      title: 'Open Positions & Execution Friction',
      simActiveBadge: 'Scaled to Simulated Capital',
      colCoin: 'Asset',
      colSide: 'Side',
      colWeight: 'Weight %',
      colNotional: 'Sim. Notional',
      colEntry: 'Entry',
      colLive: 'Live Mid',
      colMove: 'Move %',
      colImpact: 'NAV Impact',
      colUpnl: 'Sim. uPnL',
      empty: 'No open positions for this portfolio.',
      totalFunding: 'Funding Return',
      totalFees: 'Fees Impact',
      realSpread: 'Spread Impact',
      avgTurnover: 'Avg Turnover',
    },
    feed: {
      title: 'DeepSeek Intelligence & Audit Log',
      events: 'events',
      currentRegime: 'Current Market Regime',
      riskWarning: 'Risk warning',
      latestBotBNote: 'Latest Bot B market note',
      filterAll: 'All',
      filterRegime: 'Arena Regime',
      filterVeto: 'Bot B Vetoes',
      filterEvo: 'Evolutions',
      empty: 'No events matching this filter.',
      noVetoApplied: 'No vetoes applied. Full portfolio approved.',
      confidence: 'Confidence',
      eliminated: 'Eliminated',
      born: 'Born',
      candidates: 'Candidates tested',
      auditLog: 'Audit entry',
      cost: 'Cost',
    },
    ago: {
      min: (m) => `${m}m ago`,
      hr: (h) => `${h}h ago`,
      day: (d) => `${d}d ago`,
    },
  },
  it: {
    pageTitle: 'Quant Arena',
    demoBadge: 'Modello Paper Market-Neutral',
    statusSyncing: 'Sincronizzazione',
    statusPartial: 'Feed parziale',
    statusActive: 'Telemetria live',
    lastRebal: 'Ultimo ribilanciamento',
    cycles: 'Cicli',
    aiSpend: 'Spesa AI',
    okxMtm: 'OKX MtM',
    refresh: 'Aggiorna',
    refPaperBase: 'Base Paper di Riferimento',
    refLeverage: 'Leva',
    refAudit: 'Audit: GitHub Raw',
    partialWarning: 'Avviso feed parziale: alcune sorgenti dati non sono raggiungibili',
    kpi: {
      botATitle: 'Bot A — XSec #6',
      botATag: 'Pure Quant',
      botBTitle: 'Bot B — +AI Veto',
      botBTag: 'DeepSeek',
      apexTitle: 'Apex Meta',
      apexTag: 'AI + Fitness',
      leaderTitle: 'Leader Arena',
      frictionTitle: 'Attrito Reale',
      target: 'Target',
      navLabel: 'NAV',
      maxDd: 'Max DD',
      lev: 'Leva',
      vsBotA: 'vs Bot A',
      vetoes: 'Veti',
      evolutions: 'Evoluzioni',
      fitness: 'Fitness',
      feeSpread: 'Fee + Spread',
      cumFunding: 'Funding %',
    },
    arena: {
      title: 'Jungle Arena — Classifica Evolutiva e Pesi Apex',
      subtitle: 'Ordinata per Fitness aggiustata per il rischio (CumPnL% - 1.5x MaxDD% - 0.5x Cost%)',
      graveyard: 'Graveyard',
      colRank: 'Pos.',
      colEntity: 'Specie / Entità',
      colNav: 'NAV (Base 100)',
      colCum: 'Cum %',
      colDd: 'Max DD %',
      colTurnover: 'Turnover',
      colFitness: 'Fitness',
      colWeight: 'Peso Apex',
      metaName: 'Portafoglio Apex Meta',
      metaSub: 'Allocazione pesata guidata da Fitness + DeepSeek Regime Fit',
      dnaTitle: 'Parametri DNA',
      regimeFitTitle: 'Valutazione Regime DeepSeek',
      noRationale: 'Nessuna valutazione specifica nel log di regime corrente.',
      bornUtc: 'Creata (UTC)',
      openPositions: 'Posizioni Aperte',
      noPositions: 'Nessuna posizione aperta.',
      graveyardTitle: 'Archivio Specie Estinte',
      graveyardEmpty: 'Nessuna specie estinta registrata nel cimitero evolutivo.',
      colExtinct: 'Estinta UTC',
      colFinalNav: 'NAV Finale',
      colReason: 'Motivo',
    },
    positions: {
      title: 'Posizioni Aperte e Attrito Reale',
      simActiveBadge: 'Scalato su Capitale Simulato',
      colCoin: 'Asset',
      colSide: 'Lato',
      colWeight: 'Peso %',
      colNotional: 'Nozionale Sim.',
      colEntry: 'Entry',
      colLive: 'Live Mid',
      colMove: 'Var. %',
      colImpact: 'Impatto NAV',
      colUpnl: 'uPnL Sim.',
      empty: 'Nessuna posizione aperta per questo portafoglio.',
      totalFunding: 'Rendimento Funding',
      totalFees: 'Impatto Fee',
      realSpread: 'Impatto Spread',
      avgTurnover: 'Turnover Medio',
    },
    feed: {
      title: 'DeepSeek Intelligence e Audit Log',
      events: 'eventi',
      currentRegime: 'Regime di Mercato Corrente',
      riskWarning: 'Avviso rischio',
      latestBotBNote: 'Ultima nota di mercato Bot B',
      filterAll: 'Tutti',
      filterRegime: 'Regime Arena',
      filterVeto: 'Veti Bot B',
      filterEvo: 'Evoluzioni',
      empty: 'Nessun evento presente per questo filtro.',
      noVetoApplied: 'Nessun veto applicato. Portafoglio approvato integralmente.',
      confidence: 'Confidenza',
      eliminated: 'Eliminata',
      born: 'Nata',
      candidates: 'Candidati testati',
      auditLog: 'Voce audit',
      cost: 'Costo',
    },
    ago: {
      min: (m) => `${m}m fa`,
      hr: (h) => `${h}h fa`,
      day: (d) => `${d}g fa`,
    },
  },
};

// ============================================================================
// MINIMAL SVG ICONS (1.5px stroke)
// ============================================================================

const RefreshIcon = ({ spinning }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    className={`w-3.5 h-3.5 ${spinning ? 'animate-spin' : ''}`}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"
    />
  </svg>
);

const ChevronIcon = ({ open }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
  </svg>
);

const BackIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
  </svg>
);

// ============================================================================
// HELPERS
// ============================================================================

function pnlColor(val) {
  if (val > 0) return 'text-emerald-400';
  if (val < 0) return 'text-rose-400';
  return 'text-slate-400';
}

function regimeBadgeClass(regime) {
  const r = String(regime || '').toUpperCase();
  if (r.includes('CRASH') || r.includes('PANIC') || r.includes('BEAR') || r.includes('RISK_OFF')) {
    return 'bg-rose-500/10 text-rose-300 border-rose-500/25';
  }
  if (r.includes('SQUEEZE') || r.includes('ROTATION') || r.includes('CHOP') || r.includes('CAUTION')) {
    return 'bg-amber-500/10 text-amber-300 border-amber-500/25';
  }
  if (r.includes('TREND') || r.includes('BULL') || r.includes('RISK_ON')) {
    return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25';
  }
  return 'bg-slate-800 text-slate-300 border-slate-700';
}

function formatElapsedLocalized(tsInput, agoCopy) {
  const ms = normalizeEpochMs(tsInput);
  if (!ms) return '--';
  const diffMs = Math.max(0, Date.now() - ms);
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return agoCopy.min(mins);
  const hrs = diffMs / 3600000;
  if (hrs < 48) return agoCopy.hr(hrs.toFixed(1));
  return agoCopy.day((hrs / 24).toFixed(1));
}

// ============================================================================
// MAIN PAGE
// ============================================================================

export const QuantArena = () => {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem('memesaver_arena_lang');
      return saved === 'it' ? 'it' : 'en';
    } catch {
      return 'en';
    }
  });

  const handleLangChange = (nextLang) => {
    setLang(nextLang);
    try {
      localStorage.setItem('memesaver_arena_lang', nextLang);
    } catch {
      // ignore storage errors
    }
  };

  const t = COPY[lang] || COPY.en;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Simulator state (lifted to sync with Chart & Open Positions Table)
  const [simCapital, setSimCapital] = useState(5000);
  const [simEngine, setSimEngine] = useState('botB'); // 'botA' | 'botB' | 'apex'
  const [applySimToPositions, setApplySimToPositions] = useState(false);

  const [selectedSpeciesId, setSelectedSpeciesId] = useState(null);
  const [showGraveyard, setShowGraveyard] = useState(false);
  const [posTab, setPosTab] = useState('botB');
  const [feedFilter, setFeedFilter] = useState('all');

  const handleSimEngineChange = (nextEngine) => {
    setSimEngine(nextEngine);
    if (applySimToPositions) {
      setPosTab(nextEngine);
    }
  };

  const handleToggleApplySim = (checked) => {
    setApplySimToPositions(checked);
    if (checked) {
      setPosTab(simEngine);
    }
  };

  const refreshData = useCallback(async (isInitial = false) => {
    if (isInitial) setLoading(true);
    else setRefreshing(true);
    try {
      const payload = await loadAllQuantData();
      setData(payload);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    refreshData(true);
  }, [refreshData]);

  const botA = data?.botA;
  const botB = data?.botB;
  const arena = data?.arena;
  const lastRegime = arena?.state?.last_regime || null;
  const regimeConf = normalizeConfidencePct(lastRegime?.confidence);
  const botBvsBotADelta =
    botA && botB ? botB.metrics.cumPnlPct - botA.metrics.cumPnlPct : 0;

  const activePositionPortfolio = useMemo(() => {
    if (!data) return null;
    if (posTab === 'botA') return { metrics: data.botA.metrics, histStats: data.botA.histStats };
    if (posTab === 'botB') return { metrics: data.botB.metrics, histStats: data.botB.histStats };
    return { metrics: data.arena.apex.metrics, histStats: data.arena.apex.histStats };
  }, [data, posTab]);

  const filteredFeed = useMemo(() => {
    if (!data?.feed) return [];
    if (feedFilter === 'all') return data.feed;
    return data.feed.filter((item) => item.type === feedFilter);
  }, [data, feedFilter]);

  const aiBudgetPct = Math.min(100, ((data?.totalAiSpendUsd || 0) / AI_BUDGET_USD) * 100);
  const systemDegraded = (data?.errors?.length || 0) > 0;
  const refPaperBase = data?.referencePaperBase || DEFAULT_PAPER_BASE_EUR;
  const refLeverage = data?.referenceLeverage || 1;

  // Percentage impact metrics for Open Positions footer
  const posInitCap =
    activePositionPortfolio?.metrics?.initialCapital > 0
      ? activePositionPortfolio.metrics.initialCapital
      : DEFAULT_PAPER_BASE_EUR;
  const posScale = simCapital / posInitCap;
  const posFundingPct = ((activePositionPortfolio?.metrics?.totalFunding || 0) / posInitCap) * 100;
  const posFeesPct = -((activePositionPortfolio?.metrics?.totalFees || 0) / posInitCap) * 100;
  const posSpreadPct = -((activePositionPortfolio?.metrics?.totalSpread || 0) / posInitCap) * 100;

  return (
    <div className="min-h-screen bg-[#0D1017] text-slate-200 font-sans antialiased">
      {/* ====================================================================
          A) TOP TELEMETRY BAR
         ==================================================================== */}
      <header className="sticky top-0 z-30 bg-[#0D1017]/95 backdrop-blur-md border-b border-[#1E2433]">
        <div className="max-w-[1400px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          {/* Left: Breadcrumb + Model Tag */}
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors shrink-0"
            >
              <BackIcon />
              <span className="text-sm font-semibold text-slate-100">MemeSaver</span>
            </Link>
            <span className="text-slate-700">/</span>
            <h1 className="text-sm font-semibold text-white truncate">{t.pageTitle}</h1>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-sky-500/10 text-sky-300 border border-sky-500/20 shrink-0">
              {t.demoBadge}
            </span>
          </div>

          {/* Right: Regime, Budget, Language Toggle, Refresh */}
          <div className="flex items-center gap-2.5 shrink-0">
            {lastRegime?.regime && (
              <span
                className={`hidden md:inline-flex items-center px-2.5 py-1 rounded-md border font-mono text-xs tabular-nums ${regimeBadgeClass(
                  lastRegime.regime
                )}`}
              >
                {lastRegime.regime.replace(/_/g, ' ')} · {regimeConf}%
              </span>
            )}

            <div className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-md bg-[#131722] border border-[#222838] text-xs font-mono tabular-nums">
              <span className="font-sans text-slate-400">{t.aiSpend}</span>
              <span className="text-slate-200 font-medium">
                {fmtUsd(data?.totalAiSpendUsd || 0, 2)} / ${AI_BUDGET_USD.toFixed(2)}
              </span>
              <div className="w-12 h-1.5 rounded-full bg-[#1E2433] overflow-hidden">
                <div
                  className="h-full bg-sky-400 rounded-full"
                  style={{ width: `${aiBudgetPct}%` }}
                />
              </div>
            </div>

            {/* EN | IT Language Switcher */}
            <div className="inline-flex p-0.5 rounded-lg bg-[#131722] border border-[#222838]">
              <button
                type="button"
                onClick={() => handleLangChange('en')}
                className={`px-2 py-1 text-xs font-medium rounded-md transition-colors ${
                  lang === 'en' ? 'bg-[#222A3D] text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => handleLangChange('it')}
                className={`px-2 py-1 text-xs font-medium rounded-md transition-colors ${
                  lang === 'it' ? 'bg-[#222A3D] text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                IT
              </button>
            </div>

            <button
              type="button"
              onClick={() => refreshData(false)}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1A2030] hover:bg-[#232B40] border border-[#2B3347] text-slate-100 text-xs font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshIcon spinning={refreshing || loading} />
              <span className="hidden sm:inline">{t.refresh}</span>
            </button>
          </div>
        </div>

        {/* Sub-bar: Discrete Audit & Reference Paper Base Metadata */}
        <div className="border-t border-[#191E2B] bg-[#0B0E14]">
          <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-xs text-slate-400 tabular-nums">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <span className="inline-flex items-center gap-2 text-slate-300">
                <span
                  className={`w-2 h-2 rounded-full ${
                    loading
                      ? 'bg-slate-500'
                      : systemDegraded
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                  }`}
                />
                {loading ? t.statusSyncing : systemDegraded ? t.statusPartial : t.statusActive}
              </span>
              <span>
                {t.lastRebal}:{' '}
                <span className="font-mono text-slate-200">{fmtUtcShort(data?.latestRebalTs)}</span>{' '}
                <span className="text-slate-500">
                  ({formatElapsedLocalized(data?.latestRebalTs, t.ago)})
                </span>
              </span>
              <span className="font-mono">
                {t.cycles}: Bot A/B #{botA?.state?.rebalance_count ?? 0} · Arena #
                {arena?.state?.arena_rebalance_count ?? 0}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-slate-500">
              <span>
                {t.refPaperBase}: {Math.round(refPaperBase)} EUR
              </span>
              <span className="text-slate-700">|</span>
              <span>
                {t.refLeverage}: {refLeverage.toFixed(1)}x
              </span>
              <span className="text-slate-700">|</span>
              <span>{t.refAudit}</span>
              <span className="text-slate-700">|</span>
              <span className={data?.okxLive ? 'text-emerald-400' : 'text-slate-500'}>
                {t.okxMtm}: {data?.okxLive ? 'LIVE' : 'OFF'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-[1400px] mx-auto px-4 md:px-6 py-6 space-y-6">
        {systemDegraded && (
          <div className="px-4 py-2.5 border border-amber-500/30 bg-amber-500/10 rounded-lg text-xs text-amber-200">
            {t.partialWarning}: {data.errors.join(' · ')}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="h-28 bg-[#131722] border border-[#222838] rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : (
          <>
            {/* ====================================================================
                B) KPI STRIP — CUMULATIVE % & NAV INDEX (BASE 100.00)
               ==================================================================== */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Bot A */}
              <div className="bg-[#131722] border border-[#222838] rounded-xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-400">{t.kpi.botATitle}</span>
                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#1B2131] text-slate-400">
                    {t.kpi.botATag}
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2 font-mono tabular-nums">
                  <span className={`text-2xl font-semibold tracking-tight ${pnlColor(botA?.metrics?.cumPnlPct)}`}>
                    {fmtPct(botA?.metrics?.cumPnlPct)}
                  </span>
                  <span className="text-xs text-slate-300">
                    {t.kpi.navLabel} {fmtNav(botA?.metrics?.navIndex)}
                  </span>
                </div>
                <div className="mt-3 pt-2.5 border-t border-[#1E2433] flex items-center justify-between text-xs font-mono text-slate-400 tabular-nums">
                  <span>
                    {t.kpi.maxDd} {fmtPct(-(botA?.metrics?.maxDdPct || 0))}
                  </span>
                  <span>
                    {t.kpi.lev} {(botA?.state?.leverage ?? 1).toFixed(1)}x
                  </span>
                </div>
              </div>

              {/* Bot B */}
              <div className="bg-[#131722] border border-[#222838] rounded-xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-400">{t.kpi.botBTitle}</span>
                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-300">
                    {t.kpi.botBTag}
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2 font-mono tabular-nums">
                  <span className={`text-2xl font-semibold tracking-tight ${pnlColor(botB?.metrics?.cumPnlPct)}`}>
                    {fmtPct(botB?.metrics?.cumPnlPct)}
                  </span>
                  <span className="text-xs text-slate-300">
                    {t.kpi.navLabel} {fmtNav(botB?.metrics?.navIndex)}
                  </span>
                </div>
                <div className="mt-3 pt-2.5 border-t border-[#1E2433] flex items-center justify-between text-xs font-mono text-slate-400 tabular-nums">
                  <span>
                    {t.kpi.vsBotA}{' '}
                    <strong className={`font-medium ${pnlColor(botBvsBotADelta)}`}>
                      {fmtPct(botBvsBotADelta)}
                    </strong>
                  </span>
                  <span>
                    {t.kpi.vetoes} {botB?.state?.ai_vetoes_total ?? 0}
                  </span>
                </div>
              </div>

              {/* Apex Meta */}
              <div className="bg-[#131722] border border-[#2B354B] rounded-xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-200">{t.kpi.apexTitle}</span>
                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300">
                    {t.kpi.apexTag}
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2 font-mono tabular-nums">
                  <span className={`text-2xl font-semibold tracking-tight ${pnlColor(arena?.apex?.metrics?.cumPnlPct)}`}>
                    {fmtPct(arena?.apex?.metrics?.cumPnlPct)}
                  </span>
                  <span className="text-xs text-slate-200">
                    {t.kpi.navLabel} {fmtNav(arena?.apex?.metrics?.navIndex)}
                  </span>
                </div>
                <div className="mt-3 pt-2.5 border-t border-[#1E2433] flex items-center justify-between text-xs font-mono text-slate-400 tabular-nums">
                  <span>
                    {t.kpi.maxDd} {fmtPct(-(arena?.apex?.metrics?.maxDdPct || 0))}
                  </span>
                  <span>
                    {t.kpi.evolutions} #{arena?.state?.evolutions_count ?? 0}
                  </span>
                </div>
              </div>

              {/* Arena Leader */}
              <div className="bg-[#131722] border border-[#222838] rounded-xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-400 truncate">
                    {arena?.leader?.name || t.kpi.leaderTitle}
                  </span>
                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 shrink-0">
                    Gen {arena?.leader?.generation ?? 1}
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2 font-mono tabular-nums">
                  <span className={`text-2xl font-semibold tracking-tight ${pnlColor(arena?.leader?.metrics?.cumPnlPct)}`}>
                    {fmtPct(arena?.leader?.metrics?.cumPnlPct)}
                  </span>
                  <span className="text-xs text-slate-300">
                    {t.kpi.navLabel} {fmtNav(arena?.leader?.metrics?.navIndex)}
                  </span>
                </div>
                <div className="mt-3 pt-2.5 border-t border-[#1E2433] flex items-center justify-between text-xs font-mono text-slate-400 tabular-nums">
                  <span>
                    {t.kpi.fitness} {(arena?.leader?.metrics?.fitness ?? 0).toFixed(2)}
                  </span>
                  <span>
                    {t.kpi.maxDd} {fmtPct(-(arena?.leader?.metrics?.maxDdPct || 0))}
                  </span>
                </div>
              </div>

              {/* Real Friction & Funding % */}
              <div className="bg-[#131722] border border-[#222838] rounded-xl p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-400">{t.kpi.frictionTitle}</span>
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded font-mono ${
                      (data?.avgRealFrictionPct || 0) <= FRICTION_TARGET_PCT
                        ? 'bg-emerald-500/10 text-emerald-300'
                        : 'bg-amber-500/10 text-amber-300'
                    }`}
                  >
                    {t.kpi.target} {FRICTION_TARGET_PCT}%
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2 font-mono tabular-nums">
                  <span className="text-2xl font-semibold tracking-tight text-white">
                    {fmtPct(data?.avgRealFrictionPct || 0, false, 3)}
                  </span>
                  <span className="font-sans text-xs text-slate-500">{t.kpi.feeSpread}</span>
                </div>
                <div className="mt-3 pt-2.5 border-t border-[#1E2433] flex items-center justify-between text-xs font-mono text-slate-400 tabular-nums">
                  <span className="font-sans">{t.kpi.cumFunding}</span>
                  <span className={`font-medium ${pnlColor(data?.combinedFundingPct)}`}>
                    {fmtPct(data?.combinedFundingPct || 0, true, 3)}
                  </span>
                </div>
              </div>
            </section>

            {/* ====================================================================
                C) MAIN INTERACTIVE CHART (NAV Base 100 Default + Sim Capital)
               ==================================================================== */}
            <QuantChart
              chartSeries={data?.chartSeries}
              leaderName={arena?.leader?.name}
              simCapital={simCapital}
              lang={lang}
            />

            {/* ====================================================================
                D) DEMO CAPITAL SIMULATOR (MARKET-NEUTRAL)
               ==================================================================== */}
            <CapitalSimulator
              data={data}
              capital={simCapital}
              onCapitalChange={setSimCapital}
              engine={simEngine}
              onEngineChange={handleSimEngineChange}
              applyToPositions={applySimToPositions}
              onToggleApplyToPositions={handleToggleApplySim}
              lang={lang}
            />

            {/* ====================================================================
                E) JUNGLE ARENA — STANDINGS (NAV BASE 100 & CUM %)
               ==================================================================== */}
            <section className="bg-[#131722] border border-[#222838] rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-[#222838] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-100">{t.arena.title}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{t.arena.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGraveyard((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#2B3347] bg-[#1A2030] hover:bg-[#232B40] rounded-lg text-xs font-medium text-slate-200 transition-colors"
                >
                  <span>
                    {t.arena.graveyard} ({arena?.graveyard?.length || 0})
                  </span>
                  <ChevronIcon open={showGraveyard} />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#222838] bg-[#10141E] text-xs font-medium text-slate-400">
                      <th className="py-3 px-5 w-14">{t.arena.colRank}</th>
                      <th className="py-3 px-4">{t.arena.colEntity}</th>
                      <th className="py-3 px-4 text-right">{t.arena.colNav}</th>
                      <th className="py-3 px-4 text-right">{t.arena.colCum}</th>
                      <th className="py-3 px-4 text-right">{t.arena.colDd}</th>
                      <th className="py-3 px-4 text-right">{t.arena.colTurnover}</th>
                      <th className="py-3 px-4 text-right">{t.arena.colFitness}</th>
                      <th className="py-3 px-5 text-right min-w-[170px]">{t.arena.colWeight}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1D2332] tabular-nums">
                    {(arena?.species || []).map((sp, idx) => {
                      const isSelected = selectedSpeciesId === sp.id;
                      return (
                        <React.Fragment key={sp.id}>
                          <tr
                            onClick={() => setSelectedSpeciesId(isSelected ? null : sp.id)}
                            className={`cursor-pointer transition-colors ${
                              isSelected ? 'bg-[#1A2030]' : 'hover:bg-[#171C29]'
                            }`}
                          >
                            <td className="py-3.5 px-5 font-mono text-slate-500 text-xs font-medium">
                              {String(idx + 1).padStart(2, '0')}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-medium text-slate-100">{sp.name}</span>
                                <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[#1D2436] text-slate-300">
                                  GEN {sp.generation ?? 1}
                                </span>
                                {sp.isKing && (
                                  <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300">
                                    KING
                                  </span>
                                )}
                                {sp.protected && (
                                  <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-700/60 text-slate-300">
                                    PROTECTED
                                  </span>
                                )}
                              </div>
                              {sp.archetype && (
                                <div className="text-xs text-slate-400 mt-0.5">{sp.archetype}</div>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono text-slate-100 font-medium">
                              <div>{fmtNav(sp.metrics.navIndex)}</div>
                              {sp.metrics.hasLiveMtm && Math.abs(sp.metrics.mtmDeltaPct) >= 0.01 && (
                                <div className={`text-[11px] font-normal ${pnlColor(sp.metrics.mtmDeltaPct)}`}>
                                  MtM {fmtPct(sp.metrics.mtmDeltaPct)}
                                </div>
                              )}
                            </td>
                            <td className={`py-3.5 px-4 text-right font-mono font-medium ${pnlColor(sp.metrics.cumPnlPct)}`}>
                              {fmtPct(sp.metrics.cumPnlPct)}
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono text-rose-400">
                              {fmtPct(-sp.metrics.maxDdPct)}
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono text-slate-400">
                              {fmtPct(sp.avgTurnoverPct, false, 1)}
                            </td>
                            <td className={`py-3.5 px-4 text-right font-mono font-semibold ${pnlColor(sp.metrics.fitness)}`}>
                              {sp.metrics.fitness.toFixed(2)}
                            </td>
                            <td className="py-3.5 px-5 text-right">
                              <div className="flex items-center justify-end gap-2.5">
                                <div className="w-20 h-1.5 rounded-full bg-[#1E2433] overflow-hidden">
                                  <div
                                    className="h-full bg-sky-400 rounded-full"
                                    style={{ width: `${Math.min(100, Math.max(0, sp.apexWeightPct))}%` }}
                                  />
                                </div>
                                <span className="w-11 text-right font-mono text-slate-200 text-xs font-medium">
                                  {sp.apexWeightPct.toFixed(1)}%
                                </span>
                              </div>
                            </td>
                          </tr>

                          {/* Expandable DNA Drawer */}
                          {isSelected && (
                            <tr className="bg-[#0E121B]">
                              <td colSpan={8} className="p-5 border-t border-[#222838]">
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                                  {/* DNA Specs */}
                                  <div className="border border-[#222838] bg-[#131722] rounded-lg p-4">
                                    <div className="text-xs font-semibold text-slate-300 mb-3 flex justify-between">
                                      <span>{t.arena.dnaTitle}</span>
                                      <span className="font-mono text-slate-500 text-[11px]">{sp.id}</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs font-mono tabular-nums">
                                      <div className="flex justify-between">
                                        <span className="font-sans text-slate-400">lookback</span>
                                        <span className="text-slate-100 font-medium">{sp.dna?.lookback_bars ?? '--'}</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="font-sans text-slate-400">smooth</span>
                                        <span className="text-slate-100 font-medium">{sp.dna?.smooth_bars ?? '--'}</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="font-sans text-slate-400">top_k / keep_k</span>
                                        <span className="text-slate-100 font-medium">
                                          {sp.dna?.top_k ?? '--'} / {sp.dna?.keep_k ?? '--'}
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="font-sans text-slate-400">weighting</span>
                                        <span className="text-slate-100 font-medium">{sp.dna?.weighting ?? '--'}</span>
                                      </div>
                                    </div>

                                    <div className="mt-3.5 pt-3 border-t border-[#1E2433] space-y-2 text-xs font-mono tabular-nums">
                                      {['w_mom', 'w_fund', 'w_trap', 'w_rev'].map((wk) => {
                                        const wVal = Number(sp.dna?.[wk] ?? 0);
                                        const barPct = Math.min(100, Math.abs(wVal) * 100);
                                        return (
                                          <div key={wk} className="flex items-center gap-2.5">
                                            <span className="w-14 text-[11px] text-slate-400">{wk}</span>
                                            <div className="flex-1 h-1.5 rounded-full bg-[#1E2433] overflow-hidden">
                                              <div
                                                className={`h-full rounded-full ${
                                                  wVal >= 0 ? 'bg-sky-400' : 'bg-rose-400'
                                                }`}
                                                style={{ width: `${barPct}%` }}
                                              />
                                            </div>
                                            <span className="w-12 text-right text-slate-200 font-medium">
                                              {wVal.toFixed(2)}
                                            </span>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  {/* DeepSeek Rationale */}
                                  <div className="border border-[#222838] bg-[#131722] rounded-lg p-4 flex flex-col justify-between">
                                    <div>
                                      <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-2.5">
                                        <span>{t.arena.regimeFitTitle}</span>
                                        {sp.fitScore !== null && (
                                          <span className="font-mono text-sky-300 tabular-nums">
                                            {Number(sp.fitScore).toFixed(2)}
                                          </span>
                                        )}
                                      </div>
                                      <p className="text-xs text-slate-300 leading-relaxed">
                                        {sp.rationale || t.arena.noRationale}
                                      </p>
                                    </div>
                                    <div className="mt-4 pt-3 border-t border-[#1E2433] text-xs text-slate-500 flex justify-between font-mono tabular-nums">
                                      <span className="font-sans">{t.arena.bornUtc}</span>
                                      <span>{fmtUtcShort(sp.born_utc)}</span>
                                    </div>
                                  </div>

                                  {/* Species Open Positions (Weight % default) */}
                                  <div className="border border-[#222838] bg-[#131722] rounded-lg p-4">
                                    <div className="text-xs font-semibold text-slate-300 mb-2.5">
                                      {t.arena.openPositions} ({sp.metrics.positionsList.length})
                                    </div>
                                    {sp.metrics.positionsList.length === 0 ? (
                                      <div className="text-xs text-slate-500">{t.arena.noPositions}</div>
                                    ) : (
                                      <div className="max-h-40 overflow-y-auto divide-y divide-[#1D2332] text-xs font-mono tabular-nums">
                                        {sp.metrics.positionsList.map((pos) => (
                                          <div
                                            key={`${pos.coin}_${pos.side}`}
                                            className="py-1.5 flex items-center justify-between gap-2"
                                          >
                                            <div className="flex items-center gap-2">
                                              <span
                                                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                                                  pos.side === 'LONG'
                                                    ? 'bg-emerald-500/15 text-emerald-300'
                                                    : 'bg-rose-500/15 text-rose-300'
                                                }`}
                                              >
                                                {pos.side}
                                              </span>
                                              <span className="font-sans font-medium text-slate-200">{pos.coin}</span>
                                            </div>
                                            <div className="text-right">
                                              <span className="text-slate-400 mr-2">
                                                {fmtPct(pos.signedWeightPct, true, 1)}
                                              </span>
                                              {pos.movePct !== null && (
                                                <span className={`font-medium ${pnlColor(pos.movePct)}`}>
                                                  {fmtPct(pos.movePct)}
                                                </span>
                                              )}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}

                    {/* Highlighted Apex Meta Row */}
                    <tr className="bg-[#161E2B] border-t border-[#2E384D]">
                      <td className="py-3.5 px-5 font-mono text-emerald-400 text-xs font-semibold">META</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white">{t.arena.metaName}</span>
                          <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                            ENSEMBLE
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">{t.arena.metaSub}</div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-white font-semibold">
                        <div>{fmtNav(arena?.apex?.metrics?.navIndex)}</div>
                        {arena?.apex?.metrics?.hasLiveMtm &&
                          Math.abs(arena.apex.metrics.mtmDeltaPct) >= 0.01 && (
                            <div className={`text-[11px] font-normal ${pnlColor(arena.apex.metrics.mtmDeltaPct)}`}>
                              MtM {fmtPct(arena.apex.metrics.mtmDeltaPct)}
                            </div>
                          )}
                      </td>
                      <td className={`py-3.5 px-4 text-right font-mono font-semibold ${pnlColor(arena?.apex?.metrics?.cumPnlPct)}`}>
                        {fmtPct(arena?.apex?.metrics?.cumPnlPct)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-rose-400">
                        {fmtPct(-(arena?.apex?.metrics?.maxDdPct || 0))}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-400">
                        {fmtPct(arena?.apex?.histStats?.avgTurnoverPct || 0, false, 1)}
                      </td>
                      <td className={`py-3.5 px-4 text-right font-mono font-semibold ${pnlColor(arena?.apex?.metrics?.fitness)}`}>
                        {(arena?.apex?.metrics?.fitness ?? 0).toFixed(2)}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono text-emerald-400 text-xs font-semibold">
                        100.0%
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Graveyard Collapsible */}
              {showGraveyard && (
                <div className="border-t border-[#222838] bg-[#0E121B] p-5">
                  <div className="text-xs font-semibold text-slate-300 mb-3">
                    {t.arena.graveyardTitle}
                  </div>
                  {!arena?.graveyard || arena.graveyard.length === 0 ? (
                    <div className="text-xs text-slate-400 py-3 px-4 border border-dashed border-[#273043] rounded-lg">
                      {t.arena.graveyardEmpty}
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
                        <thead>
                          <tr className="border-b border-[#222838] font-sans text-slate-400">
                            <th className="py-2 px-3">{t.arena.colExtinct}</th>
                            <th className="py-2 px-3">{t.arena.colEntity}</th>
                            <th className="py-2 px-3 text-right">{t.arena.colFinalNav}</th>
                            <th className="py-2 px-3 text-right">{t.arena.colDd}</th>
                            <th className="py-2 px-3 text-right">{t.arena.colFitness}</th>
                            <th className="py-2 px-3">{t.arena.colReason}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1D2332]">
                          {arena.graveyard.map((g, idx) => {
                            const finalNav =
                              refPaperBase > 0
                                ? (Number(g.final_equity || refPaperBase) / refPaperBase) * 100
                                : 100;
                            return (
                              <tr key={`${g.id}_${idx}`}>
                                <td className="py-2.5 px-3 text-slate-400">{fmtUtcShort(g.died_utc)}</td>
                                <td className="py-2.5 px-3 font-sans text-slate-200 font-medium">
                                  {g.name}{' '}
                                  <span className="font-mono text-[11px] text-slate-500 font-normal ml-1">
                                    GEN {g.generation} · EXTINCT
                                  </span>
                                </td>
                                <td className="py-2.5 px-3 text-right text-slate-200">
                                  {fmtNav(finalNav)}
                                </td>
                                <td className="py-2.5 px-3 text-right text-rose-400">
                                  {fmtPct(-Math.abs(Number(g.max_dd_pct || 0)))}
                                </td>
                                <td className="py-2.5 px-3 text-right text-slate-400">
                                  {Number(g.fitness || 0).toFixed(2)}
                                </td>
                                <td className="py-2.5 px-3 font-sans text-slate-400">{g.reason || '--'}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* ====================================================================
                F) OPEN POSITIONS (WEIGHT % DEFAULT / SCALED SIM €) & INTELLIGENCE FEED
               ==================================================================== */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left (7/12): Live Positions & Friction */}
              <div className="lg:col-span-7 bg-[#131722] border border-[#222838] rounded-xl overflow-hidden flex flex-col">
                <div className="px-5 py-4 border-b border-[#222838] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-slate-100">{t.positions.title}</h2>
                    {applySimToPositions && (
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/25 font-mono text-[10px] text-emerald-300 tabular-nums">
                        {t.positions.simActiveBadge}: {fmtEur(simCapital, false, 0)}
                      </span>
                    )}
                  </div>
                  <div className="inline-flex p-0.5 rounded-lg bg-[#0D1017] border border-[#222838]">
                    {[
                      { id: 'botA', label: 'Bot A' },
                      { id: 'botB', label: 'Bot B' },
                      { id: 'apex', label: 'Apex Meta' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setPosTab(tab.id)}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                          posTab === tab.id
                            ? 'bg-[#1E2536] text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#222838] bg-[#10141E] text-slate-400 font-medium">
                        <th className="py-2.5 px-4">{t.positions.colCoin}</th>
                        <th className="py-2.5 px-3">{t.positions.colSide}</th>
                        <th className="py-2.5 px-3 text-right">{t.positions.colWeight}</th>
                        {applySimToPositions && (
                          <th className="py-2.5 px-3 text-right">{t.positions.colNotional}</th>
                        )}
                        <th className="py-2.5 px-3 text-right">{t.positions.colEntry}</th>
                        <th className="py-2.5 px-3 text-right">{t.positions.colLive}</th>
                        <th className="py-2.5 px-3 text-right">{t.positions.colMove}</th>
                        <th className="py-2.5 px-4 text-right">
                          {applySimToPositions ? t.positions.colUpnl : t.positions.colImpact}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1D2332] font-mono tabular-nums">
                      {!activePositionPortfolio?.metrics?.positionsList?.length ? (
                        <tr>
                          <td colSpan={applySimToPositions ? 8 : 7} className="py-8 text-center font-sans text-slate-500">
                            {t.positions.empty}
                          </td>
                        </tr>
                      ) : (
                        activePositionPortfolio.metrics.positionsList.map((pos) => {
                          const scaledNotional = pos.notional * posScale;
                          const scaledUpnl = pos.uPnl !== null ? pos.uPnl * posScale : null;
                          return (
                            <tr key={`${pos.coin}_${pos.side}`} className="hover:bg-[#171C29]">
                              <td className="py-2.5 px-4 font-sans font-semibold text-slate-100">{pos.coin}</td>
                              <td className="py-2.5 px-3">
                                <span
                                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                                    pos.side === 'LONG'
                                      ? 'bg-emerald-500/15 text-emerald-300'
                                      : 'bg-rose-500/15 text-rose-300'
                                  }`}
                                >
                                  {pos.side}
                                </span>
                              </td>
                              <td
                                className={`py-2.5 px-3 text-right ${
                                  pos.side === 'LONG' ? 'text-emerald-300' : 'text-rose-300'
                                }`}
                              >
                                {fmtPct(pos.signedWeightPct, true, 1)}
                              </td>
                              {applySimToPositions && (
                                <td className="py-2.5 px-3 text-right text-slate-200">
                                  {fmtEur(scaledNotional)}
                                </td>
                              )}
                              <td className="py-2.5 px-3 text-right text-slate-400 text-[11px]">
                                {fmtPrice(pos.entryPx)}
                              </td>
                              <td className="py-2.5 px-3 text-right text-slate-200 text-[11px]">
                                {pos.livePx ? fmtPrice(pos.livePx) : '--'}
                              </td>
                              <td
                                className={`py-2.5 px-3 text-right font-medium ${
                                  pos.movePct !== null ? pnlColor(pos.movePct) : 'text-slate-500'
                                }`}
                              >
                                {pos.movePct !== null ? fmtPct(pos.movePct) : '--'}
                              </td>
                              <td
                                className={`py-2.5 px-4 text-right font-medium ${
                                  applySimToPositions
                                    ? scaledUpnl !== null
                                      ? pnlColor(scaledUpnl)
                                      : 'text-slate-500'
                                    : pos.navImpactPct !== null
                                      ? pnlColor(pos.navImpactPct)
                                      : 'text-slate-500'
                                }`}
                              >
                                {applySimToPositions
                                  ? scaledUpnl !== null
                                    ? fmtEur(scaledUpnl, true)
                                    : '--'
                                  : pos.navImpactPct !== null
                                    ? fmtPct(pos.navImpactPct)
                                    : '--'}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Historical Friction Summary (% Impact by default, scaled EUR if toggle active) */}
                <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-[#222838] bg-[#10141E] divide-y sm:divide-y-0 sm:divide-x divide-[#222838] text-xs font-mono tabular-nums">
                  <div className="p-3.5">
                    <div className="font-sans text-slate-400 text-[11px]">{t.positions.totalFunding}</div>
                    <div className={`mt-1 font-semibold ${pnlColor(posFundingPct)}`}>
                      {applySimToPositions
                        ? fmtEur((activePositionPortfolio?.metrics?.totalFunding || 0) * posScale, true)
                        : fmtPct(posFundingPct, true, 3)}
                    </div>
                  </div>
                  <div className="p-3.5">
                    <div className="font-sans text-slate-400 text-[11px]">{t.positions.totalFees}</div>
                    <div className="mt-1 font-semibold text-slate-100">
                      {applySimToPositions
                        ? fmtEur(-(activePositionPortfolio?.metrics?.totalFees || 0) * posScale, true)
                        : fmtPct(posFeesPct, true, 3)}
                    </div>
                  </div>
                  <div className="p-3.5">
                    <div className="font-sans text-slate-400 text-[11px]">{t.positions.realSpread}</div>
                    <div className="mt-1 font-semibold text-slate-100">
                      {applySimToPositions
                        ? fmtEur(-(activePositionPortfolio?.metrics?.totalSpread || 0) * posScale, true)
                        : fmtPct(posSpreadPct, true, 3)}
                    </div>
                  </div>
                  <div className="p-3.5">
                    <div className="font-sans text-slate-400 text-[11px]">{t.positions.avgTurnover}</div>
                    <div className="mt-1 font-semibold text-slate-100">
                      {fmtPct(activePositionPortfolio?.histStats?.avgTurnoverPct || 0, false, 1)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right (5/12): DeepSeek Intelligence & Audit Feed */}
              <div className="lg:col-span-5 bg-[#131722] border border-[#222838] rounded-xl overflow-hidden flex flex-col">
                <div className="px-5 py-4 border-b border-[#222838] flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-slate-100">{t.feed.title}</h2>
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    {filteredFeed.length} {t.feed.events}
                  </span>
                </div>

                {/* Pinned Regime Box */}
                <div className="p-4 border-b border-[#222838] bg-[#10141E] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-400 font-medium">{t.feed.currentRegime}</span>
                    <span
                      className={`px-2 py-0.5 rounded border font-mono text-xs font-medium tabular-nums ${regimeBadgeClass(
                        lastRegime?.regime
                      )}`}
                    >
                      {(lastRegime?.regime || 'N/A').replace(/_/g, ' ')} · {regimeConf}%
                    </span>
                  </div>
                  {lastRegime?.macro_thesis && (
                    <p className="text-xs text-slate-300 leading-relaxed">{lastRegime.macro_thesis}</p>
                  )}
                  {lastRegime?.risk_warning && (
                    <div className="px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200 leading-relaxed">
                      <span className="font-semibold mr-1.5">{t.feed.riskWarning}:</span>
                      {lastRegime.risk_warning}
                    </div>
                  )}
                  {botB?.latestDecision?.market_note && (
                    <div className="pt-2.5 border-t border-[#1E2433]">
                      <div className="text-[11px] font-medium text-slate-400 mb-1">
                        {t.feed.latestBotBNote}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {botB.latestDecision.market_note}
                      </p>
                    </div>
                  )}
                </div>

                {/* Filter Tabs */}
                <div className="px-4 py-2.5 border-b border-[#222838] flex flex-wrap gap-1.5">
                  {[
                    { id: 'all', label: t.feed.filterAll },
                    { id: 'regime', label: t.feed.filterRegime },
                    { id: 'veto', label: t.feed.filterVeto },
                    { id: 'evolution', label: t.feed.filterEvo },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFeedFilter(tab.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                        feedFilter === tab.id
                          ? 'bg-[#1E2536] text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Feed List */}
                <div className="max-h-[480px] overflow-y-auto divide-y divide-[#1D2332]">
                  {filteredFeed.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">{t.feed.empty}</div>
                  ) : (
                    filteredFeed.slice(0, 40).map((item) => (
                      <div key={item.id} className="p-4 space-y-2 hover:bg-[#161B28] transition-colors">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`px-2 py-0.5 rounded font-medium ${
                                item.type === 'veto'
                                  ? 'bg-amber-500/15 text-amber-300'
                                  : item.type === 'evolution'
                                    ? 'bg-emerald-500/15 text-emerald-300'
                                    : 'bg-sky-500/15 text-sky-300'
                              }`}
                            >
                              {item.type === 'veto'
                                ? `VETO (${item.vetoCount})`
                                : item.type === 'evolution'
                                  ? 'EVOLUTION'
                                  : item.regime.replace(/_/g, ' ')}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-[#1E2433] text-slate-300 text-[10px]">
                              {item.grounding}
                            </span>
                            <span className="font-sans text-slate-500 truncate max-w-[130px]">{item.model}</span>
                          </div>
                          <span className="text-slate-500">{fmtUtcShort(item.iso)}</span>
                        </div>

                        {item.type === 'veto' && (
                          <div className="space-y-1.5 text-xs">
                            {item.marketNote && (
                              <p className="text-slate-300 leading-relaxed">{item.marketNote}</p>
                            )}
                            {item.vetoCount > 0 ? (
                              <div className="space-y-1.5">
                                {Object.entries(item.vetoLongs).map(([coin, reason]) => (
                                  <div
                                    key={`L_${coin}`}
                                    className="text-xs bg-[#0D1017] border border-[#222838] px-2.5 py-1.5 rounded-md"
                                  >
                                    <span className="font-mono text-amber-300 mr-2">VETO L:{coin}</span>
                                    <span className="text-slate-300">{reason}</span>
                                  </div>
                                ))}
                                {Object.entries(item.vetoShorts).map(([coin, reason]) => (
                                  <div
                                    key={`S_${coin}`}
                                    className="text-xs bg-[#0D1017] border border-[#222838] px-2.5 py-1.5 rounded-md"
                                  >
                                    <span className="font-mono text-amber-300 mr-2">VETO S:{coin}</span>
                                    <span className="text-slate-300">{reason}</span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="text-slate-500">{t.feed.noVetoApplied}</div>
                            )}
                          </div>
                        )}

                        {item.type === 'regime' && (
                          <div className="space-y-1.5 text-xs">
                            <div className="text-slate-400 tabular-nums">
                              {t.feed.confidence}:{' '}
                              <span className="font-mono text-slate-200 font-medium">{item.confidence}%</span>
                            </div>
                            {item.macroThesis && (
                              <p className="text-slate-300 leading-relaxed">{item.macroThesis}</p>
                            )}
                            {item.riskWarning && (
                              <p className="text-amber-300/90">{item.riskWarning}</p>
                            )}
                          </div>
                        )}

                        {item.type === 'evolution' && (
                          <div className="space-y-1.5 text-xs">
                            <div className="text-slate-300">
                              {t.feed.eliminated}:{' '}
                              <span className="text-rose-400 font-medium">{item.eliminated || '--'}</span>{' '}
                              · {t.feed.born}:{' '}
                              <span className="text-emerald-400 font-medium">
                                {item.winner?.name || '--'}
                              </span>
                            </div>
                            {item.autopsy && (
                              <p className="text-slate-400 leading-relaxed">{item.autopsy}</p>
                            )}
                            {item.winner?.hypothesis && (
                              <p className="text-slate-300 border-l-2 border-emerald-400 pl-2.5">
                                {item.winner.hypothesis}
                              </p>
                            )}
                          </div>
                        )}

                        <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-1 tabular-nums">
                          <span>
                            {item.tokensIn > 0 || item.tokensOut > 0
                              ? `${item.tokensIn} in / ${item.tokensOut} out tok`
                              : item.type === 'evolution'
                                ? `${t.feed.candidates}: ${item.candidatesTested}`
                                : t.feed.auditLog}
                          </span>
                          <span>
                            {t.feed.cost}: {fmtUsd(item.costUsd, 4)}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default QuantArena;
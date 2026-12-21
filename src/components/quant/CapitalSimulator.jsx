import React, { useState, useMemo, useEffect } from 'react';
import {
  BACKTEST_2Y_MAX_DD_PCT,
  DEFAULT_PAPER_BASE_EUR,
  OKX_TAKER_FEE_PCT,
  computeBtcComparison,
  fmtEur,
  fmtNav,
  fmtPct,
  toNum,
} from '../../utils/quantData';

const MIN_CAP = 500;
const MAX_CAP = 100000;
const PRESETS = [1000, 5000, 10000, 25000];

const SIM_COPY = {
  en: {
    sectionTitle: 'Capital Simulator — Market-Neutral / Statistical Arbitrage (Paper Model)',
    sectionSub:
      'Hypothetical simulation anchored strictly to verifiable GitHub CSV paper-trading telemetry. No annualized extrapolations.',
    capitalLabel: 'Hypothetical Capital (EUR)',
    rangeHint: 'Range: €500 – €100,000',
    engineLabel: 'Strategy Engine',
    engines: [
      { id: 'botA', label: 'Bot A — XSec #6 Pure Quant' },
      { id: 'botB', label: 'Bot B — XSec #6 + DeepSeek Risk-Veto' },
      { id: 'apex', label: 'Apex Meta — Jungle Arena (AI + Fitness)' },
    ],
    applyToggle: 'Apply this capital to the open positions table',
    finalValue: 'Simulated Final Value',
    netPnl: 'Simulated Net PnL',
    navBase: 'NAV Index (Base 100)',
    vsBtcTitle: 'Direct Comparison vs BTC Buy & Hold',
    btcValue: 'BTC Simulated Value',
    alphaVsBtc: 'Alpha vs BTC',
    frictionTitle: 'Real Friction Breakdown (Scaled)',
    fundingLabel: 'Accrued Funding',
    feesLabel: 'OKX Taker Fees (0.045%)',
    spreadLabel: 'Real Bid/Ask Spread',
    riskTitle: 'Risk & Stress-Test Panel',
    liveMaxDd: 'Live Recorded Max Drawdown',
    stressTestLabel: '2Y Historical Stress-Test (-16.1% MaxDD)',
    stressTestDesc: 'Estimated temporary drawdown during an extreme short-squeeze scenario.',
    liquidityNotice:
      'Liquidity note: Above €25,000, execution slippage on lower-liquidity altcoins may exceed the base paper simulation.',
    allocTitle: 'Instant Allocation Preview — Current Distribution',
    grossLev: 'Gross Leverage',
    netExp: 'Net Exposure',
    estOpenCost: 'Est. Opening Cost (0.045% taker + spread)',
    longBook: 'LONG Book',
    shortBook: 'SHORT Book',
    noAlloc: 'No open positions currently active for the selected engine.',
    disclaimer:
      'Simulation based on paper-trading data executed against the live OKX order book (0.045% taker fees, bid/ask spread, and historical funding included). This system does not pool capital or execute orders on behalf of third parties. Simulated or past results do not guarantee future performance and do not constitute financial advice.',
  },
  it: {
    sectionTitle: 'Simulatore Capitale — Market-Neutral / Statistical Arbitrage (Paper Model)',
    sectionSub:
      'Simulazione ipotetica ancorata rigorosamente al track record paper verificabile nei CSV GitHub. Nessuna estrapolazione annualizzata.',
    capitalLabel: 'Capitale Ipotetico (EUR)',
    rangeHint: 'Intervallo: 500 € – 100.000 €',
    engineLabel: 'Motore da Simulare',
    engines: [
      { id: 'botA', label: 'Bot A — XSec #6 Pure Quant' },
      { id: 'botB', label: 'Bot B — XSec #6 + DeepSeek Risk-Veto' },
      { id: 'apex', label: 'Apex Meta — Jungle Arena (AI + Fitness)' },
    ],
    applyToggle: 'Applica questo capitale anche alla tabella posizioni',
    finalValue: 'Valore Finale Simulato',
    netPnl: 'PnL Netto Simulato',
    navBase: 'Indice NAV (Base 100)',
    vsBtcTitle: 'Confronto Diretto vs BTC Buy & Hold',
    btcValue: 'Valore Simulato su BTC',
    alphaVsBtc: 'Alpha vs BTC',
    frictionTitle: 'Scomposizione Attrito Reale (Scalato)',
    fundingLabel: 'Funding Maturato',
    feesLabel: 'Commissioni Taker OKX (0.045%)',
    spreadLabel: 'Spread Reale Bid/Ask',
    riskTitle: 'Pannello Rischio & Stress-Test',
    liveMaxDd: 'Drawdown Massimo Registrato Live',
    stressTestLabel: 'Scenario Stress-Test Storico 2Y (-16.1% MaxDD)',
    stressTestDesc: 'Discesa temporanea stimata sul capitale in uno scenario di short-squeeze estremo.',
    liquidityNotice:
      'Nota tecnica di liquidità: oltre 25.000 €, lo slippage sulle altcoin minori può aumentare rispetto alla simulazione paper base.',
    allocTitle: 'Anteprima Allocazione Istantanea — Distribuzione Odierna',
    grossLev: 'Leva Lorda',
    netExp: 'Esposizione Netta',
    estOpenCost: 'Costo Stimato Apertura (0.045% taker + spread)',
    longBook: 'Lato LONG',
    shortBook: 'Lato SHORT',
    noAlloc: 'Nessuna posizione aperta al momento per il motore selezionato.',
    disclaimer:
      'Simulazione basata su dati di paper-trading eseguiti su book reale OKX (commissioni taker 0.045% + spread bid/ask e funding storico inclusi). Il sistema non raccoglie capitali e non esegue ordini per conto terzi. I risultati simulati o passati non garantiscono performance future e non costituiscono consulenza finanziaria.',
  },
};

function pnlColor(val) {
  if (val > 0) return 'text-emerald-400';
  if (val < 0) return 'text-rose-400';
  return 'text-slate-400';
}

export const CapitalSimulator = ({
  data,
  capital,
  onCapitalChange,
  engine,
  onEngineChange,
  applyToPositions,
  onToggleApplyToPositions,
  lang = 'en',
}) => {
  const t = SIM_COPY[lang] || SIM_COPY.en;
  const [inputText, setInputText] = useState(String(capital));

  useEffect(() => {
    setInputText(String(capital));
  }, [capital]);

  const safeCapital = useMemo(() => {
    const n = toNum(capital, 5000);
    return Math.min(MAX_CAP, Math.max(MIN_CAP, n));
  }, [capital]);

  const handleInputChange = (e) => {
    const raw = e.target.value.replace(/[^\d]/g, '');
    setInputText(raw);
    if (raw === '') return;
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= MIN_CAP && parsed <= MAX_CAP) {
      onCapitalChange(parsed);
    }
  };

  const handleInputBlur = () => {
    const parsed = toNum(inputText, MIN_CAP);
    const clamped = Math.min(MAX_CAP, Math.max(MIN_CAP, parsed));
    setInputText(String(clamped));
    onCapitalChange(clamped);
  };

  const selectedEngineData = useMemo(() => {
    if (!data) return null;
    if (engine === 'botA') {
      return {
        metrics: data.botA?.metrics,
        histStats: data.botA?.histStats,
        leverage: toNum(data.botA?.state?.leverage, 1) || 1,
      };
    }
    if (engine === 'botB') {
      return {
        metrics: data.botB?.metrics,
        histStats: data.botB?.histStats,
        leverage: toNum(data.botB?.state?.leverage, 1) || 1,
      };
    }
    return {
      metrics: data.arena?.apex?.metrics,
      histStats: data.arena?.apex?.histStats,
      leverage: 1,
    };
  }, [data, engine]);

  const metrics = selectedEngineData?.metrics;
  const histStats = selectedEngineData?.histStats;
  const initialCap =
    metrics?.initialCapital && metrics.initialCapital > 0
      ? metrics.initialCapital
      : DEFAULT_PAPER_BASE_EUR;

  const scale = safeCapital / initialCap;
  const cumPnlPct = toNum(metrics?.cumPnlPct, 0);
  const navIndex = toNum(metrics?.navIndex, 100);
  const maxDdPct = Math.abs(toNum(metrics?.maxDdPct, 0));

  const simFinalValue = safeCapital * (1 + cumPnlPct / 100);
  const simNetPnl = simFinalValue - safeCapital;

  // Scaled real friction
  const simFundingEur = toNum(metrics?.totalFunding, 0) * scale;
  const simFeesEur = Math.abs(toNum(metrics?.totalFees, 0)) * scale;
  const simSpreadEur = Math.abs(toNum(metrics?.totalSpread, 0)) * scale;

  // Risk & Stress-Test
  const liveMaxDdEur = -safeCapital * (maxDdPct / 100);
  const stressTestDdEur = -safeCapital * (BACKTEST_2Y_MAX_DD_PCT / 100);

  // Direct comparison vs BTC Buy & Hold from first rebalance of the selected engine
  const btcComp = useMemo(() => {
    const startTs = histStats?.firstTs || null;
    const comp = computeBtcComparison(startTs, data?.okxBtcCandles, data?.okxBtcLivePx);
    if (!comp) return null;
    const btcFinalEur = safeCapital * (1 + comp.btcReturnPct / 100);
    const alphaEur = simFinalValue - btcFinalEur;
    const alphaPct = cumPnlPct - comp.btcReturnPct;
    return {
      ...comp,
      btcFinalEur,
      alphaEur,
      alphaPct,
    };
  }, [histStats, data, safeCapital, simFinalValue, cumPnlPct]);

  // Instant Allocation Preview
  const positionsList = metrics?.positionsList || [];
  const longPositions = positionsList.filter((p) => p.side === 'LONG');
  const shortPositions = positionsList.filter((p) => p.side === 'SHORT');

  const grossAllocLongShare = longPositions.reduce((sum, p) => sum + p.allocShare, 0);
  const grossAllocShortShare = shortPositions.reduce((sum, p) => sum + p.allocShare, 0);
  const totalShare = grossAllocLongShare + grossAllocShortShare;

  const longBarPct = totalShare > 0 ? (grossAllocLongShare / totalShare) * 100 : 50;
  const shortBarPct = totalShare > 0 ? (grossAllocShortShare / totalShare) * 100 : 50;
  const netExposurePct = longBarPct - shortBarPct;

  const grossLeverage = selectedEngineData?.leverage || 1;
  const grossDeployedEur = safeCapital * grossLeverage;
  const observedSpreadPct =
    histStats?.avgSpreadPct && histStats.avgSpreadPct > 0 ? histStats.avgSpreadPct : 0.035;
  const estOpenCostPct = OKX_TAKER_FEE_PCT + observedSpreadPct;
  const estOpenCostEur = grossDeployedEur * (estOpenCostPct / 100);

  return (
    <section className="bg-[#131722] border border-[#222838] rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#222838] flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">{t.sectionTitle}</h2>
          <p className="text-xs text-slate-400 mt-0.5">{t.sectionSub}</p>
        </div>
        <span className="self-start md:self-auto px-2.5 py-1 rounded border border-[#2B3347] bg-[#0D1017] font-mono text-[11px] text-slate-300 tabular-nums">
          SCALE {scale.toFixed(2)}x · PAPER BASE {fmtEur(initialCap, false, 0)}
        </span>
      </div>

      <div className="p-5 space-y-5">
        {/* A) USER CONTROLS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-[#0E121B] border border-[#1E2433] rounded-lg p-4">
          {/* Capital Input + Presets + Slider */}
          <div className="lg:col-span-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="sim-capital-input"
                className="text-xs font-medium text-slate-300"
              >
                {t.capitalLabel}
              </label>
              <span className="text-[11px] font-mono text-slate-500">{t.rangeHint}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-36">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-400">
                  €
                </span>
                <input
                  id="sim-capital-input"
                  type="text"
                  inputMode="numeric"
                  value={inputText}
                  onChange={handleInputChange}
                  onBlur={handleInputBlur}
                  className="w-full pl-7 pr-3 py-1.5 bg-[#131722] border border-[#2B3347] focus:border-slate-400 rounded-md font-mono text-sm text-white tabular-nums outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onCapitalChange(preset)}
                    className={`px-2.5 py-1.5 rounded-md border font-mono text-xs tabular-nums transition-colors ${
                      safeCapital === preset
                        ? 'bg-[#222A3D] border-slate-400 text-white'
                        : 'bg-[#131722] border-[#222838] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {preset.toLocaleString('it-IT')} €
                  </button>
                ))}
              </div>
            </div>

            <input
              type="range"
              min={MIN_CAP}
              max={MAX_CAP}
              step={500}
              value={safeCapital}
              onChange={(e) => onCapitalChange(Number(e.target.value))}
              className="w-full accent-slate-300 cursor-pointer h-1.5 bg-[#1E2433] rounded-lg"
            />
          </div>

          {/* Engine Selector + Sync Toggle */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-3 lg:border-l lg:border-[#1E2433] lg:pl-4">
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-300">{t.engineLabel}</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                {t.engines.map((eng) => (
                  <button
                    key={eng.id}
                    type="button"
                    onClick={() => onEngineChange(eng.id)}
                    className={`px-2.5 py-2 rounded-md border text-left text-xs transition-colors ${
                      engine === eng.id
                        ? 'bg-[#1D2436] border-slate-400 text-white font-medium'
                        : 'bg-[#131722] border-[#222838] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {eng.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={applyToPositions}
                onChange={(e) => onToggleApplyToPositions(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-[#2B3347] bg-[#131722] accent-emerald-500 cursor-pointer"
              />
              <span className="text-xs text-slate-300">{t.applyToggle}</span>
            </label>
          </div>
        </div>

        {/* Liquidity Notice (> 25k EUR) */}
        {safeCapital > 25000 && (
          <div className="px-3.5 py-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 text-xs text-amber-200">
            {t.liquidityNotice}
          </div>
        )}

        {/* B) REAL-TIME SCALED OUTPUTS */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* Simulated Final Value & Net PnL */}
          <div className="bg-[#0E121B] border border-[#222838] rounded-lg p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>{t.finalValue}</span>
              <span className="font-mono text-[11px] text-slate-500">
                NAV {fmtNav(navIndex)}
              </span>
            </div>
            <div className="mt-2.5 font-mono text-2xl font-semibold text-white tabular-nums">
              {fmtEur(simFinalValue)}
            </div>
            <div className="mt-3 pt-2.5 border-t border-[#1E2433] flex items-center justify-between text-xs tabular-nums">
              <span className="text-slate-400">{t.netPnl}</span>
              <span className={`font-mono font-medium ${pnlColor(simNetPnl)}`}>
                {fmtEur(simNetPnl, true)} ({fmtPct(cumPnlPct)})
              </span>
            </div>
          </div>

          {/* Direct Comparison vs BTC Buy & Hold (hidden cleanly if OKX unavailable) */}
          {btcComp && (
            <div className="bg-[#0E121B] border border-[#222838] rounded-lg p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{t.vsBtcTitle}</span>
                <span className="font-mono text-[11px] text-slate-500">OKX</span>
              </div>
              <div className="mt-2.5 flex items-baseline justify-between gap-2 font-mono tabular-nums">
                <span className="text-xl font-semibold text-slate-200">
                  {fmtEur(btcComp.btcFinalEur)}
                </span>
                <span className={`text-xs font-medium ${pnlColor(btcComp.btcReturnPct)}`}>
                  {fmtPct(btcComp.btcReturnPct)}
                </span>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#1E2433] flex items-center justify-between text-xs tabular-nums">
                <span className="text-slate-400">{t.alphaVsBtc}</span>
                <span className={`font-mono font-medium ${pnlColor(btcComp.alphaPct)}`}>
                  {fmtEur(btcComp.alphaEur, true)} ({fmtPct(btcComp.alphaPct)})
                </span>
              </div>
            </div>
          )}

          {/* Real Friction Breakdown */}
          <div className="bg-[#0E121B] border border-[#222838] rounded-lg p-4 flex flex-col justify-between">
            <div className="text-xs text-slate-400 mb-2">{t.frictionTitle}</div>
            <div className="space-y-2 text-xs font-mono tabular-nums">
              <div className="flex items-center justify-between">
                <span className="font-sans text-slate-400">{t.fundingLabel}</span>
                <span className={pnlColor(simFundingEur)}>{fmtEur(simFundingEur, true)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-sans text-slate-400">{t.feesLabel}</span>
                <span className="text-slate-200">{fmtEur(-simFeesEur, true)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-sans text-slate-400">{t.spreadLabel}</span>
                <span className="text-slate-200">{fmtEur(-simSpreadEur, true)}</span>
              </div>
            </div>
          </div>

          {/* Risk & Stress-Test Panel */}
          <div className="bg-[#0E121B] border border-[#222838] rounded-lg p-4 flex flex-col justify-between">
            <div className="text-xs text-slate-400 mb-2">{t.riskTitle}</div>
            <div className="space-y-2.5 text-xs tabular-nums">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">{t.liveMaxDd}</span>
                <span className="font-mono text-rose-400 font-medium">
                  {fmtEur(liveMaxDdEur, true)} ({fmtPct(-maxDdPct)})
                </span>
              </div>
              <div className="pt-2 border-t border-[#1E2433]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-300 font-medium">{t.stressTestLabel}</span>
                  <span className="font-mono text-amber-300 font-medium">
                    {fmtEur(stressTestDdEur, true)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                  {t.stressTestDesc}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* C) INSTANT ALLOCATION PREVIEW */}
        <div className="bg-[#0E121B] border border-[#1E2433] rounded-lg p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-semibold text-slate-200">{t.allocTitle}</div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-slate-400">
              <span>
                {t.grossLev}: <strong className="text-slate-200">{grossLeverage.toFixed(1)}x</strong>
              </span>
              <span>
                {t.netExp}: <strong className="text-slate-200">{fmtPct(netExposurePct, true, 1)}</strong>
              </span>
              <span>
                {t.estOpenCost}:{' '}
                <strong className="text-slate-200">
                  {fmtEur(estOpenCostEur)} ({estOpenCostPct.toFixed(3)}%)
                </strong>
              </span>
            </div>
          </div>

          {/* 50% LONG / 50% SHORT Exposure Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
              <span className="text-emerald-400">LONG {longBarPct.toFixed(1)}%</span>
              <span className="text-rose-400">SHORT {shortBarPct.toFixed(1)}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#1E2433] overflow-hidden flex">
              <div
                className="h-full bg-emerald-500/70"
                style={{ width: `${longBarPct}%` }}
              />
              <div
                className="h-full bg-rose-500/70"
                style={{ width: `${shortBarPct}%` }}
              />
            </div>
          </div>

          {positionsList.length === 0 ? (
            <div className="text-xs text-slate-500 py-2">{t.noAlloc}</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              {/* LONG Book */}
              <div className="border border-[#1E2433] rounded-md bg-[#131722] overflow-hidden">
                <div className="px-3 py-2 border-b border-[#1E2433] flex items-center justify-between text-[11px] font-mono text-emerald-400">
                  <span>{t.longBook} ({longPositions.length})</span>
                  <span>{fmtEur(grossDeployedEur * (longBarPct / 100))}</span>
                </div>
                <div className="divide-y divide-[#1D2332] text-xs font-mono tabular-nums">
                  {longPositions.map((p) => {
                    const allocEur = grossDeployedEur * p.allocShare;
                    return (
                      <div key={`alloc_L_${p.coin}`} className="px-3 py-1.5 flex items-center justify-between">
                        <span className="text-slate-200 font-medium">{p.coin}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-emerald-400">+{p.absWeightPct.toFixed(1)}%</span>
                          <span className="text-slate-100 w-20 text-right">{fmtEur(allocEur)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SHORT Book */}
              <div className="border border-[#1E2433] rounded-md bg-[#131722] overflow-hidden">
                <div className="px-3 py-2 border-b border-[#1E2433] flex items-center justify-between text-[11px] font-mono text-rose-400">
                  <span>{t.shortBook} ({shortPositions.length})</span>
                  <span>{fmtEur(grossDeployedEur * (shortBarPct / 100))}</span>
                </div>
                <div className="divide-y divide-[#1D2332] text-xs font-mono tabular-nums">
                  {shortPositions.map((p) => {
                    const allocEur = grossDeployedEur * p.allocShare;
                    return (
                      <div key={`alloc_S_${p.coin}`} className="px-3 py-1.5 flex items-center justify-between">
                        <span className="text-slate-200 font-medium">{p.coin}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-rose-400">-{p.absWeightPct.toFixed(1)}%</span>
                          <span className="text-slate-100 w-20 text-right">{fmtEur(allocEur)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 4. SOBER TRANSPARENCY DISCLAIMER */}
        <div className="px-4 py-3 rounded-lg border border-[#1E2433] bg-[#0B0E14] text-[11px] text-slate-500 leading-relaxed">
          {t.disclaimer}
        </div>
      </div>
    </section>
  );
};

export default CapitalSimulator;
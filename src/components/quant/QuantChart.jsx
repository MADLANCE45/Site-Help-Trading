import React, { useState, useMemo, useRef } from 'react';
import { fmtEur, fmtNav, fmtPct, fmtUtcShort } from '../../utils/quantData';

const CHART_COPY = {
  en: {
    title: 'Verifiable Paper Track Record',
    nav: 'NAV (Base 100)',
    ret: 'Return (%)',
    dd: 'Drawdown (%)',
    simCap: 'Simulated Capital (€)',
    empty: 'No active series or historical data available yet.',
    cycleTurnover: 'Cycle turnover',
    series: {
      botA: 'Bot A (XSec #6)',
      botB: 'Bot B (+AI Veto)',
      apex: 'Apex Meta',
      leader: 'Arena Leader',
      btc: 'BTC Benchmark',
    },
  },
  it: {
    title: 'Track Record Paper Verificabile',
    nav: 'NAV (Base 100)',
    ret: 'Rendimento (%)',
    dd: 'Drawdown (%)',
    simCap: 'Capitale Simulato (€)',
    empty: 'Nessuna serie attiva o dati storici non ancora disponibili.',
    cycleTurnover: 'Turnover ciclo',
    series: {
      botA: 'Bot A (XSec #6)',
      botB: 'Bot B (+AI Veto)',
      apex: 'Apex Meta',
      leader: 'Leader Arena',
      btc: 'Benchmark BTC',
    },
  },
};

const SERIES_COLORS = [
  { key: 'botA', color: '#94A3B8' },
  { key: 'botB', color: '#60A5FA' },
  { key: 'apex', color: '#34D399' },
  { key: 'leader', color: '#FBBF24' },
  { key: 'btc', color: '#64748B', dashed: true },
];

export const QuantChart = ({ chartSeries, leaderName, simCapital = 5000, lang = 'en' }) => {
  const t = CHART_COPY[lang] || CHART_COPY.en;
  const [mode, setMode] = useState('nav'); // 'nav' | 'retPct' | 'ddPct' | 'simCap'
  const [enabled, setEnabled] = useState({
    botA: true,
    botB: true,
    apex: true,
    leader: true,
    btc: true,
  });
  const [hoverX, setHoverX] = useState(null);
  const svgRef = useRef(null);

  const safeSimCap = Number.isFinite(simCapital) && simCapital > 0 ? simCapital : 5000;

  const toggleSeries = (key) => {
    setEnabled((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const getPointValue = (pt) => {
    if (mode === 'nav') return pt.nav;
    if (mode === 'retPct') return pt.retPct;
    if (mode === 'ddPct') return pt.ddPct;
    return safeSimCap * (pt.nav / 100);
  };

  const width = 940;
  const height = 300;
  const pad = { top: 20, right: 20, bottom: 32, left: 76 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const activeSeriesList = useMemo(() => {
    return SERIES_COLORS.map((meta) => {
      const baseLabel = t.series[meta.key];
      const label =
        meta.key === 'leader' && leaderName ? `${baseLabel} (${leaderName})` : baseLabel;
      const raw = chartSeries?.[meta.key] || [];
      return { ...meta, label, points: raw, available: raw.length > 0 };
    });
  }, [chartSeries, leaderName, t]);

  const { minTs, maxTs, minVal, maxVal, hasData } = useMemo(() => {
    const pts = [];
    for (const s of activeSeriesList) {
      if (!enabled[s.key] || !s.available) continue;
      for (const p of s.points) pts.push(p);
    }
    if (pts.length === 0) {
      return { minTs: 0, maxTs: 1, minVal: 98, maxVal: 102, hasData: false };
    }

    let mnTs = Infinity;
    let mxTs = -Infinity;
    let mnV = Infinity;
    let mxV = -Infinity;

    for (const p of pts) {
      if (p.ts < mnTs) mnTs = p.ts;
      if (p.ts > mxTs) mxTs = p.ts;
      const v = getPointValue(p);
      if (v < mnV) mnV = v;
      if (v > mxV) mxV = v;
    }

    if (mnTs === mxTs) {
      mnTs -= 3600000;
      mxTs += 3600000;
    }

    if (mode === 'ddPct') {
      mxV = Math.max(0, mxV);
      if (mnV === mxV) mnV = mxV - 2;
    } else if (mnV === mxV) {
      const span =
        mode === 'simCap'
          ? Math.max(50, safeSimCap * 0.03)
          : mode === 'nav'
            ? 2
            : 2;
      mnV -= span;
      mxV += span;
    } else {
      const margin = (mxV - mnV) * 0.14;
      mnV -= margin;
      mxV += margin;
    }

    return { minTs: mnTs, maxTs: mxTs, minVal: mnV, maxVal: mxV, hasData: true };
  }, [activeSeriesList, enabled, mode, safeSimCap]);

  const scaleX = (ts) => pad.left + ((ts - minTs) / (maxTs - minTs)) * innerW;
  const scaleY = (v) => pad.top + innerH - ((v - minVal) / (maxVal - minVal)) * innerH;

  const yTicks = useMemo(() => {
    const count = 4;
    const out = [];
    for (let i = 0; i <= count; i++) {
      const val = minVal + ((maxVal - minVal) * i) / count;
      out.push({ val, y: scaleY(val) });
    }
    return out;
  }, [minVal, maxVal]);

  const xTicks = useMemo(() => {
    if (!hasData) return [];
    const count = 4;
    const out = [];
    for (let i = 0; i <= count; i++) {
      const ts = minTs + ((maxTs - minTs) * i) / count;
      const d = new Date(ts);
      const label = `${String(d.getUTCMonth() + 1).padStart(2, '0')}/${String(d.getUTCDate()).padStart(2, '0')} ${String(d.getUTCHours()).padStart(2, '0')}:00`;
      out.push({ ts, x: scaleX(ts), label });
    }
    return out;
  }, [hasData, minTs, maxTs]);

  const hoverData = useMemo(() => {
    if (hoverX === null || !hasData) return null;
    const targetTs = minTs + ((hoverX - pad.left) / innerW) * (maxTs - minTs);
    const rows = [];
    let bestTs = null;
    let bestTurnover = null;

    for (const s of activeSeriesList) {
      if (!enabled[s.key] || !s.available) continue;
      let nearest = s.points[0];
      let minDiff = Math.abs(nearest.ts - targetTs);
      for (const p of s.points) {
        const diff = Math.abs(p.ts - targetTs);
        if (diff < minDiff) {
          minDiff = diff;
          nearest = p;
        }
      }
      if (bestTs === null || Math.abs(nearest.ts - targetTs) < Math.abs(bestTs - targetTs)) {
        bestTs = nearest.ts;
        if (s.key !== 'btc') bestTurnover = nearest.turnover;
      }
      const val = getPointValue(nearest);
      rows.push({
        key: s.key,
        label: s.label,
        color: s.color,
        value: val,
        x: scaleX(nearest.ts),
        y: scaleY(val),
      });
    }

    if (rows.length === 0) return null;
    return {
      ts: bestTs,
      turnover: bestTurnover,
      x: Math.max(pad.left, Math.min(width - pad.right, hoverX)),
      rows,
    };
  }, [hoverX, hasData, minTs, maxTs, activeSeriesList, enabled, mode, safeSimCap]);

  const handleMouseMove = (e) => {
    if (!svgRef.current || !hasData) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    if (relX >= pad.left && relX <= width - pad.right) {
      setHoverX(relX);
    } else {
      setHoverX(null);
    }
  };

  const formatAxisVal = (v) => {
    if (mode === 'nav') return fmtNav(v);
    if (mode === 'simCap') return fmtEur(v, false, 0);
    return fmtPct(v, mode === 'retPct', 1);
  };

  const formatTooltipVal = (v) => {
    if (mode === 'nav') return fmtNav(v);
    if (mode === 'simCap') return fmtEur(v, false, 2);
    return fmtPct(v, true, 2);
  };

  const baselineVal = mode === 'nav' ? 100 : mode === 'simCap' ? safeSimCap : 0;
  const baselineY =
    baselineVal >= minVal && baselineVal <= maxVal ? scaleY(baselineVal) : null;

  return (
    <section className="bg-[#131722] border border-[#222838] rounded-xl overflow-hidden">
      {/* Header & Controls */}
      <div className="px-5 py-4 border-b border-[#222838] flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-semibold text-slate-100 mr-2">{t.title}</h2>
          {activeSeriesList.map((s) => {
            const isOn = enabled[s.key] && s.available;
            return (
              <button
                key={s.key}
                type="button"
                disabled={!s.available}
                onClick={() => toggleSeries(s.key)}
                className={`px-2.5 py-1 text-xs rounded-md border flex items-center gap-2 transition-colors ${
                  !s.available
                    ? 'border-[#1E2433] text-slate-600 cursor-not-allowed'
                    : isOn
                      ? 'border-[#2E364A] bg-[#1A2030] text-slate-200'
                      : 'border-[#222838] bg-transparent text-slate-500 hover:text-slate-300'
                }`}
              >
                <span
                  className="inline-block w-2 h-2 rounded-full"
                  style={{ backgroundColor: isOn ? s.color : '#334155' }}
                />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>

        {/* View Mode Switcher */}
        <div className="inline-flex flex-wrap p-0.5 rounded-lg bg-[#0D1017] border border-[#222838] self-start xl:self-auto">
          {[
            { id: 'nav', label: t.nav },
            { id: 'retPct', label: t.ret },
            { id: 'ddPct', label: t.dd },
            { id: 'simCap', label: t.simCap },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === tab.id
                  ? 'bg-[#1E2536] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="relative p-4">
        {!hasData ? (
          <div className="h-[260px] flex items-center justify-center text-sm text-slate-500">
            {t.empty}
          </div>
        ) : (
          <div className="relative w-full">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-[260px] md:h-[300px] select-none"
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setHoverX(null)}
            >
              <defs>
                <linearGradient id="apexAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34D399" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#34D399" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Horizontal Gridlines & Y Labels */}
              {yTicks.map((tk, idx) => (
                <g key={idx}>
                  <line
                    x1={pad.left}
                    x2={width - pad.right}
                    y1={tk.y}
                    y2={tk.y}
                    stroke="#1E2433"
                    strokeWidth="1"
                  />
                  <text
                    x={pad.left - 10}
                    y={tk.y + 3.5}
                    textAnchor="end"
                    className="fill-slate-500 font-mono text-[10px] tabular-nums"
                  >
                    {formatAxisVal(tk.val)}
                  </text>
                </g>
              ))}

              {/* Reference Baseline (100.00 / 0% / Simulated Capital) */}
              {baselineY !== null && (
                <line
                  x1={pad.left}
                  x2={width - pad.right}
                  y1={baselineY}
                  y2={baselineY}
                  stroke="#334155"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
              )}

              {/* X Axis Labels */}
              {xTicks.map((tk, idx) => (
                <text
                  key={idx}
                  x={tk.x}
                  y={height - 8}
                  textAnchor="middle"
                  className="fill-slate-500 font-mono text-[10px] tabular-nums"
                >
                  {tk.label}
                </text>
              ))}

              {/* Series Lines & Single-Point Markers */}
              {activeSeriesList.map((s) => {
                if (!enabled[s.key] || !s.available) return null;
                if (s.points.length === 1) {
                  const pt = s.points[0];
                  const cx = scaleX(pt.ts);
                  const cy = scaleY(getPointValue(pt));
                  return (
                    <g key={s.key}>
                      <circle cx={cx} cy={cy} r="7" fill={s.color} fillOpacity="0.18" />
                      <circle cx={cx} cy={cy} r="3.5" fill={s.color} />
                    </g>
                  );
                }

                const pathD = s.points
                  .map(
                    (p, idx) =>
                      `${idx === 0 ? 'M' : 'L'} ${scaleX(p.ts).toFixed(2)} ${scaleY(getPointValue(p)).toFixed(2)}`
                  )
                  .join(' ');

                const areaD =
                  s.key === 'apex'
                    ? `${pathD} L ${scaleX(s.points[s.points.length - 1].ts).toFixed(2)} ${(
                        height - pad.bottom
                      ).toFixed(2)} L ${scaleX(s.points[0].ts).toFixed(2)} ${(
                        height - pad.bottom
                      ).toFixed(2)} Z`
                    : null;

                return (
                  <g key={s.key}>
                    {areaD && <path d={areaD} fill="url(#apexAreaFill)" />}
                    <path
                      d={pathD}
                      fill="none"
                      stroke={s.color}
                      strokeWidth={s.key === 'apex' || s.key === 'botB' ? '2' : '1.5'}
                      strokeDasharray={s.dashed ? '4 4' : undefined}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                );
              })}

              {/* Hover Crosshair & Active Markers */}
              {hoverData && (
                <g>
                  <line
                    x1={hoverData.x}
                    x2={hoverData.x}
                    y1={pad.top}
                    y2={height - pad.bottom}
                    stroke="#475569"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  {hoverData.rows.map((r) => (
                    <circle
                      key={r.key}
                      cx={r.x}
                      cy={r.y}
                      r="4"
                      fill={r.color}
                      stroke="#131722"
                      strokeWidth="2"
                    />
                  ))}
                </g>
              )}
            </svg>

            {/* Tabular Tooltip */}
            {hoverData && (
              <div
                className="pointer-events-none absolute top-3 bg-[#0D1017]/95 border border-[#2E364A] rounded-lg px-3.5 py-2.5 text-xs tabular-nums shadow-xl z-20 min-w-[235px]"
                style={{
                  left: hoverData.x > width * 0.62 ? '16px' : undefined,
                  right: hoverData.x <= width * 0.62 ? '16px' : undefined,
                }}
              >
                <div className="text-slate-400 border-b border-[#222838] pb-1.5 mb-2 font-mono text-[11px]">
                  {fmtUtcShort(hoverData.ts)}
                </div>
                <div className="space-y-1.5">
                  {hoverData.rows.map((r) => (
                    <div key={r.key} className="flex items-center justify-between gap-4">
                      <span className="flex items-center gap-2 text-slate-300">
                        <span
                          className="w-2 h-2 rounded-full inline-block"
                          style={{ backgroundColor: r.color }}
                        />
                        {r.label}
                      </span>
                      <span className="font-mono text-slate-100 font-medium text-right">
                        {formatTooltipVal(r.value)}
                      </span>
                    </div>
                  ))}
                </div>
                {hoverData.turnover !== null && (
                  <div className="mt-2 pt-1.5 border-t border-[#222838] flex justify-between font-mono text-[11px] text-slate-400">
                    <span>{t.cycleTurnover}</span>
                    <span>{fmtPct(hoverData.turnover, false, 1)}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default QuantChart;
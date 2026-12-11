import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL || 'https://meme-saver-api.onrender.com';

export const Radar = () => {
  const [liveTokens, setLiveTokens] = useState([]);
  const [arbSignals, setArbSignals] = useState([]);
  const [squeezeSignals, setSqueezeSignals] = useState([]);
  const [selectedToken, setSelectedToken] = useState(null);
  const [manualMint, setManualMint] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // 1. Carica subito gli ultimi arbitraggi già trovati dal server
    fetch(`${API_URL}/api/arbitrage/live`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success && Array.isArray(d.recent)) setArbSignals(d.recent);
      })
      .catch(() => {});

    // 2. Connessione WebSocket verso Render (o localhost)
    const socket = io(API_URL, { transports: ['websocket', 'polling'] });

    socket.on('newToken', (tokenData) => {
      setLiveTokens((prev) => {
        if (prev.some((t) => t.address === tokenData.address)) return prev;
        return [tokenData, ...prev].slice(0, 30);
      });
    });

    socket.on('arb_opportunity_found', (arb) => {
      setArbSignals((prev) => [arb, ...prev].slice(0, 20));
    });

    socket.on('graduation_squeeze_alert', (sq) => {
      setSqueezeSignals((prev) => [sq, ...prev].slice(0, 10));
    });

    return () => socket.disconnect();
  }, []);

  const handleCopy = (address) => {
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTokenClick = async (token) => {
    if (!token?.address) return;
    setIsScanning(true);
    setSelectedToken({
      symbol: token.symbol || token.address.substring(0, 4).toUpperCase(),
      address: token.address,
      trustScore: 0,
      status: 'SCANNING...',
      judgment: 'Querying Helius nodes & Jungle Engine...',
      bundledPct: 0,
      devStatus: 'Checking...',
      sybilText: 'Checking...',
      leechText: 'Checking...'
    });

    try {
      const response = await fetch(`${API_URL}/api/scan/${token.address}?lang=en`);
      const scanResult = await response.json();

      if (response.ok && !scanResult.error) {
        setSelectedToken({
          symbol: token.symbol || token.address.substring(0, 4).toUpperCase(),
          address: token.address,
          // Mappatura corretta sui campi reali di index.js
          trustScore: scanResult.score ?? 50,
          status: scanResult.azione || scanResult.rischio || 'ACTIVE',
          judgment: scanResult.advice?.strategy || scanResult.simulatoreTesto || 'Scan completed.',
          bundledPct: scanResult.bundleShield?.supplyBundledPct ?? 0,
          devStatus: scanResult.devHistory?.status || scanResult.advice?.devStatus || 'Unknown',
          sybilText: scanResult.sybil?.testo || 'Clean',
          leechText: scanResult.sanguisughe?.testo || 'Clean'
        });
      } else {
        setSelectedToken((prev) => ({
          ...prev,
          trustScore: 0,
          status: 'ERROR',
          judgment: scanResult.error || 'API Error: Missing on-chain data.'
        }));
      }
    } catch (err) {
      setSelectedToken((prev) => ({
        ...prev,
        trustScore: 0,
        status: 'NETWORK ERROR',
        judgment: 'Server offline or waking up (Render Free takes ~30s on first call).'
      }));
    } finally {
      setIsScanning(false);
    }
  };

  const handleManualScan = (e) => {
    e.preventDefault();
    const clean = manualMint.trim();
    if (clean.length < 32) return;
    handleTokenClick({ symbol: clean.substring(0, 4).toUpperCase(), address: clean });
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8 h-full">
      {/* HEADER + BARRA SCAN MANUALE */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-[#222] pb-6">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Radar & Cross-DEX Arbitrage</h2>
          <p className="text-gray-400 text-sm mt-1">Real-time Solana Jungle Scanner, 85-SOL Squeeze & Flash Loan Spreads.</p>
        </div>
        <form onSubmit={handleManualScan} className="flex gap-2 w-full md:w-auto">
          <input
            type="text"
            value={manualMint}
            onChange={(e) => setManualMint(e.target.value)}
            placeholder="Paste Solana or EVM CA..."
            className="bg-[#0a0a0a] border border-[#333] text-white text-xs font-mono px-4 py-2.5 rounded-lg w-full md:w-72 focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={isScanning}
            className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs uppercase rounded-lg transition-colors whitespace-nowrap"
          >
            {isScanning ? 'Scanning...' : 'Scan CA'}
          </button>
        </form>
      </div>

      {/* PANNELLO LIVE ARBITRAGGIO CROSS-DEX (DA arb_scanner.js) */}
      <div className="bg-[#050505] border border-emerald-500/20 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <h3 className="text-sm font-black text-emerald-400 uppercase tracking-widest font-mono">
              Live Cross-DEX Arbitrage Feed (10 SOL Flash Loan Sim)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-gray-500">
            Signals: {arbSignals.length}
          </span>
        </div>

        {arbSignals.length === 0 ? (
          <div className="text-xs font-mono text-gray-500 py-4 text-center border border-dashed border-[#222] rounded-lg">
            Listening to Jupiter Cross-DEX routes... Profitable spreads will appear here automatically.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-h-52 overflow-y-auto">
            {arbSignals.map((arb, idx) => (
              <div
                key={idx}
                onClick={() => handleTokenClick({ symbol: arb.symbol, address: arb.mint })}
                className="p-3 rounded-lg bg-[#0b120e] border border-emerald-500/30 hover:border-emerald-400 cursor-pointer transition-colors font-mono"
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="text-white font-bold text-xs">${arb.symbol}</span>
                  <span className="text-[10px] text-gray-400">{arb.timestamp} ({arb.latencyMs}ms)</span>
                </div>
                <div className="text-[11px] text-gray-400 truncate mb-1">{arb.route}</div>
                <div className="text-emerald-400 font-black text-xs">
                  +{arb.netSol} SOL (${arb.netUsd})
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* COLONNA SINISTRA: SQUEEZE + LIVE PAIRS */}
        <div className="lg:col-span-1 bg-black border border-[#222] rounded-xl overflow-hidden flex flex-col h-[560px]">
          <div className="p-4 border-b border-[#222] bg-[#0a0a0a] flex justify-between items-center">
            <h3 className="font-semibold text-white">Live Pairs & 85-SOL Squeeze</h3>
            <span className="text-[10px] font-mono text-emerald-400">LIVE</span>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {squeezeSignals.map((sq, i) => (
              <div
                key={`sq-${i}`}
                onClick={() => handleTokenClick({ symbol: sq.symbol, address: sq.mint })}
                className="p-3 rounded-lg bg-[#1a0912] border border-pink-500/40 cursor-pointer hover:border-pink-400"
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-pink-400 text-xs">🧲 ${sq.symbol} ({sq.curvePct}%)</span>
                  <span className="text-[10px] font-mono text-amber-400">-{sq.solMancanti} SOL</span>
                </div>
                <div className="text-[11px] text-gray-400 font-mono truncate">{sq.mint}</div>
              </div>
            ))}

            {liveTokens.length === 0 && squeezeSignals.length === 0 ? (
              <div className="text-center text-gray-600 text-sm mt-10 font-mono">Listening to network...</div>
            ) : (
              liveTokens.map((t, i) => (
                <div
                  key={i}
                  onClick={() => handleTokenClick(t)}
                  className="p-4 rounded-lg bg-[#111] border border-[#222] cursor-pointer hover:border-emerald-500/40 hover:bg-[#161616] transition-colors"
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-white">${t.symbol}</span>
                    <span className="text-[10px] font-mono text-gray-400">Liq: {t.liquidity} SOL</span>
                  </div>
                  <div className="text-xs text-gray-500 font-mono truncate">{t.address}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* COLONNA DESTRA: RISULTATO SCANSIONE */}
        <div className="lg:col-span-2 bg-[#050505] border border-[#222] rounded-xl p-8 relative shadow-2xl min-h-[560px] flex flex-col">
          {!selectedToken ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#111] border border-[#222] flex items-center justify-center text-2xl mb-4">
                📡
              </div>
              <h3 className="text-xl font-black text-white uppercase tracking-widest mb-2">Select or Paste a Token</h3>
              <p className="text-gray-500 text-sm max-w-sm">
                Click any token from the Live Pairs, Graduation Squeeze, or Arbitrage feed — or paste a CA above to run the on-chain audit.
              </p>
            </div>
          ) : (
            <div className="relative z-10 flex-1 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#111] border border-[#333] flex items-center justify-center">
                    {isScanning ? '⏳' : selectedToken.status.includes('ERROR') ? '❌' : '🛡️'}
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white flex items-center gap-3">
                      ${selectedToken.symbol}
                      <button
                        onClick={() => handleCopy(selectedToken.address)}
                        className="text-xs px-2 py-1 bg-[#222] hover:bg-[#333] border border-[#444] rounded text-gray-300 transition-all"
                      >
                        {copied ? '✅ Copied' : '📄 Copy'}
                      </button>
                    </h3>
                    <p className="text-gray-500 text-xs font-mono mt-1 break-all">{selectedToken.address}</p>
                  </div>
                </div>
                <a
                  href={`https://dexscreener.com/solana/${selectedToken.address}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-[#111] text-gray-300 font-bold text-xs rounded-lg border border-[#333] hover:bg-[#222]"
                >
                  DexScreener ↗
                </a>
              </div>

              {/* CERCHIO TRUST SCORE & VERDETTO */}
              <div className="flex flex-col md:flex-row items-center gap-8 p-6 bg-black border border-[#222] rounded-2xl">
                <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" stroke="#222" strokeWidth="8" fill="none" />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke={isScanning ? '#3b82f6' : selectedToken.trustScore >= 65 ? '#34d399' : selectedToken.trustScore >= 40 ? '#fbbf24' : '#f43f5e'}
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray="251.2"
                      strokeDashoffset={251.2 - (251.2 * selectedToken.trustScore) / 100}
                      className="transition-all duration-700"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-3xl font-black text-white">{isScanning ? '...' : selectedToken.trustScore}</span>
                    <span className="text-[10px] text-gray-500 uppercase font-mono">Trust</span>
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-500 tracking-widest mb-2 uppercase">Algorithmic Judgment</div>
                  <div className="flex flex-wrap items-center gap-3 mb-2">
                    <span className={`px-3 py-1 border font-bold text-xs rounded-md font-mono ${
                      isScanning
                        ? 'text-blue-400 border-blue-500/30 bg-blue-500/10'
                        : /RIDE|PUSH/i.test(selectedToken.status)
                          ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
                          : /AVOID|PANIC|DUMP|ERROR/i.test(selectedToken.status)
                            ? 'text-rose-400 border-rose-500/30 bg-rose-500/10'
                            : 'text-amber-400 border-amber-500/30 bg-amber-500/10'
                    }`}>
                      {selectedToken.status}
                    </span>
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed">{selectedToken.judgment}</p>
                </div>
              </div>

              {/* METRICHE ON-CHAIN REALI */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
                <div className="p-4 bg-[#0a0a0a] border border-[#222] rounded-xl">
                  <div className="text-gray-500 uppercase text-[10px] mb-1">Dev History</div>
                  <div className="text-white">{selectedToken.devStatus}</div>
                </div>
                <div className="p-4 bg-[#0a0a0a] border border-[#222] rounded-xl">
                  <div className="text-gray-500 uppercase text-[10px] mb-1">Top 5 Bundled Supply</div>
                  <div className="text-emerald-400 font-bold">{selectedToken.bundledPct}%</div>
                </div>
                <div className="p-4 bg-[#0a0a0a] border border-[#222] rounded-xl">
                  <div className="text-gray-500 uppercase text-[10px] mb-1">Sybil Graph</div>
                  <div className="text-gray-300">{selectedToken.sybilText}</div>
                </div>
                <div className="p-4 bg-[#0a0a0a] border border-[#222] rounded-xl">
                  <div className="text-gray-500 uppercase text-[10px] mb-1">Micro-Dump Shield</div>
                  <div className="text-gray-300">{selectedToken.leechText}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Radar;
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => setOpenFaq(openFaq === index ? null : index);

  useEffect(() => {
    document.body.style.overflow = isModalOpen ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isModalOpen]);

  const faqs = [
    {
      q: 'What is the AI Quant Arena Demo?',
      a: 'AI Quant Arena is a live, public paper-trading simulation comparing pure cross-sectional momentum (XSec #6) against DeepSeek risk-veto filtering and an evolutionary 5-species Jungle Arena with Apex Meta allocation. All metrics are simulated with virtual capital for quantitative research and transparency.',
    },
    {
      q: 'Why is the Meme Saver Browser Extension temporarily offline?',
      a: 'The Chrome and Firefox extension is currently paused for scheduled v2 infrastructure maintenance. We are migrating to our 400ms byte-level price oracle, 0.30 SOL sandbox demo, and SPL rent reclamation module. It will return online shortly and existing PRO/PREMIUM Sync Keys remain intact.',
    },
    {
      q: 'What is developer micro-dumping and Jito Block-0 bundling?',
      a: 'Malicious deployers often bundle 60-70% of token supply in Block-0 across fresh burner wallets via Jito, then bleed small sells into every green candle to avoid triggering panic. Meme Saver traces parent wallet funding trees and real-time net order flow to flag these clusters early.',
    },
    {
      q: 'Does Meme Saver or Quant Arena require custody of my funds?',
      a: 'Never. Quant Arena requires no login or wallet connection at all. Both the web terminal and the browser extension operate strictly as non-custodial analytics and paper-trading simulation tools.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-200 font-sans antialiased selection:bg-emerald-500/25 overflow-x-hidden">
      {/* TOP STATUS BAR */}
      <div className="w-full bg-[#0a0b0e] border-b border-white/[0.06] py-2 px-4 z-50 relative">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] font-mono">
          <span className="inline-flex items-center gap-2 text-amber-400/90">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            EXTENSION MAINTENANCE: TEMPORARILY PAUSED · RETURNING SOON
          </span>
          <span className="hidden sm:inline text-zinc-700">|</span>
          <button
            type="button"
            onClick={() => navigate('/arena')}
            className="inline-flex items-center gap-2 text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            AI QUANT ARENA PAPER-TRADING DEMO IS LIVE
          </button>
        </div>
      </div>

      {/* NAVBAR */}
      <nav className="sticky top-0 w-full bg-[#050505]/90 backdrop-blur-md border-b border-white/[0.06] z-40">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-18 py-3.5 flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 shrink-0 text-left"
          >
            <img
              src="/meme.png"
              alt="Meme Saver Logo"
              className="w-8 h-8 md:w-9 md:h-9 rounded-lg border border-white/10 object-cover"
            />
            <span className="text-lg md:text-xl font-bold tracking-tight text-white whitespace-nowrap">
              Meme<span className="text-zinc-500 font-medium">Saver</span>
            </span>
          </button>

          {/* Navigation Links (Fixed spacing, no nested spans) */}
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <button
              type="button"
              onClick={() => navigate('/arena')}
              className="hover:text-white transition-colors inline-flex items-center gap-2"
            >
              <span>Quant Arena</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
                Demo
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/docs')}
              className="hover:text-white transition-colors"
            >
              Docs API
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard/pricing')}
              className="hover:text-white transition-colors inline-flex items-center gap-1.5"
            >
              <span>Pricing</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/[0.04] text-zinc-400 border border-white/10 uppercase">
                Pro
              </span>
            </button>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-3">
            {/* System Status Dropdown */}
            <div
              className="relative hidden lg:block"
              onMouseEnter={() => setIsStatusOpen(true)}
              onMouseLeave={() => setIsStatusOpen(false)}
            >
              <div className="flex items-center gap-2 px-3 py-1.5 bg-[#0c0d10] border border-white/[0.08] rounded-lg cursor-default">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <span className="text-[10px] font-mono font-medium text-zinc-300 uppercase tracking-wider">
                  Ext. Maintenance
                </span>
              </div>

              <div
                className={`absolute top-full right-0 mt-2 w-72 bg-[#0b0c10] border border-white/10 rounded-xl p-4 shadow-2xl transition-all duration-200 origin-top-right ${
                  isStatusOpen
                    ? 'opacity-100 scale-100 pointer-events-auto'
                    : 'opacity-0 scale-95 pointer-events-none'
                }`}
              >
                <div className="flex justify-between items-center border-b border-white/[0.06] pb-2.5 mb-3">
                  <span className="text-[11px] font-mono font-semibold text-white uppercase tracking-wider">
                    Platform Status
                  </span>
                  <span className="text-[10px] font-mono text-zinc-500">LIVE</span>
                </div>
                <div className="space-y-2.5 text-xs font-mono">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">AI Quant Arena (Demo)</span>
                    <span className="text-emerald-400">ONLINE</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">OKX / GitHub Telemetry</span>
                    <span className="text-emerald-400">ACTIVE</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Browser Extension v2</span>
                    <span className="text-amber-400">PAUSED</span>
                  </div>
                </div>
                <p className="mt-3 pt-2.5 border-t border-white/[0.06] text-[11px] text-zinc-500 leading-relaxed font-sans">
                  Extension backend is undergoing a v2 upgrade and will return online shortly.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="hidden sm:inline-flex px-3.5 py-2 text-xs font-medium text-zinc-300 hover:text-white border border-white/10 hover:border-white/20 rounded-lg transition-colors"
            >
              Dashboard
            </button>

            <button
              type="button"
              onClick={() => navigate('/arena')}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-[#050505] text-xs font-bold rounded-lg transition-colors whitespace-nowrap"
            >
              Launch Quant Arena
            </button>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative pt-16 pb-20 md:pt-20 md:pb-24 px-4 md:px-6 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-7 text-left">
            {/* Status Badges */}
            <div className="flex flex-wrap items-center gap-2.5 mb-6">
              <button
                type="button"
                onClick={() => navigate('/arena')}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-mono font-semibold text-emerald-400 uppercase tracking-wider hover:bg-emerald-500/15 transition-colors"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                AI Quant Arena · Live Paper-Trading Demo
              </button>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-500/10 border border-amber-500/25 text-[11px] font-mono text-amber-400 uppercase tracking-wider">
                Extension Returning Soon
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white tracking-tight leading-[1.06] mb-6">
              On-chain forensics.<br />
              <span className="text-emerald-400">Quantified execution.</span>
            </h1>

            <p className="text-base md:text-lg text-zinc-400 mb-8 max-w-xl leading-relaxed font-normal">
              Inspect our live <strong className="text-zinc-200 font-medium">AI Quant Arena</strong> paper-trading
              benchmark in real time — testing systematic momentum against DeepSeek risk-veto and evolutionary
              portfolio allocation. The Meme Saver Solana browser extension is temporarily offline for a v2 core
              upgrade and will be back soon.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/arena')}
                className="px-7 py-3.5 bg-white hover:bg-zinc-200 text-black font-semibold text-sm rounded-lg transition-colors flex items-center justify-center gap-2.5"
              >
                <span>Open AI Quant Arena (Demo)</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                </svg>
              </button>

              <button
                type="button"
                disabled
                className="px-7 py-3.5 bg-[#0c0d10] text-zinc-400 border border-white/10 font-mono text-xs uppercase tracking-wider rounded-lg cursor-not-allowed flex items-center justify-center gap-2.5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <span>Extension · Back Online Soon</span>
              </button>
            </div>

            {/* Clean Technical Summary Bar (replaces fake social avatars) */}
            <div className="mt-10 pt-6 border-t border-white/[0.07] grid grid-cols-3 gap-4 max-w-lg font-mono tabular-nums">
              <div>
                <div className="text-[10px] text-zinc-500 uppercase tracking-wider">Quant Arena</div>
                <div className="text-sm text-emerald-400 font-semibold mt-1">LIVE DEMO</div>
              </div>
              <div>
                <div className="text-[10px] text-zinc-500 uppercase tracking-wider">Data Feed</div>
                <div className="text-sm text-zinc-200 font-semibold mt-1">GitHub + OKX</div>
              </div>
              <div>
                <div className="text-[10px] text-zinc-500 uppercase tracking-wider">Extension v2</div>
                <div className="text-sm text-amber-400 font-semibold mt-1">MAINTENANCE</div>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Hardware Frame Mockup */}
          <div className="lg:col-span-5 mx-auto w-full max-w-[350px]">
            <div className="bg-[#0b0c10] rounded-2xl border border-white/10 overflow-hidden shadow-2xl flex flex-col">
              {/* Top Window Chrome */}
              <div className="h-11 bg-[#111318] border-b border-white/[0.07] flex items-center justify-between px-4 shrink-0">
                <div className="flex gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                </div>
                <div className="flex items-center gap-2">
                  <img src="/meme.png" alt="icon" className="w-3.5 h-3.5 rounded object-cover" />
                  <span className="text-[10px] font-mono font-semibold text-zinc-300 tracking-wider uppercase">
                    Meme Saver Extension
                  </span>
                </div>
                <span className="text-[9px] font-mono text-amber-400 uppercase">v2 Soon</span>
              </div>

              {/* Unobstructed Video Viewport */}
              <div className="relative w-full aspect-[10/14] bg-[#040507] overflow-hidden">
                <video
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  poster="/hero-poster.webp"
                  className="w-full h-full object-cover object-top"
                >
                  <source src="/demo-optimized.webm" type="video/webm" />
                  <source src="/demo4k.mp4" type="video/mp4" />
                </video>
              </div>

              {/* Dedicated Telemetry Footer (Does NOT overlap video) */}
              <div className="px-4 py-2.5 bg-[#0e1015] border-t border-white/[0.07] flex items-center justify-between text-[10px] font-mono tabular-nums">
                <span className="text-zinc-500 uppercase">Oracle Target</span>
                <span className="text-emerald-400">400ms Byte Parse · Returning Soon</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ECOSYSTEM / DATA SOURCES STRIP */}
      <section className="py-7 border-b border-white/[0.06] bg-[#08090c]">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap justify-center md:justify-between items-center gap-8 text-zinc-500">
          <span className="text-xs font-mono font-semibold tracking-[0.2em] uppercase">Pump.fun</span>
          <span className="text-xs font-mono font-semibold tracking-[0.2em] uppercase">DexScreener</span>
          <span className="text-xs font-mono font-semibold tracking-[0.2em] uppercase">Raydium</span>
          <span className="text-xs font-mono font-semibold tracking-[0.2em] uppercase">OKX SWAP</span>
          <span className="text-xs font-mono font-semibold tracking-[0.2em] uppercase">Solana RPC</span>
        </div>
      </section>

      {/* AI QUANT ARENA LIVE DEMO HIGHLIGHT */}
      <section className="py-20 px-4 md:px-6 border-b border-white/[0.06] bg-[#07080b]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-emerald-400 mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Live Paper-Trading Research Demo
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                AI Quant Arena & Jungle Evolution
              </h2>
              <p className="text-zinc-400 text-sm md:text-base mt-3 max-w-2xl leading-relaxed">
                While the browser extension is in maintenance, explore our open quantitative telemetry dashboard.
                Every rebalance, AI veto, fee, spread cost, and evolutionary mutation is streamed directly from public
                logs — strictly paper-trading simulation, zero real user funds.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/arena')}
              className="self-start md:self-auto px-5 py-2.5 bg-[#12151c] hover:bg-[#1a1e28] border border-white/10 text-white text-xs font-mono uppercase tracking-wider rounded-lg transition-colors whitespace-nowrap"
            >
              Inspect Live Arena →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-[#0b0c10] border border-white/[0.07] rounded-xl p-6">
              <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-2">
                01 · A/B Benchmark
              </div>
              <h3 className="text-base font-semibold text-white mb-2">XSec #6 vs DeepSeek Risk-Veto</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Direct head-to-head comparison between pure mathematical momentum and an AI-vetoed clone with audited
                token costs and web/RSS grounding.
              </p>
            </div>

            <div className="bg-[#0b0c10] border border-white/[0.07] rounded-xl p-6">
              <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 mb-2">
                02 · Evolutionary Arena
              </div>
              <h3 className="text-base font-semibold text-white mb-2">5 Competing DNA Archetypes</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Strategies are ranked by risk-adjusted Fitness. Underperforming species move to the Graveyard while
                Apex Meta dynamically allocates weights by market regime.
              </p>
            </div>

            <div className="bg-[#0b0c10] border border-white/[0.07] rounded-xl p-6">
              <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400 mb-2">
                03 · Transparent Accounting
              </div>
              <h3 className="text-base font-semibold text-white mb-2">Real Friction & Live OKX MtM</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Tracks funding PnL, exchange fees, spread slippage against the 0.15% target, and live mark-to-market
                unrealized PnL across open Long/Short books.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* EXTENSION FEATURES & WALKTHROUGH VIDEO */}
      <section id="features" className="py-20 px-4 md:px-6 bg-[#050505]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-amber-400 mb-2">
                Browser Extension · Returning Soon (v2 Upgrade)
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                Stop trading blind on Solana.
              </h2>
              <p className="text-zinc-400 text-sm md:text-base mt-2 max-w-2xl">
                Built to expose Jito Block-0 bundles, Sybil funding clusters, and fragmented developer dumps directly
                inside your trading terminal.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Video Player */}
            <div
              onClick={() => setIsModalOpen(true)}
              className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#0b0c10] aspect-video flex items-center justify-center group cursor-pointer"
            >
              <video
                src="/Video.mp4"
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                className="w-full h-full object-contain opacity-75 group-hover:opacity-95 transition-opacity duration-300"
              />
              <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition-colors" />
              <div className="relative z-10 w-16 h-16 bg-[#0b0c10]/90 rounded-full flex items-center justify-center border border-white/20 group-hover:border-emerald-400/60 transition-colors">
                <svg className="w-6 h-6 text-white translate-x-0.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>

            {/* Feature List */}
            <div className="space-y-6">
              <div className="flex gap-4 p-4 rounded-xl bg-[#0a0b0e] border border-white/[0.06]">
                <div className="w-10 h-10 rounded-lg bg-[#12141a] border border-white/10 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-zinc-100 mb-1">Micro-Dumping & Sybil Detector</h3>
                  <p className="text-zinc-400 text-sm leading-relaxed">
                    Traces parent funding wallets and flags coordinated multi-wallet distribution before the chart breaks down.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 p-4 rounded-xl bg-[#0a0b0e] border border-white/[0.06]">
                <div className="w-10 h-10 rounded-lg bg-[#12141a] border border-white/10 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-zinc-100 mb-1">400ms Byte Oracle & 0.30 SOL Sandbox</h3>
                  <p className="text-zinc-400 text-sm leading-relaxed">
                    Upcoming v2 reads raw bonding curve bytes directly and includes a virtual 0.30 SOL sandbox to test strategies with zero key exposure.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 p-4 rounded-xl bg-[#0a0b0e] border border-white/[0.06]">
                <div className="w-10 h-10 rounded-lg bg-[#12141a] border border-white/10 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-zinc-100 mb-1">Jito Bundle Shield & Rent Reclamation</h3>
                  <p className="text-zinc-400 text-sm leading-relaxed">
                    Flags Block-0 bundled supply instantly and reclaims 0.002039 SOL per empty SPL token account automatically.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Comparison Card */}
          <div className="mt-16 max-w-4xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 bg-[#0a0b0e] rounded-2xl border border-white/[0.08] overflow-hidden">
              <div className="p-6 sm:p-8 sm:border-r border-b sm:border-b-0 border-white/[0.06]">
                <div className="text-zinc-500 font-mono text-xs uppercase tracking-wider mb-5">
                  Manual Workflow
                </div>
                <ul className="space-y-3 text-sm text-zinc-400">
                  <li className="flex items-start gap-3">
                    <span className="text-rose-400 font-mono">×</span>
                    Copy-pasting contract addresses across multiple tabs
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-rose-400 font-mono">×</span>
                    Blind to fragmented developer micro-dumping
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-rose-400 font-mono">×</span>
                    No risk-free sandbox or execution friction tracking
                  </li>
                </ul>
              </div>

              <div className="p-6 sm:p-8 bg-[#0d1110]">
                <div className="text-emerald-400 font-mono text-xs uppercase tracking-wider mb-5 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  With Meme Saver
                </div>
                <ul className="space-y-3 text-sm text-zinc-200">
                  <li className="flex items-start gap-3">
                    <span className="text-emerald-400 font-mono">+</span>
                    In-browser forensic HUD overlaid directly on DEX charts
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-emerald-400 font-mono">+</span>
                    Automated Sybil funding tree & Block-0 bundle checks
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-emerald-400 font-mono">+</span>
                    Live AI Quant Arena paper-trading lab available now
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ROADMAP */}
      <section id="roadmap" className="py-20 px-4 md:px-6 border-t border-white/[0.06] bg-[#07080b]">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mb-2">
              Engineering Roadmap
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
              Release Schedule
            </h2>
          </div>

          <div className="relative border-l border-white/10 ml-3 space-y-8">
            <div className="relative pl-8">
              <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <div className="text-[11px] font-mono text-emerald-400 uppercase tracking-wider mb-1">
                Phase 1 · Live Now (Demo)
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">AI Quant Arena & Jungle Evolution</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Public paper-trading dashboard tracking XSec #6, DeepSeek Risk-Veto, and the 5-species evolutionary
                arena with live OKX mark-to-market pricing and transparent JSONL decision audits.
              </p>
            </div>

            <div className="relative pl-8">
              <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-amber-400" />
              <div className="text-[11px] font-mono text-amber-400 uppercase tracking-wider mb-1">
                Phase 2 · In Progress (Returning Soon)
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Browser Extension v2 Relaunch</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Re-activating Chrome and Firefox extensions with the 400ms byte-level oracle, 0.30 SOL risk-free
                sandbox mode, SPL rent reclamation, and auto-relock licensing.
              </p>
            </div>

            <div className="relative pl-8">
              <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-zinc-600" />
              <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1">
                Phase 3 · Q1 2027
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Webhook Alerts & M2M Oracle API</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Low-latency Discord/Telegram webhook alerts and structured JSON risk-oracle endpoints for autonomous
                trading bots.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 px-4 md:px-6 border-t border-white/[0.06] bg-[#050505]">
        <div className="max-w-3xl mx-auto">
          <div className="mb-10">
            <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mb-2">
              Documentation
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="divide-y divide-white/[0.06] border border-white/[0.08] rounded-xl bg-[#0a0b0e] overflow-hidden">
            {faqs.map((faq, index) => (
              <div key={index}>
                <button
                  type="button"
                  onClick={() => toggleFaq(index)}
                  className="w-full p-5 flex justify-between items-center gap-4 text-left hover:bg-white/[0.02] transition-colors"
                >
                  <span className="text-sm md:text-base font-medium text-zinc-200">{faq.q}</span>
                  <svg
                    className={`w-4 h-4 text-zinc-500 shrink-0 transition-transform duration-200 ${
                      openFaq === index ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {openFaq === index && (
                  <div className="px-5 pb-5">
                    <p className="text-sm text-zinc-400 leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.06] bg-[#030304] pt-16 pb-10 px-4 md:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
            <div className="md:col-span-2 pr-4">
              <div className="flex items-center gap-2.5 mb-4">
                <img
                  src="/meme.png"
                  alt="Logo"
                  className="w-7 h-7 rounded-md border border-white/10 object-cover"
                />
                <span className="text-lg font-bold tracking-tight text-white">
                  Meme<span className="text-zinc-500 font-medium">Saver</span>
                </span>
              </div>
              <p className="text-zinc-400 text-sm leading-relaxed max-w-md">
                On-chain forensic infrastructure for Solana and public quantitative paper-trading research.
              </p>
            </div>

            <div>
              <h4 className="text-zinc-300 font-mono text-xs uppercase tracking-wider mb-4">Legal & Policy</h4>
              <ul className="space-y-3 text-sm text-zinc-400">
                <li>
                  <button type="button" onClick={() => window.open('/terms.pdf', '_blank')} className="hover:text-white transition-colors">
                    Terms of Service
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/privacy-policy')} className="hover:text-white transition-colors">
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => window.open('/cookie.pdf', '_blank')} className="hover:text-white transition-colors">
                    Cookie Policy
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => window.open('/risk.pdf', '_blank')} className="hover:text-white transition-colors">
                    Risk Disclosure
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-zinc-300 font-mono text-xs uppercase tracking-wider mb-4">Support</h4>
              <ul className="space-y-3 text-sm text-zinc-400">
                <li>
                  <a href="mailto:HelpTrading@proton.me" className="hover:text-white transition-colors font-mono text-xs">
                    HelpTrading@proton.me
                  </a>
                </li>
                <li>
                  <a
                    href="https://x.com/H3lpTrading"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    X / Twitter (@H3lpTrading)
                  </a>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/arena')} className="text-emerald-400 hover:text-emerald-300 transition-colors">
                    AI Quant Arena (Live Demo)
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#0a0b0e] border border-white/[0.06] mb-8 text-xs text-zinc-500 leading-relaxed">
            <strong className="text-zinc-300 font-semibold">IMPORTANT DISCLAIMER:</strong> Meme Saver and the AI Quant
            Arena are exclusively data analysis tools and simulated paper-trading research software. No information
            provided via the website, extension, or APIs constitutes financial, investment, or trading advice.
            Simulated paper-trading results do not guarantee future performance. Trading cryptocurrencies and
            perpetual futures carries an extreme risk of total capital loss.
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t border-white/[0.06] text-xs font-mono text-zinc-500">
            <p>© {new Date().getFullYear()} Meme Saver Analytics. All rights reserved.</p>
            <p className="flex items-center gap-2 text-zinc-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              QUANT ARENA: ONLINE · EXTENSION: MAINTENANCE
            </p>
          </div>
        </div>
      </footer>

      {/* FULLSCREEN VIDEO MODAL */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 md:p-10"
          onClick={() => setIsModalOpen(false)}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsModalOpen(false);
            }}
            className="absolute top-6 right-6 z-[110] px-3 py-1.5 rounded-lg bg-[#111318] border border-white/15 hover:border-white/30 text-xs font-mono text-zinc-200"
          >
            CLOSE
          </button>

          <div
            className="relative w-full max-w-5xl aspect-video rounded-xl overflow-hidden border border-white/15 bg-black"
            onClick={(e) => e.stopPropagation()}
          >
            <video
              src="/Video.mp4"
              autoPlay
              controls
              preload="none"
              poster="/video-thumbnail.jpg"
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
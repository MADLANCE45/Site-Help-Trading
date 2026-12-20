import React from 'react';
import { useNavigate } from 'react-router-dom';

const PrivacyPolicy = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#090a0d] text-zinc-300 py-12 px-4 md:px-6 font-sans antialiased">
      <div className="max-w-4xl mx-auto">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mb-6 text-zinc-500 hover:text-zinc-200 transition-colors inline-flex items-center gap-2 font-mono uppercase tracking-wider text-xs"
        >
          <span>← Back to Home</span>
        </button>

        <div className="border-b border-[#1f232c] pb-6 mb-8">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#22a565] mb-2">
            Legal & Data Protection (GDPR / EU)
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold text-zinc-100 tracking-tight">
            Privacy Policy & Demo Disclosure
          </h1>
          <p className="text-zinc-500 font-mono text-xs mt-2">
            Last Updated: December 20, 2026 · Data Controller: Meme Saver Analytics (HelpTrading@proton.me)
          </p>
        </div>

        <div className="space-y-8 text-sm leading-relaxed bg-[#0f1115] border border-[#1f232c] p-6 md:p-10 rounded">
          <section>
            <h2 className="text-base font-semibold text-zinc-100 mb-2.5">1. Scope & Introduction</h2>
            <p className="text-zinc-400">
              Meme Saver (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) operates the web platform{' '}
              <span className="font-mono text-zinc-300">memesaver.lol</span>, the public{' '}
              <strong className="text-zinc-200">AI Quant Arena</strong> paper-trading telemetry dashboard, and the
              Meme Saver browser extension (currently undergoing scheduled maintenance). This policy explains what
              technical data is processed, why it is processed, how long it is kept, and your rights under the EU
              General Data Protection Regulation (GDPR).
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-100 mb-2.5">2. Data We Process & Legal Basis</h2>
            <p className="text-zinc-400 mb-3">
              We apply data minimization and do not require names, physical addresses, or payment card numbers.
              Depending on which module you use, the following technical data may be processed:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-zinc-400">
              <li>
                <strong className="text-zinc-200">AI Quant Arena (Public Demo):</strong> Runs entirely client-side by
                fetching public telemetry files from GitHub and public market tickers from OKX. No account, wallet
                connection, or personal data is required to view the Arena.
              </li>
              <li>
                <strong className="text-zinc-200">IP Address (Temporary Rate-Limiting Only):</strong> When accessing
                API endpoints (when online), your IP address is temporarily processed in volatile server memory and
                Upstash Redis solely for DDoS protection, API rate limiting, and Free-Tier anti-abuse enforcement
                (Legal basis: <em>Legitimate Interest, Art. 6(1)(f) GDPR</em>). IP rate-limit counters automatically
                expire and are purged within <strong className="text-zinc-200">24 hours</strong>.
              </li>
              <li>
                <strong className="text-zinc-200">Anonymous Device Identifier:</strong> For Dashboard authentication
                and extension trial enforcement, we generate a browser/device identifier (via local storage or
                FingerprintJS visitor hash) strictly to prevent automated multi-account abuse and enforce single-device
                PRO/PREMIUM Sync Key binding (Legal basis: <em>Legitimate Interest & Contract Performance</em>).
              </li>
              <li>
                <strong className="text-zinc-200">Public Blockchain Addresses & Sync Keys:</strong> If you connect a
                Solana wallet via message signature (off-chain, zero gas fees) or activate a PRO/PREMIUM plan, we store
                your public wallet address, plan tier, and Sync Key in Supabase to deliver access to your license
                (Legal basis: <em>Performance of a Contract, Art. 6(1)(b) GDPR</em>).
              </li>
              <li>
                <strong className="text-zinc-200">Public On-Chain Token Data:</strong> When the extension is active, it
                reads public token contract addresses (Mint IDs) on supported DEX pages (Pump.fun, DexScreener,
                Raydium) to compute risk metrics.
              </li>
            </ul>
            <div className="mt-4 p-3.5 bg-[#0c0e12] border border-[#22a565]/30 rounded-sm text-[#22a565] font-mono text-xs">
              WE NEVER ask for, access, or store private keys, seed phrases, wallet custody permissions, or personal
              identity documents.
            </div>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-100 mb-2.5">3. Third-Party Infrastructure Providers</h2>
            <p className="text-zinc-400 mb-2">
              We do not sell, rent, or monetize user data. Technical requests are routed only through the infrastructure
              providers required to operate the service:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-zinc-400">
              <li><strong className="text-zinc-200">Supabase:</strong> License state, public wallet address, and Sync Key storage.</li>
              <li><strong className="text-zinc-200">Upstash Redis:</strong> Short-lived cache (60s–5m) and 24h anti-abuse rate limiting.</li>
              <li><strong className="text-zinc-200">Helius & OKX Public APIs:</strong> Public Solana RPC reads and public market price feeds.</li>
              <li><strong className="text-zinc-200">AI Compute Providers (Groq, OpenRouter / DeepSeek / OpenAI / Anthropic):</strong> Receive strictly public token metrics and market data to generate analytical summaries. No user PII is transmitted to AI models.</li>
              <li><strong className="text-zinc-200">GitHub Raw CDN:</strong> Hosts public paper-trading logs for the AI Quant Arena.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-100 mb-2.5">4. Data Retention</h2>
            <ul className="list-disc pl-5 space-y-1.5 text-zinc-400">
              <li><strong className="text-zinc-200">IP Rate-Limit Records:</strong> Automatically deleted after 24 hours.</li>
              <li><strong className="text-zinc-200">Cached Token Scans:</strong> Automatically expire within 60 seconds to 30 minutes.</li>
              <li><strong className="text-zinc-200">Wallet / Sync Key Records:</strong> Retained while your account or subscription is active, or immediately erased upon verified deletion request.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-100 mb-2.5">5. Browser Extension Permissions (When Active)</h2>
            <ul className="list-disc pl-5 space-y-1.5 text-zinc-400">
              <li><strong className="text-zinc-200">activeTab / host_permissions:</strong> Reads the active token address solely on supported DEX domains to display the forensic overlay.</li>
              <li><strong className="text-zinc-200">storage:</strong> Saves your Sync Key, UI preferences, and local 0.30 SOL demo state inside your browser.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-100 mb-2.5">6. AI Quant Arena Demo & Non-Advisory Disclaimer</h2>
            <p className="text-zinc-400">
              The AI Quant Arena is a simulated paper-trading demonstration created strictly for informational and
              quantitative research purposes. All equity curves, positions, AI vetoes, and evolutionary metrics
              represent virtual simulation outputs. Meme Saver is not a broker, exchange, investment advisor, or
              regulated financial entity. Users bear sole responsibility for any independent trading decisions.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-100 mb-2.5">7. Your GDPR Rights & Contact</h2>
            <p className="text-zinc-400">
              Under the GDPR, you have the right to request access, rectification, portability, or complete erasure of
              any wallet address or device record associated with your use of Meme Saver. To exercise these rights or
              request support regarding a PRO/PREMIUM license during maintenance, email{' '}
              <a href="mailto:HelpTrading@proton.me" className="font-mono text-[#22a565] hover:underline">
                HelpTrading@proton.me
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
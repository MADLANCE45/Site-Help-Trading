import React, { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import fpPromise from '@fingerprintjs/fingerprintjs';
import { supabase } from '../supabase';

const LockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-6 h-6 text-zinc-300">
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
  </svg>
);

const KeyIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-6 h-6 text-[#22a565]">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z" />
  </svg>
);

export const AuthGuard = ({ children }) => {
  const { publicKey, signMessage, connected } = useWallet();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSigning, setIsSigning] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!connected) setIsAuthenticated(false);
  }, [connected]);

  const handleSignAndLogin = async () => {
    try {
      setIsSigning(true);
      setError('');

      if (!signMessage) {
        throw new Error('Your wallet does not support message signing.');
      }

      const message = new TextEncoder().encode(
        'Log in to Meme Saver. No fees will be charged. Verify wallet ownership to access the Control Room.'
      );
      await signMessage(message);

      const fp = await fpPromise.load();
      const result = await fp.get();
      const deviceId = result.visitorId;
      const walletAddress = publicKey.toString();

      const { data: existingDevices } = await supabase
        .from('users')
        .select('wallet_address')
        .eq('device_id', deviceId)
        .neq('wallet_address', walletAddress);

      if (existingDevices && existingDevices.length >= 2) {
        throw new Error('Device limit reached. Free tier abuse detected. Please upgrade to PRO.');
      }

      const { data: user } = await supabase
        .from('users')
        .select('*')
        .eq('wallet_address', walletAddress)
        .maybeSingle();

      if (!user) {
        const { error: insertError } = await supabase.from('users').insert([
          {
            wallet_address: walletAddress,
            scans_remaining: 5,
            plan_type: 'free',
            device_id: deviceId,
          },
        ]);
        if (insertError) throw insertError;
      }

      setIsAuthenticated(true);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Signature rejected or connection error. Please try again.');
    } finally {
      setIsSigning(false);
    }
  };

  if (!connected) {
    return (
      <div className="flex h-screen bg-[#090a0d] items-center justify-center p-4">
        <div className="bg-[#0f1115] border border-[#1f232c] p-8 rounded max-w-md w-full text-center">
          <div className="w-12 h-12 bg-[#0c0e12] rounded border border-[#1f232c] flex items-center justify-center mx-auto mb-5">
            <LockIcon />
          </div>
          <h2 className="text-xl font-semibold text-zinc-100 mb-2 tracking-tight">Restricted Access</h2>
          <p className="text-zinc-400 text-xs mb-6 leading-relaxed">
            Connect your Solana wallet to access the Control Room. No funds or transactions will be requested.
          </p>
          <div className="flex justify-center">
            <WalletMultiButton className="!w-full !justify-center !bg-[#161a22] hover:!bg-[#1e232e] !text-zinc-100 !border !border-[#2a303c] !h-11 !rounded-sm !text-xs !font-mono !uppercase !tracking-wider" />
          </div>
        </div>
      </div>
    );
  }

  if (connected && !isAuthenticated) {
    return (
      <div className="flex h-screen bg-[#090a0d] items-center justify-center p-4">
        <div className="bg-[#0f1115] border border-[#1f232c] p-8 rounded max-w-md w-full text-center">
          <div className="w-12 h-12 bg-[#22a565]/10 rounded border border-[#22a565]/30 flex items-center justify-center mx-auto mb-5">
            <KeyIcon />
          </div>
          <h2 className="text-xl font-semibold text-zinc-100 mb-2 tracking-tight">Identity Verification</h2>
          <p className="text-zinc-400 text-xs mb-6 leading-relaxed">
            Sign an off-chain message to verify wallet ownership and unlock your Control Room.
          </p>

          {error && (
            <div className="mb-5 p-3 bg-[#d64545]/10 border border-[#d64545]/30 rounded-sm text-left">
              <div className="text-[#d64545] text-[11px] font-mono uppercase font-semibold">
                Authentication Failed
              </div>
              <div className="text-zinc-300 text-xs mt-0.5">{error}</div>
            </div>
          )}

          <button
            type="button"
            onClick={handleSignAndLogin}
            disabled={isSigning}
            className="w-full px-5 py-3 bg-zinc-100 hover:bg-white text-[#090a0d] font-semibold text-xs uppercase tracking-wider rounded-sm transition-colors disabled:opacity-50"
          >
            {isSigning ? 'Awaiting Wallet Signature...' : 'Sign & Unlock'}
          </button>

          <div className="mt-5 pt-5 border-t border-[#1f232c] flex justify-center">
            <WalletMultiButton className="!w-full !justify-center !bg-[#0c0e12] hover:!bg-[#161a22] !h-10 !rounded-sm !text-xs !font-mono !border !border-[#1f232c] !text-zinc-400" />
          </div>
        </div>
      </div>
    );
  }

  return children;
};

export default AuthGuard;
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Wallet, Search, ArrowRight, History } from 'lucide-react';

const EXAMPLE_WALLETS = [
    {
        name: 'Vitalik Buterin',
        address: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
        chain: 'Ethereum',
    },
    {
        name: 'Justin Sun',
        address: '0x3DdfA8eC3052539b6C9549F12cEA2C295cfF5296',
        chain: 'Ethereum',
    },
    {
        name: 'Binance Hot Wallet',
        address: '0x8894E0a0c962CB723c1976a4421c95949bE2D4E3',
        chain: 'BSC',
    },
];

export default function WalletIndexPage() {
    const [address, setAddress] = useState('');
    const router = useRouter();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (address.trim()) {
            router.push(`/wallet/${address.trim()}`);
        }
    };

    return (
        <div className="container py-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-2xl mx-auto"
            >
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center">
                        <Wallet className="w-8 h-8 text-[var(--bg-primary)]" />
                    </div>
                    <h1 className="text-3xl font-bold mb-2">Wallet Analyzer</h1>
                    <p className="text-[var(--text-secondary)]">
                        Analyze any wallet address across Ethereum, BSC, and Solana
                    </p>
                </div>

                {/* Search Box */}
                <motion.form
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    onSubmit={handleSubmit}
                    className="glass-card p-6 mb-8"
                >
                    <label className="text-sm text-[var(--text-muted)] mb-2 block">
                        Enter wallet address
                    </label>
                    <div className="flex gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
                            <input
                                type="text"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                placeholder="0x... or Solana address"
                                className="w-full pl-12 py-3"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={!address.trim()}
                            className="btn-primary px-6 flex items-center gap-2 disabled:opacity-50"
                        >
                            Analyze
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </motion.form>

                {/* Example Wallets */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <div className="flex items-center gap-2 mb-4">
                        <History className="w-4 h-4 text-[var(--text-muted)]" />
                        <h2 className="text-sm text-[var(--text-muted)]">Try these examples</h2>
                    </div>
                    <div className="space-y-2">
                        {EXAMPLE_WALLETS.map((wallet) => (
                            <button
                                key={wallet.address}
                                onClick={() => router.push(`/wallet/${wallet.address}`)}
                                className="w-full glass-card p-4 flex items-center justify-between hover:bg-[var(--bg-tertiary)] transition-colors text-left"
                            >
                                <div>
                                    <p className="font-medium mb-1">{wallet.name}</p>
                                    <p className="text-sm font-mono text-[var(--text-muted)]">
                                        {wallet.address.slice(0, 10)}...{wallet.address.slice(-8)}
                                    </p>
                                </div>
                                <span className="text-xs px-2 py-1 rounded-full bg-[var(--bg-tertiary)] text-[var(--text-muted)]">
                                    {wallet.chain}
                                </span>
                            </button>
                        ))}
                    </div>
                </motion.div>
            </motion.div>
        </div>
    );
}

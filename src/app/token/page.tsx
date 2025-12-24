'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Coins, Search, ArrowRight, Flame, TrendingUp } from 'lucide-react';

const EXAMPLE_TOKENS = [
    {
        name: 'Pepe',
        symbol: 'PEPE',
        address: '0x6982508145454Ce325dDbE47a25d4ec3d2311933',
        chain: 'Ethereum',
    },
    {
        name: 'Shiba Inu',
        symbol: 'SHIB',
        address: '0x95aD61b0a150d79219dCF64E1E6Cc01f0B64C4cE',
        chain: 'Ethereum',
    },
    {
        name: 'Floki',
        symbol: 'FLOKI',
        address: '0xcf0C122c6b73ff809C693DB761e7BaeBe62b6a2E',
        chain: 'Ethereum',
    },
];

export default function TokenIndexPage() {
    const [address, setAddress] = useState('');
    const router = useRouter();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (address.trim()) {
            router.push(`/token/${address.trim()}`);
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
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[var(--accent-secondary)] to-[var(--accent-tertiary)] flex items-center justify-center">
                        <Coins className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold mb-2">Token Scanner</h1>
                    <p className="text-[var(--text-secondary)]">
                        Analyze any token with AI-powered safety scoring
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
                        Enter token contract address
                    </label>
                    <div className="flex gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
                            <input
                                type="text"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                placeholder="0x..."
                                className="w-full pl-12 py-3"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={!address.trim()}
                            className="btn-primary px-6 flex items-center gap-2 disabled:opacity-50"
                        >
                            Scan
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </motion.form>

                {/* Features */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="grid grid-cols-2 gap-4 mb-8"
                >
                    <div className="glass-card p-4 text-center">
                        <TrendingUp className="w-6 h-6 mx-auto mb-2 text-[var(--accent-primary)]" />
                        <p className="text-sm font-medium">Price & Volume</p>
                        <p className="text-xs text-[var(--text-muted)]">Real-time DEX data</p>
                    </div>
                    <div className="glass-card p-4 text-center">
                        <Flame className="w-6 h-6 mx-auto mb-2 text-[var(--accent-tertiary)]" />
                        <p className="text-sm font-medium">Safety Score</p>
                        <p className="text-xs text-[var(--text-muted)]">AI risk assessment</p>
                    </div>
                </motion.div>

                {/* Example Tokens */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <div className="flex items-center gap-2 mb-4">
                        <Flame className="w-4 h-4 text-[var(--accent-tertiary)]" />
                        <h2 className="text-sm text-[var(--text-muted)]">Popular tokens</h2>
                    </div>
                    <div className="space-y-2">
                        {EXAMPLE_TOKENS.map((token) => (
                            <button
                                key={token.address}
                                onClick={() => router.push(`/token/${token.address}`)}
                                className="w-full glass-card p-4 flex items-center justify-between hover:bg-[var(--bg-tertiary)] transition-colors text-left"
                            >
                                <div>
                                    <p className="font-medium mb-1">{token.name} ({token.symbol})</p>
                                    <p className="text-sm font-mono text-[var(--text-muted)]">
                                        {token.address.slice(0, 10)}...{token.address.slice(-8)}
                                    </p>
                                </div>
                                <span className="text-xs px-2 py-1 rounded-full bg-[var(--bg-tertiary)] text-[var(--text-muted)]">
                                    {token.chain}
                                </span>
                            </button>
                        ))}
                    </div>
                </motion.div>
            </motion.div>
        </div>
    );
}

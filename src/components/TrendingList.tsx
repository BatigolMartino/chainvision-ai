'use client';

import { motion } from 'framer-motion';
import { TrendingUp, ExternalLink, Flame } from 'lucide-react';
import Link from 'next/link';

interface TrendingToken {
    id: string;
    name: string;
    symbol: string;
    image: string;
    price?: number;
    priceChange24h?: number;
    rank: number;
}

interface TrendingListProps {
    tokens: TrendingToken[];
    isLoading?: boolean;
}

export default function TrendingList({ tokens, isLoading }: TrendingListProps) {
    if (isLoading) {
        return (
            <div className="glass-card p-4">
                <div className="flex items-center gap-2 mb-4">
                    <Flame className="w-5 h-5 text-[var(--accent-tertiary)]" />
                    <h3 className="font-semibold">Trending</h3>
                </div>
                <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full shimmer" />
                            <div className="flex-1">
                                <div className="h-4 w-20 shimmer rounded mb-1" />
                                <div className="h-3 w-12 shimmer rounded" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-4"
        >
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Flame className="w-5 h-5 text-[var(--accent-tertiary)]" />
                    <h3 className="font-semibold">Trending</h3>
                </div>
                <span className="text-xs text-[var(--text-muted)]">24h</span>
            </div>

            <div className="space-y-2">
                {tokens.slice(0, 7).map((token, index) => (
                    <motion.div
                        key={token.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                    >
                        <Link
                            href={`/token/${token.id}`}
                            className="flex items-center gap-3 p-2 rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors group"
                        >
                            <span className="text-xs text-[var(--text-muted)] w-4">{index + 1}</span>
                            <img
                                src={token.image}
                                alt={token.name}
                                className="w-8 h-8 rounded-full"
                            />
                            <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">{token.name}</p>
                                <p className="text-xs text-[var(--text-muted)] uppercase">{token.symbol}</p>
                            </div>
                            {token.priceChange24h !== undefined && (
                                <span
                                    className={`text-xs font-medium ${token.priceChange24h >= 0 ? 'text-[var(--success)]' : 'text-[var(--danger)]'
                                        }`}
                                >
                                    {token.priceChange24h >= 0 ? '+' : ''}{token.priceChange24h.toFixed(1)}%
                                </span>
                            )}
                            <ExternalLink className="w-3 h-3 text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity" />
                        </Link>
                    </motion.div>
                ))}
            </div>
        </motion.div>
    );
}

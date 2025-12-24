'use client';

import { useEffect, useState, use } from 'react';
import { motion } from 'framer-motion';
import {
    Coins,
    ExternalLink,
    TrendingUp,
    TrendingDown,
    Loader2,
    Sparkles,
    AlertTriangle,
    ShieldCheck,
    ShieldAlert,
    BarChart3,
    Droplets,
    Users
} from 'lucide-react';
import { formatNumber } from '@/lib/format';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface TokenData {
    token: {
        address: string;
        name: string;
        symbol: string;
    };
    price: {
        usd: string;
        change: {
            m5: number;
            h1: number;
            h6: number;
            h24: number;
        };
    };
    market: {
        marketCap: number;
        fdv: number;
        liquidity: number;
        volume24h: number;
    };
    trading: {
        buys24h: number;
        sells24h: number;
        buyRatio: string;
    };
    pairs: Array<{
        dex: string;
        chain: string;
        liquidity: number;
        volume24h: number;
        url: string;
        pairAddress: string;
    }>;
    safety: {
        score: number;
        indicators: {
            hasLiquidity: boolean;
            hasVolume: boolean;
            healthyBuySellRatio: boolean;
            notTooNew: boolean;
            multiplePairs: boolean;
        };
    };
    createdAt: number | null;
}

const SAFETY_COLORS = {
    high: '#00f5d4',
    medium: '#fbbf24',
    low: '#f72585',
};

export default function TokenPage({ params }: { params: Promise<{ address: string }> }) {
    const resolvedParams = use(params);
    const address = resolvedParams.address;

    const [data, setData] = useState<TokenData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    useEffect(() => {
        fetchTokenData();
    }, [address]);

    const fetchTokenData = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const res = await fetch(`/api/token/${address}`);
            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'Failed to fetch token data');
            }
            const tokenData = await res.json();
            setData(tokenData);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error');
        } finally {
            setIsLoading(false);
        }
    };

    const runAiAnalysis = async () => {
        if (!data) return;
        setIsAnalyzing(true);
        try {
            const res = await fetch('/api/ai/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'token',
                    data: {
                        name: data.token.name,
                        symbol: data.token.symbol,
                        address: data.token.address,
                        price: data.price.usd,
                        priceChange24h: data.price.change.h24,
                        volume24h: data.market.volume24h,
                        liquidity: data.market.liquidity,
                        marketCap: data.market.marketCap,
                        txns24h: {
                            buys: data.trading.buys24h,
                            sells: data.trading.sells24h,
                        },
                        createdAt: data.createdAt
                            ? new Date(data.createdAt).toLocaleDateString()
                            : 'Unknown',
                    },
                }),
            });
            const result = await res.json();
            setAiAnalysis(result.analysis);
        } catch (err) {
            setAiAnalysis('Failed to generate AI analysis. Please try again.');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const getSafetyColor = (score: number) => {
        if (score >= 80) return SAFETY_COLORS.high;
        if (score >= 40) return SAFETY_COLORS.medium;
        return SAFETY_COLORS.low;
    };

    const getSafetyLabel = (score: number) => {
        if (score >= 80) return 'Low Risk';
        if (score >= 40) return 'Medium Risk';
        return 'High Risk';
    };

    if (isLoading) {
        return (
            <div className="container py-8">
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="w-8 h-8 animate-spin text-[var(--accent-primary)]" />
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container py-8">
                <div className="glass-card p-8 text-center">
                    <AlertTriangle className="w-12 h-12 mx-auto text-[var(--danger)] mb-4" />
                    <h2 className="text-xl font-semibold mb-2">Token Not Found</h2>
                    <p className="text-[var(--text-muted)]">{error}</p>
                </div>
            </div>
        );
    }

    const buyRatio = parseFloat(data?.trading.buyRatio || '50');
    const pieData = [
        { name: 'Buys', value: buyRatio },
        { name: 'Sells', value: 100 - buyRatio },
    ];

    return (
        <div className="container py-6">
            {/* Token Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6 mb-6"
            >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="p-3 rounded-xl bg-[var(--accent-secondary)]/20">
                            <Coins className="w-8 h-8 text-[var(--accent-secondary)]" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold mb-1">
                                {data?.token.name} <span className="text-[var(--text-muted)]">({data?.token.symbol})</span>
                            </h1>
                            <p className="font-mono text-sm text-[var(--text-muted)]">
                                {data?.token.address}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={runAiAnalysis}
                        disabled={isAnalyzing}
                        className="btn-primary flex items-center gap-2"
                    >
                        {isAnalyzing ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Sparkles className="w-4 h-4" />
                        )}
                        AI Safety Analysis
                    </button>
                </div>
            </motion.div>

            {/* Price & Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass-card p-4 md:col-span-2"
                >
                    <p className="text-xs text-[var(--text-muted)] mb-1">Price</p>
                    <div className="flex items-end gap-4">
                        <p className="text-3xl font-bold">${data?.price.usd}</p>
                        <div className={`flex items-center gap-1 pb-1 ${(data?.price.change.h24 || 0) >= 0 ? 'text-[var(--success)]' : 'text-[var(--danger)]'}`}>
                            {(data?.price.change.h24 || 0) >= 0 ? (
                                <TrendingUp className="w-4 h-4" />
                            ) : (
                                <TrendingDown className="w-4 h-4" />
                            )}
                            <span className="font-medium">{data?.price.change.h24?.toFixed(2)}%</span>
                            <span className="text-xs text-[var(--text-muted)]">24h</span>
                        </div>
                    </div>
                    <div className="flex gap-4 mt-3 text-xs">
                        <span className={(data?.price.change.h1 ?? 0) >= 0 ? 'text-[var(--success)]' : 'text-[var(--danger)]'}>
                            1h: {(data?.price.change.h1 ?? 0) >= 0 ? '+' : ''}{data?.price.change.h1?.toFixed(2) ?? '0.00'}%
                        </span>
                        <span className={(data?.price.change.h6 ?? 0) >= 0 ? 'text-[var(--success)]' : 'text-[var(--danger)]'}>
                            6h: {(data?.price.change.h6 ?? 0) >= 0 ? '+' : ''}{data?.price.change.h6?.toFixed(2) ?? '0.00'}%
                        </span>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="glass-card p-4"
                >
                    <div className="flex items-center gap-2 mb-2">
                        <Droplets className="w-4 h-4 text-[var(--accent-primary)]" />
                        <p className="text-xs text-[var(--text-muted)]">Liquidity</p>
                    </div>
                    <p className="text-xl font-bold">
                        {formatNumber(data?.market.liquidity || 0, { compact: true, currency: true })}
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="glass-card p-4"
                >
                    <div className="flex items-center gap-2 mb-2">
                        <BarChart3 className="w-4 h-4 text-[var(--accent-secondary)]" />
                        <p className="text-xs text-[var(--text-muted)]">24h Volume</p>
                    </div>
                    <p className="text-xl font-bold">
                        {formatNumber(data?.market.volume24h || 0, { compact: true, currency: true })}
                    </p>
                </motion.div>
            </div>

            {/* Safety Score & Buy/Sell Ratio */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Safety Score */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className="glass-card p-6"
                >
                    <div className="flex items-center gap-2 mb-4">
                        {(data?.safety.score || 0) >= 60 ? (
                            <ShieldCheck className="w-5 h-5" style={{ color: getSafetyColor(data?.safety.score || 0) }} />
                        ) : (
                            <ShieldAlert className="w-5 h-5" style={{ color: getSafetyColor(data?.safety.score || 0) }} />
                        )}
                        <h3 className="font-semibold">Safety Score</h3>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="relative w-24 h-24">
                            <svg className="w-24 h-24 transform -rotate-90">
                                <circle
                                    cx="48"
                                    cy="48"
                                    r="40"
                                    stroke="var(--bg-tertiary)"
                                    strokeWidth="8"
                                    fill="none"
                                />
                                <circle
                                    cx="48"
                                    cy="48"
                                    r="40"
                                    stroke={getSafetyColor(data?.safety.score || 0)}
                                    strokeWidth="8"
                                    fill="none"
                                    strokeDasharray={`${(data?.safety.score || 0) * 2.51} 251`}
                                    strokeLinecap="round"
                                />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center flex-col">
                                <span className="text-2xl font-bold">{data?.safety.score}</span>
                                <span className="text-xs text-[var(--text-muted)]">/100</span>
                            </div>
                        </div>

                        <div className="flex-1 space-y-2">
                            {data?.safety.indicators && Object.entries(data.safety.indicators).map(([key, value]) => (
                                <div key={key} className="flex items-center gap-2 text-sm">
                                    <span className={`w-2 h-2 rounded-full ${value ? 'bg-[var(--success)]' : 'bg-[var(--danger)]'}`} />
                                    <span className="text-[var(--text-secondary)]">
                                        {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>

                {/* Buy/Sell Ratio */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="glass-card p-6"
                >
                    <div className="flex items-center gap-2 mb-4">
                        <Users className="w-5 h-5 text-[var(--accent-primary)]" />
                        <h3 className="font-semibold">24h Trading Activity</h3>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="w-24 h-24">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={25}
                                        outerRadius={40}
                                        paddingAngle={2}
                                        dataKey="value"
                                    >
                                        <Cell fill="var(--success)" />
                                        <Cell fill="var(--danger)" />
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="flex-1 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2 text-sm">
                                    <span className="w-3 h-3 rounded bg-[var(--success)]" />
                                    Buys
                                </span>
                                <span className="font-medium text-[var(--success)]">{data?.trading.buys24h}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2 text-sm">
                                    <span className="w-3 h-3 rounded bg-[var(--danger)]" />
                                    Sells
                                </span>
                                <span className="font-medium text-[var(--danger)]">{data?.trading.sells24h}</span>
                            </div>
                            <div className="pt-2 border-t border-[var(--glass-border)]">
                                <span className="text-sm text-[var(--text-muted)]">Buy Ratio: </span>
                                <span className="font-medium">{data?.trading.buyRatio}%</span>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* AI Analysis */}
            {aiAnalysis && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card p-6 mb-6"
                >
                    <div className="flex items-center gap-2 mb-4">
                        <Sparkles className="w-5 h-5 text-[var(--accent-secondary)]" />
                        <h2 className="font-semibold">AI Safety Analysis</h2>
                    </div>
                    <div className="prose prose-invert prose-sm max-w-none">
                        <div className="whitespace-pre-wrap text-[var(--text-secondary)]">
                            {aiAnalysis}
                        </div>
                    </div>
                </motion.div>
            )}

            {/* DEX Pairs */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="glass-card overflow-hidden"
            >
                <div className="p-4 border-b border-[var(--glass-border)]">
                    <h2 className="font-semibold">Available on DEXes</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr>
                                <th>DEX</th>
                                <th>Chain</th>
                                <th>Liquidity</th>
                                <th>24h Volume</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {data?.pairs.map((pair) => (
                                <tr key={pair.pairAddress}>
                                    <td className="font-medium capitalize">{pair.dex}</td>
                                    <td className="capitalize">{pair.chain}</td>
                                    <td>{formatNumber(pair.liquidity, { compact: true, currency: true })}</td>
                                    <td>{formatNumber(pair.volume24h, { compact: true, currency: true })}</td>
                                    <td>
                                        <a
                                            href={pair.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-[var(--accent-primary)] hover:underline flex items-center gap-1"
                                        >
                                            Trade <ExternalLink className="w-3 h-3" />
                                        </a>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
}

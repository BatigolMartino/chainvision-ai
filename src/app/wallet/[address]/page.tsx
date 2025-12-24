'use client';

import { useEffect, useState, use } from 'react';
import { motion } from 'framer-motion';
import {
    Wallet,
    ArrowUpRight,
    ArrowDownLeft,
    ExternalLink,
    Copy,
    Check,
    Loader2,
    Sparkles,
    AlertTriangle
} from 'lucide-react';
import { formatAddress, formatNumber, formatTimestamp, timeAgo } from '@/lib/format';
import { CHAINS, ChainId } from '@/lib/chains';

interface WalletData {
    address: string;
    chain: ChainId;
    balance: string;
    transactions: Array<{
        hash: string;
        from: string;
        to: string;
        value: string;
        timeStamp: string;
        isError: string;
        functionName: string;
    }>;
    tokenTransfers: Array<{
        hash: string;
        from: string;
        to: string;
        value: string;
        tokenName: string;
        tokenSymbol: string;
        contractAddress: string;
        timeStamp: string;
    }>;
    summary: {
        total: number;
        incoming: number;
        outgoing: number;
        failed: number;
        uniqueTokens: number;
        firstTx: string | null;
        lastTx: string | null;
    };
    isDemo?: boolean;
    demoMessage?: string;
}

export default function WalletPage({ params }: { params: Promise<{ address: string }> }) {
    const resolvedParams = use(params);
    const address = resolvedParams.address;

    const [data, setData] = useState<WalletData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        fetchWalletData();
    }, [address]);

    const fetchWalletData = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const res = await fetch(`/api/wallet/${address}`);
            if (!res.ok) throw new Error('Failed to fetch wallet data');
            const walletData = await res.json();
            setData(walletData);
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
                    type: 'wallet',
                    data: {
                        address: data.address,
                        balance: data.balance,
                        chain: data.chain,
                        transactionCount: data.summary.total,
                        tokenTransfers: data.tokenTransfers.length,
                        recentTxs: data.transactions.slice(0, 5).map(tx => ({
                            from: tx.from,
                            to: tx.to,
                            value: (parseInt(tx.value) / 1e18).toFixed(4),
                            timestamp: timeAgo(parseInt(tx.timeStamp)),
                        })),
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

    const copyAddress = () => {
        navigator.clipboard.writeText(address);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const chain = data?.chain || 'ethereum';
    const chainConfig = CHAINS[chain];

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
                    <h2 className="text-xl font-semibold mb-2">Error Loading Wallet</h2>
                    <p className="text-[var(--text-muted)]">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container py-6">
            {/* Wallet Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6 mb-6"
            >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="p-3 rounded-xl bg-[var(--accent-primary)]/20">
                            <Wallet className="w-8 h-8 text-[var(--accent-primary)]" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <h1 className="text-xl md:text-2xl font-bold font-mono">
                                    {formatAddress(address, 8)}
                                </h1>
                                <button
                                    onClick={copyAddress}
                                    className="p-1 rounded hover:bg-[var(--bg-tertiary)] transition-colors"
                                >
                                    {copied ? (
                                        <Check className="w-4 h-4 text-[var(--success)]" />
                                    ) : (
                                        <Copy className="w-4 h-4 text-[var(--text-muted)]" />
                                    )}
                                </button>
                            </div>
                            <div className="flex items-center gap-2">
                                <span
                                    className="text-xs px-2 py-1 rounded-full"
                                    style={{
                                        backgroundColor: `${chainConfig.color}20`,
                                        color: chainConfig.color
                                    }}
                                >
                                    {chainConfig.icon} {chainConfig.name}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <a
                            href={`${chainConfig.explorerUrl}/address/${address}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-secondary flex items-center gap-2 text-sm"
                        >
                            <ExternalLink className="w-4 h-4" />
                            Explorer
                        </a>
                        <button
                            onClick={runAiAnalysis}
                            disabled={isAnalyzing}
                            className="btn-primary flex items-center gap-2 text-sm"
                        >
                            {isAnalyzing ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Sparkles className="w-4 h-4" />
                            )}
                            AI Analysis
                        </button>
                    </div>
                </div>
            </motion.div>

            {/* Demo Mode Banner */}
            {data?.isDemo && data?.demoMessage && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 rounded-xl bg-[var(--accent-secondary)]/10 border border-[var(--accent-secondary)]/30"
                >
                    <p className="text-sm text-[var(--accent-secondary)]">
                        {data.demoMessage}
                    </p>
                </motion.div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass-card p-4"
                >
                    <p className="text-xs text-[var(--text-muted)] mb-1">Balance</p>
                    <p className="text-xl font-bold">{data?.balance} {chainConfig.symbol}</p>
                </motion.div>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="glass-card p-4"
                >
                    <p className="text-xs text-[var(--text-muted)] mb-1">Total Transactions</p>
                    <p className="text-xl font-bold">{formatNumber(data?.summary.total || 0)}</p>
                </motion.div>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="glass-card p-4"
                >
                    <p className="text-xs text-[var(--text-muted)] mb-1">Unique Tokens</p>
                    <p className="text-xl font-bold">{data?.summary.uniqueTokens || 0}</p>
                </motion.div>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className="glass-card p-4"
                >
                    <p className="text-xs text-[var(--text-muted)] mb-1">Last Active</p>
                    <p className="text-xl font-bold">
                        {data?.summary.lastTx ? timeAgo(parseInt(data.summary.lastTx)) : 'N/A'}
                    </p>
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
                        <h2 className="font-semibold">AI Analysis</h2>
                    </div>
                    <div className="prose prose-invert prose-sm max-w-none">
                        <div className="whitespace-pre-wrap text-[var(--text-secondary)]">
                            {aiAnalysis}
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Transactions */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="glass-card overflow-hidden"
            >
                <div className="p-4 border-b border-[var(--glass-border)]">
                    <h2 className="font-semibold">Recent Transactions</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr>
                                <th>Type</th>
                                <th>Hash</th>
                                <th>From/To</th>
                                <th>Value</th>
                                <th>Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data?.transactions.slice(0, 15).map((tx) => {
                                const isOutgoing = tx.from.toLowerCase() === address.toLowerCase();
                                const value = (parseInt(tx.value) / 1e18).toFixed(4);
                                return (
                                    <tr key={tx.hash} className={tx.isError === '1' ? 'opacity-50' : ''}>
                                        <td>
                                            <span className={`flex items-center gap-1 ${isOutgoing ? 'text-[var(--danger)]' : 'text-[var(--success)]'}`}>
                                                {isOutgoing ? (
                                                    <ArrowUpRight className="w-4 h-4" />
                                                ) : (
                                                    <ArrowDownLeft className="w-4 h-4" />
                                                )}
                                                {isOutgoing ? 'OUT' : 'IN'}
                                            </span>
                                        </td>
                                        <td>
                                            <a
                                                href={`${chainConfig.explorerUrl}/tx/${tx.hash}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="font-mono text-[var(--accent-primary)] hover:underline"
                                            >
                                                {formatAddress(tx.hash, 6)}
                                            </a>
                                        </td>
                                        <td className="font-mono text-sm">
                                            {formatAddress(isOutgoing ? tx.to : tx.from, 6)}
                                        </td>
                                        <td className="font-medium">
                                            {value} {chainConfig.symbol}
                                        </td>
                                        <td className="text-[var(--text-muted)]">
                                            {timeAgo(parseInt(tx.timeStamp))}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
}

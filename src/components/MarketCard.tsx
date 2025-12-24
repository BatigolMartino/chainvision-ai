'use client';

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Loader2 } from 'lucide-react';
import { formatNumber, formatPercentage } from '@/lib/format';

interface MarketCardProps {
    name: string;
    symbol: string;
    price: number;
    change24h: number;
    icon?: string;
    image?: string;
    sparkline?: number[];
    rank?: number;
    isLoading?: boolean;
}

export default function MarketCard({
    name,
    symbol,
    price,
    change24h,
    icon,
    image,
    sparkline,
    rank,
    isLoading,
}: MarketCardProps) {
    const isPositive = change24h >= 0;

    if (isLoading) {
        return (
            <div className="glass-card p-4 hover-glow">
                <div className="flex items-center justify-center h-20">
                    <Loader2 className="w-6 h-6 animate-spin text-[var(--text-muted)]" />
                </div>
            </div>
        );
    }

    // Simple sparkline renderer
    const renderSparkline = () => {
        if (!sparkline || sparkline.length === 0) return null;

        const min = Math.min(...sparkline);
        const max = Math.max(...sparkline);
        const range = max - min || 1;
        const width = 80;
        const height = 30;

        const points = sparkline.map((value, index) => {
            const x = (index / (sparkline.length - 1)) * width;
            const y = height - ((value - min) / range) * height;
            return `${x},${y}`;
        }).join(' ');

        return (
            <svg width={width} height={height} className="opacity-50">
                <polyline
                    fill="none"
                    stroke={isPositive ? 'var(--success)' : 'var(--danger)'}
                    strokeWidth="1.5"
                    points={points}
                />
            </svg>
        );
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-4 hover-glow cursor-pointer"
        >
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                    {image ? (
                        <img src={image} alt={name} className="w-10 h-10 rounded-full" />
                    ) : icon ? (
                        <span className="text-2xl">{icon}</span>
                    ) : (
                        <div className="w-10 h-10 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center">
                            <span className="text-sm font-bold">{symbol.slice(0, 2)}</span>
                        </div>
                    )}
                    <div>
                        <h3 className="font-semibold text-sm">{name}</h3>
                        <p className="text-xs text-[var(--text-muted)] uppercase">{symbol}</p>
                    </div>
                </div>
                {rank && (
                    <span className="text-xs text-[var(--text-muted)] bg-[var(--bg-tertiary)] px-2 py-1 rounded">
                        #{rank}
                    </span>
                )}
            </div>

            <div className="flex items-end justify-between">
                <div>
                    <p className="text-lg font-bold">{formatNumber(price, { currency: true, decimals: price < 1 ? 6 : 2 })}</p>
                    <div className={`flex items-center gap-1 text-sm ${isPositive ? 'text-[var(--success)]' : 'text-[var(--danger)]'}`}>
                        {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        <span>{formatPercentage(change24h)}</span>
                    </div>
                </div>
                {renderSparkline()}
            </div>
        </motion.div>
    );
}

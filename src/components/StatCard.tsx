'use client';

import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { formatNumber } from '@/lib/format';

interface StatCardProps {
    title: string;
    value: string | number;
    change?: number;
    icon: LucideIcon;
    iconColor?: string;
    prefix?: string;
    suffix?: string;
    compact?: boolean;
}

export default function StatCard({
    title,
    value,
    change,
    icon: Icon,
    iconColor = 'var(--accent-primary)',
    prefix,
    suffix,
    compact = false,
}: StatCardProps) {
    const isPositive = change !== undefined && change >= 0;
    const displayValue = typeof value === 'number'
        ? formatNumber(value, { compact: true, decimals: 2 })
        : value;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-4 hover-glow"
        >
            <div className="flex items-start justify-between mb-2">
                <div
                    className="p-2 rounded-lg"
                    style={{ backgroundColor: `${iconColor}15` }}
                >
                    <Icon className="w-5 h-5" style={{ color: iconColor }} />
                </div>
                {change !== undefined && (
                    <span
                        className={`text-xs px-2 py-1 rounded-full ${isPositive ? 'badge-success' : 'badge-danger'
                            }`}
                    >
                        {isPositive ? '+' : ''}{change.toFixed(2)}%
                    </span>
                )}
            </div>
            <p className="text-xs text-[var(--text-muted)] mb-1">{title}</p>
            <p className="text-xl font-bold">
                {prefix}
                {displayValue}
                {suffix}
            </p>
        </motion.div>
    );
}

// Utility functions for formatting
export function formatAddress(address: string, chars: number = 6): string {
    if (!address) return '';
    if (address.length <= chars * 2) return address;
    return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

export function formatNumber(num: number, options?: {
    compact?: boolean;
    decimals?: number;
    currency?: boolean;
}): string {
    const { compact = false, decimals = 2, currency = false } = options || {};

    if (num === 0) return currency ? '$0.00' : '0';

    if (compact) {
        const absNum = Math.abs(num);
        if (absNum >= 1e12) return `${currency ? '$' : ''}${(num / 1e12).toFixed(decimals)}T`;
        if (absNum >= 1e9) return `${currency ? '$' : ''}${(num / 1e9).toFixed(decimals)}B`;
        if (absNum >= 1e6) return `${currency ? '$' : ''}${(num / 1e6).toFixed(decimals)}M`;
        if (absNum >= 1e3) return `${currency ? '$' : ''}${(num / 1e3).toFixed(decimals)}K`;
    }

    const formatted = new Intl.NumberFormat('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(num);

    return currency ? `$${formatted}` : formatted;
}

export function formatPercentage(num: number, decimals: number = 2): string {
    const sign = num >= 0 ? '+' : '';
    return `${sign}${num.toFixed(decimals)}%`;
}

export function formatTimestamp(timestamp: number | string): string {
    const date = new Date(typeof timestamp === 'string' ? parseInt(timestamp) * 1000 : timestamp * 1000);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function timeAgo(timestamp: number): string {
    const now = Date.now();
    const diff = now - timestamp * 1000;

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return `${seconds}s ago`;
}

export function classNames(...classes: (string | boolean | undefined | null)[]): string {
    return classes.filter(Boolean).join(' ');
}

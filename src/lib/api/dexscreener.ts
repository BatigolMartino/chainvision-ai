// DexScreener API Client (Free, no API key needed)
const DEXSCREENER_BASE = 'https://api.dexscreener.com/latest';

export interface DexPair {
    chainId: string;
    dexId: string;
    url: string;
    pairAddress: string;
    baseToken: {
        address: string;
        name: string;
        symbol: string;
    };
    quoteToken: {
        address: string;
        name: string;
        symbol: string;
    };
    priceNative: string;
    priceUsd: string;
    txns: {
        m5: { buys: number; sells: number };
        h1: { buys: number; sells: number };
        h6: { buys: number; sells: number };
        h24: { buys: number; sells: number };
    };
    volume: {
        m5: number;
        h1: number;
        h6: number;
        h24: number;
    };
    priceChange: {
        m5: number;
        h1: number;
        h6: number;
        h24: number;
    };
    liquidity: {
        usd: number;
        base: number;
        quote: number;
    };
    fdv: number;
    marketCap: number;
    pairCreatedAt: number;
    info?: {
        imageUrl?: string;
        websites?: { label: string; url: string }[];
        socials?: { type: string; url: string }[];
    };
}

export interface TokenSearchResult {
    pairs: DexPair[];
}

export async function searchTokenByAddress(address: string): Promise<DexPair[]> {
    const res = await fetch(`${DEXSCREENER_BASE}/dex/tokens/${address}`, {
        next: { revalidate: 30 },
    });
    if (!res.ok) throw new Error('Failed to search token');
    const data: TokenSearchResult = await res.json();
    return data.pairs || [];
}

export async function getPairsByChain(chainId: string, pairAddresses: string[]): Promise<DexPair[]> {
    const res = await fetch(
        `${DEXSCREENER_BASE}/dex/pairs/${chainId}/${pairAddresses.join(',')}`,
        { next: { revalidate: 30 } }
    );
    if (!res.ok) throw new Error('Failed to fetch pairs');
    const data = await res.json();
    return data.pairs || [];
}

export async function searchTokenByQuery(query: string): Promise<DexPair[]> {
    const res = await fetch(`${DEXSCREENER_BASE}/dex/search?q=${encodeURIComponent(query)}`, {
        next: { revalidate: 60 },
    });
    if (!res.ok) throw new Error('Failed to search');
    const data = await res.json();
    return data.pairs || [];
}

// Helper to get the best pair (highest liquidity)
export function getBestPair(pairs: DexPair[]): DexPair | null {
    if (!pairs.length) return null;
    return pairs.reduce((best, current) =>
        (current.liquidity?.usd || 0) > (best.liquidity?.usd || 0) ? current : best
    );
}

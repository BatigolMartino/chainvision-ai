// DefiLlama API Client (Free, no API key needed)
const DEFILLAMA_BASE = 'https://api.llama.fi';

export interface Protocol {
    id: string;
    name: string;
    symbol: string;
    url: string;
    logo: string;
    tvl: number;
    chainTvls: Record<string, number>;
    change_1h: number;
    change_1d: number;
    change_7d: number;
    category: string;
    chains: string[];
}

export interface ChainTvl {
    gecko_id: string;
    tvl: number;
    tokenSymbol: string;
    cmcId: string;
    name: string;
    chainId: number;
}

export async function getProtocols(): Promise<Protocol[]> {
    const res = await fetch(`${DEFILLAMA_BASE}/protocols`, {
        next: { revalidate: 300 },
    });
    if (!res.ok) throw new Error('Failed to fetch protocols');
    return res.json();
}

export async function getTopProtocols(limit: number = 10): Promise<Protocol[]> {
    const protocols = await getProtocols();
    return protocols
        .sort((a, b) => b.tvl - a.tvl)
        .slice(0, limit);
}

export async function getChainsTvl(): Promise<ChainTvl[]> {
    const res = await fetch(`${DEFILLAMA_BASE}/v2/chains`, {
        next: { revalidate: 300 },
    });
    if (!res.ok) throw new Error('Failed to fetch chains TVL');
    return res.json();
}

export async function getTotalTvl(): Promise<number> {
    const chains = await getChainsTvl();
    return chains.reduce((sum, chain) => sum + chain.tvl, 0);
}

export async function getProtocolTvl(slug: string) {
    const res = await fetch(`${DEFILLAMA_BASE}/protocol/${slug}`, {
        next: { revalidate: 300 },
    });
    if (!res.ok) throw new Error('Failed to fetch protocol TVL');
    return res.json();
}

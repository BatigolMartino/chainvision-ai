// CoinGecko API Client (Free, no API key needed)
const COINGECKO_BASE = 'https://api.coingecko.com/api/v3';

export interface CoinMarketData {
    id: string;
    symbol: string;
    name: string;
    image: string;
    current_price: number;
    market_cap: number;
    market_cap_rank: number;
    price_change_percentage_24h: number;
    price_change_percentage_7d_in_currency?: number;
    total_volume: number;
    sparkline_in_7d?: { price: number[] };
}

export interface TrendingCoin {
    item: {
        id: string;
        coin_id: number;
        name: string;
        symbol: string;
        market_cap_rank: number;
        thumb: string;
        small: string;
        large: string;
        slug: string;
        price_btc: number;
        score: number;
        data: {
            price: number;
            price_change_percentage_24h: Record<string, number>;
            market_cap: string;
            total_volume: string;
        };
    };
}

export interface GlobalData {
    data: {
        active_cryptocurrencies: number;
        total_market_cap: Record<string, number>;
        total_volume: Record<string, number>;
        market_cap_percentage: Record<string, number>;
        market_cap_change_percentage_24h_usd: number;
    };
}

export async function getTopCoins(limit: number = 10): Promise<CoinMarketData[]> {
    const res = await fetch(
        `${COINGECKO_BASE}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${limit}&page=1&sparkline=true&price_change_percentage=7d`,
        { next: { revalidate: 60 } }
    );
    if (!res.ok) throw new Error('Failed to fetch top coins');
    return res.json();
}

export async function getTrendingCoins(): Promise<TrendingCoin[]> {
    const res = await fetch(`${COINGECKO_BASE}/search/trending`, { next: { revalidate: 300 } });
    if (!res.ok) throw new Error('Failed to fetch trending coins');
    const data = await res.json();
    return data.coins || [];
}

export async function getGlobalData(): Promise<GlobalData> {
    const res = await fetch(`${COINGECKO_BASE}/global`, { next: { revalidate: 300 } });
    if (!res.ok) throw new Error('Failed to fetch global data');
    return res.json();
}

export async function getCoinData(coinId: string) {
    const res = await fetch(
        `${COINGECKO_BASE}/coins/${coinId}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=true`,
        { next: { revalidate: 60 } }
    );
    if (!res.ok) throw new Error('Failed to fetch coin data');
    return res.json();
}

export async function searchCoins(query: string) {
    const res = await fetch(`${COINGECKO_BASE}/search?query=${encodeURIComponent(query)}`);
    if (!res.ok) throw new Error('Failed to search coins');
    return res.json();
}

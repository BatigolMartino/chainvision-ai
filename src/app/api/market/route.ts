// API route for market data
import { NextResponse } from 'next/server';
import { getTopCoins, getTrendingCoins, getGlobalData } from '@/lib/api/coingecko';
import { getTotalTvl, getTopProtocols } from '@/lib/api/defillama';

export const revalidate = 60; // Revalidate every 60 seconds

export async function GET() {
    try {
        // Fetch all data in parallel
        const [topCoins, trending, globalData, totalTvl, topProtocols] = await Promise.all([
            getTopCoins(10).catch(() => []),
            getTrendingCoins().catch(() => []),
            getGlobalData().catch(() => null),
            getTotalTvl().catch(() => 0),
            getTopProtocols(5).catch(() => []),
        ]);

        // Transform trending data
        const trendingTokens = trending.slice(0, 7).map((coin) => ({
            id: coin.item.id,
            name: coin.item.name,
            symbol: coin.item.symbol,
            image: coin.item.small,
            rank: coin.item.market_cap_rank,
            priceChange24h: coin.item.data?.price_change_percentage_24h?.usd || 0,
        }));

        // Calculate global stats
        const globalStats = globalData?.data ? {
            totalMarketCap: globalData.data.total_market_cap?.usd || 0,
            totalVolume: globalData.data.total_volume?.usd || 0,
            btcDominance: globalData.data.market_cap_percentage?.btc || 0,
            ethDominance: globalData.data.market_cap_percentage?.eth || 0,
            marketCapChange24h: globalData.data.market_cap_change_percentage_24h_usd || 0,
        } : null;

        return NextResponse.json({
            topCoins,
            trending: trendingTokens,
            globalStats,
            defi: {
                totalTvl,
                topProtocols: topProtocols.map(p => ({
                    name: p.name,
                    tvl: p.tvl,
                    change24h: p.change_1d,
                    logo: p.logo,
                })),
            },
        });
    } catch (error) {
        console.error('Market API Error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch market data' },
            { status: 500 }
        );
    }
}

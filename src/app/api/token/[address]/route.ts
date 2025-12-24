// API route for token analysis
import { NextRequest, NextResponse } from 'next/server';
import { searchTokenByAddress, getBestPair } from '@/lib/api/dexscreener';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ address: string }> }
) {
    try {
        const { address } = await params;

        // Fetch token data from DexScreener
        const pairs = await searchTokenByAddress(address);

        if (!pairs || pairs.length === 0) {
            return NextResponse.json(
                { error: 'Token not found on any DEX' },
                { status: 404 }
            );
        }

        // Get the best pair (highest liquidity)
        const bestPair = getBestPair(pairs);

        if (!bestPair) {
            return NextResponse.json(
                { error: 'No valid pair found' },
                { status: 404 }
            );
        }

        // Aggregate data from all pairs
        const totalLiquidity = pairs.reduce((sum, p) => sum + (p.liquidity?.usd || 0), 0);
        const total24hVolume = pairs.reduce((sum, p) => sum + (p.volume?.h24 || 0), 0);
        const totalBuys24h = pairs.reduce((sum, p) => sum + (p.txns?.h24?.buys || 0), 0);
        const totalSells24h = pairs.reduce((sum, p) => sum + (p.txns?.h24?.sells || 0), 0);

        // Calculate safety indicators
        const safetyIndicators = {
            hasLiquidity: totalLiquidity > 10000,
            hasVolume: total24hVolume > 1000,
            healthyBuySellRatio: totalBuys24h > 0 && totalSells24h > 0 &&
                (totalBuys24h / totalSells24h) > 0.3 && (totalBuys24h / totalSells24h) < 3,
            notTooNew: bestPair.pairCreatedAt ?
                (Date.now() - bestPair.pairCreatedAt) > 24 * 60 * 60 * 1000 : false,
            multiplePairs: pairs.length > 1,
        };

        const safetyScore = Object.values(safetyIndicators).filter(Boolean).length * 20;

        return NextResponse.json({
            token: {
                address: bestPair.baseToken.address,
                name: bestPair.baseToken.name,
                symbol: bestPair.baseToken.symbol,
            },
            price: {
                usd: bestPair.priceUsd,
                native: bestPair.priceNative,
                change: {
                    m5: bestPair.priceChange?.m5 || 0,
                    h1: bestPair.priceChange?.h1 || 0,
                    h6: bestPair.priceChange?.h6 || 0,
                    h24: bestPair.priceChange?.h24 || 0,
                },
            },
            market: {
                marketCap: bestPair.marketCap || bestPair.fdv || 0,
                fdv: bestPair.fdv || 0,
                liquidity: totalLiquidity,
                volume24h: total24hVolume,
            },
            trading: {
                buys24h: totalBuys24h,
                sells24h: totalSells24h,
                buyRatio: totalBuys24h + totalSells24h > 0
                    ? (totalBuys24h / (totalBuys24h + totalSells24h) * 100).toFixed(1)
                    : '50',
            },
            pairs: pairs.slice(0, 5).map(p => ({
                dex: p.dexId,
                chain: p.chainId,
                pairAddress: p.pairAddress,
                liquidity: p.liquidity?.usd || 0,
                volume24h: p.volume?.h24 || 0,
                url: p.url,
            })),
            info: bestPair.info || null,
            safety: {
                score: safetyScore,
                indicators: safetyIndicators,
            },
            createdAt: bestPair.pairCreatedAt || null,
        });
    } catch (error) {
        console.error('Token API Error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch token data' },
            { status: 500 }
        );
    }
}

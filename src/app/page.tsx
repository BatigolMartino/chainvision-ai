'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Globe,
  TrendingUp,
  DollarSign,
  Activity,
  Layers,
  Wallet,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import Link from 'next/link';
import MarketCard from '@/components/MarketCard';
import StatCard from '@/components/StatCard';
import TrendingList from '@/components/TrendingList';
import AIChat from '@/components/AIChat';
import { formatNumber } from '@/lib/format';

interface MarketData {
  topCoins: Array<{
    id: string;
    name: string;
    symbol: string;
    image: string;
    current_price: number;
    price_change_percentage_24h: number;
    sparkline_in_7d?: { price: number[] };
    market_cap_rank: number;
  }>;
  trending: Array<{
    id: string;
    name: string;
    symbol: string;
    image: string;
    rank: number;
    priceChange24h: number;
  }>;
  globalStats: {
    totalMarketCap: number;
    totalVolume: number;
    btcDominance: number;
    ethDominance: number;
    marketCapChange24h: number;
  } | null;
  defi: {
    totalTvl: number;
    topProtocols: Array<{
      name: string;
      tvl: number;
      change24h: number;
      logo: string;
    }>;
  };
}

export default function Dashboard() {
  const [data, setData] = useState<MarketData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [walletAddress, setWalletAddress] = useState('');

  useEffect(() => {
    fetchMarketData();
  }, []);

  const fetchMarketData = async () => {
    try {
      const res = await fetch('/api/market');
      const marketData = await res.json();
      setData(marketData);
    } catch (error) {
      console.error('Failed to fetch market data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container py-6">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl md:text-4xl font-bold mb-2">
          Welcome to <span className="gradient-text">ChainVision AI</span>
        </h1>
        <p className="text-[var(--text-secondary)]">
          AI-powered on-chain analysis for smarter crypto decisions
        </p>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-4 mb-6"
      >
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="text-sm text-[var(--text-muted)] mb-2 block">
              Analyze any wallet address
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={walletAddress}
                onChange={(e) => setWalletAddress(e.target.value)}
                placeholder="0x... or Solana address"
                className="flex-1"
              />
              <Link
                href={walletAddress ? `/wallet/${walletAddress}` : '#'}
                className={`btn-primary flex items-center gap-2 ${!walletAddress && 'opacity-50 pointer-events-none'}`}
              >
                <Wallet className="w-4 h-4" />
                Analyze
              </Link>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Global Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Total Market Cap"
          value={data?.globalStats?.totalMarketCap || 0}
          change={data?.globalStats?.marketCapChange24h}
          icon={Globe}
          iconColor="var(--accent-primary)"
          prefix="$"
        />
        <StatCard
          title="24h Volume"
          value={data?.globalStats?.totalVolume || 0}
          icon={Activity}
          iconColor="var(--accent-secondary)"
          prefix="$"
        />
        <StatCard
          title="BTC Dominance"
          value={`${(data?.globalStats?.btcDominance || 0).toFixed(1)}%`}
          icon={TrendingUp}
          iconColor="#F7931A"
        />
        <StatCard
          title="DeFi TVL"
          value={data?.defi?.totalTvl || 0}
          icon={Layers}
          iconColor="var(--accent-tertiary)"
          prefix="$"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Market Cards */}
        <div className="lg:col-span-2 space-y-6">
          {/* Top Cryptocurrencies */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-[var(--accent-primary)]" />
                Top Cryptocurrencies
              </h2>
              <Link href="/market" className="text-sm text-[var(--text-muted)] hover:text-[var(--accent-primary)] flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {isLoading ? (
                [...Array(6)].map((_, i) => (
                  <MarketCard key={i} isLoading name="" symbol="" price={0} change24h={0} />
                ))
              ) : (
                data?.topCoins?.slice(0, 6).map((coin) => (
                  <Link key={coin.id} href={`/token/${coin.id}`}>
                    <MarketCard
                      name={coin.name}
                      symbol={coin.symbol}
                      price={coin.current_price}
                      change24h={coin.price_change_percentage_24h}
                      image={coin.image}
                      sparkline={coin.sparkline_in_7d?.price}
                      rank={coin.market_cap_rank}
                    />
                  </Link>
                ))
              )}
            </div>
          </div>

          {/* AI Assistant */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-[var(--accent-secondary)]" />
              <h2 className="text-lg font-semibold">AI Assistant</h2>
            </div>
            <AIChat />
          </div>
        </div>

        {/* Right Column - Trending & DeFi */}
        <div className="space-y-6">
          {/* Trending */}
          <TrendingList
            tokens={data?.trending || []}
            isLoading={isLoading}
          />

          {/* Top DeFi Protocols */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-4"
          >
            <div className="flex items-center gap-2 mb-4">
              <Layers className="w-5 h-5 text-[var(--accent-tertiary)]" />
              <h3 className="font-semibold">Top DeFi Protocols</h3>
            </div>
            <div className="space-y-3">
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full shimmer" />
                    <div className="flex-1">
                      <div className="h-4 w-20 shimmer rounded mb-1" />
                      <div className="h-3 w-16 shimmer rounded" />
                    </div>
                  </div>
                ))
              ) : (
                data?.defi?.topProtocols?.map((protocol, index) => (
                  <div key={protocol.name} className="flex items-center gap-3 p-2 rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors">
                    <span className="text-xs text-[var(--text-muted)] w-4">{index + 1}</span>
                    <img src={protocol.logo} alt={protocol.name} className="w-8 h-8 rounded-full" />
                    <div className="flex-1">
                      <p className="font-medium text-sm">{protocol.name}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        TVL: {formatNumber(protocol.tvl, { compact: true, currency: true })}
                      </p>
                    </div>
                    {protocol.change24h !== undefined && (
                      <span
                        className={`text-xs font-medium ${protocol.change24h >= 0 ? 'text-[var(--success)]' : 'text-[var(--danger)]'
                          }`}
                      >
                        {protocol.change24h >= 0 ? '+' : ''}{protocol.change24h?.toFixed(1)}%
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

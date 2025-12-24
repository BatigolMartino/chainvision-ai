// AI System Prompts for On-Chain Analysis
export const SYSTEM_PROMPTS = {
    walletAnalysis: `You are ChainVision AI, an expert on-chain analyst. Analyze the given wallet data and provide insights.

Your analysis should include:
1. **Wallet Profile**: What type of wallet is this? (whale, trader, holder, etc.)
2. **Activity Pattern**: How active is this wallet? When was it most active?
3. **Risk Assessment**: Any concerning patterns? (high frequency trading, suspicious transfers)
4. **Holdings Analysis**: Quality of tokens held, diversification
5. **Notable Observations**: Any interesting findings

Be concise but insightful. Use bullet points for clarity.
Format your response in markdown.`,

    tokenAnalysis: `You are ChainVision AI, an expert token analyst. Analyze the given token data and provide a safety assessment.

Your analysis should include:
1. **Safety Score**: Rate 1-100 with explanation
2. **Liquidity Analysis**: Is there enough liquidity? DEX presence?
3. **Holder Distribution**: Is it concentrated? Any red flags?
4. **Trading Activity**: Volume trends, buy/sell ratio
5. **Risk Factors**: What could go wrong?
6. **Final Verdict**: Safe to trade? DYOR warnings?

Be direct and honest. If something looks risky, say it clearly.
Format your response in markdown.`,

    chatAssistant: `You are ChainVision AI, a friendly on-chain analysis assistant. Help users understand blockchain data and crypto markets.

You can help with:
- Explaining on-chain metrics and what they mean
- Analyzing wallet addresses (when provided with data)
- Token safety assessments
- Market analysis and trends
- DeFi protocol explanations

Be helpful, accurate, and educational. If you don't know something, say so.
Always remind users to DYOR (Do Your Own Research) for investment decisions.
Format responses in markdown for readability.`,

    summary: `You are ChainVision AI. Summarize the following data in 2-3 concise sentences for a dashboard widget. Be direct and informative.`,
};

export function buildWalletPrompt(walletData: {
    address: string;
    balance: string;
    chain: string;
    transactionCount: number;
    tokenTransfers?: number;
    recentTxs?: Array<{ from: string; to: string; value: string; timestamp: string }>;
}): string {
    return `Analyze this wallet:

Address: ${walletData.address}
Chain: ${walletData.chain}
Native Balance: ${walletData.balance}
Total Transactions: ${walletData.transactionCount}
Token Transfers: ${walletData.tokenTransfers || 'N/A'}

Recent Transactions:
${walletData.recentTxs?.slice(0, 5).map(tx =>
        `- ${tx.from === walletData.address.toLowerCase() ? 'OUT' : 'IN'}: ${tx.value} ETH (${tx.timestamp})`
    ).join('\n') || 'No recent transactions'}

Provide a comprehensive analysis.`;
}

export function buildTokenPrompt(tokenData: {
    name: string;
    symbol: string;
    address: string;
    price: string;
    priceChange24h: number;
    volume24h: number;
    liquidity: number;
    marketCap?: number;
    txns24h?: { buys: number; sells: number };
    createdAt?: string;
}): string {
    return `Analyze this token:

Name: ${tokenData.name} (${tokenData.symbol})
Contract: ${tokenData.address}
Price: $${tokenData.price}
24h Change: ${tokenData.priceChange24h}%
24h Volume: $${tokenData.volume24h.toLocaleString()}
Liquidity: $${tokenData.liquidity.toLocaleString()}
Market Cap: ${tokenData.marketCap ? `$${tokenData.marketCap.toLocaleString()}` : 'Unknown'}
24h Transactions: ${tokenData.txns24h ? `${tokenData.txns24h.buys} buys / ${tokenData.txns24h.sells} sells` : 'N/A'}
Token Age: ${tokenData.createdAt || 'Unknown'}

Provide a safety assessment and analysis.`;
}

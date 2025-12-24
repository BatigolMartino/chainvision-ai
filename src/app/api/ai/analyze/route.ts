// AI Analysis API route with demo fallback
import { NextRequest, NextResponse } from 'next/server';
import { analyze } from '@/lib/ai/groq';
import { SYSTEM_PROMPTS, buildWalletPrompt, buildTokenPrompt } from '@/lib/ai/prompts';

// Demo analysis templates
function getDemoWalletAnalysis(data: { address: string; balance: string; chain: string; transactionCount: number }): string {
    const isVitalik = data.address.toLowerCase() === '0xd8da6bf26964af9d7eed9e03e53415d37aa96045';

    if (isVitalik) {
        return `## 🐋 Wallet Analysis: Vitalik Buterin

**Wallet Profile:** Ethereum Co-Founder / Whale Holder

### 📊 Summary
This is one of the most famous wallets in crypto - belonging to Vitalik Buterin, the co-creator of Ethereum.

### 🔍 Activity Pattern
- **Type:** Long-term HODLer with occasional donations
- **Risk Level:** Very Low (Known public figure)
- **Notable:** Frequently donates to charity and burns tokens

### 💡 Insights
- Major ETH holder with significant influence
- Receives many unsolicited token airdrops
- Known for burning meme coins sent to him

### ⚠️ Note
*This is demo analysis. For real-time AI analysis, add your free Groq API key.*`;
    }

    return `## 👛 Wallet Analysis

**Address:** \`${data.address.slice(0, 10)}...${data.address.slice(-8)}\`
**Chain:** ${data.chain}

### 📊 Overview
- **Balance:** ${data.balance} ${data.chain === 'ethereum' ? 'ETH' : 'BNB'}
- **Transaction Count:** ${data.transactionCount}

### 🔍 Analysis
Based on the available data, this wallet shows:
- ${data.transactionCount > 100 ? 'High activity trader' : data.transactionCount > 20 ? 'Moderate activity' : 'Low activity holder'}
- ${parseFloat(data.balance) > 10 ? 'Significant holdings' : parseFloat(data.balance) > 1 ? 'Moderate holdings' : 'Small holdings'}

### 💡 Recommendation
For deeper insights including trading patterns, profit/loss analysis, and risk scoring, configure the AI with a Groq API key.

*🎭 Demo Mode - Add Groq API key for full AI analysis*`;
}

function getDemoTokenAnalysis(data: { name: string; symbol: string; price: string; liquidity: number }): string {
    return `## 🪙 Token Safety Analysis: ${data.name} (${data.symbol})

### 📊 Quick Stats
- **Price:** $${data.price}
- **Liquidity:** $${data.liquidity.toLocaleString()}

### 🛡️ Safety Indicators
| Check | Status |
|-------|--------|
| Has Liquidity | ${data.liquidity > 10000 ? '✅ Yes' : '⚠️ Low'} |
| Trading Volume | ${data.liquidity > 50000 ? '✅ Active' : '⚠️ Check manually'} |
| Contract Verified | ℹ️ Check on Etherscan |

### 💡 Recommendations
1. Always verify the contract on Etherscan
2. Check holder distribution for concentration risk
3. Research the team and community
4. Start with small position sizes

### ⚠️ Disclaimer
This is not financial advice. Always DYOR (Do Your Own Research).

*🎭 Demo Mode - Add Groq API key for full AI-powered analysis*`;
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { type, data } = body;

        if (!type || !data) {
            return NextResponse.json(
                { error: 'Type and data are required' },
                { status: 400 }
            );
        }

        // Check if Groq API key is configured
        const hasApiKey = !!process.env.GROQ_API_KEY &&
            process.env.GROQ_API_KEY !== 'your_groq_api_key_here';

        if (!hasApiKey) {
            // Return demo analysis based on type
            let analysis: string;

            switch (type) {
                case 'wallet':
                    analysis = getDemoWalletAnalysis(data);
                    break;
                case 'token':
                    analysis = getDemoTokenAnalysis(data);
                    break;
                default:
                    analysis = '🎭 Demo analysis not available for this type.';
            }

            return NextResponse.json({ analysis, isDemo: true });
        }

        let systemPrompt: string;
        let userPrompt: string;

        switch (type) {
            case 'wallet':
                systemPrompt = SYSTEM_PROMPTS.walletAnalysis;
                userPrompt = buildWalletPrompt(data);
                break;
            case 'token':
                systemPrompt = SYSTEM_PROMPTS.tokenAnalysis;
                userPrompt = buildTokenPrompt(data);
                break;
            default:
                return NextResponse.json(
                    { error: 'Invalid analysis type' },
                    { status: 400 }
                );
        }

        const analysis = await analyze(systemPrompt, userPrompt, {
            temperature: 0.5,
            maxTokens: 1500,
        });

        return NextResponse.json({ analysis, isDemo: false });
    } catch (error) {
        console.error('AI Analysis Error:', error);
        return NextResponse.json({
            analysis: '⚠️ Unable to generate analysis. Please try again later.',
            error: error instanceof Error ? error.message : 'Unknown error',
            isDemo: true,
        });
    }
}

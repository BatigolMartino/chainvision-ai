// AI Chat API route with intelligent demo fallback
import { NextRequest, NextResponse } from 'next/server';
import { chat, ChatMessage } from '@/lib/ai/groq';
import { SYSTEM_PROMPTS } from '@/lib/ai/prompts';

// Demo responses for common questions when no API key
const DEMO_RESPONSES: Record<string, string> = {
    'default': `🎭 **Demo Mode Active**

I'm ChainVision AI, your on-chain analysis assistant! In demo mode, I can show you how I work:

**What I can help with:**
• 📊 On-chain analysis & metrics explanation
• 👛 Wallet behavior profiling
• 🪙 Token safety assessment
• 📈 DeFi & market trends

**Try asking:**
• "What is on-chain analysis?"
• "How do I analyze a wallet?"
• "What makes a token risky?"

*To unlock full AI capabilities, add a free Groq API key (14,400 requests/day free)*`,

    'on-chain': `## What is On-Chain Analysis?

On-chain analysis is the practice of examining blockchain data to gain insights about:

**📊 Key Metrics:**
- **Active Addresses** - How many wallets are transacting
- **Transaction Volume** - Total value being moved
- **Holder Distribution** - Who owns the tokens
- **Whale Movements** - Large holder activity

**🔍 Use Cases:**
1. **Token Research** - Is this coin safe to invest in?
2. **Wallet Profiling** - Is this wallet a whale, trader, or holder?
3. **Market Sentiment** - Are more people buying or selling?
4. **Smart Money Tracking** - Follow successful traders

*This is demo content from ChainVision AI*`,

    'wallet': `## How to Analyze a Wallet

When analyzing a wallet address, look for these key indicators:

**📈 Activity Patterns:**
- First transaction date (wallet age)
- Transaction frequency
- Average transaction size
- Active trading hours

**💰 Holdings Analysis:**
- Token diversity (how many different tokens)
- Concentration in specific assets
- Historical balance changes

**🚩 Red Flags to Watch:**
- Very new wallets with large funds
- Rapid buy/sell patterns
- Connections to known scam addresses

**🏆 Wallet Types:**
- 🐋 Whale (>$1M holdings)
- 📈 Active Trader (frequent swaps)
- 💎 Diamond Hands (long-term holder)
- 🤖 Bot (very frequent, small txns)

*Try our Wallet Analyzer to see this in action!*`,

    'token': `## Token Safety Analysis

When evaluating a token's safety, consider:

**✅ Good Signs:**
- High liquidity (>$100K on DEX)
- Verified contract on Etherscan
- Renounced ownership
- Multiple trading pairs
- Organic holder growth

**🚨 Red Flags:**
- New token (<24 hours old)
- Very low liquidity
- Concentrated holder distribution
- Hidden mint functions
- No social presence

**📊 Key Metrics:**
- **Liquidity Ratio** - Should be >5% of market cap
- **Buy/Sell Ratio** - Healthy is 40-60% buys
- **Holder Count** - More holders = less rug risk

*Use our Token Scanner to analyze any contract!*`,

    'risk': `## Understanding Crypto Risk

**🎯 Types of Risk:**

1. **Rug Pull** - Developers abandon project with investor funds
2. **Honeypot** - Token can be bought but not sold
3. **Pump & Dump** - Artificial price inflation then crash
4. **Smart Contract Bug** - Code vulnerabilities

**🛡️ How to Protect Yourself:**
- Always check liquidity depth
- Verify contract is audited
- Research the team
- Start with small positions
- Use our safety score tool

**📊 ChainVision Safety Score:**
- 80-100: Low Risk ✅
- 40-79: Medium Risk ⚠️
- 0-39: High Risk 🚨

*Never invest more than you can afford to lose. DYOR!*`,
};

function getDemoResponse(message: string): string {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('on-chain') || lowerMessage.includes('onchain') || lowerMessage.includes('analysis')) {
        return DEMO_RESPONSES['on-chain'];
    }
    if (lowerMessage.includes('wallet') || lowerMessage.includes('address') || lowerMessage.includes('analyze')) {
        return DEMO_RESPONSES['wallet'];
    }
    if (lowerMessage.includes('token') || lowerMessage.includes('coin') || lowerMessage.includes('safe')) {
        return DEMO_RESPONSES['token'];
    }
    if (lowerMessage.includes('risk') || lowerMessage.includes('rug') || lowerMessage.includes('scam')) {
        return DEMO_RESPONSES['risk'];
    }

    return DEMO_RESPONSES['default'];
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { message, history = [] } = body;

        if (!message) {
            return NextResponse.json(
                { error: 'Message is required' },
                { status: 400 }
            );
        }

        // Check if Groq API key is configured
        const hasApiKey = !!process.env.GROQ_API_KEY &&
            process.env.GROQ_API_KEY !== 'your_groq_api_key_here';

        if (!hasApiKey) {
            // Return intelligent demo response
            return NextResponse.json({
                response: getDemoResponse(message),
                isDemo: true,
            });
        }

        // Build messages array with system prompt and history
        const messages: ChatMessage[] = [
            { role: 'system', content: SYSTEM_PROMPTS.chatAssistant },
            ...history.map((msg: { role: string; content: string }) => ({
                role: msg.role as 'user' | 'assistant',
                content: msg.content,
            })),
            { role: 'user', content: message },
        ];

        const response = await chat(messages, {
            temperature: 0.7,
            maxTokens: 1024,
        });

        return NextResponse.json({ response, isDemo: false });
    } catch (error) {
        console.error('AI Chat Error:', error);
        return NextResponse.json({
            response: getDemoResponse(''),
            error: error instanceof Error ? error.message : 'Unknown error',
            isDemo: true,
        });
    }
}

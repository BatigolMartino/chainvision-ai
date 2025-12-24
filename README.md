# 🔗 ChainVision AI

> AI-powered on-chain analysis platform for crypto research

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-38bdf8?logo=tailwindcss)
![License](https://img.shields.io/badge/License-MIT-green)

## ✨ Features

- **📊 Real-time Market Data** - Live crypto prices from CoinGecko
- **👛 Wallet Analyzer** - Analyze any Ethereum/BSC wallet address
- **🪙 Token Scanner** - Safety scoring & liquidity analysis
- **🤖 AI Assistant** - Powered by Llama 3.3 via Groq
- **📈 DeFi Dashboard** - TVL & protocol tracking from DefiLlama

## 🖥️ Screenshots

| Dashboard | Token Analysis |
|-----------|----------------|
| Live market data & trending | Safety score & DEX info |

## 🚀 Quick Start

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/chainvision-ai.git
cd chainvision-ai

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 🔑 Optional API Keys

The app works without API keys using demo data. For full features:

| Service | Purpose | Get Key |
|---------|---------|---------|
| Groq | AI Chat | [console.groq.com](https://console.groq.com) (FREE) |
| Etherscan | Wallet Data | [etherscan.io/apis](https://etherscan.io/apis) (FREE) |

Create `.env.local`:
```env
GROQ_API_KEY=your_key_here
ETHERSCAN_API_KEY=your_key_here
```

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS + Framer Motion
- **Charts**: Recharts
- **AI**: Groq SDK (Llama 3.3 70B)
- **APIs**: CoinGecko, DefiLlama, DexScreener, Etherscan

## 📁 Project Structure

```
src/
├── app/
│   ├── api/          # API routes
│   │   ├── ai/       # AI chat & analysis
│   │   ├── market/   # Market data
│   │   ├── token/    # Token analysis
│   │   └── wallet/   # Wallet analysis
│   ├── chat/         # AI chat page
│   ├── token/        # Token scanner
│   └── wallet/       # Wallet analyzer
├── components/       # React components
└── lib/
    ├── api/          # External API clients
    └── ai/           # AI prompts & config
```

## 🌐 Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/chainvision-ai)

Or manually:
```bash
npm run build
npx vercel
```

## 📝 License

MIT © 2024

---

**Built for portfolio demonstration purposes**

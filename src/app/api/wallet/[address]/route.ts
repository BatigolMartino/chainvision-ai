// API route for wallet analysis with demo fallback
import { NextRequest, NextResponse } from 'next/server';
import { getBalance, getTransactions, getTokenTransfers } from '@/lib/api/etherscan';
import { detectChain, ChainId } from '@/lib/chains';

// Demo wallet data for famous addresses (when no API key)
const DEMO_WALLETS: Record<string, {
    balance: string;
    transactions: Array<{
        hash: string;
        from: string;
        to: string;
        value: string;
        timeStamp: string;
        isError: string;
        functionName: string;
    }>;
    tokenCount: number;
}> = {
    // Vitalik's wallet
    '0xd8da6bf26964af9d7eed9e03e53415d37aa96045': {
        balance: '1247.892345',
        transactions: [
            { hash: '0x1a2b3c...demo1', from: '0xd8da6bf26964af9d7eed9e03e53415d37aa96045', to: '0x7a250d5630b4cf539739df2c5dacb4c659f2488d', value: '1000000000000000000', timeStamp: String(Math.floor(Date.now() / 1000) - 3600), isError: '0', functionName: 'swap' },
            { hash: '0x2b3c4d...demo2', from: '0xabcd1234567890abcd1234567890abcd12345678', to: '0xd8da6bf26964af9d7eed9e03e53415d37aa96045', value: '5000000000000000000', timeStamp: String(Math.floor(Date.now() / 1000) - 7200), isError: '0', functionName: '' },
            { hash: '0x3c4d5e...demo3', from: '0xd8da6bf26964af9d7eed9e03e53415d37aa96045', to: '0x1234567890abcdef1234567890abcdef12345678', value: '2500000000000000000', timeStamp: String(Math.floor(Date.now() / 1000) - 14400), isError: '0', functionName: 'transfer' },
            { hash: '0x4d5e6f...demo4', from: '0xefgh5678901234efgh5678901234efgh56789012', to: '0xd8da6bf26964af9d7eed9e03e53415d37aa96045', value: '10000000000000000000', timeStamp: String(Math.floor(Date.now() / 1000) - 28800), isError: '0', functionName: '' },
            { hash: '0x5e6f7g...demo5', from: '0xd8da6bf26964af9d7eed9e03e53415d37aa96045', to: '0x9876543210fedcba9876543210fedcba98765432', value: '500000000000000000', timeStamp: String(Math.floor(Date.now() / 1000) - 43200), isError: '0', functionName: 'approve' },
        ],
        tokenCount: 147,
    },
};

function getDemoData(address: string, chain: ChainId) {
    const lowerAddress = address.toLowerCase();
    const demoWallet = DEMO_WALLETS[lowerAddress];

    if (demoWallet) {
        return {
            address,
            chain,
            balance: demoWallet.balance,
            balanceRaw: String(parseFloat(demoWallet.balance) * 1e18),
            transactions: demoWallet.transactions,
            tokenTransfers: [],
            summary: {
                total: demoWallet.transactions.length,
                incoming: demoWallet.transactions.filter(tx => tx.to.toLowerCase() === lowerAddress).length,
                outgoing: demoWallet.transactions.filter(tx => tx.from.toLowerCase() === lowerAddress).length,
                failed: 0,
                uniqueTokens: demoWallet.tokenCount,
                firstTx: demoWallet.transactions[demoWallet.transactions.length - 1]?.timeStamp,
                lastTx: demoWallet.transactions[0]?.timeStamp,
            },
            isDemo: true,
            demoMessage: '🎭 Demo Mode: Showing sample data for this famous wallet',
        };
    }

    // Generic demo for any wallet
    return {
        address,
        chain,
        balance: '0.000000',
        balanceRaw: '0',
        transactions: [],
        tokenTransfers: [],
        summary: {
            total: 0,
            incoming: 0,
            outgoing: 0,
            failed: 0,
            uniqueTokens: 0,
            firstTx: null,
            lastTx: null,
        },
        isDemo: true,
        demoMessage: '🎭 Demo Mode: Add Etherscan API key for real data. Get free key at etherscan.io/apis',
    };
}

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ address: string }> }
) {
    try {
        const { address } = await params;
        const searchParams = request.nextUrl.searchParams;
        const chainParam = searchParams.get('chain') as ChainId | null;
        const chain = chainParam || detectChain(address);

        // Check if Etherscan API key is configured
        const hasApiKey = !!process.env.ETHERSCAN_API_KEY &&
            process.env.ETHERSCAN_API_KEY !== 'your_etherscan_api_key_here';

        // Solana handling
        if (chain === 'solana') {
            return NextResponse.json({
                address,
                chain: 'solana',
                balance: '0',
                transactions: [],
                tokenTransfers: [],
                summary: { total: 0, incoming: 0, outgoing: 0, failed: 0, uniqueTokens: 0, firstTx: null, lastTx: null },
                isDemo: true,
                demoMessage: '🔜 Solana support coming soon!',
            });
        }

        // If no API key, return demo data
        if (!hasApiKey) {
            return NextResponse.json(getDemoData(address, chain));
        }

        // Fetch real EVM wallet data
        const [balance, transactions, tokenTransfers] = await Promise.all([
            getBalance(address, chain).catch(() => '0'),
            getTransactions(address, chain, 1, 20).catch(() => []),
            getTokenTransfers(address, chain, 1, 20).catch(() => []),
        ]);

        const balanceInEth = (parseInt(balance) / 1e18).toFixed(6);
        const txSummary = {
            total: transactions.length,
            incoming: transactions.filter(tx => tx.to?.toLowerCase() === address.toLowerCase()).length,
            outgoing: transactions.filter(tx => tx.from?.toLowerCase() === address.toLowerCase()).length,
            failed: transactions.filter(tx => tx.isError === '1').length,
        };
        const uniqueTokens = [...new Set(tokenTransfers.map(t => t.contractAddress))];

        return NextResponse.json({
            address,
            chain,
            balance: balanceInEth,
            balanceRaw: balance,
            transactions: transactions.slice(0, 20),
            tokenTransfers: tokenTransfers.slice(0, 20),
            summary: {
                ...txSummary,
                uniqueTokens: uniqueTokens.length,
                firstTx: transactions[transactions.length - 1]?.timeStamp || null,
                lastTx: transactions[0]?.timeStamp || null,
            },
            isDemo: false,
        });
    } catch (error) {
        console.error('Wallet API Error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch wallet data' },
            { status: 500 }
        );
    }
}

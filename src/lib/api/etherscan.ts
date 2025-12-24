// Etherscan/BscScan API Client
import { ChainId, CHAINS } from '../chains';

interface EtherscanResponse<T> {
    status: string;
    message: string;
    result: T;
}

export interface Transaction {
    blockNumber: string;
    timeStamp: string;
    hash: string;
    from: string;
    to: string;
    value: string;
    gas: string;
    gasPrice: string;
    gasUsed: string;
    isError: string;
    functionName: string;
}

export interface TokenBalance {
    TokenAddress: string;
    TokenName: string;
    TokenSymbol: string;
    TokenDecimal: string;
    TokenQuantity: string;
}

export interface TokenTransfer {
    blockNumber: string;
    timeStamp: string;
    hash: string;
    from: string;
    to: string;
    value: string;
    tokenName: string;
    tokenSymbol: string;
    tokenDecimal: string;
    contractAddress: string;
}

function getApiKey(chain: ChainId): string {
    if (chain === 'ethereum') {
        return process.env.ETHERSCAN_API_KEY || '';
    }
    if (chain === 'bsc') {
        return process.env.BSCSCAN_API_KEY || '';
    }
    return '';
}

export async function getBalance(address: string, chain: ChainId = 'ethereum'): Promise<string> {
    const config = CHAINS[chain];
    const apiKey = getApiKey(chain);

    const res = await fetch(
        `${config.explorerApiUrl}?module=account&action=balance&address=${address}&tag=latest&apikey=${apiKey}`,
        { next: { revalidate: 30 } }
    );

    if (!res.ok) throw new Error('Failed to fetch balance');
    const data: EtherscanResponse<string> = await res.json();

    if (data.status !== '1') throw new Error(data.message || 'API Error');
    return data.result;
}

export async function getTransactions(
    address: string,
    chain: ChainId = 'ethereum',
    page: number = 1,
    limit: number = 50
): Promise<Transaction[]> {
    const config = CHAINS[chain];
    const apiKey = getApiKey(chain);

    const res = await fetch(
        `${config.explorerApiUrl}?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&page=${page}&offset=${limit}&sort=desc&apikey=${apiKey}`,
        { next: { revalidate: 30 } }
    );

    if (!res.ok) throw new Error('Failed to fetch transactions');
    const data: EtherscanResponse<Transaction[]> = await res.json();

    if (data.status !== '1' && data.message !== 'No transactions found') {
        throw new Error(data.message || 'API Error');
    }
    return Array.isArray(data.result) ? data.result : [];
}

export async function getTokenTransfers(
    address: string,
    chain: ChainId = 'ethereum',
    page: number = 1,
    limit: number = 50
): Promise<TokenTransfer[]> {
    const config = CHAINS[chain];
    const apiKey = getApiKey(chain);

    const res = await fetch(
        `${config.explorerApiUrl}?module=account&action=tokentx&address=${address}&startblock=0&endblock=99999999&page=${page}&offset=${limit}&sort=desc&apikey=${apiKey}`,
        { next: { revalidate: 30 } }
    );

    if (!res.ok) throw new Error('Failed to fetch token transfers');
    const data: EtherscanResponse<TokenTransfer[]> = await res.json();

    if (data.status !== '1' && data.message !== 'No transactions found') {
        throw new Error(data.message || 'API Error');
    }
    return Array.isArray(data.result) ? data.result : [];
}

export async function getTokenHolders(
    contractAddress: string,
    chain: ChainId = 'ethereum'
): Promise<{ address: string; value: string }[]> {
    // Note: This endpoint may require Pro API on Etherscan
    // For demo, we return mock data or use alternative source
    return [];
}

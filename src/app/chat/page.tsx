'use client';

import { motion } from 'framer-motion';
import { MessageSquare, Sparkles } from 'lucide-react';
import AIChat from '@/components/AIChat';

export default function ChatPage() {
    return (
        <div className="container py-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-3xl mx-auto"
            >
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[var(--accent-secondary)] to-[var(--accent-primary)] flex items-center justify-center">
                        <Sparkles className="w-8 h-8 text-[var(--bg-primary)]" />
                    </div>
                    <h1 className="text-3xl font-bold mb-2">AI Chat Assistant</h1>
                    <p className="text-[var(--text-secondary)]">
                        Ask me anything about crypto, on-chain data, and market analysis
                    </p>
                </div>

                {/* Chat Interface */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <AIChat placeholder="Ask about wallets, tokens, DeFi, or market trends..." />
                </motion.div>

                {/* Tips */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mt-6 glass-card p-4"
                >
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-[var(--accent-primary)]" />
                        What you can ask
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-[var(--text-secondary)]">
                        <div className="flex items-start gap-2">
                            <span className="text-[var(--accent-primary)]">•</span>
                            <span>Explain on-chain metrics and what they mean</span>
                        </div>
                        <div className="flex items-start gap-2">
                            <span className="text-[var(--accent-primary)]">•</span>
                            <span>How to analyze a wallet for trading patterns</span>
                        </div>
                        <div className="flex items-start gap-2">
                            <span className="text-[var(--accent-primary)]">•</span>
                            <span>What makes a token safe or risky</span>
                        </div>
                        <div className="flex items-start gap-2">
                            <span className="text-[var(--accent-primary)]">•</span>
                            <span>DeFi protocol comparisons and TVL analysis</span>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </div>
    );
}

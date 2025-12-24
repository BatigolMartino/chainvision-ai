'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

interface AIChatProps {
    onSendMessage?: (message: string) => Promise<string>;
    placeholder?: string;
    initialMessages?: Message[];
}

export default function AIChat({
    onSendMessage,
    placeholder = "Ask me anything about on-chain data...",
    initialMessages = [],
}: AIChatProps) {
    const [messages, setMessages] = useState<Message[]>(initialMessages);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
        setIsLoading(true);

        try {
            if (onSendMessage) {
                const response = await onSendMessage(userMessage);
                setMessages(prev => [...prev, { role: 'assistant', content: response }]);
            } else {
                // Default: call our API
                const res = await fetch('/api/ai/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: userMessage, history: messages }),
                });
                const data = await res.json();
                setMessages(prev => [...prev, { role: 'assistant', content: data.response || 'Sorry, I could not process that request.' }]);
            }
        } catch (error) {
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: 'Sorry, there was an error processing your request. Please try again.'
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const suggestedQueries = [
        "What's the current market sentiment?",
        "Explain on-chain metrics",
        "How to analyze a wallet?",
    ];

    return (
        <div className="glass-card flex flex-col h-[500px]">
            {/* Header */}
            <div className="flex items-center gap-3 p-4 border-b border-[var(--glass-border)]">
                <div className="p-2 rounded-lg bg-[var(--accent-secondary)]/20">
                    <Sparkles className="w-5 h-5 text-[var(--accent-secondary)]" />
                </div>
                <div>
                    <h3 className="font-semibold text-sm">AI Assistant</h3>
                    <p className="text-xs text-[var(--text-muted)]">Powered by Llama 3.3</p>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                    <div className="text-center py-8">
                        <Bot className="w-12 h-12 mx-auto text-[var(--text-muted)] mb-3" />
                        <p className="text-[var(--text-secondary)] mb-4">How can I help you today?</p>
                        <div className="flex flex-wrap gap-2 justify-center">
                            {suggestedQueries.map((query) => (
                                <button
                                    key={query}
                                    onClick={() => setInput(query)}
                                    className="text-xs px-3 py-2 rounded-full bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--accent-secondary)]/20 transition-colors"
                                >
                                    {query}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <AnimatePresence mode="popLayout">
                    {messages.map((message, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}
                        >
                            {message.role === 'assistant' && (
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--accent-secondary)]/20 flex items-center justify-center">
                                    <Bot className="w-4 h-4 text-[var(--accent-secondary)]" />
                                </div>
                            )}
                            <div
                                className={`max-w-[80%] p-3 rounded-2xl text-sm ${message.role === 'user'
                                        ? 'bg-[var(--accent-primary)] text-[var(--bg-primary)] rounded-br-md'
                                        : 'bg-[var(--bg-tertiary)] rounded-bl-md'
                                    }`}
                            >
                                <div className="whitespace-pre-wrap">{message.content}</div>
                            </div>
                            {message.role === 'user' && (
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--accent-primary)]/20 flex items-center justify-center">
                                    <User className="w-4 h-4 text-[var(--accent-primary)]" />
                                </div>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>

                {isLoading && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex gap-3"
                    >
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--accent-secondary)]/20 flex items-center justify-center">
                            <Bot className="w-4 h-4 text-[var(--accent-secondary)]" />
                        </div>
                        <div className="bg-[var(--bg-tertiary)] p-3 rounded-2xl rounded-bl-md">
                            <Loader2 className="w-4 h-4 animate-spin text-[var(--text-muted)]" />
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} className="p-4 border-t border-[var(--glass-border)]">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={placeholder}
                        disabled={isLoading}
                        className="flex-1 text-sm"
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="btn-primary p-3 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </div>
            </form>
        </div>
    );
}

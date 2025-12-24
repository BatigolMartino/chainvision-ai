// Groq AI Client (Free tier - 14,400 requests/day)
import Groq from 'groq-sdk';

// Initialize Groq client
const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY || '',
});

// Llama 3.3 70B - Best free model available
const MODEL = 'llama-3.3-70b-versatile';

export interface ChatMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

export async function chat(
    messages: ChatMessage[],
    options?: {
        temperature?: number;
        maxTokens?: number;
    }
): Promise<string> {
    const { temperature = 0.7, maxTokens = 1024 } = options || {};

    try {
        const completion = await groq.chat.completions.create({
            model: MODEL,
            messages,
            temperature,
            max_tokens: maxTokens,
        });

        return completion.choices[0]?.message?.content || '';
    } catch (error) {
        console.error('Groq API Error:', error);
        throw new Error('Failed to get AI response');
    }
}

export async function streamChat(
    messages: ChatMessage[],
    options?: {
        temperature?: number;
        maxTokens?: number;
    }
) {
    const { temperature = 0.7, maxTokens = 1024 } = options || {};

    try {
        const stream = await groq.chat.completions.create({
            model: MODEL,
            messages,
            temperature,
            max_tokens: maxTokens,
            stream: true,
        });

        return stream;
    } catch (error) {
        console.error('Groq API Error:', error);
        throw new Error('Failed to get AI response');
    }
}

// Simple analyze function with system prompt
export async function analyze(
    systemPrompt: string,
    userPrompt: string,
    options?: { temperature?: number; maxTokens?: number }
): Promise<string> {
    return chat([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
    ], options);
}

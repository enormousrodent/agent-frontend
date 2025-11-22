import { useState, useCallback } from 'react';
import type { TravelState, TokenUsage } from '../types';

export type Message = {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
};

interface UseCustomChatReturn {
  messages: Message[];
  input: string;
  setInput: (value: string) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => Promise<void>;
  isLoading: boolean;
  thinkingState: string | null;
  currentState: TravelState;
  tokenUsage: TokenUsage;
  totalTokens: number;
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
}

export function useCustomChat(apiUrl: string): UseCustomChatReturn {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [thinkingState, setThinkingState] = useState<string | null>(null);
  const [currentState, setCurrentState] = useState<TravelState>({});
  const [tokenUsage, setTokenUsage] = useState<TokenUsage>({});
  const [totalTokens, setTotalTokens] = useState<number>(0);

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!input.trim() || isLoading) return;

      const userMessage = input.trim();
      setInput('');
      setIsLoading(true);
      setThinkingState(null);

      // Add user message
      const userMsg: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: userMessage,
      };
      setMessages((prev) => [...prev, userMsg]);

      try {
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ message: userMessage }),
        });

        if (!response.body) {
          throw new Error('No response body');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let assistantMessageId = (Date.now() + 1).toString();
        let assistantContent = '';

        // Create assistant message placeholder
        setMessages((prev) => [
          ...prev,
          {
            id: assistantMessageId,
            role: 'assistant',
            content: '',
          },
        ]);

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || ''; // Keep incomplete line

          for (const line of lines) {
            if (!line.trim()) continue;

            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));

                if (data.type === 'text') {
                  assistantContent += data.content;
                  setMessages((prev) =>
                    prev.map((msg) =>
                      msg.id === assistantMessageId
                        ? { ...msg, content: assistantContent }
                        : msg
                    )
                  );
                } else if (data.type === 'thinking') {
                  setThinkingState(data.action);
                } else if (data.type === 'state') {
                  setCurrentState(data.state);
                } else if (data.type === 'token-usage') {
                  setTokenUsage(data.usage);
                  if (data.usage.totalTokens) {
                    setTotalTokens((prev) => prev + (data.usage.totalTokens || 0));
                  }
                } else if (data.type === 'done') {
                  setThinkingState(null);
                }
              } catch (e) {
                console.error('Error parsing SSE data:', e);
              }
            }
          }
        }
      } catch (error) {
        console.error('Error sending message:', error);
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? {
                  ...msg,
                  content:
                    msg.content ||
                    'Sorry, I encountered an error. Please try again.',
                }
              : msg
          )
        );
      } finally {
        setIsLoading(false);
        setThinkingState(null);
      }
    },
    [input, isLoading, apiUrl]
  );

  return {
    messages,
    input,
    setInput,
    handleSubmit,
    isLoading,
    thinkingState,
    currentState,
    tokenUsage,
    totalTokens,
    setMessages,
  };
}


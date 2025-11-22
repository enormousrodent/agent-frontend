import type { TokenUsage } from '../types';

interface TokenUsageDisplayProps {
  tokenUsage: TokenUsage;
  totalTokens: number;
}

export function TokenUsageDisplay({ tokenUsage, totalTokens }: TokenUsageDisplayProps) {
  if (!tokenUsage.totalTokens && !totalTokens) {
    return null;
  }

  const displayTotal = totalTokens || tokenUsage.totalTokens || 0;

  return (
    <div className="flex items-center gap-4 text-sm">
      {tokenUsage.promptTokens !== undefined && tokenUsage.completionTokens !== undefined ? (
        <>
          <div className="text-gray-600">
            <span className="font-medium">Tokens:</span>{' '}
            <span className="text-gray-900">{displayTotal.toLocaleString()}</span>
          </div>
          <div className="text-gray-500">
            Prompt: {tokenUsage.promptTokens.toLocaleString()} | 
            Completion: {tokenUsage.completionTokens.toLocaleString()}
          </div>
        </>
      ) : (
        <div className="text-gray-600">
          <span className="font-medium">Tokens:</span>{' '}
          <span className="text-gray-900">{displayTotal.toLocaleString()}</span>
        </div>
      )}
    </div>
  );
}


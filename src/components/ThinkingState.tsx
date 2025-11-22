interface ThinkingStateProps {
  action: string;
}

export function ThinkingState({ action }: ThinkingStateProps) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 mb-4 bg-blue-50 border-l-4 border-blue-500 rounded-r-md animate-pulse">
      <div className="flex-shrink-0">
        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-blue-900 italic">{action}</p>
      </div>
    </div>
  );
}


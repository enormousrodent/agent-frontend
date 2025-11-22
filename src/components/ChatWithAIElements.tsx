import { useState } from "react";
import { config } from "../config";
import { getOrCreateConversationId } from "../utils/conversationId";
import type { TravelState, TokenUsage } from "../types";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  PromptInput,
  PromptInputBody,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input";
import { StateDisplay } from "./StateDisplay";
import { TokenUsageDisplay } from "./TokenUsageDisplay";
import { PreviewMessage, ThinkingMessage } from "./PreviewMessage";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { MessageSquare } from "lucide-react";

export function ChatWithAIElements() {
  const [conversationId] = useState(() => getOrCreateConversationId());
  const [input, setInput] = useState("");
  const [currentState, setCurrentState] = useState<TravelState>({});
  const [tokenUsage, setTokenUsage] = useState<TokenUsage>({});
  const [totalTokens, setTotalTokens] = useState<number>(0);

  const { messages, sendMessage, status, regenerate, setMessages } = useChat({
    transport: new DefaultChatTransport({
      api: `${config.API_BASE_URL}/chat/${conversationId}/stream`,
      prepareSendMessagesRequest: async (options) => {
        // Extract the last user message (reverse iterate since findLast isn't available)
        let lastMessage: any = null;
        for (let i = options.messages.length - 1; i >= 0; i--) {
          if (options.messages[i].role === "user") {
            lastMessage = options.messages[i];
            break;
          }
        }

        const messageText =
          lastMessage?.parts?.find((p: any) => p.type === "text")?.text ||
          (lastMessage as any)?.content ||
          "";

        // Return the request configuration with custom API URL and body
        return {
          api: `${config.API_BASE_URL}/chat/${conversationId}/stream`,
          body: {
            message: messageText,
          },
        };
      },
      fetch: async (url, options) => {
        const response = await fetch(url, options);

        if (!response.body) {
          return response;
        }

        // Intercept the stream to handle custom data events (data-state, data-token-usage)
        // but pass through all AI SDK events as-is
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        const encoder = new TextEncoder();
        let buffer = "";

        const transformedStream = new ReadableStream({
          async start(controller) {
            try {
              while (true) {
                const { done, value } = await reader.read();
                if (done) {
                  controller.close();
                  break;
                }

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split("\n");
                buffer = lines.pop() || "";

                for (const line of lines) {
                  if (!line.trim()) {
                    controller.enqueue(encoder.encode("\n"));
                    continue;
                  }

                  if (line.startsWith("data: ")) {
                    try {
                      const data = JSON.parse(line.slice(6));

                      // Handle custom data events separately - don't pass to SDK
                      if (data.type === "data-state" && data.data) {
                        setCurrentState(data.data);
                        continue;
                      } else if (
                        data.type === "data-token-usage" &&
                        data.data
                      ) {
                        setTokenUsage(data.data);
                        if (data.data.totalTokens) {
                          setTotalTokens(
                            (prev) => prev + data.data.totalTokens
                          );
                        }
                        continue;
                      }
                      // Convert SSE format to AI SDK format for all other events
                      // AI SDK expects: "0:{...}" for text events, "d:{...}" for data events
                      if (
                        data.type &&
                        (data.type.startsWith("text") ||
                          data.type.startsWith("reasoning") ||
                          data.type.startsWith("tool") ||
                          data.type === "start" ||
                          data.type === "finish" ||
                          data.type === "finish-step" ||
                          data.type === "abort")
                      ) {
                        // Convert to AI SDK format: "0:{...}"
                        controller.enqueue(
                          encoder.encode(`0:${JSON.stringify(data)}\n`)
                        );
                      } else {
                        // Pass through as-is
                        controller.enqueue(encoder.encode(`${line}\n`));
                      }
                    } catch (e) {
                      // If it's not JSON, pass through
                      controller.enqueue(encoder.encode(`${line}\n`));
                    }
                  } else if (line.startsWith("0:") || line.startsWith("d:")) {
                    // Already in AI SDK format, pass through
                    controller.enqueue(encoder.encode(`${line}\n`));
                  } else {
                    // Pass through other lines
                    controller.enqueue(encoder.encode(`${line}\n`));
                  }
                }
              }
            } catch (error) {
              controller.error(error);
            }
          },
        });

        return new Response(transformedStream, {
          status: response.status,
          statusText: response.statusText,
          headers: response.headers,
        });
      },
    }),
    onFinish: () => {
      // Message finished
    },
    onError: (error) => {
      console.error("Chat error:", error);
    },
  });

  // Note: Custom SSE events (thinking, state, token-usage) will need to be handled
  // via a custom transport or by intercepting the stream. For now, basic chat works.

  const handleSubmit = (message: PromptInputMessage) => {
    const hasText = Boolean(message.text);
    const hasAttachments = Boolean(message.files?.length);

    if (!(hasText || hasAttachments)) {
      return;
    }

    sendMessage(
      {
        text: message.text || "Sent with attachments",
        files: message.files,
      },
      {
        body: {
          message: message.text,
        },
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    setInput("");
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">
            Holiday Golf Trip Planner
          </h1>
          <div className="flex items-center gap-4">
            <TokenUsageDisplay
              tokenUsage={tokenUsage}
              totalTokens={totalTokens}
            />
            <button
              onClick={() => {
                window.location.reload();
              }}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              New Conversation
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Chat Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Messages */}
          <Conversation>
            <ConversationContent>
              {messages.length === 0 ? (
                <ConversationEmptyState
                  icon={<MessageSquare className="size-12" />}
                  title="Start a conversation"
                  description="Type a message below to begin chatting"
                />
              ) : (
                <>
                  {messages.map((message) => (
                    <PreviewMessage
                      key={message.id}
                      message={message}
                      isLoading={
                        status === "streaming" &&
                        message.id === messages[messages.length - 1]?.id
                      }
                      setMessages={setMessages}
                      regenerate={regenerate}
                      isReadonly={false}
                      requiresScrollPadding={false}
                    />
                  ))}
                  {status === "streaming" && <ThinkingMessage />}
                </>
              )}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>

          {/* Input Area */}
          <div className="border-t border-gray-200 bg-white px-6 py-4">
            <PromptInput
              onSubmit={handleSubmit}
              className="mt-4"
              globalDrop
              multiple
            >
              <PromptInputBody>
                <PromptInputTextarea
                  onChange={(e) => setInput(e.target.value)}
                  value={input}
                  placeholder="Tell me about your golf trip plans..."
                />
              </PromptInputBody>
              <PromptInputFooter>
                <PromptInputSubmit
                  disabled={!input && status !== "streaming"}
                  status={status}
                />
              </PromptInputFooter>
            </PromptInput>
          </div>
        </div>

        {/* Sidebar - State Display */}
        <div className="w-80 border-l border-gray-200 bg-white overflow-y-auto">
          <StateDisplay state={currentState} />
        </div>
      </div>
    </div>
  );
}

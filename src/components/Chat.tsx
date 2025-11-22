"use client";

import { useState } from "react";
import { config } from "../config";
import { getOrCreateConversationId } from "../utils/conversationId";
import { Messages } from "./Messages";
import { ChatInput } from "./ChatInput";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import type { UIMessage } from "ai";

export function Chat() {
  const [conversationId] = useState(() => getOrCreateConversationId());
  const [input, setInput] = useState("");

  const { messages, sendMessage, status, regenerate, setMessages } =
    useChat<UIMessage>({
      transport: new DefaultChatTransport({
        api: `${config.API_BASE_URL}/chat/${conversationId}/stream`,
        prepareSendMessagesRequest: async (options) => {
          // Extract the last user message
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

          // Intercept the stream to convert SSE format to AI SDK format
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

                    // Backend sends SSE format: "data: {...}\n\n"
                    if (line.startsWith("data: ")) {
                      try {
                        const data = JSON.parse(line.slice(6));

                        // Debug: Log all data events
                        console.log(
                          "Stream - received data event:",
                          data.type,
                          data
                        );

                        // Filter out data-state and data-token-usage - these shouldn't be message parts
                        if (
                          data.type === "data-state" ||
                          data.type === "data-token-usage"
                        ) {
                          // Skip these - they're handled separately, not as message parts
                          console.log("Stream - filtering out:", data.type);
                          continue;
                        }

                        // Convert SSE format to AI SDK format
                        // AI SDK expects: "0:{...}" for text/data events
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
                          console.log(
                            "Stream - converting to AI SDK format:",
                            data.type
                          );
                          controller.enqueue(
                            encoder.encode(`0:${JSON.stringify(data)}\n`)
                          );
                        } else {
                          // Pass through as-is
                          console.log("Stream - passing through:", data.type);
                          controller.enqueue(encoder.encode(`${line}\n`));
                        }
                      } catch (e) {
                        // If it's not JSON, pass through
                        console.log(
                          "Stream - JSON parse error, passing through"
                        );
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
      onFinish: (message) => {
        console.log("Chat - onFinish:", message);
      },
      onError: (error) => {
        console.error("Chat error:", error);
      },
    });

  // Debug: Log messages in Chat component
  console.log("Chat component - messages:", messages);
  console.log("Chat component - status:", status);

  return (
    <div className="flex h-screen flex-col bg-background">
      <div className="flex-1 overflow-hidden">
        <Messages
          chatId={conversationId}
          messages={messages}
          status={status}
          setMessages={setMessages}
          regenerate={regenerate}
          isReadonly={false}
        />
      </div>
      <ChatInput
        input={input}
        setInput={setInput}
        sendMessage={sendMessage}
        status={status}
      />
    </div>
  );
}

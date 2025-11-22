"use client";

import type { UseChatHelpers } from "@ai-sdk/react";
import { motion } from "motion/react";
import { memo } from "react";
import type { UIMessage } from "ai";
import { cn, sanitizeText } from "@/lib/utils";
import { SparklesIcon } from "lucide-react";
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolInput,
  ToolOutput,
} from "@/components/ai-elements/tool";
import { MessageContent } from "@/components/ai-elements/message";
import { MessageResponse } from "@/components/ai-elements/message";
import { Weather } from "./Weather";

type PreviewMessageProps = {
  message: UIMessage;
  isLoading: boolean;
  setMessages: UseChatHelpers<UIMessage>["setMessages"];
  regenerate: UseChatHelpers<UIMessage>["regenerate"];
  isReadonly?: boolean;
  requiresScrollPadding?: boolean;
};

const PurePreviewMessage = ({
  message,
  isLoading,
  setMessages,
  regenerate,
  isReadonly = false,
  requiresScrollPadding = false,
}: PreviewMessageProps) => {
  // Debug: Log message structure
  console.log("PreviewMessage - message:", message);
  console.log("PreviewMessage - message.parts:", message.parts);

  const attachmentsFromMessage =
    message.parts?.filter((part) => part.type === "file") || [];

  return (
    <motion.div
      animate={{ opacity: 1 }}
      className="group/message w-full"
      data-role={message.role}
      data-testid={`message-${message.role}`}
      initial={{ opacity: 0 }}
    >
      <div
        className={cn("flex w-full items-start gap-2 md:gap-3", {
          "justify-end": message.role === "user",
          "justify-start": message.role === "assistant",
        })}
      >
        {message.role === "assistant" && (
          <div className="-mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-background ring-1 ring-border">
            <SparklesIcon size={14} />
          </div>
        )}

        <div
          className={cn("flex flex-col", {
            "gap-2 md:gap-4": message.parts?.some(
              (p) => p.type === "text" && p.text?.trim()
            ),
            "min-h-96": message.role === "assistant" && requiresScrollPadding,
            "w-full":
              (message.role === "assistant" &&
                message.parts?.some(
                  (p) => p.type === "text" && p.text?.trim()
                )) ||
              false,
            "max-w-[calc(100%-2.5rem)] sm:max-w-[min(fit-content,80%)]":
              message.role === "user",
          })}
        >
          {attachmentsFromMessage.length > 0 && (
            <div
              className="flex flex-row justify-end gap-2"
              data-testid={"message-attachments"}
            >
              {attachmentsFromMessage.map((attachment, index) => (
                <div key={index} className="text-muted-foreground text-sm">
                  {attachment.filename || "File"}
                </div>
              ))}
            </div>
          )}

          {message.parts && message.parts.length > 0
            ? message.parts.map((part, index) => {
                const { type } = part;
                const key = `message-${message.id}-part-${index}`;

                if (type === "reasoning" && part.text?.trim().length > 0) {
                  return (
                    <div
                      key={key}
                      className="text-muted-foreground text-sm italic"
                    >
                      {part.text}
                    </div>
                  );
                }

                if (type === "text") {
                  return (
                    <div key={key}>
                      <MessageContent
                        className={cn({
                          "w-fit break-words rounded-2xl px-3 py-2 text-right text-white":
                            message.role === "user",
                          "bg-transparent px-0 py-0 text-left":
                            message.role === "assistant",
                        })}
                        data-testid="message-content"
                        style={
                          message.role === "user"
                            ? { backgroundColor: "#006cff" }
                            : undefined
                        }
                      >
                        <MessageResponse>
                          {sanitizeText(part.text || "")}
                        </MessageResponse>
                      </MessageContent>
                    </div>
                  );
                }

                if (type === "tool-getWeather") {
                  const { toolCallId, state } = part;

                  return (
                    <Tool defaultOpen={true} key={toolCallId}>
                      <ToolHeader state={state} type="tool-getWeather" />
                      <ToolContent>
                        {state === "input-available" && (
                          <ToolInput input={part.input} />
                        )}
                        {state === "output-available" && (
                          <ToolOutput
                            errorText={part.errorText}
                            output={
                              <Weather weatherAtLocation={part.output as any} />
                            }
                          />
                        )}
                      </ToolContent>
                    </Tool>
                  );
                }

                // Skip data-state and data-token-usage parts - they shouldn't be rendered
                if (type === "data-state" || type === "data-token-usage") {
                  return null;
                }

                return null;
              })
            : // Fallback: if message has content but no parts, render it directly
              (message as any).content && (
                <div>
                  <MessageContent
                    className={cn({
                      "w-fit break-words rounded-2xl px-3 py-2 text-right text-white":
                        message.role === "user",
                      "bg-transparent px-0 py-0 text-left":
                        message.role === "assistant",
                    })}
                    data-testid="message-content"
                    style={
                      message.role === "user"
                        ? { backgroundColor: "#006cff" }
                        : undefined
                    }
                  >
                    <MessageResponse>
                      {sanitizeText((message as any).content || "")}
                    </MessageResponse>
                  </MessageContent>
                </div>
              )}
        </div>
      </div>
    </motion.div>
  );
};

export const PreviewMessage = memo(
  PurePreviewMessage,
  (prevProps, nextProps) => {
    if (prevProps.isLoading !== nextProps.isLoading) {
      return false;
    }
    if (prevProps.message.id !== nextProps.message.id) {
      return false;
    }
    if (prevProps.requiresScrollPadding !== nextProps.requiresScrollPadding) {
      return false;
    }
    // Simple comparison - could use deep equal if needed
    if (
      JSON.stringify(prevProps.message.parts) !==
      JSON.stringify(nextProps.message.parts)
    ) {
      return false;
    }

    return true;
  }
);

export const ThinkingMessage = () => {
  const role = "assistant";

  return (
    <motion.div
      animate={{ opacity: 1 }}
      className="group/message w-full"
      data-role={role}
      data-testid="message-assistant-loading"
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
      initial={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex items-start justify-start gap-3">
        <div className="-mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-background ring-1 ring-border">
          <SparklesIcon size={14} />
        </div>

        <div className="flex w-full flex-col gap-2 md:gap-4">
          <div className="p-0 text-muted-foreground text-sm">Thinking...</div>
        </div>
      </div>
    </motion.div>
  );
};

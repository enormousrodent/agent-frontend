"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ChatStatus } from "ai";
import { ArrowRight } from "lucide-react";
import type { KeyboardEvent } from "react";

type ChatInputProps = {
  input: string;
  setInput: (value: string) => void;
  sendMessage: (message: { role: "user"; parts: Array<{ type: "text"; text: string }> }) => void;
  status: ChatStatus;
};

export function ChatInput({
  input,
  setInput,
  sendMessage,
  status,
}: ChatInputProps) {
  const handleSubmit = () => {
    if (!input.trim() || status === "streaming") return;

    sendMessage({
      role: "user",
      parts: [{ type: "text", text: input.trim() }],
    });

    setInput("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="sticky bottom-0 z-10 mx-auto flex w-full max-w-4xl gap-2 border-t bg-background px-4 pb-4 pt-4">
      <div className="flex w-full items-end gap-2">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message..."
          className="min-h-[60px] resize-none"
          disabled={status === "streaming"}
        />
        <Button
          onClick={handleSubmit}
          disabled={!input.trim() || status === "streaming"}
          size="icon"
          className="h-[60px] w-[60px] shrink-0"
        >
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}

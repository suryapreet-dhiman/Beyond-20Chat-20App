import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChatMessage, chatWithTutor } from "@/services/openai";

export default function ChatPanel({ pdfId }: { pdfId?: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send() {
    if (!input.trim()) return;
    const newMsgs = [
      ...messages,
      { role: "user", content: input } as ChatMessage,
    ];
    setMessages(newMsgs);
    setInput("");
    setLoading(true);
    try {
      const res = await chatWithTutor({ pdfId, messages: newMsgs });
      setMessages([...newMsgs, res.message]);
    } catch (e) {
      console.error(e);
      alert("Chat failed. Configure LLM API or try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 space-y-3 overflow-auto p-2">
        {messages.length === 0 && (
          <div className="text-sm text-muted-foreground">
            Ask questions about the selected PDF. The AI tutor will answer with
            citations when possible.
          </div>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={m.role === "user" ? "text-right" : "text-left"}
          >
            <div
              className={
                "inline-block rounded-lg px-3 py-2 max-w-[80%] " +
                (m.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-accent")
              }
            >
              {m.content}
            </div>
          </div>
        ))}
      </div>
      <div className="border-t p-2 flex items-center gap-2">
        <input
          className="flex-1 rounded-md border p-2"
          placeholder="Type your question..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
        />
        <Button onClick={send} disabled={loading}>
          Send
        </Button>
      </div>
    </div>
  );
}

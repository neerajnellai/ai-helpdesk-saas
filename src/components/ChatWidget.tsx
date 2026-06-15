import { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Loader2, ExternalLink } from "lucide-react";
import { chatWithAI } from "../lib/ai.functions";
import { Link } from "@tanstack/react-router";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([
        {
          role: "assistant",
          content: "Hi! I'm your AI support assistant. How can I help you today?",
        },
      ]);
    }
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");

    const next: Message[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setLoading(true);

    try {
      const { reply } = await chatWithAI({ data: { history: next } });
      setMessages([...next, { role: "assistant", content: reply }]);
    } catch {
      setMessages([
        ...next,
        {
          role: "assistant",
          content: "Sorry, I'm having trouble connecting right now. Please try again or submit a support ticket.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="flex h-[480px] w-80 flex-col rounded-2xl border border-border bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between rounded-t-2xl bg-primary px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="grid size-7 place-items-center rounded-full bg-white/20">
                <MessageSquare className="size-3.5 text-white" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">Support Assistant</p>
                <p className="text-[10px] text-white/70">Powered by Claude AI</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="flex size-6 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
            >
              <X className="size-3.5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-zinc-100 text-foreground"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-xl bg-zinc-100 px-3 py-2.5">
                  <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Submit ticket nudge (after 2+ exchanges) */}
          {messages.length >= 5 && (
            <div className="border-t border-border px-3 py-2">
              <Link
                to="/portal"
                className="flex items-center gap-1.5 rounded-lg bg-zinc-50 px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
              >
                <ExternalLink className="size-3" />
                Still need help? Submit a ticket
              </Link>
            </div>
          )}

          {/* Input */}
          <div className="border-t border-border p-3">
            <div className="flex items-end gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                placeholder="Ask a question…"
                rows={1}
                className="flex-1 resize-none rounded-lg border border-border bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                style={{ maxHeight: "80px" }}
              />
              <button
                onClick={send}
                disabled={!input.trim() || loading}
                className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
              >
                <Send className="size-3.5" />
              </button>
            </div>
            <p className="mt-1.5 text-center font-mono text-[9px] text-muted-foreground">Enter to send · Shift+Enter for new line</p>
          </div>
        </div>
      )}

      {/* Bubble */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex size-12 items-center justify-center rounded-full bg-primary shadow-lg transition-transform hover:scale-105 active:scale-95"
      >
        {open ? (
          <X className="size-5 text-white" />
        ) : (
          <MessageSquare className="size-5 text-white" />
        )}
      </button>
    </div>
  );
}

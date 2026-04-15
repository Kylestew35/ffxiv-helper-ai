"use client";

import { useEffect, useRef, useState } from "react";
import { sendMessage } from "@/lib/api";
import { v4 as uuidv4 } from "uuid";   // ⭐ NEW

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
};

export default function Chat() {
  // ⭐ NEW — generate a new sessionId every time the page loads or refreshes
  const [sessionId] = useState(uuidv4());

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  async function handleSend() {
    if (!input.trim() || loading) return;

    const userText = input.trim();
    const userMsg: ChatMessage = { role: "user", text: userText };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      // ⭐ NEW — pass sessionId to backend
      const reply = await sendMessage(userText, "kyle", sessionId);

      const botMsg: ChatMessage = { role: "assistant", text: reply };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      const errMsg: ChatMessage = {
        role: "assistant",
        text: "Something went wrong talking to the helper. Try again in a moment.",
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleRefresh() {
    setMessages([]);
    setInput("");
    // ⭐ OPTIONAL: force a new session without reloading the page
    // window.location.reload();
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4">
      <div className="w-full max-w-3xl bg-slate-900/80 border border-cyan-400/60 rounded-xl shadow-2xl backdrop-blur-md p-4 md:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-cyan-300 tracking-wide">
              FFXIV Helper AI
            </h1>
            <p className="text-sm text-slate-300">
              Ask about quests, jobs, unlocks, rotations—keep it short and focused.
            </p>
          </div>
          <button
            onClick={handleRefresh}
            className="text-xs md:text-sm px-3 py-1 rounded border border-amber-300 text-amber-200 hover:bg-amber-300/10 transition"
          >
            Refresh
          </button>
        </div>

        <div
          ref={scrollRef}
          className="border border-slate-700 rounded-lg p-3 md:p-4 h-[420px] md:h-[480px] overflow-y-auto bg-slate-950/70"
        >
          {messages.map((m, i) => (
            <div
              key={i}
              className={`mb-3 flex ${
                m.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-3 py-2 text-sm md:text-base whitespace-pre-wrap ${
                  m.role === "user"
                    ? "bg-cyan-500 text-slate-900"
                    : "bg-slate-800 text-slate-100 border border-cyan-400/40"
                }`}
              >
                <div className="text-[10px] uppercase tracking-wide mb-1 opacity-80">
                  {m.role === "user" ? "Adventurer" : "FFXIV Helper"}
                </div>
                {m.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="mt-2 text-slate-300 text-sm italic">
              The Echo resonates…
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-col md:flex-row gap-2">
          <input
            className="flex-1 border border-slate-600 rounded-lg px-3 py-2 bg-slate-900 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400"
            placeholder="Ask something about FFXIV… (Enter to send)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            onClick={handleSend}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-900 font-semibold hover:bg-cyan-400 disabled:opacity-60 disabled:cursor-not-allowed transition"
          >
            {loading ? "Sending…" : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";
import { useState, useRef, useEffect } from "react";

interface AiChatWidgetProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export default function AiChatWidget({ isOpen, setIsOpen }: AiChatWidgetProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Hi! Ready to study? I can summarize your notes, generate quiz flashcards, or explain tough concepts. What topic are we working on today?",
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll ke bawah setiap kali ada mesej baharu
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    setMessages((prev) => [...prev, { role: "user", text: query }]);
    if (!textToSend) setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: query }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: data.reply || "Maaf, berlaku ralat pada pelayan." },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Gagal menyambung ke pelayan AI." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    "Summarize my notes",
    "Generate Quiz",
    "Explain key concepts",
  ];

  return (
    <div
      style={{ position: "fixed", bottom: "24px", right: "24px", zIndex: 9999 }}
      className="flex flex-col items-end"
    >
      {/* Tetingkap Chatbox (Sama seperti Gambar Pertama) */}
      {isOpen && (
        <div className="mb-4 w-[360px] sm:w-[400px] rounded-2xl border border-indigo-400/40 bg-[#0d1424]/95 backdrop-blur-md shadow-[0_0_40px_rgba(34,211,238,0.15)] overflow-hidden text-white flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between bg-[#131c31] px-4 py-3.5 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              {/* Ikon Avatar AI */}
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-500 text-xs font-bold shadow-md">
                🤖
              </div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm tracking-wide text-white">
                  StudyShare AI Assistant
                </h3>
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
              </div>
            </div>

            {/* Butang Minimize & Close */}
            <div className="flex items-center gap-3 text-slate-400">
              <button
                onClick={() => setIsOpen(false)}
                title="Minimize"
                className="hover:text-white transition cursor-pointer text-base leading-none"
              >
                —
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close"
                className="hover:text-white transition cursor-pointer text-sm leading-none"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Ruangan Mesej */}
          <div className="h-80 overflow-y-auto p-4 space-y-3.5 text-sm scrollbar-thin scrollbar-thumb-slate-700">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#232d45] text-white rounded-br-sm border border-slate-700/60"
                      : "bg-[#1a2236] text-slate-200 rounded-bl-sm border border-slate-800"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {/* Animasi Typing Indicator (•••) */}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-[#1a2236] border border-slate-800 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce"></span>
                  <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce [animation-delay:0.2s]"></span>
                  <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Butang Cadangan Pantas (Quick Chips) */}
          <div className="px-4 pb-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => sendMessage(prompt)}
                className="shrink-0 rounded-lg bg-[#182136] hover:bg-[#23304d] border border-slate-700/80 px-3 py-1.5 text-[11px] font-medium text-slate-300 transition cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Ruangan Input */}
          <div className="p-3 pt-1 bg-[#0d1424]">
            <div className="flex items-center gap-2 rounded-xl bg-[#161f33] px-3 py-2 border border-slate-700/80 focus-within:border-cyan-400/60 transition">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Ask AI anything about your notes..."
                className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder-slate-400 outline-none"
              />
              <button
                onClick={() => sendMessage()}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-400 text-slate-950 font-bold hover:bg-cyan-300 transition cursor-pointer shrink-0"
              >
                ➤
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Butang Terapung di Bucu Kanan Bawah */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white text-xl shadow-[0_0_25px_rgba(6,182,212,0.5)] hover:scale-105 transition cursor-pointer"
      >
        ✨
      </button>
    </div>
  );
}

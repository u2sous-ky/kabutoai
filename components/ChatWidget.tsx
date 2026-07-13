"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type Message = { role: "user" | "assistant"; content: string };

const GREETING: Message = {
  role: "assistant",
  content: "こんにちは。銘柄の探し方、指標の見方、リスク確認など何でも聞いてください。",
};

const QUICK_HOME = [
  "割安株ってどう探す？",
  "バフェット条件って何？",
  "ROEって何を見る指標？",
  "高配当株の注意点は？",
];

const QUICK_STOCK = [
  "この銘柄のリスクは？",
  "バフェット的に見てどう？",
  "最新ニュースある？",
  "指標の読み方を教えて",
];

export default function ChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const stockMatch = pathname?.match(/^\/stock\/([A-Za-z0-9-]+)/);
  const code = stockMatch ? stockMatch[1].toUpperCase() : null;
  const quick = code ? QUICK_STOCK : QUICK_HOME;

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  const submit = async (text: string) => {
    const val = text.trim();
    if (!val || loading) return;
    const next: Message[] = [...messages, { role: "user", content: val }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(1), code }),
      });
      const data = await res.json();
      const reply: string = res.ok
        ? data.reply
        : data.error ?? "エラーが発生しました。もう一度お試しください。";
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "通信エラーです。もう一度お試しください。" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* フローティングボタン */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "AIチャットを閉じる" : "AIチャットを開く"}
        className="fixed bottom-5 right-5 z-50 rounded-full grid place-items-center shadow-lg transition-transform hover:scale-105"
        style={{ background: "var(--accent)", color: "#04140a", width: 52, height: 52 }}
      >
        <span className="micon" style={{ fontSize: 24 }}>
          {open ? "close" : "forum"}
        </span>
      </button>

      {/* チャットパネル */}
      {open && (
        <div
          className="fixed z-50 flex flex-col overflow-hidden rounded-xl shadow-2xl"
          style={{
            bottom: 88,
            right: 20,
            width: "min(360px, calc(100vw - 2.5rem))",
            height: "min(520px, calc(100dvh - 8rem))",
            background: "var(--surface)",
            border: "1px solid var(--border)",
          }}
        >
          {/* ヘッダー */}
          <div
            className="flex items-center gap-2.5 px-4 py-3"
            style={{ background: "var(--surface2)", borderBottom: "1px solid var(--border)" }}
          >
            <span
              className="grid place-items-center rounded-full"
              style={{ width: 30, height: 30, background: "var(--accent)", color: "#04140a" }}
            >
              <span className="micon" style={{ fontSize: 16 }}>smart_toy</span>
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-bold" style={{ color: "var(--text)" }}>
                AIコンシェルジュ
              </div>
              <div className="truncate text-[10px]" style={{ color: "var(--text-muted)" }}>
                {code ? `${code} について相談できます` : "銘柄探し・指標の疑問に答えます"}
              </div>
            </div>
          </div>

          {/* クイック質問 */}
          <div
            className="flex flex-wrap gap-1.5 px-3 py-2.5"
            style={{ borderBottom: "1px solid var(--border)" }}
          >
            {quick.map((q) => (
              <button
                key={q}
                onClick={() => submit(q)}
                className="rounded px-2 py-1 text-[11px] transition-colors"
                style={{
                  border: "1px solid var(--border)",
                  background: "var(--surface2)",
                  color: "var(--text-muted)",
                }}
              >
                {q}
              </button>
            ))}
          </div>

          {/* メッセージ */}
          <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-3 py-3">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className="max-w-[88%] whitespace-pre-line rounded-lg px-3 py-2 text-[13px] leading-relaxed"
                  style={
                    m.role === "user"
                      ? { background: "var(--accent-dim)", color: "#04140a" }
                      : {
                          background: "var(--surface2)",
                          border: "1px solid var(--border)",
                          color: "var(--text)",
                        }
                  }
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div
                  className="rounded-lg px-3 py-2 text-[13px]"
                  style={{
                    background: "var(--surface2)",
                    border: "1px solid var(--border)",
                    color: "var(--text-muted)",
                  }}
                >
                  考え中…
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* 入力欄 */}
          <div className="px-3 pb-2.5 pt-2" style={{ borderTop: "1px solid var(--border)" }}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit(input);
              }}
              className="flex gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="何でも聞いてください"
                className="h-9 flex-1 rounded px-3 text-[13px] outline-none"
                style={{
                  background: "var(--surface2)",
                  border: "1px solid var(--border)",
                  color: "var(--text)",
                }}
              />
              <button
                type="submit"
                disabled={loading}
                aria-label="送信"
                className="grid h-9 w-9 place-items-center rounded disabled:opacity-40"
                style={{ background: "var(--accent)", color: "#04140a" }}
              >
                <span className="micon" style={{ fontSize: 16 }}>send</span>
              </button>
            </form>
            <p className="mt-1.5 text-center text-[9px]" style={{ color: "var(--text-muted)" }}>
              AIの回答は投資判断の補助です。最終判断はご自身で行ってください。
            </p>
          </div>
        </div>
      )}
    </>
  );
}

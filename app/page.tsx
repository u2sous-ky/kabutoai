"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Suggestion = {
  code: string;
  ticker: string;
  name: string;
  market: "JP" | "US";
  exchange?: string;
};

const EXAMPLES = [
  { code: "7203", label: "トヨタ", market: "JP" },
  { code: "9984", label: "ソフトバンクG", market: "JP" },
  { code: "6758", label: "ソニー", market: "JP" },
  { code: "AAPL", label: "Apple", market: "US" },
  { code: "BRK-B", label: "バークシャー", market: "US" },
  { code: "NVDA", label: "NVIDIA", market: "US" },
];

function MarketBadge({ market }: { market: "JP" | "US" }) {
  return (
    <span className={`market-badge ${market === "JP" ? "market-badge-jp" : "market-badge-us"}`}>
      {market}
    </span>
  );
}

export default function Home() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const [composing, setComposing] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const go = (code: string) => {
    if (!code.trim()) return;
    setOpen(false);
    setSuggestions([]);
    setInput("");
    router.push(`/stock/${code.trim().toUpperCase()}`);
  };

  const runSearch = (q: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (q.length < 1) { setSuggestions([]); setOpen(false); return; }
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const data: Suggestion[] = await res.json();
        setSuggestions(data);
        setOpen(data.length > 0);
        setActive(-1);
      } catch { /* ignore */ }
    }, 300);
  };

  useEffect(() => {
    if (composing) return;
    runSearch(input);
  }, [input, composing]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, suggestions.length - 1)); }
    if (e.key === "ArrowUp")   { e.preventDefault(); setActive((a) => Math.max(a - 1, -1)); }
    if (e.key === "Escape")    { setOpen(false); setActive(-1); }
    if (e.key === "Enter" && active >= 0) { e.preventDefault(); go(suggestions[active].code); }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 pb-24">
      {/* Logo */}
      <div className="mb-10 text-center">
        <span className="micon" style={{ fontSize: "3.5rem", color: "var(--accent)" }}>shield</span>
        <h1 className="text-4xl font-black tracking-tight mt-1" style={{ color: "var(--accent)" }}>
          KabutoAI
        </h1>
        <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
          バフェット思想 × AI — 日本株・米国株の深層リサーチ
        </p>
      </div>

      {/* Search */}
      <div className="w-full max-w-lg" ref={wrapRef}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (active >= 0 && suggestions[active]) go(suggestions[active].code);
            else go(input);
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <span
              className="micon absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: "var(--text-muted)", fontSize: "1.25rem" }}
            >
              search
            </span>
            <input
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onCompositionStart={() => setComposing(true)}
              onCompositionEnd={(e) => {
                setComposing(false);
                setInput(e.currentTarget.value);
              }}
              onKeyDown={onKeyDown}
              onFocus={() => suggestions.length > 0 && setOpen(true)}
              placeholder="企業名 or コード（三菱 / トヨタ / 7203 / AAPL）"
              className="w-full rounded-xl pl-10 pr-4 py-3 text-base outline-none"
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                color: "var(--text)",
              }}
            />

            {/* サジェストドロップダウン */}
            {open && suggestions.length > 0 && (
              <div
                className="absolute top-full left-0 right-0 mt-1 rounded-xl overflow-hidden z-50"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
              >
                {suggestions.map((s, i) => (
                  <button
                    key={s.code}
                    type="button"
                    onMouseDown={() => go(s.code)}
                    onMouseEnter={() => setActive(i)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors"
                    style={{
                      background: i === active ? "var(--surface2)" : "transparent",
                      borderBottom: i < suggestions.length - 1 ? "1px solid var(--border)" : "none",
                    }}
                  >
                    <MarketBadge market={s.market} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{s.name}</div>
                      <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                        {s.code} · {s.exchange ?? s.market}
                      </div>
                    </div>
                    <span className="micon text-xs" style={{ color: "var(--accent)", fontSize: "1rem" }}>
                      chevron_right
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="rounded-xl px-5 py-3 font-bold text-sm transition-opacity hover:opacity-80 flex-shrink-0 flex items-center gap-1.5"
            style={{ background: "var(--accent)", color: "#000" }}
          >
            <span className="micon" style={{ fontSize: "1.1rem" }}>analytics</span>
            分析
          </button>
        </form>

        {/* Examples */}
        <div className="mt-4 flex flex-wrap gap-2 justify-center">
          {EXAMPLES.map((ex) => (
            <button
              key={ex.code}
              onClick={() => go(ex.code)}
              className="rounded-full px-3 py-1 text-xs transition-colors flex items-center gap-1.5"
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                color: "var(--text-muted)",
              }}
            >
              <MarketBadge market={ex.market as "JP" | "US"} />
              {ex.label}
            </button>
          ))}
        </div>
      </div>

      {/* デイトレ実証実験バナー */}
      <Link
        href="/daytrade"
        className="mt-10 flex items-center gap-3 rounded-xl px-5 py-3.5 transition-opacity hover:opacity-80"
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          maxWidth: 420,
          width: "100%",
        }}
      >
        <span className="micon" style={{ color: "var(--amber)", fontSize: "1.4rem" }}>bolt</span>
        <div className="flex-1 text-left">
          <div className="text-sm font-bold">デイトレ実証実験</div>
          <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            出来高急増シグナル × 自動売買 — 今日の結果を見る
          </div>
        </div>
        <span className="micon" style={{ color: "var(--text-muted)", fontSize: "1rem" }}>
          chevron_right
        </span>
      </Link>

      <p className="mt-8 text-xs flex items-center gap-1" style={{ color: "var(--text-muted)" }}>
        <span className="micon" style={{ fontSize: "0.9rem" }}>info</span>
        本ツールの出力は投資アドバイスではありません。投資判断はご自身の責任で行ってください。
      </p>
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";

// ─── 型定義 ───────────────────────────────────────────────────────────────────

type Signal = {
  code: string;
  name: string;
  sector: string;
  size?: string;
  rel_vol: number;
  momentum: number;
  score: number;
  latest_price?: number | null;
  today_volume?: number | null;
  signal?: boolean;
};

type ScreenerData = {
  generated_at: string;
  market_date: string;
  scan_count: number;
  signals: Signal[];
  all_scanned?: Signal[];
};

type DailySummary = {
  date: string;
  daily_pnl: number;
  daily_pnl_pct: number;
  trade_count: number;
  win_rate_pct: number;
  capital: number;
  wins: number;
  losses: number;
  killed: boolean;
  kill_reason: string;
};

type HistoryEntry = {
  date: string;
  capital: number;
  daily_pnl: number;
  daily_pnl_pct: number;
  trade_count: number;
  win_rate_pct: number;
  wins: number;
  losses: number;
};

// ─── 小コンポーネント ─────────────────────────────────────────────────────────

function StatCard({ label, value, sub, accent }: {
  label: string; value: React.ReactNode; sub?: string; accent?: boolean;
}) {
  return (
    <div className="rounded-xl p-4" style={{ background: "var(--surface2)" }}>
      <div className="text-xs mb-1" style={{ color: "var(--text-muted)" }}>{label}</div>
      <div
        className="text-lg font-black"
        style={{ color: accent ? "var(--accent)" : "var(--text)" }}
      >
        {value}
      </div>
      {sub && <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{sub}</div>}
    </div>
  );
}

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 4 ? "var(--red)" : score >= 3 ? "var(--amber)" : "var(--text-muted)";
  return (
    <span style={{
      display: "inline-block", padding: "0.1em 0.5em", borderRadius: 4,
      fontSize: "0.7rem", fontWeight: 700, color, border: `1px solid ${color}`,
    }}>
      {score >= 4 ? "強" : score >= 3 ? "中" : "-"}
    </span>
  );
}

const fmt = (n: number) => n.toLocaleString("ja-JP");
const sign = (n: number) => (n >= 0 ? "+" : "") + fmt(n);
const pct  = (n: number) => (n >= 0 ? "+" : "") + n.toFixed(2) + "%";

// ─── カスタム Tooltip ─────────────────────────────────────────────────────────

function EquityTooltip({ active, payload, label }: {
  active?: boolean; payload?: { value: number }[]; label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg px-3 py-2 text-xs" style={{
      background: "var(--surface2)", border: "1px solid var(--border)",
    }}>
      <div style={{ color: "var(--text-muted)" }}>{label}</div>
      <div className="font-bold mt-0.5" style={{ color: "var(--accent)" }}>
        {fmt(payload[0].value)}円
      </div>
    </div>
  );
}

function PnlTooltip({ active, payload, label }: {
  active?: boolean; payload?: { value: number }[]; label?: string;
}) {
  if (!active || !payload?.length) return null;
  const v = payload[0].value;
  return (
    <div className="rounded-lg px-3 py-2 text-xs" style={{
      background: "var(--surface2)", border: "1px solid var(--border)",
    }}>
      <div style={{ color: "var(--text-muted)" }}>{label}</div>
      <div className="font-bold mt-0.5" style={{ color: v >= 0 ? "var(--accent)" : "var(--red)" }}>
        {sign(v)}円
      </div>
    </div>
  );
}

// ─── メインページ ─────────────────────────────────────────────────────────────

export default function DaytradePage() {
  const [screener, setScreener] = useState<ScreenerData | null>(null);
  const [summary,  setSummary]  = useState<DailySummary | null>(null);
  const [history,  setHistory]  = useState<HistoryEntry[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [showAll,  setShowAll]  = useState(false);
  const [tab, setTab] = useState<"signals" | "chart" | "all">("signals");

  useEffect(() => {
    Promise.allSettled([
      fetch("/screener_result.json").then(r => r.ok ? r.json() : null),
      fetch("/daily_summary.json").then(r => r.ok ? r.json() : null),
      fetch("/history.json").then(r => r.ok ? r.json() : []),
    ]).then(([sr, ds, hs]) => {
      if (sr.status === "fulfilled") setScreener(sr.value);
      if (ds.status === "fulfilled") setSummary(ds.value);
      if (hs.status === "fulfilled" && Array.isArray(hs.value)) setHistory(hs.value);
      setLoading(false);
    });
  }, []);

  // 集計
  const initialCapital = history.length > 0
    ? history[0].capital - history[0].daily_pnl
    : 100_000;
  const currentCapital = history.length > 0 ? history[history.length - 1].capital : initialCapital;
  const totalPnl       = currentCapital - initialCapital;
  const totalPnlPct    = (totalPnl / initialCapital) * 100;
  const tradingDays    = history.filter(h => h.trade_count > 0).length;
  const totalWins      = history.reduce((s, h) => s + h.wins, 0);
  const totalTrades    = history.reduce((s, h) => s + h.wins + h.losses, 0);
  const overallWinRate = totalTrades > 0 ? (totalWins / totalTrades * 100) : 0;

  const equityData = history.map(h => ({
    date: h.date.slice(5),   // "06-09" 形式
    capital: h.capital,
  }));

  const pnlData = history.map(h => ({
    date: h.date.slice(5),
    pnl:  h.daily_pnl,
  }));

  return (
    <main className="min-h-screen px-4 py-8" style={{ maxWidth: 820, margin: "0 auto" }}>

      {/* ヘッダー */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/" style={{ color: "var(--text-muted)" }}>
            <span className="micon">arrow_back</span>
          </Link>
          <div>
            <h1 className="text-2xl font-black" style={{ color: "var(--accent)" }}>
              AI自動売買 実証実験
            </h1>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
              小資本 × 出来高シグナル × 感情ゼロ — ペーパートレード記録
            </p>
          </div>
        </div>
        <span className="text-xs px-2 py-1 rounded shrink-0" style={{
          background: "var(--surface)", border: "1px solid var(--border)",
          color: "var(--text-muted)", marginTop: 4,
        }}>
          ペーパー中
        </span>
      </div>

      {loading && (
        <div className="text-center py-20" style={{ color: "var(--text-muted)" }}>
          <span className="micon" style={{ fontSize: "2rem" }}>sync</span>
          <p className="mt-2">読み込み中...</p>
        </div>
      )}

      {!loading && (
        <>
          {/* KPI カード */}
          <div className="grid grid-cols-2 gap-3 mb-6 sm:grid-cols-4">
            <StatCard
              label="累積損益"
              value={<span style={{ color: totalPnl >= 0 ? "var(--accent)" : "var(--red)" }}>
                {sign(Math.round(totalPnl))}円
              </span>}
              sub={pct(totalPnlPct)}
              accent={totalPnl > 0}
            />
            <StatCard label="元本" value={`${fmt(initialCapital)}円`} sub="ペーパー" />
            <StatCard
              label="勝率"
              value={`${overallWinRate.toFixed(1)}%`}
              sub={`${totalWins}勝 ${totalTrades - totalWins}敗`}
            />
            <StatCard
              label="取引日数"
              value={`${tradingDays}日`}
              sub={`${history.length}日記録`}
            />
          </div>

          {/* タブ */}
          <div className="flex gap-1 mb-5 rounded-xl p-1" style={{
            background: "var(--surface)", border: "1px solid var(--border)",
            display: "inline-flex",
          }}>
            {([
              { id: "signals", label: "今日のシグナル", icon: "bolt" },
              { id: "chart",   label: "資産チャート",   icon: "show_chart" },
              { id: "all",     label: "全取引履歴",     icon: "table_rows" },
            ] as const).map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                style={{
                  background: tab === t.id ? "var(--accent)" : "transparent",
                  color: tab === t.id ? "#000" : "var(--text-muted)",
                }}
              >
                <span className="micon" style={{ fontSize: "0.95rem" }}>{t.icon}</span>
                {t.label}
              </button>
            ))}
          </div>

          {/* ── シグナルタブ ── */}
          {tab === "signals" && (
            <>
              {/* 本日のサマリー */}
              {summary && (
                <div className="rounded-xl p-4 mb-5" style={{
                  background: "var(--surface)", border: "1px solid var(--border)",
                }}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold" style={{ color: "var(--text-muted)" }}>
                      {summary.date} の結果
                    </span>
                    {summary.killed && (
                      <span className="text-xs px-2 py-0.5 rounded" style={{
                        background: "rgba(255,77,77,0.12)", color: "var(--red)",
                        border: "1px solid var(--red)",
                      }}>
                        Kill Switch 発動
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: "損益", val: <span style={{ color: summary.daily_pnl >= 0 ? "var(--accent)" : "var(--red)", fontWeight: 700 }}>{sign(summary.daily_pnl)}円</span> },
                      { label: "取引数", val: `${summary.trade_count}件` },
                      { label: "勝率", val: `${summary.win_rate_pct.toFixed(0)}%` },
                      { label: "残高", val: `${fmt(Math.round(summary.capital))}円` },
                    ].map(item => (
                      <div key={item.label} className="text-center">
                        <div className="text-xs" style={{ color: "var(--text-muted)" }}>{item.label}</div>
                        <div className="text-sm font-bold mt-0.5">{item.val}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* シグナル一覧 */}
              {screener ? (
                <>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5 text-sm font-bold">
                      <span className="micon" style={{ color: "var(--amber)" }}>bolt</span>
                      本日のシグナル
                      <span className="text-xs font-normal ml-1" style={{ color: "var(--text-muted)" }}>
                        {screener.scan_count}銘柄スキャン
                      </span>
                    </div>
                    <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                      {screener.generated_at}
                    </span>
                  </div>

                  {screener.signals.length === 0 ? (
                    <div className="rounded-xl p-8 text-center" style={{
                      background: "var(--surface)", border: "1px solid var(--border)",
                    }}>
                      <span className="micon" style={{ fontSize: "2rem", color: "var(--text-muted)" }}>search_off</span>
                      <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
                        本日のシグナルなし
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl overflow-hidden mb-4" style={{
                      border: "1px solid var(--border)",
                    }}>
                      {screener.signals.map((sig, i) => (
                        <Link key={sig.code} href={`/stock/${sig.code}`}
                          className="flex items-center gap-3 px-4 py-3.5 transition-colors"
                          style={{
                            display: "flex",
                            background: i === 0 ? "rgba(245,166,35,0.07)" : "var(--surface)",
                            borderBottom: i < screener.signals.length - 1 ? "1px solid var(--border)" : "none",
                          }}
                        >
                          <ScoreBadge score={sig.score} />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-bold truncate">{sig.name}</div>
                            <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                              {sig.code} · {sig.sector}
                              {sig.size === "small" && (
                                <span className="ml-1.5 px-1 rounded text-xs" style={{
                                  background: "rgba(0,210,106,0.12)", color: "var(--accent)",
                                }}>小型</span>
                              )}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-sm font-bold" style={{
                              color: sig.rel_vol >= 2.0 ? "var(--red)" : "var(--amber)",
                            }}>
                              {sig.rel_vol}倍
                            </div>
                            <div className="text-xs mt-0.5" style={{
                              color: sig.momentum >= 0 ? "var(--accent)" : "var(--red)",
                            }}>
                              {sig.momentum >= 0 ? "+" : ""}{sig.momentum.toFixed(1)}%
                              {sig.latest_price != null && (
                                <span style={{ color: "var(--text-muted)", marginLeft: 4 }}>
                                  {fmt(sig.latest_price)}円
                                </span>
                              )}
                            </div>
                          </div>
                          <span className="micon shrink-0" style={{ color: "var(--text-muted)", fontSize: "1rem" }}>
                            chevron_right
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}

                  {/* スキャン上位 */}
                  {(screener.all_scanned?.length ?? 0) > 0 && (
                    <>
                      <button onClick={() => setShowAll(!showAll)}
                        className="flex items-center gap-1 text-xs mb-3 transition-opacity hover:opacity-70"
                        style={{ color: "var(--text-muted)" }}
                      >
                        <span className="micon" style={{ fontSize: "0.9rem" }}>
                          {showAll ? "expand_less" : "expand_more"}
                        </span>
                        上位50件をすべて見る
                      </button>
                      {showAll && (
                        <div className="rounded-xl overflow-hidden" style={{ border: "1px solid var(--border)" }}>
                          <table style={{ width: "100%", fontSize: "0.78rem", borderCollapse: "collapse" }}>
                            <thead>
                              <tr style={{ background: "var(--surface2)", color: "var(--text-muted)" }}>
                                {["コード", "銘柄名", "出来高倍", "前日比", ""].map(h => (
                                  <th key={h} style={{ padding: "7px 12px", textAlign: "left", fontWeight: 600 }}>{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {screener.all_scanned!.map((r, i) => (
                                <tr key={r.code} style={{
                                  background: i % 2 === 0 ? "var(--surface)" : "var(--surface2)",
                                  borderTop: "1px solid var(--border)",
                                }}>
                                  <td style={{ padding: "6px 12px", fontWeight: 600 }}>{r.code}</td>
                                  <td style={{ padding: "6px 12px" }}>{r.name}</td>
                                  <td style={{ padding: "6px 12px", color: r.rel_vol >= 2.0 ? "var(--red)" : r.rel_vol >= 1.5 ? "var(--amber)" : "var(--text)", fontWeight: r.rel_vol >= 1.5 ? 700 : 400 }}>
                                    {r.rel_vol}x
                                  </td>
                                  <td style={{ padding: "6px 12px", color: r.momentum >= 0 ? "var(--accent)" : "var(--red)" }}>
                                    {r.momentum >= 0 ? "+" : ""}{r.momentum.toFixed(1)}%
                                  </td>
                                  <td style={{ padding: "6px 12px" }}>
                                    {r.signal ? <ScoreBadge score={r.score} /> : null}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </>
                  )}
                </>
              ) : (
                <div className="rounded-xl p-8 text-center" style={{
                  background: "var(--surface)", border: "1px solid var(--border)",
                }}>
                  <span className="micon" style={{ fontSize: "2rem", color: "var(--text-muted)" }}>schedule</span>
                  <p className="mt-2" style={{ color: "var(--text-muted)" }}>
                    本日のスキャン結果はまだ届いていません
                  </p>
                  <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>毎朝9:15頃に自動更新</p>
                </div>
              )}
            </>
          )}

          {/* ── チャートタブ ── */}
          {tab === "chart" && (
            <div className="space-y-6">
              {history.length === 0 ? (
                <div className="rounded-xl p-10 text-center" style={{
                  background: "var(--surface)", border: "1px solid var(--border)",
                }}>
                  <span className="micon" style={{ fontSize: "2.5rem", color: "var(--text-muted)" }}>show_chart</span>
                  <p className="mt-3" style={{ color: "var(--text-muted)" }}>
                    取引データが溜まるとグラフが表示されます
                  </p>
                  <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                    毎朝自動実行で蓄積されます
                  </p>
                </div>
              ) : (
                <>
                  {/* 資産推移 */}
                  <div className="rounded-xl p-5" style={{
                    background: "var(--surface)", border: "1px solid var(--border)",
                  }}>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="micon" style={{ color: "var(--accent)" }}>show_chart</span>
                      <span className="text-sm font-bold">資産推移</span>
                      <span className="ml-auto text-xs" style={{ color: totalPnl >= 0 ? "var(--accent)" : "var(--red)", fontWeight: 700 }}>
                        {sign(Math.round(totalPnl))}円 ({pct(totalPnlPct)})
                      </span>
                    </div>
                    <ResponsiveContainer width="100%" height={200}>
                      <AreaChart data={equityData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                        <defs>
                          <linearGradient id="equityGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#00d26a" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#00d26a" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                        <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                          tickFormatter={v => `${(v / 1000).toFixed(0)}k`} width={40} />
                        <Tooltip content={<EquityTooltip />} />
                        <ReferenceLine y={initialCapital} stroke="var(--text-muted)" strokeDasharray="4 4" />
                        <Area type="monotone" dataKey="capital"
                          stroke="#00d26a" strokeWidth={2}
                          fill="url(#equityGrad)" dot={false} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  {/* 日次損益 */}
                  <div className="rounded-xl p-5" style={{
                    background: "var(--surface)", border: "1px solid var(--border)",
                  }}>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="micon" style={{ color: "var(--amber)" }}>bar_chart</span>
                      <span className="text-sm font-bold">日次損益</span>
                    </div>
                    <ResponsiveContainer width="100%" height={160}>
                      <BarChart data={pnlData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                        <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} width={40} />
                        <Tooltip content={<PnlTooltip />} />
                        <ReferenceLine y={0} stroke="var(--border)" />
                        <Bar dataKey="pnl"
                          fill="#00d26a"
                          radius={[3, 3, 0, 0]}
                          // 負の値は赤
                          label={false}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* コンテンツ用テキスト */}
                  <div className="rounded-xl p-5" style={{
                    background: "var(--surface)", border: "1px solid var(--border)",
                  }}>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="micon" style={{ color: "var(--accent)" }}>content_copy</span>
                      <span className="text-sm font-bold">コンテンツ用サマリー</span>
                      <span className="text-xs ml-1" style={{ color: "var(--text-muted)" }}>
                        YouTube説明文・ブログに使えます
                      </span>
                    </div>
                    <pre className="text-xs rounded-lg p-4 overflow-x-auto" style={{
                      background: "var(--surface2)",
                      color: "var(--text-muted)",
                      whiteSpace: "pre-wrap",
                      lineHeight: 1.8,
                    }}>
{`【AI自動売買 実証実験レポート】

開始から ${history.length}日目（取引日数 ${tradingDays}日）

■ 資産推移
  元本:     ${fmt(initialCapital)}円
  現在:     ${fmt(Math.round(currentCapital))}円
  累積損益: ${sign(Math.round(totalPnl))}円（${pct(totalPnlPct)}）

■ 取引成績
  総取引数: ${totalTrades}件
  勝率:     ${overallWinRate.toFixed(1)}%

戦略: 出来高急増（相対出来高1.5倍以上）× 価格上昇シグナル
銘柄: 東証250銘柄からAIが自動選別
モード: ペーパートレード（本番準備中）

#AI株 #自動売買 #デイトレード #実証実験`}
                    </pre>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ── 履歴タブ ── */}
          {tab === "all" && (
            <div className="rounded-xl overflow-hidden" style={{ border: "1px solid var(--border)" }}>
              {history.length === 0 ? (
                <div className="p-10 text-center" style={{ color: "var(--text-muted)" }}>
                  まだ記録がありません
                </div>
              ) : (
                <table style={{ width: "100%", fontSize: "0.8rem", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "var(--surface2)", color: "var(--text-muted)" }}>
                      {["日付", "損益", "残高", "取引", "勝率"].map(h => (
                        <th key={h} style={{ padding: "8px 12px", textAlign: "left", fontWeight: 600 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[...history].reverse().map((h, i) => (
                      <tr key={h.date} style={{
                        background: i % 2 === 0 ? "var(--surface)" : "var(--surface2)",
                        borderTop: "1px solid var(--border)",
                      }}>
                        <td style={{ padding: "7px 12px", color: "var(--text-muted)" }}>{h.date}</td>
                        <td style={{ padding: "7px 12px", fontWeight: 700,
                          color: h.daily_pnl >= 0 ? "var(--accent)" : "var(--red)" }}>
                          {sign(h.daily_pnl)}円
                        </td>
                        <td style={{ padding: "7px 12px" }}>{fmt(Math.round(h.capital))}円</td>
                        <td style={{ padding: "7px 12px" }}>{h.trade_count}件</td>
                        <td style={{ padding: "7px 12px" }}>
                          {h.trade_count > 0 ? `${h.win_rate_pct.toFixed(0)}%` : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </>
      )}

      <p className="mt-10 text-xs text-center" style={{ color: "var(--text-muted)" }}>
        <span className="micon" style={{ fontSize: "0.85rem" }}>info</span>
        {" "}投資アドバイスではありません。少額ペーパートレードの実証実験記録です。
      </p>
    </main>
  );
}

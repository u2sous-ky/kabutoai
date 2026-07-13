@AGENTS.md

# KabutoAI — 自律型AI株式リサーチ

バフェット思想×AIで日本株・米国株を5ステップ自律分析するサービス。StockScreen AI（探す）→ KabutoAI（深掘る）の連携が前提。

## スタック
- Next.js (App Router) / React / Recharts
- yahoo-finance2 v3（`new YahooFinance()` で初期化が必要）
- Groq API（llama-3.3-70b-versatile, streaming）/ Tavily API
- `.env.local`: GROQ_API_KEY / TAVILY_API_KEY（コミット禁止）

## 起動
- `npm run dev` — 開発サーバー（これまで http://localhost:4100 で運用）
- `npm run build && npm run start` — 本番確認
- デプロイ先（予定）: kabuto.teklife.jp（VPS 133.167.73.245）

## 主要ファイル
- `app/page.tsx` — ホーム（銘柄検索UI）
- `app/stock/[code]/page.tsx` — リサーチレポート（5ステップUI）
- `app/api/research/route.ts` — 自律リサーチAPI（streaming）
- `app/api/search/` — 銘柄検索API / `lib/jp-stocks.ts` — 日本株マスタ
- `app/daytrade/` — デイトレ画面
- `lib/yahoo-finance.ts` — 財務データ取得 / `lib/buffett-score.ts` — バフェットスコア（100点満点・堀/一貫性/バリュー/安全性 各25点）

## ルール
- リサーチ1回あたりのAPIコストは¥1以下を維持（Groq/Tavily無料枠前提の設計を崩さない）
- 5ステップ構成（財務→ニュース→競合→アナリスト→AI総括）を変える時は事前に相談

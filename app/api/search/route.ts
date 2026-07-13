import { NextRequest } from "next/server";
import { searchJPStocks } from "@/lib/jp-stocks";

const JAPANESE = /[　-鿿＀-￯]/;

type Suggestion = {
  code: string;   // URL用コード（7203 / AAPL）
  ticker: string; // Yahoo用ティッカー（7203.T / AAPL）
  name: string;
  market: "JP" | "US" | "OTHER";
  exchange?: string;
};

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 1) return Response.json([]);

  const results: Suggestion[] = [];

  // 日本語入力 → ローカル辞書
  if (JAPANESE.test(q) || /^\d+$/.test(q)) {
    const hits = searchJPStocks(q);
    for (const h of hits) {
      results.push({
        code: h.code,
        ticker: `${h.code}.T`,
        name: h.name,
        market: "JP",
        exchange: "東証",
      });
    }
  }

  // 英数字 → Yahoo Finance リアルタイム検索
  if (!JAPANESE.test(q) && q.length >= 2) {
    try {
      const YahooFinance = (await import("yahoo-finance2")).default;
      const yf = new YahooFinance({ suppressNotices: ["yahooSurvey"] });
      const res = await yf.search(q, { newsCount: 0 });

      for (const item of res.quotes.slice(0, 8)) {
        if (item.quoteType !== "EQUITY") continue;
        const symbol: string = (item as { symbol: string }).symbol;
        const name: string = (item as { shortname?: string; longname?: string }).shortname
          ?? (item as { longname?: string }).longname
          ?? symbol;
        const exchange: string = (item as { exchange?: string }).exchange ?? "";

        // JPX銘柄は4桁コードに変換
        const isJP = symbol.endsWith(".T");
        const code = isJP ? symbol.replace(".T", "") : symbol;
        const market: "JP" | "US" | "OTHER" = isJP ? "JP" : exchange.match(/^(NYQ|NMS|NGM|ASE|PCX)$/) ? "US" : "OTHER";

        if (market === "OTHER") continue;
        if (results.some((r) => r.code === code)) continue;

        results.push({ code, ticker: symbol, name, market, exchange: isJP ? "東証" : exchange });
      }
    } catch {
      // Yahoo Finance 失敗は無視
    }
  }

  return Response.json(results.slice(0, 6));
}

import { NextRequest } from "next/server";
import Groq from "groq-sdk";
import { fetchStockData, formatMarketCap, StockData } from "@/lib/yahoo-finance";
import { searchCompanyNews, searchStockCode } from "@/lib/tavily";
import { rateLimit } from "@/lib/rate-limit";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const VALID_CODE = /^[A-Z0-9]{1,10}(-[A-Z]{1,2})?$/;
// 鮮度が要る質問だけTavilyを呼ぶ（コスト規律: 不要な検索をしない）
const FRESH_RE = /株価|ニュース|最新|今日|昨日|上がっ|下がっ|材料|決算|業績|話題/;
// 銘柄コードを聞く質問（LLMの記憶は日本株コードを高確率で間違えるため、Web検索で裏取りする）
const CODE_RE = /(銘柄|証券|株)\s*(コード|code)|ティッカー|ticker/i;

const MAX_MESSAGES = 8;
const MAX_CONTENT_LEN = 600;

type ChatMessage = { role: "user" | "assistant"; content: string };

// lib/yahoo-finance.ts が roe/dividendYield/operatingMargin を%単位に変換済み
function num(v: number | null, suffix = "", d = 1): string {
  return v === null ? "N/A" : `${v.toFixed(d)}${suffix}`;
}

// 数字はYahoo Financeの確定値だけをAIに渡す（Tavilyの株価は古いスナップショットが混ざるため使わない）
function stockFacts(s: StockData): string {
  return [
    `銘柄: ${s.name}（${s.ticker}・${s.market === "JP" ? "日本株" : "米国株"}）`,
    `株価: ${s.price}${s.currency === "JPY" ? "円" : s.currency}（前日比 ${s.changePct > 0 ? "+" : ""}${num(s.changePct, "%", 2)}）`,
    `時価総額: ${formatMarketCap(s.marketCap, s.currency)}`,
    `PER: ${num(s.pe, "倍")} / PBR: ${num(s.pbr, "倍")} / ROE: ${num(s.roe, "%")}`,
    `配当利回り: ${num(s.dividendYield, "%")} / 営業利益率: ${num(s.operatingMargin, "%")}`,
    `セクター: ${s.sector ?? "N/A"}`,
  ].join("\n");
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`chat:${ip}`)) {
    return Response.json(
      { error: "リクエスト上限に達しました。1分後に再試行してください。" },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  let body: { messages?: unknown; code?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "invalid body" }, { status: 400 });
  }

  // 入力バリデーション
  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return Response.json({ error: "messages required" }, { status: 400 });
  }
  const messages: ChatMessage[] = body.messages
    .filter(
      (m): m is ChatMessage =>
        !!m &&
        typeof m === "object" &&
        ((m as ChatMessage).role === "user" || (m as ChatMessage).role === "assistant") &&
        typeof (m as ChatMessage).content === "string"
    )
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CONTENT_LEN) }));

  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return Response.json({ error: "last message must be user" }, { status: 400 });
  }

  const code =
    typeof body.code === "string" && VALID_CODE.test(body.code.toUpperCase())
      ? body.code.toUpperCase()
      : null;
  const lastUser = messages[messages.length - 1].content;

  // 数字係: Yahoo Finance（確定値）
  let stock: StockData | null = null;
  if (code) {
    try {
      stock = await fetchStockData(code);
    } catch {
      stock = null; // 取得失敗でもチャットは続行
    }
  }

  // コード係: 銘柄コードを聞かれたらWeb検索で裏取り（記憶で答えさせない）
  let codeContext = "";
  if (CODE_RE.test(lastUser)) {
    const companyName = lastUser
      .replace(/(の)?(株|銘柄|証券)?\s*(コード|code|ティッカー|ticker).*/i, "")
      .replace(/[？?！!\s]+$/g, "")
      .trim();
    if (companyName) {
      codeContext = await searchStockCode(companyName.slice(0, 40));
    }
  }

  // カンペ係: Tavily（鮮度キーワードがある時だけ・失敗は無視）
  let newsContext = "";
  if (FRESH_RE.test(lastUser)) {
    try {
      newsContext = await searchCompanyNews(
        stock ? stock.name : lastUser.slice(0, 40),
        stock ? stock.ticker : ""
      );
    } catch {
      newsContext = "";
    }
  }

  const systemPrompt = `あなたは株式リサーチサービス「KabutoAI」のAIコンシェルジュです。
バフェット流のバリュー投資を基本に、銘柄の探し方・指標の見方・リスク確認を手伝います。

回答ルール:
- 日本語で簡潔に。200文字以内を目安にする
- 株価・PER・ROEなどの数値は下の【確定データ】にあるものだけを使う。確定データに無い数値は推測で出さず、「銘柄ページ（検索から銘柄コードを入力）で最新データを確認できます」と案内する
- 銘柄コード・ティッカーは絶対に記憶から答えない。【コード検索結果】に複数ソースで一貫して現れるコードだけを答える。検索結果が無い・食い違う場合は「正確なコードを確認できませんでした」と正直に伝え、画面の検索ボックスで社名を検索するよう案内する
- 【参考ニュース】は鮮度が保証されないため、価格の数値ではなく話題・材料の把握にだけ使う
- 投資助言ではなく情報提供。最終判断はユーザー自身が行う前提で話す
${stock ? `\n【確定データ】(Yahoo Finance・取引所データ)\n${stockFacts(stock)}` : ""}
${codeContext ? `\n【コード検索結果】(Web検索)\n${codeContext.slice(0, 900)}` : ""}
${newsContext ? `\n【参考ニュース】(Tavily検索)\n${newsContext.slice(0, 800)}` : ""}`;

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "system", content: systemPrompt }, ...messages],
      max_tokens: 400,
      temperature: 0.7,
    });
    const reply = completion.choices[0]?.message?.content ?? "";
    return Response.json({ reply });
  } catch (e) {
    console.error("chat groq error:", e);
    return Response.json({ error: "AI応答の生成に失敗しました" }, { status: 500 });
  }
}

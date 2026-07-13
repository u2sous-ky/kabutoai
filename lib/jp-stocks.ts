export type StockEntry = {
  code: string;
  name: string;
  nameKana?: string;
  sector: string;
};

export const JP_STOCKS: StockEntry[] = [
  // 輸送機器
  { code: "7203", name: "トヨタ自動車", nameKana: "とよた toyota", sector: "輸送機器" },
  { code: "7267", name: "本田技研工業", nameKana: "ほんだ honda", sector: "輸送機器" },
  { code: "7201", name: "日産自動車", nameKana: "にっさん nissan", sector: "輸送機器" },
  { code: "7269", name: "スズキ", nameKana: "すずき suzuki", sector: "輸送機器" },
  { code: "7270", name: "SUBARU", nameKana: "すばる subaru", sector: "輸送機器" },
  { code: "7261", name: "マツダ", nameKana: "まつだ mazda", sector: "輸送機器" },
  { code: "7272", name: "ヤマハ発動機", nameKana: "やまは yamaha motor", sector: "輸送機器" },

  // 電気機器
  { code: "6758", name: "ソニーグループ", nameKana: "そにー sony", sector: "電気機器" },
  { code: "6861", name: "キーエンス", nameKana: "きーえんす keyence", sector: "電気機器" },
  { code: "6501", name: "日立製作所", nameKana: "ひたち hitachi", sector: "電気機器" },
  { code: "8035", name: "東京エレクトロン", nameKana: "とうきょうえれくとろん tel", sector: "電気機器" },
  { code: "6954", name: "ファナック", nameKana: "ふぁなっく fanuc", sector: "電気機器" },
  { code: "6702", name: "富士通", nameKana: "ふじつう fujitsu", sector: "電気機器" },
  { code: "6752", name: "パナソニック", nameKana: "ぱなそにっく panasonic", sector: "電気機器" },
  { code: "6971", name: "京セラ", nameKana: "きょうせら kyocera", sector: "電気機器" },
  { code: "7751", name: "キヤノン", nameKana: "きやのん canon", sector: "電気機器" },
  { code: "6723", name: "ルネサスエレクトロニクス", nameKana: "るねさす renesas", sector: "電気機器" },
  { code: "6594", name: "ニデック", nameKana: "にでっく nidec 日本電産", sector: "電気機器" },
  { code: "6762", name: "TDK", nameKana: "てぃーでぃーけー tdk", sector: "電気機器" },
  { code: "6981", name: "村田製作所", nameKana: "むらた murata", sector: "電気機器" },
  { code: "6753", name: "シャープ", nameKana: "しゃーぷ sharp", sector: "電気機器" },
  { code: "6952", name: "カシオ計算機", nameKana: "かしお casio", sector: "電気機器" },
  { code: "6502", name: "東芝", nameKana: "とうしば toshiba", sector: "電気機器" },
  { code: "6770", name: "アルプスアルパイン", nameKana: "あるぷす alps alpine", sector: "電気機器" },

  // 情報通信
  { code: "9984", name: "ソフトバンクグループ", nameKana: "そふとばんく softbank sbg", sector: "情報通信" },
  { code: "9432", name: "日本電信電話", nameKana: "にほんでんしんでんわ ntt", sector: "情報通信" },
  { code: "9433", name: "KDDI", nameKana: "けーでぃーでぃーあい au", sector: "情報通信" },
  { code: "9434", name: "ソフトバンク", nameKana: "そふとばんく softbank", sector: "情報通信" },
  { code: "9613", name: "NTTデータ", nameKana: "えぬてぃーてぃーでーた ntt data", sector: "情報通信" },
  { code: "4751", name: "サイバーエージェント", nameKana: "さいばーえーじぇんと cyberagent", sector: "情報通信" },
  { code: "4385", name: "メルカリ", nameKana: "めるかり mercari", sector: "情報通信" },

  // 銀行業
  { code: "8306", name: "三菱UFJフィナンシャル", nameKana: "みつびし mufg 三菱", sector: "銀行業" },
  { code: "8316", name: "三井住友フィナンシャル", nameKana: "みつい smbc smfg 三井", sector: "銀行業" },
  { code: "8411", name: "みずほフィナンシャル", nameKana: "みずほ mizuho", sector: "銀行業" },
  { code: "8354", name: "ふくおかフィナンシャル", nameKana: "ふくおか fukuoka", sector: "銀行業" },
  { code: "8604", name: "野村ホールディングス", nameKana: "のむら nomura", sector: "証券業" },
  { code: "8473", name: "SBIホールディングス", nameKana: "えすびーあい sbi", sector: "証券業" },

  // 医薬品
  { code: "4519", name: "中外製薬", nameKana: "ちゅうがいせいやく chugai 中外", sector: "医薬品" },
  { code: "4502", name: "武田薬品工業", nameKana: "たけだやくひん takeda 武田", sector: "医薬品" },
  { code: "4503", name: "アステラス製薬", nameKana: "あすてらす astellas", sector: "医薬品" },
  { code: "4568", name: "第一三共", nameKana: "だいいちさんきょう daiichi sankyo 第一", sector: "医薬品" },
  { code: "4523", name: "エーザイ", nameKana: "えーざい eisai", sector: "医薬品" },
  { code: "4528", name: "小野薬品工業", nameKana: "おのやくひん ono 小野", sector: "医薬品" },
  { code: "4578", name: "大塚ホールディングス", nameKana: "おおつか otsuka 大塚", sector: "医薬品" },

  // 小売業・サービス
  { code: "9983", name: "ファーストリテイリング", nameKana: "ふぁーすとりてーりんぐ ユニクロ uniqlo", sector: "小売業" },
  { code: "3382", name: "セブン＆アイ", nameKana: "せぶんあんどあい 7eleven seven セブン", sector: "小売業" },
  { code: "8267", name: "イオン", nameKana: "いおん aeon", sector: "小売業" },
  { code: "3099", name: "三越伊勢丹", nameKana: "みつこしいせたん isetan mitsukoshi 三越", sector: "小売業" },
  { code: "6098", name: "リクルートホールディングス", nameKana: "りくるーと recruit", sector: "サービス業" },
  { code: "4661", name: "オリエンタルランド", nameKana: "おりえんたるらんど tdr disney ディズニー", sector: "サービス業" },
  { code: "9735", name: "セコム", nameKana: "せこむ secom", sector: "サービス業" },
  { code: "9064", name: "ヤマトホールディングス", nameKana: "やまと yamato クロネコ", sector: "陸運業" },

  // その他製品
  { code: "7974", name: "任天堂", nameKana: "にんてんどう nintendo", sector: "その他製品" },
  { code: "7832", name: "バンダイナムコ", nameKana: "ばんだいなむこ bandai namco", sector: "その他製品" },
  { code: "7731", name: "ニコン", nameKana: "にこん nikon", sector: "精密機器" },
  { code: "4543", name: "テルモ", nameKana: "てるも terumo", sector: "精密機器" },
  { code: "7741", name: "HOYA", nameKana: "ほや hoya", sector: "精密機器" },

  // 機械
  { code: "6367", name: "ダイキン工業", nameKana: "だいきん daikin", sector: "機械" },
  { code: "7011", name: "三菱重工業", nameKana: "みつびしじゅうこう mhi 三菱重工", sector: "機械" },
  { code: "6326", name: "クボタ", nameKana: "くぼた kubota", sector: "機械" },
  { code: "6301", name: "小松製作所", nameKana: "こまつ komatsu", sector: "機械" },

  // 化学・素材
  { code: "4063", name: "信越化学工業", nameKana: "しんえつかがく shin-etsu 信越", sector: "化学" },
  { code: "4911", name: "資生堂", nameKana: "しせいどう shiseido", sector: "化学" },
  { code: "3407", name: "旭化成", nameKana: "あさひかせい asahi kasei 旭", sector: "化学" },
  { code: "4005", name: "住友化学", nameKana: "すみともかがく sumitomo chemical 住友", sector: "化学" },
  { code: "5201", name: "AGC", nameKana: "えーじーしー agc 旭硝子", sector: "ガラス・土石" },
  { code: "5401", name: "日本製鉄", nameKana: "にほんせいてつ nippon steel 新日鉄", sector: "鉄鋼" },
  { code: "5713", name: "住友金属鉱山", nameKana: "すみとも sumitomo metal mining 住友金属", sector: "非鉄金属" },

  // 食料品
  { code: "2802", name: "味の素", nameKana: "あじのもと ajinomoto 味の素", sector: "食料品" },
  { code: "2914", name: "日本たばこ産業", nameKana: "にほんたばこ jt", sector: "食料品" },
  { code: "2503", name: "キリンホールディングス", nameKana: "きりん kirin", sector: "食料品" },
  { code: "2502", name: "アサヒグループ", nameKana: "あさひ asahi アサヒビール", sector: "食料品" },
  { code: "2587", name: "サントリー食品", nameKana: "さんとりー suntory", sector: "食料品" },
  { code: "2282", name: "日本ハム", nameKana: "にほんはむ nippon ham", sector: "食料品" },

  // 不動産・インフラ
  { code: "8801", name: "三井不動産", nameKana: "みつい mitsui fudosan 三井不動産", sector: "不動産業" },
  { code: "8802", name: "三菱地所", nameKana: "みつびしじしょ mitsubishi estate 三菱地所 三菱", sector: "不動産業" },
  { code: "9020", name: "東日本旅客鉄道", nameKana: "ひがしにほんりょかくてつどう jr東日本 jr east", sector: "陸運業" },
  { code: "9022", name: "東海旅客鉄道", nameKana: "とうかいりょかくてつどう jrとうかい jr東海 jr central", sector: "陸運業" },
  { code: "9001", name: "東武鉄道", nameKana: "とうぶてつどう tobu", sector: "陸運業" },
  { code: "9531", name: "東京瓦斯", nameKana: "とうきょうがす tokyo gas 東京ガス", sector: "電気・ガス業" },
  { code: "9501", name: "東京電力", nameKana: "とうきょうでんりょく tepco", sector: "電気・ガス業" },
  { code: "9503", name: "関西電力", nameKana: "かんさいでんりょく kepco", sector: "電気・ガス業" },

  // 商社
  { code: "8001", name: "伊藤忠商事", nameKana: "いとうちゅうしょうじ itochu 伊藤忠", sector: "卸売業" },
  { code: "8031", name: "三井物産", nameKana: "みついぶっさん mitsui bussan 三井物産 三井", sector: "卸売業" },
  { code: "8058", name: "三菱商事", nameKana: "みつびししょうじ mitsubishi corp 三菱商事 三菱", sector: "卸売業" },
  { code: "8053", name: "住友商事", nameKana: "すみともしょうじ sumitomo corp 住友商事 住友", sector: "卸売業" },
  { code: "8002", name: "丸紅", nameKana: "まるべに marubeni", sector: "卸売業" },
  { code: "8015", name: "豊田通商", nameKana: "とよたつうしょう toyota tsusho 豊田通商 豊田", sector: "卸売業" },

  // 富士フイルム系・その他
  { code: "4901", name: "富士フイルム", nameKana: "ふじふいるむ fujifilm 富士", sector: "化学" },
  { code: "9684", name: "スクウェア・エニックス", nameKana: "すくえあえにっくす square enix", sector: "情報通信" },
  { code: "3659", name: "ネクソン", nameKana: "ねくそん nexon", sector: "情報通信" },
  { code: "2432", name: "DeNA", nameKana: "でな dena", sector: "情報通信" },
];

export function searchJPStocks(query: string): StockEntry[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return JP_STOCKS.filter(
    (s) =>
      s.name.includes(query) ||
      s.code.startsWith(q) ||
      (s.nameKana && s.nameKana.toLowerCase().includes(q))
  ).slice(0, 6);
}

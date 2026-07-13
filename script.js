/* ===== 星読み占い ===== */

/* --- シード付き乱数（同じ入力・同じ日は同じ結果） --- */
function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function seededRandom(seedStr) {
  return mulberry32(hashString(seedStr));
}
function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}
function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}
function starHtml(n) {
  let s = "";
  for (let i = 0; i < 5; i++) s += i < n ? "★" : '<span class="off">★</span>';
  return `<span class="stars">${s}</span>`;
}

/* --- タブ切り替え --- */
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(tab.dataset.tab).classList.add("active");
  });
});

/* ===== 今日の運勢 ===== */
const CATEGORIES = [
  { key: "総合運", advice: ["直感を信じて行動すると吉。", "焦らずマイペースが幸運の鍵。", "新しい出会いに恵まれそう。", "いつも通りが一番の安定日。", "小さな挑戦が大きな実りに。"] },
  { key: "恋愛運", advice: ["素直な気持ちを伝えてみて。", "相手のペースを尊重すると◎。", "偶然の再会がありそう。", "笑顔がいつも以上に魅力的に。", "連絡はこちらから一歩踏み出して。"] },
  { key: "仕事運", advice: ["丁寧な確認がミスを防ぎます。", "アイデアが評価されるとき。", "周囲との連携が成功を呼ぶ。", "コツコツの積み重ねが実る日。", "新しい役割にチャンスあり。"] },
  { key: "金運", advice: ["衝動買いは控えめに。", "思わぬ臨時収入の予感。", "投資より貯蓄が吉。", "自分へのご褒美はほどほどに。", "節約が未来の安心に。"] },
  { key: "健康運", advice: ["水分をしっかり摂って。", "軽い運動で心も軽やかに。", "早めの睡眠が運気アップ。", "深呼吸でリセットを。", "温かい食事で英気を養って。"] },
];
const LUCKY_COLORS = ["ゴールド", "スカイブルー", "コーラルピンク", "ラベンダー", "エメラルドグリーン", "パールホワイト", "サンオレンジ", "ロイヤルブルー", "チェリーレッド", "ミントグリーン"];
const LUCKY_ITEMS = ["手帳", "イヤホン", "ハンカチ", "観葉植物", "マグカップ", "腕時計", "キャンドル", "文庫本", "お守り", "リップクリーム", "水筒", "ノート"];
const LUCKY_FOODS = ["おにぎり", "サラダ", "チョコレート", "味噌汁", "フルーツ", "パスタ", "お茶", "カレー", "ヨーグルト", "焼き魚"];

document.getElementById("dailyForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("dailyName").value.trim() || "あなた";
  const birth = document.getElementById("dailyBirth").value || "unknown";
  const rng = seededRandom(`daily|${name}|${birth}|${todayKey()}`);

  const overall = 2 + Math.floor(rng() * 4); // 2-5
  let rows = "";
  CATEGORIES.forEach((c, i) => {
    const score = i === 0 ? overall : 1 + Math.floor(rng() * 5);
    const advice = pick(rng, c.advice);
    rows += `<div class="fortune-row"><span class="label">${c.key} ${starHtml(score)}</span></div>
             <p style="font-size:0.9rem;color:var(--muted);margin:0.2rem 0 0.6rem;">${advice}</p>`;
  });

  const headline = overall >= 5 ? "絶好調！" : overall >= 4 ? "好調な一日" : overall >= 3 ? "穏やかな日" : "無理せずゆっくり";

  document.getElementById("dailyResult").innerHTML = `
    <p style="text-align:center;color:var(--muted);">${name} さんの ${todayKey()} の運勢</p>
    <div class="headline">${headline}</div>
    ${rows}
    <div class="lucky">
      <span class="chip">🎨 ${pick(rng, LUCKY_COLORS)}</span>
      <span class="chip">🎁 ${pick(rng, LUCKY_ITEMS)}</span>
      <span class="chip">🍀 ${pick(rng, LUCKY_FOODS)}</span>
      <span class="chip">🔢 ラッキーナンバー ${1 + Math.floor(rng() * 9)}</span>
    </div>`;
  const r = document.getElementById("dailyResult");
  r.hidden = false;
  r.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

/* ===== おみくじ ===== */
const OMIKUJI = [
  { name: "大吉", w: 8, msg: "願い事は叶うでしょう。積極的な行動が幸運を引き寄せます。" },
  { name: "中吉", w: 15, msg: "順調に物事が進みます。感謝の気持ちを忘れずに。" },
  { name: "小吉", w: 18, msg: "小さな幸せが訪れます。焦らず着実に進みましょう。" },
  { name: "吉", w: 22, msg: "落ち着いて過ごせば、良い流れがやってきます。" },
  { name: "末吉", w: 20, msg: "後半に運気が上向きます。今は準備の時。" },
  { name: "凶", w: 12, msg: "慎重さが大切な日。無理せず休むことも大切です。" },
  { name: "大凶", w: 5, msg: "こんな日もあります。ここから運気は上がる一方。焦らずに。" },
];
function weightedPick(rng, items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = rng() * total;
  for (const it of items) { if ((r -= it.w) < 0) return it; }
  return items[items.length - 1];
}
document.getElementById("omikujiBtn").addEventListener("click", () => {
  const box = document.getElementById("omikujiBox");
  box.classList.remove("shake");
  void box.offsetWidth;
  box.classList.add("shake");
  const rng = seededRandom(`omikuji|${todayKey()}|${Date.now()}|${Math.random()}`);
  const o = weightedPick(rng, OMIKUJI);
  const advForm = pick(rng, [
    { l: "願望", v: "焦らなければ叶う" }, { l: "恋愛", v: "待つより動くが吉" },
    { l: "仕事", v: "誠実さが実を結ぶ" }, { l: "旅行", v: "近場が楽しい" },
  ]);
  setTimeout(() => {
    const el = document.getElementById("omikujiResult");
    el.innerHTML = `<div class="headline">${o.name}</div>
      <p style="text-align:center;">${o.msg}</p>
      <div class="fortune-row"><span class="label">${advForm.l}</span><span>${advForm.v}</span></div>`;
    el.hidden = false;
    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, 550);
});

/* ===== タロット ===== */
const TAROT = [
  { name: "愚者", emoji: "🃏", up: "自由と新たな出発。恐れず一歩を踏み出して。", rev: "無計画に注意。準備を整えてから動きましょう。" },
  { name: "魔術師", emoji: "🎩", up: "才能が開花するとき。可能性は無限大。", rev: "力の空回り。目的を見失わないで。" },
  { name: "女教皇", emoji: "🌙", up: "直感が冴える日。内なる声に耳を傾けて。", rev: "感情的になりがち。冷静さを取り戻して。" },
  { name: "女帝", emoji: "👑", up: "豊かさと愛情。周囲との調和が幸運を呼ぶ。", rev: "甘えすぎに注意。自立の意識を。" },
  { name: "皇帝", emoji: "🏛️", up: "リーダーシップが吉。責任を持って進めば成功。", rev: "頑固さが裏目に。柔軟さも大切に。" },
  { name: "恋人", emoji: "💕", up: "素敵な出会いや選択のとき。心の声に従って。", rev: "迷いや誘惑に注意。優先順位を明確に。" },
  { name: "運命の輪", emoji: "☸️", up: "転機が訪れる。流れに乗れば運が開けます。", rev: "タイミングを待つとき。焦りは禁物。" },
  { name: "力", emoji: "🦁", up: "内なる強さで困難を乗り越えられます。", rev: "自信喪失に注意。小さな成功を積み重ねて。" },
  { name: "隠者", emoji: "🕯️", up: "内省のとき。一人の時間が答えをくれます。", rev: "孤立しすぎに注意。人との繋がりも大切に。" },
  { name: "星", emoji: "⭐", up: "希望と癒し。願いが叶う兆し。前を向いて。", rev: "少しの落胆。焦らず希望を持ち続けて。" },
  { name: "太陽", emoji: "☀️", up: "大成功と喜び。すべてが good な最高の日。", rev: "喜びは少し先。前向きさを保って。" },
  { name: "世界", emoji: "🌍", up: "完成と達成。物事が理想的にまとまります。", rev: "あと一歩。最後の詰めを丁寧に。" },
];
document.getElementById("tarotBtn").addEventListener("click", () => {
  const card = document.getElementById("tarotCard");
  card.classList.remove("flip");
  void card.offsetWidth;
  card.classList.add("flip");
  const rng = seededRandom(`tarot|${todayKey()}|${Date.now()}|${Math.random()}`);
  const t = pick(rng, TAROT);
  const reversed = rng() < 0.4;
  setTimeout(() => {
    card.className = "tarot-card tarot-face" + (reversed ? " reversed" : "");
    card.innerHTML = `<div class="inner"><span>${t.emoji}</span><span class="tname">${t.name}</span></div>`;
    const el = document.getElementById("tarotResult");
    el.innerHTML = `<div class="headline" style="font-size:1.5rem;">${t.name}（${reversed ? "逆位置" : "正位置"}）</div>
      <p style="text-align:center;">${reversed ? t.rev : t.up}</p>`;
    el.hidden = false;
    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, 350);
});

/* ===== 星座占い ===== */
const ZODIAC = [
  { name: "牡羊座", sym: "♈", date: "3/21-4/19" }, { name: "牡牛座", sym: "♉", date: "4/20-5/20" },
  { name: "双子座", sym: "♊", date: "5/21-6/21" }, { name: "蟹座", sym: "♋", date: "6/22-7/22" },
  { name: "獅子座", sym: "♌", date: "7/23-8/22" }, { name: "乙女座", sym: "♍", date: "8/23-9/22" },
  { name: "天秤座", sym: "♎", date: "9/23-10/23" }, { name: "蠍座", sym: "♏", date: "10/24-11/22" },
  { name: "射手座", sym: "♐", date: "11/23-12/21" }, { name: "山羊座", sym: "♑", date: "12/22-1/19" },
  { name: "水瓶座", sym: "♒", date: "1/20-2/18" }, { name: "魚座", sym: "♓", date: "2/19-3/20" },
];
const ZODIAC_MSG = [
  "今日はあなたが主役。自信を持って進みましょう。",
  "人との縁が幸運を運びます。笑顔を大切に。",
  "新しいことに挑戦するのに最適な日。",
  "ゆったり過ごすことで運気が整います。",
  "努力が実を結ぶ予感。あと少しの頑張りを。",
  "直感が冴える日。ひらめきを信じて。",
  "感謝の気持ちが幸運の連鎖を生みます。",
  "小さな幸せに気づけると心が満たされます。",
  "焦らずマイペースが今日の吉。",
  "周囲のサポートに恵まれるとき。素直に頼って。",
  "金運に嬉しい動きがありそう。",
  "健康と休息を意識するとすべてが好転します。",
];

function buildZodiacRanking() {
  const rng = seededRandom(`zodiac|${todayKey()}`);
  const order = ZODIAC.map((z, i) => ({ i, r: rng() })).sort((a, b) => a.r - b.r);
  const rankOf = {};
  order.forEach((o, rank) => (rankOf[o.i] = rank + 1));
  return rankOf;
}

const zodiacGrid = document.getElementById("zodiacGrid");
ZODIAC.forEach((z, i) => {
  const div = document.createElement("div");
  div.className = "zodiac-item";
  div.innerHTML = `<span class="zsymbol">${z.sym}</span>${z.name}<span class="zdate">${z.date}</span>`;
  div.addEventListener("click", () => {
    document.querySelectorAll(".zodiac-item").forEach((el) => el.classList.remove("selected"));
    div.classList.add("selected");
    const rankOf = buildZodiacRanking();
    const rank = rankOf[i];
    const rng = seededRandom(`zodiacmsg|${z.name}|${todayKey()}`);
    const stars = rank <= 2 ? 5 : rank <= 5 ? 4 : rank <= 8 ? 3 : rank <= 10 ? 2 : 1;
    const el = document.getElementById("zodiacResult");
    el.innerHTML = `
      <p style="text-align:center;color:var(--muted);">${z.sym} ${z.name}（${z.date}）</p>
      <span class="rank-badge">今日の運勢 ${rank}位 / 12</span>
      <p style="text-align:center;margin-top:0.4rem;">${starHtml(stars)}</p>
      <p style="text-align:center;margin-top:0.8rem;">${pick(rng, ZODIAC_MSG)}</p>
      <div class="lucky" style="justify-content:center;">
        <span class="chip">🎨 ${pick(rng, LUCKY_COLORS)}</span>
        <span class="chip">🍀 ${pick(rng, LUCKY_FOODS)}</span>
      </div>`;
    el.hidden = false;
  });
  zodiacGrid.appendChild(div);
});

/* ===== 星の背景生成 ===== */
(function makeStars() {
  const bg = document.getElementById("starsBg");
  const n = 60;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("div");
    s.className = "star";
    const size = Math.random() * 2 + 1;
    s.style.width = s.style.height = size + "px";
    s.style.left = Math.random() * 100 + "%";
    s.style.top = Math.random() * 100 + "%";
    s.style.animationDelay = Math.random() * 3 + "s";
    bg.appendChild(s);
  }
})();

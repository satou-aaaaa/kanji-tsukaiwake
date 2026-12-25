// 漢字つかいわけの問題を作る（ブラウザと node の両方で使う）。
// 中身は、文化審議会国語分科会「「異字同訓」の漢字の使い分け例（報告）」（平成26年2月21日）に書いてあることだけ（2026-11-17 に読んだ。要点は共有フォルダ games/kanji-tsukaiwake-research.md）。
// 1問は、報告の用例の文で、同じ訓の漢字のうち正しいものを選ぶ。正解したら2段目「この字は、どんな意味？」を、同じ訓の字の意味（報告の書き方のまま）から選ぶ。
// 報告が「どちらも使える」とする用例（日が昇る／上る・魚をとる・知識を身につける・ビデオに写る／映る・差し替える など）は問題にしない。
// 文に答えの漢字そのものが入る用例（写真を写す・容量を量る など）も、答えが見えてしまうので使わない。
// 乱数 R は呼ぶ回数が毎回同じになるように使う（sort の比較の中では引かない）。同じ tag なら、どの端末でも同じ問題になる。
// KINDS・文の並びは最後に足すだけにする（並べ替え・削除をすると過去の日の問題が変わる）。
(function (root) {
  "use strict";
  const LV = ["やさしい", "ふつう", "むずかしい"];

  // 出典（画面の「なぜ」に出す）
  const SRC = {
    rep: ["文化審議会国語分科会「「異字同訓」の漢字の使い分け例（報告）」（平成26年2月21日）", "https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/ijidokun_140221.pdf"],
  };
  const MEDIA = { bun: "短い文" };

  // 同じ訓のなかま。字ごとに [ローマ字, 漢字, 報告の意味の書き方, 難しさ, 文（[ ] の中が答えの書き方。先頭の1字が漢字で、あとは送りがな）]
  const SETS = [
    ["au", "あう", [
      ["kai", "会", "主に人と人が顔を合わせる。", 0, ["客と[会う]時刻。", "人に[会い]に行く。"]],
      ["go", "合", "一致する。調和する。互いにする。", 0, ["意見が[合う]。", "答えが[合う]。"]],
      ["sou", "遭", "思わぬことや好ましくない出来事に出くわす。", 1, ["災難に[遭う]。", "にわか雨に[遭う]。", "思い掛けない反対に[遭う]。"]],
    ]],
    ["akeru", "あける", [
      ["mei", "明", "目が見えるようになる。期間が終わる。遮っていたものがなくなる。", 0, ["夜が[明ける]。", "年が[明ける]。", "喪が[明ける]。"]],
      ["kuu", "空", "からになる。", 1, ["家を[空ける]。", "時間を[空ける]。"]],
      ["kai", "開", "ひらく。", 0, ["店を[開ける]。", "窓を[開ける]。"]],
    ]],
    ["atsui", "あつい", [
      ["netsu", "熱", "温度がとても高く感じられる。感情が高ぶる。", 0, ["お茶が[熱くて]飲めない。", "[熱い]湯。", "[熱い]思い。"]],
      ["sho", "暑", "不快になるくらい気温が高い。", 0, ["今年の夏は[暑い]。", "[暑い]部屋。"]],
    ]],
    ["hayai", "はやい", [
      ["sou", "早", "時期や時刻が前である。時間が短い。予定よりも前になる。", 0, ["時期が[早い]。", "[早く]起きる。"]],
      ["soku", "速", "スピードがある。速度が上がる。", 0, ["流れが[速い]。", "投手の球が[速い]。", "テンポが[速い]。"]],
    ]],
    ["miru", "みる", [
      ["ken", "見", "眺める。調べる。世話する。", 0, ["遠くの景色を[見る]。", "面倒を[見る]。"]],
      ["shin", "診", "診察する。", 0, ["患者を[診る]。", "脈を[診る]。", "医者に[診て]もらう。"]],
    ]],
    ["noboru", "のぼる", [
      ["jou", "上", "上方に向かう。達する。取り上げられる。", 0, ["階段を[上る]。", "話題に[上る]。", "損害が1億円に[上る]。"]],
      ["tou", "登", "自らの力で高い所へと移動する。", 0, ["山に[登る]。", "木に[登る]。", "演壇に[登る]。"]],
      ["shou", "昇", "一気に高く上がる。", 1, ["高い位に[昇る]。"]],
    ]],
    ["utsusu", "うつす", [
      ["sha", "写", "そのとおりに書く。画像として残す。透ける。", 1, ["書類を[写す]。"]],
      ["ei", "映", "画像を再生する。投影する。反映する。印象を与える。", 1, ["スクリーンに[映す]。", "壁に影が[映る|うつる]。"]],
    ]],
    ["koeru", "こえる", [
      ["etsu", "越", "ある場所・地点・時を過ぎて，その先に進む。", 1, ["県境を[越える]。", "峠を[越す|こす]。", "年を[越す|こす]。"]],
      ["chou", "超", "ある基準・範囲・程度を上回る。", 1, ["人間の能力を[超える]。", "10万円を[超える]額。", "想定を[超える]大きな災害。"]],
    ]],
    ["tsuku", "つく", [
      ["fu", "付", "付着する。加わる。意識などを働かせる。", 1, ["墨が顔に[付く]。", "名前を[付ける|つける]。", "気を[付ける|つける]。"]],
      ["chaku", "着", "達する。ある場所を占める。着る。", 1, ["東京に[着く]。", "席に[着く]。", "衣服を身に[着ける|つける]。"]],
      ["shuu", "就", "仕事や役職，ある状況などに身を置く。", 1, ["職に[就く]。", "帰路に[就く]。", "眠りに[就く]。"]],
    ]],
    ["susumeru", "すすめる", [
      ["shin", "進", "前や先に動かす。物事を進行させる。", 1, ["前へ[進める]。", "交渉を[進める]。"]],
      ["kan", "勧", "そうするように働き掛ける。", 1, ["入会を[勧める]。", "読書を[勧める]。", "辞任を[勧める]。"]],
      ["sen", "薦", "推薦する。", 1, ["候補者として[薦める]。", "良書を[薦める]。"]],
    ]],
    ["utsu", "うつ", [
      ["da", "打", "強く当てる。たたく。あることを行う。", 1, ["くぎを[打つ]。", "電報を[打つ]。", "碁を[打つ]。"]],
      ["tou", "討", "相手を攻め滅ぼす。", 1, ["賊を[討つ]。", "あだを[討つ]。"]],
      ["geki", "撃", "鉄砲などで射撃する。", 1, ["拳銃を[撃つ]。", "敵を迎え[撃つ]。"]],
    ]],
    ["majiru", "まじる", [
      ["kou", "交", "主に，元の素材が判別できる形で一緒になる。", 1, ["白髪[交じり|まじり]。", "子供たちに[交ざって|まざって]遊ぶ。", "カードを[交ぜる|まぜる]。"]],
      ["kon", "混", "主に，元の素材が判別できない形で一緒になる。", 1, ["酒に水が[混ざる|まざる]。", "異物が[混じる]。", "コーヒーにミルクを[混ぜる|まぜる]。"]],
    ]],
    ["tsutomeru", "つとめる", [
      ["kin", "勤", "給料をもらって仕事をする。仏事を行う。", 1, ["銀行に[勤める]。", "法事を[勤める]。"]],
      ["mu", "務", "役目や任務を果たす。", 1, ["議長を[務める]。", "親の[務め|つとめ]を果たす。"]],
      ["do", "努", "力を尽くす。努力する。", 1, ["完成に[努める]。", "解決に[努める]。"]],
    ]],
    ["arawasu", "あらわす", [
      ["hyou", "表", "思いが外に出る。表現する。表に出る。", 1, ["喜びを顔に[表す]。", "言葉に[表す]。", "甘えが態度に[表れる|あらわれる|-著]。"]],
      ["gen", "現", "隠れていたものが見えるようになる。", 1, ["姿を[現す]。", "本性を[現す]。"]],
      ["cho", "著", "本などを書いて世に出す。", 1, ["書物を[著す]。"]],
    ]],
    ["osameru", "おさめる", [
      ["shuu", "収", "中に入る。収束する。手に入れる。良い結果を得る。", 2, ["目録に[収める]。", "成功を[収める]。"]],
      ["nou", "納", "あるべきところに落ち着く。とどめる。引き渡す。終わりにする。", 2, ["税を[納める]。", "注文の品を[納める]。"]],
      ["ji", "治", "問題のない状態になる。統治する。", 2, ["領地を[治める]。", "痛みが[治まる|おさまる]。", "国内がよく[治まる|おさまる]。"]],
      ["shuu2", "修", "人格や行いを立派にする。身に付ける。", 2, ["身を[修める]。", "学を[修める]。", "ラテン語を[修める]。"]],
    ]],
    ["kaeru", "かえる", [
      ["hen", "変", "前と異なる状態になる。", 2, ["形を[変える]。", "顔色を[変える]。"]],
      ["kan", "換", "物と物を交換する。", 2, ["物を金に[換える]。", "電車を乗り[換える]。", "名義を書き[換える]。"]],
      ["tai", "替", "新しく別のものにする。", 2, ["頭を切り[替える]。", "クラス[替え|かえ]をする。"]],
      ["dai", "代", "ある役割を別のものにさせる。", 2, ["投手を[代える]。", "書面をもって挨拶に[代える]。", "身[代わり|かわり]になる。"]],
    ]],
    ["kiku", "きく", [
      ["bun", "聞", "音が耳に入る。受け入れる。問う。嗅ぐ。", 2, ["話し声を[聞く]。", "親の言うことを[聞く]。"]],
      ["chou", "聴", "身を入れて耳を傾けて聞く。", 2, ["音楽を[聴く]。", "恩師の最終講義を[聴く]。", "国民の声を[聴く]。"]],
      ["ri", "利", "十分に働く。可能である。", 2, ["左手が[利く]。", "目が[利く]。", "機転が[利く]。"]],
      ["kou", "効", "効果・効能が表れる。", 2, ["薬が[効く]。", "宣伝が[効く]。"]],
    ]],
    ["sasu", "さす", [
      ["sa", "差", "挟み込む。かざす。注ぐ。生じる。", 2, ["傘を[差す]。", "目薬を[差す]。", "嫌気が[差す]。"]],
      ["shi", "指", "方向・事物などを明らかに示す。", 2, ["目的地を[指して]進む。", "名[指し]をする。", "[指し]示す。"]],
      ["shi2", "刺", "とがった物を突き入れる。刺激を与える。野球でアウトにする。", 2, ["針を[刺す]。", "蜂に[刺される]。"]],
      ["sou", "挿", "細長い物を中に入れる。", 2, ["花瓶に花を[挿す]。"]],
    ]],
    ["toru", "とる", [
      ["shu", "取", "手で持つ。手に入れる。書き記す。つながる。除く。", 2, ["資格を[取る]。", "メモを[取る]。", "疲れを[取る]。"]],
      ["sai", "採", "採取する。採用する。採決する。", 2, ["きのこを[採る]。", "新入社員を[採る]。", "会議で決を[採る]。"]],
      ["shitsu", "執", "手に持って使う。役目として事に当たる。", 2, ["筆を[執る]。", "指揮を[執る]。"]],
      ["ho", "捕", "つかまえる。", 2, ["ねずみを[捕る]。", "鯨を[捕る]。", "外野フライを[捕る]。"]],
      ["satsu", "撮", "撮影する。", 2, ["写真を[撮る]。", "映画を[撮る]。"]],
    ]],
    ["hakaru", "はかる", [
      ["to", "図", "あることが実現するように企てる。", 2, ["合理化を[図る]。", "解決を[図る]。", "便宜を[図る]。"]],
      ["kei", "計", "時間や数などを数える。考える。", 2, ["時間を[計る]。", "タイミングを[計る]。"]],
      ["soku", "測", "長さ・高さ・深さ・広さ・程度を調べる。推測する。", 2, ["距離を[測る]。", "水深を[測る]。"]],
      ["ryou", "量", "重さ・容積を調べる。推量する。", 2, ["重さを[量る]。", "心中を推し[量る]。"]],
      ["bou", "謀", "良くない事をたくらむ。", 2, ["暗殺を[謀る]。", "悪事を[謀る]。"]],
      ["shi", "諮", "ある問題について意見を聞く。", 2, ["審議会に[諮る]。", "議案を委員会に[諮る]。"]],
    ]],
  ];

  // part:ri:begin（shared-workflows の template/parts/data/ri.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  const ri = (R, a, b) => a + Math.floor(R() * (b - a + 1));
  // part:ri:end
  // part:shuffle:begin（shared-workflows の template/parts/data/shuffle.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function shuffle(R, a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = ri(R, 0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  // part:shuffle:end
  // part:pickN:begin（shared-workflows の template/parts/data/pickN.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function pickN(R, a, n) { return shuffle(R, a).slice(0, n); }
  // part:pickN:end
  // [字送りがな|読み|-使わない字]：読みは、なかまの訓と形がちがう語（越す・表れる など）だけ書く。使わない字は、その送りがなでは語にならない字（著れる など。kanji-tsukaiwake #1 の CodeRabbit）
  const parse = (s) => { const m = /^(.*)\[(.)([^\]|]*)(?:\|([^\]|-][^\]|]*))?(?:\|-([^\]]*))?\](.*)$/.exec(s); return { pre: m[1], kanji: m[2], okuri: m[3], yomi: m[4] || "", ng: m[5] || "", post: m[6] }; };

  // 2段目「この字は、どんな意味？」の札（同じ訓のなかまだけを出す）
  const GROUPS = {}, GRP_WHY = {};
  // 選び肢：同じ訓の字が4つ以上あるとき、やさしい・ふつうは答えとほかから2つ、むずかしいは答えとほかから3つ
  function lvl(set, me, old, all) {
    return (R, lv, tag) => {
      // 日付の問題（種類|日付:d0 など）は、NEW_FROM より前の日なら、足す前の文だけから選ぶ（過去の日の問題を変えない）
      const dm = /\|(\d{4}-\d{2}-\d{2}):[dh]\d/.exec(String(tag || "")), sents = dm && dm[1] < NEW_FROM ? old : all;
      const si = ri(R, 0, sents.length - 1), p = parse(sents[si]), others = set[2].filter((x) => x[0] !== me[0] && !p.ng.includes(x[1]));
      const use = others.length <= 2 ? others : pickN(R, others, lv === 2 ? 3 : 2);
      const ans = me[1] + p.okuri, opts = shuffle(R, [ans, ...use.map((x) => x[1] + p.okuri)]);
      const q = `「${p.yomi || set[1]}」：${p.pre}＿＿${p.post}　どの漢字？`;
      return { type: "act", q, opts, ans, rev: false, full: p.pre + ans + p.post, v: `${si}:${use.map((x) => x[0]).join(".")}` };
    };
  }
  const PRE = ["e", "n", "h"];
  // 2026-12-26 の問題から足す文（報告にある用例だけ。足す前の文のあとに続ける）。キーは「訓_字」
  const NEW_FROM = "2026-12-26";
  const EXTRA = {
    au_kai: ["投票に立ち[会う]。"],
    au_go: ["計算が[合う]。", "目が[合う]。", "好みに[合う]。", "部屋に[合った|あった]家具。", "割に[合わない|あわない]仕事。", "会議で話し[合う]。"],
    akeru_mei: ["らちが[明かない|あかない]。", "子犬の目が[明く|あく]。"],
    akeru_kuu: ["席が[空く|あく]。"],
    atsui_netsu: ["[熱くなって]論じ合う。", "[熱い]声援を送る。"],
    atsui_sho: ["日中はまだまだ[暑い]。", "[暑さ]寒さも彼岸まで。"],
    akeru_kai: ["幕が[開く|あく]。", "ドアが[開かない|あかない]。", "そっと目を[開ける]。"],
  };
  const KINDS = [];
  for (const set of SETS) {
    for (const me of set[2]) {
      const g = `${set[0]}_${me[0]}`, others = set[2].filter((x) => x[0] !== me[0]), ex = me[4].map((s) => { const p = parse(s); return p.pre + p.kanji + p.okuri + p.post; });
      GROUPS[g] = { name: me[2], sub: "", set: set[0] };
      GRP_WHY[g] = `「${me[1]}」は「${me[2]}」の意味で使います（例：${ex.join("　")}）。`;
      const o = others[0];
      KINDS.push({ id: `${PRE[me[3]]}_${g}`, lv: me[3], set: set[0], yomi: set[1], kanji: me[1], grp: g, col: "bun", sents: me[4].concat(EXTRA[g] || []),
        name: `${me[1]}（${set[1]}）`,
        look: `ここは「${me[2]}」という意味です。`,
        key: `「${o[1]}」は「${o[2]}」のときに使います。`,
        why: `この文の「${set[1]}」は「${me[2]}」という意味なので、「${me[1]}」を使います。報告の用例にこの文があります。`,
        src: ["rep"], make: lvl(set, me, me[4], me[4].concat(EXTRA[g] || [])) });
    }
  }
  const BY = Object.fromEntries(KINDS.map((k) => [k.id, k]));
  const kindsOf = (lv) => KINDS.filter((k) => k.lv === lv).map((k) => k.id);
  const GRP_OF = Object.fromEntries(KINDS.map((k) => [k.id, k.grp]));
  const groupsOf = (g) => Object.keys(GROUPS).filter((x) => GROUPS[x].set === GROUPS[g].set);

  // part:seedOf:begin（shared-workflows の template/parts/data/seedOf.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function seedOf(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  // part:seedOf:end
  // part:rng:begin（shared-workflows の template/parts/data/rng.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // part:rng:end

  function make(tag) {
    const [kind] = String(tag).split("|"), k = BY[kind];
    if (!k) return null;
    const p = k.make(rng(seedOf(tag)), k.lv, String(tag));
    return { tag, kind, lv: k.lv, name: k.name, look: k.look, key: k.key, why: k.why, grp: k.grp, gwhy: GRP_WHY[k.grp], media: MEDIA[k.col], src: k.src.map((s) => SRC[s]), ...p };
  }
  const keyOf = (P) => `${P.kind}:${P.q}:${P.opts.slice().sort().join("/")}`;

  // 2026-12-25 から：今日の5問・上級は、前の日々に出た種類を避ける（毎日遊ぶ人が「昨日もやった」と感じない。前の日々は書き換えない）
  const FRESH_FROM = "2026-12-25", DAY = 864e5, KEEP = [5, 7, 7], KEEP_H = 3; // KEEP[lv]＝今日の問題で避ける前の日数・KEEP_H＝上級で避ける前の日数
  const dnum = (d) => Math.floor(Date.parse(d + "T00:00:00Z") / DAY), dstr = (n) => new Date(n * DAY).toISOString().slice(0, 10);
  function oldKinds(date) {
    const R = rng(seedOf("day:" + date)), e = pickN(R, kindsOf(0), 2), n = pickN(R, kindsOf(1), 2), h = pickN(R, kindsOf(2), 1);
    const R2 = rng(seedOf("hard:" + date)), hh = pickN(R2, kindsOf(2).filter((x) => x !== h[0]), 3);
    return { e, n, h, hh };
  }
  // 避けたうえで足りなければ、避ける種類からも選ぶ（種類が少ないとき）
  function pickFresh(R, all, n, avoid) {
    const pool = all.filter((x) => !avoid.has(x));
    return pool.length >= n ? pickN(R, pool, n) : [...pool, ...pickN(R, all.filter((x) => avoid.has(x)), n - pool.length)];
  }
  const PLAN = new Map(); // 日付 → 5問・上級の種類（FRESH_FROM 以降を前から順に作る）
  function planOf(date) {
    const t = dnum(date);
    if (t < dnum(FRESH_FROM)) return oldKinds(date);
    for (let x = dnum(FRESH_FROM); x <= t; x++) {
      const ds = dstr(x); if (PLAN.has(ds)) continue;
      const back = (hard, k) => { const s = new Set(); for (let i = 1; i <= k; i++) { const p = PLAN.get(dstr(x - i)) || oldKinds(dstr(x - i)); (hard ? p.hh : [...p.e, ...p.n, ...p.h]).forEach((id) => s.add(id)); } return s; };
      const R = rng(seedOf("day:" + ds));
      const e = pickFresh(R, kindsOf(0), 2, back(false, KEEP[0])), n = pickFresh(R, kindsOf(1), 2, back(false, KEEP[1])), h = pickFresh(R, kindsOf(2), 1, back(false, KEEP[2]));
      const avoidH = back(true, KEEP_H); avoidH.add(h[0]);
      PLAN.set(ds, { e, n, h, hh: pickFresh(rng(seedOf("hard:" + ds)), kindsOf(2), 3, avoidH) });
    }
    return PLAN.get(date);
  }
  function dailyTags(date) {
    const p = planOf(date);
    return [...p.e, ...p.n, ...p.h].map((id, i) => `${id}|${date}:d${i}`);
  }
  function hardTags(date) {
    return planOf(date).hh.map((id, i) => `${id}|${date}:h${i}`);
  }

  const KJT = { KINDS, BY, SETS, GROUPS, GRP_OF, GRP_WHY, LV, SRC, MEDIA, kindsOf, groupsOf, seedOf, rng, make, keyOf, dailyTags, hardTags, pickN };
  if (typeof module !== "undefined" && module.exports) module.exports = KJT; else root.KJT = KJT;
})(typeof self !== "undefined" ? self : this);

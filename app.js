// ============ i18n + theme ============
const root = document.documentElement;
const LANG_KEY = "co-lang";
const THEME_KEY = "co-theme";

function applyLang(lang) {
  root.setAttribute("data-lang", lang);
  document.querySelectorAll(".lang-toggle button").forEach(b => {
    b.classList.toggle("active", b.dataset.langSet === lang);
  });
  document.querySelectorAll("[data-en-placeholder]").forEach(el => {
    el.placeholder = el.getAttribute(`data-${lang}-placeholder`) || el.placeholder;
  });
  try { localStorage.setItem(LANG_KEY, lang); } catch (_) {}
}
function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  document.querySelectorAll(".theme-toggle button").forEach(b => {
    b.classList.toggle("active", b.dataset.themeSet === theme);
  });
  try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
}
const initLang = (() => {
  try { const s = localStorage.getItem(LANG_KEY); if (s) return s; } catch (_) {}
  return (navigator.language || "en").toLowerCase().startsWith("zh") ? "zh" : "en";
})();
applyLang(initLang);
applyTheme(localStorage.getItem(THEME_KEY) || "light");

document.querySelectorAll(".lang-toggle button").forEach(btn =>
  btn.addEventListener("click", () => applyLang(btn.dataset.langSet)));
document.querySelectorAll(".theme-toggle button").forEach(btn =>
  btn.addEventListener("click", () => applyTheme(btn.dataset.themeSet)));

// ============ Chaos → Clarity SVG path ============
// Build a path that's noisy on the left, smooth on the right.
(function buildChaosPath() {
  const path = document.getElementById("chaosPath");
  if (!path) return;
  const W = 1000, H = 220, midY = 110;
  const N = 240;
  let d = "";
  // seedable pseudo-random for stable visual on reload? Simple math fn.
  const noiseAt = (i) => {
    const t = i / N;
    // amplitude decays exponentially across the path
    const amp = 70 * Math.pow(1 - t, 1.6) + 6;
    // frequency decays too
    const f1 = 11 * (1 - t) + 1.2;
    const f2 = 23 * (1 - t * t) + 0.4;
    // sum of sines + a tiny pseudo-random component
    const r = Math.sin(i * 0.913) * Math.cos(i * 1.27);
    return Math.sin(i * f1 / N * 6.28) * 0.6 * amp
         + Math.sin(i * f2 / N * 6.28) * 0.4 * amp
         + r * amp * 0.25 * (1 - t);
  };
  for (let i = 0; i <= N; i++) {
    const x = (i / N) * W;
    const y = midY + noiseAt(i);
    d += (i === 0 ? "M" : "L") + x.toFixed(1) + "," + y.toFixed(1) + " ";
  }
  path.setAttribute("d", d.trim());
})();

// ============ Reflection prompts (40 across 4 layers) ============
const PROMPTS = [
  // unconscious behavior
  { layer: "unconscious", layer_zh: "无意识行为",
    en: "What did you do today that you can't remember <em>deciding</em> to do?", zh: "今天有哪些事，是你"做了"但不记得"决定"过的？" },
  { layer: "unconscious", layer_zh: "无意识行为",
    en: "What's the first thing you reach for when you're uncomfortable?", zh: "当你感到不舒服时，第一件想抓的东西是什么？" },
  { layer: "unconscious", layer_zh: "无意识行为",
    en: "Where in your day does autopilot run longest?", zh: "你一天中，自动驾驶模式最长的那一段是哪里？" },
  { layer: "unconscious", layer_zh: "无意识行为",
    en: "What do you do that you'd be embarrassed to see on a recording?", zh: "你做的哪些事，被录下来你会觉得难为情？" },
  { layer: "unconscious", layer_zh: "无意识行为",
    en: "Who in your life are you imitating without realizing?", zh: "你在不自觉地模仿生活里的谁？" },
  { layer: "unconscious", layer_zh: "无意识行为",
    en: "What's a sentence you've said this week that wasn't really yours?", zh: "你这周说过的哪一句话，其实并不是你自己的？" },
  { layer: "unconscious", layer_zh: "无意识行为",
    en: "When you say 'I'm fine', what do you actually mean?", zh: "你说"我没事"的时候，真正的意思是什么？" },
  { layer: "unconscious", layer_zh: "无意识行为",
    en: "What habit do you defend that you secretly know costs you?", zh: "有哪个习惯你嘴上为它辩护，心里知道它在消耗你？" },
  { layer: "unconscious", layer_zh: "无意识行为",
    en: "What do you do <em>only</em> when no one is watching?", zh: "有什么事是你<em>只在</em>没人看时才做的？" },
  { layer: "unconscious", layer_zh: "无意识行为",
    en: "What's the smallest thing in your life that runs you?", zh: "你生活里最小的、却<em>反过来管你</em>的东西是什么？" },

  // emotional loops
  { layer: "loops", layer_zh: "情绪回路",
    en: "Where in your week does the same emotion keep returning under a different name?", zh: "你的一周里，同一种情绪反复出现、只是换了名字 —— 在哪里？" },
  { layer: "loops", layer_zh: "情绪回路",
    en: "What feeling do you avoid most? What do you do <em>instead</em> of feeling it?", zh: "你最回避哪种情绪？你用什么动作<em>替代</em>感受它？" },
  { layer: "loops", layer_zh: "情绪回路",
    en: "What conversation do you keep replaying in your head?", zh: "什么对话你一直在脑子里反复重播？" },
  { layer: "loops", layer_zh: "情绪回路",
    en: "When was the last time you felt this same thing? And the time before that?", zh: "你上一次有这种感觉是什么时候？再上一次呢？" },
  { layer: "loops", layer_zh: "情绪回路",
    en: "What story do you tell yourself when this feeling shows up?", zh: "当这种感觉出现时，你对自己讲的故事是什么？" },
  { layer: "loops", layer_zh: "情绪回路",
    en: "What event made the loop start? Is it still happening, or are you?", zh: "是什么事件让这个回路开始的？它还在发生 —— 还是只有你还在？" },
  { layer: "loops", layer_zh: "情绪回路",
    en: "What's the one thing you wish someone would say that no one has?", zh: "有什么话你一直希望有人对你说，至今没人说过？" },
  { layer: "loops", layer_zh: "情绪回路",
    en: "What does this feeling protect you from feeling?", zh: "这种情绪在保护你不去感受什么？" },
  { layer: "loops", layer_zh: "情绪回路",
    en: "If you stayed in this feeling for 90 seconds, what would happen?", zh: "如果你在这个情绪里安住 90 秒，会发生什么？" },
  { layer: "loops", layer_zh: "情绪回路",
    en: "Whose loop is this — yours, or one you inherited?", zh: "这是<em>谁的</em>回路 —— 你的，还是你继承来的？" },

  // self-deception
  { layer: "deception", layer_zh: "自我欺骗",
    en: "What's something you say is 'temporary' that has been true for years?", zh: "有什么你称之为"暂时"的事，已经持续了好几年？" },
  { layer: "deception", layer_zh: "自我欺骗",
    en: "What truth about your life would your closest friend say first if asked?", zh: "如果你最亲近的朋友被问起，他/她会最先说出关于你生活的哪一条真话？" },
  { layer: "deception", layer_zh: "自我欺骗",
    en: "What are you 'too busy' for that you're actually avoiding?", zh: "你嘴上"太忙顾不上"的事，其实你是在<em>回避</em>它吗？" },
  { layer: "deception", layer_zh: "自我欺骗",
    en: "What decision have you already made but haven't admitted to yourself?", zh: "有什么决定你其实已经做了，但还没向自己承认？" },
  { layer: "deception", layer_zh: "自我欺骗",
    en: "What part of your story do you tell so it sounds better than it was?", zh: "你的故事里哪一段，你讲得比"它实际是的样子"更好听？" },
  { layer: "deception", layer_zh: "自我欺骗",
    en: "What mistake are you defending instead of repairing?", zh: "你正在为哪个错误辩护，而不是修复它？" },
  { layer: "deception", layer_zh: "自我欺骗",
    en: "Who are you <em>pretending</em> not to be?", zh: "你在<em>假装</em>不是谁？" },
  { layer: "deception", layer_zh: "自我欺骗",
    en: "What would you do if you weren't trying to look a certain way?", zh: "如果你不再试图看起来"是某个样子"，你会做什么？" },
  { layer: "deception", layer_zh: "自我欺骗",
    en: "What flattery do you accept that you know isn't true?", zh: "你接受了哪些其实你知道不是真的的赞美？" },
  { layer: "deception", layer_zh: "自我欺骗",
    en: "What's the question you're afraid to ask yourself in plain language?", zh: "有哪个问题，你害怕用最简单的语言问自己？" },

  // external manipulation
  { layer: "manip", layer_zh: "外部操控",
    en: "Whose voice were you hearing when you decided this was important?", zh: "当你决定"这件事重要"时，你听到的是谁的声音？" },
  { layer: "manip", layer_zh: "外部操控",
    en: "Which app spends the most of you, and what does it give back?", zh: "哪个应用消耗你最多 —— 它给你回报了什么？" },
  { layer: "manip", layer_zh: "外部操控",
    en: "What 'should' in your head was installed by someone who isn't in your life anymore?", zh: "你头脑里的哪条"应该"，是由现在已不在你生活里的人安装的？" },
  { layer: "manip", layer_zh: "外部操控",
    en: "What standard are you holding yourself to that you'd reject if a friend told you they followed it?", zh: "你给自己的哪条标准，如果朋友告诉你他们在遵守，你会立刻反对？" },
  { layer: "manip", layer_zh: "外部操控",
    en: "What 'success' definition were you handed and never questioned?", zh: "什么样的"成功"定义是被递给你的，而你从未质疑过？" },
  { layer: "manip", layer_zh: "外部操控",
    en: "What recurring purchase doesn't survive a 24-hour pause?", zh: "你哪一类反复购买的东西，过 24 小时就不再想要了？" },
  { layer: "manip", layer_zh: "外部操控",
    en: "Which of your opinions did you arrive at by reading, vs. by inheritance?", zh: "你的哪些观点是<em>读出来的</em>，哪些是<em>继承来的</em>？" },
  { layer: "manip", layer_zh: "外部操控",
    en: "What are you afraid to do that has no actual external consequence?", zh: "你害怕做的哪件事，其实并没有真实的外部后果？" },
  { layer: "manip", layer_zh: "外部操控",
    en: "Whose approval are you optimizing for that you've never named out loud?", zh: "你正在优化谁的认可？那个名字你从未大声说出过。" },
  { layer: "manip", layer_zh: "外部操控",
    en: "If your phone was 100m away for a day, what would you actually miss?", zh: "如果你的手机距离你 100 米一整天，你真正会想念的是什么？" },
];

let lastIdx = -1;
let currentLayer = null;

function pickPrompt(layer) {
  const pool = layer
    ? PROMPTS.map((p, i) => ({ p, i })).filter(x => x.p.layer === layer)
    : PROMPTS.map((p, i) => ({ p, i }));
  let pickFrom = pool;
  if (pool.length > 1) pickFrom = pool.filter(x => x.i !== lastIdx);
  const choice = pickFrom[Math.floor(Math.random() * pickFrom.length)];
  lastIdx = choice.i;
  currentLayer = choice.p.layer;
  return choice.p;
}

function renderPrompt(p) {
  document.getElementById("prompt-text").innerHTML =
    `<span lang="en">${p.en}</span><span lang="zh">${p.zh}</span>`;
  document.getElementById("prompt-tags").innerHTML =
    `<span class="pip"><span lang="en">${p.layer}</span><span lang="zh">${p.layer_zh}</span></span>`;
}
renderPrompt(pickPrompt());
document.getElementById("shuffle-btn").addEventListener("click", () => renderPrompt(pickPrompt()));
document.getElementById("layer-btn").addEventListener("click", () => renderPrompt(pickPrompt(currentLayer)));

// ============ Guide ============
const GUIDE = {
  confused: {
    q: { en: "My life feels chaotic, I don't know where to start.", zh: "我的生活很乱，不知道从哪里开始。" },
    a: {
      en: [
        "<strong>The first move is not to fix.</strong> The first move is to <em>see</em>. Start with one full week, written down honestly. Not what you want your week to be — what it actually was.",
        "<div class='ask'>Where did your time go? Where did your money go? Where did your attention go? Where did your energy come back?</div>",
        "<strong>Read it like a stranger would.</strong> Patterns will appear that you've been refusing to see. The patterns are the answer to 'where do I start' — they show you the one rope that, if you pulled it, the other knots would loosen.",
        "<strong>Don't try to solve all of them this week.</strong> Pick one rope. Pull it gently. Come back next week."
      ],
      zh: [
        "<strong>第一步不是"修复"，</strong>是<em>看见</em>。先把完整的一周诚实地写下来。不是你"希望"的那一周 —— 是它真实的样子。",
        "<div class='ask'>时间去哪了？钱去哪了？注意力去哪了？能量在哪里回来过？</div>",
        "<strong>像陌生人那样读它。</strong>模式会浮现 —— 那些你一直拒绝看的。模式就是"从哪里开始"的答案 —— 它给你看那一根绳子：你拉它，其他结也会松。",
        "<strong>这一周不要试着解开所有结。</strong>挑一根绳子，轻轻拉。下周再来。"
      ]
    }
  },
  impulsive: {
    q: { en: "I keep doing things I regret 10 minutes later.", zh: "我反复做一些十分钟后就后悔的事。" },
    a: {
      en: [
        "<strong>Impulse is not a moral failure.</strong> It's a nervous system delivering a fast verdict before the slow circuit can vote. The fix isn't shame — it's design.",
        "<div class='ask'>What's the moment, just before the impulse, where the body is already deciding?</div>",
        "<strong>Build a 60-second pause into that moment.</strong> Not a rule. A ritual: stand up, slow exhale, walk to the next room. The body cools, the slow circuit catches up, and the action becomes a choice instead of a reflex.",
        "<strong>You will fail this many times.</strong> That's fine. Each pause that <em>does</em> happen rewires the path. After enough repetitions, the pause arrives without you summoning it."
      ],
      zh: [
        "<strong>冲动不是道德失败。</strong>它是神经系统在"慢速回路"投票前抢先发出的快速判决。解药不是羞耻 —— 是设计。",
        "<div class='ask'>在冲动来临之前的那一刻，身体已经在替你决定了 —— 那一刻是什么？</div>",
        "<strong>给那一刻建一个 60 秒的暂停。</strong>不是规则，是仪式：站起来、长呼气、走到隔壁房间。身体降温，慢速回路赶上，动作就从"反射"变成"选择"。",
        "<strong>你会失败很多次。</strong>这很正常。每一次<em>真的</em>发生的暂停，都在重新布线那条路径。次数足够后，暂停会自己到来 —— 你不需要召唤它。"
      ]
    }
  },
  passive: {
    q: { en: "I feel like life is happening to me.", zh: "我感觉生活是"发生在我身上"的。" },
    a: {
      en: [
        "<strong>Passivity is sometimes a survival strategy that outlived its job.</strong> Somewhere earlier, agency cost you. The system learned: don't decide, don't choose, don't visibly want — and you'll be safer.",
        "<div class='ask'>Was there a moment, earlier in your life, where wanting something openly was punished or shamed?</div>",
        "<strong>The repair is small, repeated acts of authorship.</strong> Not 'design my life'. Just: choose what you eat for breakfast on purpose. Choose the music. Pick the chair. Tiny, frequent, deliberate. The nervous system has to relearn that wanting is allowed.",
        "<strong>Bigger choices come back later.</strong> They have to be downstream of the small ones, or the system won't believe you."
      ],
      zh: [
        "<strong>被动有时是一种"超出有效期"的生存策略。</strong>更早的某个时刻，"主动"曾经让你付出代价。系统学到了：不决定、不选择、不<em>显著地</em>想要 —— 这样会更安全。",
        "<div class='ask'>更早一些，是不是有过这样的时刻 —— 你公开地"想要"什么，结果被惩罚或被羞辱？</div>",
        "<strong>修复是一连串"小幅度的、反复的"自主行为。</strong>不是"设计我的人生"。是：今天的早餐我有意识地选择；选哪首歌；坐哪把椅子。小、频繁、刻意。神经系统要重新学到"想要"是被允许的。",
        "<strong>更大的选择稍后再回来。</strong>它们必须在小选择的下游 —— 否则系统不会信你。"
      ]
    }
  },
  fragmented: {
    q: { en: "I can't focus on anything for long.", zh: "我对任何事都无法长时间专注。" },
    a: {
      en: [
        "<strong>Fragmented focus is not a moral problem; it's a trained one.</strong> The brain has spent years being rewarded for switching every 30 seconds. It will not unlearn that in a weekend.",
        "<div class='ask'>How many high-spike inputs are in your day? How many low-spike, high-depth ones?</div>",
        "<strong>The repair has two halves.</strong> Half one: subtract — fewer notifications, fewer feeds, the phone in another room for parts of the day. Half two: add — single-task blocks of 25 → 45 → 90 minutes. Done with terrible quality at first. Then less terrible. Then real.",
        "<strong>The first ten attempts feel awful.</strong> That's not failure — that's the muscle reactivating. The discomfort is the data telling you the work is happening."
      ],
      zh: [
        "<strong>碎片化的注意力不是道德问题，是被训练出来的。</strong>大脑过去几年里，每 30 秒切换都会得到奖励。这事不会在一个周末里"卸载"。",
        "<div class='ask'>你一天里有多少高峰值的输入？又有多少低峰值、高深度的？</div>",
        "<strong>修复有两半。</strong>一半：<em>减</em> —— 更少通知、更少信息流、一天的某些时段把手机放到另一个房间。另一半：<em>加</em> —— 25 → 45 → 90 分钟的单任务时段。一开始质量很差；后来没那么差；最后变成真的。",
        "<strong>前十次会很难受。</strong>那不是失败 —— 是肌肉在重新启动。那份不适，就是"事情正在发生"的信号。"
      ]
    }
  },
  meaning: {
    q: { en: "Nothing feels meaningful anymore.", zh: "什么都让我觉得没意义。" },
    a: {
      en: [
        "<strong>Be careful with this one.</strong> 'Nothing feels meaningful' has at least three different roots, and they need different responses.",
        "<div class='ask'>Is your sleep below 6.5h for the past month? Are you isolated? Has anything you cared about ended without being grieved?</div>",
        "<strong>If sleep, isolation, or unmourned loss is the answer, meaning is downstream of those.</strong> No amount of philosophy fixes a tired, lonely, or grieving system. Address those first; the meaning will partly return on its own.",
        "<strong>If none of the three apply, the question is real.</strong> In that case the answer almost always lives in <em>doing something for someone specific</em>, in person, this week. Meaning is not an idea you find by thinking. It's a byproduct of contact."
      ],
      zh: [
        "<strong>这一题要小心。</strong>"什么都没意义"至少有三种不同的根，需要不同的回应。",
        "<div class='ask'>过去一个月你的睡眠是不是低于 6.5 小时？你是不是处于孤立中？有什么你在乎过的事悄悄结束了，但没有被哀悼？</div>",
        "<strong>如果是睡眠、孤立或未被哀悼的失去 —— 意义就在它们的下游。</strong>哲学修不好一个疲惫、孤独或哀伤的系统。先处理那些，意义会自动回来一部分。",
        "<strong>如果三个都不是，这个问题就是真问题了。</strong>那么答案<em>几乎总是</em>住在这里：本周内，<em>当面</em>，为一个具体的人做一件具体的事。意义不是靠想找到的概念 —— 是接触的副产物。"
      ]
    }
  }
};

const stream = document.getElementById("guide-stream");
function pushMsg(role, en, zh) {
  const msg = document.createElement("div");
  msg.className = "msg" + (role === "user" ? " user" : "");
  msg.innerHTML = `
    <div class="role">${role === "user"
      ? '<span lang="en">You</span><span lang="zh">你</span>'
      : '<span lang="en">Guide</span><span lang="zh">引导</span>'}</div>
    <div class="bubble">
      <div lang="en">${en}</div>
      <div lang="zh">${zh}</div>
    </div>
  `;
  stream.appendChild(msg);
  stream.scrollTo({ top: stream.scrollHeight, behavior: "smooth" });
}
function answer(key) {
  const item = GUIDE[key];
  if (!item) return;
  pushMsg("user", item.q.en, item.q.zh);
  setTimeout(() => {
    const wrap = arr => arr.map(p => p.startsWith("<div") ? p : `<p>${p}</p>`).join("");
    pushMsg("guide", wrap(item.a.en), wrap(item.a.zh));
  }, 320);
}
document.querySelectorAll(".guide-pill").forEach(p =>
  p.addEventListener("click", () => answer(p.dataset.q)));

document.getElementById("guide-send").addEventListener("click", sendCustom);
document.getElementById("guide-input").addEventListener("keydown", e => {
  if (e.key === "Enter") sendCustom();
});
function sendCustom() {
  const input = document.getElementById("guide-input");
  const text = input.value.trim();
  if (!text) return;
  pushMsg("user", text, text);
  input.value = "";
  const t = text.toLowerCase();
  let key = null;
  if (/(chaos|messy|don'?t know|where to start|overwhelm|confus)/.test(t) || /乱|混乱|不知道|从哪里开始|无从下手|崩/.test(text)) key = "confused";
  else if (/(impuls|regret|hot.headed|reactive)/.test(t) || /冲动|后悔|顶嘴|失控/.test(text)) key = "impulsive";
  else if (/(passive|happen.*to me|drift|stuck|spectator)/.test(t) || /被动|发生在我身上|漂|没有主动/.test(text)) key = "passive";
  else if (/(focus|distract|attention|short.attention|fragment)/.test(t) || /专注|分心|注意力|碎片/.test(text)) key = "fragmented";
  else if (/(meaning|empty|pointless|no purpose|nothing matters)/.test(t) || /意义|空虚|没意思|没意义|麻木/.test(text)) key = "meaning";

  if (key) {
    setTimeout(() => {
      const item = GUIDE[key];
      const wrap = arr => arr.map(p => p.startsWith("<div") ? p : `<p>${p}</p>`).join("");
      pushMsg("guide", wrap(item.a.en), wrap(item.a.zh));
    }, 320);
  } else {
    setTimeout(() => {
      pushMsg("guide",
        "<p>I can work with this. Help me get more specific. <strong>One scene from this week</strong> — not a summary, an actual moment — where this showed up. Patterns hide in scenes, not in summaries.</p>",
        "<p>我可以从这里展开。再给我一个更具体的东西。本周里<strong>一个场景</strong> —— 不是总结，是一个真实的瞬间 —— 这件事在哪里冒出来。模式藏在场景里，不在总结里。</p>"
      );
    }, 320);
  }
}

// ============ Reveal on scroll ============
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("in"); });
}, { rootMargin: "0px 0px -10% 0px" });
document.querySelectorAll(".section-head, .awareness-block, .swap-row, .distortion, .principle, .canvas-cell, .reg-block, .proto, .dash-cell").forEach(el => {
  el.classList.add("fade-in");
  io.observe(el);
});

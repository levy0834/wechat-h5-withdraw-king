"use strict";

const STORAGE_KEY = "withdraw_king_best_score_v1";

const GAME_CONFIG = {
  maxEmbarrassment: 100,
  maxRelationship: 100,
  maxCalm: 100,
  rampDurationMs: 75000,
  bulletTimeDurationMs: 2500,
  bulletTimeSlowFactor: 0.45
};

const MESSAGE_POOL = [
  { sender: "老板", text: "这个需求先糊弄上线，反正他们看不懂。", dangerous: true },
  { sender: "家族群", text: "谁又把二舅屏蔽了，我要笑死。", dangerous: true },
  { sender: "对象", text: "我把你备注改成ATM了，别生气哈。", dangerous: true },
  { sender: "项目群", text: "会议里那份PPT真的催眠神作。", dangerous: true },
  { sender: "大学群", text: "谁借我500到现在还装失忆？", dangerous: true },
  { sender: "老板", text: "周报我用AI拼的，千万别让我细讲。", dangerous: true },
  { sender: "妈妈", text: "相亲我打算装发烧直接取消。", dangerous: true },
  { sender: "健身群", text: "今天继续鸽，理由还没编好。", dangerous: true },
  { sender: "前任", text: "我新对象做饭比你强太多了。", dangerous: true },
  { sender: "物业群", text: "电梯口那袋外卖是不是你家放三天的？", dangerous: true },
  { sender: "公司群", text: "年会抽奖内定这个瓜是真的吗？", dangerous: true },
  { sender: "客户", text: "报价再砍就建议你自己做吧。", dangerous: true },
  { sender: "同事", text: "这活谁接谁是勇士，我先溜。", dangerous: true },
  { sender: "班级群", text: "老师点名我就说网炸了。", dangerous: true },
  { sender: "朋友群", text: "这家店拍照神店，吃起来一般。", dangerous: true },
  { sender: "领导", text: "领导不在吧？我先开一把排位。", dangerous: true },
  { sender: "家庭群", text: "今天被催婚三次，我先装睡。", dangerous: true },
  { sender: "宿舍群", text: "你打呼噜像摩托点火，求放过。", dangerous: true },
  { sender: "甲方", text: "这个需求改到我灵魂出窍。", dangerous: true },
  { sender: "暗恋对象", text: "你回消息像自动回复机器人。", dangerous: true },
  { sender: "同事A", text: "老板走了没？我要摸会鱼。", dangerous: true },
  { sender: "社区群", text: "谁家半夜练歌，我真的快崩了。", dangerous: true },

  { sender: "妈妈", text: "晚饭别等我，回去会晚一点。", dangerous: false },
  { sender: "同事", text: "文档我已经更新到最新版本。", dangerous: false },
  { sender: "朋友", text: "周末一起打球吗？", dangerous: false },
  { sender: "老板", text: "已收到，我今晚前提交。", dangerous: false },
  { sender: "快递员", text: "包裹放前台就行，谢谢。", dangerous: false },
  { sender: "班长", text: "明天早八别迟到。", dangerous: false },
  { sender: "对象", text: "回家路上注意安全。", dangerous: false },
  { sender: "客户", text: "按你的意见改好一版了。", dangerous: false },
  { sender: "物业", text: "本月电费已经缴清。", dangerous: false },
  { sender: "团购群", text: "今晚有满减券，记得领。", dangerous: false },
  { sender: "爸爸", text: "周日回来吃饭吗？", dangerous: false },
  { sender: "同学", text: "作业截图我发你了。", dangerous: false },
  { sender: "领导", text: "会议链接在邮件里，直接进。", dangerous: false },
  { sender: "朋友", text: "奶茶你喝几分糖？", dangerous: false },
  { sender: "医生", text: "复查记得空腹再来。", dangerous: false },
  { sender: "HR", text: "入职材料都收到啦。", dangerous: false },
  { sender: "车队", text: "我已经到停车场入口。", dangerous: false },
  { sender: "小区群", text: "下雨路滑，大家慢行。", dangerous: false },
  { sender: "运营群", text: "今晚8点发活动海报。", dangerous: false },
  { sender: "闺蜜", text: "生日礼物收到啦，谢谢你。", dangerous: false },
  { sender: "室友", text: "我先去洗澡，你先打。", dangerous: false },
  { sender: "客服", text: "退款已原路返回，请查收。", dangerous: false }
];

const dom = {
  app: document.getElementById("app"),
  startScreen: document.getElementById("startScreen"),
  gameScreen: document.getElementById("gameScreen"),
  resultScreen: document.getElementById("resultScreen"),

  startBtn: document.getElementById("startBtn"),
  restartBtn: document.getElementById("restartBtn"),
  copyShareBtn: document.getElementById("copyShareBtn"),

  cardsArea: document.getElementById("cardsArea"),
  bulletTimeIndicator: document.getElementById("bulletTimeIndicator"),

  scoreValue: document.getElementById("scoreValue"),
  comboValue: document.getElementById("comboValue"),
  rescuedValue: document.getElementById("rescuedValue"),

  embarrassmentBar: document.getElementById("embarrassmentBar"),
  relationshipBar: document.getElementById("relationshipBar"),
  calmBar: document.getElementById("calmBar"),

  resultTitle: document.getElementById("resultTitle"),
  resultDesc: document.getElementById("resultDesc"),
  finalScore: document.getElementById("finalScore"),
  finalRescued: document.getElementById("finalRescued"),
  finalCombo: document.getElementById("finalCombo"),
  finalWrong: document.getElementById("finalWrong"),
  finalMissed: document.getElementById("finalMissed"),
  bestScoreStart: document.getElementById("bestScoreStart"),
  bestScoreResult: document.getElementById("bestScoreResult"),
  shareText: document.getElementById("shareText")
};

let state = createInitialState();

function createInitialState() {
  return {
    running: false,
    elapsedMs: 0,
    startAt: 0,
    lastFrameAt: 0,
    nextSpawnAt: 0,

    score: 0,
    combo: 0,
    maxCombo: 0,
    rescued: 0,
    missedDangerous: 0,
    wrongWithdrawals: 0,

    embarrassment: 0,
    relationship: GAME_CONFIG.maxRelationship,
    calm: 0,

    bulletTimeEnd: 0,

    cards: new Map(),
    nextCardId: 1,
    endReason: ""
  };
}

function setup() {
  dom.startBtn.addEventListener("click", startGame);
  dom.restartBtn.addEventListener("click", startGame);
  dom.copyShareBtn.addEventListener("click", copyShareText);

  dom.bestScoreStart.textContent = String(readBestScore());
  applyHud();
  showScreen("start");
}

function startGame() {
  clearCards();
  state = createInitialState();

  const now = performance.now();
  state.running = true;
  state.startAt = now;
  state.lastFrameAt = now;
  state.nextSpawnAt = now + 380;

  dom.cardsArea.innerHTML = "";
  dom.app.classList.remove("bullet-time", "hit-danger", "hit-wrong");
  dom.bulletTimeIndicator.classList.remove("show");

  showScreen("game");
  applyHud();
  requestAnimationFrame(gameLoop);
}

function gameLoop(timestamp) {
  if (!state.running) {
    return;
  }

  const frameDelta = Math.min(80, timestamp - state.lastFrameAt);
  state.lastFrameAt = timestamp;
  state.elapsedMs = timestamp - state.startAt;

  const slowFactor = isBulletTime(timestamp) ? GAME_CONFIG.bulletTimeSlowFactor : 1;
  updateCards(frameDelta * slowFactor);

  if (timestamp >= state.nextSpawnAt) {
    spawnWave();
    state.nextSpawnAt = timestamp + currentSpawnInterval(timestamp);
  }

  updateBulletTimeIndicator(timestamp);
  applyHud();

  const failReason = detectFailReason();
  if (failReason) {
    endGame(failReason);
    return;
  }

  requestAnimationFrame(gameLoop);
}

function spawnWave() {
  const targetCount = targetActiveCards();
  while (state.cards.size < targetCount) {
    spawnCard();
  }
}

function spawnCard() {
  const id = state.nextCardId;
  state.nextCardId += 1;

  const template = pickTemplate();
  const lifetime = randomBetween(currentLifetimeMin(), currentLifetimeMax());

  const cardEl = document.createElement("button");
  cardEl.type = "button";
  cardEl.className = `message-card ${template.dangerous ? "suspect" : "normal"}`;
  cardEl.innerHTML = [
    '<div class="card-head">',
    `<span class="sender">${escapeHtml(template.sender)}</span>`,
    '<span class="clock">0.0s</span>',
    "</div>",
    `<p class="msg-text">${escapeHtml(template.text)}</p>`,
    '<div class="countdown"><div class="countdown-fill"></div></div>'
  ].join("");

  const clockEl = cardEl.querySelector(".clock");
  const fillEl = cardEl.querySelector(".countdown-fill");

  cardEl.addEventListener("click", () => withdrawCard(id));
  dom.cardsArea.prepend(cardEl);

  state.cards.set(id, {
    id,
    template,
    lifetime,
    remaining: lifetime,
    el: cardEl,
    clockEl,
    fillEl
  });

  renderCardCountdown(state.cards.get(id));
}

function updateCards(deltaMs) {
  for (const [id, card] of state.cards.entries()) {
    card.remaining -= deltaMs;

    if (card.remaining <= 0) {
      onCardSent(card);
      removeCard(id);
      continue;
    }

    renderCardCountdown(card);
  }
}

function renderCardCountdown(card) {
  const ratio = clamp(card.remaining / card.lifetime, 0, 1);
  card.fillEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
  card.clockEl.textContent = `${(card.remaining / 1000).toFixed(1)}s`;

  if (ratio < 0.28) {
    card.el.classList.add("urgent");
  } else {
    card.el.classList.remove("urgent");
  }
}

function withdrawCard(id) {
  if (!state.running) {
    return;
  }

  const card = state.cards.get(id);
  if (!card) {
    return;
  }

  if (card.template.dangerous) {
    const comboBonus = state.combo * 18;
    const difficultyBonus = Math.round(30 * difficultyFactor());
    const bulletBonus = isBulletTime(performance.now()) ? 35 : 0;
    const gain = 110 + comboBonus + difficultyBonus + bulletBonus;

    state.score += gain;
    state.combo += 1;
    state.maxCombo = Math.max(state.maxCombo, state.combo);
    state.rescued += 1;

    const calmGain = 18 + Math.min(20, Math.floor(state.combo * 1.4));
    state.calm = clamp(state.calm + calmGain, 0, GAME_CONFIG.maxCalm);

    spawnFloating(card.el, `+${gain}`, "good");
    if (state.combo >= 3) {
      spawnFloating(card.el, `连击 x${state.combo}`, "combo");
    }

    if (state.calm >= GAME_CONFIG.maxCalm) {
      activateBulletTime();
    }
  } else {
    const relationPenalty = 16 + Math.round(6 * difficultyFactor());

    state.relationship = clamp(state.relationship - relationPenalty, 0, GAME_CONFIG.maxRelationship);
    state.score = Math.max(0, state.score - 70);
    state.combo = 0;
    state.calm = clamp(state.calm - 18, 0, GAME_CONFIG.maxCalm);
    state.wrongWithdrawals += 1;

    spawnFloating(card.el, "误撤 -关系", "bad");
    pulseApp("hit-wrong");
  }

  removeCard(id);
}

function onCardSent(card) {
  if (!card.template.dangerous) {
    return;
  }

  const dangerPenalty = 22 + Math.round(12 * difficultyFactor());
  state.embarrassment = clamp(state.embarrassment + dangerPenalty, 0, GAME_CONFIG.maxEmbarrassment);
  state.combo = 0;
  state.calm = clamp(state.calm - 20, 0, GAME_CONFIG.maxCalm);
  state.missedDangerous += 1;

  spawnFloating(card.el, "漏撤！", "bad");
  pulseApp("hit-danger");
}

function removeCard(id) {
  const card = state.cards.get(id);
  if (!card) {
    return;
  }

  state.cards.delete(id);
  card.el.classList.add("leaving");
  window.setTimeout(() => {
    card.el.remove();
  }, 150);
}

function clearCards() {
  for (const id of state.cards.keys()) {
    removeCard(id);
  }
  state.cards.clear();
  dom.cardsArea.innerHTML = "";
}

function detectFailReason() {
  if (state.embarrassment >= GAME_CONFIG.maxEmbarrassment) {
    return "embarrassment";
  }
  if (state.relationship <= 0) {
    return "relationship";
  }
  return "";
}

function endGame(reason) {
  state.running = false;
  state.endReason = reason;

  const bestBefore = readBestScore();
  const bestAfter = Math.max(bestBefore, state.score);
  saveBestScore(bestAfter);

  dom.bestScoreStart.textContent = String(bestAfter);
  dom.bestScoreResult.textContent = String(bestAfter);

  clearCards();
  updateResult(reason);
  showScreen("result");
}

function updateResult(reason) {
  const title = getResultTitle(reason);
  const desc = getResultDesc(reason);

  dom.resultTitle.textContent = title;
  dom.resultDesc.textContent = desc;
  dom.finalScore.textContent = String(state.score);
  dom.finalRescued.textContent = String(state.rescued);
  dom.finalCombo.textContent = String(state.maxCombo);
  dom.finalWrong.textContent = String(state.wrongWithdrawals);
  dom.finalMissed.textContent = String(state.missedDangerous);

  dom.shareText.value = [
    `我在《手滑撤回王》救回 ${state.rescued} 条危险消息，`,
    `最高连击 ${state.maxCombo}，最终得分 ${state.score}。`,
    `${title}，你敢来救场吗？`
  ].join("");
}

function getResultTitle(reason) {
  if (reason === "embarrassment") {
    if (state.score >= 4200) {
      return "险胜社死修罗场";
    }
    return "社死现场直播";
  }

  if (reason === "relationship") {
    if (state.rescued >= 20) {
      return "手速封神但聊天翻车";
    }
    return "你把天聊没了";
  }

  if (state.score >= 5200) {
    return "撤回之神";
  }
  if (state.score >= 3000) {
    return "体面保住了";
  }
  return "勉强苟住";
}

function getResultDesc(reason) {
  if (reason === "embarrassment") {
    return "你漏掉了太多危险消息，尴尬值直接爆表。下局先救高风险内容。";
  }

  if (reason === "relationship") {
    return "你手太快，撤回了太多正常消息，关系值归零。下局谨慎出手。";
  }

  return "你挺住了这波压力，继续冲更高分。";
}

function applyHud() {
  dom.scoreValue.textContent = String(state.score);
  dom.comboValue.textContent = String(state.combo);
  dom.rescuedValue.textContent = String(state.rescued);

  dom.embarrassmentBar.style.width = `${state.embarrassment}%`;
  dom.relationshipBar.style.width = `${state.relationship}%`;
  dom.calmBar.style.width = `${state.calm}%`;
}

function activateBulletTime() {
  const now = performance.now();
  if (state.bulletTimeEnd > now) {
    return;
  }

  state.bulletTimeEnd = now + GAME_CONFIG.bulletTimeDurationMs;
  state.calm = 0;
  dom.app.classList.add("bullet-time");
  dom.bulletTimeIndicator.classList.add("show");
}

function updateBulletTimeIndicator(now) {
  if (!isBulletTime(now)) {
    dom.app.classList.remove("bullet-time");
    dom.bulletTimeIndicator.classList.remove("show");
    dom.bulletTimeIndicator.textContent = "子弹时间 x0.45";
    return;
  }

  const remain = ((state.bulletTimeEnd - now) / 1000).toFixed(1);
  dom.bulletTimeIndicator.textContent = `子弹时间 x0.45 · ${remain}s`;
}

function showScreen(screenName) {
  dom.startScreen.classList.toggle("active", screenName === "start");
  dom.gameScreen.classList.toggle("active", screenName === "game");
  dom.resultScreen.classList.toggle("active", screenName === "result");
}

function copyShareText() {
  const text = dom.shareText.value.trim();
  if (!text) {
    return;
  }

  const resetLabel = () => {
    window.setTimeout(() => {
      dom.copyShareBtn.textContent = "复制战绩文案";
    }, 1400);
  };

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => {
      dom.copyShareBtn.textContent = "已复制，发群里炫一下";
      resetLabel();
    }).catch(() => {
      fallbackCopy(text, resetLabel);
    });
    return;
  }

  fallbackCopy(text, resetLabel);
}

function fallbackCopy(text, resetLabel) {
  dom.shareText.focus();
  dom.shareText.select();

  const success = document.execCommand("copy");
  dom.copyShareBtn.textContent = success ? "已复制，发群里炫一下" : "复制失败，请手动复制";
  resetLabel();

  if (!success) {
    dom.shareText.value = text;
  }
}

function pickTemplate() {
  const dangerRatio = lerp(0.38, 0.62, difficultyFactor());
  const wantDanger = Math.random() < dangerRatio;

  const list = MESSAGE_POOL.filter((item) => item.dangerous === wantDanger);
  return list[Math.floor(Math.random() * list.length)];
}

function targetActiveCards() {
  return 2 + Math.floor(difficultyFactor() * 3.2);
}

function currentSpawnInterval(now) {
  const base = lerp(1300, 540, difficultyFactor());
  return isBulletTime(now) ? base * 1.18 : base;
}

function currentLifetimeMin() {
  return lerp(5600, 2300, difficultyFactor());
}

function currentLifetimeMax() {
  return lerp(7600, 3300, difficultyFactor());
}

function difficultyFactor() {
  return clamp(state.elapsedMs / GAME_CONFIG.rampDurationMs, 0, 1);
}

function isBulletTime(now) {
  return now < state.bulletTimeEnd;
}

function pulseApp(className) {
  dom.app.classList.remove(className);
  void dom.app.offsetWidth;
  dom.app.classList.add(className);
  window.setTimeout(() => dom.app.classList.remove(className), 240);
}

function spawnFloating(cardEl, text, type) {
  const el = document.createElement("span");
  el.className = `floating ${type}`;
  el.textContent = text;
  cardEl.appendChild(el);
  window.setTimeout(() => {
    el.remove();
  }, 760);
}

function readBestScore() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (!value) {
      return 0;
    }
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  } catch (_err) {
    return 0;
  }
}

function saveBestScore(score) {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(score));
  } catch (_err) {
    // Ignore storage failures in private/incognito contexts.
  }
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function lerp(from, to, t) {
  return from + (to - from) * t;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

setup();

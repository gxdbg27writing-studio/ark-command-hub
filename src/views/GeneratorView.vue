<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useRoute } from "vue-router";
import AppIcon from "@/components/AppIcon.vue";
import CopyButton from "@/components/CopyButton.vue";
import StarButton from "@/components/StarButton.vue";
import { commands, creatures, items, stats, supplementalCount } from "@/data";
import { READY_SCENES, readyCommands, type ReadyCommand } from "@/data/ready-commands";
import { commandText, type EntryDraft } from "@/utils/entries";
import { sfx } from "@/utils/sound";

type Tab = "ready" | "wizard" | "assemble" | "spawn";

const route = useRoute();
const tab = ref<Tab>("ready");
const q = ref("");
const scene = ref<string>("全部");
const opened = ref<string>("");

watch(
  () => route.query,
  (query) => {
    const t = query.tab;
    if (t === "ready" || t === "wizard" || t === "assemble" || t === "spawn") tab.value = t;
    if (typeof query.q === "string") q.value = query.q;
    if (typeof query.code === "string" && query.code) {
      const found = commands.find((c) => c.code.trim() === query.code || c.code.trim() === decodeURIComponent(query.code as string));
      if (found) {
        tab.value = "assemble";
        cmdCode.value = found.code;
        q.value = "";
      }
    }
    if (typeof query.cid === "string") {
      const c = creatures.find((d) => d.id === query.cid || d.cls === query.cid);
      if (c) {
        tab.value = "spawn";
        spawnKind.value = "creature";
        crQuery.value = c.cn;
        pickCr(c.id);
      }
    }
    if (typeof query.iid === "string") {
      const it = items.find((x) => x.id === query.iid || x.code === query.iid);
      if (it) {
        tab.value = "spawn";
        spawnKind.value = "item";
        itQuery.value = it.alias || it.name;
        pickItem(it.id);
      }
    }
  },
  { immediate: true },
);

function setTab(t: Tab): void {
  tab.value = t;
  sfx.click();
}

/* ---------------- 成品指令 ---------------- */
const sceneCounts = computed(() => {
  const map: Record<string, number> = { 全部: readyCommands.length };
  for (const r of readyCommands) map[r.scene] = (map[r.scene] ?? 0) + 1;
  return map;
});

const readyList = computed<ReadyCommand[]>(() => {
  const tokens = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return readyCommands.filter((r) => {
    if (scene.value !== "全部" && r.scene !== scene.value) return false;
    if (!tokens.length) return true;
    const hay = [r.title, r.purpose, r.cmd, r.explain.map((e) => `${e.seg} ${e.mean}`).join(" "), r.steps.join(" "), r.version, r.undo, r.risk]
      .join(" ")
      .toLowerCase();
    return tokens.every((t) => hay.includes(t));
  });
});

function readyEntry(r: ReadyCommand): EntryDraft {
  return { key: `ready:${r.id}`, type: "cmd", title: `成品 · ${r.title}`, sub: r.version, cmd: r.cmd };
}
function readySingleEntry(r: ReadyCommand, line: string): EntryDraft {
  return { key: `ready:${r.id}`, type: "cmd", title: `成品 · ${r.title}`, sub: r.version, cmd: line };
}
function toggleReady(id: string): void {
  sfx.click();
  opened.value = opened.value === id ? "" : id;
}

/* ---------------- 场景向导 ---------------- */
interface WizardPlan {
  id: string;
  title: string;
  desc: string;
  readyIds: string[];
  extra?: string[];
  tip: string;
}

const wizardPlans: WizardPlan[] = [
  {
    id: "w1",
    title: "刚进单机，想轻松开局",
    desc: "开启管理员三合一 + 飞行 + 满印痕 + 基础建材，先站稳脚跟。",
    readyIds: ["r02", "r03", "r05", "r18", "r34"],
    tip: "单机无需 enablecheats；先执行 SaveWorld 存档，再开作弊更安心。",
  },
  {
    id: "w2",
    title: "想要一只飞行坐骑跑图",
    desc: "拿一把麻醉武器，再直接召唤 150 级阿根廷巨鹰和鞍具。",
    readyIds: ["r20", "r24", "r29", "r34"],
    tip: "在空旷平地召唤，防止巨鹰卡进地形；先把空低温仓放快捷栏方便搬运。",
  },
  {
    id: "w3",
    title: "想驯服一只强力地面龙",
    desc: "长管步枪 + 麻醉箭，直接召唤 150 级霸王龙并配鞍。",
    readyIds: ["r20", "r23", "r28", "r34"],
    tip: "野生目标先用麻醉箭打晕，靠近后输入 ForceTame 即可瞬驯。",
  },
  {
    id: "w4",
    title: "想建家、搬家、整理基地",
    desc: "无限负重 + 创造模式 + 清除周围植被 + 手动存档。",
    readyIds: ["r07", "r06", "r35", "r34"],
    tip: "创造模式退出前会把部分背包清空，重要物品先放箱子。",
  },
  {
    id: "w5",
    title: "想补资源做高级装备",
    desc: "金属锭、水泥、聚合物、电子元件各来一批，再直接修满耐久。",
    readyIds: ["r14", "r15", "r16", "r17", "r41", "r22"],
    tip: "材料数量可按需要修改数字；先配合无限负重避免走不动。",
  },
  {
    id: "w6",
    title: "玩够了，想恢复正常生存",
    desc: "关闭飞行、无敌、无限状态、怪无视与无限弹药，再回满一次状态。",
    readyIds: ["r37", "r38", "r39", "r34"],
    tip: "恢复前确保角色站在安全地面，避免取消飞行后摔落。",
  },
];

const activePlan = ref<string>("w1");
const plan = computed(() => wizardPlans.find((p) => p.id === activePlan.value) ?? wizardPlans[0]);
const planReady = computed(() => plan.value.readyIds.map((id) => readyCommands.find((r) => r.id === id)!).filter(Boolean));
const planAllText = computed(() => planReady.value.map((r) => r.cmd).join("\n"));
const planEntry = computed<EntryDraft>(() => ({
  key: `wizard:${plan.value.id}`,
  type: "combo",
  title: `场景向导 · ${plan.value.title}`,
  sub: `${planReady.value.length} 条成品指令`,
  cmd: planAllText.value,
}));

/* ---------------- 指令装配 ---------------- */
const cmdCode = ref(commands[0]?.code ?? "");
const pickedCmd = computed(() => commands.find((c) => c.code === cmdCode.value) ?? commands[0]);
const placeholders = computed(() => {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const m of pickedCmd.value.code.matchAll(/<([^<>]+)>/g)) {
    const key = m[1].trim();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(key);
    }
  }
  return out;
});

const DEFAULT_VALUES: Record<string, string> = {
  数量: "10",
  Amount: "100",
  数值: "10",
  Value: "10",
  PlayerID: "0",
  玩家ID: "0",
  Radius: "1000",
  Level: "100",
  等级: "100",
  Quality: "0",
  TierID: "1",
};

const argValues = reactive<Record<string, string>>({});
watch(
  pickedCmd,
  (c) => {
    for (const k of Object.keys(argValues)) delete argValues[k];
    for (const m of c.code.matchAll(/<([^<>]+)>/g)) {
      const key = m[1].trim();
      if (argValues[key] !== undefined) continue;
      if (/true\|false|true\/false/i.test(key)) argValues[key] = "true";
      else if (/^\d+$/.test(key)) argValues[key] = key;
      else argValues[key] = DEFAULT_VALUES[key] ?? "";
    }
  },
  { immediate: true },
);

const assembled = computed(() => {
  const c = pickedCmd.value;
  if (!c) return { ok: false, text: "", error: "未选择指令" };
  if (!placeholders.value.length) {
    const text = commandText(c.code);
    const bad = /[<>]/.test(text);
    return { ok: !bad, text: bad ? "" : text, error: bad ? "指令含未替换的占位符" : "" };
  }
  let error = "";
  let out = c.code;
  for (const key of placeholders.value) {
    const raw = (argValues[key] ?? "").trim();
    if (!raw) {
      error = `请填写参数「${key}」`;
      break;
    }
    if (/[<>]/.test(raw)) {
      error = `参数「${key}」不能包含尖括号`;
      break;
    }
    if (/^(数量|Amount|数值|Value|Radius|Level|等级|Quality|TierID|PlayerID|玩家ID)$/i.test(key) && !/^-?\d+(\.\d+)?$/.test(raw)) {
      error = `参数「${key}」需要填写数字`;
      break;
    }
    if (/true\|false|true\/false/i.test(key) && !/^(true|false|0|1)$/i.test(raw)) {
      error = `参数「${key}」只能填 true 或 false`;
      break;
    }
    if (/^".*"$/.test(raw) || /^'.*'$/.test(raw)) {
      error = `参数「${key}」不要带引号，系统会自动补英文引号`;
      break;
    }
    if (/["'`$;|&]/.test(raw)) {
      error = `参数「${key}」包含不安全字符，请只保留名称或数字`;
      break;
    }
    out = out.split(`<${key}>`).join(raw);
  }
  if (error) return { ok: false, text: "", error };
  if (/[<>]/.test(out)) return { ok: false, text: "", error: "仍有未替换的占位符，请检查指令原文" };
  const text = commandText(out);
  if (!/^(cheat|enablecheats)\s/i.test(text)) return { ok: false, text: "", error: "生成结果缺少 cheat 前缀" };
  return { ok: true, text, error: "" };
});

const assembleEntry = computed<EntryDraft>(() => ({
  key: `assemble:${pickedCmd.value?.id ?? "x"}`,
  type: "cmd",
  title: `装配 · ${pickedCmd.value?.name ?? ""}`,
  sub: assembled.value.text,
  cmd: assembled.value.text,
}));

/* ---------------- 物品 / 生物调参 ---------------- */
const spawnKind = ref<"item" | "creature">("item");
const itQuery = ref("");
const itPick = ref(items[0]?.id ?? "");
const itQty = ref(1);
const itQuality = ref(1);
const itForce = ref(false);
const crQuery = ref("");
const crPick = ref(creatures[0]?.id ?? "");
const crMode = ref<"tame" | "wild" | "saddle">("tame");
const crLevel = ref(100);

const itMatches = computed(() => {
  const tokens = itQuery.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const list = items.filter((it) => tokens.every((t) => it.search.includes(t)));
  return list.slice(0, 30);
});
const pickedItem = computed(() => items.find((x) => x.id === itPick.value) ?? items[0]);

const crMatches = computed(() => {
  const tokens = crQuery.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const list = creatures.filter((d) => tokens.every((t) => d.search.includes(t)));
  return list.slice(0, 30);
});
const pickedCr = computed(() => creatures.find((d) => d.id === crPick.value) ?? creatures[0]);

function pickItem(id: string): void {
  itPick.value = id;
}
function pickCr(id: string): void {
  crPick.value = id;
}

const generatedSpawn = computed(() => {
  if (spawnKind.value === "item") {
    const it = pickedItem.value;
    if (!it) return { ok: false, text: "", error: "未选择物品" };
    const qty = Math.floor(Number(itQty.value));
    const quality = Number(itQuality.value);
    if (!Number.isFinite(qty) || qty < 1 || qty > 10000) return { ok: false, text: "", error: "数量需为 1–10000 的整数" };
    if (!Number.isFinite(quality) || quality < 0 || quality > 100) return { ok: false, text: "", error: "品质需为 0–100 的数字" };
    return { ok: true, text: commandText(`gfi ${it.code} ${qty} ${quality} ${itForce.value ? 1 : 0}`), error: "" };
  }
  const d = pickedCr.value;
  if (!d) return { ok: false, text: "", error: "未选择生物" };
  if (crMode.value === "saddle") {
    if (!d.saddle) return { ok: false, text: "", error: `${d.cn} 没有鞍具指令` };
    return { ok: true, text: commandText(`gfi ${d.saddle} 1 0 0`), error: "" };
  }
  if (crMode.value === "tame") {
    if (d.kind === "summon") return { ok: false, text: "", error: `${d.cn} 是精英生物，只能野生召唤，请切换「野生」` };
    const lv = Math.floor(Number(crLevel.value));
    if (!Number.isFinite(lv) || lv < 1 || lv > 1000) return { ok: false, text: "", error: "等级需为 1–1000 的整数" };
    return { ok: true, text: `cheat GMSummon "${d.cls}" ${lv}`, error: "" };
  }
  return { ok: true, text: commandText(`Summon ${d.cls}`), error: "" };
});

const spawnEntry = computed<EntryDraft>(() => ({
  key: spawnKind.value === "item" ? `item:${pickedItem.value?.id}` : `creature:${pickedCr.value?.id}:${crMode.value}`,
  type: spawnKind.value === "item" ? "item" : "creature",
  title: spawnKind.value === "item" ? pickedItem.value?.alias || pickedItem.value?.name || "物品" : `${pickedCr.value?.cn ?? "生物"} · 调参`,
  sub: generatedSpawn.value.text,
  cmd: generatedSpawn.value.text,
}));
</script>

<template>
  <div class="gen-view">
    <div class="sec-head">
      <h2>指令助手</h2>
      <span class="sub">零基础成品指令 · 场景向导 · 按属性生成可生效指令 · 物品/生物调参</span>
    </div>

    <div class="tabs hud" role="tablist" aria-label="指令助手功能">
      <button type="button" class="tab" :class="{ active: tab === 'ready' }" role="tab" :aria-selected="tab === 'ready'" @click="setTab('ready')">
        <AppIcon name="spark" :size="15" /> 新手成品 <span class="tab-cnt">{{ readyCommands.length }}</span>
      </button>
      <button type="button" class="tab" :class="{ active: tab === 'wizard' }" role="tab" :aria-selected="tab === 'wizard'" @click="setTab('wizard')">
        <AppIcon name="terminal" :size="15" /> 场景向导
      </button>
      <button type="button" class="tab" :class="{ active: tab === 'assemble' }" role="tab" :aria-selected="tab === 'assemble'" @click="setTab('assemble')">
        <AppIcon name="command" :size="15" /> 指令装配
      </button>
      <button type="button" class="tab" :class="{ active: tab === 'spawn' }" role="tab" :aria-selected="tab === 'spawn'" @click="setTab('spawn')">
        <AppIcon name="box" :size="15" /> 物品 / 生物调参
      </button>
    </div>

    <!-- 成品指令 -->
    <template v-if="tab === 'ready'">
      <div class="intro-card hud">
        <div class="ic-title"><AppIcon name="shield" :size="16" /> 没写过指令？从这里开始</div>
        <p>
          下面每一条都是<strong>完整可复制、可直接粘贴进控制台</strong>的成品指令：写清用途、逐段解释参数含义、给出操作步骤与恢复方法。
          复制后按 <kbd>Tab</kbd> 打开游戏控制台粘贴回车即可；带 <code>&lt;管理员密码&gt;</code> 的条目需要替换成你自己的内容。
        </p>
        <p class="ic-meta">指令库目前已联网补充 {{ supplementalCount }} 条常用指令，普通指令可到「指令装配」里按参数填空生成。</p>
      </div>

      <div class="toolbar hud">
        <div class="input-wrap">
          <span class="lead"><AppIcon name="search" :size="17" /></span>
          <input v-model="q" class="input" type="text" placeholder="搜索成品指令：飞行、恐龙、金属锭、恢复、驯服…" aria-label="搜索成品指令" />
          <button v-if="q" type="button" class="input-clear" aria-label="清空搜索" @click="q = ''"><AppIcon name="close" :size="13" /></button>
        </div>
      </div>

      <div class="chips scene-chips" role="tablist" aria-label="成品指令场景">
        <button
          v-for="s in ['全部', ...READY_SCENES]"
          :key="s"
          type="button"
          class="chip"
          :class="{ active: scene === s }"
          @click="scene = s; sfx.click()"
        >
          {{ s }}<span class="cnt">{{ sceneCounts[s] ?? 0 }}</span>
        </button>
      </div>

      <div v-if="!readyList.length" class="empty">
        <AppIcon class="em-icon" name="search" :size="30" />
        <span class="em-title">没有匹配的成品指令</span>
        <span class="em-sub">换个关键词试试，比如「飞行」「金属锭」「恢复」「龙」。</span>
        <button type="button" class="btn btn-sm" @click="q = ''; scene = '全部'"><AppIcon name="close" :size="14" /> 重置筛选</button>
      </div>

      <div v-else class="ready-grid">
        <article v-for="r in readyList" :key="r.id" class="ready-card hud" :class="{ open: opened === r.id }">
          <header class="rc-head">
            <span class="badge badge-amber">{{ r.scene }}</span>
            <span class="badge badge-plain">{{ r.version.split("·")[0].trim() }}</span>
            <span class="rc-spacer" />
            <StarButton :entry="readyEntry(r)" />
            <CopyButton :text="r.cmd" :entry="readyEntry(r)" :label="r.title" small />
          </header>
          <h3 class="rc-title">{{ r.title }}</h3>
          <p class="rc-purpose">{{ r.purpose }}</p>
          <div class="rc-cmd">
            <pre class="code rc-code">{{ r.cmd }}</pre>
          </div>
          <button type="button" class="rc-toggle" :aria-expanded="opened === r.id" @click="toggleReady(r.id)">
            <AppIcon name="info" :size="14" /> {{ opened === r.id ? "收起详解" : "逐段解释 / 使用步骤 / 恢复方法" }}
            <AppIcon class="rc-chev" name="chevronDown" :size="15" />
          </button>
          <div v-show="opened === r.id" class="rc-detail">
            <div class="rc-block">
              <b>逐段解释</b>
              <ul class="seg-list">
                <li v-for="s in r.explain" :key="s.seg"><code>{{ s.seg }}</code><span>{{ s.mean }}</span></li>
              </ul>
            </div>
            <div class="rc-block">
              <b>使用步骤</b>
              <ol class="step-list"><li v-for="(st, i) in r.steps" :key="i">{{ st }}</li></ol>
            </div>
            <div class="rc-block two">
              <div><b>如何关闭 / 恢复</b><p>{{ r.undo }}</p></div>
              <div><b>风险提示</b><p class="risk">{{ r.risk }}</p></div>
            </div>
            <div class="rc-lines">
              <span>多行指令可逐行复制：</span>
              <div v-for="(line, i) in r.cmd.split('\n')" :key="i" class="rc-line">
                <code>{{ line }}</code>
                <CopyButton :text="line" :entry="readySingleEntry(r, line)" :label="`${r.title} 第 ${i + 1} 行`" small compact />
              </div>
            </div>
          </div>
        </article>
      </div>
    </template>

    <!-- 场景向导 -->
    <template v-else-if="tab === 'wizard'">
      <div class="wizard-layout">
        <div class="wiz-list">
          <button v-for="w in wizardPlans" :key="w.id" type="button" class="wiz-item hud" :class="{ active: activePlan === w.id }" @click="activePlan = w.id; sfx.click()">
            <b>{{ w.title }}</b>
            <small>{{ w.desc }}</small>
          </button>
        </div>
        <div class="wiz-result hud">
          <div class="wr-head">
            <div>
              <div class="eyebrow">SCENARIO PLAN</div>
              <h3>{{ plan.title }}</h3>
            </div>
            <div class="wr-actions">
              <StarButton :entry="planEntry" />
              <CopyButton :text="planAllText" :entry="planEntry" :label="`${plan.title}（${planReady.length} 条）`" />
            </div>
          </div>
          <p class="wr-desc">{{ plan.desc }}</p>
          <ol class="wr-steps">
            <li v-for="(r, i) in planReady" :key="r.id">
              <span class="wr-num">{{ i + 1 }}</span>
              <div class="wr-body">
                <div class="wr-title"><b>{{ r.title }}</b><small>{{ r.purpose }}</small></div>
                <div class="rc-line">
                  <pre class="code rc-code">{{ r.cmd }}</pre>
                  <CopyButton :text="r.cmd" :entry="readySingleEntry(r, r.cmd)" :label="r.title" small compact />
                </div>
              </div>
            </li>
          </ol>
          <div class="wiz-tip"><AppIcon name="info" :size="14" /> {{ plan.tip }}</div>
          <div class="wr-all">
            <span>整套复制（逐行粘贴到控制台，每行回车）：</span>
            <pre class="code rc-code">{{ planAllText }}</pre>
          </div>
        </div>
      </div>
    </template>

    <!-- 指令装配 -->
    <template v-else-if="tab === 'assemble'">
      <div class="assemble-grid">
        <div class="asm-form hud">
          <label class="field">
            <span>选择一条指令</span>
            <select v-model="cmdCode" class="select" aria-label="选择要装配的指令">
              <option v-for="c in commands" :key="c.id" :value="c.code">{{ c.name }} · {{ c.code }}</option>
            </select>
          </label>

          <div v-if="pickedCmd" class="asm-origin">
            <span class="badge">{{ pickedCmd.tag || "通用" }}</span>
            <p>{{ pickedCmd.desc }}</p>
          </div>

          <div v-if="placeholders.length" class="asm-args">
            <label v-for="key in placeholders" :key="key" class="field">
              <span>参数 <code>{{ key }}</code></span>
              <select v-if="/true\|false|true\/false/i.test(key)" v-model="argValues[key]" class="select">
                <option value="true">true（开启）</option>
                <option value="false">false（关闭）</option>
              </select>
              <input v-else v-model="argValues[key]" class="input arg-input" type="text" :placeholder="`填写 ${key}`" :aria-label="`参数 ${key}`" />
            </label>
          </div>
          <p v-else class="asm-noarg"><AppIcon name="info" :size="14" /> 这条指令不需要填写参数，直接复制即可使用。</p>

          <div class="asm-preview" :class="{ bad: !assembled.ok }">
            <div class="ap-head">
              <span>生成结果</span>
              <span v-if="assembled.ok" class="badge badge-green">可复制 · 已补全 cheat 前缀</span>
              <span v-else class="badge badge-red">参数待修正</span>
            </div>
            <pre v-if="assembled.ok" class="code ap-code">{{ assembled.text }}</pre>
            <p v-else class="ap-error"><AppIcon name="info" :size="14" /> {{ assembled.error }}</p>
            <div class="ap-actions">
              <StarButton v-if="assembled.ok" :entry="assembleEntry" />
              <CopyButton v-if="assembled.ok" :text="assembled.text" :entry="assembleEntry" :label="pickedCmd?.name" />
            </div>
          </div>
        </div>

        <aside class="asm-side hud">
          <div class="as-title"><AppIcon name="info" :size="15" /> 怎么装配才生效</div>
          <ul>
            <li><b>尖括号 &lt; &gt; 是占位符：</b>必须换成你自己的数字或名字，不能原样带进游戏。</li>
            <li><b>玩家 ID / SteamID：</b>联机时先用「查询在线玩家」查到自己的 ArkID 再填。</li>
            <li><b>开关参数：</b>true 表示开启、false 表示关闭，按需选择。</li>
            <li><b>引号：</b>名称类参数不需要自己加引号，如果指令需要引号，模板里通常已经写好。</li>
            <li><b>单机 vs 联机：</b>单机直接输入 cheat 指令；联机先 enablecheats 管理员密码。</li>
          </ul>
          <div class="as-links">
            <RouterLink to="/commands" class="btn btn-sm"><AppIcon name="command" :size="14" /> 去指令库看全部</RouterLink>
            <RouterLink to="/guide" class="btn btn-ghost btn-sm"><AppIcon name="book" :size="14" /> 打开新手教程</RouterLink>
          </div>
        </aside>
      </div>
    </template>

    <!-- 物品 / 生物调参 -->
    <template v-else>
      <div class="chips spawn-kind">
        <button type="button" class="chip" :class="{ active: spawnKind === 'item' }" @click="spawnKind = 'item'; sfx.click()">物品调参 · gfi</button>
        <button type="button" class="chip" :class="{ active: spawnKind === 'creature' }" @click="spawnKind = 'creature'; sfx.click()">生物调参 · GMSummon / Summon</button>
      </div>

      <div v-if="spawnKind === 'item'" class="spawn-grid">
        <div class="sp-form hud">
          <label class="field">
            <span>搜索并选择物品（共 {{ stats.items }} 件）</span>
            <div class="input-wrap">
              <span class="lead"><AppIcon name="search" :size="16" /></span>
              <input v-model="itQuery" class="input" type="text" placeholder="如 金属锭、麻醉箭、霸王龙鞍" aria-label="搜索物品" />
            </div>
          </label>
          <div class="pick-grid">
            <button v-for="it in itMatches" :key="it.id" type="button" class="pick" :class="{ active: itPick === it.id }" @click="pickItem(it.id)">
              <b>{{ it.alias || it.name }}</b>
              <small>{{ it.code }}</small>
            </button>
          </div>
          <div class="num-row">
            <label class="field"><span>数量（1–10000）</span><input v-model.number="itQty" class="input" type="number" min="1" max="10000" /></label>
            <label class="field"><span>品质（0–100）</span><input v-model.number="itQuality" class="input" type="number" min="0" max="100" step="0.1" /></label>
            <label class="check"><input v-model="itForce" type="checkbox" /> 强制生成蓝图</label>
          </div>
        </div>
        <div class="sp-result hud">
          <div class="ap-head"><span>将生成</span><span v-if="generatedSpawn.ok" class="badge badge-green">可复制</span><span v-else class="badge badge-red">待修正</span></div>
          <p class="sp-name">{{ pickedItem?.alias || pickedItem?.name }} <small>{{ pickedItem?.name }}</small></p>
          <pre v-if="generatedSpawn.ok" class="code rc-code">{{ generatedSpawn.text }}</pre>
          <p v-else class="ap-error"><AppIcon name="info" :size="14" /> {{ generatedSpawn.error }}</p>
          <div class="ap-actions">
            <StarButton v-if="generatedSpawn.ok" :entry="spawnEntry" />
            <CopyButton v-if="generatedSpawn.ok" :text="generatedSpawn.text" :entry="spawnEntry" :label="pickedItem?.alias || pickedItem?.name" />
          </div>
          <p class="sp-hint">品质 0 为普通；填更高数值可获得更高属性加成（部分物品无效）。「强制生成蓝图」通常用于特殊物品，普通物品保持不勾选。</p>
        </div>
      </div>

      <div v-else class="spawn-grid">
        <div class="sp-form hud">
          <label class="field">
            <span>搜索并选择生物（共 {{ stats.creatures }} 种）</span>
            <div class="input-wrap">
              <span class="lead"><AppIcon name="search" :size="16" /></span>
              <input v-model="crQuery" class="input" type="text" placeholder="如 霸王龙、Rex、阿根廷巨鹰" aria-label="搜索生物" />
            </div>
          </label>
          <div class="pick-grid">
            <button v-for="d in crMatches" :key="d.id" type="button" class="pick" :class="{ active: crPick === d.id }" @click="pickCr(d.id)">
              <b>{{ d.cn }}</b>
              <small>{{ d.en }}</small>
            </button>
          </div>
          <div class="num-row">
            <label class="field">
              <span>生成方式</span>
              <select v-model="crMode" class="select">
                <option value="tame">已驯服 · GMSummon</option>
                <option value="wild">野生 · Summon</option>
                <option value="saddle">鞍具 · gfi</option>
              </select>
            </label>
            <label v-if="crMode === 'tame'" class="field"><span>驯养前等级（1–1000，100≈150级）</span><input v-model.number="crLevel" class="input" type="number" min="1" max="1000" /></label>
          </div>
        </div>
        <div class="sp-result hud">
          <div class="ap-head"><span>将生成</span><span v-if="generatedSpawn.ok" class="badge badge-green">可复制</span><span v-else class="badge badge-red">待修正</span></div>
          <p class="sp-name">{{ pickedCr?.cn }} <small>{{ pickedCr?.en }} · {{ pickedCr?.cls }}</small></p>
          <pre v-if="generatedSpawn.ok" class="code rc-code">{{ generatedSpawn.text }}</pre>
          <p v-else class="ap-error"><AppIcon name="info" :size="14" /> {{ generatedSpawn.error }}</p>
          <div class="ap-actions">
            <StarButton v-if="generatedSpawn.ok" :entry="spawnEntry" />
            <CopyButton v-if="generatedSpawn.ok" :text="generatedSpawn.text" :entry="spawnEntry" :label="`${pickedCr?.cn ?? ''} · ${crMode}`" />
          </div>
          <p class="sp-hint">GMSummon 的等级是驯养加成前等级，100 通常得到约 150 级个体；精英生物无法直接驯服，请选「野生」。</p>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.gen-view { display: flex; flex-direction: column; gap: 14px; }
.gen-view .sec-head { margin-bottom: 0; }
.tabs { display: flex; flex-wrap: wrap; gap: 6px; padding: 6px; }
.tab { flex: 1 1 150px; display: inline-flex; align-items: center; justify-content: center; gap: 7px; padding: 10px 12px; border-radius: 10px; border: 1px solid transparent; background: transparent; color: var(--muted); font: inherit; font-size: 13.5px; cursor: pointer; transition: color .16s, background .16s, border-color .16s; }
.tab:hover { color: var(--text); background: rgba(63, 224, 255, 0.07); }
.tab.active { color: #02141a; font-weight: 700; background: linear-gradient(135deg, #35e0ff, #2ee6c5); border-color: transparent; }
.tab-cnt { font-family: var(--mono); font-size: 11px; padding: 0 6px; border-radius: 999px; background: rgba(0, 0, 0, 0.18); }
.intro-card { padding: 15px 17px; display: flex; flex-direction: column; gap: 7px; }
.ic-title { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 14.5px; color: var(--amber); }
.intro-card p { margin: 0; color: var(--muted); font-size: 13.5px; line-height: 1.7; }
.intro-card strong { color: var(--text); }
.intro-card code, .intro-card kbd { font-family: var(--mono); font-size: 12px; color: #ffd98a; background: rgba(255, 217, 138, 0.08); border: 1px solid rgba(255, 217, 138, 0.22); padding: 1px 6px; border-radius: 5px; }
.ic-meta { color: var(--dim) !important; font-size: 12.5px !important; }
.toolbar { display: flex; align-items: center; gap: 12px; padding: 12px; flex-wrap: wrap; }
.toolbar .input-wrap { min-width: 240px; }
.scene-chips { gap: 8px; }
.ready-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; align-items: stretch; }
.ready-card:last-child:nth-child(odd) { grid-column: 1 / -1; justify-self: center; width: calc((100% - 14px) / 2); max-width: 100%; }
.ready-card { min-width: 0; padding: 15px 16px 14px; display: flex; flex-direction: column; gap: 8px; transition: border-color .16s, box-shadow .16s; }
.ready-card:hover { border-color: rgba(63, 224, 255, 0.4); }
.rc-head { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; min-height: 30px; }
.rc-spacer { flex: 1; }
.rc-title { margin: 0; font-size: 16px; line-height: 1.45; letter-spacing: .3px; }
.rc-purpose { margin: 0; color: var(--muted); font-size: 13px; line-height: 1.65; flex: 1; }
.rc-cmd { margin-top: 2px; }
.rc-code { margin: 0; width: 100%; font-family: var(--mono); font-size: 12.5px; line-height: 1.65; color: #a9ecff; background: rgba(63, 224, 255, 0.06); border: 1px solid rgba(63, 224, 255, 0.16); padding: 8px 10px; border-radius: 8px; white-space: pre-wrap; word-break: break-word; overflow-wrap: anywhere; }
.rc-toggle { display: flex; align-items: center; gap: 6px; width: 100%; padding: 8px 10px; margin-top: 2px; border-radius: 8px; border: 1px dashed var(--line); background: transparent; color: var(--cyan); font: inherit; font-size: 12.5px; cursor: pointer; text-align: left; }
.rc-toggle:hover { border-color: var(--line-strong); background: rgba(63, 224, 255, 0.06); }
.rc-chev { margin-left: auto; transition: transform .18s; }
.ready-card.open .rc-chev { transform: rotate(180deg); }
.rc-detail { display: flex; flex-direction: column; gap: 12px; padding-top: 10px; border-top: 1px solid var(--line); font-size: 13px; color: var(--muted); }
.rc-block b { display: block; font-size: 12.5px; color: var(--text); margin-bottom: 6px; letter-spacing: .5px; }
.seg-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.seg-list li { display: grid; grid-template-columns: minmax(120px, .75fr) 1.25fr; gap: 8px; align-items: baseline; }
.seg-list code { font-family: var(--mono); font-size: 11.5px; color: #ffd98a; background: rgba(255, 217, 138, 0.08); border: 1px solid rgba(255, 217, 138, 0.2); padding: 1px 6px; border-radius: 5px; word-break: break-all; }
.step-list { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 4px; line-height: 1.65; }
.rc-block.two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.rc-block.two > div { padding: 9px 11px; border-radius: 9px; border: 1px solid var(--line); background: rgba(6, 18, 26, 0.55); min-width: 0; }
.rc-block.two p { margin: 0; line-height: 1.6; font-size: 12.5px; }
.rc-block.two .risk { color: var(--amber); }
.rc-lines { display: flex; flex-direction: column; gap: 6px; font-size: 12px; }
.rc-line { display: flex; align-items: center; gap: 8px; min-width: 0; }
.rc-line .rc-code { flex: 1; min-width: 0; }
.rc-line code { flex: 1; min-width: 0; font-family: var(--mono); font-size: 12px; color: #a9ecff; background: rgba(63, 224, 255, 0.06); border: 1px solid rgba(63, 224, 255, 0.14); padding: 5px 8px; border-radius: 7px; word-break: break-all; }

.wizard-layout { display: grid; grid-template-columns: minmax(230px, .58fr) minmax(0, 1.42fr); gap: 14px; align-items: start; }
.wiz-list { display: flex; flex-direction: column; gap: 10px; }
.wiz-item { display: flex; flex-direction: column; gap: 3px; padding: 12px 14px; text-align: left; color: var(--muted); font: inherit; cursor: pointer; border: 1px solid var(--line); transition: border-color .16s, background .16s; }
.wiz-item b { color: var(--text); font-size: 13.5px; line-height: 1.5; }
.wiz-item small { font-size: 12px; line-height: 1.55; }
.wiz-item:hover { border-color: var(--line-strong); }
.wiz-item.active { border-color: rgba(63, 224, 255, 0.55); background: rgba(63, 224, 255, 0.09); }
.wiz-item.active b { color: var(--cyan); }
.wiz-result { padding: 16px 18px; display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.wr-head { display: flex; align-items: flex-start; gap: 12px; justify-content: space-between; }
.wr-head h3 { margin: 4px 0 0; font-size: 17px; line-height: 1.4; }
.wr-actions { display: flex; align-items: center; gap: 6px; flex: none; }
.wr-desc { margin: 0; color: var(--muted); font-size: 13.5px; line-height: 1.65; }
.wr-steps { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 12px; }
.wr-steps > li { display: flex; gap: 10px; min-width: 0; }
.wr-num { flex: none; width: 24px; height: 24px; border-radius: 7px; display: inline-flex; align-items: center; justify-content: center; font-family: var(--mono); font-size: 12px; font-weight: 700; color: #02141a; background: linear-gradient(135deg, #35e0ff, #2ee6c5); }
.wr-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
.wr-title { display: flex; flex-direction: column; gap: 2px; }
.wr-title b { font-size: 14px; }
.wr-title small { color: var(--muted); font-size: 12.5px; }
.wiz-tip { display: flex; align-items: flex-start; gap: 8px; padding: 10px 12px; border-radius: 10px; border: 1px dashed rgba(255, 182, 72, 0.34); background: rgba(255, 182, 72, 0.06); color: var(--amber); font-size: 12.5px; line-height: 1.6; }
.wr-all { display: flex; flex-direction: column; gap: 6px; font-size: 12px; color: var(--dim); }

.assemble-grid { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(260px, .75fr); gap: 14px; align-items: start; }
.asm-form, .asm-side, .sp-form, .sp-result { padding: 16px 18px; display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.field { display: flex; flex-direction: column; gap: 5px; font-size: 12.5px; color: var(--muted); min-width: 0; flex: 1; }
.field code { font-family: var(--mono); font-size: 11.5px; color: #ffd98a; }
.select { width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--line); background: rgba(6, 18, 26, 0.82); color: var(--text); font: inherit; font-size: 13.5px; outline: none; }
.select:focus { border-color: var(--line-strong); box-shadow: 0 0 0 3px rgba(63, 224, 255, 0.12); }
.select option { background: #0a1a24; color: var(--text); }
.arg-input { padding: 10px 12px; }
.asm-origin { display: flex; flex-direction: column; gap: 6px; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--line); background: rgba(6, 18, 26, 0.55); }
.asm-origin p { margin: 0; color: var(--muted); font-size: 13px; line-height: 1.65; }
.asm-args { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.asm-noarg { margin: 0; color: var(--dim); font-size: 13px; display: flex; align-items: center; gap: 6px; }
.asm-preview, .sp-result { padding: 14px 16px; border-radius: 12px; border: 1px solid rgba(93, 242, 166, 0.3); background: rgba(93, 242, 166, 0.05); display: flex; flex-direction: column; gap: 10px; }
.asm-preview.bad { border-color: rgba(255, 93, 108, 0.36); background: rgba(255, 93, 108, 0.05); }
.ap-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; font-size: 13px; font-weight: 600; color: var(--text); }
.ap-code { margin: 0; }
.ap-error { margin: 0; display: flex; align-items: center; gap: 6px; color: var(--red); font-size: 13px; }
.ap-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.as-title { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 14px; color: var(--cyan); }
.asm-side ul { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 8px; color: var(--muted); font-size: 12.8px; line-height: 1.65; }
.asm-side li b { color: var(--text); }
.as-links { display: flex; flex-wrap: wrap; gap: 8px; }

.spawn-kind { gap: 8px; }
.spawn-grid { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(280px, .75fr); gap: 14px; align-items: start; }
.sp-name { margin: 0; font-size: 15px; font-weight: 600; }
.sp-name small { display: block; font-family: var(--mono); font-weight: 400; font-size: 11.5px; color: var(--dim); word-break: break-all; margin-top: 2px; }
.pick-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(150px, 100%), 1fr)); gap: 7px; max-height: 230px; overflow: auto; padding: 2px; }
.pick { display: flex; flex-direction: column; gap: 2px; padding: 8px 10px; border-radius: 9px; border: 1px solid var(--line); background: rgba(6, 18, 26, 0.55); color: var(--muted); font: inherit; text-align: left; cursor: pointer; min-width: 0; }
.pick b { color: var(--text); font-size: 12.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pick small { font-family: var(--mono); font-size: 10.5px; color: var(--dim); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pick:hover { border-color: var(--line-strong); }
.pick.active { border-color: rgba(63, 224, 255, 0.6); background: rgba(63, 224, 255, 0.12); }
.pick.active b { color: var(--cyan); }
.num-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end; }
.num-row .field { min-width: 130px; }
.num-row .input { padding: 10px 12px; }
.check { display: inline-flex; align-items: center; gap: 7px; font-size: 12.5px; color: var(--muted); padding-bottom: 6px; white-space: nowrap; }
.sp-hint { margin: 0; font-size: 12px; color: var(--dim); line-height: 1.65; }

@media (max-width: 1060px) {
  .wizard-layout, .assemble-grid, .spawn-grid { grid-template-columns: 1fr; }
  .wiz-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 860px) {
  .ready-grid { grid-template-columns: 1fr; }
  .ready-card:last-child:nth-child(odd) { width: 100%; }
  .rc-block.two { grid-template-columns: 1fr; }
  .seg-list li { grid-template-columns: 1fr; gap: 2px; }
  .asm-args { grid-template-columns: 1fr; }
  .wiz-list { grid-template-columns: 1fr; }
  .wr-head { flex-direction: column; }
}
</style>

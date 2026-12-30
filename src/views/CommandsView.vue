<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import AppIcon from "@/components/AppIcon.vue";
import CopyButton from "@/components/CopyButton.vue";
import StarButton from "@/components/StarButton.vue";
import { cmdCountByCat, CMD_CATS, stats } from "@/data";
import { filterCommands } from "@/utils/search";
import { cmdDraft, commandText } from "@/utils/entries";
import { state } from "@/utils/store";
import { sfx } from "@/utils/sound";

const route = useRoute();
const cat = ref<string>("all");
const q = ref("");
const favOnly = ref(false);

watch(
  () => route.query.cat,
  (v) => {
    cat.value = typeof v === "string" && v ? v : "all";
  },
  { immediate: true },
);

const favSet = computed(() => new Set(state.favorites.map((f) => f.key)));
const list = computed(() => filterCommands(q.value, cat.value, favOnly.value, favSet.value, "cmd"));

const catMeta = Object.fromEntries(CMD_CATS.map((c) => [c.key, c]));
const catTint = (key: string): string => catMeta[key as keyof typeof catMeta]?.tint ?? "#3fe0ff";
const catLabel = (key: string): string => catMeta[key as keyof typeof catMeta]?.label ?? key;

/** 是否为 enablecheats 这类不能加 cheat 前缀的独立控制台指令 */
function isStandalone(code: string): boolean {
  return /^enablecheats(\s|$)/i.test(code.trim());
}
/** 卡片显示的指令统一补全 cheat 前缀（enablecheats 除外），确保“所见即所复制” */
function needsPrefix(code: string): boolean {
  return !isStandalone(code);
}
function codeBody(code: string): string {
  return code.trim().replace(/^cheat\s/i, "");
}

function pickCat(key: string): void {
  if (cat.value === key) return;
  sfx.click();
  cat.value = key;
}
function reset(): void {
  q.value = "";
  cat.value = "all";
  favOnly.value = false;
  sfx.click();
}
</script>

<template>
  <div class="commands">
    <div class="sec-head">
      <h2>指令库</h2>
      <span class="sub">共 {{ stats.commands }} 条 · 全部带中文说明，点「复制」自动补全 cheat 前缀</span>
    </div>

    <div class="toolbar hud">
      <div class="input-wrap">
        <span class="lead"><AppIcon name="search" :size="17" /></span>
        <input v-model="q" class="input" type="text" placeholder="搜索指令：中文名 / 英文代码 / 说明，如 无敌、god、传送、gmsummon" aria-label="搜索指令" />
        <button v-if="q" type="button" class="input-clear" aria-label="清空搜索" @click="q = ''"><AppIcon name="close" :size="13" /></button>
      </div>
      <button type="button" class="chip chip-fav" :class="{ active: favOnly }" :aria-pressed="favOnly" @click="favOnly = !favOnly; sfx.click()">
        <AppIcon name="star" :size="13" /> 只看收藏
      </button>
    </div>

    <div class="chips cat-chips" role="tablist" aria-label="指令分类">
      <button type="button" class="chip" :class="{ active: cat === 'all' }" @click="pickCat('all')">全部<span class="cnt">{{ stats.commands }}</span></button>
      <button v-for="c in CMD_CATS" :key="c.key" type="button" class="chip" :class="{ active: cat === c.key }" @click="pickCat(c.key)">
        {{ c.label }}<span class="cnt">{{ cmdCountByCat[c.key] ?? 0 }}</span>
      </button>
    </div>

    <div class="result-bar">
      <span class="result-count"><b>{{ list.length }}</b> 条结果</span>
      <span v-if="q || cat !== 'all' || favOnly" class="result-cond">
        <span v-if="cat !== 'all'">分类：{{ catLabel(cat) }}</span>
        <span v-if="q">关键词：{{ q }}</span>
        <span v-if="favOnly">仅收藏</span>
        <button type="button" class="link-btn" @click="reset">重置筛选</button>
      </span>
    </div>

    <div v-if="!list.length" class="empty">
      <AppIcon class="em-icon" name="search" :size="30" />
      <span class="em-title">没有匹配的指令</span>
      <span class="em-sub">{{ favOnly ? "当前筛选下还没有收藏的指令，取消「只看收藏」或先去收藏几条。" : "换个关键词试试，比如「god」「飞行」「gfi」「时间」。" }}</span>
      <button type="button" class="btn btn-sm" @click="reset"><AppIcon name="close" :size="14" /> 重置筛选</button>
    </div>

    <div v-else class="cmd-grid">
      <article v-for="c in list" :key="c.id" class="cmd-card hud" :style="{ '--tint': catTint(c.cat) }">
        <header class="cc-head">
          <span class="badge" :style="{ '--tint': catTint(c.cat) }">{{ catLabel(c.cat) }}</span>
          <span v-if="c.tag" class="badge badge-plain">{{ c.tag }}</span>
          <span class="cc-spacer" />
          <StarButton :entry="cmdDraft(c)" />
          <CopyButton :text="commandText(c.code)" :entry="cmdDraft(c)" :label="c.name" small />
        </header>
        <h3 class="cc-name">{{ c.name }}</h3>
        <div class="cmdline">
          <code class="code"><span v-if="needsPrefix(c.code)" class="cheat">cheat </span>{{ codeBody(c.code) }}</code>
        </div>
        <p v-if="c.desc" class="cc-desc">{{ c.desc }}</p>
      </article>
    </div>
  </div>
</template>

<style scoped>
.toolbar { display: flex; align-items: center; gap: 12px; padding: 12px; margin-bottom: 12px; flex-wrap: wrap; }
.toolbar .input-wrap { min-width: 240px; }
.cat-chips { margin-bottom: 16px; }
.result-bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin: 0 2px 14px; font-size: 13px; color: var(--muted); }
.result-count b { color: var(--cyan); font-family: var(--mono); font-size: 15px; }
.result-cond { display: inline-flex; align-items: center; gap: 10px; flex-wrap: wrap; color: var(--dim); }
.result-cond > span { padding: 1px 8px; border-radius: 6px; background: rgba(63, 224, 255, 0.07); border: 1px solid var(--line); color: var(--muted); }
.link-btn { border: none; background: transparent; color: var(--amber); cursor: pointer; font: inherit; padding: 0; }
.link-btn:hover { text-decoration: underline; }

.cmd-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(400px, 100%), 1fr)); gap: 14px; }
.cmd-card { min-width: 0; padding: 15px 16px 16px; display: flex; flex-direction: column; gap: 8px; transition: border-color 0.18s, transform 0.18s, box-shadow 0.18s; }
.cmd-card:hover { border-color: color-mix(in srgb, var(--tint) 42%, transparent); transform: translateY(-2px); box-shadow: 0 18px 40px -24px color-mix(in srgb, var(--tint) 70%, transparent); }
.cmd-card::before { border-top-color: var(--tint); border-left-color: var(--tint); opacity: 0.55; }
.cmd-card::after { border-bottom-color: var(--tint); border-right-color: var(--tint); opacity: 0.55; }
.cc-head { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.cc-spacer { flex: 1; min-width: 4px; }
.cc-name { margin: 0; font-size: 16px; letter-spacing: 0.4px; line-height: 1.4; }
.cc-desc { margin: 0; color: var(--muted); font-size: 13px; line-height: 1.65; overflow-wrap: anywhere; word-break: break-word; }

@media (max-width: 640px) {
  .cmd-grid { grid-template-columns: minmax(0, 1fr); }
}
</style>

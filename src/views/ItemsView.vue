<script setup lang="ts">
import { computed, ref, watch } from "vue";
import AppIcon from "@/components/AppIcon.vue";
import CopyButton from "@/components/CopyButton.vue";
import StarButton from "@/components/StarButton.vue";
import { ITEM_CATS, itemCatList, stats } from "@/data";
import { filterItems } from "@/utils/search";
import { itemDraft } from "@/utils/entries";
import { state } from "@/utils/store";
import { sfx } from "@/utils/sound";

const PAGE = 60;

const q = ref("");
const cat = ref("all");
const favOnly = ref(false);
const visible = ref(PAGE);

const favSet = computed(() => new Set(state.favorites.map((f) => f.key)));
const itemCatLabel = (key: string): string => ITEM_CATS[key] ?? key;
const list = computed(() => filterItems(q.value, cat.value, favOnly.value, favSet.value, "item"));
const shown = computed(() => list.value.slice(0, visible.value));

watch([q, cat, favOnly], () => {
  visible.value = PAGE;
});

function loadMore(): void {
  sfx.click();
  visible.value += PAGE;
}
function reset(): void {
  q.value = "";
  cat.value = "all";
  favOnly.value = false;
  sfx.click();
}
</script>

<template>
  <div class="items-view">
    <div class="sec-head">
      <h2>物品库</h2>
      <span class="sub">共 {{ stats.items }} 件 · 全部配中文名，英文原名 / 代码也能搜 · 复制即得完整 gfi 指令</span>
    </div>

    <div class="toolbar hud">
      <div class="input-wrap">
        <span class="lead"><AppIcon name="search" :size="17" /></span>
        <input v-model="q" class="input" type="text" placeholder="搜索物品：中文名 / 英文名 / 代码，如 泰克步枪、麻醉箭、Rifle、Element" aria-label="搜索物品" />
        <button v-if="q" type="button" class="input-clear" aria-label="清空搜索" @click="q = ''"><AppIcon name="close" :size="13" /></button>
      </div>
      <label class="select-wrap">
        <span class="select-label">分类</span>
        <select v-model="cat" class="select" aria-label="物品分类">
          <option value="all">全部（{{ stats.items }}）</option>
          <option v-for="c in itemCatList" :key="c.key" :value="c.key">{{ c.label }}（{{ c.count }}）</option>
        </select>
        <AppIcon class="select-arrow" name="chevronDown" :size="15" />
      </label>
      <button type="button" class="chip chip-fav" :class="{ active: favOnly }" :aria-pressed="favOnly" @click="favOnly = !favOnly; sfx.click()">
        <AppIcon name="star" :size="13" /> 只看收藏
      </button>
    </div>

    <div class="result-bar">
      <span class="result-count">匹配 <b>{{ list.length }}</b> 件 · 已显示 <b>{{ Math.min(visible, list.length) }}</b> 件</span>
      <span v-if="q || cat !== 'all' || favOnly" class="result-cond">
        <span v-if="cat !== 'all'">分类：{{ itemCatList.find((c) => c.key === cat)?.label ?? cat }}</span>
        <span v-if="q">关键词：{{ q }}</span>
        <span v-if="favOnly">仅收藏</span>
        <button type="button" class="link-btn" @click="reset">重置筛选</button>
      </span>
    </div>

    <div v-if="!list.length" class="empty">
      <AppIcon class="em-icon" name="search" :size="30" />
      <span class="em-title">没有匹配的物品</span>
      <span class="em-sub">换个中文名或英文名试一下，比如「泰克」「麻醉」「Saddle」。</span>
      <button type="button" class="btn btn-sm" @click="reset"><AppIcon name="close" :size="14" /> 重置筛选</button>
    </div>

    <template v-else>
      <div class="item-grid">
        <article v-for="it in shown" :key="it.id" class="item-card hud">
          <header class="ic-head">
            <span class="badge badge-plain">{{ itemCatLabel(it.cat) }}</span>
            <span class="cc-spacer" />
            <StarButton :entry="itemDraft(it)" />
            <CopyButton :text="it.cmd" :entry="itemDraft(it)" :label="it.alias" small />
          </header>
          <h3 class="ic-name">{{ it.alias || it.name }}</h3>
          <div class="ic-en">{{ it.name }}</div>
          <code class="code ic-code">{{ it.cmd }}</code>
          <RouterLink class="ic-tune" :to="{ path: '/generator', query: { tab: 'spawn', iid: it.id } }">
            <AppIcon name="terminal" :size="12" /> 调数量 / 品质
          </RouterLink>
        </article>
      </div>

      <div v-if="visible < list.length" class="load-more">
        <button type="button" class="btn btn-amber" @click="loadMore">
          <AppIcon name="chevronDown" :size="16" /> 加载更多（还剩 {{ list.length - visible }} 件）
        </button>
      </div>
      <p v-else class="list-end">— 已显示全部 {{ list.length }} 件 —</p>
    </template>
  </div>
</template>

<style scoped>
.toolbar { display: flex; align-items: center; gap: 12px; padding: 12px; margin-bottom: 12px; flex-wrap: wrap; }
.toolbar .input-wrap { min-width: 240px; }
.select-wrap { position: relative; display: inline-flex; align-items: center; gap: 8px; padding: 0 12px; height: 44px; border-radius: 11px; border: 1px solid var(--line); background: rgba(6, 18, 26, 0.82); }
.select-label { font-size: 12px; color: var(--dim); letter-spacing: 1px; flex: none; }
.select { appearance: none; -webkit-appearance: none; border: none; outline: none; background: transparent; color: var(--text); font: inherit; font-size: 14px; padding-right: 22px; cursor: pointer; height: 100%; }
.select option { background: #0a1a24; color: var(--text); }
.select-arrow { position: absolute; right: 10px; color: var(--dim); pointer-events: none; }
.select-wrap:focus-within { border-color: var(--line-strong); box-shadow: 0 0 0 3px rgba(63, 224, 255, 0.12); }

.result-bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin: 0 2px 14px; font-size: 13px; color: var(--muted); }
.result-count b { color: #ff8a5c; font-family: var(--mono); font-size: 14px; }
.result-cond { display: inline-flex; align-items: center; gap: 10px; flex-wrap: wrap; color: var(--dim); }
.result-cond > span { padding: 1px 8px; border-radius: 6px; background: rgba(63, 224, 255, 0.07); border: 1px solid var(--line); color: var(--muted); }
.link-btn { border: none; background: transparent; color: var(--amber); cursor: pointer; font: inherit; padding: 0; }
.link-btn:hover { text-decoration: underline; }

.item-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr)); gap: 12px; align-items: stretch; }
.item-card:last-child:nth-child(odd) { grid-column: 1 / -1; justify-self: center; width: calc((100% - 12px) / 2); max-width: 100%; }
.item-card { min-width: 0; padding: 13px 14px 14px; display: flex; flex-direction: column; gap: 5px; height: 100%; transition: border-color 0.16s, transform 0.16s, box-shadow 0.16s; }
.item-card:hover { border-color: rgba(255, 138, 92, 0.42); transform: translateY(-2px); box-shadow: 0 16px 36px -24px rgba(255, 138, 92, 0.6); }
.item-card::before { border-top-color: #ff8a5c; border-left-color: #ff8a5c; opacity: 0.5; }
.item-card::after { border-bottom-color: #ff8a5c; border-right-color: #ff8a5c; opacity: 0.5; }
.ic-head { display: flex; align-items: center; gap: 6px; margin-bottom: 2px; }
.cc-spacer { flex: 1; }
.ic-name { margin: 0; font-size: 16px; letter-spacing: 0.3px; line-height: 1.4; }
.ic-en { color: var(--dim); font-size: 12px; font-family: var(--mono); line-height: 1.4; }
.ic-code { margin-top: 4px; font-size: 12px; color: #ffc79f; background: rgba(255, 138, 92, 0.07); border-color: rgba(255, 138, 92, 0.16); }
.ic-tune { margin-top: auto; padding-top: 4px; display: inline-flex; align-items: center; gap: 5px; font-size: 12px; color: var(--cyan); align-self: flex-start; }
.ic-tune:hover { text-decoration: underline; }
@media (max-width: 640px) {
  .item-grid { grid-template-columns: minmax(0, 1fr); }
  .item-card:last-child:nth-child(odd) { width: 100%; }
}
.load-more { display: flex; justify-content: center; margin: 22px 0 6px; }
.list-end { text-align: center; color: var(--dim); font-size: 12px; margin: 20px 0 4px; }
</style>

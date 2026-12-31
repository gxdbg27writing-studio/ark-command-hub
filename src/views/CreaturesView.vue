<script setup lang="ts">
import { computed, ref } from "vue";
import AppIcon from "@/components/AppIcon.vue";
import CopyButton from "@/components/CopyButton.vue";
import StarButton from "@/components/StarButton.vue";
import { stats } from "@/data";
import { filterCreatures } from "@/utils/search";
import { creatureDraft } from "@/utils/entries";
import { state } from "@/utils/store";
import { sfx } from "@/utils/sound";

const q = ref("");
const favOnly = ref(false);

const favSet = computed(() => new Set(state.favorites.map((f) => f.key)));
const list = computed(() => filterCreatures(q.value, favOnly.value, favSet.value, "creature"));

function reset(): void {
  q.value = "";
  favOnly.value = false;
  sfx.click();
}
</script>

<template>
  <div class="creatures-view">
    <div class="sec-head">
      <h2>生物库</h2>
      <span class="sub">共 {{ stats.creatures }} 种 · 复制 GMSummon 直接生成 150 级已驯服个体；鞍具指令一并配好</span>
    </div>

    <div class="toolbar hud">
      <div class="input-wrap">
        <span class="lead"><AppIcon name="search" :size="17" /></span>
        <input v-model="q" class="input" type="text" placeholder="搜索生物：中文名 / 英文名 / 类名，如 霸王龙、Rex、Argentavis" aria-label="搜索生物" />
        <button v-if="q" type="button" class="input-clear" aria-label="清空搜索" @click="q = ''"><AppIcon name="close" :size="13" /></button>
      </div>
      <button type="button" class="chip chip-fav" :class="{ active: favOnly }" :aria-pressed="favOnly" @click="favOnly = !favOnly; sfx.click()">
        <AppIcon name="star" :size="13" /> 只看收藏
      </button>
    </div>

    <div class="hint-bar">
      <AppIcon name="info" :size="15" />
      <span>GMSummon 最后的数字是「不含驯养加成的等级」：填 <b>100</b> 生成后约为 150 级；想要更高可以直接改数字。</span>
    </div>

    <div class="result-bar">
      <span class="result-count"><b>{{ list.length }}</b> 种生物</span>
      <span v-if="q || favOnly" class="result-cond">
        <span v-if="q">关键词：{{ q }}</span>
        <span v-if="favOnly">仅收藏</span>
        <button type="button" class="link-btn" @click="reset">重置筛选</button>
      </span>
    </div>

    <div v-if="!list.length" class="empty">
      <AppIcon class="em-icon" name="search" :size="30" />
      <span class="em-title">没有匹配的生物</span>
      <span class="em-sub">试试中文名或英文名，例如「霸王龙」「Rex」「翼龙」。</span>
      <button type="button" class="btn btn-sm" @click="reset"><AppIcon name="close" :size="14" /> 重置筛选</button>
    </div>

    <div v-else class="dino-grid">
      <article v-for="d in list" :key="d.id" class="dino-card hud" :class="{ alpha: d.kind === 'summon' }">
        <header class="dc-head">
          <span v-if="d.kind === 'summon'" class="badge badge-red">精英 · 仅野生</span>
          <span v-else class="badge" style="--tint: #ff6b9d">可驯服</span>
          <span v-if="d.saddle" class="badge badge-green">带鞍具</span>
          <span class="cc-spacer" />
          <StarButton :entry="creatureDraft(d)" />
        </header>

        <h3 class="dc-name">{{ d.cn }}</h3>
        <div class="dc-sub"><span>{{ d.en }}</span><code>{{ d.cls }}</code></div>

        <div class="dc-cmds">
          <div v-if="d.tameCmd" class="cr-row">
            <span class="cr-label">已驯服</span>
            <code class="code">{{ d.tameCmd }}</code>
            <CopyButton :text="d.tameCmd" :entry="creatureDraft(d, 'tame')" :label="`${d.cn} · 已驯服`" small compact />
          </div>
          <div class="cr-row">
            <span class="cr-label">{{ d.kind === "summon" ? "野生" : "野生" }}</span>
            <code class="code">{{ d.wildCmd }}</code>
            <CopyButton :text="d.wildCmd" :entry="creatureDraft(d, 'wild')" :label="`${d.cn} · 野生`" small compact />
          </div>
          <div v-if="d.saddleCmd" class="cr-row">
            <span class="cr-label">鞍具</span>
            <code class="code">{{ d.saddleCmd }}</code>
            <CopyButton :text="d.saddleCmd" :entry="creatureDraft(d, 'saddle')" :label="`${d.cn} 鞍具`" small compact />
          </div>
        </div>
        <p v-if="d.kind === 'summon'" class="dc-note">精英生物无法直接 GMSummon 驯服，用 Summon 召唤后按常规方式处理。</p>
        <RouterLink class="dc-tune" :to="{ path: '/generator', query: { tab: 'spawn', cid: d.id } }">
          <AppIcon name="terminal" :size="13" /> 调等级 / 生成方式
        </RouterLink>
      </article>
    </div>
  </div>
</template>

<style scoped>
.toolbar { display: flex; align-items: center; gap: 12px; padding: 12px; margin-bottom: 12px; flex-wrap: wrap; }
.toolbar .input-wrap { min-width: 240px; }
.hint-bar { display: flex; align-items: center; gap: 8px; padding: 9px 13px; margin-bottom: 14px; border-radius: 10px; border: 1px dashed rgba(255, 182, 72, 0.3); background: rgba(255, 182, 72, 0.06); color: var(--muted); font-size: 13px; }
.hint-bar .icon { color: var(--amber); flex: none; }
.hint-bar b { color: var(--amber); font-family: var(--mono); }
.result-bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin: 0 2px 14px; font-size: 13px; color: var(--muted); }
.result-count b { color: #ff6b9d; font-family: var(--mono); font-size: 15px; }
.result-cond { display: inline-flex; align-items: center; gap: 10px; flex-wrap: wrap; color: var(--dim); }
.result-cond > span { padding: 1px 8px; border-radius: 6px; background: rgba(63, 224, 255, 0.07); border: 1px solid var(--line); color: var(--muted); }
.link-btn { border: none; background: transparent; color: var(--amber); cursor: pointer; font: inherit; padding: 0; }
.link-btn:hover { text-decoration: underline; }

.dino-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(400px, 100%), 1fr)); gap: 14px; align-items: stretch; }
.dino-card:last-child:nth-child(odd) { grid-column: 1 / -1; justify-self: center; width: calc((100% - 14px) / 2); max-width: 100%; }
.dino-card { min-width: 0; padding: 14px 15px 15px; display: flex; flex-direction: column; gap: 8px; height: 100%; transition: border-color 0.16s, transform 0.16s, box-shadow 0.16s; }
.dino-card:hover { border-color: rgba(255, 107, 157, 0.42); transform: translateY(-2px); box-shadow: 0 16px 36px -24px rgba(255, 107, 157, 0.6); }
.dino-card::before { border-top-color: #ff6b9d; border-left-color: #ff6b9d; opacity: 0.5; }
.dino-card::after { border-bottom-color: #ff6b9d; border-right-color: #ff6b9d; opacity: 0.5; }
.dino-card.alpha::before, .dino-card.alpha::after { border-color: var(--red); }
.dc-head { display: flex; align-items: center; gap: 6px; }
.cc-spacer { flex: 1; }
.dc-name { margin: 0; font-size: 17px; letter-spacing: 0.4px; line-height: 1.35; }
.dc-sub { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; font-size: 12px; color: var(--dim); }
.dc-sub span { font-family: var(--mono); }
.dc-sub code { font-family: var(--mono); font-size: 11.5px; color: #ffb3c9; background: rgba(255, 107, 157, 0.08); border: 1px solid rgba(255, 107, 157, 0.16); padding: 1px 6px; border-radius: 5px; word-break: break-all; }
.dc-cmds { display: flex; flex-direction: column; gap: 6px; margin-top: 2px; }
.cr-row { display: flex; align-items: center; gap: 8px; min-width: 0; }
.cr-label { flex: none; width: 44px; font-size: 11.5px; color: var(--muted); text-align: right; }
.cr-row .code { font-size: 12px; padding: 4px 8px; }
.dc-note { margin: 0; font-size: 12px; color: var(--dim); overflow-wrap: anywhere; }
.dc-tune { margin-top: auto; padding-top: 8px; border-top: 1px dashed var(--line); display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: var(--cyan); align-self: flex-start; }
.dc-tune:hover { text-decoration: underline; }

@media (max-width: 640px) {
  .dino-grid { grid-template-columns: minmax(0, 1fr); }
  .dino-card:last-child:nth-child(odd) { width: 100%; }
}
</style>

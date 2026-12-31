<script setup lang="ts">
import { computed, ref } from "vue";
import AppIcon from "@/components/AppIcon.vue";
import CopyButton from "@/components/CopyButton.vue";
import StarButton from "@/components/StarButton.vue";
import { combos } from "@/data";
import { filterCombos } from "@/utils/search";
import { comboDraft } from "@/utils/entries";
import { state } from "@/utils/store";
import { sfx } from "@/utils/sound";

const q = ref("");
const favOnly = ref(false);

const favSet = computed(() => new Set(state.favorites.map((f) => f.key)));
const list = computed(() => filterCombos(q.value, favOnly.value, favSet.value, "combo"));

function reset(): void {
  q.value = "";
  favOnly.value = false;
  sfx.click();
}
</script>

<template>
  <div class="combos-view">
    <div class="sec-head">
      <h2>连招库</h2>
      <span class="sub">共 {{ combos.length }} 套常用组合 · 「复制全部」一次带走多行指令，按顺序粘贴到控制台逐行回车</span>
    </div>

    <div class="toolbar hud">
      <div class="input-wrap">
        <span class="lead"><AppIcon name="search" :size="17" /></span>
        <input v-model="q" class="input" type="text" placeholder="搜索连招：标题 / 说明 / 指令，如 泰克、飞行、拆家、满级" aria-label="搜索连招" />
        <button v-if="q" type="button" class="input-clear" aria-label="清空搜索" @click="q = ''"><AppIcon name="close" :size="13" /></button>
      </div>
      <button type="button" class="chip chip-fav" :class="{ active: favOnly }" :aria-pressed="favOnly" @click="favOnly = !favOnly; sfx.click()">
        <AppIcon name="star" :size="13" /> 只看收藏
      </button>
    </div>

    <div class="hint-bar">
      <AppIcon name="info" :size="15" />
      <span>连招里的指令按顺序<strong>逐条执行</strong>：复制全部后会得到多行文本，粘贴到控制台时请逐行回车；带参数的位置按你的服务器 / 存档情况替换。</span>
    </div>

    <div v-if="!list.length" class="empty">
      <AppIcon class="em-icon" name="search" :size="30" />
      <span class="em-title">没有匹配的连招</span>
      <span class="em-sub">换个关键词试试，比如「泰克」「资源」「时间」。</span>
      <button type="button" class="btn btn-sm" @click="reset"><AppIcon name="close" :size="14" /> 重置筛选</button>
    </div>

    <div v-else class="combo-grid">
      <article v-for="cb in list" :key="cb.id" class="combo-card hud">
        <header class="cb-head">
          <span class="cb-index">COMBO {{ String(combos.indexOf(cb) + 1).padStart(2, "0") }}</span>
          <span class="cc-spacer" />
          <StarButton :entry="comboDraft(cb)" />
          <CopyButton :text="cb.fullCmd" :entry="comboDraft(cb)" :label="`${cb.title}（${cb.cmds.length} 条）`" small />
        </header>
        <h3 class="cb-title">{{ cb.title }}</h3>
        <p class="cb-desc">{{ cb.desc }}</p>
        <ol class="cb-list">
          <li v-for="(cmd, i) in cb.cmds" :key="i" class="cb-line">
            <span class="cb-num">{{ i + 1 }}</span>
            <code class="code">{{ cmd }}</code>
            <CopyButton :text="cmd" :entry="comboDraft(cb)" :label="cmd" small compact />
          </li>
        </ol>
      </article>
    </div>
  </div>
</template>

<style scoped>
.toolbar { display: flex; align-items: center; gap: 12px; padding: 12px; margin-bottom: 14px; flex-wrap: wrap; }
.toolbar .input-wrap { min-width: 240px; }
.hint-bar { display: flex; align-items: flex-start; gap: 8px; padding: 9px 13px; margin-bottom: 14px; border-radius: 10px; border: 1px dashed rgba(255, 182, 72, 0.3); background: rgba(255, 182, 72, 0.06); color: var(--muted); font-size: 13px; line-height: 1.6; }
.hint-bar .icon { color: var(--amber); flex: none; margin-top: 2px; }
.hint-bar strong { color: var(--amber); font-weight: 600; }
.combo-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(460px, 100%), 1fr)); gap: 14px; align-items: stretch; }
.combo-card:last-child:nth-child(odd) { grid-column: 1 / -1; justify-self: center; width: calc((100% - 14px) / 2); max-width: 100%; }
.combo-card { min-width: 0; padding: 15px 16px 16px; display: flex; flex-direction: column; gap: 8px; height: 100%; transition: border-color 0.16s, transform 0.16s, box-shadow 0.16s; }
.combo-card:hover { border-color: rgba(255, 182, 72, 0.42); transform: translateY(-2px); box-shadow: 0 16px 36px -24px rgba(255, 182, 72, 0.55); }
.combo-card::before { border-top-color: var(--amber); border-left-color: var(--amber); opacity: 0.55; }
.combo-card::after { border-bottom-color: var(--amber); border-right-color: var(--amber); opacity: 0.55; }
.cb-head { display: flex; align-items: center; gap: 6px; }
.cc-spacer { flex: 1; }
.cb-index { font-family: var(--mono); font-size: 11px; letter-spacing: 2px; color: var(--amber); background: rgba(255, 182, 72, 0.1); border: 1px solid rgba(255, 182, 72, 0.28); padding: 2px 8px; border-radius: 6px; }
.cb-title { margin: 0; font-size: 16.5px; letter-spacing: 0.4px; line-height: 1.45; }
.cb-desc { margin: 0; color: var(--muted); font-size: 13px; overflow-wrap: anywhere; }
.cb-list { list-style: none; margin: 4px 0 0; padding: 0; display: flex; flex-direction: column; gap: 6px; flex: 1; }
.cb-line { display: flex; align-items: center; gap: 8px; min-width: 0; }
.cb-num { flex: none; width: 22px; height: 22px; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; font-family: var(--mono); font-size: 11px; color: var(--bg); background: var(--amber); font-weight: 700; }
.cb-line .code { font-size: 12.5px; padding: 4px 9px; }

@media (max-width: 640px) {
  .combo-grid { grid-template-columns: minmax(0, 1fr); }
  .combo-card:last-child:nth-child(odd) { width: 100%; }
}
</style>

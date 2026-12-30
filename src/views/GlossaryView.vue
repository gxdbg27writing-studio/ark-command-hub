<script setup lang="ts">
import { computed, ref } from "vue";
import AppIcon from "@/components/AppIcon.vue";
import { attrs, glossary } from "@/data";
import { matches, tokensOf } from "@/utils/search";

const q = ref("");
const list = computed(() => {
  const tokens = tokensOf(q.value);
  return glossary.filter((g) => matches(`${g.en} ${g.zh} ${g.note}`.toLowerCase(), tokens));
});
</script>

<template>
  <div class="glossary-view">
    <div class="sec-head">
      <h2>参数词典</h2>
      <span class="sub">指令里的英文参数、开关词、属性名，一表对照</span>
    </div>

    <div class="toolbar hud">
      <div class="input-wrap">
        <span class="lead"><AppIcon name="search" :size="17" /></span>
        <input v-model="q" class="input" type="text" placeholder="搜索参数词：Tier、Quality、Radius、Blueprint…" aria-label="搜索参数词典" />
        <button v-if="q" type="button" class="input-clear" aria-label="清空搜索" @click="q = ''"><AppIcon name="close" :size="13" /></button>
      </div>
    </div>

    <div v-if="!list.length" class="empty">
      <AppIcon class="em-icon" name="search" :size="30" />
      <span class="em-title">词典里没有这个词</span>
      <span class="em-sub">试试「Tier」「Quality」「true」「Radius」等常见参数。</span>
    </div>
    <div v-else class="gl-table hud">
      <div class="gl-row gl-head">
        <span>英文参数</span>
        <span>中文含义</span>
        <span>说明</span>
      </div>
      <div v-for="g in list" :key="g.en" class="gl-row">
        <span class="gl-en"><code>{{ g.en }}</code></span>
        <span class="gl-zh">{{ g.zh }}</span>
        <span class="gl-note">{{ g.note }}</span>
      </div>
    </div>

    <div class="sec-head">
      <h2>LevelUp 可用属性名</h2>
      <span class="sub">加属性点指令 <code class="inline-code">cheat LevelUp &lt;属性名&gt; &lt;点数&gt;</code> 的后缀对照</span>
    </div>
    <div class="attr-grid">
      <div v-for="a in attrs" :key="a.en" class="attr-card hud">
        <code>{{ a.en }}</code>
        <span>{{ a.zh }}</span>
      </div>
    </div>

    <div class="tip-card hud">
      <div class="tip-title"><AppIcon name="info" :size="15" /> 英文指令为什么不能汉化？</div>
      <p>
        控制台只认游戏内置的英文指令名（如 <code class="inline-code">god</code>、<code class="inline-code">GFI</code>），输入中文会提示未知指令。
        所以本终端保留英文指令本体，把名称、说明、参数含义全部翻成中文；点「复制」拿到的就是可以直接粘贴的英文指令。
      </p>
    </div>
  </div>
</template>

<style scoped>
.toolbar { display: flex; align-items: center; gap: 12px; padding: 12px; margin-bottom: 14px; flex-wrap: wrap; }
.toolbar .input-wrap { min-width: 240px; }
.gl-table { overflow: hidden; }
.gl-row { display: grid; grid-template-columns: 210px 150px 1fr; gap: 14px; padding: 11px 16px; border-bottom: 1px solid var(--line); align-items: baseline; font-size: 13.5px; }
.gl-row:last-child { border-bottom: none; }
.gl-head { background: rgba(63, 224, 255, 0.06); color: var(--cyan); font-size: 12px; letter-spacing: 1.5px; font-family: var(--mono); }
.gl-en code { font-family: var(--mono); color: #9fe8ff; font-size: 13px; word-break: break-word; }
.gl-zh { color: var(--text); font-weight: 600; }
.gl-note { color: var(--muted); }
.gl-row:not(.gl-head):hover { background: rgba(63, 224, 255, 0.04); }

.inline-code { font-family: var(--mono); font-size: 12px; color: #ffd98a; background: rgba(255, 217, 138, 0.08); border: 1px solid rgba(255, 217, 138, 0.2); padding: 1px 6px; border-radius: 5px; }

.attr-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(210px, 100%), 1fr)); gap: 10px; }
.attr-card { min-width: 0; display: flex; flex-direction: column; gap: 2px; padding: 11px 14px; }
.attr-card code { font-family: var(--mono); font-size: 12.5px; color: #9fe8ff; word-break: break-all; }
.attr-card span { font-size: 14px; color: var(--text); }

.tip-card { margin-top: 22px; padding: 16px 18px; }
.tip-title { display: flex; align-items: center; gap: 8px; color: var(--amber); font-weight: 600; margin-bottom: 6px; }
.tip-card p { margin: 0; color: var(--muted); font-size: 13.5px; }

@media (max-width: 760px) {
  .gl-row { grid-template-columns: 1fr; gap: 4px; padding: 12px 14px; }
  .gl-head { display: none; }
  .gl-zh { font-size: 14px; }
  .gl-note { font-size: 13px; }
}
</style>

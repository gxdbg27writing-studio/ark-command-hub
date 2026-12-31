<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import AppIcon from "@/components/AppIcon.vue";
import CopyButton from "@/components/CopyButton.vue";
import { cmdCountByCat, CMD_CATS, faqs, itemCatList, stats } from "@/data";
import { clearRecent, state } from "@/utils/store";
import { sfx } from "@/utils/sound";

const shown = reactive({ commands: 0, items: 0, creatures: 0, combos: 0 });

const statCards = [
  { key: "commands" as const, label: "作弊指令", en: "COMMANDS", value: stats.commands, tint: "#3fe0ff", icon: "command", sub: "全部带中文说明" },
  { key: "items" as const, label: "物品代码", en: "ITEMS", value: stats.items, tint: "#ff8a5c", icon: "box", sub: "全部已配中文名" },
  { key: "creatures" as const, label: "生物图鉴", en: "CREATURES", value: stats.creatures, tint: "#ff6b9d", icon: "paw", sub: "可直接召唤 / 驯服" },
  { key: "combos" as const, label: "速查连招", en: "COMBOS", value: stats.combos, tint: "#ffb648", icon: "bolt", sub: "一次复制整段" },
];

const modules = [
  { to: "/generator?tab=ready", icon: "spark", title: "新手成品指令", en: "READY COMMANDS", desc: "零基础也能用：完整命令 + 逐段解释 + 操作步骤", tint: "#ffb648" },
  { to: "/guide", icon: "compass", title: "指南", en: "SURVIVAL GUIDE", desc: "怎么开单人游戏、调主机倍率、分辨率与画质优化", tint: "#5df2a6" },
  { to: "/commands", icon: "command", title: "指令库", en: "COMMAND DECK", desc: `按大类筛选 ${stats.commands} 条指令，支持中文 / 代码搜索`, tint: "#3fe0ff" },
  { to: "/combos", icon: "bolt", title: "连招库", en: "COMBO LAB", desc: `${stats.combos} 套常用组合，开飞行、满资源、拆家一步到位`, tint: "#ffb648" },
  { to: "/items", icon: "box", title: "物品库", en: "ITEM CODEX", desc: `${stats.items} 件物品全配中文名，点一下复制 gfi 指令`, tint: "#ff8a5c" },
  { to: "/creatures", icon: "paw", title: "生物库", en: "CREATURE DEX", desc: `${stats.creatures} 种生物，一键召唤 150 级已驯服个体`, tint: "#ff6b9d" },
  { to: "/glossary", icon: "book", title: "参数词典", en: "LEXICON", desc: "英文参数、开关词、属性名逐条对照", tint: "#b287ff" },
  { to: "/favorites", icon: "star", title: "我的收藏", en: "LOADOUT", desc: state.favorites.length ? `已收藏 ${state.favorites.length} 条，随时取用` : "收藏常用指令，集中管理", tint: "#5df2a6" },
];

function countUp(): void {
  const targets = { commands: stats.commands, items: stats.items, creatures: stats.creatures, combos: stats.combos };
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    Object.assign(shown, targets);
    return;
  }
  const start = performance.now();
  const dur = 850;
  const tick = (now: number): void => {
    const p = Math.min(1, (now - start) / dur);
    const e = 1 - Math.pow(1 - p, 3);
    (Object.keys(targets) as (keyof typeof targets)[]).forEach((k) => {
      shown[k] = Math.round(targets[k] * e);
    });
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

onMounted(() => countUp());

const openFaq = ref<number>(-1);
function toggleFaq(i: number): void {
  sfx.click();
  openFaq.value = openFaq.value === i ? -1 : i;
}

function onClearRecent(): void {
  sfx.click();
  clearRecent();
}
</script>

<template>
  <div class="dash">
    <!-- ===== HERO ===== -->
    <section class="hero hud">
      <div class="hero-copy">
        <div class="eyebrow">SPECIMEN IMPLANT // 植入体已接入</div>
        <h1>方舟指令<span>终端</span></h1>
        <p class="tagline">
          《ARK 方舟：生存进化》作弊指令速查台：<b>{{ stats.commands }}</b> 条控制台指令、<b>{{ stats.items }}</b> 件物品、<b>{{ stats.creatures }}</b> 种生物，全中文释义，
          <b>点一下复制</b>直接粘贴进游戏控制台；不会写指令也能用「新手成品」直接抄。
        </p>
        <div class="hero-actions">
          <RouterLink to="/commands" class="btn btn-primary"><AppIcon name="command" :size="16" /> 进入指令库 <AppIcon name="arrowRight" :size="15" /></RouterLink>
          <RouterLink to="/generator?tab=ready" class="btn btn-amber"><AppIcon name="spark" :size="16" /> 新手成品指令</RouterLink>
          <RouterLink to="/guide" class="btn btn-ghost"><AppIcon name="compass" :size="16" /> 新手与性能指南</RouterLink>
        </div>
        <div class="hero-tags">
          <span class="badge"><AppIcon name="shield" :size="12" /> 支持 ASE / ASA</span>
          <span class="badge"><AppIcon name="info" :size="12" /> 按住 Ctrl+K 全局搜索</span>
          <span class="badge badge-green"><AppIcon name="check" :size="12" /> 离线可用 · 不联网</span>
        </div>
      </div>

      <div class="hero-visual" aria-hidden="true">
        <svg viewBox="0 0 280 280" class="radar">
          <defs>
            <radialGradient id="radarGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="rgba(63,224,255,.22)" />
              <stop offset="100%" stop-color="rgba(63,224,255,0)" />
            </radialGradient>
            <linearGradient id="sweepGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="rgba(63,224,255,.55)" />
              <stop offset="100%" stop-color="rgba(63,224,255,0)" />
            </linearGradient>
          </defs>
          <circle cx="140" cy="140" r="126" fill="url(#radarGlow)" />
          <circle cx="140" cy="140" r="124" fill="none" stroke="rgba(63,224,255,.32)" stroke-width="1.2" />
          <circle cx="140" cy="140" r="92" fill="none" stroke="rgba(63,224,255,.2)" stroke-width="1" stroke-dasharray="4 7" />
          <circle cx="140" cy="140" r="58" fill="none" stroke="rgba(63,224,255,.26)" stroke-width="1" />
          <circle cx="140" cy="140" r="26" fill="none" stroke="rgba(63,224,255,.38)" stroke-width="1.2" />
          <line x1="140" y1="14" x2="140" y2="266" stroke="rgba(63,224,255,.14)" />
          <line x1="14" y1="140" x2="266" y2="140" stroke="rgba(63,224,255,.14)" />
          <line x1="52" y1="52" x2="228" y2="228" stroke="rgba(63,224,255,.08)" />
          <line x1="228" y1="52" x2="52" y2="228" stroke="rgba(63,224,255,.08)" />
          <g class="sweep">
            <path d="M140 140 L140 16 A124 124 0 0 1 228 51 Z" fill="url(#sweepGrad)" />
          </g>
          <g class="blip b1"><circle cx="196" cy="98" r="4" fill="#5df2a6" /><circle cx="196" cy="98" r="9" fill="none" stroke="#5df2a6" stroke-width="1" class="ripple" /></g>
          <g class="blip b2"><circle cx="88" cy="186" r="3" fill="#ffb648" /><circle cx="88" cy="186" r="8" fill="none" stroke="#ffb648" stroke-width="1" class="ripple" /></g>
          <g class="blip b3"><circle cx="178" cy="196" r="3" fill="#3fe0ff" /><circle cx="178" cy="196" r="8" fill="none" stroke="#3fe0ff" stroke-width="1" class="ripple" /></g>
          <g class="core">
            <polygon points="140,118 159,129 159,151 140,162 121,151 121,129" fill="rgba(63,224,255,.16)" stroke="#3fe0ff" stroke-width="1.6" />
            <text x="140" y="146" text-anchor="middle" class="core-txt">ARK</text>
          </g>
        </svg>
        <div class="hero-vlabel">IMPLANT // ONLINE</div>
      </div>
    </section>

    <!-- ===== 数据概览 ===== -->
    <section class="stat-grid" aria-label="数据概览">
      <div v-for="s in statCards" :key="s.key" class="stat-card hud" :style="{ '--tint': s.tint }">
        <div class="st-top">
          <span>{{ s.label }} · {{ s.en }}</span>
          <span class="st-ico"><AppIcon :name="s.icon" :size="18" /></span>
        </div>
        <div class="st-num">{{ shown[s.key] }}</div>
        <div class="st-sub">{{ s.sub }}</div>
      </div>
    </section>

    <!-- ===== 快速出击 ===== -->
    <div class="sec-head">
      <h2>快速出击</h2>
      <span class="sub">八个入口，直达你要的功能</span>
    </div>
    <section class="module-grid">
      <RouterLink v-for="m in modules" :key="m.to" :to="m.to" class="module hud" :style="{ '--tint': m.tint }">
        <span class="mod-ico"><AppIcon :name="m.icon" :size="22" /></span>
        <span class="mod-body">
          <span class="mod-en">{{ m.en }}</span>
          <b>{{ m.title }}</b>
          <small>{{ m.desc }}</small>
        </span>
        <AppIcon class="mod-arrow" name="arrowRight" :size="18" />
      </RouterLink>
    </section>

    <!-- ===== 最近复制 / 收藏 ===== -->
    <div class="two-col">
      <div>
        <div class="sec-head">
          <h2>最近复制</h2>
          <button v-if="state.recent.length" type="button" class="btn btn-ghost btn-sm" @click="onClearRecent">
            <AppIcon name="trash" :size="14" /> 清空
          </button>
        </div>
        <div v-if="!state.recent.length" class="empty">
          <AppIcon class="em-icon" name="copy" :size="28" />
          <span class="em-title">还没有复制记录</span>
          <span class="em-sub">去指令库或物品库点「复制」，这里会自动记下最近用过的指令。</span>
          <RouterLink to="/commands" class="btn btn-sm"><AppIcon name="command" :size="14" /> 去指令库</RouterLink>
        </div>
        <div v-else class="recent-list hud">
          <div v-for="r in state.recent.slice(0, 8)" :key="r.key + r.ts" class="recent-row">
            <span class="recent-tag" :class="r.type">{{ { cmd: "指令", item: "物品", creature: "生物", combo: "连招" }[r.type] }}</span>
            <span class="recent-main">
              <b>{{ r.title }}</b>
              <code>{{ r.cmd.length > 54 ? r.cmd.slice(0, 54) + "…" : r.cmd }}</code>
            </span>
            <CopyButton :text="r.cmd" :entry="r" small compact />
          </div>
        </div>
      </div>

      <div>
        <div class="sec-head">
          <h2>我的收藏</h2>
          <RouterLink v-if="state.favorites.length" to="/favorites" class="sub link">全部 {{ state.favorites.length }} 条 →</RouterLink>
        </div>
        <div v-if="!state.favorites.length" class="empty">
          <AppIcon class="em-icon" name="star" :size="28" />
          <span class="em-title">还没有收藏</span>
          <span class="em-sub">点任意卡片右上角的 ★，把常用指令收进你的「作战配置」。</span>
        </div>
        <div v-else class="recent-list hud">
          <div v-for="f in state.favorites.slice(0, 5)" :key="f.key" class="recent-row">
            <span class="recent-tag" :class="f.type">{{ { cmd: "指令", item: "物品", creature: "生物", combo: "连招" }[f.type] }}</span>
            <span class="recent-main">
              <b>{{ f.title }}</b>
              <code>{{ f.cmd.length > 54 ? f.cmd.slice(0, 54) + "…" : f.cmd }}</code>
            </span>
            <CopyButton :text="f.cmd" :entry="f" small compact />
          </div>
        </div>
      </div>
    </div>

    <!-- ===== 生存手册 ===== -->
    <div class="sec-head">
      <h2>生存手册</h2>
      <span class="sub">控制台打不开、提示不是管理员？先看这里</span>
    </div>
    <section class="faq-list">
      <div v-for="(f, i) in faqs" :key="i" class="faq-item hud" :class="{ open: openFaq === i }">
        <button type="button" class="faq-q" :aria-expanded="openFaq === i" @click="toggleFaq(i)">
          <span class="faq-idx">{{ String(i + 1).padStart(2, "0") }}</span>
          <span class="faq-qtext">{{ f.q }}</span>
          <AppIcon class="faq-chev" name="chevronDown" :size="18" />
        </button>
        <div v-show="openFaq === i" class="faq-a" v-html="f.a" />
      </div>
    </section>

    <!-- ===== 分类速览 ===== -->
    <div class="sec-head">
      <h2>指令分类速览</h2>
      <span class="sub">按类别进入指令库</span>
    </div>
    <section class="cat-strip">
      <RouterLink v-for="c in CMD_CATS" :key="c.key" :to="{ path: '/commands', query: { cat: c.key } }" class="cat-tile hud" :style="{ '--tint': c.tint }">
        <AppIcon :name="c.icon" :size="18" />
        <span class="cat-tile-main">
          <b>{{ c.label }}</b>
          <small>{{ c.en }}</small>
        </span>
        <span class="cat-tile-cnt">{{ cmdCountByCat[c.key] ?? 0 }}</span>
      </RouterLink>
    </section>

    <p class="dash-foot">
      数据整理自 ARK Wiki 与官方控制台指令 · 物品分类共 {{ itemCatList.length }} 类 · 指令需在游戏内控制台输入（PC 单机按 Tab 或 ~）· 本工具纯前端离线运行，免费公开仅供个人学习与参考
    </p>
  </div>
</template>

<style scoped>
/* HERO */
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
  gap: 10px;
  padding: 34px 34px 30px;
  overflow: hidden;
  background:
    radial-gradient(600px 300px at 100% 50%, rgba(63, 224, 255, 0.12), transparent 70%),
    linear-gradient(180deg, rgba(12, 33, 45, 0.86), rgba(6, 18, 26, 0.88));
}
.hero::before { border-top-width: 3px; border-left-width: 3px; width: 26px; height: 26px; }
.hero::after { border-bottom-width: 3px; border-right-width: 3px; width: 26px; height: 26px; }
.hero-copy { display: flex; flex-direction: column; align-items: flex-start; gap: 14px; position: relative; z-index: 1; }
.hero h1 { margin: 0; font-size: clamp(34px, 4.6vw, 54px); line-height: 1.08; letter-spacing: 3px; font-weight: 900; text-shadow: 0 0 40px rgba(63, 224, 255, 0.35); }
.hero h1 span { color: transparent; background: linear-gradient(135deg, #3fe0ff, #2ee6c5 60%, #5df2a6); -webkit-background-clip: text; background-clip: text; margin-left: 6px; }
.tagline { margin: 0; color: var(--muted); font-size: 15px; max-width: 560px; }
.tagline b { color: var(--text); font-family: var(--mono); font-weight: 600; }
.tagline b:last-of-type { color: var(--amber); }
.hero-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 4px; }
.hero-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 2px; }
.hero-visual { position: relative; display: flex; align-items: center; justify-content: center; min-height: 240px; }
.radar { width: min(100%, 300px); height: auto; filter: drop-shadow(0 0 26px rgba(63, 224, 255, 0.3)); }
.sweep { transform-origin: 140px 140px; animation: spin 5.5s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.ripple { transform-box: fill-box; transform-origin: center; animation: ripple 2.4s ease-out infinite; }
@keyframes ripple { 0% { transform: scale(0.6); opacity: 0.9; } 100% { transform: scale(2.6); opacity: 0; } }
.b2 .ripple { animation-delay: 0.8s; }
.b3 .ripple { animation-delay: 1.5s; }
.core-txt { font-family: var(--mono); font-size: 13px; font-weight: 700; fill: #e6f3fb; letter-spacing: 1px; }
.hero-vlabel { position: absolute; bottom: 8px; right: 10px; font-family: var(--mono); font-size: 10.5px; letter-spacing: 2px; color: var(--cyan); opacity: 0.7; }

/* 快速出击 */
.module-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; align-items: stretch; }
.module { display: flex; align-items: center; gap: 14px; padding: 16px 18px; color: var(--text); transition: transform 0.18s, box-shadow 0.18s, border-color 0.18s; overflow: hidden; min-height: 92px; height: 100%; }
.module::after { border-bottom-color: var(--tint); border-right-color: var(--tint); opacity: 0.45; }
.module::before { border-top-color: var(--tint); border-left-color: var(--tint); opacity: 0.45; }
.module:hover { transform: translateY(-3px); border-color: color-mix(in srgb, var(--tint) 45%, transparent); box-shadow: 0 22px 46px -22px color-mix(in srgb, var(--tint) 65%, transparent); }
.mod-ico { flex: none; width: 46px; height: 46px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; color: var(--tint); background: color-mix(in srgb, var(--tint) 12%, transparent); border: 1px solid color-mix(in srgb, var(--tint) 32%, transparent); }
.mod-body { display: flex; flex-direction: column; min-width: 0; line-height: 1.35; flex: 1; }
.mod-en { font-family: var(--mono); font-size: 10px; letter-spacing: 2px; color: var(--tint); opacity: 0.85; }
.mod-body b { font-size: 16px; letter-spacing: 0.5px; }
.mod-body small { color: var(--muted); font-size: 12.5px; }
.mod-arrow { color: var(--dim); flex: none; transition: transform 0.18s, color 0.18s; }
.module:hover .mod-arrow { color: var(--tint); transform: translateX(4px); }

/* 双栏 */
.two-col { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
.two-col .sec-head { margin-top: 30px; }
.link { color: var(--cyan); }
.link:hover { text-decoration: underline; }
.recent-list { padding: 6px; display: flex; flex-direction: column; gap: 2px; }
.recent-row { display: flex; align-items: center; gap: 12px; padding: 9px 10px; border-radius: 10px; transition: background 0.15s; }
.recent-row:hover { background: rgba(63, 224, 255, 0.06); }
.recent-tag { flex: none; width: 40px; text-align: center; font-size: 11px; padding: 2px 0; border-radius: 6px; font-weight: 600; color: var(--cyan); background: rgba(63, 224, 255, 0.1); border: 1px solid rgba(63, 224, 255, 0.25); }
.recent-tag.item { color: #ff8a5c; background: rgba(255, 138, 92, 0.1); border-color: rgba(255, 138, 92, 0.28); }
.recent-tag.creature { color: #ff6b9d; background: rgba(255, 107, 157, 0.1); border-color: rgba(255, 107, 157, 0.28); }
.recent-tag.combo { color: #ffb648; background: rgba(255, 182, 72, 0.1); border-color: rgba(255, 182, 72, 0.28); }
.recent-main { flex: 1; min-width: 0; display: flex; flex-direction: column; line-height: 1.35; }
.recent-main b { font-size: 13.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.recent-main code { font-family: var(--mono); font-size: 11.5px; color: var(--dim); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* FAQ */
.faq-list { display: flex; flex-direction: column; gap: 10px; }
.faq-item { overflow: hidden; }
.faq-q { display: flex; align-items: center; gap: 12px; width: 100%; padding: 14px 16px; background: transparent; border: none; color: var(--text); font: inherit; text-align: left; cursor: pointer; }
.faq-q:hover { background: rgba(63, 224, 255, 0.05); }
.faq-idx { font-family: var(--mono); font-size: 12px; color: var(--cyan); opacity: 0.75; flex: none; }
.faq-qtext { flex: 1; font-size: 14.5px; font-weight: 600; }
.faq-chev { color: var(--dim); flex: none; transition: transform 0.2s; }
.faq-item.open .faq-chev { transform: rotate(180deg); color: var(--cyan); }
.faq-a { padding: 0 16px 16px 40px; color: var(--muted); font-size: 14px; animation: faqIn 0.2s ease-out; }
.faq-a :deep(p) { margin: 0 0 6px; }
.faq-a :deep(p:last-child) { margin-bottom: 0; }
.faq-a :deep(code) { font-family: var(--mono); font-size: 12.5px; color: #ffd98a; background: rgba(255, 217, 138, 0.08); border: 1px solid rgba(255, 217, 138, 0.2); padding: 1px 6px; border-radius: 5px; }
.faq-a :deep(ul) { margin: 4px 0; padding-left: 18px; }
@keyframes faqIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }

/* 分类速览 */
.cat-strip { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.cat-tile { display: flex; align-items: center; gap: 12px; padding: 13px 15px; color: var(--text); --tint: #3fe0ff; transition: transform 0.16s, border-color 0.16s, box-shadow 0.16s; }
.cat-tile:hover { transform: translateY(-2px); border-color: color-mix(in srgb, var(--tint) 45%, transparent); box-shadow: 0 16px 34px -20px color-mix(in srgb, var(--tint) 70%, transparent); }
.cat-tile > .icon { color: var(--tint); }
.cat-tile-main { display: flex; flex-direction: column; line-height: 1.25; flex: 1; min-width: 0; }
.cat-tile-main b { font-size: 14px; }
.cat-tile-main small { font-family: var(--mono); font-size: 10px; letter-spacing: 1.6px; color: var(--dim); }
.cat-tile-cnt { font-family: var(--mono); font-size: 18px; font-weight: 700; color: var(--tint); }

.dash-foot { margin: 30px 0 0; text-align: center; color: var(--dim); font-size: 12px; }

@media (max-width: 1200px) {
  .module-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 1080px) {
  .cat-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 860px) {
  .hero { grid-template-columns: 1fr; padding: 24px 20px; }
  .hero-visual { min-height: 0; order: -1; }
  .radar { width: 180px; }
  .two-col { grid-template-columns: 1fr; }
  .module-grid, .cat-strip { grid-template-columns: 1fr; }
  .stat-card .st-num { font-size: 26px; }
}
</style>

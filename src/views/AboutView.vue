<script setup lang="ts">
import AppIcon from "@/components/AppIcon.vue";
import { currentVersion, REPO_URL } from "@/utils/update";

const ver = currentVersion();
const sources = [
  { name: "ARK Wiki · Console Commands", url: "https://ark.wiki.gg/wiki/Console_Commands", note: "控制台指令名称、参数与适用版本核对" },
  { name: "ARK Wiki · Server configuration", url: "https://ark.wiki.gg/wiki/Server_configuration", note: "服务器倍率与 Game.ini / GameUserSettings.ini 配置项" },
  { name: "Dododex · Admin Commands", url: "https://www.dododex.com/admin-commands", note: "ASE / ASA 指令交叉核对" },
  { name: "Hone · ARK Survival Settings", url: "https://hone.gg/blog/ark-survival-settings/", note: "画质、分辨率缩放与启动项整理参考" },
  { name: "PC Gamer / Steam · ARK 性能分析", url: "https://store.steampowered.com/news/", note: "各画质项对帧率的影响量级参考" },
];
</script>

<template>
  <div class="about-view">
    <div class="sec-head">
      <h2>关于与免责声明</h2>
      <span class="sub">公开、免费、仅供个人学习与参考</span>
    </div>

    <section class="about-card hud">
      <div class="ac-title"><AppIcon name="shield" :size="17" /> 免费公开与免责说明</div>
      <ul>
        <li><b>免费公开：</b>本工具以公开源码方式发布，不收取任何费用，不提供付费解锁或内购项目。</li>
        <li><b>仅供个人学习与参考：</b>所有指令、教程与参数说明仅用于单机/私人服务器学习与方便查用，请勿用于商业售卖、恶意破坏他人服务器或违反游戏服务条款的行为。</li>
        <li><b>非官方作品：</b>本工具与 Studio Wildcard、Snail Games 及游戏发行商无关联；《ARK: Survival Evolved》《ARK: Survival Ascended》及相关名称、商标归其各自权利人所有。</li>
        <li><b>风险自负：</b>作弊指令可能破坏平衡、导致成就失效、物品丢失或存档异常。使用前请先手动备份存档（单机存档目录见「指南」），由此造成的任何损失由使用者自行承担。</li>
        <li><b>数据与版本：</b>指令整理自公开 Wiki 与官方控制台，已尽量标注 ASE/ASA 差异，但游戏更新后仍可能出现差异，请以游戏内实际表现和官方文档为准。</li>
        <li><b>无联网追踪：</b>除点击「检查更新」时向 GitHub Releases API 发起只读请求外，本站不收集任何个人信息；收藏、最近复制等数据仅保存在你的浏览器本地。</li>
      </ul>
    </section>

    <section class="about-card hud">
      <div class="ac-title"><AppIcon name="globe" :size="17" /> 数据来源与参考</div>
      <div class="src-list">
        <a v-for="s in sources" :key="s.url" class="src-row" :href="s.url" target="_blank" rel="noopener noreferrer">
          <span class="src-name">{{ s.name }}</span>
          <span class="src-note">{{ s.note }}</span>
          <AppIcon name="arrowRight" :size="14" />
        </a>
      </div>
    </section>

    <section class="about-card hud">
      <div class="ac-title"><AppIcon name="info" :size="17" /> 版本与发布</div>
      <div class="about-grid">
        <div><span>当前版本</span><b>v{{ ver }}</b></div>
        <div><span>技术形态</span><b>Vue 3 + Vite 单文件离线</b></div>
        <div><span>源码仓库</span><a :href="REPO_URL" target="_blank" rel="noopener noreferrer">{{ REPO_URL.replace("https://", "") }}</a></div>
        <div><span>更新机制</span><b>GitHub Releases 自动检查</b></div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.about-view { display: flex; flex-direction: column; gap: 16px; }
.about-view .sec-head { margin-bottom: 0; }
.about-card { padding: 18px 20px; }
.ac-title { display: flex; align-items: center; gap: 9px; font-size: 15px; font-weight: 700; color: var(--text); margin-bottom: 10px; }
.ac-title .icon { color: var(--cyan); }
.about-card ul { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 8px; color: var(--muted); font-size: 13.5px; line-height: 1.7; }
.about-card li b { color: var(--text); }
.src-list { display: flex; flex-direction: column; gap: 8px; }
.src-row { display: grid; grid-template-columns: minmax(180px, 1fr) minmax(0, 1.3fr) 16px; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--line); background: rgba(6, 18, 26, 0.55); font-size: 13px; transition: border-color .16s, background .16s; }
.src-row:hover { border-color: var(--line-strong); background: rgba(63, 224, 255, 0.06); }
.src-name { color: var(--cyan); font-weight: 600; }
.src-note { color: var(--muted); }
.src-row .icon { color: var(--dim); }
.about-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.about-grid > div { display: flex; flex-direction: column; gap: 2px; padding: 10px 12px; border: 1px solid var(--line); border-radius: 10px; background: rgba(6, 18, 26, 0.55); min-width: 0; }
.about-grid span { font-size: 11.5px; color: var(--dim); font-family: var(--mono); letter-spacing: 1px; }
.about-grid b, .about-grid a { font-size: 13.5px; color: var(--text); word-break: break-all; }
.about-grid a { color: var(--cyan); }
@media (max-width: 700px) {
  .src-row { grid-template-columns: 1fr; gap: 4px; }
  .src-row .icon { display: none; }
  .about-grid { grid-template-columns: 1fr; }
}
</style>

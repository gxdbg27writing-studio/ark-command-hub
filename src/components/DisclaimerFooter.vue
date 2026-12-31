<script setup lang="ts">
import { ref } from "vue";
import { RouterLink } from "vue-router";
import AppIcon from "./AppIcon.vue";
import { currentVersion } from "@/utils/update";

const props = withDefaults(defineProps<{ notice?: boolean }>(), { notice: true });
const noticeHidden = ref(false);
const ver = currentVersion();
void props;
</script>

<template>
  <div v-if="notice && !noticeHidden" class="notice-bar" role="note">
    <AppIcon name="info" :size="15" />
    <span>
      <b>免费公开 · 仅供个人学习与参考。</b>本站为非官方粉丝工具，与 Studio Wildcard 无关联；游戏内物资、角色与存档风险请自行评估，建议先手动备份存档。
    </span>
    <RouterLink to="/about" class="notice-link">完整声明</RouterLink>
    <button type="button" class="notice-x" aria-label="关闭免责提示" @click="noticeHidden = true">
      <AppIcon name="close" :size="12" />
    </button>
  </div>

  <footer class="site-foot">
    <p class="sf-main">
      ARK 指令终端 v{{ ver }} · 免费公开工具 · 仅供个人学习与参考 · 非官方粉丝作品，与 Studio Wildcard 无关联
    </p>
    <p class="sf-sub">
      《ARK: Survival Evolved》与《ARK: Survival Ascended》商标及游戏内容归 Studio Wildcard 所有；指令数据整理自官方控制台与社区 Wiki，使用造成的任何存档或账号问题由使用者自行承担。
      <RouterLink to="/about" class="sf-link">免责声明与数据来源</RouterLink>
      <a class="sf-link" href="https://github.com/gxdbg27writing-studio/ark-command-hub" target="_blank" rel="noopener noreferrer">GitHub 仓库</a>
    </p>
  </footer>
</template>

<style scoped>
.notice-bar {
  display: flex; align-items: center; gap: 9px; flex-wrap: wrap;
  padding: 9px 14px; margin-bottom: 16px; border-radius: 11px;
  border: 1px solid rgba(255, 182, 72, 0.34); background: rgba(255, 182, 72, 0.07);
  color: var(--muted); font-size: 12.5px; line-height: 1.6;
}
.notice-bar .icon { color: var(--amber); flex: none; }
.notice-bar > span { flex: 1; min-width: 220px; }
.notice-bar b { color: var(--amber); font-weight: 600; }
.notice-link { color: var(--cyan); font-size: 12.5px; }
.notice-link:hover { text-decoration: underline; }
.notice-x { flex: none; width: 24px; height: 24px; border-radius: 7px; border: 1px solid var(--line); background: transparent; color: var(--dim); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
.notice-x:hover { color: var(--text); border-color: var(--line-strong); }

.site-foot { margin-top: 34px; padding: 18px 6px 4px; border-top: 1px solid var(--line); text-align: center; display: flex; flex-direction: column; gap: 6px; }
.sf-main { margin: 0; color: var(--muted); font-size: 12.5px; }
.sf-sub { margin: 0; color: var(--dim); font-size: 11.5px; line-height: 1.7; max-width: 860px; margin-inline: auto; }
.sf-link { color: var(--cyan); margin-left: 6px; white-space: nowrap; }
.sf-link:hover { text-decoration: underline; }
</style>

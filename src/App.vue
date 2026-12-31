<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import AppIcon from "@/components/AppIcon.vue";
import ArkLogo from "@/components/ArkLogo.vue";
import BackgroundFx from "@/components/BackgroundFx.vue";
import CommandPalette from "@/components/CommandPalette.vue";
import DisclaimerFooter from "@/components/DisclaimerFooter.vue";
import ManualCopyModal from "@/components/ManualCopyModal.vue";
import ToastHost from "@/components/ToastHost.vue";
import UpdateModal from "@/components/UpdateModal.vue";
import { state, toggleSound } from "@/utils/store";
import { sfx } from "@/utils/sound";
import { toast } from "@/utils/toast";
import { currentVersion } from "@/utils/update";

const route = useRoute();
const paletteOpen = ref(false);
const ver = currentVersion();

interface NavItem {
  to: string;
  label: string;
  en: string;
  icon: string;
}

const NAV: NavItem[] = [
  { to: "/", label: "终端", en: "TERMINAL", icon: "terminal" },
  { to: "/commands", label: "指令库", en: "COMMANDS", icon: "command" },
  { to: "/items", label: "物品库", en: "ITEMS", icon: "box" },
  { to: "/creatures", label: "生物库", en: "CREATURES", icon: "paw" },
  { to: "/combos", label: "连招库", en: "COMBOS", icon: "bolt" },
  { to: "/generator", label: "指令助手", en: "ASSISTANT", icon: "spark" },
  { to: "/guide", label: "指南", en: "GUIDE", icon: "compass" },
  { to: "/glossary", label: "词典", en: "LEXICON", icon: "book" },
  { to: "/favorites", label: "收藏", en: "FAVORITES", icon: "star" },
];

const favCount = computed(() => state.favorites.length);
const pageEn = computed(() => (route.meta.en as string) ?? "TERMINAL");
const pageTitle = computed(() => (route.meta.title as string) ?? "终端概览");

function onGlobalKey(e: KeyboardEvent): void {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    paletteOpen.value = !paletteOpen.value;
  }
}

function onToggleSound(): void {
  toggleSound();
  sfx.click();
  toast(state.sound ? "提示音已开启" : "提示音已关闭", "info", 1400);
}

onMounted(() => window.addEventListener("keydown", onGlobalKey));
onBeforeUnmount(() => window.removeEventListener("keydown", onGlobalKey));
</script>

<template>
  <BackgroundFx />
  <div class="fx-grid" aria-hidden="true" />
  <div class="fx-vignette" aria-hidden="true" />
  <div class="fx-scan" aria-hidden="true" />

  <div class="app">
    <aside class="rail" aria-label="主导航">
      <RouterLink to="/" class="brand" aria-label="ARK 指令终端 首页">
        <ArkLogo class="brand-mark" :size="44" />
        <span class="brand-text">
          <strong>ARK</strong>
          <span>指令终端</span>
        </span>
      </RouterLink>

      <div class="rail-label">// SURVIVOR HUD</div>
      <nav class="nav">
        <RouterLink v-for="n in NAV" :key="n.to" :to="n.to" class="nav-item" :class="{ active: route.path === n.to }" :title="n.label">
          <AppIcon class="nav-icon" :name="n.icon" :size="19" />
          <span class="nav-txt">
            <b>{{ n.label }}</b>
            <small>{{ n.en }}</small>
          </span>
          <span v-if="n.to === '/favorites' && favCount" class="nav-badge">{{ favCount }}</span>
        </RouterLink>
      </nav>

      <div class="rail-foot">
        <div class="implant-line"><span class="dot-pulse" /><span>IMPLANT LINKED</span></div>
        <UpdateModal />
        <span class="foot-note">v{{ ver }} · 离线数据内嵌 · 仅供学习参考</span>
      </div>
    </aside>

    <div class="main">
      <header class="topbar">
        <div class="crumb">
          <small>ARK // {{ pageEn }}</small>
          <strong>{{ pageTitle }}</strong>
        </div>
        <div class="topbar-spacer" />
        <button type="button" class="search-trigger" aria-label="打开全局搜索" @click="paletteOpen = true">
          <AppIcon name="search" :size="16" />
          <span class="ph">搜索 指令 / 物品 / 生物 / 连招…</span>
          <kbd class="kbd">Ctrl K</kbd>
        </button>
        <div class="top-stat top-copied" title="本机累计复制次数">
          <AppIcon name="copy" :size="14" />
          <span>已复制 <b>{{ state.copied }}</b> 次</span>
        </div>
        <div class="top-update"><UpdateModal /></div>
        <button
          type="button"
          class="icon-btn"
          :class="{ on: state.sound }"
          :title="state.sound ? '关闭提示音' : '开启提示音'"
          :aria-label="state.sound ? '关闭提示音' : '开启提示音'"
          :aria-pressed="state.sound"
          @click="onToggleSound"
        >
          <AppIcon :name="state.sound ? 'volume' : 'mute'" :size="17" />
        </button>
      </header>

      <main class="content">
        <RouterView v-slot="{ Component }">
          <Transition name="fade" mode="out-in">
            <component :is="Component" />
          </Transition>
        </RouterView>
        <DisclaimerFooter :notice="route.path === '/'" />
      </main>
    </div>

    <nav class="mobile-nav" aria-label="移动端导航">
      <RouterLink v-for="n in NAV" :key="n.to" :to="n.to" :class="{ active: route.path === n.to }">
        <AppIcon :name="n.icon" :size="19" />
        <span>{{ n.label }}</span>
      </RouterLink>
    </nav>

    <CommandPalette v-model:open="paletteOpen" />
    <ManualCopyModal />
    <ToastHost />
  </div>
</template>

<style scoped>
.top-update { display: none; }
@media (max-width: 860px) {
  .top-update { display: block; }
  .top-update :deep(.version-btn) {
    display: inline-flex; width: auto; font-size: 0; gap: 5px; padding: 7px 9px;
  }
  .top-update :deep(.vb-label) { display: none; }
  .top-update :deep(.version-btn::after) {
    content: "v" attr(data-v); font-size: 11px; font-family: var(--mono); color: var(--cyan);
  }
  .top-update :deep(.version-btn .vb-dot) { display: inline-block; }
}
</style>

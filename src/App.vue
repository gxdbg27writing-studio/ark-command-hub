<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import AppIcon from "@/components/AppIcon.vue";
import BackgroundFx from "@/components/BackgroundFx.vue";
import CommandPalette from "@/components/CommandPalette.vue";
import ManualCopyModal from "@/components/ManualCopyModal.vue";
import ToastHost from "@/components/ToastHost.vue";
import { state, toggleSound } from "@/utils/store";
import { sfx } from "@/utils/sound";
import { toast } from "@/utils/toast";

const route = useRoute();
const paletteOpen = ref(false);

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
        <svg class="brand-mark" viewBox="0 0 44 48" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="brandGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#3fe0ff" />
              <stop offset="1" stop-color="#2ee6c5" />
            </linearGradient>
          </defs>
          <path d="M22 2l18 10.4v21.2L22 44 4 33.6V12.4L22 2z" stroke="url(#brandGrad)" stroke-width="2" fill="rgba(63,224,255,.08)" />
          <path d="M22 11l10.4 6v12L22 35l-10.4-6V17L22 11z" stroke="url(#brandGrad)" stroke-width="1.2" opacity=".65" />
          <path d="M15 31l7-14 7 14M17.9 26.4h8.2" stroke="#e6f3fb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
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
        <span class="foot-note">v1.0.0 · 离线数据内嵌</span>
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

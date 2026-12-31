<script setup lang="ts">
withDefaults(defineProps<{ size?: number | string; title?: string }>(), { size: 44, title: "ARK 指令终端 Logo" });
const uid = `arklogo-${Math.random().toString(36).slice(2, 8)}`;
</script>

<template>
  <svg
    class="ark-logo"
    :width="size"
    :height="size"
    viewBox="0 0 64 64"
    fill="none"
    role="img"
    :aria-label="title"
  >
    <defs>
      <linearGradient :id="`${uid}-rim`" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#3fe0ff" />
        <stop offset="0.52" stop-color="#2ee6c5" />
        <stop offset="1" stop-color="#1a8fb8" />
      </linearGradient>
      <linearGradient :id="`${uid}-crystal`" x1="32" y1="12" x2="32" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#e6f8ff" />
        <stop offset="1" stop-color="#3fe0ff" />
      </linearGradient>
      <radialGradient :id="`${uid}-core`" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#3fe0ff" stop-opacity=".38" />
        <stop offset="1" stop-color="#3fe0ff" stop-opacity="0" />
      </radialGradient>
    </defs>
    <!-- 方舟能量场 -->
    <circle cx="32" cy="32" r="27" :fill="`url(#${uid}-core)`" />
    <!-- 外环：断裂的六边形方舟框架 -->
    <path d="M32 4.5 56 18.4v27.2L32 59.5 8 45.6V18.4L32 4.5z" :stroke="`url(#${uid}-rim)`" stroke-width="2.2" stroke-linejoin="round" />
    <path d="M32 10.2 51.2 21.3v21.4L32 53.8 12.8 42.7V21.3L32 10.2z" stroke="rgba(63,224,255,.3)" stroke-width="1" stroke-dasharray="2.4 4.6" />
    <!-- 中央 A 形方舟方尖碑 -->
    <path d="M32 15.5 44.8 47h-6.2l-2.7-7.2h-7.8L25.4 47h-6.2L32 15.5zm0 10.4-2.6 8h5.2l-2.6-8z" :fill="`url(#${uid}-crystal)`" />
    <!-- 浮空水晶 / ARK 印记 -->
    <path d="M32 8.2 36.4 14.4 32 20.6 27.6 14.4 32 8.2z" fill="#ffb648" />
    <path d="M32 9.8 34.4 14.4 32 19 29.6 14.4 32 9.8z" fill="rgba(255,255,255,.35)" />
    <!-- 信号脉冲 -->
    <path d="M14.8 35.2a17.6 17.6 0 0 0 4.4 10.2M49.2 35.2a17.6 17.6 0 0 1-4.4 10.2" stroke="#5df2a6" stroke-width="1.6" stroke-linecap="round" />
    <circle cx="14.2" cy="29.2" r="1.8" fill="#5df2a6" />
    <circle cx="49.8" cy="29.2" r="1.8" fill="#ffb648" />
  </svg>
</template>

<style scoped>
.ark-logo { display: block; flex: none; }
</style>

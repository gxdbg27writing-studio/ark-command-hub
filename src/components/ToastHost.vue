<script setup lang="ts">
import { toasts } from "@/utils/toast";
</script>

<template>
  <div class="toast-host" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="toast">
      <div v-for="t in toasts" :key="t.id" class="toast" :class="t.kind">
        <span class="t-dot" /><span class="t-txt">{{ t.text }}</span>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.toast-leave-to { opacity: 0; transform: translateY(6px); }
</style>

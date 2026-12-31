<script setup lang="ts">
withDefaults(defineProps<{ name: string; size?: number | string }>(), { size: 18 });
</script>

<template>
  <svg
    class="icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <template v-if="name === 'terminal'">
      <polyline points="4 17 10 11 4 5" />
      <line x1="12" y1="19" x2="20" y2="19" />
    </template>
    <template v-else-if="name === 'command'">
      <rect x="7" y="7" width="10" height="10" rx="2" />
      <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" />
    </template>
    <template v-else-if="name === 'box'">
      <path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" />
      <path d="M3 8l9 5 9-5" />
      <line x1="12" y1="13" x2="12" y2="21" />
    </template>
    <template v-else-if="name === 'paw'">
      <circle cx="6" cy="10" r="1.9" />
      <circle cx="10" cy="6" r="1.9" />
      <circle cx="15" cy="6.5" r="1.9" />
      <circle cx="18.5" cy="10.5" r="1.8" />
      <path d="M7 17.5c0-2.6 2.6-4.6 5.4-4.6s5.6 2 5.6 4.6c0 1.7-1.3 2.6-2.7 2.6-1.1 0-1.7-.5-2.8-.5s-1.8.5-2.9.5C8.2 20.1 7 19.1 7 17.5z" />
    </template>
    <template v-else-if="name === 'bolt'">
      <polygon points="13 2 4 14 11 14 10 22 20 9 13 9 13 2" />
    </template>
    <template v-else-if="name === 'spark'">
      <path d="M12 2l2.2 6.4L21 10l-5.4 4 1.6 7-5.2-3.6L6.8 21l1.6-7L3 10l6.8-1.6L12 2z" />
    </template>
    <template v-else-if="name === 'book'">
      <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z" />
      <line x1="8" y1="7" x2="15" y2="7" />
      <line x1="8" y1="11" x2="13" y2="11" />
    </template>
    <template v-else-if="name === 'star'">
      <polygon points="12 3 14.9 9 21.5 9.8 16.7 14.4 17.9 21 12 17.8 6.1 21 7.3 14.4 2.5 9.8 9.1 9 12 3" />
    </template>
    <template v-else-if="name === 'search'">
      <circle cx="11" cy="11" r="7" />
      <line x1="16.5" y1="16.5" x2="21" y2="21" />
    </template>
    <template v-else-if="name === 'copy'">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </template>
    <template v-else-if="name === 'check'">
      <polyline points="4 12 9 17 20 6" />
    </template>
    <template v-else-if="name === 'volume'">
      <polygon points="4 9 8 9 13 5 13 19 8 15 4 15 4 9" />
      <path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12" />
    </template>
    <template v-else-if="name === 'mute'">
      <polygon points="4 9 8 9 13 5 13 19 8 15 4 15 4 9" />
      <line x1="17" y1="9" x2="22" y2="14" />
      <line x1="22" y1="9" x2="17" y2="14" />
    </template>
    <template v-else-if="name === 'arrowRight'">
      <line x1="4" y1="12" x2="20" y2="12" />
      <polyline points="14 6 20 12 14 18" />
    </template>
    <template v-else-if="name === 'close'">
      <line x1="6" y1="6" x2="18" y2="18" />
      <line x1="18" y1="6" x2="6" y2="18" />
    </template>
    <template v-else-if="name === 'chevronDown'">
      <polyline points="6 9 12 15 18 9" />
    </template>
    <template v-else-if="name === 'info'">
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="11" x2="12" y2="17" />
      <circle cx="12" cy="7.6" r="0.6" fill="currentColor" />
    </template>
    <template v-else-if="name === 'shield'">
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" />
      <polyline points="9 12 11.2 14.2 15.2 10" />
    </template>
    <template v-else-if="name === 'heart'">
      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
    </template>
    <template v-else-if="name === 'globe'">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 2.6 3 15.4 0 18M12 3c-3 2.6-3 15.4 0 18" />
    </template>
    <template v-else-if="name === 'layers'">
      <polygon points="12 3 21 8 12 13 3 8 12 3" />
      <polyline points="3 12 12 17 21 12" />
      <polyline points="3 16 12 21 21 16" />
    </template>
    <template v-else-if="name === 'server'">
      <rect x="3" y="4" width="18" height="7" rx="1.5" />
      <rect x="3" y="13" width="18" height="7" rx="1.5" />
      <circle cx="7" cy="7.5" r="0.6" fill="currentColor" />
      <circle cx="7" cy="16.5" r="0.6" fill="currentColor" />
      <line x1="11" y1="7.5" x2="17" y2="7.5" />
      <line x1="11" y1="16.5" x2="17" y2="16.5" />
    </template>
    <template v-else-if="name === 'users'">
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" />
      <circle cx="17" cy="9" r="2.4" />
      <path d="M16 14.6c2.8-.3 5 1.6 5 4.6" />
    </template>
    <template v-else-if="name === 'trash'">
      <polyline points="4 7 20 7" />
      <path d="M9 7V4h6v3M6 7l1 13h10l1-13" />
    </template>
    <template v-else-if="name === 'compass'">
      <circle cx="12" cy="12" r="9" />
      <polygon points="15.8 8.2 13.4 13.4 8.2 15.8 10.6 10.6 15.8 8.2" />
    </template>
    <template v-else-if="name === 'wrench'">
      <path d="M14.5 6.2a3.8 3.8 0 0 0 4.9 4.9l-8.6 8.6a2.2 2.2 0 0 1-3.1-3.1l8.6-8.6a3.8 3.8 0 0 1-1.8-1.8z" />
      <circle cx="17.5" cy="6.5" r="2.5" />
    </template>
    <template v-else-if="name === 'play'">
      <polygon points="7 4.5 19 12 7 19.5 7 4.5" />
    </template>
    <template v-else>
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="11" x2="12" y2="17" />
      <circle cx="12" cy="7.6" r="0.6" fill="currentColor" />
    </template>
  </svg>
</template>

<style scoped>
.icon { display: inline-block; vertical-align: middle; flex: none; }
</style>

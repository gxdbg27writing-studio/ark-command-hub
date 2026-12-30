<script setup lang="ts">
import { ref } from "vue";
import AppIcon from "./AppIcon.vue";
import { useCopy, type EntryDraft } from "@/utils/copy";

const props = defineProps<{
  text: string;
  entry?: EntryDraft;
  label?: string;
  small?: boolean;
  compact?: boolean;
}>();

const { copy } = useCopy();
const ok = ref(false);
let timer: number | undefined;

async function onClick(): Promise<void> {
  const done = await copy(props.text, props.entry, props.label);
  if (!done) return;
  ok.value = true;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => (ok.value = false), 1200);
}
</script>

<template>
  <button
    type="button"
    class="copy-btn"
    :class="{ copied: ok, sm: small }"
    :title="`复制：${text}`"
    :aria-label="`复制 ${label ?? text}`"
    @click.stop="onClick"
  >
    <AppIcon :name="ok ? 'check' : 'copy'" :size="small ? 13 : 14" />
    <span v-if="!compact">{{ ok ? "已复制" : "复制" }}</span>
  </button>
</template>

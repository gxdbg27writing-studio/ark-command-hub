<script setup lang="ts">
import AppIcon from "./AppIcon.vue";
import { sfx } from "@/utils/sound";
import { isFav, toggleFav } from "@/utils/store";
import { toast } from "@/utils/toast";
import type { EntryDraft } from "@/utils/copy";

const props = defineProps<{ entry: EntryDraft; size?: number }>();

function onClick(): void {
  const added = toggleFav(props.entry);
  sfx.star();
  toast(added ? `已收藏 · ${props.entry.title}` : `已取消收藏 · ${props.entry.title}`, added ? "ok" : "info", 1500);
}
</script>

<template>
  <button
    type="button"
    class="star-btn"
    :class="{ on: isFav(entry.key) }"
    :aria-pressed="isFav(entry.key)"
    :title="isFav(entry.key) ? '取消收藏' : '收藏'"
    :aria-label="`${isFav(entry.key) ? '取消收藏' : '收藏'} ${entry.title}`"
    @click.stop="onClick"
  >
    <AppIcon name="star" :size="size ?? 16" />
  </button>
</template>

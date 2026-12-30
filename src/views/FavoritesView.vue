<script setup lang="ts">
import { ref } from "vue";
import AppIcon from "@/components/AppIcon.vue";
import CopyButton from "@/components/CopyButton.vue";
import StarButton from "@/components/StarButton.vue";
import { clearFavorites, state } from "@/utils/store";
import { sfx } from "@/utils/sound";
import { toast } from "@/utils/toast";

const TYPE_LABEL: Record<string, string> = { cmd: "指令", item: "物品", creature: "生物", combo: "连招" };

const confirmClear = ref(false);

function onClear(): void {
  if (!confirmClear.value) {
    confirmClear.value = true;
    sfx.click();
    return;
  }
  clearFavorites();
  confirmClear.value = false;
  toast("已清空收藏夹", "info");
}
</script>

<template>
  <div class="fav-view">
    <div class="sec-head">
      <h2>我的收藏</h2>
      <span class="sub">共 {{ state.favorites.length }} 条 · 收藏保存在本机浏览器，离线也能用</span>
    </div>

    <div v-if="!state.favorites.length" class="empty fav-empty">
      <AppIcon class="em-icon" name="star" :size="32" />
      <span class="em-title">收藏夹还是空的</span>
      <span class="em-sub">在指令库、物品库、生物库或连招库里点任意卡片上的 ★，把常用指令收进来，下次打开直接复制。</span>
      <div class="empty-actions">
        <RouterLink to="/commands" class="btn btn-sm btn-primary"><AppIcon name="command" :size="14" /> 去指令库</RouterLink>
        <RouterLink to="/combos" class="btn btn-sm"><AppIcon name="bolt" :size="14" /> 看连招</RouterLink>
      </div>
    </div>

    <template v-else>
      <div class="fav-toolbar">
        <button type="button" class="btn btn-ghost btn-sm" :class="{ danger: confirmClear }" @click="onClear">
          <AppIcon name="trash" :size="14" /> {{ confirmClear ? "再点一次确认清空" : "清空收藏" }}
        </button>
      </div>
      <div class="fav-list">
        <article v-for="f in state.favorites" :key="f.key" class="fav-card hud" :class="f.type">
          <div class="fv-head">
            <span class="recent-tag" :class="f.type">{{ TYPE_LABEL[f.type] ?? "指令" }}</span>
            <span class="fv-titles">
              <b>{{ f.title }}</b>
              <small>{{ f.sub }}</small>
            </span>
            <StarButton :entry="f" />
            <CopyButton :text="f.cmd" :entry="f" :label="f.title" small />
          </div>
          <pre class="fv-cmd">{{ f.cmd }}</pre>
        </article>
      </div>
    </template>
  </div>
</template>

<style scoped>
.fav-empty { padding: 60px 20px; }
.empty-actions { display: flex; gap: 10px; margin-top: 6px; flex-wrap: wrap; justify-content: center; }
.fav-toolbar { display: flex; justify-content: flex-end; margin-bottom: 12px; }
.btn.danger { color: var(--red); border-color: rgba(255, 93, 108, 0.5); background: rgba(255, 93, 108, 0.1); }
.fav-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(460px, 100%), 1fr)); gap: 14px; align-items: start; }
.fav-card { min-width: 0; padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; }
.fav-card .recent-tag { flex: none; width: 42px; text-align: center; font-size: 11px; padding: 2px 0; border-radius: 6px; font-weight: 600; color: var(--cyan); background: rgba(63, 224, 255, 0.1); border: 1px solid rgba(63, 224, 255, 0.25); }
.fav-card.item .recent-tag { color: #ff8a5c; background: rgba(255, 138, 92, 0.1); border-color: rgba(255, 138, 92, 0.28); }
.fav-card.creature .recent-tag { color: #ff6b9d; background: rgba(255, 107, 157, 0.1); border-color: rgba(255, 107, 157, 0.28); }
.fav-card.combo .recent-tag { color: #ffb648; background: rgba(255, 182, 72, 0.1); border-color: rgba(255, 182, 72, 0.28); }
.fv-head { display: flex; align-items: center; gap: 10px; }
.fv-titles { flex: 1; min-width: 0; display: flex; flex-direction: column; line-height: 1.35; }
.fv-titles b { font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fv-titles small { font-size: 12px; color: var(--dim); font-family: var(--mono); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fv-cmd { margin: 0; padding: 10px 12px; border-radius: 9px; background: rgba(4, 12, 18, 0.75); border: 1px solid var(--line); font-family: var(--mono); font-size: 12.5px; color: #a9ecff; white-space: pre-wrap; word-break: break-all; line-height: 1.7; }

@media (max-width: 640px) {
  .fav-list { grid-template-columns: minmax(0, 1fr); }
}
</style>

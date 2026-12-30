<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import AppIcon from "./AppIcon.vue";
import { closeManualCopy, manualCopy } from "@/utils/copy";
import { toast } from "@/utils/toast";

const ta = ref<HTMLTextAreaElement | null>(null);

function selectAll(): void {
  const el = ta.value;
  if (!el) return;
  el.focus();
  el.select();
  el.setSelectionRange(0, el.value.length);
  toast("已全选 · 按 Ctrl+C 复制", "info", 1600);
}

watch(
  () => manualCopy.open,
  async (open) => {
    if (!open) return;
    await nextTick();
    const el = ta.value;
    if (!el) return;
    el.focus();
    el.select();
    el.setSelectionRange(0, el.value.length);
  },
);

function onGlobalEsc(e: KeyboardEvent): void {
  if (e.key === "Escape" && manualCopy.open) {
    e.stopPropagation();
    closeManualCopy();
  }
}

onMounted(() => window.addEventListener("keydown", onGlobalEsc, true));
onBeforeUnmount(() => window.removeEventListener("keydown", onGlobalEsc, true));
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="manualCopy.open" class="mc-mask" @click.self="closeManualCopy">
        <div class="mc-card hud" role="dialog" aria-modal="true" aria-labelledby="mc-title">
          <header class="mc-head">
            <span class="mc-ico"><AppIcon name="copy" :size="16" /></span>
            <h3 id="mc-title">手动复制</h3>
            <button type="button" class="mc-x" aria-label="关闭手动复制面板" @click="closeManualCopy">
              <AppIcon name="close" :size="14" />
            </button>
          </header>
          <p class="mc-tip">
            当前页面无法自动写入剪贴板（常见于离线打开或窗口未聚焦）。文本已为你全选，按
            <kbd>Ctrl</kbd> + <kbd>C</kbd>（Mac 为 <kbd>⌘</kbd> + <kbd>C</kbd>）即可复制。
          </p>
          <textarea
            ref="ta"
            class="mc-text"
            readonly
            spellcheck="false"
            aria-label="待复制文本"
            :value="manualCopy.text"
            @focus="($event.target as HTMLTextAreaElement).select()"
          />
          <footer class="mc-foot">
            <span class="mc-label">{{ manualCopy.label || "指令文本" }}</span>
            <span class="mc-spacer" />
            <button type="button" class="btn btn-sm" @click="selectAll">
              <AppIcon name="check" :size="13" /> 全选文本
            </button>
            <button type="button" class="btn btn-sm mc-done" @click="closeManualCopy">完成</button>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.mc-mask {
  position: fixed;
  inset: 0;
  z-index: 115;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  background: rgba(2, 7, 11, 0.72);
  backdrop-filter: blur(4px);
}
.mc-card {
  width: min(560px, 100%);
  padding: 16px 18px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: rgba(8, 22, 31, 0.98);
  --tint: #ffb648;
  box-shadow: 0 24px 70px -20px rgba(0, 0, 0, 0.9), 0 0 36px -18px rgba(255, 182, 72, 0.6);
}
.mc-card::before { border-top-color: var(--amber); border-left-color: var(--amber); }
.mc-card::after { border-bottom-color: var(--amber); border-right-color: var(--amber); }
.mc-head { display: flex; align-items: center; gap: 8px; }
.mc-ico { color: var(--amber); display: inline-flex; }
.mc-head h3 { margin: 0; font-size: 16px; letter-spacing: 0.6px; flex: 1; }
.mc-x {
  width: 28px; height: 28px; border-radius: 8px;
  display: inline-flex; align-items: center; justify-content: center;
  border: 1px solid var(--line); background: transparent; color: var(--muted); cursor: pointer;
}
.mc-x:hover { color: var(--text); border-color: var(--line-strong); }
.mc-tip { margin: 0; font-size: 13px; line-height: 1.7; color: var(--muted); }
.mc-tip kbd {
  font-family: var(--mono); font-size: 11.5px; padding: 1px 5px; border-radius: 5px;
  border: 1px solid var(--line-strong); background: rgba(63, 224, 255, 0.08); color: var(--text);
}
.mc-text {
  width: 100%; min-height: 112px; resize: vertical;
  padding: 10px 12px; border-radius: 9px;
  font-family: var(--mono); font-size: 13px; line-height: 1.65; color: #a9ecff;
  background: rgba(4, 12, 18, 0.85); border: 1px solid rgba(255, 182, 72, 0.35);
  outline: none;
}
.mc-text:focus { border-color: rgba(255, 182, 72, 0.7); box-shadow: 0 0 0 3px rgba(255, 182, 72, 0.12); }
.mc-foot { display: flex; align-items: center; gap: 8px; }
.mc-label { font-size: 12px; color: var(--dim); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.mc-spacer { flex: 1; }
.mc-done { color: #02141a; background: linear-gradient(135deg, #ffc56a, #ff9a4d); border-color: transparent; font-weight: 700; }
</style>
